import React from 'react';
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  Video,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { AnimatedMapCard } from './components/AnimatedMapCard';
import { HookCard } from './components/HookCard';
import { KineticCaptions } from './components/KineticCaptions';
import { LowerThird } from './components/LowerThird';
import { MotionStageBackground } from './components/MotionStageBackground';
import { SceneVisualLayer } from './components/SceneVisualLayer';
import { StatChartCard } from './components/StatChartCard';
import { TransitionsOverlay } from './components/TransitionsOverlay';
import type { AutoEditedVideoProps, ColorGrade } from './types';

// Minimal natural color polish by default (no heavy color shifts)
const GRADE_FILTER: Record<ColorGrade, string> = {
  none: 'none',
  minimal: 'contrast(1.03) saturate(1.04) brightness(1.01)',
  cinematic: 'contrast(1.06) saturate(1.08) brightness(1.01)',
  'teal-orange': 'contrast(1.1) saturate(1.15) hue-rotate(-4deg)',
  'luxury-dark': 'contrast(1.08) saturate(0.96) brightness(0.98)',
  'editorial-warm': 'contrast(1.05) saturate(1.05) sepia(0.06)',
};

export const AutoEditedVideo: React.FC<AutoEditedVideoProps> = ({
  editPlan,
  isPreview = false,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Compute dynamic zoom punch scale from zoomBeats
  let zoomScale = 1;
  for (const beat of editPlan.zoomBeats || []) {
    if (frame >= beat.startFrame && frame <= beat.endFrame) {
      const mid = (beat.startFrame + beat.endFrame) / 2;
      zoomScale = interpolate(
        frame,
        [beat.startFrame, mid, beat.endFrame],
        [beat.fromScale, beat.toScale, beat.fromScale],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
      );
      break;
    }
  }

  const scenes = editPlan.scenes || [];
  const activeSceneIndex = scenes.findIndex(
    (s) => frame >= s.startFrame && frame < s.endFrame
  );
  const activeScene = activeSceneIndex >= 0 ? scenes[activeSceneIndex] : undefined;

  const isVertical = editPlan.aspectRatio === '9:16';
  const isSimple = editPlan.preset === 'simple-captions';
  const isPipStage =
    !isSimple &&
    activeScene?.layout === 'pip-stage' &&
    activeScene?.visualType !== 'speaker-focus' &&
    activeScene?.visualType !== 'hook' &&
    activeScene?.visualType !== 'vs-battle' &&
    activeScene?.visualType !== 'outro-cta';

  // Smooth spring morphing between full-screen and face-safe glass PiP
  const pipEnter = spring({
    frame: activeScene ? Math.max(0, frame - activeScene.startFrame) : 0,
    fps,
    config: { damping: 16, stiffness: 135 },
  });
  const pipT = isPipStage ? pipEnter : 0;

  const VideoTag = isPreview ? Video : OffthreadVideo;
  const filter = GRADE_FILTER[editPlan.colorGrade] || GRADE_FILTER.minimal;
  const hasVideo = Boolean(editPlan.videoUrl);
  const isBlurFit = editPlan.frameMode === 'blur-fit' && !isSimple && !isPipStage;

  // Single <VideoTag> container style — face-safe objectPosition ('50% 22%') in PiP!
  const videoBoxStyle: React.CSSProperties = isPipStage
    ? isVertical
      ? {
          position: 'absolute',
          left: '50%',
          top: 825,
          width: 560,
          height: 470,
          borderRadius: 28,
          overflow: 'hidden',
          border: '2px solid rgba(16, 185, 129, 0.65)',
          boxShadow: '0 26px 70px rgba(0, 0, 0, 0.7), 0 0 34px rgba(16, 185, 129, 0.2)',
          transform: `translateX(-50%) scale(${0.94 + pipT * 0.06})`,
          zIndex: 16,
          filter,
        }
      : {
          position: 'absolute',
          left: 64,
          bottom: 185,
          width: 620,
          height: 360,
          borderRadius: 24,
          overflow: 'hidden',
          border: '2px solid rgba(16, 185, 129, 0.65)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65)',
          transform: `scale(${0.94 + pipT * 0.06})`,
          zIndex: 16,
          filter,
        }
    : isBlurFit
    ? {
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: isVertical ? '92%' : '88%',
        aspectRatio: `${editPlan.sourceWidth || 1280} / ${editPlan.sourceHeight || 720}`,
        maxHeight: '86%',
        borderRadius: 24,
        overflow: 'hidden',
        boxShadow: '0 30px 90px rgba(0, 0, 0, 0.65)',
        border: '1px solid rgba(255, 255, 255, 0.16)',
        transform: `translate(-50%, -50%) scale(${zoomScale})`,
        zIndex: 10,
        filter,
      }
    : {
        position: 'absolute',
        inset: 0,
        transform: `scale(${zoomScale})`,
        zIndex: 10,
        filter,
      };

  const progressPct = Math.min(100, (frame / Math.max(1, durationInFrames)) * 100);

  return (
    <AbsoluteFill style={{ backgroundColor: '#050811', overflow: 'hidden' }}>
      {/* Animated Theme Backdrop */}
      <MotionStageBackground
        preset={editPlan.preset}
        aspectRatio={editPlan.aspectRatio}
        activeHeadline={activeScene?.highlightWord || 'MOTION'}
      />

      {/* Single Base Video Layer (face-safe top-22% crop in PiP mode) */}
      {hasVideo ? (
        <div style={videoBoxStyle}>
          <VideoTag
            src={editPlan.videoUrl}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: isPipStage ? '50% 22%' : '50% 50%',
            }}
          />
        </div>
      ) : (
        <AbsoluteFill
          style={{
            background: 'radial-gradient(circle at 30% 30%, #1e1b4b, #05070d 75%)',
          }}
        />
      )}

      {/* Subtle vignette */}
      {!isSimple && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle, transparent 56%, rgba(0, 0, 0, 0.44) 100%)',
            pointerEvents: 'none',
            zIndex: 14,
          }}
        />
      )}

      {/* Top Progress Bar + Frosted Brand Pill */}
      {!isSimple && (
        <>
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 6,
              background: 'rgba(255, 255, 255, 0.14)',
              zIndex: 60,
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${progressPct}%`,
                background: 'linear-gradient(90deg, #10B981, #FACC15)',
              }}
            />
          </div>

          {editPlan.brandName && (
            <div
              style={{
                position: 'absolute',
                top: 32,
                left: 44,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                background: 'rgba(9, 13, 24, 0.78)',
                border: '1px solid rgba(16, 185, 129, 0.45)',
                borderRadius: 999,
                padding: '7px 18px',
                backdropFilter: 'blur(12px)',
                zIndex: 55,
              }}
            >
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: '#10B981',
                  boxShadow: '0 0 10px #10B981',
                }}
              />
              <span
                style={{
                  color: '#F8FAFC',
                  fontFamily: 'Outfit, sans-serif',
                  fontWeight: 900,
                  fontSize: 19,
                  letterSpacing: '0.08em',
                }}
              >
                {editPlan.brandName}
              </span>
              {editPlan.brandTagline && (
                <span
                  style={{
                    color: '#FACC15',
                    fontFamily: 'Outfit, sans-serif',
                    fontWeight: 700,
                    fontSize: 15,
                  }}
                >
                  {editPlan.brandTagline}
                </span>
              )}
            </div>
          )}
        </>
      )}

      {/* Timeframe Scene Visuals (10 Pro Motion Graphic Templates + B-Roll + Kinetic + Newspaper) */}
      <SceneVisualLayer
        scene={activeScene}
        preset={editPlan.preset}
        aspectRatio={editPlan.aspectRatio}
      />

      {/* Hook Title Card (only when Scene 1 isn't already VS Battle or Kinetic Hook) */}
      {editPlan.hook?.enabled && (
        <HookCard
          title={editPlan.hook.title}
          subtitle={editPlan.hook.subtitle}
          durationFrames={editPlan.hook.durationFrames}
          preset={editPlan.preset}
          aspectRatio={editPlan.aspectRatio}
        />
      )}

      {/* Animated Self-Drawing Stat Card */}
      <StatChartCard
        {...editPlan.statCard}
        preset={editPlan.preset}
        aspectRatio={editPlan.aspectRatio}
      />

      {/* Animated Map Overlay */}
      <AnimatedMapCard
        {...editPlan.mapCard}
        preset={editPlan.preset}
        aspectRatio={editPlan.aspectRatio}
      />

      {/* Kinetic Word-by-Word Hinglish Captions */}
      <KineticCaptions
        captions={editPlan.captions || []}
        preset={editPlan.preset}
        aspectRatio={editPlan.aspectRatio}
      />

      {/* Lower Third (if enabled) */}
      <LowerThird
        {...editPlan.lowerThird}
        preset={editPlan.preset}
        aspectRatio={editPlan.aspectRatio}
      />

      {/* Transitions Overlay */}
      {!isSimple && <TransitionsOverlay transitions={editPlan.transitions || []} />}

      {/* Background Music Track (ducked quietly under speaker voice) */}
      {editPlan.bgmUrl && (
        <Audio src={editPlan.bgmUrl} volume={editPlan.bgmVolume ?? 0.12} loop />
      )}

      {/* Synced SFX Audio Cues */}
      {(editPlan.sfx || []).map((cue, idx) => (
        <Sequence key={`${cue.file}-${idx}`} from={Math.max(0, cue.frame)} durationInFrames={30}>
          <Audio
            src={`${editPlan.sfxBaseUrl}/${cue.file}`}
            volume={Math.min(1, cue.volume * (editPlan.sfxVolume ?? 0.75))}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
