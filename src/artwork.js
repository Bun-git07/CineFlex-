// ============================================================================
// CineFlex — Artwork, Mockup Sprite Extractor, QR Code & Video Canvas Engine
// Pure Vanilla ES6 JavaScript
// ============================================================================

const MOCKUP_IMAGE_PATH = '/assets/aistudio/CineFlex_2459fae2.jpg';

// Normalized crop coordinates [x, y, w, h] from the 5002x3539 CineFlex mockup
const MOCKUP_CROPS = {
  hero_cyber_odyssey: [0.135, 0.033, 0.143, 0.181],
  poster_ebenezer: [0.0155, 0.335, 0.0615, 0.116],
  poster_dune: [0.082, 0.335, 0.0615, 0.116],
  poster_phantom: [0.1485, 0.335, 0.0615, 0.116],
  poster_starlight: [0.215, 0.335, 0.0615, 0.116],
  series_chrono: [0.0155, 0.564, 0.0845, 0.063],
  series_shadow: [0.105, 0.564, 0.0845, 0.063],
  series_singapore: [0.194, 0.564, 0.0845, 0.063],
  series_neon_frontier: [0.333, 0.049, 0.178, 0.112],
  ep_01: [0.333, 0.278, 0.073, 0.045],
  ep_02: [0.411, 0.278, 0.073, 0.045],
  ep_03: [0.489, 0.278, 0.073, 0.045],
  ep_04: [0.568, 0.278, 0.073, 0.045],
  ep_05: [0.333, 0.379, 0.073, 0.045],
  ep_06: [0.411, 0.379, 0.073, 0.045],
  ep_07: [0.489, 0.379, 0.073, 0.045],
  ep_08: [0.568, 0.379, 0.073, 0.045],
  ep_09: [0.333, 0.278, 0.073, 0.045],
  ep_10: [0.568, 0.379, 0.073, 0.045]
};

const croppedCache = {};
let mockupLoadedImage = null;
let mockupLoadingPromise = null;

/**
 * Generates an instant high-contrast SVG cinema poster/backdrop Data URI
 * so every image renders with zero latency and zero broken images.
 */
