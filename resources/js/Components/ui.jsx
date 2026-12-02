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

export function Footer() {
    const { company } = usePage().props;
    return (
        <footer className="mt-16 border-t border-surface-2 px-4 py-8 text-center text-xs text-muted">
            <nav className="mb-3 flex justify-center gap-4">
                <Link href="/terms">Terms &amp; Conditions</Link>
                <Link href="/privacy">Privacy Policy</Link>
                <Link href="/refund">Refund Policy</Link>
            </nav>
            <p>{company.name} · {company.address}</p>
            <p>Reg. no. {company.regNumber} · {company.email}</p>
            <p className="mt-2">18+ only</p>
        </footer>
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
