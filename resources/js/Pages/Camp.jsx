import { Head, Link, router, usePage } from '@inertiajs/react';
import { Button } from '../Components/ui';
import GameLayout from '../Layouts/GameLayout';

export default function Camp({ depth, gold, squadPower, squadSize }) {
    const { auth } = usePage().props;
    return (
        <GameLayout>
            <Head title="Camp" />
            <div className="flex items-center justify-between">
                <h1 className="font-display text-2xl text-amber">Camp</h1>
                <p className="text-sm text-muted">Gold <b className="text-text">{gold}</b></p>
            </div>
            <div className="mt-6 rounded-2xl bg-surface p-6 text-center">
                <p className="text-sm text-muted">Current depth</p>
                <p className="font-display text-6xl">{depth}</p>
                <Link href="/descent" className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-amber px-10 font-semibold text-bg no-underline">Descend</Link>
            </div>
            <div className="mt-4 rounded-2xl bg-surface p-4">
                <p className="text-sm text-muted">Squad power</p>
                <p className="text-2xl">{squadPower} <span className="text-sm text-muted">· {squadSize}/5 heroes</span></p>
                <Link href="/squad" className="text-sm">Edit squad</Link>
            </div>
            {!auth.user.verified && (
                <p className="mt-4 rounded-lg bg-surface p-4 text-sm">
                    Confirm your email before your first purchase.{' '}
                    <Link href="/email/resend" method="post" as="button" className="text-amber underline">Resend</Link>
                </p>
            )}
            <Button variant="ghost" className="mt-6" onClick={() => router.post('/logout')}>Log out</Button>
        </GameLayout>
    );
}
