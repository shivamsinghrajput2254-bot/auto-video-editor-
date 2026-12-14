import { normalizeHinglishWords, toHinglishText } from './hinglish.mjs';

export const THEMES = {
  'fully-motion-graphic': {
    id: 'fully-motion-graphic',
    name: 'Fully Motion Graphic',
    badge: 'PiP + Charts + VS + B-Roll',
    tagline: 'Full-screen hook & outro, face-safe PiP, live charts, stamps & motion cards',
    colorGrade: 'minimal',
    zoomMax: 1.06,
    zoomIntervalSec: 3.2,
    transitionType: 'slide',
    accentColor: '#10B981',
  },
  'text-animation': {
    id: 'text-animation',
    name: 'Edit with Text Animation',
    badge: 'Kinetic Type',
    tagline: 'Explosive kinetic word bursts, stretch pops & typewriter highlights',
    colorGrade: 'minimal',
    zoomMax: 1.09,
    zoomIntervalSec: 2.5,
    transitionType: 'slide',
    accentColor: '#FACC15',
  },
  'podcast-feel': {
    id: 'podcast-feel',
    name: 'Podcast Feel',
    badge: 'Reels / Viral',
    tagline: 'Punchy zoom beats, boxed Hinglish captions, floating cards & voice polish',
    colorGrade: 'minimal',
    zoomMax: 1.08,
    zoomIntervalSec: 2.6,
    transitionType: 'slide',
    accentColor: '#FACC15',
  },
  'cinematic-feel': {
    id: 'cinematic-feel',
    name: 'Cinematic Feel',
    badge: 'Film / Anamorphic',
    tagline: 'Anamorphic cinema bars, warm light leaks, slow dolly & minimal film grade',
    colorGrade: 'minimal',
    zoomMax: 1.05,
    zoomIntervalSec: 3.8,
    transitionType: 'light-leak',
    accentColor: '#FB923C',
  },
  'gaming-feel': {
    id: 'gaming-feel',
    name: 'Gaming Feel',
    badge: 'Neon HUD + Glitch',
    tagline: 'RGB cyber HUD corners, XP energy bar, glitch RGB splits & high-energy hits',
    colorGrade: 'minimal',
    zoomMax: 1.12,
    zoomIntervalSec: 2.0,
    transitionType: 'glitch',
    accentColor: '#22D3EE',
  },
  'simple-captions': {
    id: 'simple-captions',
    name: 'Simple with Text Caption',
    badge: 'Clean Minimal',
    tagline: 'Natural polish with razor-sharp Hinglish captions and zero visual clutter',
    colorGrade: 'none',
    zoomMax: 1.03,
    zoomIntervalSec: 4.5,
    transitionType: 'none',
    accentColor: '#F8FAFC',
  },
  'vox-documentary': {
    id: 'vox-documentary',
    name: 'Documentary / Vox News',
    badge: 'News / Maps / Data',
    tagline: 'Editorial grid, torn-paper headlines, marker highlights, charts & route maps',
    colorGrade: 'minimal',
    zoomMax: 1.07,
    zoomIntervalSec: 3.2,
    transitionType: 'ink',
    accentColor: '#F97316',
  },
};

export const PRESETS = THEMES;

export const CITY_COORDS = {
  Delhi: { x: 69.5, y: 39.5 },
  Bengaluru: { x: 69.8, y: 48.0 },
  Mumbai: { x: 67.8, y: 45.2 },
  Hyderabad: { x: 70.0, y: 46.2 },
  India: { x: 69.4, y: 44.0 },
  Dubai: { x: 63.2, y: 42.0 },
  London: { x: 48.5, y: 27.5 },
  'New York': { x: 28.5, y: 34.5 },
  USA: { x: 23.5, y: 36.0 },
  Tokyo: { x: 86.5, y: 36.5 },
  Singapore: { x: 77.2, y: 53.5 },
};

const POWER_WORD_RE =
  /(\d+%?|[₹$]\d+|mutual|index|fund|nifty|expense|ratio|risk|stock|manager|mistake|galti|love|pyaar|lonely|success|safalta|failure|elon|musk|tesla|spacex|india|delhi|bengaluru|mumbai|ai|automation|secret|viral|growth|business|paisa|mehnat|samajh|system|fast|free|gaming|video|editing|motion|graphic|follow|subscribe|antar)/i;

const KEYWORD_TO_VISUAL_QUERY = [
  [/\b(mutual\s+fund|index\s+fund|nifty|sensex|expense\s+ratio|cagr|sip)\b/i, 'stock market financial chart'],
  [/\b(elon|musk|tesla)\b/i, 'Tesla electric car futuristic'],
  [/\b(spacex|rocket|mars)\b/i, 'SpaceX rocket launch'],
  [/\b(bengaluru|bangalore)\b/i, 'Bengaluru city skyline tech'],
  [/\b(delhi|india\s+gate|new\s+delhi)\b/i, 'New Delhi India Gate'],
  [/\b(mumbai|marine\s+drive)\b/i, 'Mumbai skyline Marine Drive'],
  [/\b(dubai|burj\s+khalifa)\b/i, 'Dubai Burj Khalifa skyline'],
  [/\b(london|big\s+ben)\b/i, 'London skyline Big Ben'],
  [/\b(video\s+edit|editing|podcast|microphone|studio)\b/i, 'podcast microphone studio'],
  [/\b(artificial\s+intelligence|automation|coding|software)\b/i, 'artificial intelligence technology'],
  [/\b(esports|valorant|bgmi|gaming\s+setup)\b/i, 'esports gaming setup neon'],
  [/\b(election|newspaper|parliament|newsroom)\b/i, 'newspaper press journalism'],
];

