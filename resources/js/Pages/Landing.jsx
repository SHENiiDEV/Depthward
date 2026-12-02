import { Head, Link, useForm, usePage } from '@inertiajs/react';
import Logo from '../Components/Logo';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { startTransition, useEffect, useRef, useState } from 'react';
import BattleCanvas from '../Components/landing/BattleCanvas';
import Bestiary from '../Components/landing/Bestiary';
import Trailer from '../Components/landing/Trailer';
import { DepthChip, DepthGauge, useDescent } from '../Components/landing/DepthGauge';
import { Factions, Faq, Rebirth, SeasonBlock } from '../Components/landing/LoreBlocks';
import { ArenaScene, DescentScene, SeasonScene, SummonScene, TowerScene } from '../Components/Scenes';
import FogCanvas from '../Components/landing/FogCanvas';
import HeroCard from '../Components/landing/HeroCard';
import RiftHero from '../Components/landing/RiftHero';
import TrialSummon from '../Components/landing/TrialSummon';
import { useIsMobile, useReducedMotion } from '../Components/landing/hooks';
import { Field, Footer, inputClass } from '../Components/ui';
import LivingArt from '../Components/landing/LivingArt';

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
    finale: ['Try a summon', 'Break the stone and see who answers. The same odds as in the game.'],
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

