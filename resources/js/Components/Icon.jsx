// Inline SVG icon set in the game's palette (replaces emoji, which render differently on every OS).
const PATHS = {
    energy: { color: '#E8B45A', d: <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" /> },
    gold: { color: '#E8B45A', d: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4.5" fill="none" stroke="#07080D" strokeWidth="1.5" /></> },
    crystal: { color: '#22D3EE', d: <><path d="M12 2 4 9l8 13 8-13-8-7z" /><path d="M4 9h16M12 2l-3 7 3 13 3-13-3-7" fill="none" stroke="#07080D" strokeWidth="1" opacity="0.6" /></> },
    scroll: { color: '#ECE9E1', d: <><rect x="6" y="5" width="12" height="14" rx="1" opacity="0.85" /><rect x="4" y="3" width="16" height="4" rx="2" /><rect x="4" y="17" width="16" height="4" rx="2" /><path d="M9 10h6M9 13h4" stroke="#07080D" strokeWidth="1.4" strokeLinecap="round" /></> },
    rune: { color: '#A855F7', d: <><path d="M5 3h14v18H5z" opacity="0.25" /><path d="M9 6v12M9 6l6 5-6 4M15 11v7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></> },
    shard: { color: '#6C4BFF', d: <><path d="M12 2 6 10l3 12 9-9-6-11z" /><path d="M12 2v20" stroke="#22D3EE" strokeWidth="1" opacity="0.7" /></> },
    star: { color: '#E8B45A', d: <path d="m12 3 2.6 5.6 6.1.7-4.5 4.1 1.2 6L12 16.4 6.6 19.4l1.2-6L3.3 9.3l6.1-.7z" /> },
    token: { color: '#E5484D', d: <><path d="M12 2 20 6v6c0 5-4 8-8 10-4-2-8-5-8-10V6z" /><path d="M9 12l2 2 4-4" fill="none" stroke="#07080D" strokeWidth="2" /></> },
    soundOn: { color: '#ECE9E1', d: <><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="M16 8a5 5 0 0 1 0 8M18.5 5.5a8.5 8.5 0 0 1 0 13" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></> },
    soundOff: { color: '#9AA0AE', d: <><path d="M4 9h4l5-4v14l-5-4H4z" /><path d="m16 9 5 6m0-6-5 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></> },
    camp: { color: 'currentColor', d: <><path d="M12 3c2 3 4 4.5 4 7.5a4 4 0 0 1-8 0C8 8 10 7 12 3z" /><path d="M4 21l16-4M20 21 4 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></> },
    heroes: { color: 'currentColor', d: <path d="M12 2c4 0 7 3 7 7v5l-3 3v4H8v-4l-3-3V9c0-4 3-7 7-7zm-4 9v2h3v-2zm5 0v2h3v-2z" fillRule="evenodd" /> },
    descent: { color: 'currentColor', d: <><path d="M3 3h5l-2 6 3 5-1 7H3zM21 3h-5l2 6-3 5 1 7h5z" opacity="0.55" /><path d="M12 5v12m-4-4 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></> },
    summon: { color: 'currentColor', d: <><path d="M12 2 20 7l1 9-6 6H9l-6-6 1-9z" opacity="0.55" /><path d="M12 4l-1 6 3 4-2 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></> },
    shop: { color: 'currentColor', d: <><path d="M5 8h14l-1 13H6z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="2" /></> },
    weapon: { color: 'currentColor', d: <path d="M19 3h2v2L10 16l1.5 1.5-1.5 1.5-1.5-1.5L6 20l-2-2 2.5-2.5L5 14l1.5-1.5L8 14z" /> },
    armor: { color: 'currentColor', d: <path d="M8 3 4 5v6l2 1v9h12v-9l2-1V5l-4-2-4 3z" /> },
    helm: { color: 'currentColor', d: <path d="M12 3a8 8 0 0 1 8 8v6l-3 3h-3v-6h-4v6H7l-3-3v-6a8 8 0 0 1 8-8zm-5 8v2h4v-2zm6 0v2h4v-2z" fillRule="evenodd" /> },
    ring: { color: 'currentColor', d: <><circle cx="12" cy="15" r="6" fill="none" stroke="currentColor" strokeWidth="2.4" /><path d="m12 2 3 4-3 3-3-3z" /></> },
};

export default function Icon({ name, size = 16, className = '', color, label }) {
    const icon = PATHS[name];
    if (!icon) return null;
    return (
        <svg viewBox="0 0 24 24" width={size} height={size} fill={color ?? icon.color} className={`inline-block shrink-0 align-[-0.15em] ${className}`}
            style={{ color: color ?? (icon.color === 'currentColor' ? undefined : icon.color) }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
            {icon.d}
        </svg>
    );
}

/** An amount with its resource icon, e.g. <Amount icon="gold" value={120} />. */
export function Amount({ icon, value, label, className = '', size = 14, color }) {
    return (
        <span className={`inline-flex items-center gap-1 whitespace-nowrap ${className}`}>
            <Icon name={icon} size={size} label={label} color={color} />{value}
        </span>
    );
}
