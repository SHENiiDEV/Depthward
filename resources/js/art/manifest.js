import RASTER from './raster.json';
import { heroDataUrl } from './heroSvg';

// Raster art overrides, written by `php artisan art:import <folder>` (see app/Console/Commands/ImportArt.php):
// public/art/heroes/<key>/ and public/art/enemies/<key>/ each hold portrait.webp, figure.webp and full.webp.
// Enemy keys are b<biome 0-5>-<class> or b<biome>-boss. Characters without imported art use the vector art.
const HAS = { heroes: new Set(RASTER.heroes), enemies: new Set(RASTER.enemies) };

export function rasterUrl(key, variant, kind = 'heroes') {
    return key && HAS[kind].has(key) ? `/art/${kind}/${key}/${variant}.webp` : null;
}

/** Best available art for a hero or enemy: imported raster, else procedural vector. */
export function artUrl(unit, variant = 'figure') {
    const raster = unit.enemy ? rasterUrl(unit.key, variant, 'enemies') : rasterUrl(unit.key, variant, 'heroes');
    return raster ?? heroDataUrl(unit, variant);
}

// Landing header layers, back to front. Each slides up at its own speed while the header is pinned.
// speed: share of the viewport height it travels; height: layer height in vh; fit: object-fit; position: object-position;
// mobilePosition / mobileTop (vh): framing on narrow screens (keep the squad in frame, below the title);
// strip: image hugs the bottom edge; fadeBottom: soft lower edge instead of a hard line.
// Set to null to use the procedural vector layers instead.
export const LANDING_RASTER = [
    { src: '/art/landing/sky.webp', speed: 0.3, height: 130, fit: 'cover', position: '50% 0%' },
    { src: '/art/landing/far-cliffs.webp', speed: 0.6, height: 160, fit: 'fill' },
    { src: '/art/landing/near-ledge.webp', speed: 1.35, height: 115, fit: 'cover', position: '0% 50%', mobilePosition: '16% 50%', mobileTop: 24, fadeBottom: true },
    { src: '/art/landing/fog.webp', speed: 1.6, height: 115, strip: true, fadeBottom: true },
];

// Landing header as a scroll-scrubbed image sequence (frames cut from a 10 s video), used instead of the layers.
// Example: { count: 120, desktop: '/art/landing/frames/d', mobile: '/art/landing/frames/m', ext: 'webp' }
// Files: <folder>/frame-0001.webp ... frame-0120.webp. mobile is optional (falls back to desktop).
// Cut from the 30 s Gemini clip with variable sampling: the calm magic on the ledge (0-11 s) and the deep view
// (12.8-22 s) at 4 frames per second, the camera drop between them (11-12.8 s) at the full 24, so the drop gets about
// a third of the scroll. Mobile frames are a 9:16 crop that pans from the squad to the centre during the drop.
// scroll: height of the pinned header in vh (more = slower playback).
export const LANDING_FRAMES = { count: 150, desktop: '/art/landing/descent/d', mobile: '/art/landing/descent/m', ext: 'webp', scroll: 300 };
