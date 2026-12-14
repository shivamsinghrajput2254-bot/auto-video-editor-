import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

function hashKey(str) {
  return crypto.createHash('sha1').update(str.toLowerCase().trim()).digest('hex').slice(0, 12);
}

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function generateFallbackSvgAsset(assetsDir, query, headline) {
  const filename = `gen-${hashKey(query || headline || 'motion')}.svg`;
  const targetPath = path.join(assetsDir, filename);
  if (!fs.existsSync(targetPath)) {
    const title = escapeXml((headline || query || 'VISUAL SCENE').toUpperCase().slice(0, 32));
    const sub = escapeXml((query || 'AUTO MOTION GRAPHIC').slice(0, 44));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="50%" stop-color="#1e1b4b"/>
      <stop offset="100%" stop-color="#090b10"/>
    </linearGradient>
    <radialGradient id="glow" cx="72%" cy="32%" r="55%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.38"/>
      <stop offset="60%" stop-color="#a855f7" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#090b10" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1280" height="720" fill="url(#bg)"/>
  <rect width="1280" height="720" fill="url(#glow)"/>
  <g stroke="rgba(148,163,184,0.14)" stroke-width="1">
    <line x1="0" y1="180" x2="1280" y2="180"/>
    <line x1="0" y1="360" x2="1280" y2="360"/>
    <line x1="0" y1="540" x2="1280" y2="540"/>
    <line x1="320" y1="0" x2="320" y2="720"/>
    <line x1="640" y1="0" x2="640" y2="720"/>
    <line x1="960" y1="0" x2="960" y2="720"/>
  </g>
  <circle cx="960" cy="230" r="145" fill="none" stroke="#facc15" stroke-opacity="0.45" stroke-width="3" stroke-dasharray="14 10"/>
  <circle cx="960" cy="230" r="90" fill="rgba(250,204,21,0.12)" stroke="#38bdf8" stroke-opacity="0.6" stroke-width="2"/>
  <rect x="96" y="210" width="140" height="10" rx="5" fill="#facc15"/>
  <text x="96" y="295" fill="#f8fafc" font-family="Arial, Helvetica, sans-serif" font-size="56" font-weight="900">${title}</text>
  <text x="96" y="352" fill="#94a3b8" font-family="Arial, Helvetica, sans-serif" font-size="26" font-weight="600">${sub}</text>
</svg>`;
    fs.writeFileSync(targetPath, svg, 'utf8');
  }
  return { filename, assetSource: 'generated-motion' };
}

export async function fetchSingleAsset(query, assetsDir, baseUrl = '', headline = '') {
  fs.mkdirSync(assetsDir, { recursive: true });
  const cleanQuery = (query || headline || 'video editing studio').trim();
  const key = hashKey(cleanQuery);

  // Return cached file if already downloaded
  for (const ext of ['.jpg', '.jpeg', '.png', '.webp']) {
    const cached = path.join(assetsDir, `${key}${ext}`);
    if (fs.existsSync(cached) && fs.statSync(cached).size > 5000) {
      return {
        assetUrl: `${baseUrl}/uploads/assets/${key}${ext}`,
        assetSource: 'wikimedia',
        query: cleanQuery,
      };
    }
  }

  try {
    const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
      cleanQuery
    )}&gsrlimit=6&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=1280&format=json`;

    const res = await fetch(apiUrl, {
      headers: { 'User-Agent': 'AutoEditStudio/2.0 (local-video-editor)' },
      signal: AbortSignal.timeout(6000),
    });

    if (res.ok) {
      const json = await res.json();
      const pages = Object.values(json?.query?.pages || {});
      for (const page of pages) {
        const info = page?.imageinfo?.[0];
        if (!info) continue;
        const mime = info.mime || '';
        const w = info.thumbwidth || info.width || 0;
        if (!/^image\/(jpeg|png|webp)$/i.test(mime) || w < 500) continue;

        const imgUrl = info.thumburl || info.url;
        if (!imgUrl) continue;

        const imgRes = await fetch(imgUrl, {
          headers: { 'User-Agent': 'AutoEditStudio/2.0 (local-video-editor)' },
          signal: AbortSignal.timeout(6000),
        });
        if (!imgRes.ok) continue;

        const buf = Buffer.from(await imgRes.arrayBuffer());
        if (buf.length < 5000) continue;

        const ext = mime.includes('png') ? '.png' : mime.includes('webp') ? '.webp' : '.jpg';
        const filename = `${key}${ext}`;
        fs.writeFileSync(path.join(assetsDir, filename), buf);

        return {
          assetUrl: `${baseUrl}/uploads/assets/${filename}`,
          assetSource: 'wikimedia',
          query: cleanQuery,
        };
      }
    }
  } catch {
    // Graceful fallback to generated local motion graphic SVG below
  }

  const fallback = generateFallbackSvgAsset(assetsDir, cleanQuery, headline);
  return {
    assetUrl: `${baseUrl}/uploads/assets/${fallback.filename}`,
    assetSource: fallback.assetSource,
    query: cleanQuery,
  };
}

export async function collectSceneAssets(scenes = [], assetsDir, baseUrl = '') {
  fs.mkdirSync(assetsDir, { recursive: true });
  const updated = await Promise.all(
    scenes.map(async (scene) => {
      if (!scene.searchQuery) return scene;
      if (scene.assetUrl && scene.assetSource === 'wikimedia') return scene;
      const fetched = await fetchSingleAsset(
        scene.searchQuery,
        assetsDir,
        baseUrl,
        scene.headline
      );
      return {
        ...scene,
        assetUrl: fetched.assetUrl,
        assetSource: fetched.assetSource,
      };
    })
  );
  return updated;
}
