import { Link, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './landing/hooks';
import { Button } from './ui';
import { sfx } from '../sound';

const W = 360, H = 460;
const COL = { guardian: '#4C8DFF', blade: '#E5484D', marksman: '#E8B45A', mage: '#A855F7', warden: '#22D3EE' };
const pos = (u) => ({ x: 60 + (u.slot % 3) * 120, y: u.side === 'd' ? (u.slot < 3 ? 150 : 70) : (u.slot < 3 ? 300 : 385) });

// Plays back the server-computed log; nothing here decides who wins.
export default function BattleReplay({ log, onClose }) {
    const ref = useRef(null);
    const premium = usePage().props.resources?.premium;
    const [speed, setSpeed] = useState(1);
    const [done, setDone] = useState(false);
    const speedRef = useRef(1);
    const still = useReducedMotion();
    speedRef.current = speed;

    useEffect(() => {
        const ctx = ref.current.getContext('2d');
        const st = Object.fromEntries(log.units.map((u) => [u.id, { ...u, hp: u.max, ...pos(u), lunge: 0, flash: 0, dead: false }]));
        const floats = []; let ult = 0, i = 0, t = 0, last = performance.now(), raf;
        const end = log.duration + 800;

        const frame = (now) => {
            t += (now - last) * speedRef.current; last = now;
            while (i < log.events.length && log.events[i].t <= t) {
                const e = log.events[i++], d = st[e.d];
                if (e.k === 'die') { d.dead = true; continue; }
                d.hp = e.hp;
                floats.push({ x: d.x, y: d.y - 30, v: e.k === 'heal' ? `+${e.v}` : `-${e.v}`, heal: e.k === 'heal', life: 1 });
                if (e.k === 'atk') { st[e.s].lunge = 1; d.flash = 1; if (speedRef.current < 100) sfx.hit(); }
                if (e.ult) { if (ult <= 0) sfx.ult(); ult = 1; }
            }
            ctx.fillStyle = '#07080D'; ctx.fillRect(0, 0, W, H);
            ctx.fillStyle = '#12141C'; ctx.fillRect(0, H / 2 - 1, W, 2);
            for (const u of Object.values(st)) {
                if (u.dead) continue;
                const dir = u.side === 'a' ? -1 : 1, lx = still ? 0 : Math.sin(u.lunge * Math.PI) * 18 * dir;
                const bob = still ? 0 : Math.sin(now / 400 + u.slot) * 2;
                ctx.shadowColor = u.flash > 0 ? '#fff' : COL[u.class]; ctx.shadowBlur = 14;
                ctx.fillStyle = u.flash > 0.5 ? '#fff' : COL[u.class];
                ctx.beginPath(); ctx.arc(u.x, u.y + lx + bob, 22, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
                ctx.fillStyle = '#ECE9E1'; ctx.font = '11px Inter, sans-serif'; ctx.textAlign = 'center';
                ctx.fillText(u.name.replace('Boss: ', ''), u.x, u.y + 40);
                ctx.fillStyle = '#1B1E2A'; ctx.fillRect(u.x - 26, u.y - 36, 52, 5);
                ctx.fillStyle = u.side === 'a' ? '#22D3EE' : '#E5484D'; ctx.fillRect(u.x - 26, u.y - 36, 52 * (u.hp / u.max), 5);
                u.lunge = Math.max(0, u.lunge - 0.05 * speedRef.current); u.flash = Math.max(0, u.flash - 0.08 * speedRef.current);
            }
            const finished = t >= end;
            for (const f of finished ? [] : floats) {
                ctx.globalAlpha = f.life; ctx.fillStyle = f.heal ? '#22D3EE' : '#E8B45A'; ctx.font = '600 14px Inter, sans-serif'; ctx.textAlign = 'center';
                ctx.fillText(f.v, f.x, f.y); f.y -= 0.6; f.life -= 0.02;
            }
            ctx.globalAlpha = 1;
            if (ult > 0 && !still) { ctx.fillStyle = `rgba(0,0,0,${ult * 0.5})`; ctx.fillRect(0, 0, W, H); ult -= 0.04; }
            if (finished) { setDone(true); (log.winner === 'attacker' ? sfx.victory : sfx.defeat)(); return; }
            raf = requestAnimationFrame(frame);
        };
        raf = requestAnimationFrame(frame);
        return () => cancelAnimationFrame(raf);
    }, [log, still]);

    const win = log.winner === 'attacker';
    return (
        <div role="dialog" aria-modal="true" aria-label="Battle" className="fixed inset-0 z-30 flex flex-col items-center bg-bg p-3">
            <div className="flex w-full max-w-[360px] items-center justify-between py-2">
                <p className="font-display text-lg">{log.title}{log.wall ? <span className="ml-2 text-danger">Wall</span> : log.boss && <span className="ml-2 text-danger">Boss</span>}</p>
                <div className="flex gap-2">
                    {premium && !done && <Button variant="ghost" className="!min-h-9 !px-4 text-sm" onClick={() => setSpeed(1000)}>Skip</Button>}
                    <Button variant="ghost" className="!min-h-9 !px-4 text-sm" onClick={() => setSpeed(speed === 1 ? 2 : 1)}>Speed ×{speed >= 1000 ? 'Skip' : speed}</Button>
                </div>
            </div>
            <canvas ref={ref} width={W} height={H} className="w-full max-w-[360px] rounded-xl border border-surface-2" role="img" aria-label="Battle playback" />
            {done ? (
                <div className="mt-4 w-full max-w-[360px] rounded-2xl bg-surface p-4 text-center">
                    <p className={`font-display text-2xl ${win ? 'text-amber' : 'text-danger'}`}>{win ? 'Victory' : 'Defeat'}</p>
                    {win ? (
                        <div className="text-sm text-muted">
                            {log.lines ? log.lines.map((l) => <p key={l}>{l}</p>) : <p>+{log.reward} gold · +{log.exp} exp per hero</p>}
                            {(log.drops ?? []).map((d, i) => <p key={i} className="text-amber">Dropped: {d.rarity} {d.slot} (+{d.value} {d.stat.toUpperCase()})</p>)}
                        </div>
                    ) : (
                        <div className="text-left text-sm">
                            {log.lines && log.lines.map((l) => <p key={l} className="text-center text-muted">{l}</p>)}
                            <p className="text-center text-muted">{log.reason ?? (log.duration >= 60000 ? 'Time ran out — the defence holds.' : 'Your squad fell.')} What now?</p>
                            <div className="mt-3 grid gap-2">
                                <Link href="/heroes" className="flex min-h-11 items-center justify-center rounded-lg bg-surface-2 no-underline">Strengthen a hero</Link>
                                <Link href="/squad" className="flex min-h-11 items-center justify-center rounded-lg bg-surface-2 no-underline">Change formation</Link>
                                <button className="min-h-11 rounded-lg bg-surface-2" onClick={onClose}>Farm earlier floors</button>
                                <Link href="/shop" className="flex min-h-11 items-center justify-center rounded-lg border border-surface-2 text-sm text-muted no-underline">Shop</Link>
                            </div>
                        </div>
                    )}
                    {win && <Button className="mt-3 w-full" onClick={onClose}>Continue</Button>}
                </div>
            ) : <p className="mt-3 text-xs text-muted">Battle in progress…</p>}
        </div>
    );
}
