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

export type AdpWealthReelProps = {
  videoUrl: string;
  sfxBaseUrl: string;
  isPreview?: boolean;
};

interface CaptionPhrase {
  startMs: number;
  endMs: number;
  words: Array<{ text: string; highlight?: 'emerald' | 'gold' | 'cyan' | 'red' }>;
}

const HINGLISH_PHRASES: CaptionPhrase[] = [
  {
    startMs: 0,
    endMs: 1850,
    words: [
      { text: 'Mutual', highlight: 'emerald' },
      { text: 'Fund', highlight: 'emerald' },
      { text: 'ya' },
      { text: 'Index', highlight: 'cyan' },
      { text: 'Fund' },
    ],
  },
  {
    startMs: 1850,
    endMs: 3720,
    words: [
      { text: 'ek hi cheez hai ya' },
      { text: 'antar?', highlight: 'gold' },
      { text: 'Aaiye jaante hain' },
    ],
  },
  {
    startMs: 3720,
    endMs: 6160,
    words: [
      { text: 'Darasal' },
      { text: 'Index Fund', highlight: 'cyan' },
      { text: 'bhi ek tareeke ka' },
      { text: 'Mutual Fund', highlight: 'emerald' },
      { text: 'hi hai' },
    ],
  },
  {
    startMs: 6160,
    endMs: 8800,
    words: [
      { text: 'Ismein' },
      { text: 'fund manager', highlight: 'gold' },
      { text: 'apni marzi se' },
      { text: 'stock nahi chunta', highlight: 'red' },
    ],
  },
  {
    startMs: 8800,
    endMs: 11100,
    words: [
      { text: 'Ye' },
      { text: 'NIFTY 50', highlight: 'emerald' },
      { text: 'jaise kisi' },
      { text: 'index ko track', highlight: 'cyan' },
      { text: 'karta hai' },
    ],
  },
  {
    startMs: 11100,
    endMs: 13300,
    words: [
      { text: 'aur usi ke' },
      { text: 'according invest', highlight: 'emerald' },
      { text: 'karta hai' },
    ],
  },
  {
    startMs: 13300,
    endMs: 15600,
    words: [
      { text: 'Jabki' },
      { text: 'Mutual Fund', highlight: 'gold' },
      { text: 'mein fund manager' },
    ],
  },
  {
    startMs: 15600,
    endMs: 17800,
    words: [
      { text: 'behtar performance', highlight: 'gold' },
      { text: 'ki koshish mein' },
      { text: 'stock chunta hai' },
    ],
  },
  {
    startMs: 17800,
    endMs: 20100,
    words: [
      { text: 'Invest karne se pehle' },
      { text: 'fund ka tareeka,', highlight: 'cyan' },
    ],
  },
  {
    startMs: 20100,
    endMs: 22400,
    words: [
      { text: 'Expense Ratio', highlight: 'gold' },
      { text: 'aur' },
      { text: 'Risk', highlight: 'red' },
      { text: 'samajhna zaroori hai' },
    ],
  },
  {
    startMs: 22400,
    endMs: 25100,
    words: [
      { text: 'Aise hi videos ke liye' },
      { text: 'Follow & Subscribe', highlight: 'gold' },
      { text: 'karna mat bhoolna' },
    ],
  },
  {
    startMs: 25100,
    endMs: 27000,
    words: [{ text: 'Thank You So Much!', highlight: 'emerald' }],
  },
];

// Scene boundaries in frames at 30fps
const S1_END = 108; // 0.0 - 3.6s (VS Hook)
const S2_END = 185; // 3.6 - 6.16s (Umbrella / Nested Venn)
const S3_END = 264; // 6.16 - 8.8s (No Manual Stock Picking)
const S4_END = 399; // 8.8 - 13.3s (Nifty 50 Live Chart)
const S5_END = 534; // 13.3 - 17.8s (Active Manager vs Benchmark)
const S6_END = 672; // 17.8 - 22.4s (3-Factor Strategy / Expense Ratio / Riskometer)
const S7_END = 807; // 22.4 - 26.9s (Follow & Subscribe Outro)

