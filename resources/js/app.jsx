import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';

// Each page is its own chunk, so the landing does not download the whole game.
const pages = import.meta.glob('./Pages/**/*.jsx');

createInertiaApp({
    resolve: (name) => pages[`./Pages/${name}.jsx`](),
    title: (title) => (title ? `${title} — Depthward` : 'Depthward'),
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
});
