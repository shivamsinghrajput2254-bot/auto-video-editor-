import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { AspectRatio, PresetId } from '../types';

interface LowerThirdProps {
  enabled: boolean;
  startFrame: number;
  durationFrames: number;
  name: string;
  role: string;
  preset: PresetId;
  aspectRatio: AspectRatio;
}

export const LowerThird: React.FC<LowerThirdProps> = ({
  enabled,
  startFrame,
  durationFrames,
  name,
  role,
  preset,
  aspectRatio,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  if (preset === 'simple-captions') return null;

  const progressPct = Math.min(100, (frame / Math.max(1, durationInFrames)) * 100);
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

  const localFrame = frame - startFrame;
  const visible = enabled && localFrame >= 0 && localFrame <= durationFrames;
  const enter = visible
    ? spring({ frame: localFrame, fps, config: { damping: 15, stiffness: 160 } })
    : 0;
  const exit = visible
    ? interpolate(localFrame, [Math.max(8, durationFrames - 10), durationFrames], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const isVertical = aspectRatio === '9:16';

  return (
    <>
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 6,
          background: 'rgba(255, 255, 255, 0.14)',
          zIndex: 50,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressPct}%`,
            background: accent,
          }}
        />
      </div>

      {visible && (
        <div
          style={{
            position: 'absolute',
            left: isVertical ? 54 : 64,
            bottom: isVertical ? 140 : 72,
            opacity: Math.min(enter, exit),
            transform: `translateX(${(1 - enter) * -36}px)`,
            zIndex: 36,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              background: 'rgba(15, 23, 42, 0.78)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              borderRadius: 999,
              padding: '10px 22px 10px 14px',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 14px 36px rgba(0, 0, 0, 0.4)',
            }}
          >
            <div
              style={{
                width: 12,
                height: 36,
                borderRadius: 999,
                background: accent,
              }}
            />
            <div>
              <div
                style={{
                  color: '#FFFFFF',
                  fontSize: isVertical ? 24 : 22,
                  fontWeight: 800,
                  fontFamily: 'Outfit, Inter, sans-serif',
                  lineHeight: 1.15,
                }}
              >
                {name}
              </div>
              <div
                style={{
                  color: accent,
                  fontSize: isVertical ? 18 : 16,
                  fontWeight: 600,
                  fontFamily: 'Inter, sans-serif',
                }}
              >
                {role}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
