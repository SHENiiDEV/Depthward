import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import BattleReplay from '../Components/BattleReplay';
import { Button } from '../Components/ui';
import GameLayout from '../Layouts/GameLayout';

export default function Descent({ depth, next, floors, squadPower, squadSize, costs }) {
    const energy = usePage().props.resources.energy;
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
            <h1 className="font-display text-2xl text-amber">Descent</h1>
            <p className="mt-1 text-sm text-muted">Squad power {squadPower} · {squadSize}/5 heroes · <Link href="/squad">Edit</Link></p>
            {energy < costs[next] && <p className="mt-3 text-sm text-danger">Not enough energy — it regenerates +1 every 6 minutes.</p>}
            {errors.floor && <p role="alert" className="mt-3 text-sm text-danger">{errors.floor}</p>}
            <ol className="mt-4 flex flex-col-reverse gap-2">
                {floors.map((f) => (
                    <li key={f.floor} className={`flex items-center justify-between rounded-xl p-3 ${f.floor === next ? 'bg-surface-2 ring-1 ring-amber' : 'bg-surface'} ${f.floor > next ? 'opacity-40' : ''}`}>
                        <div>
                            <p className="font-semibold">Floor {f.floor} {f.boss && <span className="ml-1 text-xs text-danger">BOSS</span>} {f.cleared && <span className="ml-1 text-xs text-abyss-2">✓</span>}</p>
                            <p className="text-xs text-muted">{f.biome} · enemy power {f.power}</p>
                        </div>
                        {f.floor <= next && <Button className="!min-h-11 !px-5" disabled={busy || !squadSize || energy < costs[f.floor]} onClick={() => fight(f.floor)}>{f.cleared ? 'Farm' : 'Fight'} · ⚡{costs[f.floor]}</Button>}
                    </li>
                ))}
            </ol>
            {open && <BattleReplay log={open} onClose={() => setOpen(null)} />}
        </GameLayout>
    );
}
