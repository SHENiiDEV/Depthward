import { useEffect, useRef } from 'react';

// Boss silhouette whose eyes follow the cursor.
export default function BossEyes({ still }) {
    const svg = useRef(null);
    useEffect(() => {
        if (still) return;
        const pupils = svg.current.querySelectorAll('[data-pupil]');
        const f = (e) => {
            const r = svg.current.getBoundingClientRect();
            const nx = ((e.clientX - r.left) / r.width - 0.5) * 2, ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
            pupils.forEach((p) => p.setAttribute('transform', `translate(${Math.max(-1, Math.min(1, nx)) * 7} ${Math.max(-1, Math.min(1, ny)) * 5})`));
        };
        addEventListener('pointermove', f);
        return () => removeEventListener('pointermove', f);
    }, [still]);
    return (
        <svg ref={svg} viewBox="0 0 400 300" role="img" aria-label="A silhouette of the Abyss boss, eyes glowing" className="mx-auto w-full max-w-lg">
            <defs><radialGradient id="eye"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#22D3EE" /></radialGradient></defs>
            <path d="M40 300 L70 120 L130 150 L160 40 L200 110 L240 40 L270 150 L330 120 L360 300 Z" fill="#000" stroke="#12141C" strokeWidth="2" />
            {[150, 250].map((x) => (
                <g key={x}>
                    <ellipse cx={x} cy="150" rx="22" ry="12" fill="url(#eye)" opacity="0.9" />
                    <ellipse data-pupil cx={x} cy="150" rx="5" ry="10" fill="#07080D" />
                </g>
            ))}
        </svg>
    );
}
