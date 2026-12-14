import React from 'react';
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { AspectRatio, PresetId, SceneItem } from '../types';
import { ProMotionCards } from './ProMotionCards';

interface SceneVisualLayerProps {
  scene: SceneItem | undefined;
  preset: PresetId;
  aspectRatio: AspectRatio;
}

const PRO_MOTION_TYPES = new Set([
  'vs-battle',
  'nested-umbrella',
  'no-stamp',
  'line-chart',
  'dual-curve',
  'checklist-gauge',
  'outro-cta',
]);

export const SceneVisualLayer: React.FC<SceneVisualLayerProps> = ({
  scene,
  preset,
  aspectRatio,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!scene || preset === 'simple-captions' || scene.visualType === 'speaker-focus' || scene.visualType === 'hook') {
    return null;
  }

  if (PRO_MOTION_TYPES.has(scene.visualType)) {
    return <ProMotionCards scene={scene} preset={preset} aspectRatio={aspectRatio} />;
  }

  if (scene.visualType === 'stat-chart' || scene.visualType === 'animated-map') {
    return null;
  }

  const localFrame = frame - scene.startFrame;
  const dur = Math.max(20, scene.endFrame - scene.startFrame);
  if (localFrame < 0 || localFrame > dur) return null;

  const enter = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 170 } });
  const exit = interpolate(localFrame, [Math.max(8, dur - 8), dur], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = Math.min(enter, exit);
  const isVertical = aspectRatio === '9:16';

  const accent =
    preset === 'gaming-feel'
      ? '#22D3EE'
      : preset === 'vox-documentary'
      ? '#F97316'
      : preset === 'fully-motion-graphic'
      ? '#10B981'
      : preset === 'cinematic-feel'
      ? '#FB923C'
      : '#FACC15';

  // 1. B-Roll Image Card (from Wikimedia / Custom Upload / Generated SVG) with Ken Burns zoom
  if (scene.visualType === 'broll-card' && scene.assetUrl) {
    const kenBurns = interpolate(localFrame, [0, dur], [1.0, 1.12], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    const isFullBroll = scene.layout === 'full-broll' && preset === 'cinematic-feel';

    return (
      <div
        style={{
          position: 'absolute',
          top: isFullBroll ? (isVertical ? 130 : 88) : isVertical ? 124 : 84,
          left: isFullBroll ? 0 : isVertical ? 58 : undefined,
          right: isFullBroll ? 0 : isVertical ? 58 : 64,
          bottom: isFullBroll ? (isVertical ? 130 : 88) : undefined,
          width: isFullBroll ? undefined : isVertical ? undefined : 720,
          height: isFullBroll ? undefined : isVertical ? 640 : 460,
          opacity,
          transform: `translateY(${(1 - enter) * 24}px) scale(${0.95 + enter * 0.05})`,
          zIndex: isFullBroll ? 12 : 23,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: isFullBroll ? 0 : preset === 'vox-documentary' ? 10 : 24,
            overflow: 'hidden',
            border: isFullBroll
              ? 'none'
              : preset === 'vox-documentary'
              ? '3px solid #FEF9C3'
              : `2px solid ${accent}88`,
            boxShadow: isFullBroll ? 'none' : '0 26px 70px rgba(0, 0, 0, 0.6)',
            position: 'relative',
            background: '#090D16',
          }}
        >
          <Img
            src={scene.assetUrl}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${kenBurns})`,
            }}
          />
          {!isFullBroll && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: 0,
                padding: '32px 22px 16px',
                background: 'linear-gradient(transparent, rgba(5, 7, 13, 0.94))',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span
                style={{
                  color: '#F8FAFC',
                  fontFamily: '"Noto Sans Devanagari", Outfit, sans-serif',
                  fontWeight: 800,
                  fontSize: isVertical ? 24 : 20,
                }}
              >
                {scene.headline}
              </span>
              {scene.motionBadge && (
                <span
                  style={{
                    background: accent,
                    color: '#09090B',
                    fontFamily: 'Outfit, sans-serif',
                    fontWeight: 900,
                    fontSize: 14,
                    padding: '4px 12px',
                    borderRadius: 999,
                  }}
                >
                  {scene.motionBadge}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 2. Kinetic Typography Burst
  if (scene.visualType === 'kinetic-burst') {
    const words = scene.headline.split(/\s+/).slice(0, 4);
    const sweepWidth = interpolate(localFrame, [4, 22], [0, 100], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return (
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 190 : 96,
          left: isVertical ? 56 : 96,
          right: isVertical ? 56 : 96,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity,
          zIndex: 25,
          pointerEvents: 'none',
        }}
      >
        {scene.motionBadge && (
          <div
            style={{
              background: accent,
              color: '#09090B',
              fontFamily: 'Outfit, sans-serif',
              fontSize: 18,
              fontWeight: 900,
              letterSpacing: '0.14em',
              padding: '5px 16px',
              borderRadius: 999,
              marginBottom: 14,
            }}
          >
            {scene.motionBadge}
          </div>
        )}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14 }}>
          {words.map((w, idx) => {
            const wordSpring = spring({
              frame: Math.max(0, localFrame - idx * 3),
              fps,
              config: { damping: 11, stiffness: 240 },
            });
            const isHero = idx === 0 || w === scene.highlightWord;
            return (
              <div
                key={idx}
                style={{
                  fontFamily: '"Noto Sans Devanagari", Outfit, sans-serif',
                  fontSize: isVertical ? (isHero ? 68 : 52) : isHero ? 62 : 48,
                  fontWeight: 900,
                  padding: isHero ? '8px 22px' : '6px 14px',
                  borderRadius: 14,
                  background: isHero ? accent : 'rgba(15, 23, 42, 0.82)',
                  color: isHero ? '#09090B' : '#FFFFFF',
                  border: isHero ? 'none' : `1.5px solid ${accent}66`,
                  transform: `translateY(${(1 - wordSpring) * 28}px) scale(${0.82 + wordSpring * 0.18})`,
                  boxShadow: '0 16px 38px rgba(0,0,0,0.45)',
                }}
              >
                {w}
              </div>
            );
          })}
        </div>
        <div
          style={{
            marginTop: 14,
            height: 5,
            width: `${sweepWidth * 0.45}%`,
            maxWidth: 420,
            borderRadius: 999,
            background: accent,
          }}
        />
      </div>
    );
  }

  // 3. Glossy Dark UI / Motion Step Card
  if (scene.visualType === 'motion-ui') {
    const pulse = 0.6 + 0.4 * Math.sin(localFrame * 0.25);
    return (
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 185 : 96,
          left: isVertical ? 60 : undefined,
          right: isVertical ? 60 : 64,
          width: isVertical ? undefined : 660,
          opacity,
          transform: `translateY(${(1 - enter) * 24}px) scale(${0.92 + enter * 0.08})`,
          zIndex: 25,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            background: 'linear-gradient(145deg, rgba(15, 23, 42, 0.94), rgba(9, 11, 18, 0.96))',
            border: `2px solid ${accent}88`,
            borderRadius: 24,
            padding: '28px 30px',
            boxShadow: `0 25px 65px rgba(0, 0, 0, 0.6), 0 0 32px ${accent}22`,
            backdropFilter: 'blur(16px)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  background: '#10B981',
                  opacity: pulse,
                  boxShadow: '0 0 12px #10B981',
                }}
              />
              <span style={{ color: '#94A3B8', fontSize: 16, fontWeight: 700, fontFamily: 'Outfit, sans-serif' }}>
                KEY INSIGHT
              </span>
            </div>
            <span
              style={{
                background: `${accent}24`,
                color: accent,
                border: `1px solid ${accent}66`,
                padding: '4px 12px',
                borderRadius: 999,
                fontSize: 14,
                fontWeight: 800,
              }}
            >
              {scene.motionBadge || 'STEP'}
            </span>
          </div>
          <div
            style={{
              color: '#F8FAFC',
              fontSize: isVertical ? 38 : 30,
              fontWeight: 900,
              fontFamily: '"Noto Sans Devanagari", Outfit, sans-serif',
              lineHeight: 1.22,
              marginBottom: 12,
            }}
          >
            {scene.headline}
          </div>
          <div style={{ fontSize: 20, color: '#CBD5E1', lineHeight: 1.4 }}>
            {scene.spokenText.slice(0, 96)}
          </div>
        </div>
      </div>
    );
  }

  // 4. Vox Newspaper / Highlighter Card
  if (scene.visualType === 'newspaper-card') {
    const highlightSweep = interpolate(localFrame, [6, 26], [0, 100], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    return (
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 185 : 88,
          left: isVertical ? 60 : undefined,
          right: isVertical ? 60 : 64,
          width: isVertical ? undefined : 660,
          opacity,
          transform: `rotate(-1.2deg) translateY(${(1 - enter) * 24}px)`,
          zIndex: 25,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            background: '#FAF5E8',
            color: '#18181B',
            border: '3px solid #18181B',
            borderRadius: 8,
            padding: '24px 28px',
            boxShadow: '12px 12px 0px #F97316',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              borderBottom: '2px solid #18181B',
              paddingBottom: 8,
              marginBottom: 12,
              fontFamily: 'Georgia, serif',
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: '0.1em',
            }}
          >
            <span>THE DAILY BRIEF</span>
            <span style={{ color: '#EA580C' }}>{scene.motionBadge || 'REPORT'}</span>
          </div>
          <div style={{ position: 'relative', display: 'inline-block', marginBottom: 10 }}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                bottom: 4,
                height: '42%',
                width: `${highlightSweep}%`,
                background: 'rgba(250, 204, 21, 0.72)',
                zIndex: 0,
              }}
            />
            <span
              style={{
                position: 'relative',
                zIndex: 1,
                fontFamily: '"Noto Sans Devanagari", Georgia, serif',
                fontSize: isVertical ? 38 : 32,
                fontWeight: 900,
                lineHeight: 1.2,
              }}
            >
              {scene.headline}
            </span>
          </div>
          <div style={{ fontSize: 19, color: '#3F3F46', fontFamily: 'Inter, sans-serif', lineHeight: 1.38 }}>
            {scene.spokenText.slice(0, 100)}
          </div>
        </div>
      </div>
    );
  }

  return null;
};
