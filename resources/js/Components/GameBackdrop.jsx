import { useEffect, useRef, useState } from 'react';
import { BIOME } from '../art/palette';
import { useIsMobile, useReducedMotion } from './landing/hooks';

const FLOORS_PER_LAYER = 50;

/**
 * Embers and motes rising through the backdrop, in the colour of the current layer.
 * One small canvas at device pixel ratio 1; it stops while the tab is hidden.
 */
function Embers({ color, count }) {
    const canvas = useRef(null);

    useEffect(() => {
        const el = canvas.current;
        const ctx = el.getContext('2d');
        let w = 0, h = 0, raf = 0, last = performance.now();
        const resize = () => { w = el.width = innerWidth; h = el.height = innerHeight; };
        resize();

        const spawn = (anywhere) => ({
            x: Math.random() * w,
            y: anywhere ? Math.random() * h : h + 10,
            r: Math.random() < 0.15 ? 2 + Math.random() * 2.5 : 0.6 + Math.random() * 1.4,
            vy: 10 + Math.random() * 28,
            sway: 8 + Math.random() * 22,
            phase: Math.random() * Math.PI * 2,
            life: 0.4 + Math.random() * 0.6,
        });
        const motes = Array.from({ length: count }, () => spawn(true));

        const frame = (now) => {
            const dt = Math.min(0.05, (now - last) / 1000);
            last = now;
            ctx.clearRect(0, 0, w, h);
            ctx.globalCompositeOperation = 'lighter';
            for (const m of motes) {
                m.y -= m.vy * dt;
                m.phase += dt * 0.9;
                if (m.y < -20) Object.assign(m, spawn(false));
                const x = m.x + Math.sin(m.phase) * m.sway;
                // brightest mid-screen, fading near the top so they burn out rather than vanish
                const alpha = m.life * Math.min(1, m.y / (h * 0.35)) * (0.65 + 0.35 * Math.sin(m.phase * 3));
                const g = ctx.createRadialGradient(x, m.y, 0, x, m.y, m.r * 4);
                g.addColorStop(0, `${color}${Math.round(Math.max(0, alpha) * 255).toString(16).padStart(2, '0')}`);
                g.addColorStop(1, `${color}00`);
                ctx.fillStyle = g;
                ctx.fillRect(x - m.r * 4, m.y - m.r * 4, m.r * 8, m.r * 8);
            }
            raf = requestAnimationFrame(frame);
        };

        const start = () => { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame); };
        const onVisibility = () => (document.hidden ? cancelAnimationFrame(raf) : start());
        start();
        addEventListener('resize', resize);
        document.addEventListener('visibilitychange', onVisibility);
        return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); document.removeEventListener('visibilitychange', onVisibility); };
    }, [color, count]);

    return <canvas ref={canvas} className="absolute inset-0 h-full w-full" />;
}

/**
 * The world behind the game screens: the painted layer the squad has reached, a slow camera drift,
 * fog rolling across and embers rising. It changes with depth and cross-fades into the next layer.
 */
export default function GameBackdrop({ depth = 0 }) {
    const still = useReducedMotion();
    const mobile = useIsMobile();
    const layer = Math.min(BIOME.length - 1, Math.floor(Math.max(0, depth - 1) / FLOORS_PER_LAYER));
    const biome = BIOME[layer];

    // Keep the previous layer underneath while the new one fades in.
    const [shown, setShown] = useState([layer]);
    useEffect(() => {
        setShown((s) => (s[s.length - 1] === layer ? s : [s[s.length - 1], layer]));
        const t = setTimeout(() => setShown([layer]), 2000);
        return () => clearTimeout(t);
    }, [layer]);

    return (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-bg">
            {/* Phones: one painting. Wide screens: the painting on each side of the column, the right one mirrored. */}
            {(mobile ? ['full'] : ['left', 'right']).map((side) => (
                <div key={side} className={`absolute inset-y-0 overflow-hidden ${side === 'full' ? 'inset-x-0' : side === 'left' ? 'left-0 w-1/2' : 'right-0 w-1/2 -scale-x-100'}`}>
                    {shown.map((l, i) => (
                        <img key={l} src={`/art/scenes/battle-b${l}.webp`} alt="" decoding="async" fetchPriority="low"
                            className={`backdrop-drift absolute inset-0 h-full w-full object-cover object-[50%_25%] ${i > 0 ? 'backdrop-fade-in' : ''}`}
                            style={{ filter: 'brightness(0.75) saturate(1.2) blur(1px)', animationPlayState: still ? 'paused' : 'running' }} />
                    ))}
                </div>
            ))}
            <div className="backdrop-fog absolute inset-y-0 left-0 w-[200%] opacity-30 mix-blend-screen"
                style={{ backgroundImage: 'url(/art/landing/fog.webp)', backgroundSize: '50% 100%', backgroundRepeat: 'repeat-x', animationPlayState: still ? 'paused' : 'running' }} />
            <div className="absolute inset-0 transition-[background] duration-[2000ms]"
                style={{ background: `radial-gradient(ellipse 60% 50% at 50% 110%, ${biome.glow}55, transparent 70%)` }} />
            {!still && <Embers color={biome.rim} count={mobile ? 22 : 55} />}
            {/* darker towards the edges so the column of content stays the brightest thing */}
            <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 80% 90% at 50% 45%, transparent 45%, rgba(7,8,13,0.7) 100%)' }} />
        </div>
    );
}
