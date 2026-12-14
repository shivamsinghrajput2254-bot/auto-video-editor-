import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import type { AspectRatio, PresetId, SceneItem } from '../types';

interface ProMotionCardsProps {
  scene: SceneItem;
  preset: PresetId;
  aspectRatio: AspectRatio;
}

export const ProMotionCards: React.FC<ProMotionCardsProps> = ({
  scene,
  aspectRatio,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = frame - scene.startFrame;
  const dur = Math.max(20, scene.endFrame - scene.startFrame);
  if (localFrame < 0 || localFrame > dur) return null;

  const enter = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 165 } });
  const exit = interpolate(localFrame, [Math.max(8, dur - 8), dur], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = Math.min(enter, exit);
  const isVertical = aspectRatio === '9:16';
  const d = (scene.cardData || {}) as Record<string, unknown>;

  // 1. VS Battle Hook
  if (scene.visualType === 'vs-battle') {
    const vsPulse = 1 + Math.sin(localFrame * 0.25) * 0.08;
    const leftLabel = String(d.leftLabel || 'MUTUAL FUND');
    const leftSub = String(d.leftSub || 'ACTIVE PICKING');
    const rightLabel = String(d.rightLabel || 'INDEX FUND');
    const rightSub = String(d.rightSub || 'MARKET TRACKER');
    const bottomPill = String(d.bottomPill || 'EK HI CHEEZ YA BADA ANTAR?');

    return (
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 128 : 84,
          left: isVertical ? 48 : 140,
          right: isVertical ? 48 : 140,
          zIndex: 25,
          opacity,
          transform: `translateY(${(1 - enter) * -32}px)`,
          pointerEvents: 'none',
        }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              background: 'rgba(6, 78, 59, 0.9)',
              border: '2px solid #10B981',
              borderRadius: 20,
              padding: isVertical ? '22px 14px' : '18px 20px',
              textAlign: 'center',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
            }}
          >
            <div style={{ color: '#6EE7B7', fontSize: 15, fontWeight: 800, letterSpacing: '0.1em' }}>
              {leftSub}
            </div>
            <div style={{ color: '#FFFFFF', fontSize: isVertical ? 32 : 34, fontWeight: 900, fontFamily: 'Outfit, sans-serif', marginTop: 4 }}>
              {leftLabel}
            </div>
          </div>

          <div
            style={{
              width: 66,
              height: 66,
              borderRadius: '50%',
              background: '#FACC15',
              color: '#09090B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'Outfit, sans-serif',
              fontWeight: 900,
              fontSize: 26,
              transform: `scale(${vsPulse})`,
              boxShadow: '0 0 28px rgba(250, 204, 21, 0.65)',
            }}
          >
            VS
          </div>

          <div
            style={{
              background: 'rgba(8, 47, 73, 0.9)',
              border: '2px solid #38BDF8',
              borderRadius: 20,
              padding: isVertical ? '22px 14px' : '18px 20px',
              textAlign: 'center',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
            }}
          >
            <div style={{ color: '#7DD3FC', fontSize: 15, fontWeight: 800, letterSpacing: '0.1em' }}>
              {rightSub}
            </div>
            <div style={{ color: '#FFFFFF', fontSize: isVertical ? 32 : 34, fontWeight: 900, fontFamily: 'Outfit, sans-serif', marginTop: 4 }}>
              {rightLabel}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 14 }}>
          <div
            style={{
              background: 'rgba(9, 13, 24, 0.88)',
              border: '1.5px solid #FACC15',
              color: '#FACC15',
              padding: '8px 24px',
              borderRadius: 999,
              fontSize: 22,
              fontWeight: 900,
              fontFamily: 'Outfit, sans-serif',
            }}
          >
            {bottomPill}
          </div>
        </div>
      </div>
    );
  }

  // 2. Nested Umbrella / Family Diagram
  if (scene.visualType === 'nested-umbrella') {
    const inner = spring({ frame: Math.max(0, localFrame - 8), fps, config: { damping: 13, stiffness: 170 } });
    const parentLabel = String(d.parentLabel || 'MUTUAL FUNDS');
    const childLabel = String(d.childLabel || 'INDEX FUND');
    const footerBadge = String(d.footerBadge || '✓ EK HI FAMILY KA HISSAA');

    return (
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 116 : 84,
          left: isVertical ? 58 : undefined,
          right: isVertical ? 58 : 64,
          width: isVertical ? undefined : 680,
          height: isVertical ? 650 : 480,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity,
          zIndex: 25,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: '100%',
            height: isVertical ? 530 : 440,
            borderRadius: 34,
            background: 'rgba(16, 185, 129, 0.12)',
            border: '3px solid #10B981',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '28px 30px 36px',
            boxShadow: '0 24px 70px rgba(0, 0, 0, 0.55)',
            transform: `scale(${0.92 + enter * 0.08})`,
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: '#6EE7B7', fontSize: 18, fontWeight: 800, letterSpacing: '0.14em' }}>
              PARENT CATEGORY
            </div>
            <div style={{ color: '#FFFFFF', fontSize: isVertical ? 44 : 38, fontWeight: 900, fontFamily: 'Outfit, sans-serif' }}>
              {parentLabel}
            </div>
          </div>

          <div
            style={{
              width: '88%',
              background: 'linear-gradient(135deg, rgba(14, 116, 144, 0.92), rgba(8, 47, 73, 0.96))',
              border: '2.5px solid #38BDF8',
              borderRadius: 24,
              padding: '26px 22px',
              textAlign: 'center',
              transform: `scale(${0.84 + inner * 0.16})`,
              boxShadow: '0 20px 50px rgba(56, 189, 248, 0.25)',
            }}
          >
            <div style={{ color: '#7DD3FC', fontSize: 18, fontWeight: 800, letterSpacing: '0.1em' }}>
              SUB-CATEGORY
            </div>
            <div style={{ color: '#FFFFFF', fontSize: isVertical ? 42 : 34, fontWeight: 900, fontFamily: 'Outfit, sans-serif', marginTop: 4 }}>
              {childLabel}
            </div>
          </div>

          <div
            style={{
              background: '#10B981',
              color: '#042F2E',
              padding: '8px 22px',
              borderRadius: 999,
              fontSize: 22,
              fontWeight: 900,
              fontFamily: 'Outfit, sans-serif',
            }}
          >
            {footerBadge}
          </div>
        </div>
      </div>
    );
  }

  // 3. No Manual Picking / Red Stamp Card
  if (scene.visualType === 'no-stamp') {
    const stamp = spring({ frame: Math.max(0, localFrame - 16), fps, config: { damping: 10, stiffness: 260 } });
    const header = String(d.header || 'MANUAL SELECTION CHECK');
    const rows = Array.isArray(d.rows) ? (d.rows as string[]) : ['OPTION A', 'OPTION B', 'OPTION C'];
    const stampText = String(d.stampText || '✕ NO MANUAL PICKING');
    const subPill = String(d.subPill || '100% RULE-BASED');

    return (
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 120 : 88,
          left: isVertical ? 58 : undefined,
          right: isVertical ? 58 : 64,
          width: isVertical ? undefined : 680,
          height: isVertical ? 640 : 460,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity,
          zIndex: 25,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: '100%',
            background: 'rgba(15, 23, 42, 0.92)',
            border: '2px solid rgba(148, 163, 184, 0.3)',
            borderRadius: 28,
            padding: 30,
            position: 'relative',
            boxShadow: '0 26px 70px rgba(0, 0, 0, 0.6)',
          }}
        >
          <div style={{ color: '#94A3B8', fontSize: 18, fontWeight: 800, letterSpacing: '0.12em', marginBottom: 16 }}>
            {header}
          </div>

          {rows.slice(0, 3).map((row) => (
            <div
              key={row}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px 20px',
                marginBottom: 12,
                borderRadius: 16,
                background: 'rgba(30, 41, 59, 0.72)',
                border: '1px solid rgba(148, 163, 184, 0.2)',
              }}
            >
              <span style={{ color: '#F8FAFC', fontSize: 26, fontWeight: 800 }}>{row}</span>
              <span style={{ color: '#64748B', fontSize: 18, fontWeight: 700 }}>MANUAL</span>
            </div>
          ))}

          {localFrame >= 16 && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(9, 11, 18, 0.65)',
                borderRadius: 28,
              }}
            >
              <div
                style={{
                  border: '6px solid #F43F5E',
                  background: 'rgba(136, 19, 55, 0.92)',
                  color: '#FFFFFF',
                  padding: '16px 30px',
                  borderRadius: 18,
                  fontSize: isVertical ? 40 : 36,
                  fontWeight: 900,
                  fontFamily: 'Outfit, sans-serif',
                  transform: `rotate(-6deg) scale(${0.65 + stamp * 0.4})`,
                  boxShadow: '0 0 40px rgba(244, 63, 94, 0.5)',
                }}
              >
                {stampText}
              </div>
              <div
                style={{
                  marginTop: 20,
                  background: '#38BDF8',
                  color: '#082F49',
                  padding: '8px 22px',
                  borderRadius: 999,
                  fontSize: 20,
                  fontWeight: 900,
                }}
              >
                {subPill}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 4. Live Self-Drawing Line Chart
  if (scene.visualType === 'line-chart') {
    const draw = interpolate(localFrame, [4, Math.min(58, dur - 8)], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const title = String(d.title || scene.headline || 'LIVE BENCHMARK');
    const subtitle = String(d.subtitle || '● TRACKING LIVE DATA');
    const valueText = String(d.valueText || '24,850');
    const deltaText = String(d.deltaText || '+1.42% TODAY ▲');
    const tags = Array.isArray(d.tags) ? (d.tags as string[]) : ['RELIANCE', 'TCS', 'HDFC', 'INFOSYS', 'TOP 50'];

    return (
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 115 : 88,
          left: isVertical ? 54 : undefined,
          right: isVertical ? 54 : 64,
          width: isVertical ? undefined : 740,
          height: isVertical ? 655 : 480,
          opacity,
          transform: `translateY(${(1 - enter) * 24}px)`,
          zIndex: 25,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            height: '100%',
            background: 'rgba(10, 15, 28, 0.92)',
            border: '2px solid rgba(16, 185, 129, 0.65)',
            borderRadius: 28,
            padding: '26px 28px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 26px 75px rgba(0, 0, 0, 0.62)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ color: '#6EE7B7', fontSize: 16, fontWeight: 800, letterSpacing: '0.12em' }}>
                {subtitle}
              </div>
              <div style={{ color: '#FFFFFF', fontSize: isVertical ? 38 : 34, fontWeight: 900, fontFamily: 'Outfit, sans-serif' }}>
                {title}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ color: '#10B981', fontSize: isVertical ? 40 : 34, fontWeight: 900, fontFamily: 'Outfit, sans-serif' }}>
                {valueText}
              </div>
              <div style={{ color: '#34D399', fontSize: 18, fontWeight: 800 }}>{deltaText}</div>
            </div>
          </div>

          <svg viewBox="0 0 860 300" style={{ width: '100%', height: isVertical ? 290 : 210 }}>
            {[60, 120, 180, 240].map((y) => (
              <line key={y} x1="0" y1={y} x2="860" y2={y} stroke="rgba(148,163,184,0.14)" strokeWidth="1.5" />
            ))}
            <path
              d="M 20 250 L 120 220 L 210 235 L 320 175 L 420 190 L 540 120 L 650 135 L 760 65 L 840 42"
              fill="none"
              stroke="#10B981"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="1100"
              strokeDashoffset={draw * 1100}
            />
            <circle cx="840" cy="42" r={draw < 0.1 ? 14 : 0} fill="#FACC15" />
          </svg>

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
            {tags.slice(0, 5).map((co, i) => (
              <div
                key={co}
                style={{
                  flex: 1,
                  textAlign: 'center',
                  padding: '9px 6px',
                  borderRadius: 12,
                  background: i === tags.length - 1 ? '#10B981' : 'rgba(30, 41, 59, 0.85)',
                  color: i === tags.length - 1 ? '#042F2E' : '#E2E8F0',
                  fontSize: 16,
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
  }

  // 5. Dual Comparison Curve
  if (scene.visualType === 'dual-curve') {
    const draw = interpolate(localFrame, [4, Math.min(62, dur - 8)], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const title = String(d.title || 'PRO FUND MANAGER');
    const badge = String(d.badge || 'BEAT THE MARKET ▲');
    const primaryLabel = String(d.primaryLabel || 'ACTIVE MUTUAL FUND');
    const secondaryLabel = String(d.secondaryLabel || 'INDEX BENCHMARK');

    return (
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 115 : 88,
          left: isVertical ? 54 : undefined,
          right: isVertical ? 54 : 64,
          width: isVertical ? undefined : 740,
          height: isVertical ? 655 : 480,
          opacity,
          zIndex: 25,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            height: '100%',
            background: 'rgba(12, 16, 28, 0.92)',
            border: '2px solid rgba(250, 204, 21, 0.65)',
            borderRadius: 28,
            padding: '26px 28px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 26px 75px rgba(0, 0, 0, 0.62)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ color: '#FDE047', fontSize: 16, fontWeight: 800, letterSpacing: '0.12em' }}>
                PERFORMANCE COMPARISON
              </div>
              <div style={{ color: '#FFFFFF', fontSize: isVertical ? 38 : 34, fontWeight: 900, fontFamily: 'Outfit, sans-serif' }}>
                {title}
              </div>
            </div>
            <div
              style={{
                background: '#FACC15',
                color: '#09090B',
                padding: '8px 16px',
                borderRadius: 999,
                fontSize: 18,
                fontWeight: 900,
              }}
            >
              {badge}
            </div>
          </div>

          <svg viewBox="0 0 860 300" style={{ width: '100%', height: isVertical ? 290 : 210 }}>
            {[60, 120, 180, 240].map((y) => (
              <line key={y} x1="0" y1={y} x2="860" y2={y} stroke="rgba(148,163,184,0.14)" strokeWidth="1.5" />
            ))}
            <path
              d="M 20 250 L 220 215 L 440 180 L 660 148 L 840 115"
              fill="none"
              stroke="#38BDF8"
              strokeWidth="6"
              strokeDasharray="1000"
              strokeDashoffset={draw * 1000}
            />
            <path
              d="M 20 250 L 200 205 L 400 142 L 620 88 L 840 34"
              fill="none"
              stroke="#FACC15"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray="1050"
              strokeDashoffset={draw * 1050}
            />
          </svg>

          <div style={{ display: 'flex', gap: 22, justifyContent: 'center', fontSize: 20, fontWeight: 800 }}>
            <span style={{ color: '#FACC15' }}>● {primaryLabel}</span>
            <span style={{ color: '#38BDF8' }}>● {secondaryLabel}</span>
          </div>
        </div>
      </div>
    );
  }

  // 6. 3-Factor Checklist + Riskometer Gauge
  if (scene.visualType === 'checklist-gauge') {
    const c1 = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 170 } });
    const c2 = spring({ frame: Math.max(0, localFrame - 24), fps, config: { damping: 14, stiffness: 170 } });
    const c3 = spring({ frame: Math.max(0, localFrame - 48), fps, config: { damping: 14, stiffness: 170 } });
    const needleAngle = interpolate(c3, [0, 1], [-75, 32]);
    const items = Array.isArray(d.items)
      ? (d.items as Array<{ tag: string; title: string; detail: string }>)
      : [
          { tag: '01 • STRATEGY', title: 'Fund Ka Tareeka', detail: 'Active vs Passive' },
          { tag: '02 • FEES', title: 'Expense Ratio', detail: 'Index 0.15% vs Active 1.2%' },
          { tag: '03 • VOLATILITY', title: 'Riskometer Check', detail: 'Low → High' },
        ];

    return (
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 118 : 88,
          left: isVertical ? 56 : undefined,
          right: isVertical ? 56 : 64,
          width: isVertical ? undefined : 700,
          height: isVertical ? 650 : 480,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          opacity,
          zIndex: 25,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.92)',
            border: '2px solid #38BDF8',
            borderRadius: 22,
            padding: '20px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            opacity: c1,
            transform: `translateX(${(1 - c1) * -36}px)`,
          }}
        >
          <div>
            <div style={{ color: '#38BDF8', fontSize: 16, fontWeight: 900 }}>{items[0]?.tag}</div>
            <div style={{ color: '#FFFFFF', fontSize: 32, fontWeight: 900 }}>{items[0]?.title}</div>
          </div>
          <span style={{ background: 'rgba(56,189,248,0.2)', color: '#7DD3FC', padding: '8px 14px', borderRadius: 12, fontSize: 18, fontWeight: 800 }}>
            {items[0]?.detail}
          </span>
        </div>

        <div
          style={{
            background: 'rgba(15, 23, 42, 0.92)',
            border: '2px solid #FACC15',
            borderRadius: 22,
            padding: '20px 24px',
            opacity: c2,
            transform: `translateX(${(1 - c2) * -36}px)`,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div>
              <div style={{ color: '#FACC15', fontSize: 16, fontWeight: 900 }}>{items[1]?.tag}</div>
              <div style={{ color: '#FFFFFF', fontSize: 32, fontWeight: 900 }}>{items[1]?.title}</div>
            </div>
            <span style={{ color: '#FDE047', fontSize: 20, fontWeight: 800 }}>{items[1]?.detail}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ height: 12, width: `${22 * c2}%`, borderRadius: 999, background: '#10B981' }} />
            <div style={{ height: 12, width: `${78 * c2}%`, borderRadius: 999, background: '#FACC15' }} />
          </div>
        </div>

        <div
          style={{
            background: 'rgba(15, 23, 42, 0.92)',
            border: '2px solid #F43F5E',
            borderRadius: 22,
            padding: '18px 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            opacity: c3,
            transform: `translateX(${(1 - c3) * -36}px)`,
          }}
        >
          <div>
            <div style={{ color: '#FB7185', fontSize: 16, fontWeight: 900 }}>{items[2]?.tag}</div>
            <div style={{ color: '#FFFFFF', fontSize: 32, fontWeight: 900 }}>{items[2]?.title}</div>
          </div>
          <svg viewBox="0 0 180 105" width="160" height="94">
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
  }

  // 7. Glass Outro CTA Card
  if (scene.visualType === 'outro-cta') {
    const pulse = 1 + Math.sin(localFrame * 0.25) * 0.05;
    const brandName = String(d.brandName || 'ADP WEALTH');
    const tagline = String(d.tagline || 'SMART INVESTING TIPS');
    const buttonText = String(d.buttonText || 'FOLLOW & SUBSCRIBE');

    return (
      <div
        style={{
          position: 'absolute',
          top: isVertical ? 146 : 88,
          left: isVertical ? 72 : 240,
          right: isVertical ? 72 : 240,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity,
          transform: `translateY(${(1 - enter) * -32}px)`,
          zIndex: 35,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            background: 'rgba(9, 13, 24, 0.86)',
            border: '2px solid rgba(16, 185, 129, 0.7)',
            borderRadius: 28,
            padding: '26px 38px',
            textAlign: 'center',
            backdropFilter: 'blur(14px)',
            boxShadow: '0 24px 70px rgba(0, 0, 0, 0.55)',
          }}
        >
          <div style={{ color: '#6EE7B7', fontSize: 20, fontWeight: 800, letterSpacing: '0.14em' }}>
            {brandName}
          </div>
          <div style={{ color: '#FFFFFF', fontSize: 38, fontWeight: 900, fontFamily: 'Outfit, sans-serif', margin: '6px 0 18px' }}>
            {tagline}
          </div>
          <div
            style={{
              display: 'inline-block',
              background: 'linear-gradient(135deg, #EF4444, #F97316)',
              color: '#FFFFFF',
              padding: '13px 34px',
              borderRadius: 999,
              fontSize: 28,
              fontWeight: 900,
              fontFamily: 'Outfit, sans-serif',
              transform: `scale(${pulse})`,
              boxShadow: '0 12px 35px rgba(239, 68, 68, 0.45)',
            }}
          >
            🔔 {buttonText}
          </div>
        </div>
      </div>
    );
  }

  return null;
};
