import { Head, Link, router, usePage } from '@inertiajs/react';
import { Button } from '../Components/ui';
import { CLASS_LABEL, FACTION_LABEL } from '../Components/HeroTile';
import HeroArt from '../Components/HeroArt';
import { SeasonScene } from '../Components/Scenes';
import GameLayout from '../Layouts/GameLayout';
import { Amount } from '../Components/Icon';

const label = (r) => (
    <span className="flex flex-wrap items-center gap-x-2">
        {r.gold > 0 && <Amount icon="gold" value={r.gold} size={12} />}
        {r.crystals > 0 && <Amount icon="crystal" value={r.crystals} size={12} />}
        {r.scrolls > 0 && <Amount icon="scroll" value={r.scrolls} size={12} />}
        {r.hero && <Amount icon="star" value="Season hero" size={12} className="text-amber" />}
    </span>
);

function Claim({ track, row, level, premium, reward }) {
    const locked = track === 'premium' && !premium;
    const reached = level >= row.level;
    if (row.claimed[track]) return <span className="text-xs text-abyss-2">✓ collected</span>;
    return (
        <Button variant={locked ? 'ghost' : 'primary'} className="!min-h-9 !px-3 text-xs" disabled={locked || !reached}
            onClick={() => router.post(`/season/${track}/${row.level}/claim`, {}, { preserveScroll: true })}>
            {locked ? '🔒' : reached ? 'Collect' : 'Locked'}
        </Button>
    );
}

export default function Season({ season, points, level, pointsPerLevel, premium, heroLevels, levels, bestDepth, rank, leaderboard, pseudonym }) {
    const { errors } = usePage().props;
    const into = points % pointsPerLevel;
    return (
        <GameLayout>
            <Head title="Season" />
            <div className="relative overflow-hidden rounded-2xl">
                <SeasonScene className="h-40 w-full">
                    <HeroArt hero={{ ...season.hero, rarity: 'legendary' }} variant="figure" className="absolute bottom-0 right-0 h-[112%] w-auto drop-shadow-[0_0_18px_rgba(232,180,90,0.45)]" />
                </SeasonScene>
                <div className="absolute bottom-3 left-4 max-w-[58%]">
                    <h1 className="font-display text-2xl leading-tight text-amber drop-shadow">Season {season.number}: {season.name}</h1>
                    <p className="text-xs text-text/80 drop-shadow">{season.daysLeft} days left (until {season.ends})</p>
                </div>
            </div>

            <div className="mt-3 rounded-2xl bg-surface p-4">
                <p className="text-sm text-muted">Season hero</p>
                <p className="font-display text-xl" style={{ color: '#E8B45A' }}>{season.hero.name} <span className="text-sm text-muted">{CLASS_LABEL[season.hero.class]} · {FACTION_LABEL[season.hero.faction]} · legendary</span></p>
                <p className="mt-1 text-xs text-muted">Pass track: level {heroLevels.premium}. Free track: level {heroLevels.free}.</p>
            </div>

            <div className="mt-3 rounded-2xl bg-surface p-4">
                <div className="flex items-baseline justify-between">
                    <p className="font-display text-xl">Level {level}<span className="text-sm text-muted">/50</span></p>
                    <p className="text-xs text-muted">{points} season points</p>
                </div>
                <div className="mt-2 h-2 rounded bg-surface-2"><div className="h-2 rounded bg-amber" style={{ width: `${level >= 50 ? 100 : (into / pointsPerLevel) * 100}%` }} /></div>
                <p className="mt-2 text-xs text-muted">Points: daily quests +20, new descent floor +2, tower floor +10, arena win +5.</p>
                {!premium && <Link href="/shop" className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-amber px-5 font-semibold text-bg no-underline">Get the Season Pass</Link>}
                {premium && <p className="mt-2 text-sm text-abyss-2">Season Pass active</p>}
            </div>
            {errors.season && <p role="alert" className="mt-2 text-sm text-danger">{errors.season}</p>}

            <h2 className="mb-2 mt-6 font-display text-lg">Rewards</h2>
            <ol className="space-y-2">
                {levels.map((row) => (
                    <li key={row.level} className={`rounded-xl p-3 text-sm ${level >= row.level ? 'bg-surface-2' : 'bg-surface opacity-70'}`}>
                        <p className="mb-2 font-semibold">Level {row.level}</p>
                        <div className="grid grid-cols-2 gap-2">
                            <div><p className="text-xs text-muted">Free</p><p>{label(row.rewards.free)}</p><Claim track="free" row={row} level={level} premium={premium} /></div>
                            <div><p className="text-xs text-amber">Pass</p><p>{label(row.rewards.premium)}</p><Claim track="premium" row={row} level={level} premium={premium} /></div>
                        </div>
                    </li>
                ))}
            </ol>

            <h2 className="mb-2 mt-6 font-display text-lg">Depth ranking</h2>
            <p className="text-xs text-muted">You are {pseudonym}. Rankings use pseudonyms, never account names. Best depth this season: {bestDepth}{rank ? ` · rank #${rank}` : ''}</p>
            <ol className="mt-2 space-y-1 text-sm">
                {leaderboard.length === 0 && <li className="text-muted">Nobody has descended yet this season.</li>}
                {leaderboard.map((r) => (
                    <li key={r.rank} className={`flex justify-between rounded-lg px-3 py-2 ${r.you ? 'bg-surface-2 text-amber' : 'bg-surface'}`}><span>#{r.rank} {r.name}</span><span>floor {r.depth}</span></li>
                ))}
            </ol>
        </GameLayout>
    );
}
