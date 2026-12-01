import { Head, router } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import HeroTile, { HeroCard } from '../Components/HeroTile';
import { Button } from '../Components/ui';
import GameLayout from '../Layouts/GameLayout';

// 2x3 grid: slots 0-2 = front row (takes damage), 3-5 = back row (deals damage).
export default function Squad({ heroes }) {
    const [slots, setSlots] = useState(() => {
        const s = Array(6).fill(null);
        heroes.forEach((h) => { if (h.slot !== null) s[h.slot] = h.id; });
        return s;
    });
    const [picked, setPicked] = useState(null); // tap-to-move for touch screens
    const byId = useMemo(() => Object.fromEntries(heroes.map((h) => [h.id, h])), [heroes]);
    const placed = slots.filter(Boolean).map((id) => byId[id]);
    const power = placed.reduce((a, h) => a + h.power, 0);
    const counts = placed.reduce((a, h) => ({ ...a, [h.faction]: (a[h.faction] ?? 0) + 1 }), {});
    const top = Math.max(0, ...Object.values(counts));
    const bonus = top >= 5 ? '+20% HP, +10% ATK' : top >= 3 ? '+10% HP' : 'none (3 of one faction: +10% HP)';

    const drop = (slot, id) => {
        setSlots((cur) => {
            const next = cur.map((v) => (v === id ? null : v));
            next[slot] = id;
            // swap if the target was occupied by another hero
            const prev = cur[slot];
            if (prev && prev !== id) { const from = cur.indexOf(id); if (from >= 0) next[from] = prev; }
            return next;
        });
        setPicked(null);
    };
    const remove = (id) => setSlots((cur) => cur.map((v) => (v === id ? null : v)));
    const full = slots.filter(Boolean).length >= 5;

    const cell = (i) => {
        const h = slots[i] ? byId[slots[i]] : null;
        return (
            <div key={i} onDragOver={(e) => e.preventDefault()} onDrop={(e) => drop(i, Number(e.dataTransfer.getData('id')))}
                onClick={() => picked && (!full || h || slots.includes(picked)) && drop(i, picked)}
                className={`min-h-24 rounded-xl border border-dashed p-1 ${picked ? 'border-abyss-2' : 'border-surface-2'}`}>
                {h ? (
                    <div draggable onDragStart={(e) => e.dataTransfer.setData('id', String(h.id))}>
                        <HeroCard hero={h} dense />
                        <button className="mt-1 min-h-8 w-full text-xs text-muted" onClick={(e) => { e.stopPropagation(); remove(h.id); }}>Remove</button>
                    </div>
                ) : <span className="flex aspect-[200/260] items-center justify-center text-xs text-muted">{i < 3 ? 'Front' : 'Back'}</span>}
            </div>
        );
    };

    return (
        <GameLayout>
            <Head title="Squad" />
            <h1 className="font-display text-2xl text-amber">Squad</h1>
            <p className="mt-1 text-sm text-muted">Power {power} · Faction bonus: {bonus}</p>
            <p className="mt-4 text-xs text-muted">Front row takes damage, back row deals it. Drag a hero or tap a hero, then a cell.</p>
            <div className="mt-2 grid grid-cols-3 gap-2" aria-label="Squad grid">{[0, 1, 2, 3, 4, 5].map(cell)}</div>
            <Button className="mt-4 w-full" disabled={!placed.length} onClick={() => router.post('/squad', { slots })}>Save squad</Button>

            <h2 className="mb-2 mt-8 font-display text-lg">Collection</h2>
            <div className="grid gap-2 sm:grid-cols-2">
                {heroes.map((h) => (
                    <button key={h.id} draggable onDragStart={(e) => e.dataTransfer.setData('id', String(h.id))}
                        onClick={() => setPicked(picked === h.id ? null : h.id)} className={slots.includes(h.id) ? 'opacity-50' : ''}>
                        <HeroTile hero={h} selected={picked === h.id} />
                    </button>
                ))}
            </div>
        </GameLayout>
    );
}
