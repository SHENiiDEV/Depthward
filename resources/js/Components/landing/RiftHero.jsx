import { Link } from '@inertiajs/react';
import { LogoMark } from '../Logo';
import { useEffect, useMemo } from 'react';
import { heroDataUrl } from '../../art/heroSvg';
import { LANDING_FRAMES, LANDING_RASTER } from '../../art/manifest';
import { useIsMobile } from './hooks';
import RiftFrames from './RiftFrames';

// Scroll-driven header: the screen stays pinned while five layers slide up at different speeds,
// so the camera seems to sink into the Rift. Speeds are read by the GSAP timeline in Landing.jsx.
export const RIFT_LAYERS = [
    { key: 'sky', speed: 0.12 },
    { key: 'far', speed: 0.35 },
    { key: 'mid', speed: 0.7 },
    { key: 'near', speed: 1.35 },
    { key: 'fog', speed: 1.9 },
];

function jag(seed, from, to, side, reach, steps = 22) {
    let s = seed;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const pts = [];
    for (let i = 0; i <= steps; i++) {
        const y = from + ((to - from) * i) / steps;
        const x = reach[0] + (reach[1] - reach[0]) * (0.35 + 0.65 * r());
        pts.push(side === 'l' ? `${x.toFixed(0)},${y.toFixed(0)}` : `${(1600 - x).toFixed(0)},${y.toFixed(0)}`);
    }
    return pts.join(' ');
}

const SQUAD = [['varyn', 'guardian', 'order'], ['kaelith', 'blade', 'exiles'], ['vael', 'marksman', 'deepborn'], ['mirel', 'mage', 'deepborn'], ['thane', 'warden', 'order']];

