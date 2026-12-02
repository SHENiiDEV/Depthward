import { Head, router, usePage } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import { ShopScene } from '../Components/Scenes';
import { ShopArt, PurchaseCelebration } from '../Components/shop/ShopArt';
import CustomOrder from '../Components/shop/CustomOrder';
import { money } from '../money';
import GameLayout from '../Layouts/GameLayout';
import Icon, { Amount } from '../Components/Icon';

/** Crystals per cent, so every tier can be compared with the smallest one. */
const rate = (p) => p.crystals / p.price;

function BuyButton({ product, currency, blocked, onBuy, className = '', tone = 'amber' }) {
    const tones = {
        amber: 'bg-amber text-bg hover:brightness-110',
        cyan: 'bg-abyss-2 text-bg hover:brightness-110',
        ghost: 'border border-amber/50 text-amber hover:bg-amber/10',
    };
    const label = product.disabled ?? money(product.price, currency);
    return (
        <button type="button" disabled={!!product.disabled || blocked} onClick={() => onBuy(product)}
            className={`min-h-11 rounded-xl px-5 font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 ${tones[tone]} ${className}`}
            aria-label={product.disabled ? `${product.name}: ${product.disabled}` : `Buy ${product.name} for ${label}`}>
            {label}
        </button>
    );
}

function SectionTitle({ title, children, id }) {
    return (
        <div className="mb-3 mt-9 flex items-end justify-between gap-3">
            <h2 id={id} className="font-display text-xl">{title}</h2>
            {children && <p className="text-right text-xs text-muted">{children}</p>}
        </div>
    );
}

/** The one-time pack, shown big while the player can still buy it. */
function StarterOffer({ product, currency, blocked, onBuy }) {
    return (
        <section aria-labelledby="starter-title" className="relative mt-5 overflow-hidden rounded-3xl p-px"
            style={{ background: 'linear-gradient(135deg, #A855F7, #E8B45A 55%, #6C4BFF)' }}>
            <div className="relative grid grid-cols-[minmax(0,1fr)_8.5rem] items-center gap-3 rounded-[calc(1.5rem-1px)] bg-surface p-5 sm:grid-cols-[minmax(0,1fr)_11rem] sm:p-6"
                style={{ backgroundImage: 'radial-gradient(circle at 85% 40%, rgba(168,85,247,0.28), transparent 60%)' }}>
                <div>
                    <p className="text-xs font-semibold text-[#c79bff]">One per account</p>
                    <h2 id="starter-title" className="mt-1 font-display text-2xl text-amber sm:text-3xl">{product.name}</h2>
                    <ul className="mt-3 space-y-1.5 text-sm">
                        {product.contents.map((c) => <li key={c} className="flex gap-2"><span aria-hidden className="text-amber">◆</span>{c}</li>)}
                    </ul>
                    <BuyButton product={product} currency={currency} blocked={blocked} onBuy={onBuy} className="mt-5 w-full sm:w-auto sm:px-10" />
                </div>
                <ShopArt product="starter" size={176} eager className="summon-float h-auto w-full drop-shadow-[0_0_24px_rgba(168,85,247,0.55)]" />
            </div>
        </section>
    );
}

function Membership({ product, currency, blocked, onBuy, art, accent, glow, term, perks, children }) {
    return (
        <article className="relative flex flex-col overflow-hidden rounded-2xl border bg-surface p-5" style={{ borderColor: `${accent}55`, backgroundImage: `radial-gradient(circle at 50% 0%, ${glow}, transparent 65%)` }}>
            <ShopArt product={art} size={112} className="mx-auto size-28 drop-shadow-[0_0_18px_rgba(232,180,90,0.4)]" />
            <h3 className="mt-2 text-center font-display text-xl" style={{ color: accent }}>{product.name.replace(/ \(.*\)/, '')}</h3>
            <p className="text-center text-xs text-muted">{term}</p>
            <ul className="mt-4 flex-1 space-y-2 text-sm">
                {perks.map((p) => <li key={p} className="flex gap-2"><span aria-hidden style={{ color: accent }}>✓</span><span>{p}</span></li>)}
            </ul>
            {children}
            <BuyButton product={product} currency={currency} blocked={blocked} onBuy={onBuy} className="mt-5 w-full" tone="ghost" />
        </article>
    );
}

