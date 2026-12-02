import { useEffect, useRef, useState } from 'react';
import { BIOME } from '../../art/palette';

const FLOORS_PER_LAYER = 50;

/** Scroll position of the page as a floor of the first circle (0 at the top, 300 at the bottom). */
function useDescent(totalFloors) {
    const [layer, setLayer] = useState(0);
    const progress = useRef(0);
    const listeners = useRef(new Set());

    useEffect(() => {
        let raf = 0;
        const read = () => {
            raf = 0;
            const max = document.documentElement.scrollHeight - innerHeight;
            const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
            progress.current = p;
            const floor = Math.round(p * totalFloors);
            setLayer(Math.min(BIOME.length - 1, Math.floor(Math.max(0, floor - 1) / FLOORS_PER_LAYER)));
            listeners.current.forEach((fn) => fn(p, floor));
        };
        const onScroll = () => { raf ||= requestAnimationFrame(read); };
        read();
        addEventListener('scroll', onScroll, { passive: true });
        addEventListener('resize', onScroll);
        return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
    }, [totalFloors]);

    return { layer, listeners };
}

/** Compact depth readout for the landing header, with a thin biome-coloured bar on phones. */
export function DepthChip({ descent }) {
    const num = useRef(null);
    const bar = useRef(null);
    const biome = BIOME[descent.layer];
    useEffect(() => {
        const fn = (p, floor) => {
            if (num.current) num.current.textContent = floor;
            if (bar.current) bar.current.style.transform = `scaleX(${p})`;
        };
        descent.listeners.current.add(fn);
        return () => descent.listeners.current.delete(fn);
    }, [descent.listeners]);

    return (
        <>
            <span className="inline-flex items-center gap-2 rounded-full border border-surface-2 bg-bg/60 px-3 py-1.5 text-sm" aria-hidden>
                <span className="size-2 rounded-full transition-colors duration-500" style={{ background: biome.rim, boxShadow: `0 0 10px ${biome.rim}` }} />
                <span className="hidden text-muted sm:inline">Floor</span>
                <b ref={num} className="min-w-[3ch] font-display text-text tabular-nums">0</b>
                <span className="hidden max-w-36 truncate text-xs transition-colors duration-500 md:inline" style={{ color: biome.rim }}>{biome.name}</span>
            </span>
            <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 overflow-hidden min-[1400px]:hidden">
                <span ref={bar} className="block h-full origin-left transition-colors duration-500"
                    style={{ transform: 'scaleX(0)', background: `linear-gradient(90deg, ${BIOME.map((b) => b.rim).join(', ')})` }} />
            </span>
        </>
    );
}

/**
 * The descent gauge on the right edge (large screens): a track coloured by the six layers,
 * a tick every 10th floor (a boss) and every 50th (a new layer), and a glowing marker
 * that sinks with the page and flares when it enters a new layer.
 */
export function DepthGauge({ descent, totalFloors }) {
    const marker = useRef(null);
    const num = useRef(null);
    const fill = useRef(null);
    const biome = BIOME[descent.layer];

    useEffect(() => {
        const fn = (p, floor) => {
            if (marker.current) marker.current.style.top = `${p * 100}%`;
            if (fill.current) fill.current.style.height = `${p * 100}%`;
            if (num.current) num.current.textContent = floor;
        };
        descent.listeners.current.add(fn);
        return () => descent.listeners.current.delete(fn);
    }, [descent.listeners]);

    const layers = BIOME.length;
    return (
        <div aria-hidden className="pointer-events-none fixed right-6 top-1/2 z-20 hidden h-[64vh] -translate-y-1/2 min-[1400px]:block">
            <div className="relative h-full w-px">
                {/* dim full track, then the travelled part in the layer colours */}
                <span className="absolute inset-0 w-px opacity-25" style={{ background: `linear-gradient(${BIOME.map((b) => b.rim).join(', ')})` }} />
                <span ref={fill} className="absolute left-0 top-0 w-px overflow-hidden" style={{ height: 0 }}>
                    <span className="absolute left-0 top-0 block w-px" style={{ height: '64vh', background: `linear-gradient(${BIOME.map((b) => b.rim).join(', ')})`, boxShadow: '0 0 8px currentColor' }} />
                </span>
                {Array.from({ length: totalFloors / 10 + 1 }, (_, i) => {
                    const big = (i * 10) % FLOORS_PER_LAYER === 0;
                    const b = BIOME[Math.min(layers - 1, Math.floor(Math.max(0, i * 10 - 1) / FLOORS_PER_LAYER))];
                    return <span key={i} className="absolute -translate-y-1/2" style={{ top: `${(i * 10 * 100) / totalFloors}%`, left: big ? -5 : -2, width: big ? 11 : 5, height: 1, background: big ? b.rim : '#3a3f50' }} />;
                })}
                <span ref={marker} className="absolute left-0 -translate-x-1/2 -translate-y-1/2" style={{ top: 0 }}>
                    <span key={descent.layer} className="depth-flare absolute left-1/2 top-1/2 size-8 -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: `radial-gradient(circle, ${biome.rim}aa, transparent 70%)` }} />
                    <span className="relative block size-3 rotate-45 border transition-colors duration-500" style={{ background: biome.glow, borderColor: biome.rim, boxShadow: `0 0 14px ${biome.rim}` }} />
                    <span className="absolute right-6 top-1/2 -translate-y-1/2 whitespace-nowrap text-right">
                        <b ref={num} className="block font-display text-2xl leading-none text-text tabular-nums">0</b>
                        <span className="block text-[11px] transition-colors duration-500" style={{ color: biome.rim }}>{biome.name}</span>
                    </span>
                </span>
            </div>
        </div>
    );
}

export { useDescent };
