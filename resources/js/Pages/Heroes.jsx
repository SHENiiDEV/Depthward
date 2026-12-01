import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { CLASS_LABEL, HeroCard, RARITY } from '../Components/HeroTile';
import { Button } from '../Components/ui';
import GameLayout from '../Layouts/GameLayout';
import HeroArt from '../Components/HeroArt';
import Icon, { Amount } from '../Components/Icon';

const SLOTS = ['weapon', 'armor', 'helm', 'ring'];
const post = (url, data = {}) => router.post(url, data, { preserveScroll: true, preserveState: true });

function HeroPanel({ hero, inventory, res, onClose }) {
    const have = Object.fromEntries(hero.items.map((i) => [i.slot, i]));
    const canLevel = hero.exp >= hero.expNeeded && res.gold >= hero.levelCost;
    return (
        <div role="dialog" aria-modal="true" aria-label={hero.name} className="fixed inset-0 z-30 flex items-end justify-center bg-black/70 sm:items-center">
            <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-surface p-5 sm:rounded-2xl">
                <div className="flex items-start justify-between">
                    <h2 className="font-display text-2xl text-amber">{hero.name}</h2>
                    <button onClick={onClose} aria-label="Close" className="min-h-11 min-w-11 text-xl">✕</button>
                </div>
                <HeroArt hero={hero} variant="full" alt={`${hero.name}, ${hero.class}`} className={`mx-auto mb-3 aspect-[200/260] w-full max-w-[240px] rounded-xl ${hero.rarity === 'legendary' ? 'legendary-frame' : ''}`} />
                <p className="text-sm text-muted">Lv {hero.level} · {hero.stars ? Array.from({ length: hero.stars }, (_, i) => <Icon key={i} name="star" size={12} />) : 'no stars'} · HP {hero.hp} · ATK {hero.atk} · Power {hero.power}</p>

                <section className="mt-4">
                    <h3 className="text-sm text-muted">Level — experience {hero.exp}/{hero.expNeeded}</h3>
                    <div className="mt-1 h-2 rounded bg-surface-2"><div className="h-2 rounded bg-amber" style={{ width: `${Math.min(100, (hero.exp / hero.expNeeded) * 100)}%` }} /></div>
                    <Button className="mt-2 w-full" disabled={!canLevel} onClick={() => post(`/heroes/${hero.id}/level`)}>Level up · <Amount icon="gold" value={hero.levelCost} color="#07080D" /></Button>
                </section>

                <section className="mt-4">
                    <h3 className="text-sm text-muted">Ultimate skill — level {hero.skill}/5 (+{(hero.skill - 1) * 10}% ultimate damage)</h3>
                    <Button variant="ghost" className="mt-2 w-full" disabled={hero.skill >= 5 || res.runes < hero.skillCost} onClick={() => post(`/heroes/${hero.id}/skill`)}>
                        {hero.skill >= 5 ? 'Maxed' : <>Upgrade · <Amount icon="rune" value={hero.skillCost} /></>}
                    </Button>
                </section>

                <section className="mt-4">
                    <h3 className="text-sm text-muted">Equipment</h3>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                        {SLOTS.map((slot) => (
                            <div key={slot} className="rounded-lg bg-surface-2 p-2 text-sm">
                                <p className="flex items-center gap-1 text-xs uppercase text-muted">
                                    <Icon name={slot} size={16} color={have[slot] ? RARITY[have[slot].rarity] : '#3a3f50'} />{slot}
                                </p>
                                {have[slot] ? (
                                    <>
                                        <p>{have[slot].rarity} +{have[slot].value} {have[slot].stat.toUpperCase()}</p>
                                        <button className="min-h-8 text-xs text-muted underline" onClick={() => post(`/items/${have[slot].id}/unequip`)}>Remove</button>
                                    </>
                                ) : <p className="text-muted">empty</p>}
                                {inventory.filter((i) => i.slot === slot).map((i) => (
                                    <button key={i.id} className="mt-1 flex min-h-8 w-full items-center gap-1 rounded bg-surface px-2 text-left text-xs" onClick={() => post(`/items/${i.id}/equip`, { hero_id: hero.id })}>
                                        <Icon name={i.slot} size={14} color={RARITY[i.rarity]} />
                                        Equip {i.rarity} +{i.value} {i.stat.toUpperCase()}
                                    </button>
                                ))}
                            </div>
                        ))}
                    </div>
                    <p className="mt-2 text-xs text-muted">Items drop from bosses (every 10th floor).</p>
                </section>
            </div>
        </div>
    );
}

export default function Heroes({ heroes, inventory }) {
    const resources = usePage().props.resources;
    const [cls, setCls] = useState('all');
    const [openId, setOpenId] = useState(null);
    const shown = heroes.filter((h) => cls === 'all' || h.class === cls);
    const open = heroes.find((h) => h.id === openId);
    return (
        <GameLayout>
            <Head title="Heroes" />
            <h1 className="font-display text-2xl text-amber">Heroes</h1>
            <div className="mt-4 flex flex-wrap gap-2">
                {['all', ...Object.keys(CLASS_LABEL)].map((c) => (
                    <button key={c} onClick={() => setCls(c)} className={`min-h-11 rounded-full px-4 text-sm ${cls === c ? 'bg-amber text-bg' : 'bg-surface-2 text-muted'}`}>{c === 'all' ? 'All' : CLASS_LABEL[c]}</button>
                ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {shown.map((h) => (
                    <button key={h.id} onClick={() => setOpenId(h.id)} className="relative rounded-xl text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:-translate-y-0.5">
                        <HeroCard hero={h} />
                        {h.exp >= h.expNeeded && <span className="absolute left-1.5 top-2 rounded-full bg-amber px-2 py-0.5 text-[11px] font-semibold text-bg">Level up</span>}
                    </button>
                ))}
            </div>
            {open && <HeroPanel hero={open} inventory={inventory} res={resources} onClose={() => setOpenId(null)} />}
        </GameLayout>
    );
}