export function createCinemaPlaceholderSVG(title, subtitle = 'IMAX 4K LASER', palette = ['#0f172a', '#1e293b', '#f59e0b'], aspect = 'poster') {
  const [bg1, bg2, accent] = palette;
  const width = aspect === 'wide' ? 800 : 480;
  const height = aspect === 'wide' ? 450 : 640;
  const safeTitle = String(title).replace(/[<>&"']/g, '');
  const safeSub = String(subtitle).replace(/[<>&"']/g, '');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bg1}" />
        <stop offset="55%" stop-color="${bg2}" />
        <stop offset="100%" stop-color="#07090e" />
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="38%" r="55%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.34" />
        <stop offset="100%" stop-color="${accent}" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#bg)" />
    <circle cx="${width * 0.5}" cy="${height * 0.38}" r="${width * 0.45}" fill="url(#glow)" />
    <g stroke="${accent}" stroke-opacity="0.16" stroke-width="1">
      <line x1="0" y1="${height * 0.72}" x2="${width}" y2="${height * 0.72}" />
      <line x1="${width * 0.12}" y1="0" x2="${width * 0.12}" y2="${height}" />
      <line x1="${width * 0.88}" y1="0" x2="${width * 0.88}" y2="${height}" />
    </g>
    <circle cx="${width * 0.5}" cy="${height * 0.38}" r="${Math.min(width, height) * 0.16}" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="2" />
    <polygon points="${width * 0.47},${height * 0.33} ${width * 0.47},${height * 0.43} ${width * 0.55},${height * 0.38}" fill="${accent}" fill-opacity="0.85" />
    <text x="50%" y="${height * 0.8}" text-anchor="middle" fill="#f8fafc" font-family="Outfit, sans-serif" font-weight="800" font-size="${aspect === 'wide' ? 28 : 24}">${safeTitle}</text>
    <text x="50%" y="${height * 0.86}" text-anchor="middle" fill="${accent}" font-family="JetBrains Mono, monospace" font-weight="700" font-size="13" letter-spacing="2">${safeSub}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Returns cached cropped mockup artwork if ready, or instant SVG fallback
 */
export function getArtworkSrc(cropKey, title, subtitle, palette, aspect = 'poster') {
  if (croppedCache[cropKey]) {
    return croppedCache[cropKey];
  }
  return createCinemaPlaceholderSVG(title, subtitle, palette, aspect);
}

/**
 * Loads the 5002x3539 mockup image once and crops all key regions into data URLs,
 * then updates all <img data-crop-key="..."> elements in the DOM.
 */
export function hydrateMockupArtwork() {
  if (Object.keys(croppedCache).length > 0) {
    applyCroppedImagesToDOM();
    return Promise.resolve();
  }

  if (mockupLoadingPromise) {
    return mockupLoadingPromise.then(() => applyCroppedImagesToDOM());
  }

  mockupLoadingPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      mockupLoadedImage = img;
      const natW = img.naturalWidth || 5002;
      const natH = img.naturalHeight || 3539;

      Object.entries(MOCKUP_CROPS).forEach(([key, [nx, ny, nw, nh]]) => {
        try {
          const sx = Math.round(nx * natW);
          const sy = Math.round(ny * natH);
          const sw = Math.round(nw * natW);
          const sh = Math.round(nh * natH);

          const canvas = document.createElement('canvas');
          canvas.width = sw;
          canvas.height = sh;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
            croppedCache[key] = canvas.toDataURL('image/jpeg', 0.9);
          }
        } catch (_err) {
          // Keep SVG fallback if canvas extraction fails
        }
      });

      applyCroppedImagesToDOM();
      resolve();
    };
    img.onerror = () => {
      resolve();
    };
    img.src = MOCKUP_IMAGE_PATH;
  });

  return mockupLoadingPromise;
}

export function applyCroppedImagesToDOM() {
  const nodes = document.querySelectorAll('img[data-crop-key]');
  nodes.forEach((node) => {
    const key = node.getAttribute('data-crop-key');
    const currentSrc = node.getAttribute('src') || '';
    if (currentSrc.startsWith('/src/assets/images/')) {
      return;
    }
    if (key && croppedCache[key] && currentSrc !== croppedCache[key]) {
      node.setAttribute('src', croppedCache[key]);
    }
  });
}

/**
 * Generates a deterministic scannable-style SVG QR Code for cinema tickets
 */
export function generateTicketQRCodeSVG(seedText = 'CFLX-8492D') {
  const size = 21;
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinder = (r, c) => {
    const inTopLeft = r < 7 && c < 7;
    const inTopRight = r < 7 && c >= size - 7;
    const inBottomLeft = r >= size - 7 && c < 7;
    if (!inTopLeft && !inTopRight && !inBottomLeft) return null;

    const lr = inBottomLeft ? r - (size - 7) : r;
    const lc = inTopRight ? c - (size - 7) : c;
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };

  let rects = '';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const finderVal = isFinder(r, c);
      let filled = false;
      if (finderVal !== null) {
        filled = finderVal;
      } else {
        const bit = ((hash >>> ((r * size + c) % 28)) ^ (r * 17 + c * 31)) & 1;
        filled = bit === 1;
      }
      if (filled) {
        rects += `<rect x="${c * 6 + 6}" y="${r * 6 + 6}" width="5.2" height="5.2" rx="1" fill="#080a0f" />`;
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 138 138" width="138" height="138" role="img" aria-label="Ticket QR Code ${seedText}">
    <rect width="138" height="138" rx="10" fill="#f8fafc" />
    ${rects}
  </svg>`;
}

/**
 * Interactive 60fps HTML5 Canvas Cinema Stream Player for Trailers & Purchased Library Titles
 */
export function mountCinemaStreamCanvas(canvas, options = {}) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  let animId = null;
  let isPlaying = true;
  let elapsed = 0;
  let lastTs = performance.now();

  const raindrops = Array.from({ length: 55 }, (_, idx) => ({
    x: (idx * 37) % 800,
    y: (idx * 73) % 450,
    speed: 4 + (idx % 5),
    len: 14 + (idx % 12)
  }));

  const buildings = Array.from({ length: 18 }, (_, idx) => ({
    x: idx * 46,
    w: 36 + (idx % 3) * 10,
    h: 110 + ((idx * 43) % 160),
    hue: idx % 2 === 0 ? '#38bdf8' : '#f59e0b'
  }));

  function render(now) {
    const dt = (now - lastTs) / 1000;
    lastTs = now;
    if (isPlaying) {
      elapsed += dt;
    }

    const w = canvas.width;
    const h = canvas.height;

    // Deep cyberpunk night sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#050811');
    sky.addColorStop(0.55, '#0e1729');
    sky.addColorStop(1, '#090b10');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Anamorphic horizontal golden/cyan flare
    const flareY = h * 0.44 + Math.sin(elapsed * 1.1) * 12;
    const flare = ctx.createRadialGradient(w * 0.5, flareY, 8, w * 0.5, flareY, w * 0.48);
    flare.addColorStop(0, 'rgba(56, 189, 248, 0.38)');
    flare.addColorStop(0.45, 'rgba(245, 158, 11, 0.16)');
    flare.addColorStop(1, 'rgba(8, 10, 15, 0)');
    ctx.fillStyle = flare;
    ctx.fillRect(0, 0, w, h);

    // Parallax neon skyline
    buildings.forEach((b, i) => {
      const bx = (b.x - elapsed * 18 + w * 2) % w;
      const by = h - b.h - 45;
      ctx.fillStyle = '#0b101b';
      ctx.fillRect(bx, by, b.w, b.h);
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(56,189,248,0.35)' : 'rgba(245,158,11,0.28)';
      ctx.strokeRect(bx, by, b.w, b.h);
    });

    // Rain particles
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.2;
    raindrops.forEach((drop) => {
      if (isPlaying) {
        drop.y = (drop.y + drop.speed) % h;
        drop.x = (drop.x - 1.2 + w) % w;
      }
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 3, drop.y + drop.len);
      ctx.stroke();
    });

    // Cinema letterbox bars
    ctx.fillStyle = '#030407';
    ctx.fillRect(0, 0, w, 34);
    ctx.fillRect(0, h - 42, w, 42);

    // Stream HUD overlay
    ctx.fillStyle = '#f59e0b';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText(`4K UHD HDR10+ · DOLBY ATMOS · ${options.audioLang || 'EN'}`, 18, 22);

    const mins = String(Math.floor(elapsed / 60)).padStart(2, '0');
    const secs = String(Math.floor(elapsed % 60)).padStart(2, '0');
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(`${mins}:${secs} / ${options.duration || '02:14'}`, w - 125, 22);

    // Subtitle caption if enabled
    if (options.showSubtitles !== false) {
      const captions = [
        '“In the rain-drenched sector of New Neo-Vegas, every memory leaves a trace...”',
        '“Lyra Kane: The central neural grid has already been compromised.”',
        '“Initiate Zero Protocol before the orbital gate locks down!”'
      ];
      const activeCaption = captions[Math.floor(elapsed / 4) % captions.length];
      ctx.fillStyle = 'rgba(8, 10, 15, 0.78)';
      ctx.fillRect(w * 0.14, h - 82, w * 0.72, 30);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(activeCaption, w * 0.5, h - 62);
      ctx.textAlign = 'left';
    }

    animId = requestAnimationFrame(render);
  }

  animId = requestAnimationFrame(render);

  return {
    togglePlay() {
      isPlaying = !isPlaying;
      return isPlaying;
    },
    seek(seconds) {
      elapsed = Math.max(0, seconds);
    },
    destroy() {
      if (animId) cancelAnimationFrame(animId);
    }
  };
}
