import { Link } from '@inertiajs/react';
import { useState } from 'react';
import HeroArt from '../HeroArt';
import { CLASS_LABEL, FACTION_LABEL, RARITY } from '../HeroTile';
import SummonReveal from '../SummonReveal';
import SummonStone from './SummonStone';

/** Rolls a rarity by the game's weights, then a hero of that rarity. */
function roll({ rates, pool }) {
    const total = Object.values(rates).reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    const rarity = Object.keys(rates).find((k) => (r -= rates[k]) < 0) ?? 'common';
    const options = pool.filter((h) => h.rarity === rarity);
    const hero = options[Math.floor(Math.random() * options.length)] ?? pool[0];
    return { ...hero, new: true };
}

/** "Break the stone": a preview summon with the real rates, played with the game's own reveal. */
export default function TrialSummon({ summon, playHref, cta, title, text }) {
    const [hot, setHot] = useState(false);
    const [revealing, setRevealing] = useState(null);
    const [hero, setHero] = useState(null);
    const pull = () => setRevealing(roll(summon));
    const done = () => { setHero(revealing); setRevealing(null); };

    return (
        <div className="relative">
            {!hero ? (
                <>
                    <button type="button" onClick={pull} onMouseEnter={() => setHot(true)} onMouseLeave={() => setHot(false)} onFocus={() => setHot(true)} onBlur={() => setHot(false)}
                        aria-label="Break the summon stone" className="mx-auto block rounded-full transition-transform duration-300 hover:scale-105">
                        <SummonStone hot={hot} />
                    </button>
                    <h2 className="mt-6 font-display text-3xl">{title}</h2>
                    <p className="mx-auto mt-2 max-w-sm text-muted">{text}</p>
                    <button type="button" onClick={pull} className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-amber px-10 text-lg font-semibold text-bg">Break the stone</button>
                </>
            ) : (
                <>
                    <div className="mx-auto w-44 overflow-hidden rounded-xl" style={{ border: `1px solid ${RARITY[hero.rarity]}`, boxShadow: `0 0 30px ${RARITY[hero.rarity]}66` }}>
                        <HeroArt hero={hero} variant="full" alt={`${hero.name}, ${CLASS_LABEL[hero.class]}`} className="aspect-[200/260] w-full" />
                    </div>
                    <h2 className="mt-5 font-display text-3xl" style={{ color: RARITY[hero.rarity] }}>{hero.name}</h2>
                    <p className="text-sm capitalize text-muted">{hero.rarity} · {CLASS_LABEL[hero.class]} · {FACTION_LABEL[hero.faction]}</p>
                    <p className="mx-auto mt-3 max-w-sm text-muted">This was a preview with the game's real drop rates. In the game, your first summon is free.</p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                        <Link href={playHref} className="inline-flex min-h-11 items-center rounded-lg bg-amber px-10 text-lg font-semibold text-bg no-underline">{cta}</Link>
                        <button type="button" onClick={pull} className="min-h-11 rounded-lg border border-surface-2 px-6 font-semibold hover:bg-surface-2">Try again</button>
                    </div>
                </>
            )}
            {revealing && <SummonReveal results={[revealing]} onClose={done} />}
        </div>
    );
}
