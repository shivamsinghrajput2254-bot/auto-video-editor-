import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { alignTextToWhisperTimeline } from './autoDirector.mjs';
import { createApp } from './index.mjs';

const PORT = 3460;
const BASE = `http://localhost:${PORT}`;
const STORY_MP4 =
  'C:\\Users\\SHIVAM SINGH\\.gemini\\antigravity\\brain\\b0247cd8-ed9a-4422-ba7e-7591e393a6ed\\.user_uploaded\\media_1797006635930_85f085c6.mp4';
const EXPLAINER_MP4 =
  'C:\\Users\\SHIVAM SINGH\\.gemini\\antigravity\\brain\\b0247cd8-ed9a-4422-ba7e-7591e393a6ed\\.user_uploaded\\media_1796998798476_d1c4d984.mp4';

async function uploadClip(filePath, filename) {
  const buf = fs.readFileSync(filePath);
  const form = new FormData();
  form.append('video', new Blob([buf], { type: 'video/mp4' }), filename);
  const res = await fetch(`${BASE}/api/upload`, { method: 'POST', body: form });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || `Upload failed for ${filename}`);
  return json;
}

function postJson(urlStr, payload, timeoutMs = 600000) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const body = JSON.stringify(payload);
    const req = http.request(
      {
        hostname: u.hostname,
        port: u.port,
        path: u.pathname,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
        },
        timeout: timeoutMs,
      },
      (res) => {
        let data = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          try {
            const parsed = JSON.parse(data);
            if (res.statusCode < 200 || res.statusCode >= 300) {
              return reject(new Error(parsed.error || `HTTP ${res.statusCode}`));
            }
            resolve(parsed);
          } catch (e) {
            reject(e);
          }
        });
      }
    );
    req.setTimeout(timeoutMs, () => {
      req.destroy(new Error(`Request timed out after ${timeoutMs}ms`));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

async function analyzeClip(fileId, extra = {}) {
  return postJson(`${BASE}/api/analyze`, {
    fileId,
    preset: 'fully-motion-graphic',
    aspectRatio: '9:16',
    motionIntensity: 'auto',
    enhanceAudio: true,
    mirrorFlip: false,
    ...extra,
  });
}

async function run() {
  // 0. Unit check: alignTextToWhisperTimeline preserves real Whisper endpoint instead of stretching over dead air
  const mockWhisper = [
    { text: 'Ek', startMs: 1200, endMs: 1600 },
    { text: 'ladka', startMs: 1700, endMs: 2400 },
    { text: 'tha', startMs: 2500, endMs: 3000 },
    { text: 'sapne', startMs: 42000, endMs: 43000 },
    { text: 'main', startMs: 78000, endMs: 78600 },
    { text: 'hoon', startMs: 78700, endMs: 79400 },
  ];
  const aligned = alignTextToWhisperTimeline('Ek ladka tha bade sapne main hi hoon', mockWhisper, 104);
  assert.ok(aligned[0].startMs >= 1100 && aligned[0].startMs <= 1400, 'Start should anchor to Whisper');
  assert.ok(aligned[aligned.length - 1].endMs <= 80000, 'End must NOT drift to 104s!');

  const app = createApp(PORT);
  const server = await new Promise((resolve) => {
    const s = app.listen(PORT, () => resolve(s));
    s.requestTimeout = 0;
    s.headersTimeout = 0;
  });

  try {
    // 1. Test 20.mp4 (1m44s emotional storytelling clip)
    console.log('1. Testing 20.mp4 (storytelling)...');
    const up20 = await uploadClip(STORY_MP4, '20.mp4');
    const an20 = await analyzeClip(up20.fileId);

    console.log('20.mp4 genreInfo:', an20.genreInfo);
    console.log('20.mp4 transcript source:', an20.transcript?.source, 'words:', an20.words?.length);
    assert.ok(!String(an20.transcript?.text || '').includes('\uFFFD'), '20.mp4 transcript must not contain replacement char');
    console.log(
      '20.mp4 scenes:',
      an20.editPlan.scenes.map((s) => `${s.visualType}(${((s.endFrame - s.startFrame) / 30).toFixed(1)}s)`).join(', ')
    );

    assert.equal(an20.genreInfo?.genre, 'storytelling', '20.mp4 must detect storytelling');
    assert.equal(an20.genreInfo?.effectiveIntensity, 'minimal', 'auto mode must pick minimal for storytelling');

    const badTypes = new Set(['dual-curve', 'checklist-gauge', 'nested-umbrella', 'no-stamp', 'outro-cta']);
    let speakerFrames = 0;
    for (const sc of an20.editPlan.scenes) {
      const len = sc.endFrame - sc.startFrame;
      assert.ok(!badTypes.has(sc.visualType), `20.mp4 must not have bogus finance/outro card: ${sc.visualType}`);
      assert.ok(!/road|waiting/i.test(sc.searchQuery || ''), `No unrelated road/waiting query: ${sc.searchQuery}`);
      if (sc.visualType === 'speaker-focus') {
        speakerFrames += len;
      } else {
        assert.ok(len <= 135, `Overlay ${sc.visualType} too long (${len} frames > 135)`);
      }
    }
    const speakerShare = speakerFrames / an20.editPlan.durationInFrames;
    console.log('20.mp4 speaker-focus share:', (speakerShare * 100).toFixed(1) + '%');
    assert.ok(speakerShare >= 0.72, `Speaker share should be >= 72% on minimal storytelling, got ${speakerShare}`);

    // Test restyle on 20.mp4 with Full Motion forced: caps must STILL hold (<= 135 frames) & no outro-cta over climax
    const reRes = await fetch(`${BASE}/api/restyle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        editPlan: an20.editPlan,
        words: an20.words,
        scenes: an20.editPlan.scenes,
        rawText: an20.transcript?.text || '',
        preset: 'fully-motion-graphic',
        aspectRatio: '9:16',
        motionIntensity: 'full',
      }),
    });
    const re20 = await reRes.json();
    assert.ok(reRes.ok, re20.error || 'Restyle failed');
    for (const sc of re20.editPlan.scenes) {
      const len = sc.endFrame - sc.startFrame;
      assert.notEqual(sc.visualType, 'outro-cta', '20.mp4 without follow CTA must not force outro-cta even in full');
      if (sc.visualType !== 'speaker-focus') {
        assert.ok(len <= 135, `Full-mode overlay ${sc.visualType} must still be capped <= 135 frames, got ${len}`);
      }
    }

    // 2. Test sd.mp4 (27s Mutual Fund vs Index Fund explainer clip)
    console.log('2. Testing sd.mp4 (explainer)...');
    const upSd = await uploadClip(EXPLAINER_MP4, 'sd.mp4');
    const anSd = await analyzeClip(upSd.fileId);

    console.log('sd.mp4 genreInfo:', anSd.genreInfo);
    console.log('sd.mp4 transcript:', anSd.transcript?.text);
    assert.ok(!String(anSd.transcript?.text || '').includes('\uFFFD'), 'sd.mp4 transcript must not contain replacement char');
    console.log(
      'sd.mp4 scenes:',
      anSd.editPlan.scenes.map((s) => `${s.visualType}(${((s.endFrame - s.startFrame) / 30).toFixed(1)}s)`).join(', ')
    );

    assert.equal(anSd.genreInfo?.genre, 'explainer', 'sd.mp4 must detect explainer');
    assert.equal(anSd.genreInfo?.effectiveIntensity, 'full', 'auto mode must pick full for explainer');
    const sdTypes = new Set(anSd.editPlan.scenes.map((s) => s.visualType));
    assert.ok(sdTypes.has('vs-battle'), 'sd.mp4 should keep vs-battle hook');
    assert.ok(sdTypes.has('outro-cta'), 'sd.mp4 explainer should keep outro-cta at the very end');
    for (const sc of anSd.editPlan.scenes) {
      if (sc.visualType !== 'speaker-focus') {
        const len = sc.endFrame - sc.startFrame;
        assert.ok(len <= 138, `sd.mp4 overlay ${sc.visualType} too long (${len} frames)`);
      }
    }

    console.log('GENRE_AND_SYNC_VERIFY_PASSED');
  } finally {
    server.close();
  }
}

run().catch((err) => {
  console.error('VERIFY_FAILED:', err);
  process.exit(1);
});
