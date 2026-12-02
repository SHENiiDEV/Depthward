import { Link } from '@inertiajs/react';
import { useState } from 'react';
import HeroArt from '../HeroArt';
import { CLASS_LABEL, FACTION_LABEL } from '../HeroTile';
import { AbyssScene, SeasonScene } from '../Scenes';
import LivingArt from './LivingArt';

// One hero from the roster stands for each faction.
const FACE = {
    order: { key: 'varyn', class: 'guardian', rarity: 'rare', color: '#E8B45A' },
    exiles: { key: 'kaelith', class: 'blade', rarity: 'epic', color: '#A855F7' },
    deepborn: { key: 'mirel', class: 'mage', rarity: 'legendary', color: '#22D3EE' },
    ashen: { key: 'embris', class: 'warden', rarity: 'legendary', color: '#E5484D' },
};

/** The faction cycle: each faction deals +25% damage to the next. Tapping one shows whom it hunts and who hunts it. */
export function Factions({ factions }) {
    const order = Object.keys(factions.labels);
    const [picked, setPicked] = useState(null);
    const prey = picked && factions.advantage[picked];
    const hunter = picked && order.find((f) => factions.advantage[f] === picked);

    return (
        <section className="cv-auto px-4 py-24">
            <div className="mx-auto max-w-5xl">
                <div data-fade className="mx-auto max-w-2xl text-center">
                    <h2 className="font-display text-3xl text-amber sm:text-4xl">Four factions, one circle</h2>
                    <p className="mt-3 text-lg text-muted">Every faction strikes the next one 25% harder, and the last one closes the circle. Field three heroes of one faction for +10% health, all five for +20% health and +10% attack.</p>
                </div>
                <ol className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
                    {order.map((f) => {
                        const face = FACE[f];
                        const role = picked === f ? 'picked' : prey === f ? 'prey' : hunter === f ? 'hunter' : picked ? 'dim' : '';
                        return (
                            <li key={f}>
                                <button type="button" onClick={() => setPicked(picked === f ? null : f)} aria-pressed={picked === f}
                                    className={`group relative block w-full overflow-hidden rounded-2xl bg-surface text-left transition-all duration-300 ${role === 'dim' ? 'opacity-40' : ''}`}
                                    style={{ boxShadow: role ? `inset 0 0 0 2px ${face.color}, 0 0 30px ${face.color}44` : `inset 0 0 0 1px ${face.color}55` }}>
                                    <div className="relative aspect-[4/5] overflow-hidden bg-surface">
                                        <LivingArt name={face.key} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-surface to-transparent" />
                                    </div>
                                    <div className="p-4">
                                        <h3 className="font-display text-2xl" style={{ color: face.color }}>{factions.labels[f]}</h3>
                                        <p className="mt-1 text-sm text-muted">Strikes <b className="text-text">{factions.labels[factions.advantage[f]]}</b> harder</p>
                                        {role === 'prey' && <p className="mt-2 text-xs font-semibold" style={{ color: FACE[picked].color }}>Takes +25% from {factions.labels[picked]}</p>}
                                        {role === 'hunter' && <p className="mt-2 text-xs font-semibold text-danger">Hunts {factions.labels[picked]}</p>}
                                    </div>
                                </button>
                            </li>
                        );
                    })}
                </ol>
                <p className="mt-6 text-center text-sm text-muted">Tap a faction to see whom it hunts and who hunts it.</p>
            </div>
        </section>
    );
}

