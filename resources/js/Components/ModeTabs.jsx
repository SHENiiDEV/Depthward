import { Link, usePage } from '@inertiajs/react';

const TABS = [['Descent', '/descent'], ['Tower', '/tower'], ['Arena', '/arena'], ['Expeditions', '/expeditions']];

export default function ModeTabs() {
    const path = usePage().url.split('?')[0];
    return (
        <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl bg-surface p-1" role="tablist" aria-label="Game modes">
            {TABS.map(([label, href]) => (
                <Link key={href} href={href} role="tab" aria-selected={path === href}
                    className={`flex min-h-11 flex-1 items-center justify-center whitespace-nowrap rounded-lg px-3 text-sm no-underline ${path === href ? 'bg-surface-2 font-semibold text-amber' : 'text-muted'}`}>
                    {label}
                </Link>
            ))}
        </div>
    );
}
