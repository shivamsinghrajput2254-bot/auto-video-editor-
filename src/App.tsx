import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Player } from '@remotion/player';
import {
  BarChart3,
  CheckCircle2,
  Download,
  Film,
  FlipHorizontal2,
  Image as ImageIcon,
  Layers,
  Loader2,
  MapPin,
  Monitor,
  Music,
  Search,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Upload,
  Volume2,
  Wand2,
} from 'lucide-react';
import { AutoEditedVideo } from './remotion/AutoEditedVideo';
import type {
  AspectRatio,
  ColorGrade,
  EditPlan,
  FrameMode,
  MotionIntensity,
  PresetId,
  SceneItem,
  SceneVisualType,
} from './remotion/types';

const INTENSITY_OPTIONS: Array<{ id: MotionIntensity; label: string; hint: string }> = [
  { id: 'auto', label: 'Auto Smart', hint: 'Story=Minimal, Explainer=Full' },
  { id: 'minimal', label: 'Minimal', hint: 'Face-first + crisp captions' },
  { id: 'balanced', label: 'Balanced', hint: 'Brief cards + breathing room' },
  { id: 'full', label: 'Full Motion', hint: 'Max 2.5-4.5s rich charts/VS' },
];

interface UploadedVideo {
  fileId: string;
  originalName: string;
  url: string;
  meta: {
    width: number;
    height: number;
    durationSec: number;
    fps: number;
    hasAudio: boolean;
  };
}

interface RenderOutput {
  aspectRatio: AspectRatio;
  filename: string;
  url: string;
  fullPath: string;
  sizeBytes: number;
}

const THEME_LIST: Array<{
  id: PresetId;
  name: string;
  badge: string;
  desc: string;
  accent: string;
}> = [
  {
    id: 'fully-motion-graphic',
    name: 'Fully Motion Graphic',
    badge: 'Pro PiP + Charts + VS',
    desc: 'Full-screen hook & outro, face-safe PiP, live charts, stamps & B-roll',
    accent: '#10B981',
  },
  {
    id: 'text-animation',
    name: 'Edit with Text Animation',
    badge: 'Kinetic Type',
    desc: 'Explosive kinetic word bursts, stretch pops & typewriter hits',
    accent: '#FACC15',
  },
  {
    id: 'podcast-feel',
    name: 'Podcast Feel',
    badge: 'Reels / Viral',
    desc: 'Punchy zoom beats, boxed Hinglish captions & floating cards',
    accent: '#FACC15',
  },
  {
    id: 'cinematic-feel',
    name: 'Cinematic Feel',
    badge: 'Film / Anamorphic',
    desc: 'Anamorphic bars, minimal film polish, light leaks & slow dolly',
    accent: '#FB923C',
  },
  {
    id: 'gaming-feel',
    name: 'Gaming Feel',
    badge: 'Neon HUD + Glitch',
    desc: 'RGB cyber HUD, XP bar, glitch splits & high-energy hits',
    accent: '#22D3EE',
  },
  {
    id: 'simple-captions',
    name: 'Simple with Text Caption',
    badge: 'Clean Minimal',
    desc: 'Natural polish with razor-sharp Hinglish captions, zero clutter',
    accent: '#F8FAFC',
  },
  {
    id: 'vox-documentary',
    name: 'Documentary / Vox News',
    badge: 'News / Maps / Data',
    desc: 'Editorial grid, newspaper highlights, self-drawing charts & maps',
    accent: '#F97316',
  },
];

const CITIES = [
  'Delhi',
  'Bengaluru',
  'Mumbai',
  'Hyderabad',
  'India',
  'Dubai',
  'London',
  'New York',
  'USA',
  'Tokyo',
  'Singapore',
];

const PIPELINE_STEPS = [
  '1. Audio & Mirror Clean',
  '2. Hinglish Script Extract',
  '3. Pro Motion Scenes + B-Roll',
  '4. Timeline Ready',
];

