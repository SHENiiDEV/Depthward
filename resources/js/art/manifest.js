// Raster art overrides. When painted art is ready (AI-generated or from an artist), put the three files in
// public/art/heroes/<hero key>/ as portrait.webp (square), figure.webp (transparent, 200x260 ratio) and
// full.webp (200x260 ratio), then list the hero key here. Heroes not listed use the procedural vector art.
export const RASTER_ART = new Set([
    // 'varyn',
]);

export function rasterUrl(key, variant) {
    return RASTER_ART.has(key) ? `/art/heroes/${key}/${variant}.webp` : null;
}

// Landing header layers (back to front: sky, far cliffs, mid cliffs, near cliffs with the squad, fog).
// Drop layer-0.webp ... layer-4.webp (desktop, 16:9) and optionally layer-0-m.webp ... (mobile, 9:16) into
// public/art/landing/ and set this to true. Layers 1-4 need transparent backgrounds.
export const LANDING_RASTER = false;
export const LANDING_RASTER_MOBILE = false;

// Landing header as a scroll-scrubbed image sequence (frames cut from a 10 s video), used instead of the layers.
// Example: { count: 120, desktop: '/art/landing/frames/d', mobile: '/art/landing/frames/m', ext: 'webp' }
// Files: <folder>/frame-0001.webp ... frame-0120.webp. mobile is optional (falls back to desktop).
export const LANDING_FRAMES = null;