const STOP_WORDS = new Set([
  'aaj', 'hum', 'main', 'tum', 'aap', 'ye', 'yeh', 'woh', 'wo', 'hai', 'hain', 'tha',
  'the', 'thi', 'ho', 'ki', 'ka', 'ke', 'ko', 'se', 'me', 'mein', 'par', 'pe', 'aur',
  'ya', 'to', 'toh', 'bhi', 'hi', 'tak', 'kaise', 'kya', 'kyun', 'kyunki', 'kar',
  'karte', 'karna', 'karein', 'karo', 'is', 'us', 'ek', 'for', 'and', 'with', 'this',
  'that', 'from', 'into', 'how', 'are', 'you', 'your', 'our', 'will', 'can', 'not',
  'ismein', 'inmein', 'darasal', 'isiliye', 'jabki', 'usi', 'kisi', 'jaise', 'apni',
]);

export function alignTextToWhisperTimeline(newText, whisperWords = [], durationSec = 7) {
  const cleanText = toHinglishText((newText || '').trim());
  const tokens = cleanText.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];
  if (!Array.isArray(whisperWords) || whisperWords.length === 0) {
    return generateFallbackWords(cleanText, durationSec);
  }

  const maxMs = Math.max(500, Math.round(durationSec * 1000) - 80);
  const M = whisperWords.length;
  const N = tokens.length;

  if (N === 1) {
    const startMs = Math.max(0, Number(whisperWords[0].startMs || 0));
    const endMs = Math.min(maxMs, Math.max(startMs + 140, Number(whisperWords[M - 1].endMs || startMs + 300)));
    return [{ text: tokens[0], startMs, endMs }];
  }

  let prevEnd = 0;
  return tokens.map((word, idx) => {
    const startRatio = (idx / N) * (M - 1);
    const endRatio = ((idx + 1) / N) * (M - 1);
    const lo = Math.min(M - 1, Math.floor(startRatio));
    const hi = Math.min(M - 1, Math.floor(endRatio));
    const loFrac = startRatio - lo;
    const hiFrac = endRatio - hi;

    const wLo = whisperWords[lo];
    const wHi = whisperWords[hi];
    const rawStart = Number(wLo.startMs || 0) + loFrac * Math.max(80, Number(wLo.endMs || 0) - Number(wLo.startMs || 0));
    const rawEnd =
      idx === N - 1
        ? Number(whisperWords[M - 1].endMs || rawStart + 220)
        : Number(wHi.startMs || 0) + hiFrac * Math.max(80, Number(wHi.endMs || 0) - Number(wHi.startMs || 0));

    const startMs = Math.min(maxMs - 100, Math.max(prevEnd, Math.round(rawStart)));
    const endMs = Math.min(maxMs, Math.max(startMs + 100, Math.round(rawEnd)));
    prevEnd = endMs;
    return { text: word, startMs, endMs };
  });
}

export function detectVideoGenre(hinglishText = '', durationSec = 0) {
  const lower = String(hinglishText || '').toLowerCase();

  let explainerScore = 0;
  let storyScore = 0;
  let gamingScore = 0;

  if (/\b(mutual\s+fund|index\s+fund|nifty|sensex|expense\s+ratio|sip|cagr|roi)\b/i.test(lower)) explainerScore += 4;
  if (/\b(vs|versus|difference|compare|comparison|antar)\b/i.test(lower)) explainerScore += 2;
  if (/\b[a-z]+\s+fund\s+ya\s+[a-z]+\s+fund\b/i.test(lower)) explainerScore += 3;
  if (/\b(step\s*1|step\s*2|3\s*tips|5\s*rules|checklist|formula|tutorial|guide)\b/i.test(lower)) explainerScore += 2;
  if (/\b(darasal|outperform|benchmark|fund\s+manager|follow\s+(?:&|and)?\s*subscribe)\b/i.test(lower)) explainerScore += 2;

  const storyCues = [
    /\b(ek\s+ladka|ek\s+ladki|kahani|story|main\s+hi\s+hoon|koi\s+aur\s+nahi)\b/i,
    /\b(sapne|zindagi|waqt|haar|toot|khoya|intezaar|dukh|emotion|feel)\b/i,
    /\b(revenge\s+trading|stop\s+loss|sab\s+kuch|ghar|dost|kismat)\b/i,
  ];
  for (const re of storyCues) {
    if (re.test(lower)) storyScore += 3;
  }
  const pastTenseMatches = lower.match(/\b(tha|thi|aaya|gaya|hua|socha|samjha|lagta)\b/gi) || [];
  if (pastTenseMatches.length >= 3) storyScore += 2;
  if (durationSec > 45 && explainerScore < 3) storyScore += 2;

  if (/\b(bgmi|free\s*fire|valorant|clutch|headshot|rank\s*push|esports|gaming)\b/i.test(lower)) {
    gamingScore += 5;
  }

  if (gamingScore >= 5 && gamingScore > explainerScore) {
    return {
      genre: 'gaming',
      label: 'Gaming Commentary',
      recommendedTheme: 'gaming-feel',
      recommendedIntensity: 'balanced',
      reason: 'Gaming terminology detected — punchy cyber HUD & kinetic pacing',
    };
  }
  if (storyScore > explainerScore) {
    return {
      genre: 'storytelling',
      label: 'Storytelling / Emotional',
      recommendedTheme: 'simple-captions',
      recommendedIntensity: 'minimal',
      reason: 'Narrative story flow detected — face-first polish without unrelated finance charts',
    };
  }
  if (explainerScore >= 3 || (durationSec <= 40 && explainerScore >= 2)) {
    return {
      genre: 'explainer',
      label: 'Explainer / Educational',
      recommendedTheme: 'fully-motion-graphic',
      recommendedIntensity: 'full',
      reason: 'Educational / structured explainer detected — full visual charts & comparison cards',
    };
  }
  return {
    genre: 'talking-head',
    label: 'Creator Talking-Head',
    recommendedTheme: 'podcast-feel',
    recommendedIntensity: 'balanced',
    reason: 'Conversational talking-head — balanced kinetic text & face-safe overlays',
  };
}

