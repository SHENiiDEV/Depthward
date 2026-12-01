export const RARITY = { common: '#9AA0AE', rare: '#4C8DFF', epic: '#A855F7', legendary: '#E8B45A' };
export const CLASS_LABEL = { guardian: 'Guardian', blade: 'Blade', marksman: 'Marksman', mage: 'Mage', warden: 'Warden' };
export const FACTION_LABEL = { order: 'Order', exiles: 'Exiles', deepborn: 'Deepborn', ashen: 'Ashen' };

export default function HeroTile({ hero, compact = false, selected = false, ...rest }) {
    const col = RARITY[hero.rarity];
    return (
        <div {...rest} className={`rounded-xl bg-surface-2 p-2 text-left ${selected ? 'ring-2 ring-abyss-2' : ''} ${rest.className ?? ''}`} style={{ border: `1px solid ${col}` }}>
            <div className="flex items-center gap-2">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg font-display text-xl" style={{ background: `radial-gradient(circle, ${col}55, #0b0c12)` }}>{hero.name[0]}</span>
                <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{hero.name}</p>
                    <p className="truncate text-xs text-muted">{CLASS_LABEL[hero.class]} · {FACTION_LABEL[hero.faction]}</p>
                </div>
            </div>
            {!compact && <p className="mt-2 text-xs text-muted">Lv {hero.level} · ★{hero.stars} · HP {hero.hp} · ATK {hero.atk} · Power {hero.power}</p>}
        </div>
    );
}
