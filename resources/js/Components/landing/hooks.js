import { useEffect, useState } from 'react';

export const useReducedMotion = () => {
    const [v, setV] = useState(false);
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
    const [v, setV] = useState(false);
    useEffect(() => {
        const q = window.matchMedia('(max-width: 767px), (pointer: coarse)');
        setV(q.matches);
        const f = (e) => setV(e.matches);
        q.addEventListener('change', f);
        return () => q.removeEventListener('change', f);
    }, []);
    return v;
};
