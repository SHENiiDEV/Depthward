import { Link, router, usePage } from '@inertiajs/react';

const NAV = [
    ['Camp', '/camp'], ['Heroes', '/heroes'], ['Descent', '/descent'], ['Summon', null], ['Shop', null],
];

export default function GameLayout({ children }) {
    const { url, props } = usePage();
    const path = url.split('?')[0];
    return (
        <div className="mx-auto flex min-h-screen max-w-xl flex-col">
            {props.flash.status && <p className="m-3 rounded-lg bg-surface-2 p-3 text-sm">{props.flash.status}</p>}
            <main className="flex-1 px-4 pb-24 pt-4">{children}</main>
            <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-surface-2 bg-surface/95 backdrop-blur">
                <ul className="mx-auto flex max-w-xl">
                    {NAV.map(([label, href]) => (
                        <li key={label} className="flex-1">
                            {href ? (
                                <Link href={href} className={`flex min-h-14 items-center justify-center text-sm no-underline ${path === href ? 'font-semibold text-amber' : 'text-muted'}`}>{label}</Link>
                            ) : (
                                <span title="Coming soon" className="flex min-h-14 items-center justify-center text-sm text-muted/40">{label}</span>
                            )}
                        </li>
                    ))}
                </ul>
            </nav>
        </div>
    );
}
