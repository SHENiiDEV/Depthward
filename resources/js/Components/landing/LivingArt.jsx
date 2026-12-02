import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './hooks';

/**
 * A short seamless loop of painted art (public/art/living/<name>.*). Nothing is downloaded until the
 * loop is about to scroll into view; it then plays only while on screen, and stays a still poster
 * when the visitor prefers reduced motion.
 */
export default function LivingArt({ name, alt = '', className = '' }) {
    const still = useReducedMotion();
    const box = useRef(null);
    const [near, setNear] = useState(false);
    const poster = `/art/living/${name}.webp`;

    useEffect(() => {
        const el = box.current;
        if (!el) return undefined;
        const io = new IntersectionObserver(([e]) => {
            if (e.isIntersecting) setNear(true);
            if (el.tagName === 'VIDEO') { if (e.isIntersecting) el.play().catch(() => {}); else el.pause(); }
        }, { rootMargin: '300px 0px', threshold: 0 });
        io.observe(el);
        return () => io.disconnect();
    }, [still, near]);

    if (!near) return <div ref={box} className={`bg-surface ${className}`} role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true} />;
    if (still) return <img src={poster} alt={alt} width="512" height="640" decoding="async" className={className} />;
    return (
        <video ref={box} className={className} poster={poster} muted loop playsInline autoPlay preload="none" aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>
            <source src={`/art/living/${name}.mp4`} type='video/mp4; codecs="avc1.640028"' />
            <source src={`/art/living/${name}.webm`} type='video/webm; codecs="vp9"' />
        </video>
    );
}
