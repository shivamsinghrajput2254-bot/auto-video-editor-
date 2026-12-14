import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_SFX_DIR = path.resolve(__dirname, '../public/sfx');

function writeStereoWav(filePath, sampleRate, samplesLeft, samplesRight) {
  const numSamples = samplesLeft.length;
  const numChannels = 2;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = numSamples * blockAlign;
  const buffer = Buffer.alloc(44 + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(bitsPerSample, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const l = Math.max(-1, Math.min(1, samplesLeft[i]));
    const r = Math.max(-1, Math.min(1, samplesRight[i]));
    buffer.writeInt16LE(Math.round(l * 32767), offset);
    buffer.writeInt16LE(Math.round(r * 32767), offset + 2);
    offset += 4;
  }

  fs.writeFileSync(filePath, buffer);
}

function makeSeededNoise(seedInit = 1337) {
  let seed = seedInit;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 1073741823.5 - 1;
  };
}

function generateWhoosh(sampleRate = 44100) {
  const dur = 0.36;
  const n = Math.floor(sampleRate * dur);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rand = makeSeededNoise();
  let lpL = 0;
  let lpR = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const norm = t / dur;
    const env = Math.sin(Math.PI * norm) ** 1.4;
    const cutoff = 0.04 + 0.35 * Math.sin(Math.PI * norm);
    lpL += cutoff * (rand() - lpL);
    lpR += cutoff * (rand() - lpR);
    const tone = Math.sin(2 * Math.PI * (120 + 220 * norm) * t) * 0.12;
    L[i] = (lpL * 0.85 + tone) * env * 0.55;
    R[i] = (lpR * 0.85 + tone) * env * 0.55;
  }
  return [L, R];
}

function generatePop(sampleRate = 44100) {
  const dur = 0.12;
  const n = Math.floor(sampleRate * dur);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const env = Math.exp(-t * 42);
    const freq = 920 - 520 * (t / dur);
    const val = Math.sin(2 * Math.PI * freq * t) * env * 0.48;
    L[i] = val;
    R[i] = val;
  }
  return [L, R];
}

function generateImpact(sampleRate = 44100) {
  const dur = 0.58;
  const n = Math.floor(sampleRate * dur);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rand = makeSeededNoise();
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const subEnv = Math.exp(-t * 5.5);
    const hitEnv = Math.exp(-t * 28);
    const freq = 115 * Math.exp(-t * 6) + 38;
    const sub = Math.sin(2 * Math.PI * freq * t) * subEnv;
    lp += 0.15 * (rand() - lp);
    const transient = lp * hitEnv * 0.65;
    const val = (sub * 0.72 + transient) * 0.75;
    L[i] = val;
    R[i] = val;
  }
  return [L, R];
}

function generateRiser(sampleRate = 44100) {
  const dur = 0.72;
  const n = Math.floor(sampleRate * dur);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rand = makeSeededNoise();
  let lp = 0;
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const norm = t / dur;
    const env = norm ** 1.8 * (norm > 0.92 ? (1 - norm) / 0.08 : 1);
    const freq = 180 + 720 * norm * norm;
    phase += (2 * Math.PI * freq) / sampleRate;
    lp += (0.03 + 0.35 * norm) * (rand() - lp);
    const val = (Math.sin(phase) * 0.3 + lp * 0.6) * env * 0.45;
    L[i] = val;
    R[i] = val;
  }
  return [L, R];
}

function generateGlitch(sampleRate = 44100) {
  const dur = 0.24;
  const n = Math.floor(sampleRate * dur);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rand = makeSeededNoise(9001);
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const gate = Math.floor(t * 48) % 2 === 0 ? 1 : 0.2;
    const env = Math.sin(Math.PI * (t / dur)) * gate;
    const sqL = Math.sign(Math.sin(2 * Math.PI * (340 + 480 * (t / dur)) * t));
    const sqR = Math.sign(Math.sin(2 * Math.PI * (370 + 420 * (t / dur)) * t));
    const nVal = rand() * 0.35;
    L[i] = (sqL * 0.35 + nVal) * env * 0.42;
    R[i] = (sqR * 0.35 + nVal) * env * 0.42;
  }
  return [L, R];
}

function generateTypewriter(sampleRate = 44100) {
  const dur = 0.1;
  const n = Math.floor(sampleRate * dur);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rand = makeSeededNoise(4242);
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const click = Math.sin(2 * Math.PI * 2400 * t) * Math.exp(-t * 95);
    const body = rand() * Math.exp(-t * 70) * 0.4;
    const val = (click * 0.6 + body) * 0.55;
    L[i] = val;
    R[i] = val;
  }
  return [L, R];
}

function generateShimmer(sampleRate = 44100) {
  const dur = 0.45;
  const n = Math.floor(sampleRate * dur);
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    const env = Math.sin(Math.PI * (t / dur)) ** 1.3;
    const c1 = Math.sin(2 * Math.PI * 523.25 * t) * 0.3;
    const c2 = Math.sin(2 * Math.PI * 659.25 * t) * 0.28;
    const c3 = Math.sin(2 * Math.PI * 783.99 * t) * 0.25;
    L[i] = (c1 + c2 + c3) * env * 0.42;
    R[i] = (c1 + c2 * 0.95 + c3 * 1.05) * env * 0.42;
  }
  return [L, R];
}

export function ensureSfxFiles(sfxDir = DEFAULT_SFX_DIR) {
  fs.mkdirSync(sfxDir, { recursive: true });
  const specs = [
    ['whoosh.wav', generateWhoosh],
    ['pop.wav', generatePop],
    ['impact.wav', generateImpact],
    ['riser.wav', generateRiser],
    ['glitch.wav', generateGlitch],
    ['typewriter.wav', generateTypewriter],
    ['shimmer.wav', generateShimmer],
  ];
  for (const [name, gen] of specs) {
    const target = path.join(sfxDir, name);
    if (!fs.existsSync(target)) {
      const [l, r] = gen(44100);
      writeStereoWav(target, 44100, l, r);
    }
  }
  return specs.map(([name]) => name);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const created = ensureSfxFiles();
  console.log('SFX ready in', DEFAULT_SFX_DIR, created);
}
