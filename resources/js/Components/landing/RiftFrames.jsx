import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';
import { useIsMobile, useReducedMotion } from './hooks';

gsap.registerPlugin(ScrollTrigger);

const name = (cfg, folder, i) => `${folder}/frame-${String(i + 1).padStart(4, '0')}.${cfg.ext ?? 'webp'}`;

/** Order to load frames in: first, last, then every 8th, 4th, 2nd, then the rest, so scrubbing works early. */
function loadOrder(count) {
    const seen = new Set();
    const out = [];
    const add = (i) => { if (i >= 0 && i < count && !seen.has(i)) { seen.add(i); out.push(i); } };
    add(0); add(count - 1);
    for (const step of [8, 4, 2, 1]) for (let i = 0; i < count; i += step) add(i);
    return out;
}

// Draws the frame for the current scroll position on a canvas, cropped like object-fit: cover.
export default function RiftFrames({ cfg }) {
    const canvas = useRef(null);
    const mobile = useIsMobile();
    const still = useReducedMotion();

    useEffect(() => {
        const folder = mobile && cfg.mobile ? cfg.mobile : cfg.desktop;
        const c = canvas.current;
        const ctx = c.getContext('2d');
        const frames = new Array(cfg.count);
        let current = 0;
        let cancelled = false;

        const draw = (index) => {
            // nearest loaded frame at or below the target, so fast scrolling never shows a blank canvas
            let i = index;
            while (i > 0 && !frames[i]?.complete) i--;
            const img = frames[i];
            if (!img?.complete || !img.naturalWidth) return;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const w = c.clientWidth * dpr, h = c.clientHeight * dpr;
            if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
            const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
            const dw = img.naturalWidth * s, dh = img.naturalHeight * s;
            ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
            // the first real frame is on screen: the static first screen from the HTML can go
            document.getElementById('boot-hero')?.remove();
        };

        const order = loadOrder(cfg.count);
        const first = order.filter((i) => i % 8 === 0 || i === cfg.count - 1);
        const rest = order.filter((i) => !first.includes(i));
        const queue = still ? [0] : first;
        let inFlight = 0;
        const pump = () => {
            while (!cancelled && inFlight < 6 && queue.length) {
                const i = queue.shift();
                const img = new Image();
                img.decoding = 'async';
                img.onload = img.onerror = () => { inFlight--; if (i <= current) draw(current); pump(); };
                img.src = name(cfg, folder, i);
                frames[i] = img;
                inFlight++;
            }
        };
        pump();
        const more = () => { removeEventListener('scroll', more); queue.push(...rest); pump(); };
        if (!still) addEventListener('scroll', more, { passive: true });

        const trigger = still ? null : ScrollTrigger.create({
            trigger: '[data-rift]', start: 'top top', end: 'bottom bottom', scrub: true,
            onUpdate: (self) => { current = Math.round(self.progress * (cfg.count - 1)); draw(current); },
        });
        const onResize = () => draw(current);
        addEventListener('resize', onResize);

        return () => { cancelled = true; trigger?.kill(); removeEventListener('resize', onResize); removeEventListener('scroll', more); };
    }, [cfg, mobile, still]);

    return <canvas ref={canvas} aria-hidden className="absolute inset-0 h-full w-full" />;
}
