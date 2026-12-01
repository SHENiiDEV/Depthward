import { heroDataUrl } from '../art/heroSvg';
import { rasterUrl } from '../art/manifest';

/** Hero or enemy art. Uses raster art from the manifest when present, otherwise the procedural vector art. */
export default function HeroArt({ hero, variant = 'portrait', className = '', alt }) {
    const src = rasterUrl(hero.key, variant) ?? heroDataUrl(hero, variant);
    return <img src={src} alt={alt ?? ''} aria-hidden={alt ? undefined : true} draggable={false} className={`select-none ${className}`} />;
}
