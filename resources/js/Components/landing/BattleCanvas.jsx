import { useEffect, useRef } from 'react';

// Looped, muted auto-battle demo (5 v 5 on a 2x3 grid), starts when visible.
// Placeholder until a real recorded battle log from the server exists (stage 3).
const COLORS = ['#E8B45A', '#6C4BFF', '#22D3EE', '#E5484D', '#ECE9E1'];

export default function BattleCanvas({ still = false }) {
    const ref = useRef(null);
    useEffect(() => {
        const c = ref.current, ctx = c.getContext('2d');
        const W = (c.width = 640), H = (c.height = 360);
        const mk = (side) => Array.from({ length: 5 }, (_, i) => ({
            side, hp: 1, x: side === 0 ? 120 + (i % 2) * 70 : W - 120 - (i % 2) * 70,
            y: 70 + Math.floor(i / 2) * 85 + (i % 2) * 14, c: COLORS[i], dash: 0, cd: Math.random() * 60,
        }));
        let units = [...mk(0), ...mk(1)], t = 0, raf, running = !still, hits = [];
        const reset = () => { units = [...mk(0), ...mk(1)]; hits = []; };
        const draw = () => {
            ctx.fillStyle = '#07080D'; ctx.fillRect(0, 0, W, H);
            const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#12141C'); g.addColorStop(1, '#07080D');
            ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
            for (const u of units) {
                if (u.hp <= 0) continue;
                const bob = Math.sin(t / 15 + u.y) * 2, dx = (u.side === 0 ? 1 : -1) * Math.sin(Math.min(u.dash, 1) * Math.PI) * 60;
                ctx.shadowColor = u.c; ctx.shadowBlur = 18; ctx.fillStyle = u.c;
                ctx.beginPath(); ctx.arc(u.x + dx, u.y + bob, 17, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
                ctx.fillStyle = '#1B1E2A'; ctx.fillRect(u.x - 18, u.y - 30, 36, 4);
                ctx.fillStyle = '#E5484D'; ctx.fillRect(u.x - 18, u.y - 30, 36 * u.hp, 4);
            }
            for (const h of hits) { ctx.strokeStyle = `rgba(232,180,90,${h.a})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(h.x, h.y, 30 * (1 - h.a) + 8, 0, 7); ctx.stroke(); }
        };
        const step = () => {
            t++;
            for (const u of units) {
                if (u.hp <= 0) continue;
                u.dash = Math.max(0, u.dash - 0.06);
                if (--u.cd <= 0) {
                    const foes = units.filter((f) => f.side !== u.side && f.hp > 0);
                    const f = foes[Math.floor(Math.random() * foes.length)];
                    if (f) { u.dash = 1; u.cd = 50 + Math.random() * 40; f.hp -= 0.18; hits.push({ x: f.x, y: f.y, a: 1 }); }
                }
            }
            hits = hits.map((h) => ({ ...h, a: h.a - 0.06 })).filter((h) => h.a > 0);
            if (!units.some((u) => u.side === 0 && u.hp > 0) || !units.some((u) => u.side === 1 && u.hp > 0)) reset();
        };
        const loop = () => { if (running) step(); draw(); raf = requestAnimationFrame(loop); };
        const io = new IntersectionObserver(([e]) => { running = e.isIntersecting && !still; }, { threshold: 0.3 });
        io.observe(c); loop();
        return () => { cancelAnimationFrame(raf); io.disconnect(); };
    }, [still]);
    return <canvas ref={ref} role="img" aria-label="Looped auto-battle preview" className="aspect-video w-full rounded-xl border border-surface-2" />;
}
