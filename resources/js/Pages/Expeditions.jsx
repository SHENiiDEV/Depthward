import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import BattleReplay from '../Components/BattleReplay';
import ModeTabs from '../Components/ModeTabs';
import { ExpeditionScene } from '../Components/Scenes';
import { Button } from '../Components/ui';
import GameLayout from '../Layouts/GameLayout';

const DAYS = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function Expeditions({ today, week, attemptsLeft, attemptsMax, depth, enemyFloor, enemyPower, squadPower, squadSize }) {
    const { errors } = usePage().props;
    const [open, setOpen] = useState(null);
    const [busy, setBusy] = useState(false);
    const fight = () => router.post('/expeditions/fight', {}, {
        preserveScroll: true, onStart: () => setBusy(true), onFinish: () => setBusy(false),
        onSuccess: (page) => setOpen(page.props.flash.battle),
    });
    return (
        <GameLayout>
            <Head title="Expeditions" />
            <ModeTabs />
            <div className="relative mb-3 overflow-hidden rounded-2xl">
                <ExpeditionScene className="h-32 w-full" />
                <h1 className="absolute bottom-3 left-4 font-display text-2xl text-amber drop-shadow">Daily expeditions</h1>
            </div>
            <div className="mt-3 rounded-2xl bg-surface p-4">
                <p className="text-sm text-muted">Today · {DAYS[today.day]}</p>
                <p className="font-display text-xl">{today.name}</p>
                <p className="text-sm">Reward: {today.text}</p>
                <p className="mt-1 text-xs text-muted">Enemies: floor {enemyFloor} (power {enemyPower}) · your squad {squadPower} · attempts {attemptsLeft}/{attemptsMax} · <Link href="/squad">Edit squad</Link></p>
                {errors.expedition && <p role="alert" className="mt-2 text-sm text-danger">{errors.expedition}</p>}
                {depth < 1 && <p className="mt-2 text-sm text-muted">Clear a descent floor to unlock expeditions.</p>}
                <Button className="mt-3 w-full" disabled={busy || attemptsLeft < 1 || depth < 1 || !squadSize} onClick={fight}>Set out</Button>
            </div>
            <h2 className="mb-2 mt-6 text-sm uppercase tracking-wide text-muted">This week</h2>
            <ul className="space-y-1 text-sm">
                {week.map((d) => (
                    <li key={d.day} className={`flex justify-between rounded-lg px-3 py-2 ${d.day === today.day ? 'bg-surface-2 text-amber' : 'bg-surface text-muted'}`}>
                        <span>{DAYS[d.day]} · {d.name}</span><span>{d.text}</span>
                    </li>
                ))}
            </ul>
            {open && <BattleReplay log={open} onClose={() => setOpen(null)} />}
        </GameLayout>
    );
}