export default function Landing({ bestiary, summon, factions, season, rebirth, pace }) {
    const { auth } = usePage().props;
    const root = useRef(null);
    const descent = useDescent(300);
    const still = useReducedMotion();
    const mobile = useIsMobile();
    const [fx, setFx] = useState(false);
    // The first screen renders at once; everything below follows in an interruptible transition,
    // so building the long page never blocks the main thread in one go.
    const [rest, setRest] = useState(false);
    useEffect(() => { startTransition(() => setRest(true)); }, []);
    const playHref = auth.user ? '/camp' : '/register';
    const login = useForm({ email: '', password: '' });
    const heart = bestiary[bestiary.length - 1];

    // Heavy background loads after the text and button have rendered.
    useEffect(() => {
        if (still || mobile) return setFx(false);
        const id = setTimeout(() => setFx(true), 400);
        return () => clearTimeout(id);
    }, [still, mobile]);

    useEffect(() => {
        if (still || !rest) return;
        let stop = () => {};
        const ctx = gsap.context(() => {
            // Header: pinned screen, layers slide up at their own speed (half the travel on phones).
            const travel = (mobile ? 0.5 : 1) * window.innerHeight;
            const rift = gsap.timeline({ scrollTrigger: { trigger: '[data-rift]', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
            // The timeline is one unit long, so positions below read as shares of the header's scroll.
            rift.to({}, { duration: 1 }, 0);
            gsap.utils.toArray('[data-rift-layer]').forEach((el) => rift.to(el, { y: -Number(el.dataset.riftLayer) * travel, ease: 'none', duration: 1 }, 0));
            rift.to('[data-rift-title]', { y: -0.35 * travel, opacity: 0, ease: 'power1.in', duration: 0.6 }, 0)
                .to('[data-rift-hint]', { opacity: 0, ease: 'none', duration: 0.15 }, 0)
                .to('[data-rift-cold]', { opacity: 1, ease: 'none', duration: 1 }, 0)
                .to('[data-rift-fade]', { opacity: 1, ease: 'power1.inOut', duration: 0.25 }, 0.68)
                .to('[data-rift-dim]', { opacity: 0.88, ease: 'power1.in', duration: 0.12 }, 0.86);
            // Fade-ins follow real visibility, not positions measured up front: lazy images and
            // content-visibility sections change height after load, which left scroll triggers too low.
            const fades = gsap.utils.toArray('[data-fade]').filter((el) => el.getBoundingClientRect().top > innerHeight);
            gsap.set(fades, { opacity: 0, y: 40 });
            const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
                if (!e.isIntersecting) return;
                seen.unobserve(e.target);
                gsap.to(e.target, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' });
            }), { rootMargin: '0px 0px 10% 0px' });
            fades.forEach((el) => seen.observe(el));
            stop = () => seen.disconnect();
            // Rock layers: lighter on phones.
            gsap.utils.toArray('[data-layer]').forEach((el) =>
                gsap.to(el, { y: (mobile ? 0.4 : 1) * -Number(el.dataset.layer), ease: 'none',
                    scrollTrigger: { trigger: '#battle', start: 'top bottom', end: 'bottom top', scrub: true } }));
            gsap.to('[data-darken]', { opacity: 1, ease: 'none',
                scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: true } });
        }, root);
        return () => { stop(); ctx.revert(); };
    }, [still, mobile, rest]);

    return (
        <div ref={root} className="relative">
            <Head title="There is no bottom">
                <meta name="description" content="There is no bottom. How deep will you go? A free dark-fantasy auto-battler with an endless descent." />
            </Head>
            {/* Static fallback bg for phones / reduced motion; canvas fog on capable devices. */}
            <div aria-hidden className="fixed inset-0 -z-20 bg-[radial-gradient(ellipse_at_top,#1a1440,#07080D_65%)]" />
            <div aria-hidden data-darken className="pointer-events-none fixed inset-0 -z-10 bg-black opacity-0" style={{ opacity: still ? 0.5 : undefined }} />
            {fx && <FogCanvas />}
            <DepthGauge descent={descent} totalFloors={300} />

            <header className="fixed inset-x-0 top-0 z-20 flex items-center justify-between bg-bg/70 px-4 py-3 backdrop-blur">
                <Link href="/" aria-label="Depthward home" className="no-underline"><Logo /></Link>
                <div className="flex items-center gap-4">
                    <DepthChip descent={descent} />
                    <Link href={playHref} className="inline-flex min-h-11 items-center whitespace-nowrap rounded-lg bg-amber px-4 sm:px-5 font-semibold text-bg no-underline">{copy.cta}</Link>
                </div>
            </header>

            <main>
                <RiftHero playHref={playHref} cta={copy.cta} tagline={copy.tagline} pitch={copy.pitch} note={copy.note} />

                <Trailer title={copy.trailer[0]} text={copy.trailer[1]} />

                {rest && (<>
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

                <section className="cv-auto py-20">
                    <div data-fade className="mx-auto max-w-2xl px-4 text-center">
                        <h2 className="font-display text-3xl text-amber sm:text-4xl">{copy.squad[0]}</h2>
                        <p className="mt-3 text-lg text-muted">{copy.squad[1]}</p>
                    </div>
                    <div className="mx-auto mt-10 flex max-w-6xl snap-x gap-5 overflow-x-auto px-6 pb-6 lg:grid lg:grid-cols-6 lg:gap-4 lg:overflow-visible">
                        {heroes.map((h) => <HeroCard key={h.name} hero={h} still={still || mobile} className="w-56 lg:w-auto" />)}
                    </div>
                </section>

                <section className="cv-auto mx-auto max-w-5xl px-4 py-20">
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

                <Factions factions={factions} />

                <SeasonBlock season={season} playHref={playHref} cta={copy.cta} />

                <Rebirth rebirth={rebirth} />

                <Faq pace={pace} />

                <section aria-labelledby="heart-title" className="cv-auto relative overflow-hidden">
                    <div className="relative mx-auto max-w-7xl">
                        <LivingArt name="boss" alt={`${heart.creatures[0].name}, the boss of ${heart.name}`} className="aspect-[4/5] w-full object-cover sm:aspect-[16/9]" />
                        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-b from-bg via-transparent to-bg" />
                        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-r from-bg via-transparent to-bg" />
                        <div className="absolute inset-x-0 bottom-0 px-4 pb-10 sm:px-10">
                            <p className="text-sm text-abyss-2">Floors {heart.floors[0]}–{heart.floors[1]} · {heart.name}</p>
                            <h2 id="heart-title" className="mt-2 max-w-xl font-display text-3xl sm:text-5xl">{heart.creatures[0].name} guards the end of the first circle</h2>
                            <p className="mt-3 max-w-lg text-lg text-muted">A boss holds every 10th floor. Past this one the circle begins again, with elites.</p>
                        </div>
                    </div>
                </section>

                <section className="cv-auto px-4 pb-24 pt-10">
                    <div className={`mx-auto grid max-w-5xl gap-6 ${auth.user ? 'max-w-xl' : 'md:grid-cols-[1.2fr_1fr]'}`}>
                        <div className="relative overflow-hidden rounded-3xl px-6 pb-10 pt-12 text-center ring-1 ring-abyss-1/30">
                            <SummonScene className="absolute inset-0" />
                            <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-bg/80 via-bg/30 to-bg/90" />
                            <TrialSummon summon={summon} playHref={playHref} cta={copy.cta} title={copy.finale[0]} text={copy.finale[1]} />
                        </div>
                        {!auth.user && (
                            <form onSubmit={(e) => { e.preventDefault(); login.post('/login'); }} className="flex flex-col justify-center rounded-3xl bg-surface p-6 ring-1 ring-surface-2 sm:p-8">
                                <h2 className="font-display text-2xl">Already descending?</h2>
                                <p className="mt-1 text-sm text-muted">Log in and pick up where your squad left off.</p>
                                <div className="mt-6 space-y-4">
                                    <Field label="Email" error={login.errors.email}>
                                        <input type="email" autoComplete="email" className={inputClass} value={login.data.email} onChange={(e) => login.setData('email', e.target.value)} />
                                    </Field>
                                    <Field label="Password">
                                        <input type="password" autoComplete="current-password" className={inputClass} value={login.data.password} onChange={(e) => login.setData('password', e.target.value)} />
                                    </Field>
                                </div>
                                <button disabled={login.processing} className="mt-6 min-h-11 w-full rounded-lg bg-text font-semibold text-bg transition hover:brightness-90 disabled:opacity-50">Log in</button>
                                <div className="mt-4 flex justify-between text-sm">
                                    <Link href="/forgot-password">Forgot password?</Link>
                                    <Link href="/register">Create account</Link>
                                </div>
                            </form>
                        )}
                    </div>
                </section>
                </>)}
            </main>
            <Footer />
        </div>
    );
}
