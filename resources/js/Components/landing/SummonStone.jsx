// Summon stone: cracks glow when the button next to it is hovered (parent sets data-hot).
export default function SummonStone({ hot }) {
    return (
        <svg viewBox="0 0 200 240" className="mx-auto w-40" aria-hidden>
            <defs><linearGradient id="crack" x1="0" x2="1"><stop offset="0" stopColor="#6C4BFF" /><stop offset="1" stopColor="#22D3EE" /></linearGradient></defs>
            <path d="M100 10 L170 60 L185 160 L130 230 L55 225 L15 150 L35 55 Z" fill="#1B1E2A" stroke="#2a2e3f" strokeWidth="3"
                style={{ transform: hot ? 'scale(1.04)' : 'none', transformOrigin: 'center', transition: 'transform .3s' }} />
            <path d="M100 10 L95 80 L120 120 L90 170 L130 230 M95 80 L55 110 M120 120 L170 140" fill="none" stroke="url(#crack)" strokeWidth={hot ? 5 : 1.5}
                style={{ filter: hot ? 'drop-shadow(0 0 10px #22D3EE)' : 'none', transition: 'all .35s' }} />
        </svg>
    );
}