export default function App() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgmInputRef = useRef<HTMLInputElement>(null);

  const [health, setHealth] = useState<{ whisperReady: boolean } | null>(null);
  const [video, setVideo] = useState<UploadedVideo | null>(null);
  const [preset, setPreset] = useState<PresetId>('fully-motion-graphic');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('9:16');
  const [motionIntensity, setMotionIntensity] = useState<MotionIntensity>('auto');
  const [enhanceAudio, setEnhanceAudio] = useState<boolean>(true);
  const [mirrorFlip, setMirrorFlip] = useState<boolean>(false);
  const [brandName, setBrandName] = useState<string>('ADP WEALTH');
  const [brandTagline, setBrandTagline] = useState<string>('FINANCE SIMPLIFIED');
  const [bgmUrl, setBgmUrl] = useState<string>('');
  const [bgmName, setBgmName] = useState<string>('');
  const [bgmVolume, setBgmVolume] = useState<number>(0.12);
  const [geminiApiKey, setGeminiApiKey] = useState<string>('');
  const [showAiBox, setShowAiBox] = useState<boolean>(false);

  const [customScript, setCustomScript] = useState<string>('');
  const [cachedWords, setCachedWords] = useState<unknown[]>([]);
  const [editPlan, setEditPlan] = useState<EditPlan | null>(null);
  const [silencesCount, setSilencesCount] = useState<number>(0);
  const [transcriptSource, setTranscriptSource] = useState<string>('');
  const [pipelineStage, setPipelineStage] = useState<number>(0);
  const [swapQueries, setSwapQueries] = useState<Record<string, string>>({});
  const [swappingSceneId, setSwappingSceneId] = useState<string>('');

  const [busyText, setBusyText] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [renderStatus, setRenderStatus] = useState<'idle' | 'bundling' | 'rendering' | 'done' | 'error'>('idle');
  const [renderProgress, setRenderProgress] = useState<number>(0);
  const [outputs, setOutputs] = useState<RenderOutput[]>([]);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setHealth(d))
      .catch(() => {});
  }, []);

  const runFullPipeline = async (
    targetVideo: UploadedVideo,
    nextPreset: PresetId = preset,
    nextAspect: AspectRatio = aspectRatio,
    nextScript: string = '',
    nextEnhance: boolean = enhanceAudio,
    nextMirror: boolean = mirrorFlip,
    nextIntensity: MotionIntensity = motionIntensity
  ) => {
    setErrorMsg('');
    setPipelineStage(1);
    setBusyText('Extracting voice, Hinglish script & building motion graphics...');

    const stageTimer1 = setTimeout(() => setPipelineStage(2), 900);
    const stageTimer2 = setTimeout(() => setPipelineStage(3), 2400);

    try {
      const resp = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileId: targetVideo.fileId,
          preset: nextPreset,
          aspectRatio: nextAspect,
          motionIntensity: nextIntensity,
          enhanceAudio: nextEnhance,
          mirrorFlip: nextMirror,
          customScript: nextScript,
          geminiApiKey,
          options: {
            brandName,
            brandTagline,
            bgmUrl,
            bgmVolume,
            motionIntensity: nextIntensity,
            colorGrade: 'minimal',
          },
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Analysis failed');

      clearTimeout(stageTimer1);
      clearTimeout(stageTimer2);
      setPipelineStage(4);

      setEditPlan(data.editPlan);
      setCachedWords(data.words || []);
      setCustomScript(data.transcript?.text || '');
      setTranscriptSource(data.transcript?.source || 'fallback');
      setSilencesCount(data.silences?.silenceCount || 0);

      const initialQueries: Record<string, string> = {};
      for (const sc of data.editPlan?.scenes || []) {
        initialQueries[sc.id] = sc.searchQuery || '';
      }
      setSwapQueries(initialQueries);
    } catch (err: unknown) {
      clearTimeout(stageTimer1);
      clearTimeout(stageTimer2);
      setPipelineStage(0);
      setErrorMsg(err instanceof Error ? err.message : 'Analyze error');
    } finally {
      setBusyText('');
    }
  };

  const runInstantRestyle = async (
    nextPreset: PresetId,
    nextAspect: AspectRatio,
    nextScenes?: SceneItem[],
    nextIntensity: MotionIntensity = motionIntensity
  ) => {
    if (!editPlan) return;
    setErrorMsg('');
    try {
      const resp = await fetch('/api/restyle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          editPlan,
          words: cachedWords,
          scenes: nextScenes || editPlan.scenes,
          rawText: customScript,
          preset: nextPreset,
          aspectRatio: nextAspect,
          motionIntensity: nextIntensity,
          options: {
            sfxVolume: editPlan.sfxVolume,
            brandName,
            brandTagline,
            bgmUrl,
            bgmVolume,
            motionIntensity: nextIntensity,
            colorGrade: editPlan.colorGrade,
          },
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Restyle failed');
      setEditPlan(data.editPlan);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Theme switch failed');
    }
  };

  const handleUploadFile = async (file: File) => {
    setBusyText('Uploading raw clip...');
    setErrorMsg('');
    setOutputs([]);
    setRenderStatus('idle');
    setPipelineStage(1);
    try {
      const form = new FormData();
      form.append('video', file);
      const resp = await fetch('/api/upload', { method: 'POST', body: form });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Upload failed');
      setVideo(data);
      setCustomScript('');
      await runFullPipeline(data, preset, aspectRatio, '', enhanceAudio, mirrorFlip);
    } catch (err: unknown) {
      setPipelineStage(0);
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed');
      setBusyText('');
    }
  };

  const handleUploadBgm = async (file: File) => {
    try {
      const form = new FormData();
      form.append('bgm', file);
      const resp = await fetch('/api/upload-bgm', { method: 'POST', body: form });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'BGM upload failed');
      setBgmUrl(data.bgmUrl);
      setBgmName(data.filename);
      if (editPlan) {
        setEditPlan({ ...editPlan, bgmUrl: data.bgmUrl, bgmVolume });
      }
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'BGM upload failed');
    }
  };

  const handleUploadSceneImage = async (sceneId: string, file: File) => {
    if (!editPlan) return;
    setSwappingSceneId(sceneId);
    try {
      const form = new FormData();
      form.append('image', file);
      const resp = await fetch('/api/upload-scene-image', { method: 'POST', body: form });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Image upload failed');
      const updatedScenes = editPlan.scenes.map((sc) =>
        sc.id === sceneId
          ? {
              ...sc,
              assetUrl: data.assetUrl,
              assetSource: data.assetSource,
              visualType: 'broll-card' as const,
              layout: 'pip-stage' as const,
              userLockedVisual: true,
            }
          : sc
      );
      setEditPlan({ ...editPlan, scenes: updatedScenes });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Scene image upload failed');
    } finally {
      setSwappingSceneId('');
    }
  };

  const handleLoadDemo = async () => {
    setBusyText('Preparing Demo Clip & Pro Motion Graphics...');
    setErrorMsg('');
    setOutputs([]);
    setRenderStatus('idle');
    setPipelineStage(1);
    try {
      const resp = await fetch('/api/demo-clip', { method: 'POST' });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Demo failed');
      const demoScript =
        'Mutual Fund ya Index Fund ye ek hi cheez hai ya antar? Darasal Index Fund bhi Mutual Fund hi hai lekin NIFTY 50 track karta hai.';
      setVideo(data);
      setCustomScript(demoScript);
      await runFullPipeline(data, preset, aspectRatio, demoScript, false, false);
    } catch (err: unknown) {
      setPipelineStage(0);
      setErrorMsg(err instanceof Error ? err.message : 'Demo load failed');
      setBusyText('');
    }
  };

  const handleThemeChange = async (nextPreset: PresetId) => {
    setPreset(nextPreset);
    if (editPlan) {
      await runInstantRestyle(nextPreset, aspectRatio, undefined, motionIntensity);
    } else if (video) {
      await runFullPipeline(video, nextPreset, aspectRatio, customScript, enhanceAudio, mirrorFlip, motionIntensity);
    }
  };

  const handleAspectChange = async (nextAspect: AspectRatio) => {
    setAspectRatio(nextAspect);
    if (editPlan) {
      await runInstantRestyle(preset, nextAspect, undefined, motionIntensity);
    } else if (video) {
      await runFullPipeline(video, preset, nextAspect, customScript, enhanceAudio, mirrorFlip, motionIntensity);
    }
  };

  const handleIntensityChange = async (nextIntensity: MotionIntensity) => {
    setMotionIntensity(nextIntensity);
    if (editPlan) {
      await runInstantRestyle(preset, aspectRatio, undefined, nextIntensity);
    } else if (video) {
      await runFullPipeline(video, preset, aspectRatio, customScript, enhanceAudio, mirrorFlip, nextIntensity);
    }
  };

  const handleSceneVisualChange = (sceneId: string, nextType: SceneVisualType) => {
    if (!editPlan) return;
    const updatedScenes = editPlan.scenes.map((sc) =>
      sc.id === sceneId
        ? {
            ...sc,
            visualType: nextType,
            layout:
              nextType === 'speaker-focus' || nextType === 'outro-cta' || nextType === 'vs-battle'
                ? ('full-video' as const)
                : ('pip-stage' as const),
            userLockedVisual: true,
          }
        : sc
    );
    setEditPlan({ ...editPlan, scenes: updatedScenes });
  };

  const handleSceneHeadlineChange = (sceneId: string, headline: string) => {
    if (!editPlan) return;
    setEditPlan({
      ...editPlan,
      scenes: editPlan.scenes.map((sc) => (sc.id === sceneId ? { ...sc, headline } : sc)),
    });
  };

  const handleSwapAsset = async (scene: SceneItem) => {
    const query = (swapQueries[scene.id] || scene.searchQuery || scene.headline).trim();
    if (!query || !editPlan) return;
    setSwappingSceneId(scene.id);
    try {
      const resp = await fetch('/api/fetch-asset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, headline: scene.headline }),
      });
      const asset = await resp.json();
      if (!resp.ok) throw new Error(asset.error || 'Failed to fetch asset');
      const updatedScenes = editPlan.scenes.map((sc) =>
        sc.id === scene.id
          ? {
              ...sc,
              searchQuery: query,
              assetUrl: asset.assetUrl,
              assetSource: asset.assetSource,
              visualType: 'broll-card' as const,
              layout: 'pip-stage' as const,
              userLockedVisual: true,
            }
          : sc
      );
      setEditPlan({ ...editPlan, scenes: updatedScenes });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Asset swap failed');
    } finally {
      setSwappingSceneId('');
    }
  };

  const handleRender = async (target: AspectRatio | 'both') => {
    if (!editPlan) return;
    setErrorMsg('');
    setOutputs([]);
    setRenderStatus('bundling');
    setRenderProgress(0);

    try {
      const resp = await fetch('/api/render', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ editPlan, aspectRatio: target }),
      });
      const { jobId, error } = await resp.json();
      if (!resp.ok) throw new Error(error || 'Failed to start render');

      const poll = setInterval(async () => {
        try {
          const jr = await fetch(`/api/jobs/${jobId}`);
          const job = await jr.json();
          setRenderStatus(job.status);
          setRenderProgress(job.progress || 0);
          if (job.status === 'done') {
            clearInterval(poll);
            setOutputs(job.outputs || []);
          } else if (job.status === 'error') {
            clearInterval(poll);
            setErrorMsg(job.error || 'Render failed');
          }
        } catch {
          clearInterval(poll);
          setRenderStatus('error');
          setErrorMsg('Lost connection while checking render progress');
        }
      }, 900);
    } catch (err: unknown) {
      setRenderStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Render error');
    }
  };

  const playerDims = useMemo(() => {
    const isVert = (editPlan?.aspectRatio || aspectRatio) === '9:16';
    return {
      width: isVert ? 1080 : 1920,
      height: isVert ? 1920 : 1080,
      isVert,
    };
  }, [editPlan?.aspectRatio, aspectRatio]);

  return (
    <div style={{ maxWidth: 1480, margin: '0 auto', padding: '18px 24px 48px' }}>
      <header
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 18,
          paddingBottom: 14,
          borderBottom: '1px solid rgba(148,163,184,0.16)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              background: 'linear-gradient(135deg, #10B981, #38BDF8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#042F2E',
            }}
          >
            <Wand2 size={22} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 900, fontFamily: 'Outfit, sans-serif' }}>
              AutoEdit Studio v3
            </h1>
            <p style={{ margin: 0, fontSize: 13, color: '#94A3B8' }}>
              Upload clip → Auto Hinglish Script + 10 Pro Motion Graphics + Minimal Natural Polish!
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            className="btn-secondary"
            style={{ fontSize: 12, padding: '6px 12px' }}
            onClick={() => setShowAiBox((v) => !v)}
          >
            <Sparkles size={13} color="#FACC15" /> AI Director Boost (Optional)
          </button>
          <span
            style={{
              fontSize: 12,
              padding: '6px 12px',
              borderRadius: 999,
              background: health?.whisperReady ? 'rgba(16,185,129,0.15)' : 'rgba(250,204,21,0.14)',
              border: `1px solid ${health?.whisperReady ? 'rgba(16,185,129,0.4)' : 'rgba(250,204,21,0.4)'}`,
              color: health?.whisperReady ? '#6EE7B7' : '#FDE047',
            }}
          >
            {health?.whisperReady ? 'Whisper + Hinglish v3 Ready' : 'Hinglish Sync Ready'}
          </span>
        </div>
      </header>

      {showAiBox && (
        <div className="studio-card" style={{ padding: 14, marginBottom: 16, display: 'flex', gap: 10, alignItems: 'center' }}>
          <span style={{ fontSize: 12, color: '#CBD5E1', whiteSpace: 'nowrap' }}>
            Gemini API Key (Optional):
          </span>
          <input
            type="password"
            className="studio-input"
            placeholder="AIza... ya AQ... (blank chhod doge to Smart Offline Director kaam karega)"
            value={geminiApiKey}
            onChange={(e) => setGeminiApiKey(e.target.value)}
          />
        </div>
      )}

      {pipelineStage > 0 && (
        <div
          className="studio-card"
          style={{
            padding: '12px 16px',
            marginBottom: 16,
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 10,
          }}
        >
          {PIPELINE_STEPS.map((label, idx) => {
            const stepNum = idx + 1;
            const done = pipelineStage > stepNum || pipelineStage === 4;
            const active = pipelineStage === stepNum && pipelineStage < 4;
            return (
              <div
                key={label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 12,
                  fontWeight: 700,
                  color: done ? '#6EE7B7' : active ? '#FACC15' : '#64748B',
                }}
              >
                {done ? (
                  <CheckCircle2 size={15} />
                ) : active ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <span style={{ width: 15, textAlign: 'center' }}>•</span>
                )}
                <span>{label}</span>
              </div>
            );
          })}
        </div>
      )}

      {errorMsg && (
        <div
          style={{
            marginBottom: 16,
            padding: '12px 16px',
            borderRadius: 12,
            background: 'rgba(239,68,68,0.14)',
            border: '1px solid rgba(239,68,68,0.4)',
            color: '#FCA5A5',
            fontSize: 13,
          }}
        >
          {errorMsg}
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(410px, 1.15fr) minmax(360px, 1fr)',
          gap: 22,
          alignItems: 'start',
        }}
      >
        {/* LEFT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* 1. Upload Clip + Mirror + Voice + Brand + BGM */}
          <section className="studio-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Upload size={16} color="#10B981" /> 1. Raw Video Clip &amp; Branding
              </h2>
              <button type="button" className="btn-secondary" onClick={handleLoadDemo} disabled={Boolean(busyText)}>
                <Sparkles size={14} color="#FACC15" /> Try Demo Clip
              </button>
            </div>

            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files?.[0];
                if (f) handleUploadFile(f);
              }}
              style={{
                border: '1.5px dashed rgba(148,163,184,0.35)',
                borderRadius: 12,
                padding: '16px 14px',
                textAlign: 'center',
                cursor: 'pointer',
                background: 'rgba(9,11,16,0.55)',
              }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUploadFile(f);
                }}
              />
              {video ? (
                <div style={{ fontSize: 13 }}>
                  <strong style={{ color: '#10B981' }}>{video.originalName}</strong>
                  <div style={{ color: '#94A3B8', marginTop: 4 }}>
                    {video.meta.width}×{video.meta.height} • {video.meta.durationSec.toFixed(1)}s •{' '}
                    {silencesCount} silent pauses • Click to replace
                  </div>
                </div>
              ) : (
                <div style={{ fontSize: 13, color: '#CBD5E1' }}>
                  Click ya Drag &amp; Drop karo apni <strong>.MP4 / .MOV</strong> clip!
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 12 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: '#CBD5E1', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={enhanceAudio}
                  onChange={(e) => setEnhanceAudio(e.target.checked)}
                />
                <Volume2 size={14} color="#38BDF8" /> Studio Voice Cleanup
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, color: '#CBD5E1', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={mirrorFlip}
                  onChange={(e) => {
                    const next = e.target.checked;
                    setMirrorFlip(next);
                    if (video) {
                      runFullPipeline(video, preset, aspectRatio, customScript, enhanceAudio, next);
                    }
                  }}
                />
                <FlipHorizontal2 size={14} color="#FACC15" /> Mirror Flip (Front-Camera Logo Seedha)
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, marginTop: 12, alignItems: 'end' }}>
              <div>
                <label style={{ fontSize: 11, color: '#94A3B8', display: 'block', marginBottom: 4 }}>
                  Channel / Brand Pill
                </label>
                <input
                  className="studio-input"
                  value={brandName}
                  onChange={(e) => {
                    setBrandName(e.target.value);
                    if (editPlan) setEditPlan({ ...editPlan, brandName: e.target.value });
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, color: '#94A3B8', display: 'block', marginBottom: 4 }}>
                  Tagline
                </label>
                <input
                  className="studio-input"
                  value={brandTagline}
                  onChange={(e) => {
                    setBrandTagline(e.target.value);
                    if (editPlan) setEditPlan({ ...editPlan, brandTagline: e.target.value });
                  }}
                />
              </div>
              <div>
                <input
                  ref={bgmInputRef}
                  type="file"
                  accept="audio/*"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleUploadBgm(f);
                  }}
                />
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ fontSize: 12, padding: '9px 12px' }}
                  onClick={() => bgmInputRef.current?.click()}
                >
                  <Music size={13} color="#10B981" /> {bgmName ? 'BGM ✓' : 'Add BGM'}
                </button>
              </div>
            </div>
          </section>

          {/* 2. 7 Professional Edit Themes */}
          <section className="studio-card" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Film size={16} color="#FACC15" /> 2. Apna Edit Theme Chuno (7 Styles)
              </h2>

              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => handleAspectChange('9:16')}
                  className="btn-secondary"
                  style={{
                    padding: '6px 10px',
                    fontSize: 12,
                    borderColor: aspectRatio === '9:16' ? '#10B981' : undefined,
                    color: aspectRatio === '9:16' ? '#10B981' : undefined,
                  }}
                >
                  <Smartphone size={13} /> 9:16 Reels
                </button>
                <button
                  type="button"
                  onClick={() => handleAspectChange('16:9')}
                  className="btn-secondary"
                  style={{
                    padding: '6px 10px',
                    fontSize: 12,
                    borderColor: aspectRatio === '16:9' ? '#38BDF8' : undefined,
                    color: aspectRatio === '16:9' ? '#38BDF8' : undefined,
                  }}
                >
                  <Monitor size={13} /> 16:9 YouTube
                </button>
              </div>
            </div>

            {editPlan?.genreInfo && (
              <div
                style={{
                  marginBottom: 12,
                  padding: '9px 12px',
                  borderRadius: 10,
                  background: 'rgba(16,185,129,0.1)',
                  border: '1px solid rgba(16,185,129,0.32)',
                  fontSize: 12,
                  color: '#A7F3D0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span>
                  <strong>Smart Detect: {editPlan.genreInfo.label}</strong> →{' '}
                  {(editPlan.genreInfo.effectiveIntensity || editPlan.genreInfo.recommendedIntensity).toUpperCase()} Motion
                </span>
                <span style={{ fontSize: 11, color: '#6EE7B7' }}>{editPlan.genreInfo.reason}</span>
              </div>
            )}

            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 11, color: '#94A3B8', marginBottom: 6, fontWeight: 700 }}>
                Motion Graphic Intensity (Storytelling = Minimal, Explainer = Full):
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 7 }}>
                {INTENSITY_OPTIONS.map((opt) => {
                  const active = motionIntensity === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleIntensityChange(opt.id)}
                      style={{
                        padding: '8px 8px',
                        borderRadius: 10,
                        cursor: 'pointer',
                        textAlign: 'left',
                        background: active ? 'rgba(56,189,248,0.16)' : 'rgba(9,11,16,0.55)',
                        border: `1.5px solid ${active ? '#38BDF8' : 'rgba(148,163,184,0.16)'}`,
                        color: '#F8FAFC',
                      }}
                    >
                      <div style={{ fontSize: 12, fontWeight: 800, color: active ? '#7DD3FC' : '#F8FAFC' }}>
                        {opt.label}
                      </div>
                      <div style={{ fontSize: 10, color: '#94A3B8', marginTop: 2 }}>{opt.hint}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 9 }}>
              {THEME_LIST.map((t) => {
                const active = preset === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleThemeChange(t.id)}
                    style={{
                      textAlign: 'left',
                      padding: 11,
                      borderRadius: 12,
                      cursor: 'pointer',
                      background: active ? 'rgba(255,255,255,0.09)' : 'rgba(9,11,16,0.65)',
                      border: `1.5px solid ${active ? t.accent : 'rgba(148,163,184,0.16)'}`,
                      color: '#F8FAFC',
                    }}
                  >
                    <div style={{ fontWeight: 800, fontSize: 13, marginBottom: 4 }}>{t.name}</div>
                    <span
                      style={{
                        display: 'inline-block',
                        fontSize: 10,
                        fontWeight: 700,
                        padding: '2px 7px',
                        borderRadius: 999,
                        background: `${t.accent}22`,
                        color: t.accent,
                        marginBottom: 4,
                      }}
                    >
                      {t.badge}
                    </span>
                    <div style={{ fontSize: 11, color: '#94A3B8', lineHeight: 1.32 }}>{t.desc}</div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Pro Scene-by-Scene Visual Timeline */}
          {editPlan && editPlan.scenes?.length > 0 && (
            <section className="studio-card" style={{ padding: 16 }}>
              <h2 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Layers size={16} color="#10B981" /> 3. Motion Graphic Timeline ({editPlan.scenes.length} Scenes)
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 340, overflowY: 'auto', paddingRight: 4 }}>
                {editPlan.scenes.map((sc) => {
                  const startSec = (sc.startFrame / editPlan.fps).toFixed(1);
                  const endSec = (sc.endFrame / editPlan.fps).toFixed(1);
                  return (
                    <div
                      key={sc.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '78px 1fr',
                        gap: 12,
                        padding: 10,
                        borderRadius: 12,
                        background: 'rgba(9,11,16,0.72)',
                        border: '1px solid rgba(148,163,184,0.16)',
                        alignItems: 'center',
                      }}
                    >
                      <label
                        title="Click to upload custom image"
                        style={{
                          width: 78,
                          height: 58,
                          borderRadius: 8,
                          overflow: 'hidden',
                          background: '#0F172A',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '1px solid rgba(148,163,184,0.22)',
                          cursor: 'pointer',
                        }}
                      >
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleUploadSceneImage(sc.id, f);
                          }}
                        />
                        {sc.assetUrl ? (
                          <img
                            src={sc.assetUrl}
                            alt={sc.headline}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          <ImageIcon size={20} color="#64748B" />
                        )}
                      </label>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: 11, color: '#6EE7B7', fontWeight: 800, whiteSpace: 'nowrap' }}>
                            {startSec}s–{endSec}s
                          </span>
                          <input
                            className="studio-input"
                            style={{ padding: '4px 8px', fontSize: 11, fontWeight: 700 }}
                            value={sc.headline}
                            onChange={(e) => handleSceneHeadlineChange(sc.id, e.target.value)}
                          />
                          <select
                            className="studio-input"
                            style={{ width: 155, padding: '4px 8px', fontSize: 11 }}
                            value={sc.visualType}
                            onChange={(e) => handleSceneVisualChange(sc.id, e.target.value as SceneVisualType)}
                          >
                            <option value="vs-battle">VS Battle Cards</option>
                            <option value="nested-umbrella">Nested Umbrella</option>
                            <option value="no-stamp">No Manual Stamp</option>
                            <option value="line-chart">Live Line Chart</option>
                            <option value="dual-curve">Dual Curve Chart</option>
                            <option value="checklist-gauge">3-Step + Riskometer</option>
                            <option value="outro-cta">Outro Subscribe CTA</option>
                            <option value="broll-card">B-Roll Visual</option>
                            <option value="kinetic-burst">Kinetic Text</option>
                            <option value="motion-ui">Motion UI Card</option>
                            <option value="newspaper-card">Vox Newspaper</option>
                            <option value="stat-chart">Bar Stat Chart</option>
                            <option value="animated-map">Animated Map</option>
                            <option value="speaker-focus">Speaker Full-Screen</option>
                          </select>
                        </div>

                        <div style={{ display: 'flex', gap: 6 }}>
                          <input
                            className="studio-input"
                            style={{ padding: '5px 8px', fontSize: 11 }}
                            placeholder="Swap B-roll topic..."
                            value={swapQueries[sc.id] ?? sc.searchQuery}
                            onChange={(e) =>
                              setSwapQueries({ ...swapQueries, [sc.id]: e.target.value })
                            }
                          />
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ padding: '4px 10px', fontSize: 11, whiteSpace: 'nowrap' }}
                            disabled={swappingSceneId === sc.id}
                            onClick={() => handleSwapAsset(sc)}
                          >
                            <Search size={12} /> {swappingSceneId === sc.id ? '...' : 'Swap'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 4. Hinglish Script & Minimal Polish */}
          {editPlan && (
            <section className="studio-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                <SlidersHorizontal size={16} color="#FACC15" /> 4. Hinglish Subtitles, Color &amp; Sound
              </h2>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <label style={{ fontSize: 11, color: '#94A3B8' }}>
                    Hinglish Script ({transcriptSource || 'auto'})
                  </label>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: '4px 10px', fontSize: 11 }}
                    onClick={() =>
                      video &&
                      runFullPipeline(video, preset, aspectRatio, customScript, enhanceAudio, mirrorFlip)
                    }
                  >
                    Re-Sync Hinglish + Scenes
                  </button>
                </div>
                <textarea
                  className="studio-input"
                  rows={2}
                  value={customScript}
                  onChange={(e) => setCustomScript(e.target.value)}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div style={{ padding: 10, borderRadius: 10, background: 'rgba(9,11,16,0.65)', border: '1px solid rgba(148,163,184,0.16)' }}>
                  <label style={{ fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <input
                      type="checkbox"
                      checked={editPlan.mapCard.enabled}
                      onChange={(e) =>
                        setEditPlan({
                          ...editPlan,
                          mapCard: { ...editPlan.mapCard, enabled: e.target.checked },
                        })
                      }
                    />
                    <MapPin size={13} color="#38BDF8" /> Animated Map Route
                  </label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <select
                      className="studio-input"
                      value={editPlan.mapCard.fromCity}
                      onChange={(e) => {
                        const fromCity = e.target.value;
                        setEditPlan({
                          ...editPlan,
                          mapCard: { ...editPlan.mapCard, fromCity, label: `${fromCity} → ${editPlan.mapCard.toCity}` },
                        });
                      }}
                    >
                      {CITIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <select
                      className="studio-input"
                      value={editPlan.mapCard.toCity}
                      onChange={(e) => {
                        const toCity = e.target.value;
                        setEditPlan({
                          ...editPlan,
                          mapCard: { ...editPlan.mapCard, toCity, label: `${editPlan.mapCard.fromCity} → ${toCity}` },
                        });
                      }}
                    >
                      {CITIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ padding: 10, borderRadius: 10, background: 'rgba(9,11,16,0.65)', border: '1px solid rgba(148,163,184,0.16)' }}>
                  <label style={{ fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <input
                      type="checkbox"
                      checked={editPlan.statCard.enabled}
                      onChange={(e) =>
                        setEditPlan({
                          ...editPlan,
                          statCard: { ...editPlan.statCard, enabled: e.target.checked },
                        })
                      }
                    />
                    <BarChart3 size={13} color="#F97316" /> Extra Stat Card
                  </label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      className="studio-input"
                      value={editPlan.statCard.value}
                      onChange={(e) =>
                        setEditPlan({
                          ...editPlan,
                          statCard: { ...editPlan.statCard, value: e.target.value },
                        })
                      }
                    />
                    <input
                      className="studio-input"
                      value={editPlan.statCard.label}
                      onChange={(e) =>
                        setEditPlan({
                          ...editPlan,
                          statCard: { ...editPlan.statCard, label: e.target.value },
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                <div>
                  <label style={{ fontSize: 11, color: '#94A3B8', display: 'block', marginBottom: 4 }}>
                    Frame Fit
                  </label>
                  <select
                    className="studio-input"
                    value={editPlan.frameMode}
                    onChange={(e) =>
                      setEditPlan({ ...editPlan, frameMode: e.target.value as FrameMode })
                    }
                  >
                    <option value="cover">Full Crop Cover</option>
                    <option value="blur-fit">Smart Framed</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: 11, color: '#94A3B8', display: 'block', marginBottom: 4 }}>
                    Color Correction
                  </label>
                  <select
                    className="studio-input"
                    value={editPlan.colorGrade}
                    onChange={(e) =>
                      setEditPlan({ ...editPlan, colorGrade: e.target.value as ColorGrade })
                    }
                  >
                    <option value="minimal">Minimal Natural (Recommended)</option>
                    <option value="none">Original (None)</option>
                    <option value="cinematic">Subtle Cinematic</option>
                    <option value="luxury-dark">Luxury Dark</option>
                    <option value="editorial-warm">Editorial Warm</option>
                    <option value="teal-orange">Teal &amp; Orange</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: 11, color: '#94A3B8', display: 'block', marginBottom: 4 }}>
                    SFX ({Math.round(editPlan.sfxVolume * 100)}%) • BGM ({Math.round(bgmVolume * 100)}%)
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={editPlan.sfxVolume}
                    onChange={(e) =>
                      setEditPlan({ ...editPlan, sfxVolume: Number(e.target.value) })
                    }
                    style={{ width: '100%', marginTop: 8 }}
                  />
                </div>
              </div>
            </section>
          )}
        </div>

        {/* RIGHT COLUMN: Live Remotion Preview & 1080p Export */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, position: 'sticky', top: 18 }}>
          <section className="studio-card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h2 style={{ margin: 0, fontSize: 15, fontWeight: 800 }}>
                5. Live Motion Preview ({playerDims.isVert ? '9:16 Reels' : '16:9 YouTube'})
              </h2>
              {busyText && (
                <span style={{ fontSize: 12, color: '#FACC15', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Loader2 size={14} className="animate-spin" /> {busyText}
                </span>
              )}
            </div>

            <div
              style={{
                background: '#040508',
                borderRadius: 14,
                padding: 14,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: 430,
                border: '1px solid rgba(148,163,184,0.14)',
              }}
            >
              {editPlan ? (
                <Player
                  component={AutoEditedVideo}
                  inputProps={{ editPlan, isPreview: true }}
                  durationInFrames={editPlan.durationInFrames}
                  fps={editPlan.fps}
                  compositionWidth={playerDims.width}
                  compositionHeight={playerDims.height}
                  controls
                  loop
                  style={{
                    width: playerDims.isVert ? 295 : '100%',
                    maxHeight: 530,
                    aspectRatio: playerDims.isVert ? '9 / 16' : '16 / 9',
                    borderRadius: 12,
                    overflow: 'hidden',
                  }}
                />
              ) : (
                <div style={{ textAlign: 'center', color: '#94A3B8', fontSize: 14, maxWidth: 340 }}>
                  Apni video clip upload karo ya <strong>&ldquo;Try Demo Clip&rdquo;</strong> dabao — yahan live edited motion graphic preview chalega!
                </div>
              )}
            </div>

            {editPlan && (
              <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={renderStatus === 'bundling' || renderStatus === 'rendering'}
                    onClick={() => handleRender(aspectRatio)}
                  >
                    <Download size={16} /> Export {aspectRatio} 1080p MP4
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ borderColor: '#10B981', color: '#6EE7B7' }}
                    disabled={renderStatus === 'bundling' || renderStatus === 'rendering'}
                    onClick={() => handleRender('both')}
                  >
                    <Sparkles size={15} /> Export Both (9:16 + 16:9)
                  </button>
                </div>

                {(renderStatus === 'bundling' || renderStatus === 'rendering') && (
                  <div style={{ padding: 12, borderRadius: 10, background: 'rgba(9,11,16,0.75)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                      <span>
                        {renderStatus === 'bundling' ? 'Preparing Remotion engine...' : 'Rendering 1080p H.264 MP4...'}
                      </span>
                      <strong>{renderProgress}%</strong>
                    </div>
                    <div style={{ height: 8, borderRadius: 999, background: 'rgba(148,163,184,0.2)', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${Math.max(4, renderProgress)}%`,
                          background: 'linear-gradient(90deg, #10B981, #38BDF8)',
                          transition: 'width 0.25s ease',
                        }}
                      />
                    </div>
                  </div>
                )}

                {outputs.length > 0 && (
                  <div
                    style={{
                      padding: 14,
                      borderRadius: 12,
                      background: 'rgba(16,185,129,0.1)',
                      border: '1px solid rgba(16,185,129,0.35)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, color: '#6EE7B7', fontSize: 13 }}>
                      <CheckCircle2 size={16} /> Final 1080p Edited MP4 Ready!
                    </div>
                    {outputs.map((out) => (
                      <div
                        key={out.filename}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          background: 'rgba(9,11,16,0.75)',
                          padding: '9px 12px',
                          borderRadius: 10,
                          fontSize: 12,
                        }}
                      >
                        <div>
                          <strong>{out.aspectRatio}</strong> • {(out.sizeBytes / (1024 * 1024)).toFixed(2)} MB
                          <div style={{ color: '#94A3B8', fontSize: 11 }}>{out.filename}</div>
                        </div>
                        <a
                          href={out.url}
                          download={out.filename}
                          className="btn-primary"
                          style={{ padding: '7px 12px', fontSize: 12, textDecoration: 'none' }}
                        >
                          <Download size={14} /> Download
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
