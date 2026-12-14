import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { AspectRatio, PresetId } from '../types';

const CITY_POS: Record<string, [number, number]> = {
  Delhi: [290, 128],
  Bengaluru: [292, 168],
  Mumbai: [275, 152],
  Hyderabad: [294, 156],
  India: [288, 146],
  Dubai: [248, 140],
  London: [176, 86],
  'New York': [102, 108],
  USA: [76, 114],
  Tokyo: [378, 114],
  Singapore: [336, 186],
};

interface AnimatedMapCardProps {
  enabled: boolean;
  startFrame: number;
  durationFrames: number;
  fromCity: string;
  toCity: string;
  label: string;
  preset: PresetId;
  aspectRatio: AspectRatio;
}

export const AnimatedMapCard: React.FC<AnimatedMapCardProps> = ({
  enabled,
  startFrame,
  durationFrames,
  fromCity,
  toCity,
  label,
  preset,
  aspectRatio,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!enabled || preset === 'simple-captions') return null;
  const localFrame = frame - startFrame;
  if (localFrame < 0 || localFrame > durationFrames) return null;

  const enter = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 140 } });
  const exit = interpolate(localFrame, [Math.max(10, durationFrames - 10), durationFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = Math.min(enter, exit);
  const routeDraw = interpolate(localFrame, [6, Math.min(36, durationFrames - 10)], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const [x1, y1] = CITY_POS[fromCity] || CITY_POS.Delhi;
  const [x2, y2] = CITY_POS[toCity] || CITY_POS.Bengaluru;
  const cx = (x1 + x2) / 2;
  const cy = Math.min(y1, y2) - 38;
  const pathD = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;

  const isVertical = aspectRatio === '9:16';
  const accent =
    preset === 'vox-documentary'
      ? '#F97316'
      : preset === 'gaming-feel'
      ? '#22D3EE'
      : '#38BDF8';

  return (
    <div
      style={{
        position: 'absolute',
        top: isVertical ? 230 : 88,
        left: isVertical ? 64 : undefined,
        right: isVertical ? 64 : 64,
        width: isVertical ? undefined : 560,
        opacity,
        transform: `scale(${0.92 + enter * 0.08})`,
        zIndex: 25,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          background: 'rgba(9, 13, 24, 0.92)',
          border: `1.5px solid ${accent}77`,
          borderRadius: 20,
          padding: 18,
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.55)',
          backdropFilter: 'blur(14px)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 10,
            color: '#E2E8F0',
            fontFamily: 'Outfit, Inter, sans-serif',
            fontSize: 18,
            fontWeight: 700,
          }}
        >
          <span>🗺️ ROUTE FLYOVER</span>
          <span style={{ color: accent }}>{label}</span>
        </div>

        <svg viewBox="0 0 440 220" style={{ width: '100%', height: 'auto', borderRadius: 12, background: '#0B1220' }}>
          {[44, 88, 132, 176].map((y) => (
            <line key={y} x1="0" y1={y} x2="440" y2={y} stroke="rgba(148,163,184,0.12)" strokeWidth="1" />
          ))}
          {[88, 176, 264, 352].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="220" stroke="rgba(148,163,184,0.12)" strokeWidth="1" />
          ))}

          <path d="M40 70 Q95 55 125 95 Q115 140 75 170 Q45 140 40 70 Z" fill="rgba(51,65,85,0.45)" />
          <path d="M160 65 Q225 50 265 90 Q355 75 395 115 Q375 165 305 180 Q245 170 205 135 Q165 115 160 65 Z" fill="rgba(51,65,85,0.45)" />

          <path
            d={pathD}
            fill="none"
            stroke={accent}
            strokeWidth="3.5"
            strokeDasharray="360"
            strokeDashoffset={routeDraw * 360}
            strokeLinecap="round"
          />

          <circle cx={x1} cy={y1} r="7" fill="#FACC15" />
          <circle cx={x1} cy={y1} r="14" fill="none" stroke="#FACC15" strokeOpacity="0.45" strokeWidth="2" />
          <text x={x1} y={y1 - 12} fill="#F8FAFC" fontSize="13" fontWeight="700" textAnchor="middle">
            {fromCity}
          </text>

          <circle cx={x2} cy={y2} r="7" fill={accent} />
          <circle cx={x2} cy={y2} r="16" fill="none" stroke={accent} strokeOpacity="0.55" strokeWidth="2" />
          <text x={x2} y={y2 + 22} fill="#FFFFFF" fontSize="13" fontWeight="800" textAnchor="middle">
            {toCity}
          </text>
        </svg>
      </div>
    </div>
  );
};
