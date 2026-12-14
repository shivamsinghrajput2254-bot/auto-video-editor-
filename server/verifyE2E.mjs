import fs from 'node:fs';
import { toHinglishText } from './hinglish.mjs';
import { createApp } from './index.mjs';
import { probeVideo } from './mediaUtils.mjs';

const PORT = 3457;
const BASE = `http://localhost:${PORT}`;

async function postJson(endpoint, body = {}) {
  const res = await fetch(`${BASE}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`${endpoint} failed: ${data.error || res.status}`);
  return data;
}

async function run() {
  // 1. Verify Hinglish transliteration
  const hinglishOut = toHinglishText('आज हम वीडियो एडिटिंग सीखेंगे');
  console.log('Hinglish check:', hinglishOut);
  if (hinglishOut !== 'aaj hum video editing seekhenge') {
    throw new Error(`Unexpected Hinglish output: "${hinglishOut}"`);
  }

  const app = createApp(PORT);
  const server = await new Promise((resolve) => {
    const s = app.listen(PORT, () => resolve(s));
  });

  try {
    console.log('1. Generating demo clip...');
    const demo = await postJson('/api/demo-clip');

    console.log('2. Running v2 Analyze (fully-motion-graphic + auto B-roll collect)...');
    const analyzed = await postJson('/api/analyze', {
      fileId: demo.fileId,
      preset: 'fully-motion-graphic',
      aspectRatio: '9:16',
      enhanceAudio: false,
      customScript: 'Aaj hum दिल्ली se Bengaluru tak 90% faster video editing seekhenge',
    });

    const scenes = analyzed.editPlan?.scenes || [];
    console.log('Scenes count:', scenes.length);
    if (scenes.length < 2) {
      throw new Error(`Expected >= 2 scenes, got ${scenes.length}`);
    }
    const collected = scenes.filter((s) => Boolean(s.assetUrl));
    console.log('Assets collected:', collected.map((s) => ({ id: s.id, src: s.assetSource, url: s.assetUrl })));
    if (collected.length < 1) {
      throw new Error('Expected at least 1 scene asset collected');
    }

    console.log('3. Testing instant /api/restyle across themes...');
    const restyledGaming = await postJson('/api/restyle', {
      editPlan: analyzed.editPlan,
      words: analyzed.words,
      scenes,
      rawText: analyzed.transcript.text,
      preset: 'gaming-feel',
      aspectRatio: '9:16',
    });
    if (restyledGaming.editPlan.preset !== 'gaming-feel') {
      throw new Error('Restyle to gaming-feel failed');
    }

    const restyledText = await postJson('/api/restyle', {
      editPlan: restyledGaming.editPlan,
      words: analyzed.words,
      scenes,
      rawText: analyzed.transcript.text,
      preset: 'text-animation',
      aspectRatio: '9:16',
    });
    if (restyledText.editPlan.preset !== 'text-animation') {
      throw new Error('Restyle to text-animation failed');
    }

    console.log('4. Queueing dual 1080p render (9:16 + 16:9) with fully-motion-graphic...');
    const { jobId } = await postJson('/api/render', {
      editPlan: analyzed.editPlan,
      aspectRatio: 'both',
    });

    let job = null;
    const start = Date.now();
    while (Date.now() - start < 240000) {
      const r = await fetch(`${BASE}/api/jobs/${jobId}`);
      job = await r.json();
      console.log(`Render job status=${job.status} progress=${job.progress}%`);
      if (job.status === 'done') break;
      if (job.status === 'error') throw new Error(job.error || 'Render failed');
      await new Promise((res) => setTimeout(res, 1500));
    }

    if (!job || job.status !== 'done' || job.outputs.length !== 2) {
      throw new Error('Did not receive both rendered outputs');
    }

    for (const out of job.outputs) {
      if (!fs.existsSync(out.fullPath)) {
        throw new Error(`Missing output file: ${out.fullPath}`);
      }
      if (out.sizeBytes <= 100000) {
        throw new Error(`Output file too small (${out.sizeBytes} bytes): ${out.fullPath}`);
      }
      const meta = await probeVideo(out.fullPath);
      console.log(`Verified ${out.aspectRatio}:`, out.filename, out.sizeBytes, meta);
      const expectedW = out.aspectRatio === '9:16' ? 1080 : 1920;
      const expectedH = out.aspectRatio === '9:16' ? 1920 : 1080;
      if (meta.width !== expectedW || meta.height !== expectedH) {
        throw new Error(`Dimension mismatch for ${out.aspectRatio}: got ${meta.width}x${meta.height}`);
      }
      if (meta.videoCodec !== 'h264' || meta.audioCodec !== 'aac') {
        throw new Error(`Codec mismatch: video=${meta.videoCodec}, audio=${meta.audioCodec}`);
      }
    }

    console.log('E2E_V2_VERIFY_PASSED');
  } finally {
    server.close();
  }
}

run().catch((err) => {
  console.error('E2E_V2_VERIFY_FAILED:', err);
  process.exit(1);
});
