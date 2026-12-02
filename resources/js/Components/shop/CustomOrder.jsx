import { useState } from 'react';
import Icon from '../Icon';
import { money } from '../../money';

const ICON = { crystals: 'crystal', gold: 'gold', scrolls: 'scroll', runes: 'rune' };
const NOUN = { crystals: 'crystals', gold: 'gold', scrolls: 'summon scrolls', runes: 'runes' };

/** What a custom order delivers, worded like the contents of the bundles. */
export const customContents = (items, steps) =>
    items.filter((i) => steps[i.key] > 0).map((i) => `${(steps[i.key] * i.per).toLocaleString('en')} ${NOUN[i.key]}`);

export const customTotal = (items, steps) => items.reduce((sum, i) => sum + (steps[i.key] || 0) * i.cents, 0);

function Row({ item, value, onChange, currency }) {
    const amount = value * item.per;
    const set = (v) => onChange(Math.max(0, Math.min(item.max, v)));
    // Crystals, scrolls and runes are typed as the amount itself; gold changes in steps of ten fights.
    const typed = item.key !== 'gold';
    const quick = item.key === 'crystals' ? [10, 50, 100] : item.key === 'gold' ? [1, 5] : [1, 5, 10];

    return (
        <li className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
            <span className="grid size-10 place-items-center rounded-xl bg-bg/70"><Icon name={ICON[item.key]} size={22} /></span>
            <div className="min-w-0">
                <p className="font-semibold">{item.label}</p>
                <p className="text-xs text-muted">{item.key === 'gold'
                    ? `${money(item.cents, currency)} per 10 won fights at your depth (${item.per.toLocaleString('en')} gold)`
                    : item.per === 1 ? `${money(item.cents, currency)} each` : `${money(item.cents, currency)} per ${item.per}`}</p>
            </div>
            <div className="col-span-2 flex items-center gap-2 sm:col-span-1">
                <button type="button" onClick={() => set(value - 1)} disabled={value === 0} aria-label={`Fewer ${NOUN[item.key]}`}
                    className="grid size-10 place-items-center rounded-lg border border-surface-2 text-lg disabled:opacity-40">−</button>
                {typed ? (
                    <input type="number" inputMode="numeric" min={0} max={item.max * item.per} step={item.per} value={amount || ''} placeholder="0"
                        aria-label={`Number of ${NOUN[item.key]}`}
                        onChange={(e) => set(Math.round((Number(e.target.value) || 0) / item.per))}
                        className="h-10 w-24 rounded-lg border border-surface-2 bg-bg/70 text-center font-semibold tabular-nums focus:border-amber focus:outline-none" />
                ) : (
                    <output className="grid h-10 w-24 place-items-center rounded-lg border border-surface-2 bg-bg/70 font-semibold tabular-nums">{amount.toLocaleString('en')}</output>
                )}
                <button type="button" onClick={() => set(value + 1)} disabled={value >= item.max} aria-label={`More ${NOUN[item.key]}`}
                    className="grid size-10 place-items-center rounded-lg border border-surface-2 text-lg disabled:opacity-40">+</button>
                <span className="hidden gap-1 min-[420px]:flex sm:hidden lg:flex">
                    {quick.map((q) => (
                        <button key={q} type="button" onClick={() => set(value + q)} className="h-10 rounded-lg px-2 text-xs text-amber hover:bg-amber/10">+{(q * item.per).toLocaleString('en')}</button>
                    ))}
                </span>
            </div>
        </li>
    );
}

/** Build an order from single items: any amount of crystals, plus gold, scrolls and runes. */
export default function CustomOrder({ custom, currency, blocked, onBuy }) {
    const [steps, setSteps] = useState({});
    const total = customTotal(custom.items, steps);
    const contents = customContents(custom.items, steps);
    const tooSmall = total > 0 && total < custom.minTotal;

    return (
        <section aria-labelledby="custom-title" className="rounded-2xl border border-amber/25 bg-surface p-4 sm:p-5">
            <ul className="divide-y divide-surface-2">
                {custom.items.map((item) => (
                    <Row key={item.key} item={item} value={steps[item.key] || 0} currency={currency} onChange={(v) => setSteps((s) => ({ ...s, [item.key]: v }))} />
                ))}
            </ul>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-surface-2 pt-4">
                <div className="min-w-0">
                    <p className="text-xs text-muted">{contents.length ? contents.join(' + ') : 'Nothing chosen yet'}</p>
                    <p className="font-display text-2xl" aria-live="polite">{money(total, currency)}</p>
                    {tooSmall && <p className="text-xs text-amber">The smallest order is {money(custom.minTotal, currency)}.</p>}
                </div>
                <div className="flex gap-2">
                    {total > 0 && <button type="button" onClick={() => setSteps({})} className="min-h-11 rounded-xl px-4 text-sm text-muted hover:text-text">Clear</button>}
                    <button type="button" disabled={blocked || total < custom.minTotal}
                        onClick={() => onBuy({ key: 'custom', name: 'Custom order', price: total, contents, items: steps })}
                        className="min-h-11 rounded-xl bg-amber px-6 font-semibold text-bg disabled:cursor-not-allowed disabled:opacity-45">
                        {total > 0 ? `Buy for ${money(total, currency)}` : 'Buy'}
                    </button>
                </div>
            </div>
            <p className="mt-3 text-xs text-muted">Bundles above give more for the same money. Single items suit an exact amount.</p>
        </section>
    );
}
