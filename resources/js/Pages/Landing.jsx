import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, useState } from 'react';
import BattleCanvas from '../Components/landing/BattleCanvas';
import AbyssBoss from '../Components/landing/AbyssBoss';
import Bestiary from '../Components/landing/Bestiary';
import DepthScene from '../Components/DepthScene';
import { ArenaScene, CampScene, TowerScene } from '../Components/Scenes';
import FogCanvas from '../Components/landing/FogCanvas';
import HeroCard from '../Components/landing/HeroCard';
import RiftHero from '../Components/landing/RiftHero';
import SummonStone from '../Components/landing/SummonStone';
import { useIsMobile, useReducedMotion } from '../Components/landing/hooks';
import { Footer, inputClass } from '../Components/ui';

gsap.registerPlugin(ScrollTrigger);

// Landing copy lives in one object so more languages can be added later.
const copy = {
    tagline: 'There is no bottom. How deep will you go?',
    cta: 'Play free',
    theses: [
        ['Endless depth', 'Floors are generated forever. Every 10th has a boss, every 50th a new layer.'],
        ['A squad of five', 'Build a 2×3 formation and chase faction synergies.'],
        ['Battles in a minute', 'Heroes fight on their own. Your decisions come before the clash.'],
    ],
    modes: [
        ['Descent', 'The endless main mode.'],
        ['Tower of Trials', 'Fixed rules, no energy, until your first defeat.'],
        ['Arena', 'Face AI rivals and climb an endless ladder of leagues.'],
        ['Events', 'Two-week mini-descents with an exclusive hero.'],
    ],
};

// Same heroes as config/heroes.php, so the landing shows real game art.
const heroes = [
    { key: 'varyn', name: 'Varyn', cls: 'Guardian', class: 'guardian', faction: 'order', factionLabel: 'Order', rarity: 'Rare' },
    { key: 'kaelith', name: 'Kaelith', cls: 'Blade', class: 'blade', faction: 'exiles', factionLabel: 'Exiles', rarity: 'Epic' },
    { key: 'vael', name: 'Vael', cls: 'Marksman', class: 'marksman', faction: 'deepborn', factionLabel: 'Deepborn', rarity: 'Epic' },
    { key: 'mirel', name: 'Mirel', cls: 'Mage', class: 'mage', faction: 'deepborn', factionLabel: 'Deepborn', rarity: 'Legendary' },
    { key: 'thane', name: 'Thane', cls: 'Warden', class: 'warden', faction: 'order', factionLabel: 'Order', rarity: 'Rare' },
    { key: 'embris', name: 'Embris', cls: 'Warden', class: 'warden', faction: 'ashen', factionLabel: 'Ashen', rarity: 'Legendary' },
];

