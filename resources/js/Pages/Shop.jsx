import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { ShopScene } from '../Components/Scenes';
import { Button } from '../Components/ui';
import { money } from '../money';
import GameLayout from '../Layouts/GameLayout';
import { Amount } from '../Components/Icon';

const GROUPS = [['starter', 'Starter'], ['premium', 'Premium'], ['season', 'Season'], ['breakthrough', 'Breakthrough'], ['crystals', 'Crystals']];

export default function Shop({ products, currency, comingSoon, premiumUntil, dailyAvailable, dailyCrystals, emailVerified, paymentsOpen = true }) {
    const { company } = usePage().props;
    const { errors } = usePage().props;
    const [confirm, setConfirm] = useState(null);
    const [busy, setBusy] = useState(false);
    const pay = () => router.post('/shop/buy', { product: confirm.key }, { onStart: () => setBusy(true), onFinish: () => { setBusy(false); setConfirm(null); } });

    return (
        <GameLayout>
            <Head title="Shop" />
            <div className="relative overflow-hidden rounded-2xl">
                <ShopScene className="h-32 w-full" />
                <h1 className="absolute bottom-3 left-4 font-display text-2xl text-amber drop-shadow">Shop</h1>
            </div>
            {!paymentsOpen && <p className="mt-3 rounded-lg bg-surface p-3 text-sm text-amber">Purchases are not open yet. Everything in the game can still be earned for free.</p>}
            {!emailVerified && <p className="mt-3 rounded-lg bg-surface p-3 text-sm text-danger">Confirm your email to enable purchases. Check your inbox for the Welcome email.</p>}
            {errors.product && <p role="alert" className="mt-3 text-sm text-danger">{errors.product}</p>}

            {GROUPS.map(([g, title]) => (
                <section key={g} className="mt-6">
                    <h2 className="mb-2 text-sm uppercase tracking-wide text-muted">{title}</h2>
                    {g === 'premium' && premiumUntil && (
                        <div className="mb-2 rounded-xl bg-surface p-3 text-sm">
                            Premium active until {new Date(premiumUntil).toLocaleDateString()}.
                            <Button className="ml-3 !min-h-9 !px-4 text-sm" disabled={!dailyAvailable} onClick={() => router.post('/shop/daily', {}, { preserveScroll: true })}>
                                {dailyAvailable ? <>Collect <Amount icon="crystal" value={dailyCrystals} /></> : 'Collected today'}
                            </Button>
                        </div>
                    )}
                    <div className="grid gap-2 sm:grid-cols-2">
                        {products.filter((p) => p.group === g).map((p) => (
                            <div key={p.key} className="flex flex-col rounded-xl bg-surface p-4">
                                <p className="font-semibold">{p.name}</p>
                                <ul className="mt-1 flex-1 text-sm text-muted">{p.contents.map((c) => <li key={c}>• {c}</li>)}</ul>
                                <Button className="mt-3" disabled={!!p.disabled || !emailVerified || !paymentsOpen} onClick={() => setConfirm(p)}>{p.disabled ?? money(p.price, currency)}</Button>
                            </div>
                        ))}
                    </div>
                </section>
            ))}

            {comingSoon.length > 0 && <section className="mt-6">
                <h2 className="mb-2 text-sm uppercase tracking-wide text-muted">Coming soon</h2>
                {comingSoon.map((n) => <div key={n} className="rounded-xl bg-surface p-4 text-muted/60">{n}</div>)}
            </section>}

            <p className="mt-6 text-xs text-muted">Crystals are a virtual in-game item. They cannot be withdrawn, exchanged for money or transferred to another player. Purchase history is in your <a href="/profile">profile</a>. <a href="/refund" target="_blank" rel="noopener">Refund policy</a>.</p>

            {confirm && (
                <div role="dialog" aria-modal="true" aria-label="Confirm purchase" className="fixed inset-0 z-30 flex items-end justify-center bg-black/70 sm:items-center">
                    <div className="w-full max-w-md rounded-t-2xl bg-surface p-5 sm:rounded-2xl">
                        <h2 className="font-display text-xl text-amber">Confirm purchase</h2>
                        <p className="mt-2 font-semibold">{confirm.name}</p>
                        <ul className="text-sm text-muted">{confirm.contents.map((c) => <li key={c}>• {c}</li>)}</ul>
                        <p className="mt-3 text-2xl">{money(confirm.price, currency)}</p>
                        <p className="mt-1 text-xs text-muted">Sold by {company.name}, {company.address}. You will be taken to the payment page.</p>
                        <div className="mt-4 flex gap-3">
                            <Button variant="ghost" onClick={() => setConfirm(null)}>Cancel</Button>
                            <Button className="flex-1" disabled={busy} onClick={pay}>Pay {money(confirm.price, currency)}</Button>
                        </div>
                    </div>
                </div>
            )}
        </GameLayout>
    );
}
