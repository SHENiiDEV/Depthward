import { Link, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './landing/hooks';
import { Button } from './ui';
import { sfx } from '../sound';
import { SCENE_H, SCENE_W, drawBackground, drawHud, drawUltimates, drawUnit, lightOf, loadSprites, scenePos } from '../art/battleScene';

const W = SCENE_W, H = SCENE_H;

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
        const biome = log.biome ?? 0;
        const sprites = loadSprites(log.units, biome);
        const st = Object.fromEntries(log.units.map((u) => [u.id, { ...u, hp: u.max, ...scenePos(u), lunge: 0, flash: 0, dead: false, deadFor: 0 }]));
        const floats = [];
        const ults = [];
        let i = 0, t = 0, last = performance.now(), raf;
        const end = log.duration + 900;

        const frame = (now) => {
            const dt = (now - last) * speedRef.current;
            t += dt; last = now;
            while (i < log.events.length && log.events[i].t <= t) {
                const e = log.events[i++], d = st[e.d];
                if (e.k === 'die') { d.dead = true; continue; }
                d.hp = e.hp;
                floats.push({ x: d.x + (Math.random() * 16 - 8), y: d.y - 50, v: e.k === 'heal' ? `+${e.v}` : `-${e.v}`, heal: e.k === 'heal', big: !!e.ult, life: 1 });
                if (e.k === 'atk') { st[e.s].lunge = 1; d.flash = 1; if (speedRef.current < 100) sfx.hit(); }
                if (e.ult && e.s && !ults.some((r) => r.id === e.s && r.life > 0.6)) {
                    if (speedRef.current < 100) sfx.ult();
                    ults.push({ id: e.s, x: st[e.s].x, y: st[e.s].y, color: lightOf(st[e.s], biome), life: 1 });
                }
            }
            drawBackground(ctx, biome, now, still);
            const order = Object.values(st).sort((a, b) => a.y - b.y); // back rows first
            for (const u of order) {
                drawUnit(ctx, u, sprites[u.id], now, still);
                const k = Math.min(dt, 100) / 16;
                u.lunge = Math.max(0, u.lunge - 0.05 * k); u.flash = Math.max(0, u.flash - 0.08 * k);
                if (u.dead) u.deadFor += Math.min(dt, 100);
            }
            for (const u of order) drawHud(ctx, u);
            drawUltimates(ctx, ults, still);
            for (const r of ults) r.life -= 0.03 * Math.max(1, Math.min(dt, 100) / 16);
            const finished = t >= end;
            for (const f of finished ? [] : floats) {
                ctx.globalAlpha = Math.max(0, f.life);
                ctx.fillStyle = f.heal ? '#22D3EE' : f.big ? '#ffd98a' : '#E8B45A';
                ctx.font = `600 ${f.big ? 18 : 14}px Inter, sans-serif`; ctx.textAlign = 'center';
                ctx.fillText(f.v, f.x, f.y); f.y -= 0.6; f.life -= 0.02;
            }
            ctx.globalAlpha = 1;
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
