import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { RARITY } from '../Components/HeroTile';
import SummonStone from '../Components/landing/SummonStone';
import { useReducedMotion } from '../Components/landing/hooks';
import { Button } from '../Components/ui';
import GameLayout from '../Layouts/GameLayout';

const ORDER = ['legendary', 'epic', 'rare', 'common'];
const best = (r) => ORDER.find((x) => r.some((h) => h.rarity === x));

export default function Summon({ rates, pity, pityMax, freeAvailable, scrollPrice }) {
    const { resources, errors } = usePage().props;
    const still = useReducedMotion();
    const [results, setResults] = useState(null);
    const [cracking, setCracking] = useState(false);

    const pull = (count) => router.post('/summon', { count }, {
        preserveScroll: true,
        onSuccess: (page) => {
            const r = page.props.flash.summon;
            if (!r) return;
            // Crack colour hints at the rarity before the reveal.
            setCracking(best(r));
            setTimeout(() => { setCracking(false); setResults(r); }, still ? 0 : 1200);
        },
    });

    return (
        <GameLayout>
            <Head title="Summon" />
            <h1 className="font-display text-2xl text-amber">Summon</h1>
            <div className="relative mt-4 text-center">
                <div style={cracking ? { filter: `drop-shadow(0 0 24px ${RARITY[cracking]})`, transition: 'filter .4s' } : undefined}>
                    <SummonStone hot={!!cracking} />
                </div>
                <p className="mt-2 text-sm text-muted">Guaranteed legendary in <b className="text-text">{pityMax - pity}</b> summons</p>
            </div>
            {errors.summon && <p role="alert" className="mt-3 text-center text-sm text-danger">{errors.summon}</p>}
            <div className="mt-4 grid grid-cols-2 gap-3">
                <Button disabled={!!cracking || (!freeAvailable && resources.scrolls < 1)} onClick={() => pull(1)}>
                    {freeAvailable ? 'Free summon' : 'Summon ×1 · 📜1'}
                </Button>
                <Button disabled={!!cracking || resources.scrolls < 10} onClick={() => pull(10)}>Summon ×10 · 📜10</Button>
            </div>
            {freeAvailable && <p className="mt-2 text-center text-xs text-amber">Your first summon is free and guarantees an epic hero.</p>}
            <p className="mt-2 text-center text-xs text-muted">A ×10 always contains at least one rare or better.</p>

            <section className="mt-6 rounded-2xl bg-surface p-4">
                <h2 className="text-sm text-muted">Drop rates</h2>
                <ul className="mt-2 grid grid-cols-2 gap-1 text-sm">
                    {ORDER.map((r) => <li key={r} style={{ color: RARITY[r] }} className="capitalize">{r}: {rates[r]}%</li>)}
                </ul>
                <p className="mt-2 text-xs text-muted">Duplicates add a star (up to 5); beyond that they convert to gold.</p>
            </section>

            <section className="mt-4 rounded-2xl bg-surface p-4">
                <h2 className="text-sm text-muted">Scrolls</h2>
                <p className="mt-1 text-sm">1 scroll = <span className="text-abyss-2">◆</span> {scrollPrice} crystals</p>
                <Button variant="ghost" className="mt-2 w-full" disabled={resources.crystals < scrollPrice * 10} onClick={() => router.post('/summon/scrolls', { count: 10 }, { preserveScroll: true })}>
                    Buy 10 scrolls · ◆ {scrollPrice * 10}
                </Button>
            </section>

            {results && (
                <div role="dialog" aria-modal="true" aria-label="Summon results" className="fixed inset-0 z-30 flex flex-col items-center justify-center bg-bg/95 p-4">
                    <div className={`grid w-full max-w-md gap-2 ${results.length > 1 ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-1 max-w-[200px]'}`}>
                        {results.map((h, i) => (
                            <div key={i} className="rounded-xl bg-surface p-3 text-center" style={{ border: `1px solid ${RARITY[h.rarity]}`, boxShadow: `0 0 18px ${RARITY[h.rarity]}55` }}>
                                <p className="font-display text-3xl" style={{ color: RARITY[h.rarity] }}>{h.name[0]}</p>
                                <p className="text-sm font-semibold">{h.name}</p>
                                <p className="text-xs capitalize text-muted">{h.rarity}</p>
                                <p className="text-xs text-amber">{h.new ? 'NEW' : h.gold ? `+${h.gold} gold` : '+★'}</p>
                            </div>
                        ))}
                    </div>
                    <Button className="mt-6" onClick={() => setResults(null)}>Continue</Button>
                </div>
            )}
        </GameLayout>
    );
}