export function generateFallbackWords(rawText, durationSec = 7) {
  const defaultScript =
    'Aaj hum dekhenge ki Delhi se Bengaluru tak ek raw video ko 90% faster motion graphics ke saath kaise edit karein';
  const text = toHinglishText((rawText || '').trim()) || defaultScript;
  const tokens = text.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];

  const usableMs = Math.max(1800, Math.round((durationSec - 0.5) * 1000));
  const startOffsetMs = 250;
  const perWordMs = Math.max(170, Math.floor(usableMs / tokens.length));

  return tokens.map((word, idx) => {
    const startMs = startOffsetMs + idx * perWordMs;
    const endMs = Math.min(Math.round(durationSec * 1000) - 100, startMs + perWordMs - 15);
    return {
      text: word,
      startMs,
      endMs: Math.max(startMs + 90, endMs),
    };
  });
}

function groupWordsIntoCaptions(words, aspectRatio) {
  const maxWordsPerPhrase = aspectRatio === '9:16' ? 4 : 6;
  const phrases = [];
  for (let i = 0; i < words.length; i += maxWordsPerPhrase) {
    const chunk = words.slice(i, i + maxWordsPerPhrase);
    if (!chunk.length) continue;
    phrases.push({
      id: `cap-${phrases.length + 1}`,
      startMs: chunk[0].startMs,
      endMs: chunk[chunk.length - 1].endMs + 120,
      words: chunk.map((w) => ({
        text: w.text,
        startMs: w.startMs,
        endMs: w.endMs,
        highlight: POWER_WORD_RE.test(w.text),
      })),
    });
  }
  return phrases;
}

function detectCitiesFromText(text) {
  const found = [];
  for (const city of Object.keys(CITY_COORDS)) {
    if (new RegExp(`\\b${city}\\b`, 'i').test(text)) {
      found.push(city);
    }
  }
  if (found.length >= 2) return [found[0], found[1]];
  if (found.length === 1) return [found[0] === 'Delhi' ? 'Mumbai' : 'Delhi', found[0]];
  return ['Delhi', 'Bengaluru'];
}

function detectStatFromText(text) {
  const match = text.match(/(\d+(?:\.\d+)?%|[₹$]\s?\d+[\d,.]*[kKmMbB]?)/);
  if (match) {
    return {
      detected: true,
      value: match[1],
      label: 'KEY IMPACT METRIC',
    };
  }
  return {
    detected: false,
    value: '90%',
    label: 'RETENTION BOOST',
  };
}

function deriveUniqueSearchQuery(chunkText, _idx, usedQueries) {
  let candidate = '';
  for (const [regex, query] of KEYWORD_TO_VISUAL_QUERY) {
    if (regex.test(chunkText) && !usedQueries.has(query)) {
      candidate = query;
      break;
    }
  }
  if (!candidate) return '';
  usedQueries.add(candidate);
  return candidate;
}

function parseVsLabels(spokenText) {
  const vsMatch = spokenText.match(/([A-Za-z0-9\s]{2,20})\s+(?:ya|vs\.?|versus|or)\s+([A-Za-z0-9\s]{2,20})/i);
  if (vsMatch) {
    return {
      leftLabel: vsMatch[1].trim().toUpperCase().slice(0, 18),
      leftSub: 'OPTION A',
      rightLabel: vsMatch[2].trim().toUpperCase().slice(0, 18),
      rightSub: 'OPTION B',
      bottomPill: 'EK HI CHEEZ YA BADA ANTAR?',
    };
  }
  return {
    leftLabel: 'TRADITIONAL',
    leftSub: 'ACTIVE',
    rightLabel: 'SMART WAY',
    rightSub: 'PASSIVE',
    bottomPill: 'KAUNSA BEHTAR HAI?',
  };
}

function buildCardDataForScene(visualType, spokenText, headline, brandName, brandTagline) {
  const isFinance = /\b(mutual|index|nifty|stock|invest|expense|ratio|risk|fund)\b/i.test(spokenText);

  switch (visualType) {
    case 'vs-battle':
      return parseVsLabels(spokenText);
    case 'nested-umbrella':
      return isFinance
        ? {
            parentLabel: 'MUTUAL FUNDS',
            childLabel: 'INDEX FUND',
            footerBadge: '✓ EK HI FAMILY KA HISSAA',
          }
        : {
            parentLabel: 'CORE CONCEPT',
            childLabel: headline.slice(0, 22),
            footerBadge: '✓ DIRECT CONNECTION',
          };
    case 'no-stamp':
      return isFinance
        ? {
            header: 'FUND MANAGER STOCK PICKING',
            rows: ['RELIANCE IND.', 'INFOSYS LTD.', 'HDFC BANK'],
            stampText: '✕ NO MANUAL PICKING',
            subPill: '100% RULE-BASED INDEX',
          }
        : {
            header: 'OLD MYTH CHECK',
            rows: ['MANUAL GUESSWORK', 'RANDOM DECISIONS', 'NO SYSTEM'],
            stampText: '✕ NOT ALLOWED',
            subPill: '100% RULE-BASED',
          };
    case 'line-chart':
      return /\bnifty\b/i.test(spokenText)
        ? {
            title: 'NIFTY 50 INDEX',
            subtitle: '● TRACKING LIVE BENCHMARK',
            valueText: '24,850',
            deltaText: '+1.42% TODAY ▲',
            tags: ['RELIANCE', 'TCS', 'HDFC BANK', 'INFOSYS', 'TOP 50'],
          }
        : {
            title: headline.slice(0, 22),
            subtitle: '● LIVE PERFORMANCE TRACK',
            valueText: '+90%',
            deltaText: 'CONSISTENT GROWTH ▲',
            tags: ['STEP 1', 'STEP 2', 'STEP 3', 'TOP TIER'],
          };
    case 'dual-curve':
      return {
        title: isFinance ? 'PRO FUND MANAGER' : headline.slice(0, 24),
        badge: 'BEAT THE MARKET ▲',
        primaryLabel: isFinance ? 'ACTIVE MUTUAL FUND' : 'PRO STRATEGY',
        secondaryLabel: isFinance ? 'INDEX BENCHMARK' : 'AVERAGE BASELINE',
      };
    case 'checklist-gauge':
      return isFinance
        ? {
            items: [
              { tag: '01 • STRATEGY', title: 'Fund Ka Tareeka', detail: 'Active vs Passive' },
              { tag: '02 • FEES', title: 'Expense Ratio', detail: 'Index 0.15% vs Active 1.2%' },
              { tag: '03 • VOLATILITY', title: 'Riskometer Check', detail: 'Low → High' },
            ],
            showGauge: true,
          }
        : {
            items: [
              { tag: '01 • CLARITY', title: 'Core Strategy', detail: 'Step-by-Step' },
              { tag: '02 • COST', title: 'Efficiency Ratio', detail: 'Save Time & Money' },
              { tag: '03 • CHECK', title: 'Risk & Quality', detail: 'Verified' },
            ],
            showGauge: true,
          };
    case 'outro-cta':
      return {
        brandName: brandName || 'ADP WEALTH',
        tagline: brandTagline || 'SMART CREATOR TIPS',
        buttonText: 'FOLLOW & SUBSCRIBE',
      };
    default:
      return {};
  }
}

