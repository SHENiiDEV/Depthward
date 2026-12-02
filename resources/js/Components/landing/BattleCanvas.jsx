import { useEffect, useRef } from 'react';
import { SCENE_H, SCENE_W, drawBackground, drawHud, drawUltimates, drawUnit, lightOf, loadSprites, scenePos } from '../../art/battleScene';

// Looped, muted auto-battle demo on the real battle scene, starts when visible.
// The fight itself is a client-side loop for show only; real fights are computed on the server.
const SQUAD = [['Varyn', 'guardian', 'order'], ['Kaelith', 'blade', 'exiles'], ['Moru', 'guardian', 'deepborn'], ['Vael', 'marksman', 'deepborn'], ['Mirel', 'mage', 'deepborn']];
const FOES = [['Slag Golem', 'guardian', 'ashen'], ['Boss: Slag Golem', 'guardian', 'ashen'], ['Forge Wraith', 'blade', 'ashen'], ['Ember Sniper', 'marksman', 'ashen'], ['Fire Spirit', 'mage', 'ashen']];

const RES = 2;

export default function BattleCanvas({ still = false, className = 'max-w-[360px]' }) {
    const ref = useRef(null);
    useEffect(() => {
        const c = ref.current, ctx = c.getContext('2d');
        ctx.setTransform(RES, 0, 0, RES, 0, 0);
        const make = () => [
            ...SQUAD.map(([name, cls, faction], slot) => ({ key: name.toLowerCase(), id: `a${slot}`, side: 'a', slot, name, class: cls, faction, max: 100 })),
            ...FOES.map(([name, cls, faction], slot) => ({ key: name.startsWith('Boss') ? 'b3-boss' : `b3-${cls}`, id: `d${slot}`, side: 'd', slot, name, class: cls, faction, max: name.startsWith('Boss') ? 220 : 100 })),
        ].map((u) => ({ ...u, hp: u.max, ...scenePos(u), lunge: 0, flash: 0, dead: false, deadFor: 0, cd: 20 + Math.random() * 60, rage: 0 }));
        const sprites = loadSprites(make(), 3);
        let units = make(), ults = [], raf = 0, running = !still, visible = false, last = performance.now(), pause = 0;

        const step = () => {
            for (const u of units) {
                if (u.dead || --u.cd > 0) continue;
                const foes = units.filter((f) => f.side !== u.side && !f.dead);
                const front = foes.filter((f) => f.slot < 3);
                const pool = (u.class === 'guardian' || u.class === 'blade') && front.length ? front : foes;
                const f = pool[Math.floor(Math.random() * pool.length)];
                if (!f) continue;
                u.rage += 25;
                const ult = u.rage >= 100;
                if (ult) { u.rage = 0; ults.push({ id: u.id, x: u.x, y: u.y, color: lightOf(u, 3), life: 1 }); }
                u.lunge = 1; u.cd = 45 + Math.random() * 35; f.flash = 1;
                f.hp -= (ult ? 34 : 14) * (u.side === 'a' ? 1.15 : 1);
                if (f.hp <= 0) { f.hp = 0; f.dead = true; }
            }
        };
        const loop = (now) => {
            const dt = Math.min(100, now - last); last = now;
            if (running) {
                if (pause > 0) { pause -= dt; if (pause <= 0) { units = make(); ults = []; } } else { step(); }
                if (pause <= 0 && (!units.some((u) => u.side === 'a' && !u.dead) || !units.some((u) => u.side === 'd' && !u.dead))) pause = 1600;
            }
            drawBackground(ctx, 3, now, still);
            for (const u of [...units].sort((a, b) => a.y - b.y)) {
                drawUnit(ctx, u, sprites[u.id], now, still);
                u.lunge = Math.max(0, u.lunge - 0.05 * dt / 16); u.flash = Math.max(0, u.flash - 0.08 * dt / 16);
                if (u.dead) u.deadFor += dt;
            }
            for (const u of units) drawHud(ctx, u);
            drawUltimates(ctx, ults, still);
            ults = ults.map((r) => ({ ...r, life: r.life - 0.03 * dt / 16 })).filter((r) => r.life > 0);
            raf = visible ? requestAnimationFrame(loop) : 0;
        };
        // Draw only while the canvas is on screen: no frames are spent on a battle nobody sees.
        const io = new IntersectionObserver(([e]) => {
            visible = e.isIntersecting;
            running = visible && !still;
            if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
        }, { threshold: 0.05 });
        io.observe(c);
        return () => { cancelAnimationFrame(raf); io.disconnect(); };
    }, [still]);
    return <canvas ref={ref} width={SCENE_W * RES} height={SCENE_H * RES} role="img" aria-label="Looped auto-battle preview" className={`mx-auto block w-full rounded-xl border border-surface-2 ${className}`} />;
}
