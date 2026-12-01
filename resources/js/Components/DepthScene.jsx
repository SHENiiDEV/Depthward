import { useMemo } from 'react';
import { depthHue } from '../art/palette';
import { useReducedMotion } from './landing/hooks';

// Rock walls as a repeating tile: background-position animates without a visible seam, so each new floor
// slides the "camera" down with parallax (near layers move faster than far ones).
function wallTile(seed, fill, rim, reach) {
    let s = seed;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const N = 16;
    const xs = Array.from({ length: N }, (_, i) => 18 + reach * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.7 + seed))) * (0.7 + r() * 0.3));
    xs[N - 1] = xs[0]; // seamless when the tile repeats vertically
    const edge = (side) => xs.map((x, i) => `${(side === 'l' ? x : 400 - x).toFixed(1)},${((i / (N - 1)) * 300).toFixed(1)}`).join(' ');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="none">
        <polygon points="0,0 ${edge('l')} 0,300" fill="${fill}"/><polyline points="${edge('l')}" fill="none" stroke="${rim}" stroke-width="1.1" stroke-opacity="0.45"/>
        <polygon points="400,0 ${edge('r')} 400,300" fill="${fill}"/><polyline points="${edge('r')}" fill="none" stroke="${rim}" stroke-width="1.1" stroke-opacity="0.45"/></svg>`;
    return `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}")`;
}

export default function DepthScene({ depth = 0, className = '', tall = false }) {
    const still = useReducedMotion();
    const layer = Math.floor(Math.max(0, depth - 1) / 50);
    const hue = depthHue(layer);
    const rim = `hsl(${hue} 80% 65%)`;
    const layers = useMemo(() => [
        { img: wallTile(11 + layer, '#0f1119', rim, 60), speed: 18, size: tall ? 900 : 300 },
        { img: wallTile(29 + layer, '#0a0b12', rim, 90), speed: 34, size: tall ? 700 : 240 },
        { img: wallTile(53 + layer, '#050609', rim, 120), speed: 60, size: tall ? 520 : 190 },
    ], [layer, rim, tall]);

    return (
        <div aria-hidden className={`${/\b(absolute|fixed)\b/.test(className) ? '' : 'relative'} overflow-hidden ${className}`} style={{ background: `radial-gradient(ellipse at 50% 40%, hsl(${hue} 70% 22% / 0.9), #07080D 70%)` }}>
            <div className="absolute inset-x-1/3 inset-y-0" style={{ background: `linear-gradient(180deg, hsl(${hue} 90% 70% / 0.18), transparent 70%)`, filter: 'blur(12px)' }} />
            {layers.map((l, i) => (
                <div key={i} className="absolute inset-0"
                    style={{
                        backgroundImage: l.img, backgroundRepeat: 'repeat-y', backgroundSize: `100% ${l.size}px`,
                        backgroundPositionY: `${-depth * l.speed}px`,
                        transition: still ? 'none' : 'background-position 1.1s cubic-bezier(.2,.7,.2,1)',
                    }} />
            ))}
        </div>
    );
}