const STORY_PEAK_RE =
  /\b(sapne|dream|profit|loss|revenge\s+trading|stop\s+loss|main\s+hi\s+hoon|koi\s+aur\s+nahi|sab\s+kuch|toot|haar|waqt|intezaar|zindagi|secret|truth|sach)\b/i;

function classifySceneVisual({
  themeId,
  sceneIdx,
  totalScenes,
  spokenText,
  fullText,
  genre = 'talking-head',
  effectiveIntensity = 'balanced',
  hasSearchQuery = false,
  lastOverlayIdx = -99,
}) {
  if (themeId === 'simple-captions') {
    return { visualType: 'speaker-focus', layout: 'full-video', motionBadge: '' };
  }

  const lower = spokenText.toLowerCase();
  const isFinalBeat = sceneIdx === totalScenes - 1;
  const hasExplicitCta = /\b(follow|subscribe|like\s+kar|channel\s+ko|comment)\b/i.test(lower);
  const canDoOutro = isFinalBeat && (hasExplicitCta || (genre === 'explainer' && effectiveIntensity === 'full'));

  // Minimal / Storytelling-first intensity: speaker full-screen by default, brief impact highlights only
  if (effectiveIntensity === 'minimal') {
    if (canDoOutro && hasExplicitCta) {
      return { visualType: 'outro-cta', layout: 'full-video', motionBadge: 'CTA' };
    }
    const spacedOut = sceneIdx - lastOverlayIdx >= 3;
    if (sceneIdx > 0 && spacedOut && STORY_PEAK_RE.test(lower)) {
      return { visualType: 'kinetic-burst', layout: 'floating-card', motionBadge: 'STORY BEAT' };
    }
    return { visualType: 'speaker-focus', layout: 'full-video', motionBadge: '' };
  }

  const hasVs = /\b(vs|versus)\b/i.test(lower) || /\b[a-z]+\s+fund\s+ya\s+[a-z]+\b/i.test(lower);

  // Scene 1: Opening hook (explainers use rich VS/kinetic; others stay clean with speaker-focus + top Hook overlay)
  if (sceneIdx === 0) {
    if (hasVs) {
      return { visualType: 'vs-battle', layout: 'full-video', motionBadge: 'VS HOOK' };
    }
    if (effectiveIntensity === 'full' && themeId === 'text-animation') {
      return { visualType: 'kinetic-burst', layout: 'full-video', motionBadge: 'HOOK' };
    }
    if (effectiveIntensity === 'full' && genre === 'explainer') {
      return { visualType: 'hook', layout: 'full-video', motionBadge: 'HOOK' };
    }
    return { visualType: 'speaker-focus', layout: 'full-video', motionBadge: '' };
  }

  // Final beat CTA (only on explicit CTA or explainer, capped to last ~3.6s downstream)
  if (canDoOutro) {
    return { visualType: 'outro-cta', layout: 'full-video', motionBadge: 'CTA' };
  }

  // Strict semantic topic triggers (zero false positives on conversational/story words)
  if (/\b(umbrella|sub-category|ek\s+hi\s+family|bhi\s+(?:ek\s+)?mutual|tareeke\s+ka)\b/i.test(lower)) {
    return {
      visualType: 'nested-umbrella',
      layout: themeId === 'podcast-feel' ? 'floating-card' : 'pip-stage',
      motionBadge: 'CORE FACT',
    };
  }
  if (
    /\b(apni\s+marzi|stock\s+pick|manual\s+pick|galat\s+tareeka|avoid\s+kar|myth)\b/i.test(lower) ||
    (genre === 'explainer' && /\b(nahi\s+chunta|nahi\s+hota|manual)\b/i.test(lower))
  ) {
    return {
      visualType: 'no-stamp',
      layout: 'pip-stage',
      motionBadge: 'KEY RULE',
    };
  }
  if (/\b(nifty|sensex|benchmark|track\s+karta|cagr|growth\s+chart)\b/i.test(lower)) {
    return {
      visualType: 'line-chart',
      layout: 'pip-stage',
      motionBadge: 'LIVE DATA',
    };
  }
  if (/\b(fund\s+manager|active.*passive|outperform|beat\s+the\s+market|comparison|behtar\s+return)\b/i.test(lower)) {
    return {
      visualType: 'dual-curve',
      layout: 'pip-stage',
      motionBadge: 'COMPARISON',
    };
  }
  if (/\b(expense\s+ratio|risk\s+level|step\s*1|step\s*2|checklist|3\s+points|pehle\s+check)\b/i.test(lower)) {
    return {
      visualType: 'checklist-gauge',
      layout: 'pip-stage',
      motionBadge: 'CHECKLIST',
    };
  }
  if (/\b(delhi|bengaluru|mumbai|india\s+to|dubai|london)\b/i.test(lower) && /\b(se|to|flight|travel|trip)\b/i.test(lower)) {
    return {
      visualType: 'animated-map',
      layout: 'pip-stage',
      motionBadge: 'ROUTE MAP',
    };
  }

  // Balanced intensity: alternate speaker-focus breathing room with brief kinetic/broll beats
  if (effectiveIntensity === 'balanced') {
    const spacedOut = sceneIdx - lastOverlayIdx >= 2;
    if (!spacedOut) {
      return { visualType: 'speaker-focus', layout: 'full-video', motionBadge: '' };
    }
    if (hasSearchQuery && themeId !== 'text-animation' && sceneIdx % 2 === 1) {
      return {
        visualType: 'broll-card',
        layout: themeId === 'cinematic-feel' ? 'full-broll' : 'pip-stage',
        motionBadge: 'VISUAL',
      };
    }
    if (STORY_PEAK_RE.test(lower) || sceneIdx % 3 === 1) {
      return {
        visualType: themeId === 'vox-documentary' ? 'newspaper-card' : 'kinetic-burst',
        layout: 'floating-card',
        motionBadge: `BEAT ${sceneIdx + 1}`,
      };
    }
    return { visualType: 'speaker-focus', layout: 'full-video', motionBadge: '' };
  }

  // Full Motion Graphic intensity: keep visual energy high WITHOUT bogus broll or finance cards
  switch (themeId) {
    case 'fully-motion-graphic': {
      const cycle = hasSearchQuery
        ? ['kinetic-burst', 'broll-card', 'motion-ui']
        : ['kinetic-burst', 'motion-ui', 'speaker-focus'];
      const vt = cycle[sceneIdx % cycle.length];
      return {
        visualType: vt,
        layout: vt === 'speaker-focus' ? 'full-video' : 'pip-stage',
        motionBadge: vt === 'speaker-focus' ? '' : `0${sceneIdx + 1}`,
      };
    }
    case 'text-animation':
      return {
        visualType: sceneIdx % 3 === 2 && hasSearchQuery ? 'broll-card' : 'kinetic-burst',
        layout: 'pip-stage',
        motionBadge: `BEAT 0${sceneIdx + 1}`,
      };
    case 'vox-documentary': {
      const voxCycle = hasSearchQuery
        ? ['newspaper-card', 'broll-card', 'kinetic-burst']
        : ['newspaper-card', 'kinetic-burst', 'speaker-focus'];
      const vt = voxCycle[sceneIdx % voxCycle.length];
      return {
        visualType: vt,
        layout: vt === 'speaker-focus' ? 'full-video' : 'pip-stage',
        motionBadge: vt === 'speaker-focus' ? '' : 'BRIEF',
      };
    }
    case 'gaming-feel':
      return {
        visualType: sceneIdx % 2 === 1 && hasSearchQuery ? 'broll-card' : 'kinetic-burst',
        layout: 'pip-stage',
        motionBadge: `LVL ${sceneIdx + 1}`,
      };
    case 'cinematic-feel':
      return {
        visualType: hasSearchQuery && sceneIdx % 2 === 1 ? 'broll-card' : 'speaker-focus',
        layout: hasSearchQuery && sceneIdx % 2 === 1 ? 'full-broll' : 'full-video',
        motionBadge: hasSearchQuery && sceneIdx % 2 === 1 ? `ACT ${sceneIdx + 1}` : '',
      };
    case 'podcast-feel':
    default:
      return {
        visualType: hasSearchQuery && sceneIdx % 2 === 1 ? 'broll-card' : 'motion-ui',
        layout: 'pip-stage',
        motionBadge: /\b(mutual|index|nifty)\b/i.test(fullText) ? 'FINANCE' : 'NOTE',
      };
  }
}

