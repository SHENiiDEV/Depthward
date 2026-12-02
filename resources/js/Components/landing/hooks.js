import { useEffect, useState } from 'react';

const matches = (query) => typeof window !== 'undefined' && window.matchMedia(query).matches;

export const useReducedMotion = () => {
    const [v, setV] = useState(() => matches('(prefers-reduced-motion: reduce)'));
    useEffect(() => {
        const q = window.matchMedia('(prefers-reduced-motion: reduce)');
        setV(q.matches);
        const f = (e) => setV(e.matches);
        q.addEventListener('change', f);
        return () => q.removeEventListener('change', f);
    }, []);
    return v;
};

export const useIsMobile = () => {
    // read the media query up front so the first render already loads the right assets
    const [v, setV] = useState(() => matches('(max-width: 767px), (pointer: coarse)'));
    useEffect(() => {
        const q = window.matchMedia('(max-width: 767px), (pointer: coarse)');
        setV(q.matches);
        const f = (e) => setV(e.matches);
        q.addEventListener('change', f);
        return () => q.removeEventListener('change', f);
    }, []);
    return v;
};
