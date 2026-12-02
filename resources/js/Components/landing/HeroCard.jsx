import { useRef } from 'react';
import HeroArt from '../HeroArt';

const GLOW = { Common: '#9AA0AE', Rare: '#4C8DFF', Epic: '#A855F7', Legendary: '#E8B45A' };

// Card tilts toward the cursor; border glows in the rarity colour.
export default function HeroCard({ hero, still, className = 'w-64' }) {
    const ref = useRef(null);
    const move = (e) => {
        if (still) return;
        const r = ref.current.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        ref.current.style.transform = `perspective(700px) rotateY(${x * 16}deg) rotateX(${-y * 16}deg)`;
    };
    const leave = () => { ref.current.style.transform = ''; };
    const col = GLOW[hero.rarity];
    const art = { ...hero, rarity: hero.rarity.toLowerCase() };
    return (
        <div ref={ref} onMouseMove={move} onMouseLeave={leave}
            className={`${className} shrink-0 snap-center rounded-2xl bg-surface p-4 transition-transform duration-150`}
            style={{ border: `1px solid ${col}`, boxShadow: `0 0 28px ${col}33` }}>
            <HeroArt hero={art} variant="full" alt={`${hero.name}, ${hero.cls}`} className="aspect-[200/260] w-full rounded-xl" />
            <h3 className="mt-3 font-display text-xl">{hero.name}</h3>
            <p className="text-sm text-muted">{hero.cls} · {hero.factionLabel}</p>
        </div>
    );
}
