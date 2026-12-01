import { Head } from '@inertiajs/react';
import { useState } from 'react';
import HeroTile, { CLASS_LABEL } from '../Components/HeroTile';
import GameLayout from '../Layouts/GameLayout';

export default function Heroes({ heroes }) {
    const [cls, setCls] = useState('all');
    const shown = heroes.filter((h) => cls === 'all' || h.class === cls);
    return (
        <GameLayout>
            <Head title="Heroes" />
            <h1 className="font-display text-2xl text-amber">Heroes</h1>
            <div className="mt-4 flex flex-wrap gap-2">
                {['all', ...Object.keys(CLASS_LABEL)].map((c) => (
                    <button key={c} onClick={() => setCls(c)} className={`min-h-11 rounded-full px-4 text-sm ${cls === c ? 'bg-amber text-bg' : 'bg-surface-2 text-muted'}`}>{c === 'all' ? 'All' : CLASS_LABEL[c]}</button>
                ))}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">{shown.map((h) => <HeroTile key={h.id} hero={h} />)}</div>
        </GameLayout>
    );
}
