import { Head, Link, router, usePage } from '@inertiajs/react';
import { Button, Shell } from '../Components/ui';

// Stage 1 placeholder for the main camp screen.
export default function Camp() {
    const { auth } = usePage().props;
    return (
        <Shell>
            <Head title="Camp" />
            <h1 className="font-display text-3xl text-amber">Welcome, {auth.user.name}</h1>
            <p className="mt-2 text-muted">Depth 0 — the descent begins in the next stage.</p>
            {!auth.user.verified && (
                <p className="mt-6 max-w-md rounded-lg bg-surface p-4 text-sm">
                    Please confirm your email — it is required before your first purchase.{' '}
                    <Link href="/email/resend" method="post" as="button" className="text-amber underline">Resend</Link>
                </p>
            )}
            <Button variant="ghost" className="mt-8" onClick={() => router.post('/logout')}>Log out</Button>
        </Shell>
    );
}
