import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { AspectRatio, CaptionPhrase, PresetId } from '../types';

interface KineticCaptionsProps {
  captions: CaptionPhrase[];
  preset: PresetId;
  aspectRatio: AspectRatio;
}

export const KineticCaptions: React.FC<KineticCaptionsProps> = ({
  captions,
  preset,
  aspectRatio,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  const activePhrase = captions.find(
    (c) => currentMs >= c.startMs && currentMs <= c.endMs
  );
  if (!activePhrase) return null;

  const isVertical = aspectRatio === '9:16';

  const phraseEnter = spring({
    frame: Math.max(0, frame - Math.floor((activePhrase.startMs / 1000) * fps)),
    fps,
    config: { damping: 15, stiffness: 220 },
  });

  const isGlass = preset === 'fully-motion-graphic';
  const isVox = preset === 'vox-documentary';
  const isGaming = preset === 'gaming-feel';
  const isSimple = preset === 'simple-captions';
  const isCinema = preset === 'cinematic-feel';

  return (
    <div
      style={{
        position: 'absolute',
        left: isVertical ? 52 : 160,
        right: isVertical ? 52 : 160,
        top: isVertical ? (isCinema ? 1420 : 1365) : undefined,
        bottom: isVertical ? undefined : isCinema ? 105 : 78,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 45,
        pointerEvents: 'none',
        transform: `translateY(${(1 - phraseEnter) * 14}px)`,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: isVertical ? '10px 12px' : '8px 12px',
          padding: isSimple ? '8px 18px' : isGlass ? '16px 24px' : isVox ? '14px 24px' : '12px 22px',
          borderRadius: isGlass ? 22 : isVox ? 10 : 18,
          background: isSimple
            ? 'rgba(0, 0, 0, 0.56)'
            : isCinema
            ? 'transparent'
            : isGlass
            ? 'rgba(7, 10, 18, 0.84)'
            : isVox
            ? 'rgba(24, 24, 27, 0.9)'
            : isGaming
            ? 'rgba(9, 13, 28, 0.84)'
            : 'rgba(9, 9, 11, 0.78)',
          border:
            isSimple || isCinema
              ? 'none'
              : isGlass
              ? '1.5px solid rgba(255, 255, 255, 0.16)'
              : isVox
              ? '2px solid #F97316'
              : isGaming
              ? '1.5px solid #22D3EE'
              : '1px solid rgba(255, 255, 255, 0.14)',
          backdropFilter: isCinema ? 'none' : 'blur(14px)',
          boxShadow: isCinema ? 'none' : '0 20px 50px rgba(0, 0, 0, 0.55)',
          maxWidth: isVertical ? 960 : 1400,
        }}
      >
        {activePhrase.words.map((word, idx) => {
          const isSpoken = currentMs >= word.startMs;
          const isCurrent = currentMs >= word.startMs && currentMs <= word.endMs + 90;
          const wordFrameStart = Math.floor((word.startMs / 1000) * fps);
          const pop = isSpoken
            ? spring({
                frame: Math.max(0, frame - wordFrameStart),
                fps,
                config: { damping: 12, stiffness: 260 },
              })
            : 0;

          let bg = 'transparent';
          let color = isSpoken ? '#FFFFFF' : 'rgba(255,255,255,0.45)';

          if (!isSimple && (isCurrent || (isSpoken && word.highlight))) {
            if (isVox) {
              bg = '#F97316';
              color = '#FFFFFF';
            } else if (isGlass) {
              bg = word.highlight ? '#10B981' : '#FACC15';
              color = '#09090B';
            } else if (isGaming) {
              bg = '#22D3EE';
              color = '#09090B';
            } else if (isCinema) {
              bg = 'transparent';
              color = '#FDBA74';
            } else {
              bg = '#FACC15';
              color = '#09090B';
            }
          } else if (isSimple && isCurrent) {
            color = '#FDE047';
          }

          return (
            <span
              key={`${activePhrase.id}-${idx}`}
              style={{
                display: 'inline-block',
                fontFamily: '"Noto Sans Devanagari", Outfit, Inter, sans-serif',
                fontSize: isVertical ? (isSimple ? 42 : 44) : isSimple ? 34 : 38,
                fontWeight: isCinema ? 700 : 900,
                lineHeight: 1.2,
                color,
                background: bg,
                padding: bg !== 'transparent' ? '4px 12px' : '4px 4px',
                borderRadius: 10,
                transform: `scale(${isCurrent && !isSimple ? 1 + pop * 0.08 : 1})`,
                textShadow:
                  bg === 'transparent' ? '0 3px 14px rgba(0,0,0,0.9)' : 'none',
                transition: 'color 80ms linear',
              }}
            >
              {word.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