const BADGE_COLORS = {
  emerald: { bg: '#10B981', fg: '#042F2E' },
  gold: { bg: '#FACC15', fg: '#09090B' },
  cyan: { bg: '#38BDF8', fg: '#082F49' },
  red: { bg: '#F43F5E', fg: '#FFFFFF' },
};

export const AdpWealthReel: React.FC<AdpWealthReelProps> = ({
  videoUrl,
  sfxBaseUrl,
  isPreview = false,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const currentMs = (frame / fps) * 1000;

  // Scenes 2..6 put speaker in sleek floating glass PiP; Scenes 1 & 7 are Full-Screen
  const isPipScene = frame >= S1_END && frame < S6_END;

  // Smooth morph progress (0 = full screen, 1 = glass PiP)
  const enterPip = spring({
    frame: Math.max(0, frame - S1_END),
    fps,
    config: { damping: 16, stiffness: 130 },
  });
  const exitPip = spring({
    frame: Math.max(0, frame - S6_END),
    fps,
    config: { damping: 16, stiffness: 130 },
  });
  const pipT = frame < S1_END ? 0 : frame < S6_END ? enterPip : 1 - exitPip;

  const vidWidth = interpolate(pipT, [0, 1], [1080, 560]);
  const vidHeight = interpolate(pipT, [0, 1], [1920, 470]);
  const vidTop = interpolate(pipT, [0, 1], [0, 825]);
  const vidRadius = interpolate(pipT, [0, 1], [0, 28]);

  // Subtle punch-in zoom beats during talking-head scenes
  const beatZoom =
    frame < S1_END
      ? interpolate(frame, [0, 75, S1_END], [1.0, 1.07, 1.04], { extrapolateRight: 'clamp' })
      : frame >= S6_END
      ? interpolate(frame, [S6_END, S7_END], [1.0, 1.06], { extrapolateRight: 'clamp' })
      : 1.02 + Math.sin(frame * 0.04) * 0.015;

  const gridDrift = (frame * 1.3) % 64;
  const progressPct = Math.min(100, (frame / Math.max(1, durationInFrames)) * 100);
  const VideoTag = isPreview ? Video : OffthreadVideo;

  const activePhrase = HINGLISH_PHRASES.find(
    (p) => currentMs >= p.startMs && currentMs < p.endMs
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#050811', overflow: 'hidden' }}>
      {/* 1. Dark Fintech 3D Grid Backdrop (visible behind PiP in Scenes 2-6) */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle at 25% 18%, rgba(16, 185, 129, 0.22), #060913 55%, #03050A 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(rgba(56, 189, 248, 0.11) 1px, transparent 1px), linear-gradient(90deg, rgba(16, 185, 129, 0.11) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          backgroundPosition: `0px ${gridDrift}px`,
          opacity: 0.65,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 120,
          right: -80,
          width: 360,
          height: 360,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(250, 204, 21, 0.16), transparent 70%)',
        }}
      />

      {/* 2. Single Video Layer (Un-mirrored, morphs smoothly Full-Screen <-> Glass PiP) */}
      {videoUrl && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: vidTop,
            width: vidWidth,
            height: vidHeight,
            transform: 'translateX(-50%)',
            borderRadius: vidRadius,
            overflow: 'hidden',
            border: pipT > 0.05 ? '2px solid rgba(16, 185, 129, 0.65)' : 'none',
            boxShadow:
              pipT > 0.05
                ? '0 26px 70px rgba(0, 0, 0, 0.7), 0 0 36px rgba(16, 185, 129, 0.22)'
                : 'none',
            zIndex: 10,
          }}
        >
          <VideoTag
            src={videoUrl}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: isPipScene ? '50% 24%' : '50% 50%',
              transform: `scale(${beatZoom})`,
            }}
          />
        </div>
      )}

      {/* Subtle Vignette in Fullscreen */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(circle, transparent 56%, rgba(0, 0, 0, 0.45) 100%)',
          pointerEvents: 'none',
          zIndex: 12,
        }}
      />

      {/* 3. Top Progress Bar + ADP WEALTH Brand Pill */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 7,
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

      <div
        style={{
          position: 'absolute',
          top: 34,
          left: 44,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          background: 'rgba(9, 13, 24, 0.78)',
          border: '1px solid rgba(16, 185, 129, 0.45)',
          borderRadius: 999,
          padding: '8px 18px',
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
            fontSize: 20,
            letterSpacing: '0.08em',
          }}
        >
          ADP WEALTH
        </span>
        <span
          style={{
            color: '#FACC15',
            fontFamily: 'Outfit, sans-serif',
            fontWeight: 700,
            fontSize: 16,
          }}
        >
          FINANCE SIMPLIFIED
        </span>
      </div>

      {/* 4. SCENE 1 (0.0s - 3.6s): VS Battle Hook */}
      {frame < S1_END && <Scene1VsHook frame={frame} fps={fps} />}

      {/* 5. SCENE 2 (3.6s - 6.16s): Nested Umbrella / Venn */}
      {frame >= S1_END && frame < S2_END && (
        <Scene2Umbrella localFrame={frame - S1_END} fps={fps} />
      )}

      {/* 6. SCENE 3 (6.16s - 8.8s): No Manual Stock Picking */}
      {frame >= S2_END && frame < S3_END && (
        <Scene3NoManual localFrame={frame - S2_END} fps={fps} />
      )}

      {/* 7. SCENE 4 (8.8s - 13.3s): Live Nifty 50 Self-Drawing Chart */}
      {frame >= S3_END && frame < S4_END && (
        <Scene4NiftyChart localFrame={frame - S3_END} fps={fps} />
      )}

      {/* 8. SCENE 5 (13.3s - 17.8s): Active Manager vs Benchmark */}
      {frame >= S4_END && frame < S5_END && (
        <Scene5ActiveVsBenchmark localFrame={frame - S4_END} fps={fps} />
      )}

      {/* 9. SCENE 6 (17.8s - 22.4s): 3-Factor Strategy, Expense Ratio & Riskometer */}
      {frame >= S5_END && frame < S6_END && (
        <Scene6ThreeFactors localFrame={frame - S5_END} fps={fps} />
      )}

      {/* 10. SCENE 7 (22.4s - 26.9s): Follow & Subscribe Glass CTA */}
      {frame >= S6_END && <Scene7OutroCta localFrame={frame - S6_END} fps={fps} />}

      {/* 11. Word-by-Word Hinglish Kinetic Captions (Safe Zone y=1360..1580) */}
      {activePhrase && (
        <div
          style={{
            position: 'absolute',
            top: 1365,
            left: 52,
            right: 52,
            display: 'flex',
            justifyContent: 'center',
            zIndex: 45,
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '10px 12px',
              background: 'rgba(7, 10, 18, 0.82)',
              border: '1.5px solid rgba(255, 255, 255, 0.16)',
              borderRadius: 22,
              padding: '16px 24px',
              backdropFilter: 'blur(14px)',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.55)',
              maxWidth: 960,
            }}
          >
            {activePhrase.words.map((w, idx) => {
              const segDur = activePhrase.endMs - activePhrase.startMs;
              const wordStart =
                activePhrase.startMs + (idx / activePhrase.words.length) * segDur;
              const isReached = currentMs >= wordStart - 60;
              const wordPop = isReached
                ? spring({
                    frame: Math.max(0, frame - Math.floor((wordStart / 1000) * fps)),
                    fps,
                    config: { damping: 12, stiffness: 250 },
                  })
                : 0;

              const badge = w.highlight && isReached ? BADGE_COLORS[w.highlight] : null;
              return (
                <span
                  key={idx}
                  style={{
                    fontFamily: '"Noto Sans Devanagari", Outfit, Inter, sans-serif',
                    fontSize: 44,
                    fontWeight: 900,
                    lineHeight: 1.2,
                    padding: badge ? '4px 14px' : '4px 4px',
                    borderRadius: 11,
                    background: badge ? badge.bg : 'transparent',
                    color: badge ? badge.fg : isReached ? '#FFFFFF' : 'rgba(255,255,255,0.42)',
                    transform: `scale(${badge ? 0.94 + wordPop * 0.1 : 1})`,
                  }}
                >
                  {w.text}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* 12. Slide Wipe Transition at 3.0s (frames 88..104) — Masks raw pink flash! */}
      <SlideWipe frame={frame} start={88} duration={16} />

      {/* Warm Light Leak Transition into Outro (frames 662..684) */}
      <LightLeakFlash frame={frame} start={662} duration={22} />

      {/* 13. Balanced Studio SFX Cues */}
      {[
        { frame: 2, file: 'impact.wav', vol: 0.55 },
        { frame: 87, file: 'whoosh.wav', vol: 0.58 },
        { frame: S1_END + 4, file: 'pop.wav', vol: 0.45 },
        { frame: S2_END + 4, file: 'whoosh.wav', vol: 0.48 },
        { frame: S2_END + 30, file: 'impact.wav', vol: 0.45 },
        { frame: S3_END + 4, file: 'riser.wav', vol: 0.4 },
        { frame: S4_END + 4, file: 'typewriter.wav', vol: 0.45 },
        { frame: S5_END + 4, file: 'pop.wav', vol: 0.45 },
        { frame: S5_END + 36, file: 'pop.wav', vol: 0.45 },
        { frame: S5_END + 68, file: 'pop.wav', vol: 0.45 },
        { frame: S6_END - 4, file: 'shimmer.wav', vol: 0.5 },
      ].map((cue, i) => (
        <Sequence key={i} from={Math.max(0, cue.frame)} durationInFrames={30}>
          <Audio src={`${sfxBaseUrl}/${cue.file}`} volume={cue.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/* ---------------- SCENE COMPONENTS ---------------- */

const Scene1VsHook: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const s = spring({ frame, fps, config: { damping: 13, stiffness: 170 } });
  const vsPulse = 1 + Math.sin(frame * 0.25) * 0.08;
  return (
    <div
      style={{
        position: 'absolute',
        top: 130,
        left: 48,
        right: 48,
        zIndex: 25,
        opacity: s,
        transform: `translateY(${(1 - s) * -36}px)`,
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr auto 1fr',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div
          style={{
            background: 'rgba(6, 78, 59, 0.88)',
            border: '2px solid #10B981',
            borderRadius: 20,
            padding: '22px 16px',
            textAlign: 'center',
            backdropFilter: 'blur(12px)',
            boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
          }}
        >
          <div style={{ color: '#6EE7B7', fontSize: 16, fontWeight: 800, letterSpacing: '0.1em' }}>
            ACTIVE PICKING
          </div>
          <div style={{ color: '#FFFFFF', fontSize: 34, fontWeight: 900, fontFamily: 'Outfit, sans-serif', marginTop: 4 }}>
            MUTUAL FUND
          </div>
        </div>

        <div
          style={{
            width: 68,
            height: 68,
            borderRadius: '50%',
            background: '#FACC15',
            color: '#09090B',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'Outfit, sans-serif',
            fontWeight: 900,
            fontSize: 28,
            transform: `scale(${vsPulse})`,
            boxShadow: '0 0 28px rgba(250, 204, 21, 0.65)',
          }}
        >
          VS
        </div>

        <div
          style={{
            background: 'rgba(8, 47, 73, 0.88)',
            border: '2px solid #38BDF8',
            borderRadius: 20,
            padding: '22px 16px',
            textAlign: 'center',
            backdropFilter: 'blur(12px)',
            boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
          }}
        >
          <div style={{ color: '#7DD3FC', fontSize: 16, fontWeight: 800, letterSpacing: '0.1em' }}>
            MARKET TRACKER
          </div>
          <div style={{ color: '#FFFFFF', fontSize: 34, fontWeight: 900, fontFamily: 'Outfit, sans-serif', marginTop: 4 }}>
            INDEX FUND
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 16 }}>
        <div
          style={{
            background: 'rgba(9, 13, 24, 0.86)',
            border: '1.5px solid #FACC15',
            color: '#FACC15',
            padding: '8px 24px',
            borderRadius: 999,
            fontSize: 24,
            fontWeight: 900,
            fontFamily: 'Outfit, sans-serif',
            letterSpacing: '0.06em',
          }}
        >
          EK HI CHEEZ YA BADA ANTAR?
        </div>
      </div>
    </div>
  );
};

const Scene2Umbrella: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const s = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 150 } });
  const inner = spring({ frame: Math.max(0, localFrame - 10), fps, config: { damping: 13, stiffness: 170 } });

  return (
    <div
      style={{
        position: 'absolute',
        top: 120,
        left: 64,
        right: 64,
        height: 660,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: s,
        zIndex: 25,
      }}
    >
      <div
        style={{
          width: '100%',
          height: 540,
          borderRadius: 36,
          background: 'rgba(16, 185, 129, 0.1)',
          border: '3px solid #10B981',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '34px 36px 42px',
          boxShadow: '0 24px 70px rgba(0, 0, 0, 0.55)',
          transform: `scale(${0.92 + s * 0.08})`,
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ color: '#6EE7B7', fontSize: 20, fontWeight: 800, letterSpacing: '0.14em' }}>
            PARENT CATEGORY
          </div>
          <div style={{ color: '#FFFFFF', fontSize: 46, fontWeight: 900, fontFamily: 'Outfit, sans-serif' }}>
            MUTUAL FUNDS
          </div>
        </div>

        <div
          style={{
            width: '88%',
            background: 'linear-gradient(135deg, rgba(14, 116, 144, 0.9), rgba(8, 47, 73, 0.95))',
            border: '2.5px solid #38BDF8',
            borderRadius: 26,
            padding: '32px 24px',
            textAlign: 'center',
            transform: `scale(${0.82 + inner * 0.18})`,
            boxShadow: '0 20px 50px rgba(56, 189, 248, 0.25)',
          }}
        >
          <div style={{ color: '#7DD3FC', fontSize: 20, fontWeight: 800, letterSpacing: '0.1em' }}>
            TYPE OF MUTUAL FUND
          </div>
          <div style={{ color: '#FFFFFF', fontSize: 44, fontWeight: 900, fontFamily: 'Outfit, sans-serif', marginTop: 4 }}>
            INDEX FUND
          </div>
        </div>

        <div
          style={{
            background: '#10B981',
            color: '#042F2E',
            padding: '8px 24px',
            borderRadius: 999,
            fontSize: 24,
            fontWeight: 900,
            fontFamily: 'Outfit, sans-serif',
          }}
        >
          ✓ EK HI FAMILY KA HISSAA
        </div>
      </div>
    </div>
  );
};

const Scene3NoManual: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const s = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 160 } });
  const stamp = spring({ frame: Math.max(0, localFrame - 24), fps, config: { damping: 10, stiffness: 260 } });

  return (
    <div
      style={{
        position: 'absolute',
        top: 120,
        left: 64,
        right: 64,
        height: 660,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: s,
        zIndex: 25,
      }}
    >
      <div
        style={{
          width: '100%',
          background: 'rgba(15, 23, 42, 0.9)',
          border: '2px solid rgba(148, 163, 184, 0.28)',
          borderRadius: 28,
          padding: 34,
          position: 'relative',
          boxShadow: '0 26px 70px rgba(0, 0, 0, 0.6)',
        }}
      >
        <div style={{ color: '#94A3B8', fontSize: 20, fontWeight: 800, letterSpacing: '0.12em', marginBottom: 18 }}>
          FUND MANAGER STOCK PICKING
        </div>

        {['RELIANCE IND.', 'INFOSYS LTD.', 'HDFC BANK'].map((stock, idx) => (
          <div
            key={stock}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '18px 22px',
              marginBottom: 14,
              borderRadius: 16,
              background: 'rgba(30, 41, 59, 0.72)',
              border: '1px solid rgba(148, 163, 184, 0.2)',
            }}
          >
            <span style={{ color: '#F8FAFC', fontSize: 28, fontWeight: 800 }}>{stock}</span>
            <span style={{ color: '#64748B', fontSize: 20, fontWeight: 700 }}>MANUAL PICK</span>
          </div>
        ))}

        {/* Red Stamp Slam */}
        {localFrame >= 24 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(9, 11, 18, 0.62)',
              borderRadius: 28,
            }}
          >
            <div
              style={{
                border: '6px solid #F43F5E',
                background: 'rgba(136, 19, 55, 0.92)',
                color: '#FFFFFF',
                padding: '18px 34px',
                borderRadius: 18,
                fontSize: 44,
                fontWeight: 900,
                fontFamily: 'Outfit, sans-serif',
                transform: `rotate(-6deg) scale(${0.6 + stamp * 0.45})`,
                boxShadow: '0 0 40px rgba(244, 63, 94, 0.5)',
              }}
            >
              ✕ NO MANUAL PICKING
            </div>
            <div
              style={{
                marginTop: 22,
                background: '#38BDF8',
                color: '#082F49',
                padding: '8px 22px',
                borderRadius: 999,
                fontSize: 22,
                fontWeight: 900,
              }}
            >
              100% RULE-BASED INDEX
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const Scene4NiftyChart: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const s = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 150 } });
  const draw = interpolate(localFrame, [6, 70], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const val = Math.round(interpolate(localFrame, [0, 55], [24120, 24850], { extrapolateRight: 'clamp' }));

  return (
    <div
      style={{
        position: 'absolute',
        top: 115,
        left: 56,
        right: 56,
        height: 665,
        opacity: s,
        transform: `translateY(${(1 - s) * 28}px)`,
        zIndex: 25,
      }}
    >
      <div
        style={{
          height: '100%',
          background: 'rgba(10, 15, 28, 0.92)',
          border: '2px solid rgba(16, 185, 129, 0.6)',
          borderRadius: 28,
          padding: '28px 30px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxShadow: '0 26px 75px rgba(0, 0, 0, 0.62)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ color: '#6EE7B7', fontSize: 18, fontWeight: 800, letterSpacing: '0.12em' }}>
              ● TRACKING LIVE BENCHMARK
            </div>
            <div style={{ color: '#FFFFFF', fontSize: 42, fontWeight: 900, fontFamily: 'Outfit, sans-serif' }}>
              NIFTY 50 INDEX
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: '#10B981', fontSize: 42, fontWeight: 900, fontFamily: 'Outfit, sans-serif' }}>
              {val.toLocaleString('en-IN')}
            </div>
            <div style={{ color: '#34D399', fontSize: 20, fontWeight: 800 }}>+1.42% TODAY ▲</div>
          </div>
        </div>

        {/* Self-drawing glowing Nifty 50 SVG line chart */}
        <svg viewBox="0 0 860 320" style={{ width: '100%', height: 300 }}>
          {[64, 128, 192, 256].map((y) => (
            <line key={y} x1="0" y1={y} x2="860" y2={y} stroke="rgba(148,163,184,0.14)" strokeWidth="1.5" />
          ))}
          <path
            d="M 20 265 L 120 235 L 210 250 L 320 190 L 420 205 L 540 135 L 650 148 L 760 72 L 840 48"
            fill="none"
            stroke="#10B981"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="1100"
            strokeDashoffset={draw * 1100}
          />
          <circle cx="840" cy="48" r={draw < 0.08 ? 14 : 0} fill="#FACC15" />
        </svg>

        {/* Bottom Top-50 company pills */}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
          {['RELIANCE', 'TCS', 'HDFC BANK', 'INFOSYS', 'TOP 50'].map((co, i) => (
            <div
              key={co}
              style={{
                flex: 1,
                textAlign: 'center',
                padding: '10px 6px',
                borderRadius: 12,
                background: i === 4 ? '#10B981' : 'rgba(30, 41, 59, 0.85)',
                color: i === 4 ? '#042F2E' : '#E2E8F0',
                fontSize: 18,
                fontWeight: 900,
                fontFamily: 'Outfit, sans-serif',
              }}
            >
              {co}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const Scene5ActiveVsBenchmark: React.FC<{ localFrame: number; fps: number }> = ({
  localFrame,
  fps,
}) => {
  const s = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 150 } });
  const draw = interpolate(localFrame, [6, 75], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 115,
        left: 56,
        right: 56,
        height: 665,
        opacity: s,
        zIndex: 25,
      }}
    >
      <div
        style={{
          height: '100%',
          background: 'rgba(12, 16, 28, 0.92)',
          border: '2px solid rgba(250, 204, 21, 0.65)',
          borderRadius: 28,
          padding: '28px 30px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxShadow: '0 26px 75px rgba(0, 0, 0, 0.62)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ color: '#FDE047', fontSize: 18, fontWeight: 800, letterSpacing: '0.12em' }}>
              ACTIVE PORTFOLIO STRATEGY
            </div>
            <div style={{ color: '#FFFFFF', fontSize: 40, fontWeight: 900, fontFamily: 'Outfit, sans-serif' }}>
              PRO FUND MANAGER
            </div>
          </div>
          <div
            style={{
              background: '#FACC15',
              color: '#09090B',
              padding: '8px 18px',
              borderRadius: 999,
              fontSize: 20,
              fontWeight: 900,
            }}
          >
            BEAT THE MARKET ▲
          </div>
        </div>

        <svg viewBox="0 0 860 320" style={{ width: '100%', height: 300 }}>
          {[64, 128, 192, 256].map((y) => (
            <line key={y} x1="0" y1={y} x2="860" y2={y} stroke="rgba(148,163,184,0.14)" strokeWidth="1.5" />
          ))}
          {/* Steady Index Benchmark */}
          <path
            d="M 20 260 L 220 225 L 440 190 L 660 155 L 840 120"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="6"
            strokeDasharray="1000"
            strokeDashoffset={draw * 1000}
          />
          {/* Higher Active Target */}
          <path
            d="M 20 260 L 200 215 L 400 150 L 620 92 L 840 36"
            fill="none"
            stroke="#FACC15"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray="1050"
            strokeDashoffset={draw * 1050}
          />
        </svg>

        <div style={{ display: 'flex', gap: 24, justifyContent: 'center', fontSize: 22, fontWeight: 800 }}>
          <span style={{ color: '#FACC15' }}>● ACTIVE MUTUAL FUND (ALPHA GOAL)</span>
          <span style={{ color: '#38BDF8' }}>● INDEX BENCHMARK</span>
        </div>
      </div>
    </div>
  );
};

