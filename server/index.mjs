import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import cors from 'cors';
import express from 'express';
import multer from 'multer';
import { runGeminiDirector } from './aiDirector.mjs';
import { collectSceneAssets, fetchSingleAsset } from './assetCollector.mjs';
import {
  THEMES,
  alignTextToWhisperTimeline,
  buildEditPlan,
  buildTimelineScenes,
  detectVideoGenre,
  generateFallbackWords,
} from './autoDirector.mjs';
import { ensureSfxFiles } from './generateSfx.mjs';
import { normalizeHinglishWords, toHinglishText } from './hinglish.mjs';
import {
  detectSilences,
  extractAudio16kWav,
  generateDemoClip,
  prepareVideoForRemotion,
  probeVideo,
} from './mediaUtils.mjs';
import { isWhisperReady, transcribeAudio } from './setupWhisper.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const UPLOADS_DIR = path.join(ROOT_DIR, 'uploads');
const ASSETS_DIR = path.join(UPLOADS_DIR, 'assets');
const BGM_DIR = path.join(UPLOADS_DIR, 'bgm');
const OUTPUTS_DIR = path.join(ROOT_DIR, 'outputs');
const SFX_DIR = path.join(ROOT_DIR, 'public', 'sfx');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const REMOTION_ENTRY = path.join(ROOT_DIR, 'src', 'remotion', 'index.ts');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(ASSETS_DIR, { recursive: true });
fs.mkdirSync(BGM_DIR, { recursive: true });
fs.mkdirSync(OUTPUTS_DIR, { recursive: true });
ensureSfxFiles(SFX_DIR);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.mp4';
    const id = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
    cb(null, `${id}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 1024 * 1024 * 500 },
});

const bgmStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, BGM_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.mp3';
    cb(null, `bgm-${Date.now()}${ext}`);
  },
});
const uploadBgm = multer({ storage: bgmStorage, limits: { fileSize: 1024 * 1024 * 50 } });

const sceneImgStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, ASSETS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, `custom-${Date.now()}-${crypto.randomBytes(3).toString('hex')}${ext}`);
  },
});
const uploadSceneImg = multer({ storage: sceneImgStorage, limits: { fileSize: 1024 * 1024 * 25 } });

const jobs = new Map();
let cachedBundleLocation = null;
let bundlePromise = null;

async function getRemotionBundle() {
  if (cachedBundleLocation && fs.existsSync(cachedBundleLocation)) {
    return cachedBundleLocation;
  }
  if (!bundlePromise) {
    bundlePromise = bundle({
      entryPoint: REMOTION_ENTRY,
    })
      .then((loc) => {
        cachedBundleLocation = loc;
        return loc;
      })
      .finally(() => {
        bundlePromise = null;
      });
  }
  return bundlePromise;
}

export function createApp(port = Number(process.env.PORT) || 3456) {
  const app = express();
  app.set('trust proxy', 1);
  const localBaseUrl = `http://127.0.0.1:${port}`;
  const publicBaseUrl = (process.env.PUBLIC_URL || '').replace(/\/+$/, '');

  function toLocalRenderUrl(url) {
    if (!url) return '';
    if (url.startsWith('/')) return `${localBaseUrl}${url}`;
    const match = url.match(/^https?:\/\/[^/]+(\/(?:uploads|outputs|sfx)(?:\/.*)?)$/i);
    if (match) return `${localBaseUrl}${match[1]}`;
    return url;
  }

  app.use(cors());
  app.use(express.json({ limit: '10mb' }));
  app.use('/uploads', express.static(UPLOADS_DIR));
  app.use('/outputs', express.static(OUTPUTS_DIR));
  app.use('/sfx', express.static(SFX_DIR));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      version: '3.0',
      whisperReady: isWhisperReady(),
      themes: Object.values(THEMES),
    });
  });

  app.post('/api/upload', upload.single('video'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No video file uploaded' });
      }
      const meta = await probeVideo(req.file.path);
      res.json({
        fileId: req.file.filename,
        originalName: req.file.originalname,
        url: `/uploads/${req.file.filename}`,
        meta,
      });
    } catch (err) {
      res.status(500).json({ error: err.message || 'Failed to probe uploaded video' });
    }
  });

  app.post('/api/upload-bgm', uploadBgm.single('bgm'), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file uploaded' });
    }
    res.json({
      filename: req.file.originalname,
      bgmUrl: `${publicBaseUrl}/uploads/bgm/${req.file.filename}`,
    });
  });

  app.post('/api/upload-scene-image', uploadSceneImg.single('image'), (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }
    res.json({
      assetUrl: `${publicBaseUrl}/uploads/assets/${req.file.filename}`,
      assetSource: 'custom-upload',
    });
  });

  app.post('/api/demo-clip', async (_req, res) => {
    try {
      const filename = 'demo-studio-clip.mp4';
      const demoPath = path.join(UPLOADS_DIR, filename);
      if (!fs.existsSync(demoPath)) {
        await generateDemoClip(demoPath);
      }
      const meta = await probeVideo(demoPath);
      res.json({
        fileId: filename,
        originalName: 'Demo Studio Clip.mp4',
        url: `/uploads/${filename}`,
        meta,
      });
    } catch (err) {
      res.status(500).json({ error: err.message || 'Failed to generate demo clip' });
    }
  });

  app.post('/api/analyze', async (req, res) => {
    try {
      const {
        fileId,
        preset = 'fully-motion-graphic',
        aspectRatio = '9:16',
        motionIntensity = 'auto',
        enhanceAudio = true,
        mirrorFlip = false,
        customScript = '',
        geminiApiKey = '',
        options = {},
      } = req.body || {};

      if (!fileId) {
        return res.status(400).json({ error: 'fileId is required' });
      }

      const safeFileId = path.basename(fileId);
      let inputPath = path.join(UPLOADS_DIR, safeFileId);
      if (!fs.existsSync(inputPath)) {
        return res.status(404).json({ error: 'Uploaded video file not found' });
      }

      // 1. Normalize video (30fps CFR, zero B-frames, optional hflip + voice enhancer)
      const rawMeta = await probeVideo(inputPath);
      const tag = `${mirrorFlip ? 'flip-' : ''}${enhanceAudio && rawMeta.hasAudio ? 'enh-' : ''}`;
      const normName = `remotion-v3-${tag}${safeFileId.replace(/\.[^.]+$/, '')}.mp4`;
      const normPath = path.join(UPLOADS_DIR, normName);
      if (!fs.existsSync(normPath)) {
        await prepareVideoForRemotion(inputPath, normPath, {
          enhanceAudio,
          hasAudio: rawMeta.hasAudio,
          mirrorFlip,
        });
      }
      const activeFileId = normName;
      inputPath = normPath;
      const meta = await probeVideo(inputPath);

      // 2. Silence detection
      const silences = meta.hasAudio
        ? await detectSilences(inputPath, meta.durationSec)
        : { silenceCount: 0, silences: [], speechSegments: [{ startSec: 0, endSec: meta.durationSec }] };

      // 3. Whisper transcription (cached per upload so customScript/re-runs keep real timestamps!)
      let whisperWords = [];
      let words = [];
      let rawText = (customScript || '').trim();
      let transcriptSource = 'fallback';
      const whisperCachePath = path.join(UPLOADS_DIR, `${safeFileId}.whisper.json`);

      if (fs.existsSync(whisperCachePath)) {
        try {
          const cached = JSON.parse(fs.readFileSync(whisperCachePath, 'utf8'));
          if (Array.isArray(cached) && cached.length > 0) {
            whisperWords = cached;
          }
        } catch {
          // Ignore stale cache
        }
      }

      if (whisperWords.length === 0 && meta.hasAudio && isWhisperReady()) {
        const wavPath = path.join(UPLOADS_DIR, `${safeFileId}.16k.wav`);
        try {
          await extractAudio16kWav(inputPath, wavPath);
          const tx = await transcribeAudio(wavPath);
          if (tx.words.length > 0) {
            whisperWords = normalizeHinglishWords(tx.words);
            fs.writeFileSync(whisperCachePath, JSON.stringify(whisperWords), 'utf8');
          }
        } catch (txErr) {
          console.warn('Whisper transcription fallback triggered:', txErr.message);
        } finally {
          if (fs.existsSync(wavPath)) fs.unlinkSync(wavPath);
        }
      }

      if (rawText) {
        words = normalizeHinglishWords(
          alignTextToWhisperTimeline(rawText, whisperWords, meta.durationSec)
        );
        rawText = words.map((w) => w.text).join(' ');
        transcriptSource = whisperWords.length > 0 ? 'custom-whisper-aligned' : 'custom-script';
      } else if (whisperWords.length > 0) {
        words = whisperWords;
        rawText = words.map((w) => w.text).join(' ');
        transcriptSource = 'whisper-hinglish';
      } else {
        const hinglishScript = toHinglishText(rawText);
        words = generateFallbackWords(hinglishScript, meta.durationSec);
        rawText = words.map((w) => w.text).join(' ');
      }

      const activeIntensity = options.motionIntensity || motionIntensity || 'auto';
      const genreInfo = detectVideoGenre(rawText, meta.durationSec);

      // 4. Optional Gemini AI Scene Director (preserves real Whisper timestamps)
      let aiResult = null;
      if (geminiApiKey || process.env.GEMINI_API_KEY) {
        aiResult = await runGeminiDirector({
          apiKey: geminiApiKey,
          rawText,
          durationSec: meta.durationSec,
          theme: preset,
          brandName: options.brandName || 'ADP WEALTH',
          genreInfo,
          motionIntensity: activeIntensity,
        });
        if (aiResult?.hinglishScript && !customScript) {
          const cleanAiText = toHinglishText(aiResult.hinglishScript);
          if (cleanAiText.length > 8) {
            rawText = cleanAiText;
            words = normalizeHinglishWords(
              alignTextToWhisperTimeline(cleanAiText, whisperWords, meta.durationSec)
            );
            transcriptSource = whisperWords.length > 0 ? 'gemini-whisper-aligned' : 'gemini-hinglish';
          }
        }
      }

      // 5. Timeframe scene breakdown + genre-aware motion pacing + automatic B-roll collector
      const initialScenes = buildTimelineScenes({
        words,
        durationSec: meta.durationSec,
        fps: 30,
        theme: preset,
        brandName: options.brandName || 'ADP WEALTH',
        brandTagline: options.brandTagline || 'FINANCE SIMPLIFIED',
        aiScenes: aiResult?.scenes || null,
        motionIntensity: activeIntensity,
        genreInfo,
      });
      const enrichedScenes = await collectSceneAssets(initialScenes, ASSETS_DIR, publicBaseUrl);

      // 6. Build complete EditPlan (minimal color grading default)
      const editPlan = buildEditPlan({
        meta,
        words,
        rawText,
        preset,
        aspectRatio,
        videoUrl: `${publicBaseUrl}/uploads/${activeFileId}`,
        baseUrl: publicBaseUrl,
        scenes: enrichedScenes,
        options: {
          ...options,
          motionIntensity: activeIntensity,
        },
      });

      res.json({
        editPlan,
        words,
        scenes: editPlan.scenes,
        genreInfo: editPlan.genreInfo,
        transcript: {
          text: rawText,
          source: transcriptSource,
          wordCount: words.length,
        },
        silences,
      });
    } catch (err) {
      console.error('/api/analyze error:', err);
      res.status(500).json({ error: err.message || 'Analysis failed' });
    }
  });

  app.post('/api/restyle', (req, res) => {
    try {
      const {
        editPlan: prevPlan,
        words = [],
        scenes = [],
        rawText = '',
        preset = 'fully-motion-graphic',
        aspectRatio = '9:16',
        motionIntensity = 'auto',
        options = {},
      } = req.body || {};

      if (!prevPlan?.videoUrl) {
        return res.status(400).json({ error: 'Existing editPlan with videoUrl is required' });
      }

      const mergedOptions = {
        sfxVolume: prevPlan.sfxVolume,
        brandName: prevPlan.brandName,
        brandTagline: prevPlan.brandTagline,
        bgmUrl: prevPlan.bgmUrl,
        bgmVolume: prevPlan.bgmVolume,
        colorGrade: prevPlan.colorGrade,
        motionIntensity: options.motionIntensity || motionIntensity || prevPlan.motionIntensity || 'auto',
        ...options,
      };

      const alignedWords =
        rawText?.trim() && Array.isArray(words) && words.length > 0 && rawText.trim() !== words.map((w) => w.text).join(' ').trim()
          ? alignTextToWhisperTimeline(rawText, words, prevPlan.durationSec)
          : words;

      const nextPlan = buildEditPlan({
        meta: {
          width: prevPlan.sourceWidth,
          height: prevPlan.sourceHeight,
          durationSec: prevPlan.durationSec,
        },
        words: alignedWords,
        rawText,
        preset,
        aspectRatio,
        videoUrl: prevPlan.videoUrl,
        baseUrl: publicBaseUrl,
        scenes: scenes.length ? scenes : prevPlan.scenes,
        options: mergedOptions,
      });

      res.json({ editPlan: nextPlan });
    } catch (err) {
      res.status(500).json({ error: err.message || 'Restyle failed' });
    }
  });

  app.post('/api/fetch-asset', async (req, res) => {
    try {
      const { query, headline = '' } = req.body || {};
      if (!query?.trim()) {
        return res.status(400).json({ error: 'query is required' });
      }
      const asset = await fetchSingleAsset(query, ASSETS_DIR, publicBaseUrl, headline);
      res.json(asset);
    } catch (err) {
      res.status(500).json({ error: err.message || 'Asset fetch failed' });
    }
  });

  app.post('/api/render', async (req, res) => {
    try {
      const { editPlan, aspectRatio } = req.body || {};
      if (!editPlan || !editPlan.videoUrl) {
        return res.status(400).json({ error: 'Valid editPlan is required' });
      }

      const targetFormats =
        aspectRatio === 'both'
          ? ['9:16', '16:9']
          : [aspectRatio || editPlan.aspectRatio || '9:16'];

      const jobId = `job-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const job = {
        id: jobId,
        status: 'bundling',
        progress: 0,
        outputs: [],
        error: null,
      };
      jobs.set(jobId, job);

      res.json({ jobId });

      (async () => {
        try {
          const serveUrl = await getRemotionBundle();
          job.status = 'rendering';

          const total = targetFormats.length;
          for (let i = 0; i < total; i++) {
            const fmt = targetFormats[i];
            const planForFormat = {
              ...editPlan,
              aspectRatio: fmt,
              videoUrl: toLocalRenderUrl(editPlan.videoUrl),
              bgmUrl: toLocalRenderUrl(editPlan.bgmUrl),
              sfxBaseUrl: `${localBaseUrl}/sfx`,
              scenes: (editPlan.scenes || []).map((s) =>
                s?.assetUrl ? { ...s, assetUrl: toLocalRenderUrl(s.assetUrl) } : s
              ),
            };

            const composition = await selectComposition({
              serveUrl,
              id: 'AutoEditedVideo',
              inputProps: { editPlan: planForFormat },
            });

            const tag = fmt === '9:16' ? 'reels-9x16' : 'youtube-16x9';
            const outFilename = `autoedit-${planForFormat.preset}-${tag}-${Date.now()}.mp4`;
            const outPath = path.join(OUTPUTS_DIR, outFilename);

            await renderMedia({
              composition,
              serveUrl,
              codec: 'h264',
              crf: 17,
              outputLocation: outPath,
              inputProps: { editPlan: planForFormat },
              onProgress: ({ progress }) => {
                const overall = (i + progress) / total;
                job.progress = Math.round(overall * 100);
              },
            });

            const stat = fs.statSync(outPath);
            job.outputs.push({
              aspectRatio: fmt,
              filename: outFilename,
              url: `/outputs/${outFilename}`,
              fullPath: outPath,
              sizeBytes: stat.size,
            });
          }

          job.progress = 100;
          job.status = 'done';
        } catch (err) {
          console.error('Render job error:', err);
          job.status = 'error';
          job.error = err.message || 'Render failed';
        }
      })();
    } catch (err) {
      res.status(500).json({ error: err.message || 'Failed to queue render' });
    }
  });

  app.get('/api/jobs/:jobId', (req, res) => {
    const job = jobs.get(req.params.jobId);
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    res.json(job);
  });

  if (fs.existsSync(DIST_DIR)) {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  return app;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const PORT = Number(process.env.PORT) || 3456;
  const HOST = process.env.HOST || '0.0.0.0';
  const app = createApp(PORT);
  const server = app.listen(PORT, HOST, () => {
    console.log(`AutoEdit Studio v3 server running at http://${HOST}:${PORT}`);
  });
  server.requestTimeout = 0;
  server.headersTimeout = 0;
}