export default function Landing({ bestiary }) {
    const { auth } = usePage().props;
    const root = useRef(null);
    const depthEl = useRef(null);
    const still = useReducedMotion();
    const mobile = useIsMobile();
    const [fx, setFx] = useState(false);
    const [hot, setHot] = useState(false);
    const playHref = auth.user ? '/camp' : '/register';
    const login = useForm({ email: '', password: '' });

    // Heavy background loads after the text and button have rendered.
    useEffect(() => {
        if (still || mobile) return setFx(false);
        const id = setTimeout(() => setFx(true), 400);
        return () => clearTimeout(id);
    }, [still, mobile]);

    useEffect(() => {
        if (still) return;
        const ctx = gsap.context(() => {
            ScrollTrigger.create({
                trigger: root.current, start: 'top top', end: 'bottom bottom',
                onUpdate: (s) => { if (depthEl.current) depthEl.current.textContent = Math.round(s.progress * 300); },
            });
            // Header: pinned screen, layers slide up at their own speed (half the travel on phones).
            const travel = (mobile ? 0.5 : 1) * window.innerHeight;
            const rift = gsap.timeline({ scrollTrigger: { trigger: '[data-rift]', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
            // The timeline is one unit long, so positions below read as shares of the header's scroll.
            rift.to({}, { duration: 1 }, 0);
            gsap.utils.toArray('[data-rift-layer]').forEach((el) => rift.to(el, { y: -Number(el.dataset.riftLayer) * travel, ease: 'none', duration: 1 }, 0));
            rift.to('[data-rift-title]', { y: -0.35 * travel, opacity: 0, ease: 'power1.in', duration: 0.6 }, 0)
                .to('[data-rift-hint]', { opacity: 0, ease: 'none', duration: 0.15 }, 0)
                .to('[data-rift-cold]', { opacity: 1, ease: 'none', duration: 1 }, 0)
                .to('[data-rift-fade]', { opacity: 1, ease: 'power1.inOut', duration: 0.35 }, 0.6)
                .to('[data-rift-dim]', { opacity: 0.88, ease: 'power1.in', duration: 0.25 }, 0.75);
            gsap.utils.toArray('[data-fade]').forEach((el) =>
                gsap.from(el, { opacity: 0, y: 40, duration: 0.8, scrollTrigger: { trigger: el, start: 'top 85%' } }));
            // Rock layers: lighter on phones.
            gsap.utils.toArray('[data-layer]').forEach((el) =>
                gsap.to(el, { y: (mobile ? 0.4 : 1) * -Number(el.dataset.layer), ease: 'none',
                    scrollTrigger: { trigger: '#descent', start: 'top bottom', end: 'bottom top', scrub: true } }));
            gsap.to('[data-darken]', { opacity: 1, ease: 'none',
                scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: true } });
        }, root);
        return () => ctx.revert();
    }, [still, mobile]);

    return (
        <div ref={root} className="relative">
            <Head title="There is no bottom">
                <meta name="description" content="There is no bottom. How deep will you go? A free dark-fantasy auto-battler with an endless descent." />
                <meta property="og:title" content="Depthward — There is no bottom" />
                <meta property="og:image" content="/art/landing/og-image.webp" />
                <meta name="twitter:card" content="summary_large_image" />
            </Head>
            {/* Static fallback bg for phones / reduced motion; canvas fog on capable devices. */}
            <div aria-hidden className="fixed inset-0 -z-20 bg-[radial-gradient(ellipse_at_top,#1a1440,#07080D_65%)]" />
            <div aria-hidden data-darken className="pointer-events-none fixed inset-0 -z-10 bg-black opacity-0" style={{ opacity: still ? 0.5 : undefined }} />
            {fx && <FogCanvas />}

            <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between bg-bg/70 px-4 py-3 backdrop-blur">
                <Link href="/" className="font-display text-xl font-bold text-amber no-underline">Depthward</Link>
                <div className="flex items-center gap-4">
                    <span className="text-sm text-muted" aria-live="off">Depth <b ref={depthEl} className="text-text">0</b></span>
                    <Link href={playHref} className="inline-flex min-h-11 items-center rounded-lg bg-amber px-5 font-semibold text-bg no-underline">{copy.cta}</Link>
                </div>
            </header>

            <main>
                <RiftHero playHref={playHref} cta={copy.cta} tagline={copy.tagline} />

                <section id="descent" className="relative z-10 -mt-[35vh] overflow-x-clip px-4 pb-24 pt-8">
                    <div aria-hidden data-layer="120" className="absolute -left-10 top-10 h-72 w-72 rounded-full bg-abyss-1/10 blur-3xl" />
                    <div aria-hidden data-layer="220" className="absolute -right-10 top-1/2 h-80 w-80 rounded-full bg-abyss-2/10 blur-3xl" />
                    <div className="relative mx-auto grid max-w-5xl gap-6 md:grid-cols-3">
                        {copy.theses.map(([t, d]) => (
                            <div key={t} data-fade className="rounded-2xl bg-surface/80 p-6">
                                <h2 className="font-display text-2xl text-amber">{t}</h2>
                                <p className="mt-2 text-muted">{d}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <Bestiary layers={bestiary} />

                <section className="py-20">
                    <h2 data-fade className="mb-8 text-center font-display text-3xl">Heroes</h2>
                    <div className="flex snap-x gap-5 overflow-x-auto px-6 pb-6 md:justify-center">
                        {heroes.map((h) => <HeroCard key={h.name} hero={h} still={still || mobile} />)}
                    </div>
                </section>

                <section className="mx-auto max-w-3xl px-4 py-20">
                    <h2 data-fade className="mb-6 text-center font-display text-3xl">Battle in a minute</h2>
                    <BattleCanvas still={still} />
                </section>

                <section className="mx-auto max-w-5xl px-4 py-20">
                    <h2 data-fade className="mb-8 text-center font-display text-3xl">Modes</h2>
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        {copy.modes.map(([t, d], i) => {
                            const Scene = [null, TowerScene, ArenaScene, CampScene][i];
                            return (
                                <div key={t} tabIndex={0} className="group overflow-hidden rounded-2xl bg-surface outline-none transition-all duration-200 hover:-translate-y-1 hover:bg-surface-2 focus:bg-surface-2">
                                    <div className="relative h-28 overflow-hidden">
                                        {Scene ? <Scene className="h-full w-full transition-transform duration-500 group-hover:scale-110" /> : <DepthScene depth={120} className="absolute inset-0 transition-transform duration-500 group-hover:scale-110" />}
                                        <div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent" />
                                    </div>
                                    <div className="p-4">
                                        <h3 className="font-display text-xl">{t}</h3>
                                        <p className="mt-2 max-h-0 overflow-hidden text-sm text-muted opacity-0 transition-all duration-300 group-hover:max-h-32 group-hover:opacity-100 group-focus:max-h-32 group-focus:opacity-100 max-md:max-h-32 max-md:opacity-100">{d}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="overflow-hidden bg-black/60 px-4 py-28 text-center">
                    <AbyssBoss still={still || mobile} />
                    <h2 data-fade className="mt-6 font-display text-3xl text-muted">There is no bottom.</h2>
                </section>

                <section className="px-4 py-24 text-center">
                    <SummonStone hot={hot} />
                    <Link href={playHref} onMouseEnter={() => setHot(true)} onMouseLeave={() => setHot(false)} onFocus={() => setHot(true)} onBlur={() => setHot(false)}
                        className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-amber px-10 text-lg font-semibold text-bg no-underline">{copy.cta}</Link>
                    {!auth.user && (
                        <form onSubmit={(e) => { e.preventDefault(); login.post('/login'); }} className="mx-auto mt-10 max-w-sm space-y-3 text-left">
                            <p className="text-center text-sm text-muted">Already playing? Log in</p>
                            <input type="email" aria-label="Email" placeholder="Email" className={inputClass} value={login.data.email} onChange={(e) => login.setData('email', e.target.value)} />
                            <input type="password" aria-label="Password" placeholder="Password" className={inputClass} value={login.data.password} onChange={(e) => login.setData('password', e.target.value)} />
                            {login.errors.email && <p role="alert" className="text-sm text-danger">{login.errors.email}</p>}
                            <button disabled={login.processing} className="min-h-11 w-full rounded-lg border border-surface-2 font-semibold hover:bg-surface-2">Log in</button>
                        </form>
                    )}
                </section>
            </main>
            <Footer />
        </div>
    );
}
