// Header illustrations for the camp, the tower and the arena, in the same "glowing depth" style.
import { useReducedMotion } from './landing/hooks';

const sparks = (n, seed) => Array.from({ length: n }, (_, i) => {
    const x = 180 + Math.sin(i * 12.9898 + seed) * 22;
    return <circle key={i} className="scene-spark" cx={x} cy="150" r={0.8 + (i % 3) * 0.5} fill="#E8B45A" style={{ animationDelay: `${(i * 0.37) % 2.4}s` }} />;
});

export function CampScene({ className = '' }) {
    const still = useReducedMotion();
    return (
        <svg viewBox="0 0 360 200" className={className} aria-hidden preserveAspectRatio="xMidYMid slice">
            <defs>
                <radialGradient id="camp-rift" cx="50%" cy="0%" r="70%"><stop offset="0" stopColor="#6C4BFF" stopOpacity="0.55" /><stop offset="1" stopColor="#07080D" stopOpacity="0" /></radialGradient>
                <radialGradient id="camp-fire" cx="50%" cy="80%" r="55%"><stop offset="0" stopColor="#E8B45A" stopOpacity="0.7" /><stop offset="1" stopColor="#E8B45A" stopOpacity="0" /></radialGradient>
            </defs>
            <rect width="360" height="200" fill="#07080D" />
            <rect width="360" height="200" fill="url(#camp-rift)" />
            <path d="M150 0 L170 60 L160 90 L180 120 L200 90 L190 60 L210 0 Z" fill="#22D3EE" opacity="0.12" />
            <path d="M0 150 L40 120 L70 135 L110 100 L150 130 L220 110 L260 128 L300 96 L360 130 L360 200 L0 200 Z" fill="#0b0d14" />
            <ellipse cx="180" cy="170" rx="140" ry="50" fill="url(#camp-fire)" />
            {/* tents */}
            <path d="M58 172 L92 118 L126 172 Z" fill="#0d0f17" stroke="#E8B45A" strokeOpacity="0.35" /><path d="M92 118 L92 172" stroke="#E8B45A" strokeOpacity="0.25" />
            <path d="M240 174 L278 124 L316 174 Z" fill="#0d0f17" stroke="#E8B45A" strokeOpacity="0.35" /><path d="M262 174 L278 140 L294 174 Z" fill="#E8B45A" opacity="0.12" />
            {/* banner of the Order */}
            <path d="M210 176 L210 112" stroke="#9AA0AE" strokeWidth="2" /><path d="M210 114 L232 118 L226 128 L232 138 L210 134 Z" fill="#E8B45A" opacity="0.8" />
            {/* fire */}
            <path d="M166 178 L194 178 L186 172 L174 172 Z" fill="#2a1a0c" />
            <g className={still ? '' : 'scene-flame'} style={{ transformOrigin: '180px 176px' }}>
                <path d="M180 132 C196 152 196 166 186 176 L174 176 C164 166 166 150 180 132 Z" fill="#E5484D" opacity="0.9" />
                <path d="M180 146 C190 158 190 168 183 176 L177 176 C170 168 171 158 180 146 Z" fill="#E8B45A" />
                <path d="M180 158 C184 164 184 170 181 176 L179 176 C176 170 176 164 180 158 Z" fill="#fff1c9" />
            </g>
            {!still && sparks(9, 1)}
        </svg>
    );
}

export function TowerScene({ className = '' }) {
    return (
        <svg viewBox="0 0 360 140" className={className} aria-hidden preserveAspectRatio="xMidYMid slice">
            <defs><linearGradient id="tower-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#140f26" /><stop offset="1" stopColor="#07080D" /></linearGradient></defs>
            <rect width="360" height="140" fill="url(#tower-sky)" />
            {/* the tower rises out of frame: no top floor */}
            <path d="M150 140 L156 0 L204 0 L210 140 Z" fill="#0b0d14" stroke="#A855F7" strokeOpacity="0.5" />
            {Array.from({ length: 7 }, (_, i) => <rect key={i} x="174" y={12 + i * 18} width="12" height="8" rx="2" fill="#A855F7" opacity={0.25 + (i % 3) * 0.2} />)}
            <path d="M156 30 L204 30 M154 70 L206 70 M152 110 L208 110" stroke="#A855F7" strokeOpacity="0.3" />
            <path d="M0 140 L60 118 L120 130 L150 140 Z M210 140 L250 126 L320 120 L360 132 L360 140 Z" fill="#05060a" />
            <circle cx="180" cy="0" r="60" fill="#A855F7" opacity="0.12" />
        </svg>
    );
}

export function ArenaScene({ className = '' }) {
    return (
        <svg viewBox="0 0 360 140" className={className} aria-hidden preserveAspectRatio="xMidYMid slice">
            <defs><radialGradient id="arena-light" cx="50%" cy="100%" r="70%"><stop offset="0" stopColor="#E5484D" stopOpacity="0.45" /><stop offset="1" stopColor="#07080D" stopOpacity="0" /></radialGradient></defs>
            <rect width="360" height="140" fill="#07080D" /><rect width="360" height="140" fill="url(#arena-light)" />
            {Array.from({ length: 9 }, (_, i) => {
                const x = 12 + i * 40;
                return <path key={i} d={`M${x} 140 L${x} 70 Q${x + 18} 46 ${x + 36} 70 L${x + 36} 140 L${x + 30} 140 L${x + 30} 76 Q${x + 18} 60 ${x + 6} 76 L${x + 6} 140 Z`} fill="#0b0d14" stroke="#E5484D" strokeOpacity="0.35" />;
            })}
            <path d="M0 62 L360 62 L360 54 L0 54 Z" fill="#0b0d14" stroke="#E5484D" strokeOpacity="0.3" />
            <ellipse cx="180" cy="136" rx="120" ry="10" fill="#E5484D" opacity="0.15" />
        </svg>
    );
}
