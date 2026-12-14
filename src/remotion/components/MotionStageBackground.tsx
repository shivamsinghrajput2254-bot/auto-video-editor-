import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import type { AspectRatio, PresetId } from '../types';

interface MotionStageBackgroundProps {
  preset: PresetId;
  aspectRatio: AspectRatio;
  activeHeadline?: string;
}

export const MotionStageBackground: React.FC<MotionStageBackgroundProps> = ({
  preset,
  aspectRatio,
  activeHeadline = 'MOTION',
}) => {
  const frame = useCurrentFrame();
  const isVertical = aspectRatio === '9:16';

  if (preset === 'simple-captions') {
    return null;
  }

  const gridDrift = (frame * 1.4) % 64;
  const orbShift = Math.sin(frame * 0.04) * 36;
  const ghostX = interpolate(frame % 240, [0, 240], [18, -28]);

  if (preset === 'fully-motion-graphic') {
    return (
      <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 25% 20%, rgba(56, 189, 248, 0.25), #070b14 55%, #03050a 100%)',
          }}
        />
        <AbsoluteFill
          style={{
            backgroundImage:
              'linear-gradient(rgba(56,189,248,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.12) 1px, transparent 1px)',
            backgroundSize: '64px 64px',
            backgroundPosition: `0px ${gridDrift}px`,
            opacity: 0.55,
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: isVertical ? 140 : 60,
            right: -60 + orbShift,
            width: 340,
            height: 340,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(168,85,247,0.34), transparent 70%)',
          }}
        />
      </AbsoluteFill>
    );
  }

  if (preset === 'gaming-feel') {
    const xpPct = 35 + ((frame * 0.6) % 60);
    return (
      <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden', zIndex: 18 }}>
        {/* Cyber Grid Backdrop */}
        <AbsoluteFill
          style={{
            backgroundImage:
              'linear-gradient(rgba(34,211,238,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(168,85,247,0.08) 1px, transparent 1px)',
            backgroundSize: '52px 52px',
            backgroundPosition: `${gridDrift}px ${gridDrift}px`,
          }}
        />
        {/* Neon HUD Corner Brackets */}
        {[
          { top: 28, left: 28, borderTop: '4px solid #22D3EE', borderLeft: '4px solid #22D3EE' },
          { top: 28, right: 28, borderTop: '4px solid #A855F7', borderRight: '4px solid #A855F7' },
          { bottom: 28, left: 28, borderBottom: '4px solid #A855F7', borderLeft: '4px solid #A855F7' },
          { bottom: 28, right: 28, borderBottom: '4px solid #22D3EE', borderRight: '4px solid #22D3EE' },
        ].map((pos, idx) => (
          <div
            key={idx}
            style={{
              position: 'absolute',
              width: 56,
              height: 56,
              ...pos,
              filter: 'drop-shadow(0 0 10px rgba(34,211,238,0.6))',
            }}
          />
        ))}
        {/* Top XP / Energy HUD Bar */}
        <div
          style={{
            position: 'absolute',
            top: 34,
            left: isVertical ? 110 : 120,
            right: isVertical ? 110 : 120,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <span
            style={{
              color: '#22D3EE',
              fontFamily: 'Outfit, monospace',
              fontSize: 16,
              fontWeight: 900,
              letterSpacing: '0.14em',
            }}
          >
            XP BOOST
          </span>
          <div
            style={{
              flex: 1,
              height: 8,
              borderRadius: 999,
              background: 'rgba(15, 23, 42, 0.85)',
              border: '1px solid rgba(34,211,238,0.45)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${xpPct}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #22D3EE, #A855F7, #F43F5E)',
              }}
            />
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  if (preset === 'cinematic-feel') {
    const barH = isVertical ? 130 : 88;
    return (
      <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 35 }}>
        {/* Anamorphic Cinema Bars */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: barH, background: '#030407' }} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: barH, background: '#030407' }} />
        {/* Warm Cinema Flare Accent */}
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 80% 15%, rgba(251, 146, 60, 0.16), transparent 45%)',
          }}
        />
      </AbsoluteFill>
    );
  }

  if (preset === 'text-animation') {
    return (
      <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
        <AbsoluteFill
          style={{
            background: 'radial-gradient(circle at 50% 35%, rgba(250, 204, 21, 0.16), #090b10 68%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: isVertical ? 140 : 40,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: 'Outfit, sans-serif',
            fontSize: isVertical ? 150 : 190,
            fontWeight: 900,
            color: 'rgba(255, 255, 255, 0.045)',
            whiteSpace: 'nowrap',
            transform: `translateX(${ghostX}%)`,
            letterSpacing: '-0.03em',
          }}
        >
          {activeHeadline} • {activeHeadline}
        </div>
      </AbsoluteFill>
    );
  }

  if (preset === 'vox-documentary') {
    return (
      <AbsoluteFill style={{ pointerEvents: 'none' }}>
        <AbsoluteFill
          style={{
            background: 'radial-gradient(circle at 30% 25%, rgba(249, 115, 22, 0.18), #12100d 65%, #080705 100%)',
          }}
        />
        <AbsoluteFill
          style={{
            backgroundImage:
              'linear-gradient(rgba(254, 243, 199, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(254, 243, 199, 0.05) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
      </AbsoluteFill>
    );
  }

  // podcast-feel subtle studio radial
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 50% 25%, rgba(250, 204, 21, 0.14), #08090f 70%)',
        }}
      />
    </AbsoluteFill>
  );
};
