import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import BattleReplay from '../Components/BattleReplay';
import ModeTabs from '../Components/ModeTabs';
import { Button } from '../Components/ui';
import GameLayout from '../Layouts/GameLayout';
import { Amount } from '../Components/Icon';
import { TowerScene } from '../Components/Scenes';

export default function Tower({ cleared, floors, squadPower, squadSize }) {
    const { errors } = usePage().props;
    const [open, setOpen] = useState(null);
    const [busy, setBusy] = useState(false);
    const fight = () => router.post('/tower/fight', {}, {
        preserveScroll: true, onStart: () => setBusy(true), onFinish: () => setBusy(false),
        onSuccess: (page) => setOpen(page.props.flash.battle),
    });
    return (
        <GameLayout>
            <Head title="Tower of Trials" />
            <ModeTabs />
            <div className="relative mb-3 overflow-hidden rounded-2xl">
                <TowerScene className="h-32 w-full" />
                <h1 className="absolute bottom-3 left-4 font-display text-2xl text-amber drop-shadow">Tower of Trials</h1>
            </div>
            <p className="mt-1 text-sm text-muted">No energy, no upper floor. Each floor has fixed rules; the first clear pays runes (skills). Squad power {squadPower} · <Link href="/squad">Edit</Link></p>
            <p className="mt-2 text-sm">Cleared floors: <b>{cleared}</b></p>
            {errors.tower && <p role="alert" className="mt-2 text-sm text-danger">{errors.tower}</p>}
            <ol className="mt-4 flex flex-col-reverse gap-2">
                {floors.map((f, i) => (
                    <li key={f.floor} className={`rounded-xl p-3 ${i === 0 ? 'bg-surface-2 ring-1 ring-amber' : 'bg-surface opacity-50'}`}>
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <p className="font-semibold">Floor {f.floor} · {f.rule}</p>
                                <p className="text-xs text-muted">{f.text} · enemy power {f.power}</p>
                                <p className="flex items-center gap-2 text-xs text-abyss-2">Reward: <Amount icon="rune" value={f.reward.runes} size={12} />{f.reward.crystals > 0 && <Amount icon="crystal" value={f.reward.crystals} size={12} />}</p>
                            </div>
                            {i === 0 && <Button className="!px-5" disabled={busy || !squadSize} onClick={fight}>Fight</Button>}
                        </div>
                    </li>
                ))}
            </ol>
            {open && <BattleReplay log={open} onClose={() => setOpen(null)} />}
        </GameLayout>
    );
}