const Scene6ThreeFactors: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const c1 = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 170 } });
  const c2 = spring({ frame: Math.max(0, localFrame - 30), fps, config: { damping: 14, stiffness: 170 } });
  const c3 = spring({ frame: Math.max(0, localFrame - 62), fps, config: { damping: 14, stiffness: 170 } });
  const needleAngle = interpolate(c3, [0, 1], [-75, 32]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 118,
        left: 58,
        right: 58,
        height: 660,
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
        zIndex: 25,
      }}
    >
      {/* Factor 1 */}
      <div
        style={{
          background: 'rgba(15, 23, 42, 0.9)',
          border: '2px solid #38BDF8',
          borderRadius: 22,
          padding: '22px 26px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          opacity: c1,
          transform: `translateX(${(1 - c1) * -40}px)`,
        }}
      >
        <div>
          <div style={{ color: '#38BDF8', fontSize: 18, fontWeight: 900 }}>01 • STRATEGY</div>
          <div style={{ color: '#FFFFFF', fontSize: 34, fontWeight: 900 }}>Fund Ka Tareeka</div>
        </div>
        <span style={{ background: 'rgba(56,189,248,0.2)', color: '#7DD3FC', padding: '8px 16px', borderRadius: 12, fontSize: 20, fontWeight: 800 }}>
          Active vs Passive
        </span>
      </div>

      {/* Factor 2 */}
      <div
        style={{
          background: 'rgba(15, 23, 42, 0.9)',
          border: '2px solid #FACC15',
          borderRadius: 22,
          padding: '22px 26px',
          opacity: c2,
          transform: `translateX(${(1 - c2) * -40}px)`,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div>
            <div style={{ color: '#FACC15', fontSize: 18, fontWeight: 900 }}>02 • FEES</div>
            <div style={{ color: '#FFFFFF', fontSize: 34, fontWeight: 900 }}>Expense Ratio</div>
          </div>
          <span style={{ color: '#FDE047', fontSize: 22, fontWeight: 800 }}>Index 0.15% vs Active 1.2%</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ height: 14, width: `${22 * c2}%`, borderRadius: 999, background: '#10B981' }} />
          <div style={{ height: 14, width: `${78 * c2}%`, borderRadius: 999, background: '#FACC15' }} />
        </div>
      </div>

      {/* Factor 3: Riskometer */}
      <div
        style={{
          background: 'rgba(15, 23, 42, 0.9)',
          border: '2px solid #F43F5E',
          borderRadius: 22,
          padding: '20px 26px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          opacity: c3,
          transform: `translateX(${(1 - c3) * -40}px)`,
        }}
      >
        <div>
          <div style={{ color: '#FB7185', fontSize: 18, fontWeight: 900 }}>03 • VOLATILITY</div>
          <div style={{ color: '#FFFFFF', fontSize: 34, fontWeight: 900 }}>Riskometer Check</div>
        </div>
        <svg viewBox="0 0 180 105" width="170" height="100">
          <path d="M 20 90 A 70 70 0 0 1 65 25" fill="none" stroke="#10B981" strokeWidth="16" strokeLinecap="round" />
          <path d="M 70 23 A 70 70 0 0 1 115 25" fill="none" stroke="#FACC15" strokeWidth="16" />
          <path d="M 120 27 A 70 70 0 0 1 160 90" fill="none" stroke="#F43F5E" strokeWidth="16" strokeLinecap="round" />
          <g transform={`translate(90, 90) rotate(${needleAngle})`}>
            <line x1="0" y1="0" x2="0" y2="-56" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
            <circle cx="0" cy="0" r="8" fill="#FFFFFF" />
          </g>
        </svg>
      </div>
    </div>
  );
};

