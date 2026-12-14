import fs from 'node:fs';
import { createApp } from './index.mjs';
import { probeVideo } from './mediaUtils.mjs';

const PORT = 3459;
const BASE = `http://localhost:${PORT}`;
const SD_PATH =
  'C:\\Users\\SHIVAM SINGH\\.gemini\\antigravity\\brain\\b0247cd8-ed9a-4422-ba7e-7591e393a6ed\\.user_uploaded\\media_1796998798476_d1c4d984.mp4';

async function run() {
  const app = createApp(PORT);
  const server = await new Promise((resolve) => {
    const s = app.listen(PORT, () => resolve(s));
  });

  try {
    console.log('1. Uploading real sd.mp4 to website API...');
    const fileBuf = fs.readFileSync(SD_PATH);
    const form = new FormData();
    form.append('video', new Blob([fileBuf], { type: 'video/mp4' }), 'sd.mp4');

    const upRes = await fetch(`${BASE}/api/upload`, { method: 'POST', body: form });
    const uploaded = await upRes.json();
    if (!upRes.ok) throw new Error(uploaded.error || 'Upload failed');
    console.log('Uploaded:', uploaded.fileId, uploaded.meta);

    console.log('2. Running 100% automatic v3 /api/analyze (Whisper + Hinglish + Motion Scenes)...');
    const anRes = await fetch(`${BASE}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fileId: uploaded.fileId,
        preset: 'fully-motion-graphic',
        aspectRatio: '9:16',
        enhanceAudio: true,
        mirrorFlip: true,
        options: {
          colorGrade: 'minimal',
          brandName: 'ADP WEALTH',
          brandTagline: 'FINANCE SIMPLIFIED',
        },
      }),
    });
    const analyzed = await anRes.json();
    if (!anRes.ok) throw new Error(analyzed.error || 'Analyze failed');

    const tx = analyzed.transcript?.text || '';
    console.log('Transcript source:', analyzed.transcript?.source);
    console.log('Cleaned Hinglish script:', tx);
    if (tx.includes('\uFFFD') || tx.includes('□')) {
      throw new Error('Found broken replacement char in transcript!');
    }

    const scenes = analyzed.editPlan?.scenes || [];
    console.log(
      'Generated scenes:',
      scenes.map((s) => ({
        id: s.id,
        t: `${(s.startFrame / 30).toFixed(1)}-${(s.endFrame / 30).toFixed(1)}s`,
        visual: s.visualType,
        layout: s.layout,
        headline: s.headline,
      }))
    );

    if (scenes.length < 4) {
      throw new Error(`Expected >= 4 scenes, got ${scenes.length}`);
    }
    for (const s of scenes) {
      if (/^SCENE\s+\d+$/i.test(s.headline)) {
        throw new Error(`Placeholder headline detected: ${s.headline}`);
      }
    }

    console.log('3. Rendering 1080x1920 MP4 via website /api/render...');
    const rRes = await fetch(`${BASE}/api/render`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ editPlan: analyzed.editPlan, aspectRatio: '9:16' }),
    });
    const { jobId, error } = await rRes.json();
    if (!rRes.ok) throw new Error(error || 'Render queue failed');

    let job = null;
    const start = Date.now();
    while (Date.now() - start < 240000) {
      const jr = await fetch(`${BASE}/api/jobs/${jobId}`);
      job = await jr.json();
      if (job.status === 'done') break;
      if (job.status === 'error') throw new Error(job.error || 'Render failed');
      await new Promise((r) => setTimeout(r, 1500));
    }

    if (!job || job.status !== 'done' || !job.outputs?.[0]) {
      throw new Error('Render did not complete cleanly');
    }

    const out = job.outputs[0];
    const meta = await probeVideo(out.fullPath);
    console.log('V3_SD_OUTPUT:', out.fullPath);
    console.log('V3_SD_META:', out.sizeBytes, meta);
    if (meta.width !== 1080 || meta.height !== 1920 || meta.videoCodec !== 'h264' || meta.audioCodec !== 'aac') {
      throw new Error('Output verification failed: ' + JSON.stringify(meta));
    }
    console.log('V3_VERIFY_PASSED');
  } finally {
    server.close();
  }
}

run().catch((err) => {
  console.error('V3_VERIFY_FAILED:', err);
  process.exit(1);
});