function VectorLayer({ kind }) {
    const art = useMemo(() => {
        switch (kind) {
            case 'sky':
                return (
                    <>
                        <defs>
                            <linearGradient id="rh-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1440" /><stop offset="0.5" stopColor="#0b0b1d" /><stop offset="1" stopColor="#07080D" /></linearGradient>
                            <radialGradient id="rh-rift" cx="50%" cy="55%" r="50%"><stop offset="0" stopColor="#e6fbff" stopOpacity="0.95" /><stop offset="0.12" stopColor="#22D3EE" stopOpacity="0.8" /><stop offset="0.45" stopColor="#6C4BFF" stopOpacity="0.45" /><stop offset="1" stopColor="#6C4BFF" stopOpacity="0" /></radialGradient>
                        </defs>
                        <rect width="1600" height="1000" fill="url(#rh-sky)" />
                        {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={(i * 397) % 1600} cy={(i * 211) % 560} r={(i % 3) * 0.6 + 0.6} fill="#ECE9E1" opacity={0.15 + (i % 5) / 10} />)}
                        <ellipse cx="800" cy="720" rx="230" ry="620" fill="url(#rh-rift)" />
                    </>
                );
            case 'far':
                return (
                    <>
                        <polygon points={`0,0 ${jag(3, 0, 1000, 'l', [470, 610])} 0,1000`} fill="#0e1022" />
                        <polyline points={jag(3, 0, 1000, 'l', [470, 610])} fill="none" stroke="#6C4BFF" strokeOpacity="0.45" strokeWidth="2" />
                        <polygon points={`1600,0 ${jag(7, 0, 1000, 'r', [470, 610])} 1600,1000`} fill="#0e1022" />
                        <polyline points={jag(7, 0, 1000, 'r', [470, 610])} fill="none" stroke="#6C4BFF" strokeOpacity="0.45" strokeWidth="2" />
                    </>
                );
            case 'mid':
                return (
                    <>
                        <polygon points={`0,120 ${jag(11, 120, 1000, 'l', [330, 520])} 0,1000`} fill="#090a14" />
                        <polyline points={jag(11, 120, 1000, 'l', [330, 520])} fill="none" stroke="#22D3EE" strokeOpacity="0.4" strokeWidth="2" />
                        <polygon points={`1600,60 ${jag(13, 60, 1000, 'r', [330, 520])} 1600,1000`} fill="#090a14" />
                        <polyline points={jag(13, 60, 1000, 'r', [330, 520])} fill="none" stroke="#22D3EE" strokeOpacity="0.4" strokeWidth="2" />
                        {/* floating shards of rock over the abyss */}
                        <path d="M700 560 l40 -18 l26 22 l-30 30 z M880 470 l30 -10 l14 20 l-26 18 z M760 760 l22 -8 l12 14 l-20 12 z" fill="#0b0d18" stroke="#22D3EE" strokeOpacity="0.5" />
                    </>
                );
            case 'near':
                return (
                    <>
                        <defs><radialGradient id="rh-torch" cx="30%" cy="62%" r="30%"><stop offset="0" stopColor="#E8B45A" stopOpacity="0.45" /><stop offset="1" stopColor="#E8B45A" stopOpacity="0" /></radialGradient></defs>
                        <rect width="1600" height="1000" fill="url(#rh-torch)" />
                        <polygon points={`0,380 ${jag(17, 380, 1000, 'l', [160, 330], 14)} 0,1000`} fill="#040509" />
                        <polygon points={`1600,300 ${jag(19, 300, 1000, 'r', [150, 320], 14)} 1600,1000`} fill="#040509" />
                        {/* the ledge where the Order stands: wide composition on desktop, centred one for narrow screens */}
                        <g className="hidden md:inline">
                            <path d="M0 700 L640 680 L700 700 L690 716 L560 730 L0 760 Z" fill="#040509" stroke="#E8B45A" strokeOpacity="0.55" strokeWidth="2" />
                            {SQUAD.map(([key, cls, faction], i) => (
                                <image key={key} href={heroDataUrl({ key, name: key, class: cls, faction, rarity: 'rare' }, 'figure')} x={300 + i * 64} y={580 - (i % 2) * 6} width="80" height="104" />
                            ))}
                            <path d="M262 700 L262 600" stroke="#9AA0AE" strokeWidth="3" /><path d="M262 602 L300 610 L290 626 L300 642 L262 636 Z" fill="#E8B45A" opacity="0.9" />
                        </g>
                        <g className="md:hidden">
                            <path d="M540 742 L960 730 L1000 744 L990 756 L900 766 L540 780 Z" fill="#040509" stroke="#E8B45A" strokeOpacity="0.55" strokeWidth="2" />
                            {SQUAD.map(([key, cls, faction], i) => (
                                <image key={key} href={heroDataUrl({ key, name: key, class: cls, faction, rarity: 'rare' }, 'figure')} x={640 + i * 64} y={634 - (i % 2) * 5} width="80" height="104" />
                            ))}
                            <path d="M610 744 L610 652" stroke="#9AA0AE" strokeWidth="3" /><path d="M610 654 L646 661 L637 676 L646 690 L610 685 Z" fill="#E8B45A" opacity="0.9" />
                        </g>
                    </>
                );
            default:
                return (
                    <>
                        <defs><linearGradient id="rh-fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#07080D" stopOpacity="0" /><stop offset="0.7" stopColor="#0b0d18" stopOpacity="0.75" /><stop offset="1" stopColor="#07080D" /></linearGradient></defs>
                        <rect y="560" width="1600" height="440" fill="url(#rh-fog)" />
                        {Array.from({ length: 26 }, (_, i) => <circle key={i} className="scene-spark" cx={(i * 263) % 1600} cy={800 + (i % 7) * 26} r={1.4 + (i % 3)} fill={i % 4 ? '#22D3EE' : '#E8B45A'} style={{ animationDelay: `${(i * 0.31) % 2.4}s` }} />)}
                    </>
                );
        }
    }, [kind]);

    const stretch = kind === 'far' || kind === 'mid';
    return <svg viewBox="0 0 1600 1000" preserveAspectRatio={stretch ? 'none' : 'xMidYMid slice'} className="absolute inset-0 h-full w-full">{art}</svg>;
}

const fade = { maskImage: 'linear-gradient(to bottom, #000 72%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, #000 72%, transparent)' };

