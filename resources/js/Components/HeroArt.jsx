import { artUrl } from '../art/manifest';

const SIZE = { portrait: [256, 256], figure: [400, 520], full: [400, 520] };

/**
 * Hero or enemy art. Uses raster art from the manifest when present, otherwise the procedural vector art.
 * Loads lazily unless `eager`; width and height reserve the right box before the file arrives.
 */
export default function HeroArt({ hero, variant = 'portrait', className = '', alt, eager = false }) {
    const src = artUrl(hero, variant);
    const [w, h] = SIZE[variant] ?? SIZE.full;
    return <img src={src} alt={alt ?? ''} aria-hidden={alt ? undefined : true} width={w} height={h} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} className={`select-none ${className}`} />;
}