function makeSpeakerFocusScene(startFrame, endFrame, words, fps, id) {
  const startMs = (startFrame / fps) * 1000;
  const endMs = (endFrame / fps) * 1000;
  const chunkWords = words.filter((w) => w.startMs >= startMs - 150 && w.startMs < endMs);
  const spokenText = chunkWords.map((w) => w.text).join(' ').trim();
  const keywords = chunkWords
    .filter((w) => !STOP_WORDS.has(w.text.toLowerCase()))
    .slice(0, 3)
    .map((w) => w.text);
  const headline = (keywords.join(' ') || 'SPEAKER FOCUS').toUpperCase();
  return {
    id,
    startFrame,
    endFrame,
    spokenText,
    headline,
    highlightWord: (keywords[0] || 'FOCUS').toUpperCase(),
    visualType: 'speaker-focus',
    layout: 'full-video',
    motionBadge: '',
    searchQuery: '',
    assetUrl: '',
    assetSource: 'none',
    cardData: {},
    userLockedVisual: false,
  };
}

function enforceOverlayDurationCaps(rawScenes, words, durationInFrames, fps, effectiveIntensity) {
  const maxOverlayFrames =
    effectiveIntensity === 'minimal' ? 95 : effectiveIntensity === 'balanced' ? 115 : 135; // <= 4.5s max
  const minOverlayFrames = 75; // 2.5s
  const outroFrames = 110; // ~3.67s max closing window

  const expanded = [];
  for (const sc of rawScenes) {
    const len = sc.endFrame - sc.startFrame;
    if (sc.visualType === 'speaker-focus' || sc.userLockedVisual) {
      expanded.push(sc);
      continue;
    }

    if (sc.visualType === 'outro-cta') {
      const outroStart = Math.max(sc.startFrame, durationInFrames - outroFrames);
      if (outroStart - sc.startFrame >= 24) {
        expanded.push(makeSpeakerFocusScene(sc.startFrame, outroStart, words, fps, `${sc.id}-pre`));
      }
      expanded.push({
        ...sc,
        startFrame: outroStart,
        endFrame: durationInFrames,
        layout: 'full-video',
      });
      continue;
    }

    if (len > maxOverlayFrames) {
      const cap = Math.max(minOverlayFrames, Math.min(maxOverlayFrames, len));
      const splitAt = sc.startFrame + cap;
      expanded.push({
        ...sc,
        endFrame: splitAt,
      });
      if (sc.endFrame - splitAt >= 18) {
        expanded.push(makeSpeakerFocusScene(splitAt, sc.endFrame, words, fps, `${sc.id}-spk`));
      }
    } else {
      expanded.push(sc);
    }
  }

  // Coalesce adjacent unlocked speaker-focus blocks for a tidy timeline
  const merged = [];
  for (const sc of expanded) {
    const prev = merged[merged.length - 1];
    if (
      prev &&
      prev.visualType === 'speaker-focus' &&
      sc.visualType === 'speaker-focus' &&
      !prev.userLockedVisual &&
      !sc.userLockedVisual
    ) {
      prev.endFrame = sc.endFrame;
      prev.spokenText = [prev.spokenText, sc.spokenText].filter(Boolean).join(' ').trim();
    } else {
      merged.push({ ...sc });
    }
  }

  return merged.map((sc, i) => ({ ...sc, id: `scene-${i + 1}` }));
}

