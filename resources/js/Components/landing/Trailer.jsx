import { useEffect, useRef, useState } from 'react';
import { useIsMobile, useReducedMotion } from './hooks';

const SRC = { phone: '/art/landing/trailer/trailer-480', wide: '/art/landing/trailer/trailer-720' };
const POSTER = '/art/landing/trailer/poster.jpg';

/**
 * Cinematic trailer: plays muted while on screen, pauses when scrolled away.
 * With reduced motion it waits for the visitor to press play.
 */
export default function Trailer({ title, text }) {
    const video = useRef(null);
    const mobile = useIsMobile();
    const still = useReducedMotion();
    const [muted, setMuted] = useState(true);
    const [playing, setPlaying] = useState(false);
    const [near, setNear] = useState(false);

    // Nothing of the trailer is downloaded until it is about to scroll into view.
    useEffect(() => {
        const v = video.current;
        if (!v || near) return undefined;
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setNear(true); }, { rootMargin: '400px 0px' });
        io.observe(v);
        return () => io.disconnect();
    }, [near]);

    useEffect(() => {
        const v = video.current;
        if (!v || still || !near) return undefined;
        const io = new IntersectionObserver(([e]) => {
            if (e.isIntersecting) v.play().catch(() => {});
            else v.pause();
        }, { threshold: 0.45 });
        io.observe(v);
        return () => io.disconnect();
    }, [still, mobile, near]);

    const toggleSound = () => {
        const v = video.current;
        v.muted = !v.muted;
        setMuted(v.muted);
        if (!v.muted) {
            v.currentTime = 0;
            v.play().catch(() => {});
        }
    };
    const toggle = () => {
        const v = video.current;
        if (v.paused) v.play().catch(() => {}); else v.pause();
    };

    return (
        <section id="trailer" className="relative z-10 -mt-[45vh] px-4 pb-16 pt-8">
            <div className="mx-auto max-w-6xl">
                <div data-fade className="mb-6 text-center">
                    <h2 className="font-display text-3xl text-amber sm:text-4xl">{title}</h2>
                    <p className="mx-auto mt-3 max-w-xl text-lg text-muted">{text}</p>
                </div>
                <div className="relative">
                <div className="relative overflow-hidden rounded-2xl border border-amber/30 bg-black shadow-[0_0_60px_rgba(108,75,255,0.25)]">
                    <video ref={video} key={mobile ? 'phone' : 'wide'} className="block aspect-video w-full" poster={near ? POSTER : undefined}
                        muted playsInline loop preload={still || !near ? 'none' : 'metadata'}
                        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
                        aria-label="Depthward trailer: the gate to the chasm, the camp, the descent, forge monsters, the squad's battle and the Abyss">
                        {/* H.264 first for Safari; VP9 for browsers built without H.264 */}
                        {near && <source src={`${mobile ? SRC.phone : SRC.wide}.mp4`} type='video/mp4; codecs="avc1.640028, mp4a.40.2"' />}
                        {near && <source src={`${mobile ? SRC.phone : SRC.wide}.webm`} type='video/webm; codecs="vp9, opus"' />}
                    </video>
                </div>
                    <div className="mt-3 flex justify-end gap-2 sm:absolute sm:bottom-3 sm:right-3 sm:mt-0">
                        <button type="button" onClick={toggle} aria-label={playing ? 'Pause trailer' : 'Play trailer'}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-surface-2 px-4 text-sm font-semibold text-text backdrop-blur hover:bg-surface sm:bg-bg/70 sm:hover:bg-bg/90">
                            {playing ? 'Pause' : 'Play'}
                        </button>
                        <button type="button" onClick={toggleSound} aria-pressed={!muted}
                            className="inline-flex min-h-11 items-center justify-center rounded-full bg-surface-2 px-4 text-sm font-semibold text-text backdrop-blur hover:bg-surface sm:bg-bg/70 sm:hover:bg-bg/90">
                            {muted ? 'Sound on' : 'Sound off'}
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}
