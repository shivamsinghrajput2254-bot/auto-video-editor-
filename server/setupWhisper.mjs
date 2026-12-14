import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import {
  downloadWhisperModel,
  installWhisperCpp,
} from '@remotion/install-whisper-cpp';

const execFileAsync = promisify(execFile);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const WHISPER_DIR = path.resolve(__dirname, '../whisper.cpp');
export const WHISPER_VERSION = '1.5.5';
export const WHISPER_MODEL = 'small';

export function getWhisperBinaryPath() {
  const candidates =
    process.platform === 'win32'
      ? ['main.exe', 'whisper-cli.exe', path.join('build', 'bin', 'Release', 'whisper-cli.exe')]
      : ['main', 'whisper-cli', path.join('build', 'bin', 'whisper-cli')];

  for (const rel of candidates) {
    const full = path.join(WHISPER_DIR, rel);
    if (fs.existsSync(full)) return full;
  }
  return null;
}

export function isWhisperReady() {
  try {
    const modelPath = path.join(WHISPER_DIR, `ggml-${WHISPER_MODEL}.bin`);
    return fs.existsSync(modelPath) && Boolean(getWhisperBinaryPath());
  } catch {
    return false;
  }
}

export async function setupWhisper() {
  console.log('Installing whisper.cpp v' + WHISPER_VERSION + ' to', WHISPER_DIR);
  await installWhisperCpp({
    to: WHISPER_DIR,
    version: WHISPER_VERSION,
  });

  console.log('Downloading multilingual Whisper model:', WHISPER_MODEL, '(supports Hindi + English)');
  await downloadWhisperModel({
    folder: WHISPER_DIR,
    model: WHISPER_MODEL,
  });

  console.log('Whisper setup complete! Ready:', isWhisperReady());
}

function segmentsToWords(transcription = []) {
  const words = [];
  const segments = [];
  for (const item of transcription) {
    const raw = (item?.text ?? '')
      .replace(/\uFFFD/g, '')
      .replace(/\[[^\]]*\]/g, '')
      .trim();
    if (!raw) continue;
    const segStartMs = Math.max(0, Math.round(item?.offsets?.from ?? 0));
    const segEndMs = Math.max(segStartMs + 150, Math.round(item?.offsets?.to ?? segStartMs + 500));
    segments.push({ text: raw, startMs: segStartMs, endMs: segEndMs });

    const parts = raw
      .split(/\s+/)
      .map((p) => p.replace(/(.)\1{4,}/g, '$1$1'))
      .filter((p) => Boolean(p) && p.length <= 28);
    if (parts.length === 0) continue;
    const totalChars = parts.reduce((acc, p) => acc + p.length, 0) || parts.length;
    let cursorMs = segStartMs;
    const segSpan = segEndMs - segStartMs;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const frac = part.length / totalChars;
      const wDur = i === parts.length - 1 ? segEndMs - cursorMs : Math.max(80, Math.round(segSpan * frac));
      const wEnd = Math.min(segEndMs, cursorMs + wDur);
      words.push({
        text: part,
        startMs: cursorMs,
        endMs: Math.max(cursorMs + 60, wEnd),
      });
      cursorMs = wEnd;
    }
  }
  return { words, segments };
}

export async function transcribeAudio(wavPath) {
  if (!isWhisperReady()) {
    throw new Error('Whisper binary or multilingual model not installed yet');
  }

  const binaryPath = getWhisperBinaryPath();
  if (!binaryPath) {
    throw new Error('Whisper binary not found in whisper.cpp directory');
  }

  const resolvedWav = path.resolve(wavPath);
  const outBase = `${resolvedWav}.whisper`;
  const jsonPath = `${outBase}.json`;
  const cpuCount = Math.max(1, os.cpus().length);
  const threads = String(Math.min(cpuCount, Math.max(4, Math.min(6, Math.floor(cpuCount / 2)))));

  try {
    await execFileAsync(
      binaryPath,
      [
        '-m',
        path.join(WHISPER_DIR, `ggml-${WHISPER_MODEL}.bin`),
        '-f',
        resolvedWav,
        '-t',
        threads,
        '-l',
        'auto',
        '-oj',
        '-of',
        outBase,
        '-np',
      ],
      { maxBuffer: 20 * 1024 * 1024 }
    );

    const parsed = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    const { words, segments } = segmentsToWords(parsed?.transcription || []);
    const text = words.map((w) => w.text).join(' ').trim();
    return { text, words, segments };
  } finally {
    if (fs.existsSync(jsonPath)) {
      fs.unlinkSync(jsonPath);
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  setupWhisper().catch((err) => {
    console.error('Whisper setup failed:', err);
    process.exit(1);
  });
}
