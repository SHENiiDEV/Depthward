import { useId } from 'react';

/** The Rift Gate: a gold arch over a chasm with the glowing rift running down into it. */
export function LogoMark({ className = 'size-8', title }) {
    const id = useId().replace(/:/g, '');
    const g = (name) => `dw-${name}-${id}`;
    return (
        <svg viewBox="0 0 64 64" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
            <defs>
                <linearGradient id={g('gold')} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#FFE7B0" /><stop offset="0.45" stopColor="#E8B45A" /><stop offset="1" stopColor="#A06C22" />
                </linearGradient>
                <linearGradient id={g('rift')} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#F2FDFF" /><stop offset="0.3" stopColor="#22D3EE" /><stop offset="1" stopColor="#7B5CFF" />
                </linearGradient>
                <radialGradient id={g('glow')} cx="0.5" cy="0.7" r="0.55">
                    <stop offset="0" stopColor="#3FD9F2" stopOpacity="0.6" /><stop offset="0.6" stopColor="#6C4BFF" stopOpacity="0.18" /><stop offset="1" stopColor="#6C4BFF" stopOpacity="0" />
                </radialGradient>
                <clipPath id={g('arch')}><path d="M8 61 V29 C8 15 18 6 32 2 C46 6 56 15 56 29 V61 Z" /></clipPath>
            </defs>
            <path d="M8 61 V29 C8 15 18 6 32 2 C46 6 56 15 56 29 V61 Z" fill="#090B14" />
            <g clipPath={`url(#${g('arch')})`}>
                <rect width="64" height="64" fill={`url(#${g('glow')})`} />
                <path d="M0 22 L17 26 L22 36 L27 44 L29.5 64 L0 64 Z" fill="#151A2A" />
                <path d="M64 20 L47 25 L43 35 L37 45 L34.5 64 L64 64 Z" fill="#151A2A" />
                <path d="M8 23.5 L17 26 L22 36 L27 44 L29.5 64" fill="none" stroke="#E8B45A" strokeOpacity="0.55" strokeWidth="1" />
                <path d="M56 22.5 L47 25 L43 35 L37 45 L34.5 64" fill="none" stroke="#E8B45A" strokeOpacity="0.55" strokeWidth="1" />
                <path d="M32 14 L33.6 24 L31.4 31 L34.4 40 L31 48 L35.5 64 L28.5 64 L30.4 48 L28.6 40 L31.6 31 L30.6 24 Z" fill={`url(#${g('rift')})`} />
            </g>
            <path d="M8 61 V29 C8 15 18 6 32 2 C46 6 56 15 56 29 V61 Z" fill="none" stroke={`url(#${g('gold')})`} strokeWidth="3.4" strokeLinejoin="round" />
            <path d="M32 0.2 L35.2 4 L32 7.8 L28.8 4 Z" fill={`url(#${g('gold')})`} stroke="#090B14" strokeWidth="0.8" />
            <path d="M4 61 H60" stroke={`url(#${g('gold')})`} strokeWidth="3.4" strokeLinecap="round" />
        </svg>
    );
}

/** Emblem plus the wordmark in gold-cut Cinzel. `size` scales both. */
export default function Logo({ size = 'md', className = '' }) {
    const s = { sm: ['size-7', 'text-lg'], md: ['size-8', 'text-xl'], lg: ['size-11', 'text-3xl'] }[size];
    return (
        <span className={`inline-flex items-center gap-2 ${className}`}>
            <LogoMark className={`${s[0]} shrink-0 drop-shadow-[0_0_8px_rgba(34,211,238,0.35)]`} />
            <span className={`logo-word font-display font-bold ${s[1]}`}>Depthward</span>
        </span>
    );
}
