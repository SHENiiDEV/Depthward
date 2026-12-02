import { useEffect, useRef } from 'react';
import { useReducedMotion } from './hooks';

/**
 * A short seamless loop of painted art (public/art/living/<name>.*): plays only while on screen,
 * and stays a still poster when the visitor prefers reduced motion.
 */
export default function LivingArt({ name, alt = '', className = '' }) {
    const still = useReducedMotion();
    const video = useRef(null);
    const poster = `/art/living/${name}.webp`;

    useEffect(() => {
        const v = video.current;
        if (!v) return undefined;
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.2 });
        io.observe(v);
        return () => io.disconnect();
    }, [still]);

    if (still) return <img src={poster} alt={alt} loading="lazy" className={className} />;
    return (
        <video ref={video} className={className} poster={poster} muted loop playsInline preload="none" aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>
            <source src={`/art/living/${name}.mp4`} type='video/mp4; codecs="avc1.640028"' />
            <source src={`/art/living/${name}.webm`} type='video/webm; codecs="vp9"' />
        </video>
    );
}
