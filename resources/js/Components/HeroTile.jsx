import HeroArt from './HeroArt';
import Icon from './Icon';

export const RARITY = { common: '#9AA0AE', rare: '#4C8DFF', epic: '#A855F7', legendary: '#E8B45A' };
export const CLASS_LABEL = { guardian: 'Guardian', blade: 'Blade', marksman: 'Marksman', mage: 'Mage', warden: 'Warden' };
export const FACTION_LABEL = { order: 'Order', exiles: 'Exiles', deepborn: 'Deepborn', ashen: 'Ashen' };

export default function HeroTile({ hero, compact = false, selected = false, ...rest }) {
    const col = RARITY[hero.rarity];
    return (
        <div {...rest} className={`rounded-xl bg-surface-2 p-2 text-left ${selected ? 'ring-2 ring-abyss-2' : ''} ${rest.className ?? ''}`} style={{ border: `1px solid ${col}` }}>
            <div className="flex items-center gap-2">
                <HeroArt hero={hero} variant="portrait" className={`size-12 shrink-0 rounded-lg ${hero.rarity === 'legendary' ? 'legendary-frame' : ''}`} />
                <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{hero.name}</p>
                    <p className="truncate text-xs text-muted">{CLASS_LABEL[hero.class]} · {FACTION_LABEL[hero.faction]}</p>
                </div>
            </div>
            {!compact && <p className="mt-2 text-xs text-muted">Lv {hero.level} · <Icon name="star" size={11} />{hero.stars} · HP {hero.hp} · ATK {hero.atk} · Power {hero.power}</p>}
        </div>
    );
}

/** Full-figure card: painted art in a rarity frame, name and stats laid over the bottom edge. */
export function HeroCard({ hero, selected = false, dense = false, className = '' }) {
    const col = RARITY[hero.rarity];
    return (
        <div className={`relative aspect-[200/260] overflow-hidden rounded-xl bg-surface-2 ${hero.rarity === 'legendary' ? 'legendary-frame' : ''} ${selected ? 'ring-2 ring-abyss-2' : ''} ${className}`}
            style={{ boxShadow: hero.rarity === 'legendary' ? undefined : `inset 0 0 0 1px ${col}, 0 0 14px ${col}22` }}>
            <HeroArt hero={hero} variant="full" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-x-0 top-0 h-1" style={{ background: col }} />
            {!dense && hero.stars > 0 && (
                <p className="absolute right-1.5 top-2 flex rounded-full bg-bg/70 px-1.5 py-0.5">
                    {Array.from({ length: hero.stars }, (_, i) => <Icon key={i} name="star" size={10} />)}
                </p>
            )}
            <div className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-bg via-bg/80 to-transparent ${dense ? 'px-1.5 pb-1 pt-5' : 'px-2.5 pb-2 pt-8'}`}>
                <p className={`truncate font-semibold ${dense ? 'text-xs' : 'text-sm'}`}>{hero.name}</p>
                <p className="truncate text-[11px] text-muted">{dense ? `Lv ${hero.level}` : `${CLASS_LABEL[hero.class]} · Lv ${hero.level} · ${hero.power}`}</p>
            </div>
        </div>
    );
}
