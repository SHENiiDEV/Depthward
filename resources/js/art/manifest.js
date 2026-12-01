// Raster art overrides. When painted art is ready (AI-generated or from an artist), put the three files in
// public/art/heroes/<hero key>/ as portrait.webp (square), figure.webp (transparent, 200x260 ratio) and
// full.webp (200x260 ratio), then list the hero key here. Heroes not listed use the procedural vector art.
export const RASTER_ART = new Set([
    // 'varyn',
]);

export function rasterUrl(key, variant) {
    return RASTER_ART.has(key) ? `/art/heroes/${key}/${variant}.webp` : null;
}
