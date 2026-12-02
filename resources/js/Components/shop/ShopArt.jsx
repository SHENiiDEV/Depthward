import { useEffect } from 'react';
import { sfx } from '../../sound';

const ART = { starter: 'starter', premium_30: 'premium', season_pass: 'season', breakthrough_s: 'breakthrough', breakthrough_l: 'breakthrough', custom: 'breakthrough' };

/** Painted art for a shop product (transparent webp, 384px square). */
export function ShopArt({ product, className = '', size = 160, eager = false }) {
    const name = ART[product] ?? product;
    return <img src={`/art/shop/${name}.webp`} alt="" width={size} height={size} loading={eager ? 'eager' : 'lazy'} decoding="async" className={`select-none object-contain ${className}`} draggable={false} />;
}

/** Shown after a paid order: the item rises out of a burst of light, then the list of what was added. */
export function PurchaseCelebration({ purchase, onClose }) {
    useEffect(() => {
        sfx.boom();
        const t = setTimeout(() => sfx.reward(), 450);
        const onKey = (e) => e.key === 'Escape' && onClose();
        addEventListener('keydown', onKey);
        return () => { clearTimeout(t); removeEventListener('keydown', onKey); };
    }, [onClose]);

    return (
        <div role="dialog" aria-modal="true" aria-labelledby="purchase-title" className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
            <div className="summon-whiteout" aria-hidden />
            <div className="summon-rise relative w-full max-w-sm overflow-hidden rounded-3xl border border-amber/40 bg-surface p-6 text-center shadow-[0_0_60px_rgba(232,180,90,0.25)]">
                <div aria-hidden className="summon-rays pointer-events-none absolute left-1/2 top-28 size-[34rem] opacity-40"
                    style={{ background: 'repeating-conic-gradient(from 0deg, rgba(232,180,90,0.5) 0deg 6deg, transparent 6deg 20deg)' }} />
                <div className="relative mx-auto size-44">
                    <span className="summon-wave border-amber" aria-hidden />
                    <ShopArt product={purchase.key} size={176} eager className="summon-float relative size-44 drop-shadow-[0_0_28px_rgba(232,180,90,0.55)]" />
                </div>
                <p className="relative mt-3 text-sm text-amber">Order {purchase.number}</p>
                <h2 id="purchase-title" className="relative mt-1 font-display text-2xl">{purchase.name} is yours</h2>
                <ul className="relative mt-4 space-y-1.5 text-left">
                    {purchase.contents.map((c, i) => (
                        <li key={c} className="summon-deal flex gap-2 rounded-lg bg-bg/70 px-3 py-2 text-sm" style={{ animationDelay: `${0.5 + i * 0.12}s` }}>
                            <span aria-hidden className="text-amber">+</span>{c}
                        </li>
                    ))}
                </ul>
                <p className="relative mt-4 text-xs text-muted">Everything is already on your account. A receipt is on its way to your email.</p>
                <button type="button" autoFocus onClick={onClose} className="relative mt-5 min-h-12 w-full rounded-xl bg-amber font-semibold text-bg">Continue</button>
            </div>
        </div>
    );
}
