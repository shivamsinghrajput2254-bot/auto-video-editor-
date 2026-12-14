export async function runGeminiDirector({
  apiKey,
  rawText,
  durationSec,
  theme = 'fully-motion-graphic',
  brandName = 'ADP WEALTH',
  genreInfo = null,
  motionIntensity = 'auto',
}) {
  const key = (apiKey || process.env.GEMINI_API_KEY || '').trim();
  if (!key || !rawText?.trim()) return null;

  const detectedGenre = genreInfo?.genre || 'talking-head';
  const effectiveIntensity =
    motionIntensity && motionIntensity !== 'auto'
      ? motionIntensity
      : genreInfo?.recommendedIntensity || 'balanced';

  const prompt = `You are a professional short-form Motion Graphics Video Director for Indian creators (Hinglish + English).
Given the spoken transcript (${durationSec.toFixed(1)}s), return ONLY valid JSON with:
1. "hinglishScript": cleaned, natural Roman Hinglish spelling matching the exact spoken word sequence (preserve word count closely so timestamps stay synced).
2. "scenes": sequential scenes covering 0s to ${durationSec.toFixed(1)}s.
RULES:
- Detected Video Genre: "${detectedGenre}", Motion Intensity: "${effectiveIntensity}".
- If genre is "storytelling" or intensity is "minimal": keep 70-85% of the video as full-screen "speaker-focus" so the emotion stays intact. Do NOT force unrelated finance charts or premature "outro-cta". Use at most 2-3 brief "kinetic-burst" highlights (2.5s-3.5s each).
- EVERY non-"speaker-focus" graphic scene MUST be brief (2.5s to 4.5s max), separated by "speaker-focus" full-screen breathing room.
- Only use "outro-cta" in the final 3.5 seconds if the speaker explicitly says follow/subscribe/like OR genre is "explainer".
- Each scene MUST have:
   - "startSec", "endSec"
   - "headline": 2-4 punchy uppercase words
   - "highlightWord": 1 word
   - "visualType": one of ["speaker-focus","vs-battle","nested-umbrella","no-stamp","line-chart","dual-curve","checklist-gauge","broll-card","kinetic-burst","newspaper-card","outro-cta"]
   - "searchQuery": concrete English photo query ONLY for concrete nouns (empty string "" for speaker-focus or abstract dialogue)
   - "cardData": object tailored to visualType:
     * vs-battle: { leftLabel, leftSub, rightLabel, rightSub, bottomPill }
     * nested-umbrella: { parentLabel, childLabel, footerBadge }
     * no-stamp: { header, rows: [3 short strings], stampText, subPill }
     * line-chart: { title, subtitle, valueText, deltaText, tags: [4-5 short tags] }
     * dual-curve: { title, badge, primaryLabel, secondaryLabel }
     * checklist-gauge: { items: [{ tag, title, detail }, ...], showGauge: true }
     * outro-cta: { brandName: "${brandName}", tagline: "SMART CONTENT", buttonText: "FOLLOW & SUBSCRIBE" }

Theme: ${theme}
Transcript: ${rawText}`;

  try {
    const isVertexExpress = key.startsWith('AQ.');
    const endpoint = isVertexExpress
      ? 'https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash:generateContent'
      : `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          key
        )}`;

    const headers = {
      'Content-Type': 'application/json',
      ...(isVertexExpress ? { 'x-goog-api-key': key } : {}),
    };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.3 },
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) {
      console.warn(`AI Director request returned HTTP ${res.status} (${isVertexExpress ? 'vertex' : 'aistudio'})`);
      return null;
    }
    const json = await res.json();
    const txt = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!txt) return null;
    const parsed = JSON.parse(txt);
    if (!Array.isArray(parsed?.scenes) || parsed.scenes.length < 2) return null;
    return parsed;
  } catch (err) {
    console.warn('AI Director fallback triggered:', err?.message || 'request failed');
    return null;
  }
}
