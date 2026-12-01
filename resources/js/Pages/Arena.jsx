import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import BattleReplay from '../Components/BattleReplay';
import { FACTION_LABEL } from '../Components/HeroTile';
import ModeTabs from '../Components/ModeTabs';
import { Button } from '../Components/ui';
import GameLayout from '../Layouts/GameLayout';
import { ArenaScene } from '../Components/Scenes';

const CREST = { order: '#E8B45A', exiles: '#4C8DFF', deepborn: '#22D3EE', ashen: '#E5484D' };
const STYLE = { aggressor: 'Aggressor', defender: 'Defender', faction: 'Faction squad' };
const BRACKET = { weaker: ['Weaker', 'text-abyss-2'], equal: ['Even match', 'text-text'], stronger: ['Stronger', 'text-danger'] };

export default function Arena({ rating, league, tokens, attemptsLeft, attemptsMax, squadPower, tokensPerScroll, opponents }) {
    const { errors } = usePage().props;
    const [open, setOpen] = useState(null);
    const [busy, setBusy] = useState(false);
    const fight = (id) => router.post('/arena/fight', { opponent: id }, {
        preserveScroll: true, onStart: () => setBusy(true), onFinish: () => setBusy(false),
        onSuccess: (page) => setOpen(page.props.flash.battle),
    });
    return (
        <GameLayout>
            <Head title="Arena" />
            <ModeTabs />
            <div className="relative mb-3 overflow-hidden rounded-2xl">
                <ArenaScene className="h-32 w-full" />
                <h1 className="absolute bottom-3 left-4 font-display text-2xl text-amber drop-shadow">Arena</h1>
            </div>
            <div className="mt-3 rounded-2xl bg-surface p-4">
                <p className="font-display text-xl">{league.name}</p>
                <p className="text-sm text-muted">Rating {rating}{league.next ? ` · next league at ${league.next}` : ''} · tokens {tokens} · attempts {attemptsLeft}/{attemptsMax}</p>
                <p className="mt-1 text-xs text-muted">Your squad power {squadPower} · <Link href="/squad">Edit squad</Link>. Rivals below are computer-controlled (AI), not other players.</p>
            </div>
            {errors.arena && <p role="alert" className="mt-2 text-sm text-danger">{errors.arena}</p>}
            <ul className="mt-4 space-y-2">
                {opponents.map((o) => (
                    <li key={o.id} className="flex items-center gap-3 rounded-xl bg-surface p-3">
                        <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full font-display text-xl" style={{ border: `2px solid ${CREST[o.emblem]}`, color: CREST[o.emblem] }}>{FACTION_LABEL[o.emblem][0]}</span>
                        <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold">{o.name} <span className="text-xs font-normal text-muted">AI</span></p>
                            <p className="text-xs text-muted">{STYLE[o.style]} · {FACTION_LABEL[o.emblem]} · power {o.power}</p>
                            <p className={`text-xs ${BRACKET[o.bracket][1]}`}>{BRACKET[o.bracket][0]}</p>
                        </div>
                        <Button className="!px-4" disabled={busy || attemptsLeft < 1} onClick={() => fight(o.id)}>Fight</Button>
                    </li>
                ))}
                {opponents.length === 0 && <li className="text-sm text-muted">Set up a squad to see rivals.</li>}
            </ul>
            <Button variant="ghost" className="mt-4 w-full" disabled={tokens < tokensPerScroll} onClick={() => router.post('/arena/exchange', { count: 1 }, { preserveScroll: true })}>
                Exchange {tokensPerScroll} tokens for 1 scroll
            </Button>
            {open && <BattleReplay log={open} onClose={() => setOpen(null)} />}
        </GameLayout>
    );
}
