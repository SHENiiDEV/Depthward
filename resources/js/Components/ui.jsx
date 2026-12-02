import { Link, usePage } from '@inertiajs/react';

export function Button({ children, className = '', variant = 'primary', ...props }) {
    const base = 'inline-flex min-h-11 items-center justify-center rounded-lg px-6 font-semibold transition-colors duration-100 disabled:cursor-not-allowed disabled:opacity-40';
    const styles = {
        primary: 'bg-amber text-bg hover:brightness-110',
        ghost: 'border border-surface-2 text-text hover:bg-surface-2',
    };
    return <button className={`${base} ${styles[variant]} ${className}`} {...props}>{children}</button>;
}

export function Field({ label, error, hint, children }) {
    return (
        <label className="block">
            <span className="mb-1 block text-sm text-muted">{label}</span>
            {children}
            {hint && !error && <span className="mt-1 block text-xs text-muted">{hint}</span>}
            {error && <span role="alert" className="mt-1 block text-sm text-danger">{error}</span>}
        </label>
    );
}

export const inputClass =
    'min-h-11 w-full rounded-lg border border-surface-2 bg-surface-2 px-3 text-text placeholder:text-muted/60 focus:border-amber';

export function Card({ children, className = '' }) {
    return <div className={`w-full max-w-md rounded-2xl bg-surface p-6 shadow-2xl sm:p-8 ${className}`}>{children}</div>;
}

const FOOTER_LINKS = [
    ['Game', [['Play free', '/register'], ['Log in', '/login'], ['Guides', '/guides'], ['FAQ', '/faq']]],
    ['Guides', [['Your first hour', '/guides/beginners-guide'], ['Factions', '/guides/factions-and-synergies'], ['Summon rates', '/guides/summoning-rates-and-pity'], ['Rebirth', '/guides/rebirth-and-the-abyss']]],
    ['Company', [['About us', '/about'], ['Contact', null]]],
    ['Legal', [['Terms & Conditions', '/terms'], ['Privacy Policy', '/privacy'], ['Refund Policy', '/refund'], ['Cookie Policy', '/cookies']]],
];

const PAYMENT_MARKS = [['visa', 'Visa'], ['mastercard', 'Mastercard'], ['pci-dss', 'PCI DSS compliant']];

export function Footer() {
    const { company } = usePage().props;
    return (
        <footer className="relative mt-16 border-t border-surface-2 bg-[#05060a] px-4 pb-10 pt-12 text-sm text-muted">
            <div className="mx-auto max-w-6xl">
                <div className="grid gap-10 md:grid-cols-[1.3fr_repeat(4,1fr)]">
                    <div>
                        <Link href="/" className="font-display text-2xl font-bold text-amber no-underline">Depthward</Link>
                        <p className="mt-3 max-w-xs">A free dark-fantasy auto-battler in your browser. There is no bottom.</p>
                    </div>
                    {FOOTER_LINKS.map(([title, links]) => (
                        <nav key={title} aria-label={title}>
                            <h2 className="mb-3 font-semibold text-text">{title}</h2>
                            <ul className="space-y-2">
                                {links.map(([label, href]) => (
                                    <li key={label}>
                                        {href
                                            ? <Link href={href} className="text-muted no-underline hover:text-amber">{label}</Link>
                                            : <a href={`mailto:${company.email}`} className="text-muted no-underline hover:text-amber">{label}</a>}
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    ))}
                </div>

                <div className="mt-10 flex flex-col gap-4 border-t border-surface-2 pt-6 md:flex-row md:items-center md:justify-between">
                    <ul className="flex flex-wrap items-center gap-3" aria-label="Accepted payments">
                        {PAYMENT_MARKS.map(([file, label]) => (
                            <li key={file} className="flex h-10 items-center rounded-md bg-white px-3">
                                <img src={`/art/payments/${file}.webp`} alt={label} loading="lazy" className="h-6 w-auto" />
                            </li>
                        ))}
                    </ul>
                    <p className="text-xs">Card payments are handled by our payment provider. We never store your card number.</p>
                </div>

                <div className="mt-6 flex flex-col gap-2 text-xs md:flex-row md:justify-between">
                    <p>© {new Date().getFullYear()} {company.name} · Reg. no. {company.regNumber} · {company.address}</p>
                    <p><a href={`mailto:${company.email}`} className="text-muted no-underline hover:text-amber">{company.email}</a> · <span className="font-semibold text-text">18+</span></p>
                </div>
            </div>
        </footer>
    );
}

/** Header and footer for the public content pages: guides, FAQ, about and legal documents. */
export function SiteLayout({ children }) {
    const { auth } = usePage().props;
    const nav = [['Guides', '/guides'], ['FAQ', '/faq'], ['About', '/about']];
    return (
        <div className="flex min-h-screen flex-col">
            <header className="sticky top-0 z-20 border-b border-surface-2 bg-bg/85 backdrop-blur">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
                    <Link href="/" className="font-display text-xl font-bold text-amber no-underline">Depthward</Link>
                    <nav aria-label="Site" className="flex items-center gap-1 sm:gap-4">
                        {nav.map(([label, href]) => <Link key={href} href={href} className="hidden min-h-11 items-center px-2 text-sm text-muted no-underline hover:text-text sm:inline-flex">{label}</Link>)}
                        <Link href={auth.user ? '/camp' : '/register'} className="inline-flex min-h-11 items-center rounded-lg bg-amber px-5 font-semibold text-bg no-underline">Play free</Link>
                    </nav>
                </div>
            </header>
            <main className="flex-1">{children}</main>
            <Footer />
        </div>
    );
}

export function Shell({ children, backdrop = false }) {
    const { flash } = usePage().props;
    return (
        <div className="relative isolate flex min-h-screen flex-col">
            {backdrop && (
                <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden>
                    <img src="/art/scenes/gate.webp" alt="" decoding="async" className="h-full w-full object-cover opacity-70" />
                    <div className="absolute inset-0 bg-gradient-to-b from-bg/60 via-bg/30 to-bg" />
                </div>
            )}
            <header className="flex items-center justify-between px-4 py-4">
                <Link href="/" className="font-display text-2xl font-bold tracking-wide text-amber no-underline">Depthward</Link>
            </header>
            <main className="flex flex-1 flex-col items-center px-4 pt-4">
                {flash.status && <p className="mb-4 w-full max-w-md rounded-lg bg-surface-2 p-3 text-sm">{flash.status}</p>}
                {children}
            </main>
            <Footer />
        </div>
    );
}
