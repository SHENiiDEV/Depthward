import { Head, router, useForm } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Button, Field, inputClass } from '../Components/ui';
import { money } from '../money';
import GameLayout from '../Layouts/GameLayout';

export default function Profile({ profile, verified, countries, orders }) {
    const { data, setData, post, processing, errors } = useForm({
        name: profile.name, surname: profile.surname, phone: profile.phone, street: profile.street,
        city: profile.city, country: profile.country, post_code: profile.post_code,
    });
    const set = (k) => ({ value: data[k], onChange: (e) => setData(k, e.target.value) });
    return (
        <GameLayout>
            <Head title="Profile" />
            <h1 className="font-display text-2xl text-amber">Profile</h1>
            <p className="mt-2 text-sm text-muted">{profile.email} · {verified ? 'email confirmed' : <>email not confirmed — <Link href="/email/resend" method="post" as="button" className="text-amber underline">resend</Link></>}</p>
            <p className="text-sm text-muted">Date of birth {profile.date_of_birth} (cannot be changed)</p>

            <form onSubmit={(e) => { e.preventDefault(); post('/profile', { preserveScroll: true }); }} className="mt-4 space-y-3">
                <Field label="Name" error={errors.name}><input className={inputClass} {...set('name')} /></Field>
                <Field label="Surname" error={errors.surname}><input className={inputClass} {...set('surname')} /></Field>
                <Field label="Phone number (with country code)" error={errors.phone}><input type="tel" className={inputClass} {...set('phone')} /></Field>
                <Field label="Street, house number, apartment" error={errors.street}><input className={inputClass} {...set('street')} /></Field>
                <Field label="City" error={errors.city}><input className={inputClass} {...set('city')} /></Field>
                <Field label="Country" error={errors.country}>
                    <select className={inputClass} {...set('country')}>{countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}</select>
                </Field>
                <Field label="Post code" error={errors.post_code}><input className={inputClass} {...set('post_code')} /></Field>
                <Button type="submit" disabled={processing} className="w-full">Save</Button>
            </form>

            <h2 className="mb-2 mt-8 font-display text-lg">Purchase history</h2>
            {orders.length === 0 ? <p className="text-sm text-muted">No purchases yet.</p> : (
                <ul className="space-y-2">
                    {orders.map((o) => (
                        <li key={o.number} className="flex items-center justify-between rounded-xl bg-surface p-3 text-sm">
                            <span><b>{o.product}</b><br /><span className="text-xs text-muted">{o.number} · {o.date}</span></span>
                            <span className="text-right">{money(o.amount, o.currency)}<br /><span className={`text-xs ${o.status === 'paid' ? 'text-abyss-2' : o.status === 'failed' ? 'text-danger' : 'text-muted'}`}>{o.status}</span>
                                {o.invoiceUrl && <a href={o.invoiceUrl} download className="mt-1 flex min-h-8 items-center justify-end gap-1 text-xs font-semibold" aria-label={`Download invoice for order ${o.number} (PDF)`}>
                                    <svg aria-hidden viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v11m-4-4 4 4 4-4M5 20h14" /></svg>Invoice PDF</a>}
                            </span>
                        </li>
                    ))}
                </ul>
            )}
            <Button variant="ghost" className="mt-8" onClick={() => router.post('/logout')}>Log out</Button>
        </GameLayout>
    );
}