function CrystalTier({ product, currency, blocked, onBuy, bonus, best }) {
    return (
        <li className={`relative flex flex-col items-center rounded-2xl bg-surface px-3 pb-3 pt-4 text-center ${best ? 'ring-2 ring-abyss-2 shadow-[0_0_28px_rgba(34,211,238,0.25)]' : 'ring-1 ring-surface-2'}`}>
            {best && <span className="absolute -top-2.5 rounded-full bg-abyss-2 px-2.5 py-0.5 text-[11px] font-bold text-bg">Best value</span>}
            <ShopArt product={product.key} size={112} className="size-24 drop-shadow-[0_0_14px_rgba(34,211,238,0.35)] sm:size-28" />
            <p className="mt-1 font-display text-2xl leading-none"><Amount icon="crystal" size={16} value={product.crystals.toLocaleString('en')} /></p>
            <p className="mt-1 text-xs text-muted">{product.name}</p>
            <p className={`mt-1 h-4 text-[11px] font-semibold ${bonus > 0 ? 'text-abyss-2' : 'text-transparent'}`}>{bonus > 0 ? `+${bonus}% crystals per ${currency === 'EUR' ? '€' : currency}` : 'base rate'}</p>
            <BuyButton product={product} currency={currency} blocked={blocked} onBuy={onBuy} tone={best ? 'cyan' : 'ghost'} className="mt-3 w-full !px-2" />
        </li>
    );
}

