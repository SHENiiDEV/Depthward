import { useEffect, useRef } from 'react';
import { artUrl, rasterUrl } from '../../art/manifest';

// "The Abyss looks back": the Heart-of-the-Rift boss from the bestiary, its eye tracking the cursor.
const BOSS = { key: 'b5-boss', name: 'Boss: Maw', class: 'guardian', faction: 'ashen', enemy: true, biome: 5, boss: true };

export default function AbyssBoss({ still }) {
    const pupil = useRef(null);
    const box = useRef(null);
    useEffect(() => {
        if (still || !pupil.current) return undefined;
        const f = (e) => {
            const r = box.current.getBoundingClientRect();
            const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
            const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.42) * 2));
            pupil.current.setAttribute('transform', `translate(${nx * 6} ${ny * 4})`);
        };
        addEventListener('pointermove', f);
        return () => removeEventListener('pointermove', f);
    }, [still]);

    return (
        <div ref={box} className="relative mx-auto aspect-[200/260] w-full max-w-sm">
            <div aria-hidden className="absolute inset-[-20%] rounded-full bg-[radial-gradient(circle,#6C4BFF44,transparent_65%)]" />
            <img src={artUrl(BOSS, 'figure')} alt="A tentacled spawn of the Abyss with a single burning eye" loading="lazy" className="relative h-full w-full" />
            {/* the eye sits at (100, 109) in the figure's 200x260 space once the boss scale is applied */}
            {!rasterUrl(BOSS.key, 'figure', 'enemies') && <svg viewBox="0 0 200 260" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
                <circle cx="100" cy="109" r="12.5" fill="#ff3b3b" />
                <circle cx="100" cy="109" r="16" fill="#ff3b3b" opacity="0.25" className={still ? '' : 'animate-pulse'} />
                <g ref={pupil}><ellipse cx="100" cy="109" rx="3.4" ry="9.5" fill="#07080D" /></g>
            </svg>}
        </div>
    );
}
