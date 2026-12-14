import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import express from 'express';
import { ensureSfxFiles } from './generateSfx.mjs';
import { probeVideo } from './mediaUtils.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const UPLOADS_DIR = path.join(ROOT_DIR, 'uploads');
const OUTPUTS_DIR = path.join(ROOT_DIR, 'outputs');
const SFX_DIR = path.join(ROOT_DIR, 'public', 'sfx');
const REMOTION_ENTRY = path.join(ROOT_DIR, 'src', 'remotion', 'index.ts');
const OUT_FILE = path.join(OUTPUTS_DIR, 'ADP-Wealth-Mutual-Fund-vs-Index-Fund-MotionEdit.mp4');

fs.mkdirSync(OUTPUTS_DIR, { recursive: true });
ensureSfxFiles(SFX_DIR);

async function run() {
  const PORT = 3458;
  const app = express();
  app.use('/uploads', express.static(UPLOADS_DIR));
  app.use('/sfx', express.static(SFX_DIR));

  const server = await new Promise((resolve) => {
    const s = app.listen(PORT, () => resolve(s));
  });

  try {
    console.log('1. Bundling Remotion AdpWealthReel...');
    const serveUrl = await bundle({ entryPoint: REMOTION_ENTRY });

    const inputProps = {
      videoUrl: `http://localhost:${PORT}/uploads/adp-wealth-clean.mp4`,
      sfxBaseUrl: `http://localhost:${PORT}/sfx`,
      isPreview: false,
    };

    const composition = await selectComposition({
      serveUrl,
      id: 'AdpWealthReel',
      inputProps,
    });

    console.log('2. Rendering 1080x1920 Full HD H.264 MP4...');
    let lastPct = -1;
    await renderMedia({
      composition,
      serveUrl,
      codec: 'h264',
      crf: 16,
      outputLocation: OUT_FILE,
      inputProps,
      onProgress: ({ progress }) => {
        const pct = Math.round(progress * 100);
        if (pct >= lastPct + 10 || pct === 100) {
          lastPct = pct;
          console.log(`Render progress: ${pct}%`);
        }
      },
    });

    const stat = fs.statSync(OUT_FILE);
    const meta = await probeVideo(OUT_FILE);
    console.log('RENDER_DONE:', {
      file: OUT_FILE,
      sizeBytes: stat.size,
      meta,
    });
    if (meta.width !== 1080 || meta.height !== 1920 || meta.videoCodec !== 'h264' || meta.audioCodec !== 'aac') {
      throw new Error('Output verification failed: ' + JSON.stringify(meta));
    }
  } finally {
    server.close();
  }
}

run().catch((err) => {
  console.error('RENDER_FAILED:', err);
  process.exit(1);
});
