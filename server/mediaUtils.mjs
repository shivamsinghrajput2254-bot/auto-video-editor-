import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import ffmpegPath from 'ffmpeg-static';
import ffprobeStatic from 'ffprobe-static';

const execFileAsync = promisify(execFile);
const ffprobePath = ffprobeStatic.path;

export async function probeVideo(filePath) {
  const { stdout } = await execFileAsync(ffprobePath, [
    '-v',
    'quiet',
    '-print_format',
    'json',
    '-show_format',
    '-show_streams',
    filePath,
  ]);
  const data = JSON.parse(stdout);
  const videoStream = (data.streams || []).find((s) => s.codec_type === 'video');
  const audioStream = (data.streams || []).find((s) => s.codec_type === 'audio');
  const durationSec = Number(data.format?.duration || videoStream?.duration || 7);

  let fps = 30;
  if (videoStream?.r_frame_rate) {
    const [num, den] = videoStream.r_frame_rate.split('/').map(Number);
    if (num && den) fps = Math.round(num / den) || 30;
  }

  return {
    width: Number(videoStream?.width || 1280),
    height: Number(videoStream?.height || 720),
    durationSec: Number.isFinite(durationSec) && durationSec > 0 ? durationSec : 7,
    fps,
    hasAudio: Boolean(audioStream),
    videoCodec: videoStream?.codec_name || 'unknown',
    audioCodec: audioStream?.codec_name || null,
  };
}

export async function extractAudio16kWav(inputPath, outWavPath) {
  await execFileAsync(ffmpegPath, [
    '-y',
    '-i',
    inputPath,
    '-vn',
    '-acodec',
    'pcm_s16le',
    '-ar',
    '16000',
    '-ac',
    '1',
    outWavPath,
  ]);
}

export async function detectSilences(inputPath, durationSec) {
  try {
    const { stderr } = await execFileAsync(
      ffmpegPath,
      ['-i', inputPath, '-af', 'silencedetect=noise=-32dB:d=0.65', '-f', 'null', '-'],
      { maxBuffer: 10 * 1024 * 1024 }
    );
    const silences = [];
    let currentStart = null;
    for (const line of stderr.split(/\r?\n/)) {
      const startMatch = line.match(/silence_start:\s*([0-9.]+)/);
      if (startMatch) {
        currentStart = Number(startMatch[1]);
      }
      const endMatch = line.match(/silence_end:\s*([0-9.]+)/);
      if (endMatch && currentStart !== null) {
        silences.push({ startSec: currentStart, endSec: Number(endMatch[1]) });
        currentStart = null;
      }
    }
    if (currentStart !== null) {
      silences.push({ startSec: currentStart, endSec: durationSec });
    }

    const speechSegments = [];
    let cursor = 0;
    for (const s of silences) {
      if (s.startSec > cursor + 0.2) {
        speechSegments.push({ startSec: Number(cursor.toFixed(2)), endSec: Number(s.startSec.toFixed(2)) });
      }
      cursor = Math.max(cursor, s.endSec);
    }
    if (durationSec > cursor + 0.2) {
      speechSegments.push({ startSec: Number(cursor.toFixed(2)), endSec: Number(durationSec.toFixed(2)) });
    }

    return {
      silenceCount: silences.length,
      silences,
      speechSegments: speechSegments.length ? speechSegments : [{ startSec: 0, endSec: durationSec }],
    };
  } catch {
    return {
      silenceCount: 0,
      silences: [],
      speechSegments: [{ startSec: 0, endSec: durationSec }],
    };
  }
}

export async function prepareVideoForRemotion(
  inputPath,
  outPath,
  { enhanceAudio = false, hasAudio = true, mirrorFlip = false } = {}
) {
  const args = ['-y', '-i', inputPath];

  if (mirrorFlip) {
    args.push('-vf', 'hflip,unsharp=5:5:0.4:5:5:0.0');
  }

  args.push(
    '-r',
    '30',
    '-g',
    '30',
    '-bf',
    '0',
    '-video_track_timescale',
    '30000',
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '18',
    '-pix_fmt',
    'yuv420p'
  );

  if (hasAudio) {
    if (enhanceAudio) {
      args.push(
        '-af',
        'highpass=f=80,afftdn=nf=-22,acompressor=threshold=-20dB:ratio=3:attack=10:release=120,loudnorm=I=-14:TP=-1.5:LRA=9'
      );
    }
    args.push('-c:a', 'aac', '-b:a', '192k');
  } else {
    args.push('-an');
  }

  args.push('-movflags', '+faststart', outPath);
  await execFileAsync(ffmpegPath, args, { maxBuffer: 20 * 1024 * 1024 });
}

export async function generateDemoClip(outPath) {
  // Generates a crisp 7-second 1280x720 30fps CFR (no B-frames) demo clip
  await execFileAsync(ffmpegPath, [
    '-y',
    '-f',
    'lavfi',
    '-i',
    'color=c=#0f172a:s=1280x720:r=30:d=7',
    '-f',
    'lavfi',
    '-i',
    'sine=frequency=220:sample_rate=44100:duration=7',
    '-filter_complex',
    "[0:v]drawbox=x='120+80*sin(t*1.2)':y='160+40*cos(t*1.5)':w=420:h=420:color=#6366f1@0.28:t=fill,drawbox=x='680-60*cos(t*1.1)':y='210+50*sin(t*1.3)':w=360:h=360:color=#06b6d4@0.24:t=fill,gblur=sigma=35[v];[1:a]afade=t=in:st=0:d=0.4,afade=t=out:st=6.4:d=0.6,volume=0.08[a]",
    '-map',
    '[v]',
    '-map',
    '[a]',
    '-r',
    '30',
    '-g',
    '30',
    '-bf',
    '0',
    '-video_track_timescale',
    '30000',
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    '128k',
    '-movflags',
    '+faststart',
    outPath,
  ]);
}
