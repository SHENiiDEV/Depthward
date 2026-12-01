import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import SoundToggle from '../Components/SoundToggle';
import DepthScene from '../Components/DepthScene';
import Icon, { Amount } from '../Components/Icon';

const NAV = [
    ['Camp', '/camp', 'camp'], ['Heroes', '/heroes', 'heroes'], ['Descent', '/descent', 'descent'], ['Summon', '/summon', 'summon'], ['Shop', '/shop', 'shop'],
];

function Energy({ r }) {
    const [left, setLeft] = useState(r.nextEnergyIn);
    useEffect(() => { setLeft(r.nextEnergyIn); const id = setInterval(() => setLeft((v) => Math.max(0, v - 1)), 1000); return () => clearInterval(id); }, [r.nextEnergyIn, r.energy]);
    const m = String(Math.floor(left / 60)).padStart(2, '0'), s = String(left % 60).padStart(2, '0');
    return <span title="Energy: +1 every 6 minutes" className="inline-flex items-center gap-1"><Icon name="energy" label="Energy" /><b className="text-text">{r.energy}/{r.energyMax}</b>{left > 0 && <span className="ml-1 hidden text-xs min-[400px]:inline">+1 in {m}:{s}</span>}</span>;
}

export default function GameLayout({ children }) {
    const { url, props } = usePage();
    const path = url.split('?')[0];
    const r = props.resources;
    return (
        <div className="mx-auto flex min-h-screen max-w-xl flex-col">
            {/* Desktop: the same layout centred, with the current layer's art on both sides. */}
            {r && (
                <>
                    <DepthScene depth={r.depth} tall className="pointer-events-none fixed inset-y-0 left-0 z-0 hidden w-[calc((100vw-36rem)/2)] lg:block" />
                    <DepthScene depth={r.depth} tall className="pointer-events-none fixed inset-y-0 right-0 z-0 hidden w-[calc((100vw-36rem)/2)] -scale-x-100 lg:block" />
                </>
            )}
            {r && (
                <div className="sticky top-0 z-10 flex items-center justify-between gap-x-2 border-b border-surface-2 bg-bg/95 px-3 py-2 text-[13px] text-muted backdrop-blur">
                    <Energy r={r} />
                    <Amount icon="gold" label="Gold" value={<b className="text-text">{r.gold}</b>} />
                    <Amount icon="crystal" label="Crystals" value={<b className="text-text">{r.crystals}</b>} />
                    <Amount icon="scroll" label="Summon scrolls" value={<b className="text-text">{r.scrolls}</b>} />
                    <Amount icon="rune" label="Runes" value={<b className="text-text">{r.runes}</b>} />
                    <SoundToggle />
                </div>
            )}
            {props.flash.status && <p className="m-3 rounded-lg bg-surface-2 p-3 text-sm">{props.flash.status}</p>}
            <main key={path} className="screen-in relative flex-1 px-4 pb-24 pt-4">{children}</main>
            <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-surface-2 bg-surface/95 backdrop-blur">
                <ul className="mx-auto flex max-w-xl">
                    {NAV.map(([label, href, icon]) => (
                        <li key={label} className="flex-1">
                            {href ? (
                                <Link href={href} className={`relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] no-underline transition-colors duration-100 ${path === href ? 'font-semibold text-amber' : 'text-muted hover:text-text'}`}>
                                    <Icon name={icon} size={20} />
                                    {label}
                                    {props.badges?.[label.toLowerCase()] && <span aria-label="Action available" className="absolute right-[30%] top-2 size-2 rounded-full bg-danger" />}
                                </Link>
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