const Scene7OutroCta: React.FC<{ localFrame: number; fps: number }> = ({ localFrame, fps }) => {
  const s = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 160 } });
  const pulse = 1 + Math.sin(localFrame * 0.25) * 0.05;

  return (
    <div
      style={{
        position: 'absolute',
        top: 150,
        left: 72,
        right: 72,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity: s,
        transform: `translateY(${(1 - s) * -32}px)`,
        zIndex: 35,
      }}
    >
      <div
        style={{
          background: 'rgba(9, 13, 24, 0.86)',
          border: '2px solid rgba(16, 185, 129, 0.7)',
          borderRadius: 28,
          padding: '28px 40px',
          textAlign: 'center',
          backdropFilter: 'blur(14px)',
          boxShadow: '0 24px 70px rgba(0, 0, 0, 0.55)',
        }}
      >
        <div style={{ color: '#6EE7B7', fontSize: 22, fontWeight: 800, letterSpacing: '0.14em' }}>
          ADP WEALTH
        </div>
        <div style={{ color: '#FFFFFF', fontSize: 40, fontWeight: 900, fontFamily: 'Outfit, sans-serif', margin: '6px 0 18px' }}>
          SMART INVESTING TIPS
        </div>
        <div
          style={{
            display: 'inline-block',
            background: 'linear-gradient(135deg, #EF4444, #F97316)',
            color: '#FFFFFF',
            padding: '14px 36px',
            borderRadius: 999,
            fontSize: 30,
            fontWeight: 900,
            fontFamily: 'Outfit, sans-serif',
            transform: `scale(${pulse})`,
            boxShadow: '0 12px 35px rgba(239, 68, 68, 0.45)',
          }}
        >
          🔔 FOLLOW &amp; SUBSCRIBE
        </div>
      </div>
    </div>
  );
};

