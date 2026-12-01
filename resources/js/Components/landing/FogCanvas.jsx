import { useEffect, useRef } from 'react';

// Fixed background: fog blobs + sparks drifting upward while the "camera" descends.
export default function FogCanvas() {
    const ref = useRef(null);
    useEffect(() => {
        const c = ref.current, ctx = c.getContext('2d');
        let w, h, raf, t = 0;
        const resize = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
        resize(); addEventListener('resize', resize);
        const sparks = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), s: 0.5 + Math.random() * 1.5, v: 0.0002 + Math.random() * 0.0006 }));
        const fog = Array.from({ length: 6 }, (_, i) => ({ x: Math.random(), y: Math.random(), r: 200 + Math.random() * 250, p: i * 1.7 }));
        const loop = () => {
            t += 0.004;
            ctx.clearRect(0, 0, w, h);
            const depth = Math.min(1, scrollY / Math.max(1, document.body.scrollHeight - innerHeight));
            const hue = 250 - depth * 60; // violet -> cold cyan with depth
            for (const f of fog) {
                const x = (f.x + Math.sin(t + f.p) * 0.08) * w, y = (f.y + Math.cos(t * 0.8 + f.p) * 0.06) * h;
                const g = ctx.createRadialGradient(x, y, 0, x, y, f.r);
                g.addColorStop(0, `hsla(${hue},70%,45%,0.10)`); g.addColorStop(1, 'transparent');
                ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
            }
            ctx.fillStyle = '#E8B45A';
            for (const s of sparks) {
                s.y -= s.v * 16; if (s.y < 0) { s.y = 1; s.x = Math.random(); }
                ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t * 3 + s.x * 20));
                ctx.fillRect(s.x * w, s.y * h, s.s, s.s);
            }
            ctx.globalAlpha = 1;
            raf = requestAnimationFrame(loop);
        };
        loop();
        return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); };
    }, []);
    return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 -z-10" />;
}
