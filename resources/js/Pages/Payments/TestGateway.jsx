import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { ShopArt } from '../../Components/shop/ShopArt';
import { LogoMark } from '../../Components/Logo';
import { Shell } from '../../Components/ui';
import { money } from '../../money';

/** Posts a signed gateway notification, the same way a real provider would call back. */
function Callback({ data, onSubmit, children, className }) {
    return (
        <form method="post" action="/payments/callback" onSubmit={onSubmit}>
            {Object.entries(data).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
            {children(className)}
        </form>
    );
}

// Simulated checkout, used only with PAYMENT_DRIVER=test.
export default function TestGateway({ order, paid, failed }) {
    const { company } = usePage().props;
    const [sending, setSending] = useState(null);
    const total = money(order.amount, order.currency);

    return (
        <Shell>
            <Head title="Test checkout" />
            <div className="w-full max-w-md pb-12">
                <p className="flex items-center justify-center gap-2 rounded-t-2xl border border-b-0 border-abyss-2/40 bg-abyss-2/15 px-3 py-2 text-center text-sm font-semibold text-abyss-2">
                    <span aria-hidden className="size-2 animate-pulse rounded-full bg-abyss-2" />
                    Test checkout: no real money is charged
                </p>
                <div className="rounded-b-2xl border border-surface-2 bg-surface p-5 sm:p-6">
                    <h1 className="font-display text-2xl">Checkout</h1>
                    <div className="mt-4 flex items-center gap-4 rounded-xl bg-bg/60 p-3">
                        <ShopArt product={order.key} size={72} eager className="size-18 shrink-0" />
                        <div className="min-w-0 flex-1">
                            <p className="font-semibold">{order.product}</p>
                            <p className="text-xs text-muted">Order {order.number}</p>
                        </div>
                        <p className="font-display text-xl">{total}</p>
                    </div>

                    {/* A pretend card, so the page reads like a checkout without asking for card details. */}
                    <div aria-label="Test card ending in 4242" role="img" className="relative mt-5 aspect-[1.586] w-full overflow-hidden rounded-2xl p-5 text-text shadow-[0_18px_40px_rgba(0,0,0,0.5)]"
                        style={{ background: 'linear-gradient(135deg, #1b1e2a 0%, #2a1f4d 55%, #0e3a46 100%)' }}>
                        <div aria-hidden className="summon-shimmer absolute inset-y-0 left-0" />
                        <div className="flex items-start justify-between">
                            <LogoMark className="size-9" />
                            <span className="rounded-md border border-abyss-2/50 px-2 py-0.5 text-[11px] font-bold text-abyss-2">TEST</span>
                        </div>
                        <div aria-hidden className="mt-5 h-8 w-11 rounded-md bg-gradient-to-br from-[#ffe7b0] to-[#a06c22] opacity-90" />
                        <p className="mt-4 font-display text-lg tracking-[0.2em] tabular-nums sm:text-xl">4242 4242 4242 4242</p>
                        <div className="mt-2 flex justify-between text-xs text-text/70"><span>Depthward test card</span><span>12 / 34</span></div>
                    </div>

                    <dl className="mt-5 space-y-1.5 text-sm">
                        <div className="flex justify-between"><dt className="text-muted">Merchant</dt><dd>{company.name}</dd></div>
                        <div className="flex justify-between"><dt className="text-muted">Item</dt><dd>{order.product}</dd></div>
                        <div className="flex justify-between border-t border-surface-2 pt-2 text-lg"><dt className="text-muted">Total</dt><dd className="font-semibold">{total}</dd></div>
                    </dl>

                    <div className="mt-6 space-y-3">
                        <Callback data={paid} onSubmit={() => setSending('paid')} className="min-h-12 w-full rounded-xl bg-amber font-semibold text-bg disabled:opacity-60">
                            {(c) => <button className={c} disabled={!!sending}>{sending === 'paid' ? 'Processing…' : `Pay ${total}`}</button>}
                        </Callback>
                        <Callback data={failed} onSubmit={() => setSending('failed')} className="min-h-11 w-full rounded-xl border border-surface-2 text-sm text-muted hover:text-text disabled:opacity-60">
                            {(c) => <button className={c} disabled={!!sending}>Simulate a declined card</button>}
                        </Callback>
                    </div>
                    <p className="mt-4 text-center text-xs text-muted">Paying here adds the items to your account and sends a receipt, exactly as a real payment would. <Link href="/shop">Back to the shop</Link></p>
                </div>
            </div>
        </Shell>
    );
}
