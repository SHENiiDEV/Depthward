import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef, useState } from 'react';
import BattleCanvas from '../Components/landing/BattleCanvas';
import AbyssBoss from '../Components/landing/AbyssBoss';
import Bestiary from '../Components/landing/Bestiary';
import Trailer from '../Components/landing/Trailer';
import { ArenaScene, DescentScene, SeasonScene, SummonScene, TowerScene } from '../Components/Scenes';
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
    pitch: 'A free browser auto-battler. Collect 20 heroes, build a squad of five and descend through floors that never end.',
    note: 'No download — plays on phone and desktop.',
    cta: 'Play free',
    trailer: ['Into the depths', 'Thirty seconds of the descent: the gate, the camp, the forges and the Abyss below.'],
    battle: ['Battles in a minute', 'Heroes fight on their own. Your decisions come before the clash: who stands in front, who strikes from behind.'],
    squad: ['A squad of five', 'Five classes, four factions. Build a 2×3 formation and chase faction synergies.'],
    depth: 'Floors are generated forever. Every 10th has a boss, every 50th a new layer with its own creatures and light.',
    finale: ['Gather your squad.', 'The descent begins at floor 1.'],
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
                .to('[data-rift-fade]', { opacity: 1, ease: 'power1.inOut', duration: 0.3 }, 0.38)
                .to('[data-rift-dim]', { opacity: 0.88, ease: 'power1.in', duration: 0.2 }, 0.55);
            gsap.utils.toArray('[data-fade]').forEach((el) =>
                gsap.from(el, { opacity: 0, y: 40, duration: 0.8, scrollTrigger: { trigger: el, start: 'top 95%' } }));
            // Rock layers: lighter on phones.
            gsap.utils.toArray('[data-layer]').forEach((el) =>
                gsap.to(el, { y: (mobile ? 0.4 : 1) * -Number(el.dataset.layer), ease: 'none',
                    scrollTrigger: { trigger: '#battle', start: 'top bottom', end: 'bottom top', scrub: true } }));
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
                <RiftHero playHref={playHref} cta={copy.cta} tagline={copy.tagline} pitch={copy.pitch} note={copy.note} />

                <Trailer title={copy.trailer[0]} text={copy.trailer[1]} />

                <section id="battle" className="relative overflow-x-clip px-4 pb-20 pt-16">
                    <div aria-hidden data-layer="120" className="absolute -left-10 top-10 h-72 w-72 rounded-full bg-abyss-1/10 blur-3xl" />
                    <div aria-hidden data-layer="220" className="absolute -right-10 top-1/2 h-80 w-80 rounded-full bg-abyss-2/10 blur-3xl" />
                    <div className="relative mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)]">
                        <div data-fade className="text-center lg:text-left">
                            <h2 className="font-display text-3xl text-amber sm:text-4xl">{copy.battle[0]}</h2>
                            <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-muted lg:mx-0">{copy.battle[1]}</p>
                            <Link href={playHref} className="mt-6 hidden min-h-11 items-center rounded-lg bg-amber px-8 font-semibold text-bg no-underline lg:inline-flex">{copy.cta}</Link>
                        </div>
                        <BattleCanvas still={still} className="max-w-[420px] lg:max-w-[520px]" />
                    </div>
                </section>

                <section className="py-20">
                    <div data-fade className="mx-auto max-w-2xl px-4 text-center">
                        <h2 className="font-display text-3xl text-amber sm:text-4xl">{copy.squad[0]}</h2>
                        <p className="mt-3 text-lg text-muted">{copy.squad[1]}</p>
                    </div>
                    <div className="mx-auto mt-10 flex max-w-6xl snap-x gap-5 overflow-x-auto px-6 pb-6 lg:grid lg:grid-cols-6 lg:gap-4 lg:overflow-visible">
                        {heroes.map((h) => <HeroCard key={h.name} hero={h} still={still || mobile} className="w-56 lg:w-auto" />)}
                    </div>
                </section>

                <section className="mx-auto max-w-5xl px-4 py-20">
                    <h2 data-fade className="mb-8 text-center font-display text-3xl sm:text-4xl">Modes</h2>
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        {copy.modes.map(([t, d], i) => {
                            const Scene = [DescentScene, TowerScene, ArenaScene, SeasonScene][i];
                            return (
                                <div key={t} className="group overflow-hidden rounded-2xl bg-surface transition-colors duration-200 hover:bg-surface-2">
                                    <div className="relative h-28 overflow-hidden">
                                        <Scene className="h-full w-full transition-transform duration-500 group-hover:scale-110" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent" />
                                    </div>
                                    <div className="p-4">
                                        <h3 className="font-display text-xl">{t}</h3>
                                        <p className="mt-2 text-sm text-muted">{d}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <Bestiary layers={bestiary} intro={copy.depth} />

                <section className="relative overflow-hidden px-4 pb-24 pt-16 text-center">
                    <AbyssBoss still={still || mobile} />
                    <div className="relative mx-auto -mt-10 max-w-md overflow-hidden rounded-3xl px-6 pb-10 pt-12">
                        <SummonScene className="absolute inset-0" />
                        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-bg via-bg/30 to-bg/90" />
                        <div className="relative">
                            <SummonStone hot={hot} />
                            <h2 className="mt-6 font-display text-3xl">{copy.finale[0]}</h2>
                            <p className="mt-2 text-muted">{copy.finale[1]}</p>
                            <Link href={playHref} onMouseEnter={() => setHot(true)} onMouseLeave={() => setHot(false)} onFocus={() => setHot(true)} onBlur={() => setHot(false)}
                                className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-amber px-10 text-lg font-semibold text-bg no-underline">{copy.cta}</Link>
                        </div>
                    </div>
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