export function buildTimelineScenes({
  words,
  durationSec,
  fps = 30,
  theme = 'fully-motion-graphic',
  brandName = 'ADP WEALTH',
  brandTagline = 'FINANCE SIMPLIFIED',
  existingScenes = null,
  aiScenes = null,
  motionIntensity = 'auto',
  genreInfo = null,
}) {
  const durationInFrames = Math.max(60, Math.floor(Math.max(2, durationSec - 0.15) * fps));
  const fullText = words.map((w) => w.text).join(' ');
  const resolvedGenre = genreInfo || detectVideoGenre(fullText, durationSec);
  const effectiveIntensity =
    motionIntensity && motionIntensity !== 'auto'
      ? motionIntensity
      : resolvedGenre.recommendedIntensity;
  const usedQueries = new Set();

  // Preserve any assetUrl already fetched for the same searchQuery across restyles
  const existingAssetMap = new Map();
  if (Array.isArray(existingScenes)) {
    for (const sc of existingScenes) {
      if (sc.searchQuery && sc.assetUrl) {
        existingAssetMap.set(sc.searchQuery, { assetUrl: sc.assetUrl, assetSource: sc.assetSource });
      }
    }
  }

  // If AI Director returned structured scenes, still enforce overlay duration caps
  if (Array.isArray(aiScenes) && aiScenes.length >= 2) {
    const mapped = aiScenes.map((ai, i) => {
      const startFrame = Math.max(0, Math.round(Number(ai.startSec || 0) * fps));
      const endFrame =
        i === aiScenes.length - 1
          ? durationInFrames
          : Math.min(durationInFrames, Math.round(Number(ai.endSec || (i + 1) * 3) * fps));
      const startMs = (startFrame / fps) * 1000;
      const endMs = (endFrame / fps) * 1000;
      const sceneWords = words.filter((w) => w.startMs >= startMs - 150 && w.startMs < endMs);
      const spokenText = sceneWords.map((w) => w.text).join(' ').trim();
      const vt = theme === 'simple-captions' ? 'speaker-focus' : ai.visualType || 'speaker-focus';
      const layout =
        vt === 'speaker-focus' || vt === 'vs-battle' || vt === 'outro-cta'
          ? 'full-video'
          : theme === 'cinematic-feel' && vt === 'broll-card'
          ? 'full-broll'
          : 'pip-stage';
      const query = vt === 'speaker-focus' || vt === 'outro-cta' ? '' : deriveUniqueSearchQuery(ai.searchQuery || spokenText, i, usedQueries);
      return {
        id: `scene-${i + 1}`,
        startFrame,
        endFrame: Math.max(startFrame + 30, endFrame),
        spokenText,
        headline: String(ai.headline || `KEY POINT ${i + 1}`).toUpperCase(),
        highlightWord: String(ai.highlightWord || 'FOCUS').toUpperCase(),
        visualType: vt,
        layout,
        motionBadge: vt === 'speaker-focus' ? '' : `0${i + 1}`,
        searchQuery: query,
        assetUrl: existingAssetMap.get(query)?.assetUrl || '',
        assetSource: existingAssetMap.get(query)?.assetSource || (query ? 'pending' : 'none'),
        cardData: ai.cardData || buildCardDataForScene(vt, spokenText, ai.headline || '', brandName, brandTagline),
        userLockedVisual: false,
      };
    });
    return enforceOverlayDurationCaps(mapped, words, durationInFrames, fps, effectiveIntensity);
  }

  // Generate ~4s word-aligned beats so long videos never produce 15-25s static PiPs
  const targetBeatCount = Math.max(2, Math.min(26, Math.round(durationSec / 4.0)));
  const framesPerBeat = Math.floor(durationInFrames / targetBeatCount);
  const rawScenes = [];
  let lastOverlayIdx = -99;

  for (let i = 0; i < targetBeatCount; i++) {
    const startFrame = i * framesPerBeat;
    const endFrame = i === targetBeatCount - 1 ? durationInFrames : (i + 1) * framesPerBeat;
    const startMs = (startFrame / fps) * 1000;
    const endMs = (endFrame / fps) * 1000;

    // Respect any userLockedVisual scene from existingScenes overlapping this start
    const lockedMatch = Array.isArray(existingScenes)
      ? existingScenes.find(
          (s) => s.userLockedVisual && Math.abs(s.startFrame - startFrame) < framesPerBeat * 0.6
        )
      : null;

    const sceneWords = words.filter((w) => w.startMs >= startMs - 150 && w.startMs < endMs);
    const spokenText = sceneWords.map((w) => w.text).join(' ').trim();
    const keywords = sceneWords
      .filter((w) => !STOP_WORDS.has(w.text.toLowerCase()))
      .slice(0, 4)
      .map((w) => w.text);
    const headline = (
      keywords.length
        ? keywords.join(' ')
        : sceneWords.slice(0, 3).map((w) => w.text).join(' ') || 'KEY HIGHLIGHT'
    ).toUpperCase();

    const highlightWord =
      sceneWords.find((w) => POWER_WORD_RE.test(w.text))?.text ||
      keywords[0] ||
      sceneWords[0]?.text ||
      'FOCUS';

    const candidateQuery = deriveUniqueSearchQuery(spokenText, i, usedQueries);
    const picked = lockedMatch
      ? {
          visualType: lockedMatch.visualType,
          layout: lockedMatch.layout,
          motionBadge: lockedMatch.motionBadge,
        }
      : classifySceneVisual({
          themeId: theme,
          sceneIdx: i,
          totalScenes: targetBeatCount,
          spokenText,
          fullText,
          genre: resolvedGenre.genre,
          effectiveIntensity,
          hasSearchQuery: Boolean(candidateQuery),
          lastOverlayIdx,
        });

    if (picked.visualType !== 'speaker-focus') {
      lastOverlayIdx = i;
    }

    const needsImage = picked.visualType === 'broll-card' || picked.visualType === 'newspaper-card';
    const finalQuery = lockedMatch?.searchQuery || (needsImage ? candidateQuery : '');
    const cachedAsset = existingAssetMap.get(finalQuery);

    rawScenes.push({
      id: `scene-${i + 1}`,
      startFrame,
      endFrame,
      spokenText,
      headline: lockedMatch?.headline || headline,
      highlightWord: String(highlightWord).toUpperCase(),
      visualType: picked.visualType,
      layout: picked.layout,
      motionBadge: picked.motionBadge,
      searchQuery: finalQuery,
      assetUrl: lockedMatch?.assetUrl || cachedAsset?.assetUrl || '',
      assetSource: lockedMatch?.assetSource || cachedAsset?.assetSource || (finalQuery ? 'pending' : 'none'),
      cardData:
        lockedMatch?.cardData ||
        buildCardDataForScene(picked.visualType, spokenText, headline, brandName, brandTagline),
      userLockedVisual: Boolean(lockedMatch?.userLockedVisual),
    });
  }

  return enforceOverlayDurationCaps(rawScenes, words, durationInFrames, fps, effectiveIntensity);
}

