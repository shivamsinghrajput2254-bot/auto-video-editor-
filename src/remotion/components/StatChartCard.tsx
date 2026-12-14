import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { AspectRatio, PresetId } from '../types';

interface StatChartCardProps {
  enabled: boolean;
  startFrame: number;
  durationFrames: number;
  label: string;
  value: string;
  bars: number[];
  preset: PresetId;
  aspectRatio: AspectRatio;
}

export const StatChartCard: React.FC<StatChartCardProps> = ({
  enabled,
  startFrame,
  durationFrames,
  label,
  value,
  bars,
  preset,
  aspectRatio,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!enabled || preset === 'simple-captions') return null;
  const localFrame = frame - startFrame;
  if (localFrame < 0 || localFrame > durationFrames) return null;

  const enter = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 150 } });
  const exit = interpolate(localFrame, [Math.max(8, durationFrames - 10), durationFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = Math.min(enter, exit);
  const isVertical = aspectRatio === '9:16';
  const isVox = preset === 'vox-documentary';
  const accent =
    preset === 'podcast-feel' || preset === 'text-animation'
      ? '#FACC15'
      : preset === 'vox-documentary'
      ? '#F97316'
      : preset === 'gaming-feel'
      ? '#22D3EE'
      : preset === 'cinematic-feel'
      ? '#FB923C'
      : '#38BDF8';

  return (
    <div
      style={{
        position: 'absolute',
        top: isVertical ? 230 : 88,
        right: isVertical ? 68 : 64,
        left: isVertical ? 68 : undefined,
        width: isVertical ? undefined : 500,
        opacity,
        transform: `translateY(${(1 - enter) * 24}px) scale(${0.94 + enter * 0.06})`,
        zIndex: 24,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          background: isVox ? '#FAF7F0' : 'rgba(10, 14, 24, 0.88)',
          border: isVox ? '2px solid #18181B' : `1.5px solid ${accent}77`,
          borderRadius: isVox ? 10 : 20,
          padding: '22px 26px',
          backdropFilter: 'blur(14px)',
          boxShadow: '0 22px 55px rgba(0, 0, 0, 0.48)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
          <span
            style={{
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: '0.1em',
              color: isVox ? '#52525B' : '#94A3B8',
              fontFamily: 'Outfit, Inter, sans-serif',
            }}
          >
            {label}
          </span>
          <span
            style={{
              fontSize: 44,
              fontWeight: 900,
              color: accent,
              fontFamily: 'Outfit, Inter, sans-serif',
            }}
          >
            {value}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, height: 118 }}>
          {bars.map((targetPct, idx) => {
            const barProgress = spring({
              frame: Math.max(0, localFrame - idx * 4),
              fps,
              config: { damping: 14, stiffness: 120 },
            });
            const h = Math.round(targetPct * barProgress);
            return (
              <div
                key={idx}
                style={{
                  flex: 1,
                  height: `${Math.max(8, h)}%`,
                  borderRadius: '8px 8px 4px 4px',
                  background:
                    idx === bars.length - 1
                      ? accent
                      : isVox
                      ? '#27272A'
                      : 'rgba(148, 163, 184, 0.35)',
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