const SlideWipe: React.FC<{ frame: number; start: number; duration: number }> = ({
  frame,
  start,
  duration,
}) => {
  if (frame < start || frame > start + duration) return null;
  const p = interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const x1 = interpolate(p, [0, 1], [-120, 120]);
  const x2 = interpolate(p, [0, 1], [-145, 135]);
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 70 }}>
      <div
        style={{
          position: 'absolute',
          top: '-15%',
          bottom: '-15%',
          width: '48%',
          left: `${x1}%`,
          background: '#10B981',
          transform: 'skewX(-14deg)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '-15%',
          bottom: '-15%',
          width: '32%',
          left: `${x2}%`,
          background: '#FACC15',
          transform: 'skewX(-14deg)',
        }}
      />
    </div>
  );
};

const LightLeakFlash: React.FC<{ frame: number; start: number; duration: number }> = ({
  frame,
  start,
  duration,
}) => {
  if (frame < start || frame > start + duration) return null;
  const p = interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 70,
        opacity: Math.sin(p * Math.PI) * 0.8,
        background:
          'radial-gradient(circle at 25% 25%, rgba(250, 204, 21, 0.85), rgba(16, 185, 129, 0.4) 45%, transparent 75%)',
        mixBlendMode: 'screen',
      }}
    />
  );
};
