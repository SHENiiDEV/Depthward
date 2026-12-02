import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import BattleReplay from '../Components/BattleReplay';
import LayerBanner from '../Components/LayerBanner';
import ModeTabs from '../Components/ModeTabs';
import { Button } from '../Components/ui';
import { money } from '../money';
import GameLayout from '../Layouts/GameLayout';
import DepthScene from '../Components/DepthScene';
import { Amount } from '../Components/Icon';

export default function Descent({ rebirth, layerNow, offer, depth, biome, next, floors, squadPower, squadSize, costs }) {
    const energy = usePage().props.resources.energy;
    const premium = usePage().props.resources.premium;
    const farm = usePage().props.flash.autofarm;
    const { flash, errors } = usePage().props;
    const [open, setOpen] = useState(null);
    const [busy, setBusy] = useState(false);
    const fight = (floor) => router.post('/descent/fight', { floor }, {
        preserveScroll: true, onStart: () => setBusy(true), onFinish: () => setBusy(false),
        onSuccess: (page) => setOpen(page.props.flash.battle),
    });

    return (
        <GameLayout>
            <Head title="Descent" />
            <ModeTabs />
            <div className="relative mb-4 h-36 overflow-hidden rounded-2xl">
                <DepthScene depth={depth} className="absolute inset-0" />
                <img src={`/art/scenes/battle-b${biome}.webp`} alt="" aria-hidden decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: '50% 12%' }} />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-bg/90 to-transparent p-3">
                    <p className="text-xs uppercase tracking-widest text-muted">Depth</p>
                    <p className="font-display text-4xl leading-none">{depth}</p>
                </div>
            </div>
            <h1 className="font-display text-2xl text-amber">Descent</h1>
            <p className="mt-1 text-sm text-muted">Squad power {squadPower} · {squadSize}/5 heroes · <Link href="/squad">Edit</Link></p>
            <LayerBanner info={layerNow} />
            {rebirth.available && (
                <Link href="/abyss" className="mt-3 flex min-h-11 items-center justify-between rounded-xl border border-abyss-1/50 bg-surface p-3 text-sm no-underline">
                    <span className="text-text">Rebirth is available</span><span className="text-abyss-2">+{rebirth.shards} Abyss Shards →</span>
                </Link>
            )}
            {offer && (
                <div className="mt-4 rounded-xl border border-amber/40 bg-surface p-4 text-sm">
                    <div className="flex items-start justify-between gap-2">
                        <p className="font-semibold text-amber">Stuck? {offer.name}</p>
                        <button aria-label="Close offer" className="min-h-9 min-w-9 text-muted" onClick={() => router.post('/offer/dismiss', {}, { preserveScroll: true })}>✕</button>
                    </div>
                    <p className="text-muted">{Object.entries(offer.grants).map(([k, v]) => (k === 'gold_fights' ? `gold worth ${v} fights` : `${v} ${k}`)).join(', ')}</p>
                    <Link href="/shop" className="mt-2 inline-flex min-h-9 items-center text-amber">View for {money(offer.price, offer.currency)} →</Link>
                </div>
            )}
            {premium && depth > 0 && (
                <Button variant="ghost" className="mt-4 w-full" disabled={busy || energy < costs[depth] || !squadSize}
                    onClick={() => router.post('/descent/autofarm', {}, { preserveScroll: true, onStart: () => setBusy(true), onFinish: () => setBusy(false) })}>
                    Auto-farm floor {depth} (Premium)
                </Button>
            )}
            {farm && <p className="mt-2 rounded-lg bg-surface p-3 text-sm text-muted">Auto-farm: {farm.wins}/{farm.fights} wins · +{farm.gold} gold · +{farm.exp} exp per hero{farm.drops ? ` · ${farm.drops} item(s)` : ''}</p>}
            {energy < costs[next] && <p className="mt-3 text-sm text-danger">Not enough energy — it regenerates +1 every 6 minutes.</p>}
            {errors.floor && <p role="alert" className="mt-3 text-sm text-danger">{errors.floor}</p>}
            <ol className="mt-4 flex flex-col-reverse gap-2">
                {floors.map((f) => (
                    <li key={f.floor} className={`flex items-center justify-between rounded-xl p-3 ${f.floor === next ? 'bg-surface-2 ring-1 ring-amber' : 'bg-surface'} ${f.floor > next ? 'opacity-40' : ''}`}>
                        <div>
                            <p className="font-semibold">Floor {f.floor} {f.wall ? <span className="ml-1 rounded bg-danger/20 px-1 text-xs text-danger">WALL</span> : f.boss && <span className="ml-1 text-xs text-danger">BOSS</span>} {f.cleared && <span className="ml-1 text-xs text-abyss-2">✓</span>}</p>
                            <p className="text-xs text-muted">{f.biome} · enemy power <span className={f.power > squadPower * 1.2 ? 'text-danger' : f.power > squadPower * 0.8 ? 'text-amber' : 'text-abyss-2'}>{f.power}</span></p>
                            {f.modifiers.length > 0 && <p className="text-xs text-amber/80">{f.modifiers.map((m) => m.name).join(' · ')}</p>}
                        </div>
                        {f.floor <= next && <Button className="!min-h-11 !px-5" disabled={busy || !squadSize || energy < costs[f.floor]} onClick={() => fight(f.floor)}>{f.cleared ? 'Farm' : 'Fight'} · <Amount icon="energy" value={costs[f.floor]} color="#07080D" /></Button>}
                    </li>
                ))}
            </ol>
            {open && <BattleReplay log={open} onClose={() => setOpen(null)} />}
        </GameLayout>
    );
}
