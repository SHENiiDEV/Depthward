import { useEffect, useState } from 'react';
import { RARITY } from './HeroTile';
import { Button } from './ui';
import { useReducedMotion } from './landing/hooks';
import { sfx } from '../sound';
import HeroArt from './HeroArt';

const ORDER = ['legendary', 'epic', 'rare', 'common'];

// The "wow" moment: the stone shakes, cracks glow in the colour of the best rarity, splits, and cards flip in.
export default function SummonReveal({ results, onClose }) {
    const still = useReducedMotion();
    const best = ORDER.find((r) => results.some((h) => h.rarity === r));
    const color = RARITY[best];
    const [phase, setPhase] = useState(still ? 'cards' : 'crack');

    useEffect(() => {
        if (still) { setPhase('cards'); sfx.reveal(best); return undefined; }
        const timers = [
            setTimeout(() => sfx.crack(), 150), setTimeout(() => sfx.crack(), 600), setTimeout(() => sfx.crack(), 1000),
            setTimeout(() => setPhase('burst'), best === 'legendary' ? 1700 : 1300),
            setTimeout(() => { setPhase('cards'); sfx.reveal(best); }, best === 'legendary' ? 2300 : 1800),
        ];
        return () => timers.forEach(clearTimeout);
    }, [still, best]);

    return (
        <div role="dialog" aria-modal="true" aria-label="Summon results" className="fixed inset-0 z-30 flex flex-col items-center justify-center overflow-y-auto overflow-x-hidden bg-bg p-4">
            {phase !== 'cards' ? (
                <div className={`relative ${phase === 'crack' ? 'summon-shake' : ''}`} style={{ '--glow': color }} aria-hidden>
                    <svg viewBox="0 0 200 240" className={`w-48 ${phase === 'burst' ? 'summon-burst' : ''}`}>
                        <path d="M100 10 L170 60 L185 160 L130 230 L55 225 L15 150 L35 55 Z" fill="#1B1E2A" stroke="#2a2e3f" strokeWidth="3" />
                        <path className="summon-crack" pathLength="1" d="M100 10 L95 80 L120 120 L90 170 L130 230 M95 80 L55 110 M120 120 L170 140 M90 170 L40 190"
                            fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${color})` }} />
                    </svg>
                    {phase === 'burst' && <span className="summon-flash" style={{ background: `radial-gradient(circle, ${color}, transparent 60%)` }} />}
                </div>
            ) : (
                <>
                    <div className={`grid w-full gap-1.5 ${results.length > 1 ? 'max-w-lg grid-cols-5' : 'max-w-[200px] grid-cols-1'}`}>
                        {results.map((h, i) => (
                            <div key={i} className={`summon-card rounded-xl bg-surface text-center ${results.length > 1 ? "p-1" : "p-3"}`} style={{ animationDelay: still ? '0ms' : `${i * 90}ms`, border: `1px solid ${RARITY[h.rarity]}`, boxShadow: `0 0 18px ${RARITY[h.rarity]}55` }}>
                                <HeroArt hero={h} variant="portrait" className="mx-auto mb-1 aspect-square w-full rounded-lg" />
                                <p className={`truncate font-semibold ${results.length > 1 ? "text-[11px]" : "text-sm"}`}>{h.name}</p>
                                {results.length === 1 && <p className="text-xs capitalize text-muted">{h.rarity}</p>}
                                <p className="text-[11px] text-amber">{h.new ? 'NEW' : h.gold ? `+${h.gold} gold` : '+★'}</p>
                            </div>
                        ))}
                    </div>
                    <Button className="mt-6" onClick={onClose}>Continue</Button>
                </>
            )}
        </div>
    );
}
