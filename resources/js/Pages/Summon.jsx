import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { RARITY } from '../Components/HeroTile';
import SummonReveal from '../Components/SummonReveal';
import SummonStone from '../Components/landing/SummonStone';
import { SummonScene } from '../Components/Scenes';
import { Button } from '../Components/ui';
import GameLayout from '../Layouts/GameLayout';
import Icon, { Amount } from '../Components/Icon';

const ORDER = ['legendary', 'epic', 'rare', 'common'];

export default function Summon({ rates, pity, pityMax, freeAvailable, scrollPrice }) {
    const { resources, errors } = usePage().props;
    const [results, setResults] = useState(null);
    const [cracking, setCracking] = useState(false);

    const pull = (count) => router.post('/summon', { count }, {
        preserveScroll: true,
        onSuccess: (page) => {
            const r = page.props.flash.summon;
            if (!r) return;
            setResults(r);
        },
    });

    return (
        <GameLayout>
            <Head title="Summon" />
            <h1 className="font-display text-2xl text-amber">Summon</h1>
            <div className="relative mt-4 overflow-hidden rounded-2xl pb-4 pt-6 text-center">
                <SummonScene className="absolute inset-0" />
                <div className="absolute inset-0 bg-gradient-to-b from-bg/40 via-transparent to-bg/90" />
                <div className="relative" style={cracking ? { filter: `drop-shadow(0 0 24px ${RARITY[cracking]})`, transition: 'filter .4s' } : undefined}>
                    <SummonStone hot={!!cracking} />
                </div>
                <p className="relative mt-2 text-sm text-muted">Guaranteed legendary in <b className="text-text">{pityMax - pity}</b> summons</p>
            </div>
            {errors.summon && <p role="alert" className="mt-3 text-center text-sm text-danger">{errors.summon}</p>}
            <div className="mt-4 grid grid-cols-2 gap-3">
                <Button disabled={!!cracking || (!freeAvailable && resources.scrolls < 1)} onClick={() => pull(1)}>
                    {freeAvailable ? 'Free summon' : <>Summon ×1 · <Amount icon="scroll" value={1} /></>}
                </Button>
                <Button disabled={!!cracking || resources.scrolls < 10} onClick={() => pull(10)}>Summon ×10 · <Amount icon="scroll" value={10} /></Button>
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
                <p className="mt-1 flex items-center gap-1 text-sm">1 <Icon name="scroll" /> = <Amount icon="crystal" value={scrollPrice} /> crystals</p>
                <Button variant="ghost" className="mt-2 w-full" disabled={resources.crystals < scrollPrice * 10} onClick={() => router.post('/summon/scrolls', { count: 10 }, { preserveScroll: true })}>
                    Buy 10 scrolls · <Amount icon="crystal" value={scrollPrice * 10} />
                </Button>
            </section>

            {results && <SummonReveal results={results} onClose={() => setResults(null)} />}
        </GameLayout>
    );
}