function ConfirmDialog({ product, currency, testMode, busy, onCancel, onPay }) {
    const { company } = usePage().props;
    useEffect(() => {
        const onKey = (e) => e.key === 'Escape' && !busy && onCancel();
        addEventListener('keydown', onKey);
        return () => removeEventListener('keydown', onKey);
    }, [busy, onCancel]);

    return (
        <div role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="fixed inset-0 z-30 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4" onClick={(e) => e.target === e.currentTarget && !busy && onCancel()}>
            <div className="summon-rise w-full max-w-md rounded-t-3xl border border-surface-2 bg-surface p-5 sm:rounded-3xl">
                <div className="flex items-center gap-4">
                    <ShopArt product={product.key} size={96} eager className="size-24 shrink-0" />
                    <div>
                        <h2 id="confirm-title" className="font-display text-xl text-amber">{product.name}</h2>
                        <p className="mt-1 font-display text-3xl">{money(product.price, currency)}</p>
                    </div>
                </div>
                <ul className="mt-4 space-y-1 rounded-xl bg-bg/60 p-3 text-sm">
                    {product.contents.map((c) => <li key={c} className="flex gap-2"><span aria-hidden className="text-amber">+</span>{c}</li>)}
                </ul>
                {testMode && <p className="mt-3 rounded-lg border border-abyss-2/40 bg-abyss-2/10 p-2.5 text-xs text-abyss-2">Test mode: the next page simulates the payment. No money is charged, but the items are really added to your account.</p>}
                <p className="mt-3 text-xs text-muted">Sold by {company.name}, {company.address}. Digital content is delivered immediately, see the <a href="/refund" target="_blank" rel="noopener">refund policy</a>.</p>
                <div className="mt-4 flex gap-3">
                    <button type="button" onClick={onCancel} disabled={busy} className="min-h-12 rounded-xl border border-surface-2 px-5 text-muted hover:text-text">Cancel</button>
                    <button type="button" autoFocus onClick={onPay} disabled={busy} className="min-h-12 flex-1 rounded-xl bg-amber font-semibold text-bg disabled:opacity-60">
                        {busy ? 'Opening payment…' : `Pay ${money(product.price, currency)}`}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function Shop({ products, currency, comingSoon, premiumUntil, dailyAvailable, dailyCrystals, premiumPerks, emailVerified, paymentsOpen = true, testMode = false, custom = null }) {
    const { errors, flash, resources } = usePage().props;
    const [confirm, setConfirm] = useState(null);
    const [busy, setBusy] = useState(false);
    const [purchase, setPurchase] = useState(flash.purchase);
    useEffect(() => setPurchase(flash.purchase), [flash.purchase]);

    const blocked = !emailVerified || !paymentsOpen;
    const by = (key) => products.find((p) => p.key === key);
    const group = (g) => products.filter((p) => p.group === g);
    const pay = () => router.post('/shop/buy', { product: confirm.key, ...(confirm.items ? { items: confirm.items } : {}) }, { onStart: () => setBusy(true), onFinish: () => { setBusy(false); setConfirm(null); } });
    const cancel = useCallback(() => setConfirm(null), []);
    const closeCelebration = useCallback(() => setPurchase(null), []);

    const starter = products.find((p) => p.group === 'starter');
    const premium = group('premium')[0];
    const season = group('season')[0];
    const crystals = group('crystals');
    const baseRate = crystals.length ? rate(crystals[0]) : 0;
    const bonusOf = (p) => Math.round((rate(p) / baseRate - 1) * 100);
    const bestKey = crystals.reduce((best, p) => (!best || rate(p) > rate(best) ? p : best), null)?.key;
    const props = { currency, blocked, onBuy: setConfirm };

    return (
        <GameLayout>
            <Head title="Shop" />
            <div className="relative overflow-hidden rounded-3xl">
                <ShopScene className="h-44 w-full" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-bg via-bg/30 to-transparent" />
                <div className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-3">
                    <div>
                        <h1 className="font-display text-3xl text-amber drop-shadow">Shop</h1>
                        <p className="text-sm text-text/80">Optional extras for the descent</p>
                    </div>
                    {resources && <p className="rounded-full border border-abyss-2/40 bg-bg/70 px-3 py-1.5 text-sm backdrop-blur"><Amount icon="crystal" label="Your crystals" value={<b>{resources.crystals.toLocaleString('en')}</b>} /></p>}
                </div>
            </div>

            {testMode && paymentsOpen && (
                <p className="mt-3 flex items-start gap-2 rounded-xl border border-abyss-2/40 bg-abyss-2/10 p-3 text-sm text-abyss-2">
                    <Icon name="token" size={18} color="#22D3EE" className="mt-0.5" />
                    <span><b>Test mode.</b> Payments are simulated and no money is charged. Purchases really add items to this account.</span>
                </p>
            )}
            {!paymentsOpen && <p className="mt-3 rounded-xl bg-surface p-3 text-sm text-amber">Purchases are not open yet. Please check back soon.</p>}
            {!emailVerified && <p className="mt-3 rounded-xl bg-surface p-3 text-sm text-danger">Confirm your email to enable purchases. Check your inbox for the Welcome email.</p>}
            {errors.product && <p role="alert" className="mt-3 rounded-xl bg-danger/15 p-3 text-sm text-danger">{errors.product}</p>}

            {starter && !starter.disabled && <StarterOffer product={starter} {...props} />}

            <SectionTitle title="Memberships" />
            <div className="grid gap-3 sm:grid-cols-2">
                {premium && (
                    <Membership product={premium} {...props} art="premium_30" accent="#E8B45A" glow="rgba(232,180,90,0.22)" term="30 days, adds to any time left"
                        perks={[`Auto-farm your floor: up to ${premiumPerks.autofarmFights} fights in one go, totals shown at once`, `+${premiumPerks.energyPercent}% energy limit`, `${dailyCrystals} crystals to collect every day`, 'Does not renew by itself']}>
                        {premiumUntil && (
                            <div className="mt-4 rounded-xl bg-bg/70 p-3 text-sm">
                                <p>Active until <b>{new Date(premiumUntil).toLocaleDateString()}</b></p>
                                <button type="button" disabled={!dailyAvailable} onClick={() => router.post('/shop/daily', {}, { preserveScroll: true })}
                                    className="mt-2 min-h-10 w-full rounded-lg bg-amber/90 text-sm font-semibold text-bg disabled:bg-surface-2 disabled:text-muted">
                                    {dailyAvailable ? <>Collect <Amount icon="crystal" value={dailyCrystals} color="#07080D" /></> : 'Collected today'}
                                </button>
                            </div>
                        )}
                    </Membership>
                )}
                {season && (
                    <Membership product={season} {...props} art="season_pass" accent="#F3E3B5" glow="rgba(243,227,181,0.16)" term="For the current season"
                        perks={season.contents[0].split(', ').map((s) => s[0].toUpperCase() + s.slice(1))} />
                )}
            </div>

            <SectionTitle title="Breakthrough packs">Gold scales with the floor you are on</SectionTitle>
            <div className="grid gap-3">
                {group('breakthrough').map((p, i) => (
                    <article key={p.key} className="flex items-center gap-3 rounded-2xl border border-[#A855F7]/30 bg-surface p-4" style={{ backgroundImage: 'radial-gradient(circle at 0% 50%, rgba(168,85,247,0.18), transparent 60%)' }}>
                        <ShopArt product={p.key} size={96} className={`shrink-0 drop-shadow-[0_0_14px_rgba(168,85,247,0.45)] ${i ? 'size-24' : 'size-20'}`} />
                        <div className="min-w-0 flex-1">
                            <h3 className="font-semibold">{p.name}</h3>
                            <ul className="mt-1 text-xs text-muted">{p.contents.map((c) => <li key={c}>{c}</li>)}</ul>
                            <BuyButton product={p} {...props} tone="ghost" className="mt-3 w-full !min-h-10 sm:w-auto sm:px-8" />
                        </div>
                    </article>
                ))}
            </div>

            <SectionTitle title="Crystals">Compared with the {crystals[0]?.name.toLowerCase()}</SectionTitle>
            <ul className="grid grid-cols-2 gap-3 pt-2 sm:grid-cols-3">
                {crystals.map((p) => <CrystalTier key={p.key} product={p} {...props} bonus={bonusOf(p)} best={p.key === bestKey && bonusOf(p) > 0} />)}
            </ul>

            {custom?.items?.length > 0 && (<>
                <SectionTitle id="custom-title" title="Build your own">Any amount, one order</SectionTitle>
                <CustomOrder custom={custom} {...props} />
            </>)}

            {starter?.disabled && <p className="mt-6 flex items-center gap-3 rounded-xl bg-surface p-3 text-sm text-muted"><ShopArt product="starter" size={40} className="size-10 opacity-60" />{starter.name}: already purchased on this account.</p>}

            {comingSoon.length > 0 && <section className="mt-6">
                <SectionTitle title="Coming soon" />
                {comingSoon.map((n) => <div key={n} className="rounded-xl bg-surface p-4 text-muted/60">{n}</div>)}
            </section>}

            <p className="mt-8 text-xs text-muted">Crystals are a virtual in-game item. They cannot be withdrawn, exchanged for money or transferred to another player. Purchase history is in your <a href="/profile">profile</a>. <a href="/refund" target="_blank" rel="noopener">Refund policy</a>.</p>

            {confirm && <ConfirmDialog product={confirm} currency={currency} testMode={testMode} busy={busy} onCancel={cancel} onPay={pay} />}
            {purchase && <PurchaseCelebration purchase={purchase} onClose={closeCelebration} />}
        </GameLayout>
    );
}