function RasterLayers({ layers }) {
    const mobile = useIsMobile();
    return layers.map((l, i) => (
        <div key={l.src} data-rift-layer={l.speed} aria-hidden className="absolute inset-x-0 will-change-transform" style={{ top: mobile && l.mobileTop ? `${l.mobileTop}vh` : 0, height: `${l.height}vh`, ...(l.fadeBottom ? fade : {}) }}>
            <img src={l.src} alt="" decoding="async" fetchpriority={i === 0 ? 'high' : 'auto'}
                className={l.strip ? 'absolute inset-x-0 bottom-0 h-auto w-full' : 'absolute inset-0 h-full w-full'}
                style={l.strip ? undefined : { objectFit: l.fit ?? 'cover', objectPosition: (mobile && l.mobilePosition) || l.position || '50% 50%' }} />
        </div>
    ));
}

export default function RiftHero({ playHref, cta, tagline, pitch, note }) {
    // The static first screen from the HTML normally leaves when the first frame is drawn (RiftFrames);
    // if that frame cannot load, it still leaves shortly after React has rendered the real one.
    useEffect(() => {
        const t = setTimeout(() => document.getElementById('boot-hero')?.remove(), 3000);
        return () => clearTimeout(t);
    }, []);
    return (
        <section data-rift className="relative" style={{ height: `${LANDING_FRAMES?.scroll ?? 260}vh` }}>
            <div className="sticky top-0 h-screen overflow-hidden">
                {LANDING_FRAMES && <RiftFrames cfg={LANDING_FRAMES} />}
                {!LANDING_FRAMES && LANDING_RASTER && <RasterLayers layers={LANDING_RASTER} />}
                {!LANDING_FRAMES && !LANDING_RASTER && RIFT_LAYERS.map((l) => (
                    <div key={l.key} data-rift-layer={l.speed} className="absolute inset-x-0 top-0 will-change-transform" aria-hidden
                        style={{
                            height: l.key === 'far' || l.key === 'mid' ? `${Math.round(100 * (1 + l.speed) + 15)}vh` : '115vh',
                            // the near cliffs fade out at their lower edge instead of ending in a hard line
                            ...(l.key === 'near' ? fade : {}),
                        }}>
                        <VectorLayer kind={l.key} />
                    </div>
                ))}
                {/* End of the descent: the picture dissolves into the page colour, so the next section has no seam */}
                <div data-rift-fade aria-hidden className="pointer-events-none absolute inset-0 z-[5] opacity-0" style={{ background: 'linear-gradient(to bottom, rgba(7,8,13,0) 0%, rgba(7,8,13,0.6) 35%, #07080D 72%)' }} />
                <div data-rift-dim aria-hidden className="pointer-events-none absolute inset-0 z-[5] bg-[#07080D] opacity-0" />
                {/* Light turns colder as the camera sinks */}
                <div data-rift-cold aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_80%,#22D3EE55,transparent_60%)] opacity-0" />
                <div data-rift-title className="relative z-10 flex h-full flex-col items-center justify-center px-4 text-center">
                    {/* soft scrim so the title stays readable over painted art */}
                    <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[60vh] w-[min(96vw,820px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(7,8,13,0.62),transparent_70%)]" />
                    <LogoMark className="mb-4 size-16 drop-shadow-[0_0_24px_rgba(34,211,238,0.55)] sm:size-24" />
                    <h1 className="logo-word font-display font-bold text-5xl drop-shadow-[0_0_30px_rgba(232,180,90,0.45)] sm:text-8xl">Depthward</h1>
                    <p className="mt-4 max-w-md text-lg text-text/80">{tagline}</p>
                    {pitch && <p className="mt-3 max-w-xl text-base leading-relaxed text-text sm:text-lg">{pitch}</p>}
                    <Link href={playHref} className="mt-8 inline-flex min-h-11 items-center rounded-lg bg-amber px-10 text-lg font-semibold text-bg no-underline shadow-[0_0_30px_rgba(232,180,90,0.35)]">{cta}</Link>
                    {note && <p className="mt-3 text-sm text-muted">{note}</p>}
                </div>
                <div data-rift-hint className="absolute inset-x-0 bottom-8 z-10 flex flex-col items-center gap-2 text-sm text-muted">
                    <span>Scroll to descend</span>
                    <span aria-hidden className="h-10 w-px animate-pulse bg-gradient-to-b from-amber to-transparent" />
                </div>
            </div>
        </section>
    );
}