/** The live season: its name, the days left and the legendary hero every player can earn. */
export function SeasonBlock({ season, playHref, cta }) {
    return (
        <section className="cv-auto px-4 py-16">
            <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl">
                <SeasonScene className="absolute inset-0" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-bg via-bg/80 to-transparent" />
                <div className="relative grid items-end gap-6 md:grid-cols-[1fr_auto]">
                    <div className="p-6 sm:p-10">
                        <p className="text-sm text-amber">Season {season.number} · {season.daysLeft} days left</p>
                        <h2 className="mt-2 font-display text-3xl sm:text-4xl">{season.name}</h2>
                        <p className="mt-4 max-w-md text-lg text-text/85">
                            A new legendary every {season.weeks} weeks. This season it is <b style={{ color: '#E8B45A' }}>{season.hero.name}</b>, a {CLASS_LABEL[season.hero.class].toLowerCase()} of the {FACTION_LABEL[season.hero.faction]}.
                        </p>
                        <p className="mt-2 max-w-md text-muted">Every player can earn {season.hero.name}: at pass level {season.heroLevelPass} with the Season Pass, or at level {season.heroLevelFree} on the free track.</p>
                        <Link href={playHref} className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-amber px-8 font-semibold text-bg no-underline">{cta}</Link>
                    </div>
                    {season.hero.key === 'season_1' ? (
                        <div className="relative mx-auto aspect-[4/5] w-64 overflow-hidden sm:w-80 md:mr-0" style={{ maskImage: 'linear-gradient(to right, transparent, #000 25%)', WebkitMaskImage: 'linear-gradient(to right, transparent, #000 25%)' }}>
                            <LivingArt name="auriel" alt={`${season.hero.name}, the season's legendary hero`} className="h-full w-full object-cover" />
                        </div>
                    ) : (
                        <HeroArt hero={{ ...season.hero, rarity: 'legendary' }} variant="figure" alt={`${season.hero.name}, the season's legendary hero`}
                            className="mx-auto h-72 w-auto drop-shadow-[0_0_24px_rgba(232,180,90,0.45)] sm:h-96 md:mr-8" />
                    )}
                </div>
            </div>
        </section>
    );
}

/** Rebirth: start the descent over from the floor shown, keep the heroes, gain permanent bonuses. */
export function Rebirth({ rebirth }) {
    return (
        <section className="cv-auto relative overflow-hidden px-4 py-24">
            <AbyssScene className="absolute inset-0 opacity-60" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-bg via-bg/60 to-bg" />
            <div className="relative mx-auto grid max-w-5xl gap-10 md:grid-cols-2 md:items-center">
                <div data-fade>
                    <p className="font-display text-7xl text-abyss-2 drop-shadow-[0_0_24px_rgba(34,211,238,0.5)]">{rebirth.minDepth}</p>
                    <h2 className="mt-2 font-display text-3xl sm:text-4xl">Fall, and rise deeper</h2>
                    <p className="mt-4 text-lg text-muted">Reach floor {rebirth.minDepth} and you may be reborn. The descent starts over, but your heroes, gear and collection stay, and you bring back Abyss Shards for bonuses that never reset.</p>
                </div>
                <ul className="space-y-2">
                    {rebirth.upgrades.map((u) => (
                        <li key={u.name} className="rounded-xl border border-abyss-1/30 bg-bg/70 p-4 backdrop-blur">
                            <p className="font-semibold">{u.name}</p>
                            <p className="text-sm text-muted">{u.text}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

/** Plain answers to what a new player asks first. */
export function Faq({ pace }) {
    const items = [
        ['Is Depthward free?', 'Yes. You can play every mode for free. The shop sells optional crystals, Premium and the Season Pass.'],
        ['Do I need to download anything?', 'No. Depthward runs in your browser, on your phone or your computer.'],
        ['What happens while I am away?', `Your squad keeps descending. Up to ${pace.offlineHours} hours of progress are waiting when you come back.`],
        ['How much time does it take?', `A battle lasts about a minute. ${pace.quests} daily quests give a short goal for each day.`],
        ['Who can play?', 'Players aged 18 and over.'],
    ];
    return (
        <section className="cv-auto px-4 py-20">
            <div className="mx-auto max-w-2xl">
                <h2 data-fade className="text-center font-display text-3xl sm:text-4xl">Questions</h2>
                <div className="mt-8 divide-y divide-surface-2 rounded-2xl bg-surface">
                    {items.map(([q, a]) => (
                        <details key={q} className="group px-5 py-4">
                            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                                {q}
                                <span aria-hidden className="text-amber transition-transform duration-200 group-open:rotate-45">+</span>
                            </summary>
                            <p className="mt-2 text-muted">{a}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}
