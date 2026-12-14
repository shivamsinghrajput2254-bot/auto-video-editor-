import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { AspectRatio, PresetId } from '../types';

interface HookCardProps {
  title: string;
  subtitle: string;
  durationFrames: number;
  preset: PresetId;
  aspectRatio: AspectRatio;
}

export const HookCard: React.FC<HookCardProps> = ({
  title,
  subtitle,
  durationFrames,
  preset,
  aspectRatio,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (preset === 'simple-captions' || frame > durationFrames) return null;

  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 160 } });
  const exitStart = Math.max(10, durationFrames - 12);
  const exit = interpolate(frame, [exitStart, durationFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = Math.min(enter, exit);
  const translateY = interpolate(enter, [0, 1], [-40, 0]);
  const scale = interpolate(enter, [0, 1], [0.9, 1]);

  const isVertical = aspectRatio === '9:16';

  const cardTheme: Record<
    PresetId,
    { bg: string; border: string; titleColor: string; badgeBg: string; badgeColor: string }
  > = {
    'podcast-feel': {
      bg: 'rgba(15, 15, 20, 0.88)',
      border: '2px solid rgba(250, 204, 21, 0.9)',
      titleColor: '#FFFFFF',
      badgeBg: '#FACC15',
      badgeColor: '#09090B',
    },
    'fully-motion-graphic': {
      bg: 'rgba(10, 14, 24, 0.78)',
      border: '1.5px solid rgba(56, 189, 248, 0.55)',
      titleColor: '#F8FAFC',
      badgeBg: 'rgba(56, 189, 248, 0.24)',
      badgeColor: '#7DD3FC',
    },
    'text-animation': {
      bg: 'rgba(9, 11, 16, 0.9)',
      border: '2px solid #FACC15',
      titleColor: '#FFFFFF',
      badgeBg: '#FACC15',
      badgeColor: '#09090B',
    },
    'cinematic-feel': {
      bg: 'rgba(12, 10, 12, 0.76)',
      border: '1px solid rgba(251, 146, 60, 0.5)',
      titleColor: '#FFF7ED',
      badgeBg: 'rgba(251, 146, 60, 0.25)',
      badgeColor: '#FDBA74',
    },
    'gaming-feel': {
      bg: 'linear-gradient(135deg, rgba(14, 20, 38, 0.92), rgba(88, 28, 135, 0.88))',
      border: '2px solid #22D3EE',
      titleColor: '#FFFFFF',
      badgeBg: '#22D3EE',
      badgeColor: '#09090B',
    },
    'simple-captions': {
      bg: 'transparent',
      border: 'none',
      titleColor: '#FFFFFF',
      badgeBg: '#FFFFFF',
      badgeColor: '#09090B',
    },
    'vox-documentary': {
      bg: '#FEF9C3',
      border: '3px solid #18181B',
      titleColor: '#18181B',
      badgeBg: '#F97316',
      badgeColor: '#FFFFFF',
    },
  };

  const t = cardTheme[preset];

  return (
    <div
      style={{
        position: 'absolute',
        top: isVertical ? 156 : 64,
        left: isVertical ? 60 : 180,
        right: isVertical ? 60 : 180,
        display: 'flex',
        justifyContent: 'center',
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        pointerEvents: 'none',
        zIndex: 26,
      }}
    >
      <div
        style={{
          background: t.bg,
          border: t.border,
          borderRadius: preset === 'vox-documentary' ? 8 : 22,
          padding: isVertical ? '22px 28px' : '18px 34px',
          maxWidth: isVertical ? 920 : 1200,
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
          backdropFilter: 'blur(14px)',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            display: 'inline-block',
            background: t.badgeBg,
            color: t.badgeColor,
            fontSize: isVertical ? 20 : 17,
            fontWeight: 800,
            letterSpacing: '0.12em',
            padding: '5px 15px',
            borderRadius: 999,
            marginBottom: 10,
            fontFamily: 'Outfit, Inter, sans-serif',
          }}
        >
          {subtitle}
        </div>
        <div
          style={{
            color: t.titleColor,
            fontSize: isVertical ? 42 : 38,
            lineHeight: 1.18,
            fontWeight: 900,
            fontFamily: '"Noto Sans Devanagari", Outfit, Inter, sans-serif',
            textTransform: 'uppercase',
            letterSpacing: '-0.01em',
          }}
        >
          {title}
        </div>
      </div>
    </div>
  );
};
