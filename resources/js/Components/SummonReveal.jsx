import { useCallback, useEffect, useRef, useState } from 'react';
import { CLASS_LABEL, FACTION_LABEL, RARITY } from './HeroTile';
import { Button } from './ui';
import { useReducedMotion } from './landing/hooks';
import LivingArt from './landing/LivingArt';
import { sfx } from '../sound';
import HeroArt from './HeroArt';

const ORDER = ['legendary', 'epic', 'rare', 'common'];
const RANK = { common: 0, rare: 1, epic: 2, legendary: 3 };
// Heroes with a painted loop in public/art/living.
const LIVING = { varyn: 'varyn', kaelith: 'kaelith', mirel: 'mirel', embris: 'embris', season_1: 'auriel' };

/** Full-screen particles: sparks pulled into the stone while it charges, then thrown out by the burst. */
function useParticles(canvas, active) {
    const api = useRef({ color: '#4C8DFF', mode: 'idle', burst: () => {} });
    useEffect(() => {
        if (!active) return undefined;
        const c = canvas.current, ctx = c.getContext('2d');
        let raf, parts = [], last = performance.now();
        const fit = () => { const d = Math.min(devicePixelRatio || 1, 2); c.width = innerWidth * d; c.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
        fit(); addEventListener('resize', fit);
        const cx = () => innerWidth / 2, cy = () => innerHeight * 0.42;
        api.current.burst = (n = 140) => {
            for (let i = 0; i < n; i++) {
                const a = Math.random() * Math.PI * 2, v = 3 + Math.random() * 11;
                parts.push({ x: cx(), y: cy(), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, life: 1, size: 1 + Math.random() * 3, out: true });
            }
        };
        const loop = (now) => {
            const dt = Math.min(48, now - last) / 16; last = now;
            if (api.current.mode === 'charge' && parts.length < 220) {
                for (let i = 0; i < 4; i++) {
                    const a = Math.random() * Math.PI * 2, r = Math.max(innerWidth, innerHeight) * (0.35 + Math.random() * 0.3);
                    parts.push({ x: cx() + Math.cos(a) * r, y: cy() + Math.sin(a) * r, vx: 0, vy: 0, life: 1, size: 0.8 + Math.random() * 2, out: false });
                }
            }
            ctx.clearRect(0, 0, c.width, c.height);
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = api.current.color;
            parts = parts.filter((p) => {
                if (p.out) { p.vy += 0.18 * dt; p.vx *= 0.985; p.life -= 0.012 * dt; }
                else {
                    const dx = cx() - p.x, dy = cy() - p.y, d = Math.hypot(dx, dy) || 1;
                    p.vx += (dx / d) * 0.55 * dt; p.vy += (dy / d) * 0.55 * dt; p.vx *= 0.93; p.vy *= 0.93;
                    if (d < 26) p.life = 0;
                }
                p.x += p.vx * dt; p.y += p.vy * dt;
                if (p.life <= 0) return false;
                ctx.globalAlpha = Math.min(1, p.life * 1.4);
                ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
                return true;
            });
            ctx.globalAlpha = 1;
            raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        return () => { cancelAnimationFrame(raf); removeEventListener('resize', fit); };
    }, [active, canvas]);
    return api;
}

function Stars({ count = 0 }) {
    return count > 0 ? <span className="text-amber">{'★'.repeat(count)}</span> : null;
}

/** One hero card: face down with a faint rarity glow, flips to the hero. */
function RevealCard({ hero, flipped, onFlip, big, delay }) {
    const col = RARITY[hero.rarity];
    return (
        <button type="button" onClick={onFlip} aria-label={flipped ? `${hero.name}, ${hero.rarity}` : 'Reveal hero'}
            className="summon-deal relative block w-full [perspective:900px]" style={{ animationDelay: `${delay}ms` }}>
            <div className="relative aspect-[200/260] w-full transition-transform duration-500 [transform-style:preserve-3d]" style={{ transform: flipped ? 'rotateY(180deg)' : 'none' }}>
                <div className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-xl border bg-[#0e1018] [backface-visibility:hidden]"
                    style={{ borderColor: `${col}66`, boxShadow: `0 0 ${RANK[hero.rarity] * 8 + 4}px ${col}${RANK[hero.rarity] > 1 ? '88' : '33'}` }}>
                    <svg viewBox="0 0 100 100" className="w-1/2 opacity-70" aria-hidden>
                        <circle cx="50" cy="50" r="40" fill="none" stroke={col} strokeOpacity="0.5" strokeWidth="1.5" />
                        <path d="M50 14 L60 50 L50 86 L40 50 Z" fill={col} fillOpacity="0.35" stroke={col} strokeWidth="1.2" />
                        <circle cx="50" cy="50" r="5" fill={col} />
                    </svg>
                    {RANK[hero.rarity] >= 2 && <span className="summon-shimmer absolute inset-0" aria-hidden />}
                </div>
                <div className="absolute inset-0 overflow-hidden rounded-xl border bg-surface [backface-visibility:hidden] [transform:rotateY(180deg)]"
                    style={{ borderColor: col, boxShadow: `0 0 22px ${col}77` }}>
                    <HeroArt hero={hero} variant="full" className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-bg via-bg/80 to-transparent px-1.5 pb-1.5 pt-6 text-center">
                        <p className={`truncate font-semibold ${big ? 'text-base' : 'text-[11px]'}`}>{hero.name}</p>
                        <p className={`${big ? 'text-xs' : 'text-[10px]'} font-semibold`} style={{ color: hero.new ? col : '#E8B45A' }}>
                            {hero.new ? 'NEW' : hero.gold ? `+${hero.gold} gold` : '+★'}
                        </p>
                    </div>
                </div>
            </div>
        </button>
    );
}

/**
 * The summon ceremony: the stone charges (its glow climbs towards the best rarity), bursts,
 * a legendary or a single epic gets a spotlight, then the cards are dealt face down and flip.
 */
export default function SummonReveal({ results, onClose }) {
    const still = useReducedMotion();
    const best = ORDER.find((r) => results.some((h) => h.rarity === r));
    const star = results.find((h) => h.rarity === best);
    const single = results.length === 1;
    const wantsSpotlight = best === 'legendary' || (single && best === 'epic');
    const [phase, setPhase] = useState(still ? 'cards' : 'charge');
    const [tease, setTease] = useState(RANK[best] >= 1 ? 'rare' : 'common');
    const [flipped, setFlipped] = useState(() => results.map(() => still));
    const canvas = useRef(null);
    const fx = useParticles(canvas, !still);
    const color = RARITY[tease];

    useEffect(() => { fx.current.color = color; }, [color, fx]);

    // Charge: the glow escalates one rarity at a time up to the best result, then the stone bursts.
    useEffect(() => {
        if (still) { sfx.reveal(best); return undefined; }
        const steps = ['rare', 'epic', 'legendary'].filter((r) => RANK[r] <= RANK[best]);
        const charge = 900 + steps.length * 550;
        fx.current.mode = 'charge';
        sfx.charge(charge / 1000);
        const timers = steps.map((r, i) => setTimeout(() => { setTease(r); sfx.crack(); }, i * 550 + 200));
        timers.push(setTimeout(() => {
            fx.current.mode = 'idle'; fx.current.burst(RANK[best] * 60 + 90); sfx.boom();
            setPhase('burst');
        }, charge));
        timers.push(setTimeout(() => { setPhase(wantsSpotlight ? 'spotlight' : 'cards'); sfx.reveal(best); }, charge + 650));
        return () => timers.forEach(clearTimeout);
    }, [still, best, wantsSpotlight, fx]);

    const flip = useCallback((i) => {
        setFlipped((cur) => {
            if (cur[i]) return cur;
            const next = [...cur]; next[i] = true;
            sfx.flip();
            if (RANK[results[i].rarity] >= 2 && !still) { fx.current.color = RARITY[results[i].rarity]; fx.current.burst(50); }
            return next;
        });
    }, [results, still, fx]);

    // Cards: dealt face down, then flipped one by one; epics and legendaries take a breath first.
    useEffect(() => {
        if (phase !== 'cards' || still) return undefined;
        let t = 450;
        const timers = results.map((h, i) => {
            t += RANK[h.rarity] >= 2 ? 520 : 150;
            return setTimeout(() => flip(i), t);
        });
        return () => timers.forEach(clearTimeout);
    }, [phase, still, results, flip]);

    const skip = () => { setFlipped(results.map(() => true)); setPhase('cards'); fx.current.mode = 'idle'; };
    const allOpen = flipped.every(Boolean);
    const living = star && LIVING[star.key];

    return (
        <div role="dialog" aria-modal="true" aria-label="Summon results"
            className={`fixed inset-0 z-30 flex flex-col items-center justify-center overflow-y-auto overflow-x-hidden bg-bg p-4 ${phase === 'burst' ? 'summon-quake' : ''}`}>
            <div aria-hidden className="pointer-events-none absolute inset-0 transition-[background] duration-700"
                style={{ background: `radial-gradient(circle at 50% 42%, ${color}${phase === 'charge' ? '33' : '22'}, transparent 60%)` }} />
            {!still && <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 h-full w-full" />}

            {(phase === 'charge' || phase === 'burst') && (
                <div className="relative flex flex-col items-center" style={{ marginTop: '-16vh' }} aria-hidden>
                    <svg viewBox="0 0 300 300" className="summon-ring absolute top-1/2 w-[min(80vw,420px)] -translate-y-1/2" style={{ color }}>
                        <circle cx="150" cy="150" r="140" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
                        <circle cx="150" cy="150" r="118" fill="none" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.5" strokeDasharray="4 10" />
                        {Array.from({ length: 12 }, (_, i) => {
                            const a = (i / 12) * Math.PI * 2;
                            return <path key={i} d="M0 -7 L5 0 L0 7 L-5 0 Z" fill="currentColor" opacity="0.8" transform={`translate(${150 + Math.cos(a) * 129} ${150 + Math.sin(a) * 129}) rotate(${(a * 180) / Math.PI})`} />;
                        })}
                    </svg>
                    <div className={phase === 'charge' ? 'summon-float' : ''}>
                        <div className={phase === 'charge' ? 'summon-shake' : ''} style={{ '--glow': color }}>
                            <svg viewBox="0 0 200 240" className={`relative w-44 sm:w-52 ${phase === 'burst' ? 'summon-burst' : ''}`} style={{ filter: `drop-shadow(0 0 ${phase === 'charge' ? 26 : 50}px ${color})` }}>
                                <path d="M100 10 L170 60 L185 160 L130 230 L55 225 L15 150 L35 55 Z" fill="#1B1E2A" stroke="#2a2e3f" strokeWidth="3" />
                                <path className="summon-crack" pathLength="1" d="M100 10 L95 80 L120 120 L90 170 L130 230 M95 80 L55 110 M120 120 L170 140 M90 170 L40 190"
                                    fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" style={{ transition: 'stroke .4s', animationDuration: `${0.9 + RANK[best] * 0.55}s` }} />
                            </svg>
                        </div>
                    </div>
                    {phase === 'burst' && (
                        <>
                            <span className="summon-wave" style={{ borderColor: color }} />
                            <span className="summon-wave" style={{ borderColor: color, animationDelay: '120ms' }} />
                            <span className="summon-whiteout" />
                        </>
                    )}
                </div>
            )}

            {phase === 'spotlight' && star && (
                <div className="relative flex w-full max-w-md flex-col items-center text-center">
                    <span aria-hidden className="summon-rays pointer-events-none absolute left-1/2 top-[38%] aspect-square w-[160vmax] -translate-x-1/2 -translate-y-1/2"
                        style={{ background: `repeating-conic-gradient(from 0deg, ${RARITY[star.rarity]}26 0deg 6deg, transparent 6deg 18deg)` }} />
                    <p className="summon-banner relative font-display text-sm uppercase" style={{ color: RARITY[star.rarity] }}>{star.rarity}</p>
                    <div className="summon-rise relative mt-3 aspect-[4/5] w-[min(72vw,320px)] overflow-hidden rounded-2xl"
                        style={{ boxShadow: `0 0 60px ${RARITY[star.rarity]}88, inset 0 0 0 1px ${RARITY[star.rarity]}` }}>
                        {living
                            ? <LivingArt name={living} alt={star.name} className="absolute inset-0 h-full w-full object-cover" />
                            : <HeroArt hero={star} variant="full" alt={star.name} className="absolute inset-0 h-full w-full object-cover" />}
                    </div>
                    <h2 className="summon-rise relative mt-5 font-display text-4xl" style={{ animationDelay: '150ms', color: RARITY[star.rarity] }}>{star.name}</h2>
                    <p className="summon-rise relative mt-1 text-muted" style={{ animationDelay: '250ms' }}>
                        {CLASS_LABEL[star.class]} · {FACTION_LABEL[star.faction]} · {star.new ? 'New hero' : star.gold ? `+${star.gold} gold` : <Stars count={1} />}
                    </p>
                    <Button className="summon-rise relative mt-6" style={{ animationDelay: '400ms' }}
                        onClick={() => (single ? onClose() : setPhase('cards'))}>{single ? 'Continue' : `See all ${results.length}`}</Button>
                </div>
            )}

            {phase === 'cards' && (
                <div className="relative flex w-full flex-col items-center">
                    <div className={`grid w-full gap-2 ${single ? 'max-w-[220px] grid-cols-1' : 'max-w-lg grid-cols-5'}`}>
                        {results.map((h, i) => <RevealCard key={i} hero={h} big={single} flipped={flipped[i]} onFlip={() => flip(i)} delay={still ? 0 : i * 60} />)}
                    </div>
                    <div className="mt-6 flex gap-3">
                        {!allOpen && <Button variant="ghost" onClick={() => setFlipped(results.map(() => true))}>Reveal all</Button>}
                        <Button disabled={!allOpen} onClick={onClose}>Continue</Button>
                    </div>
                </div>
            )}

            {phase === 'charge' && <button type="button" onClick={skip} className="absolute bottom-6 right-6 min-h-11 rounded-full px-4 text-sm text-muted hover:text-text">Skip</button>}
        </div>
    );
}
