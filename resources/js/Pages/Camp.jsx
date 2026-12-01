import { Head, Link, router, usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { soundEnabled, startAmbient, stopAmbient } from '../sound';
import { Button } from '../Components/ui';
import GameLayout from '../Layouts/GameLayout';
import { Amount } from '../Components/Icon';
import { CampScene } from '../Components/Scenes';

export default function Camp({ depth, offline, quests, squadPower, squadSize }) {
    const { auth } = usePage().props;
    useEffect(() => {
        const sync = () => (soundEnabled() ? startAmbient() : stopAmbient());
        sync();
        window.addEventListener('depthward:sound', sync);
        return () => { window.removeEventListener('depthward:sound', sync); stopAmbient(); };
    }, []);
    return (
        <GameLayout>
            <Head title="Camp" />
            {offline.gold > 0 && (
                <div role="dialog" aria-modal="true" aria-label="While you were away" className="fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-4">
                    <div className="w-full max-w-sm rounded-2xl bg-surface p-6 text-center">
                        <h2 className="font-display text-2xl text-amber">While you were away</h2>
                        <p className="mt-2 text-sm text-muted">{Math.floor(offline.minutes / 60)}h {offline.minutes % 60}m of descent earned</p>
                        <p className="my-4 text-3xl"><Amount icon="gold" value={offline.gold} size={28} /></p>
                        <Button className="w-full" onClick={() => router.post('/offline/claim', {}, { preserveScroll: true })}>Collect</Button>
                    </div>
                </div>
            )}
            <div className="flex items-center justify-between">
                <h1 className="font-display text-2xl text-amber">Camp</h1>
            </div>
            <div className="relative mt-4 overflow-hidden rounded-2xl">
                <CampScene className="h-48 w-full" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-bg/95 via-bg/60 to-transparent p-4">
                    <div>
                        <p className="text-xs uppercase tracking-widest text-muted">Current depth</p>
                        <p className="font-display text-5xl leading-none">{depth}</p>
                    </div>
                    <Link href="/descent" className="inline-flex min-h-11 items-center rounded-lg bg-amber px-8 font-semibold text-bg no-underline">Descend</Link>
                </div>
            </div>
            <div className="mt-4 rounded-2xl bg-surface p-4">
                <p className="text-sm text-muted">Squad power</p>
                <p className="text-2xl">{squadPower} <span className="text-sm text-muted">· {squadSize}/5 heroes</span></p>
                <Link href="/squad" className="text-sm">Edit squad</Link>
            </div>
            <section className="mt-4 rounded-2xl bg-surface p-4">
                <h2 className="font-display text-lg">Daily quests</h2>
                <ul className="mt-2 space-y-2">
                    {quests.map((q) => (
                        <li key={q.key} className="flex items-center justify-between gap-2 text-sm">
                            <span className={q.claimed ? 'text-muted line-through' : ''}>{q.name} <span className="text-xs text-muted">({q.progress}/{q.goal})</span></span>
                            {q.claimed ? <span className="text-xs text-abyss-2">✓</span> : (
                                <Button className="!min-h-9 !px-3 text-xs" disabled={q.progress < q.goal} onClick={() => router.post(`/quests/${q.key}/claim`, {}, { preserveScroll: true })}><Amount icon={q.reward.icon} value={q.reward.amount} color="#07080D" size={12} /></Button>
                            )}
                        </li>
                    ))}
                </ul>
            </section>
            {!auth.user.verified && (
                <p className="mt-4 rounded-lg bg-surface p-4 text-sm">
                    Confirm your email before your first purchase.{' '}
                    <Link href="/email/resend" method="post" as="button" className="text-amber underline">Resend</Link>
                </p>
            )}
            <div className="mt-4 grid grid-cols-2 gap-3">
                <Link href="/abyss" className="flex min-h-11 items-center justify-center rounded-lg bg-surface text-sm no-underline">The Abyss</Link>
                <Link href="/season" className="flex min-h-11 items-center justify-center rounded-lg bg-surface text-sm no-underline">Season</Link>
            </div>
            <div className="mt-6 flex gap-3">
                <Link href="/profile" className="inline-flex min-h-11 items-center rounded-lg border border-surface-2 px-6 no-underline">Profile</Link>
                <Button variant="ghost" onClick={() => router.post('/logout')}>Log out</Button>
            </div>
        </GameLayout>
    );
}