export function buildEditPlan({
  meta,
  words,
  rawText,
  preset = 'fully-motion-graphic',
  aspectRatio = '9:16',
  videoUrl,
  baseUrl = '',
  scenes = null,
  aiScenes = null,
  options = {},
}) {
  const themeCfg = THEMES[preset] || THEMES['fully-motion-graphic'];
  const fps = 30;
  const durationSec = Math.max(2, Number(meta?.durationSec || 7));
  const durationInFrames = Math.max(60, Math.floor(Math.max(2, durationSec - 0.15) * fps));

  const brandName = (options.brandName || 'ADP WEALTH').trim();
  const brandTagline = (options.brandTagline || 'FINANCE SIMPLIFIED').trim();
  const motionIntensity = options.motionIntensity || 'auto';

  const normalizedWords = normalizeHinglishWords(
    Array.isArray(words) && words.length > 0 ? words : generateFallbackWords(rawText, durationSec)
  );
  const hinglishText = normalizedWords.map((w) => w.text).join(' ');
  const captions = groupWordsIntoCaptions(normalizedWords, aspectRatio);
  const genreInfo = detectVideoGenre(hinglishText, durationSec);
  const effectiveIntensity =
    motionIntensity !== 'auto' ? motionIntensity : genreInfo.recommendedIntensity;

  const builtScenes = buildTimelineScenes({
    words: normalizedWords,
    durationSec,
    fps,
    theme: themeCfg.id,
    brandName,
    brandTagline,
    existingScenes: scenes,
    aiScenes,
    motionIntensity,
    genreInfo,
  });

  const openingSnippet = normalizedWords
    .slice(0, 6)
    .map((w) => w.text)
    .join(' ');
  const hookTitle =
    options.hookTitle?.trim() ||
    (openingSnippet.length > 4 ? openingSnippet.toUpperCase() : 'KEY INSIGHT');
  const hookSubtitle = options.hookSubtitle?.trim() || themeCfg.name.toUpperCase();

  const firstScene = builtScenes[0];
  const hookAlreadyHandledByScene =
    firstScene?.visualType === 'vs-battle' || firstScene?.visualType === 'kinetic-burst';

  // Zoom beats
  const zoomBeats = [];
  const stepSec = themeCfg.zoomIntervalSec;
  for (let t = 0; t < durationSec; t += stepSec) {
    const startFrame = Math.round(t * fps);
    const endFrame = Math.min(durationInFrames, Math.round((t + stepSec * 0.65) * fps));
    if (endFrame > startFrame + 6) {
      zoomBeats.push({
        startFrame,
        endFrame,
        fromScale: 1.0,
        toScale: themeCfg.zoomMax,
      });
    }
  }

  // Transitions synced only to graphic overlay transitions (avoid jitter on speaker-focus)
  const transitions = [];
  if (themeCfg.id !== 'simple-captions') {
    for (let i = 1; i < builtScenes.length; i++) {
      if (builtScenes[i].visualType === 'speaker-focus' && builtScenes[i - 1].visualType === 'speaker-focus') {
        continue;
      }
      if (effectiveIntensity === 'minimal' && builtScenes[i].visualType === 'speaker-focus') {
        continue;
      }
      const trType =
        themeCfg.id === 'gaming-feel'
          ? 'glitch'
          : themeCfg.id === 'cinematic-feel' || builtScenes[i].visualType === 'outro-cta'
          ? 'light-leak'
          : themeCfg.id === 'vox-documentary'
          ? 'ink'
          : i === 1
          ? 'slide'
          : 'zoom-blur';
      transitions.push({
        frame: builtScenes[i].startFrame,
        type: trType,
        durationFrames: 12,
      });
    }
  }

  const statInfo = detectStatFromText(hinglishText);
  const [fromCity, toCity] = detectCitiesFromText(hinglishText);

  const statScene = builtScenes.find((s) => s.visualType === 'stat-chart');
  const mapScene = builtScenes.find((s) => s.visualType === 'animated-map');

  const showStatByDefault =
    options.statEnabled !== undefined ? Boolean(options.statEnabled) : Boolean(statScene);

  const showMapByDefault =
    options.mapEnabled !== undefined ? Boolean(options.mapEnabled) : Boolean(mapScene);

  // Context-aware SFX cues
  const sfx = [];
  if (themeCfg.id === 'simple-captions') {
    sfx.push({ frame: 2, file: 'pop.wav', volume: 0.3 });
  } else {
    sfx.push({
      frame: 2,
      file: themeCfg.id === 'gaming-feel' ? 'glitch.wav' : 'impact.wav',
      volume: 0.55,
    });
    for (const tr of transitions) {
      const cueFile =
        tr.type === 'glitch'
          ? 'glitch.wav'
          : tr.type === 'light-leak' || tr.type === 'bokeh'
          ? 'shimmer.wav'
          : tr.type === 'ink'
          ? 'typewriter.wav'
          : 'whoosh.wav';
      sfx.push({ frame: Math.max(0, tr.frame - 2), file: cueFile, volume: 0.48 });
    }
    for (const sc of builtScenes) {
      if (sc.visualType === 'no-stamp') {
        sfx.push({ frame: sc.startFrame + 18, file: 'impact.wav', volume: 0.48 });
      } else if (sc.visualType === 'checklist-gauge') {
        sfx.push({ frame: sc.startFrame + 4, file: 'pop.wav', volume: 0.42 });
        sfx.push({ frame: sc.startFrame + 32, file: 'pop.wav', volume: 0.42 });
      } else if (sc.visualType === 'line-chart' || sc.visualType === 'dual-curve') {
        sfx.push({ frame: sc.startFrame + 4, file: 'riser.wav', volume: 0.36 });
      }
    }
  }

  const normalizedVideoUrl = videoUrl?.startsWith('http')
    ? videoUrl
    : `${baseUrl}${videoUrl?.startsWith('/') ? '' : '/'}${videoUrl || ''}`;

  const normalizedBgmUrl = options.bgmUrl
    ? options.bgmUrl.startsWith('http')
      ? options.bgmUrl
      : `${baseUrl}${options.bgmUrl.startsWith('/') ? '' : '/'}${options.bgmUrl}`
    : '';

  return {
    preset: themeCfg.id,
    aspectRatio,
    fps,
    durationInFrames,
    durationSec,
    motionIntensity,
    genreInfo: {
      ...genreInfo,
      effectiveIntensity,
    },
    videoUrl: normalizedVideoUrl,
    sfxBaseUrl: `${baseUrl}/sfx`,
    sourceWidth: meta?.width || 1280,
    sourceHeight: meta?.height || 720,
    frameMode:
      options.frameMode ||
      (aspectRatio === '9:16' && (meta?.width || 1280) > (meta?.height || 720)
        ? 'blur-fit'
        : 'cover'),
    colorGrade: options.colorGrade || themeCfg.colorGrade || 'minimal',
    sfxVolume: options.sfxVolume !== undefined ? Number(options.sfxVolume) : 0.75,
    brandName,
    brandTagline,
    bgmUrl: normalizedBgmUrl,
    bgmVolume: options.bgmVolume !== undefined ? Number(options.bgmVolume) : 0.12,
    hook: {
      enabled:
        options.hookEnabled !== undefined
          ? Boolean(options.hookEnabled)
          : themeCfg.id !== 'simple-captions' && !hookAlreadyHandledByScene,
      title: hookTitle,
      subtitle: hookSubtitle,
      durationFrames: Math.min(Math.round(2.3 * fps), Math.floor(durationInFrames * 0.4)),
    },
    captions,
    scenes: builtScenes,
    zoomBeats,
    transitions,
    statCard: {
      enabled: showStatByDefault,
      startFrame: statScene ? statScene.startFrame : Math.round(durationInFrames * 0.35),
      durationFrames: statScene ? Math.max(36, statScene.endFrame - statScene.startFrame) : 60,
      label: options.statLabel?.trim() || statInfo.label,
      value: options.statValue?.trim() || statInfo.value,
      bars: [38, 56, 72, 94],
    },
    mapCard: {
      enabled: showMapByDefault,
      startFrame: mapScene ? mapScene.startFrame : Math.round(durationInFrames * 0.65),
      durationFrames: mapScene ? Math.max(40, mapScene.endFrame - mapScene.startFrame) : 65,
      fromCity: options.mapFrom || fromCity,
      toCity: options.mapTo || toCity,
      label: options.mapLabel?.trim() || `${options.mapFrom || fromCity} → ${options.mapTo || toCity}`,
    },
    lowerThird: {
      enabled: options.lowerThirdEnabled !== undefined ? Boolean(options.lowerThirdEnabled) : false,
      startFrame: Math.min(durationInFrames - 40, Math.round(1.5 * fps)),
      durationFrames: Math.min(90, Math.max(40, durationInFrames - 45)),
      name: brandName,
      role: brandTagline,
    },
    sfx,
  };
}
