import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { TransitionCue } from '../types';

interface TransitionsOverlayProps {
  transitions: TransitionCue[];
}

export const TransitionsOverlay: React.FC<TransitionsOverlayProps> = ({ transitions }) => {
  const frame = useCurrentFrame();

  return (
    <>
      {transitions.map((tr, idx) => {
        const half = Math.floor(tr.durationFrames / 2);
        const start = tr.frame - half;
        const end = tr.frame + half;
        if (frame < start || frame > end) return null;

        const progress = interpolate(frame, [start, end], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });

        if (tr.type === 'glitch') {
          const flash = Math.sin(progress * Math.PI);
          const sliceOffset = Math.sin(frame * 3.1) * 42 * flash;
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                zIndex: 45,
                opacity: flash * 0.9,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '18%',
                  left: 0,
                  right: 0,
                  height: '14%',
                  background: 'rgba(34, 211, 238, 0.55)',
                  transform: `translateX(${sliceOffset}px)`,
                  mixBlendMode: 'screen',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: '56%',
                  left: 0,
                  right: 0,
                  height: '18%',
                  background: 'rgba(244, 63, 94, 0.55)',
                  transform: `translateX(${-sliceOffset}px)`,
                  mixBlendMode: 'screen',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(168, 85, 247, 0.2)',
                }}
              />
            </div>
          );
        }

        if (tr.type === 'slide') {
          const x1 = interpolate(progress, [0, 1], [-120, 120]);
          const x2 = interpolate(progress, [0, 1], [-145, 130]);
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                inset: 0,
                overflow: 'hidden',
                pointerEvents: 'none',
                zIndex: 40,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '-15%',
                  bottom: '-15%',
                  width: '45%',
                  left: `${x1}%`,
                  background: '#FACC15',
                  transform: 'skewX(-14deg)',
                  opacity: 0.9,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: '-15%',
                  bottom: '-15%',
                  width: '32%',
                  left: `${x2}%`,
                  background: '#09090B',
                  transform: 'skewX(-14deg)',
                  opacity: 0.95,
                }}
              />
            </div>
          );
        }

        if (tr.type === 'light-leak' || tr.type === 'bokeh') {
          const bell = Math.sin(progress * Math.PI);
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                zIndex: 40,
                opacity: bell * 0.85,
                background:
                  tr.type === 'bokeh'
                    ? 'radial-gradient(circle at 30% 35%, rgba(56,189,248,0.6), transparent 45%), radial-gradient(circle at 75% 65%, rgba(250,204,21,0.55), transparent 45%)'
                    : 'radial-gradient(circle at 20% 20%, rgba(251,146,60,0.85), rgba(244,63,94,0.45) 45%, transparent 75%)',
                mixBlendMode: 'screen',
              }}
            />
          );
        }

        if (tr.type === 'ink') {
          const radius = Math.sin(progress * Math.PI) * 85;
          return (
            <div
              key={idx}
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                zIndex: 40,
                background: `radial-gradient(circle at 50% 50%, rgba(24,24,27,0.92) ${radius}%, transparent ${radius + 18}%)`,
              }}
            />
          );
        }

        const flash = Math.sin(progress * Math.PI);
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              zIndex: 40,
              opacity: flash * 0.72,
              background:
                'radial-gradient(circle, transparent 20%, rgba(168, 85, 247, 0.55) 75%, rgba(15, 23, 42, 0.95) 100%)',
            }}
          />
        );
      })}
    </>
  );
};
