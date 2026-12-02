// Painted header illustrations for the game screens.
import { useReducedMotion } from './landing/hooks';

/** A painted scene cropped to its container, with a soft vignette so overlaid text stays legible. */
function Painted({ name, position = 'center', className = '', children }) {
    return (
        <div className={`${className.includes('absolute') ? '' : 'relative'} overflow-hidden bg-bg ${className}`} aria-hidden>
            <img src={`/art/scenes/${name}.webp`} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: position }} />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(7,8,13,0.7))]" />
            {children}
        </div>
    );
}

/** Embers drifting up from the campfire. */
function Embers({ count = 9 }) {
    return (
        <svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
            {Array.from({ length: count }, (_, i) => (
                <circle key={i} className="scene-spark" cx={215 + Math.sin(i * 12.9898) * 26} cy="150" r={0.8 + (i % 3) * 0.5} fill="#E8B45A" style={{ animationDelay: `${(i * 0.37) % 2.4}s` }} />
            ))}
        </svg>
    );
}

export function CampScene({ className = '' }) {
    const still = useReducedMotion();
    return (
        <Painted name="camp" position="60% 60%" className={className}>
            {!still && <Embers />}
        </Painted>
    );
}

export function TowerScene({ className = '' }) {
    return <Painted name="tower" position="62% 40%" className={className} />;
}

export function ArenaScene({ className = '' }) {
    return <Painted name="arena" position="60% 55%" className={className} />;
}

export function SummonScene({ className = '' }) {
    return <Painted name="summon" position="50% 70%" className={className} />;
}

export function ExpeditionScene({ className = '' }) {
    return <Painted name="expeditions" position="50% 50%" className={className} />;
}

export function ShopScene({ className = '' }) {
    return <Painted name="shop" position="60% 50%" className={className} />;
}

export function AbyssScene({ className = '' }) {
    return <Painted name="abyss" position="55% 60%" className={className} />;
}

export function SeasonScene({ className = '', children }) {
    return <Painted name="season" position="70% 50%" className={className}>{children}</Painted>;
}

export function DescentScene({ className = '' }) {
    return <Painted name="battle-b5" position="50% 30%" className={className} />;
}
