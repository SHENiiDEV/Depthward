import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { AbyssScene } from '../Components/Scenes';
import { Button } from '../Components/ui';
import GameLayout from '../Layouts/GameLayout';
import { Amount } from '../Components/Icon';

export default function Abyss({ shards, rebirths, maxDepth, depth, minDepth, canRebirth, projectedShards, upgrades }) {
    const { errors } = usePage().props;
    const [confirm, setConfirm] = useState(false);
    return (
        <GameLayout>
            <Head title="The Abyss" />
            <div className="relative overflow-hidden rounded-2xl">
                <AbyssScene className="h-32 w-full" />
                <h1 className="absolute bottom-3 left-4 font-display text-2xl text-amber drop-shadow">The Abyss</h1>
            </div>
            <div className="mt-3 rounded-2xl bg-surface p-4">
                <p className="text-sm text-muted">Abyss Shards</p>
                <p className="font-display text-4xl"><Amount icon="shard" value={shards} size={30} /></p>
                <p className="mt-1 text-xs text-muted">Rebirths {rebirths} · deepest floor ever {maxDepth} · current depth {depth}</p>
            </div>

            <section className="mt-4 rounded-2xl bg-surface p-4">
                <h2 className="font-display text-lg">Rebirth</h2>
                <p className="mt-1 text-sm text-muted">From floor {minDepth} you can start the descent over. Depth resets; your heroes, gear and collection stay. You gain Abyss Shards for permanent account bonuses.</p>
                {canRebirth ? (
                    <Button className="mt-3 w-full" onClick={() => setConfirm(true)}>Be reborn · +{projectedShards} shards</Button>
                ) : (
                    <p className="mt-2 text-sm">Reach floor {minDepth} (now {depth}).</p>
                )}
                {errors.rebirth && <p role="alert" className="mt-2 text-sm text-danger">{errors.rebirth}</p>}
            </section>

            <h2 className="mb-2 mt-6 font-display text-lg">Permanent bonuses</h2>
            {errors.abyss && <p role="alert" className="mb-2 text-sm text-danger">{errors.abyss}</p>}
            <ul className="space-y-2">
                {upgrades.map((u) => (
                    <li key={u.key} className="flex items-center justify-between gap-3 rounded-xl bg-surface p-3">
                        <div>
                            <p className="font-semibold">{u.name} <span className="text-xs font-normal text-muted">Lv {u.level}/{u.max}</span></p>
                            <p className="text-xs text-muted">{u.text}</p>
                        </div>
                        <Button className="!min-h-10 !px-4" disabled={u.level >= u.max || shards < u.cost} onClick={() => router.post('/abyss/upgrade', { upgrade: u.key }, { preserveScroll: true })}>
                            {u.level >= u.max ? 'Max' : <Amount icon="shard" value={u.cost} />}
                        </Button>
                    </li>
                ))}
            </ul>

            {confirm && (
                <div role="dialog" aria-modal="true" aria-label="Confirm rebirth" className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-4">
                    <div className="w-full max-w-sm rounded-2xl bg-surface p-5">
                        <h2 className="font-display text-xl text-amber">Be reborn?</h2>
                        <p className="mt-2 text-sm text-muted">Your depth ({depth}) returns to 0. You receive <b className="text-text">{projectedShards}</b> Abyss Shards. Heroes, equipment, gold and the Tower are kept.</p>
                        <div className="mt-4 flex gap-3">
                            <Button variant="ghost" onClick={() => setConfirm(false)}>Cancel</Button>
                            <Button className="flex-1" onClick={() => router.post('/abyss/rebirth', {}, { onFinish: () => setConfirm(false) })}>Rebirth</Button>
                        </div>
                    </div>
                </div>
            )}
        </GameLayout>
    );
}
