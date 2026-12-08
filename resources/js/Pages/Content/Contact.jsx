import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Button, Field, SiteLayout, inputClass } from '../../Components/ui';

/** Contact page: who runs Depthward, and a form that reaches the support inbox. */
export default function Contact({ topics, prefill }) {
    const { company, flash } = usePage().props;
    const form = useForm({ name: prefill.name, email: prefill.email, topic: prefill.topic, order: '', message: '', website: '' });
    const set = (key) => ({ value: form.data[key], onChange: (e) => form.setData(key, e.target.value) });
    const submit = (e) => {
        e.preventDefault();
        form.post('/contact', { preserveScroll: true, onSuccess: () => form.reset('message', 'order') });
    };

    return (
        <SiteLayout>
            <Head title="Contact">
                <meta name="description" content="Contact the Depthward team about your account, payments, your personal data or a bug." />
            </Head>
            <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
                <div>
                    <h1 className="font-display text-4xl sm:text-5xl">Contact</h1>
                    <p className="mt-4 max-w-md text-lg text-muted">Questions about your account, a payment, your personal data or a bug: write to us here and we reply by email.</p>

                    <dl className="mt-8 space-y-4 rounded-2xl bg-surface p-5 text-sm">
                        <div><dt className="text-muted">Company</dt><dd className="mt-0.5 font-semibold">{company.name}</dd></div>
                        <div><dt className="text-muted">Registration number</dt><dd className="mt-0.5">{company.regNumber}</dd></div>
                        <div><dt className="text-muted">Registered address</dt><dd className="mt-0.5">{company.address}</dd></div>
                        <div><dt className="text-muted">Email</dt><dd className="mt-0.5"><a href={`mailto:${company.email}`}>{company.email}</a></dd></div>
                    </dl>
                    <p className="mt-4 max-w-md text-sm text-muted">
                        Requests about your personal data are answered within one month, as described in the <Link href="/privacy">Privacy Policy</Link>.
                        Many answers are already in the <Link href="/faq">FAQ</Link>.
                    </p>
                </div>

                <div className="rounded-2xl border border-surface-2 bg-surface p-5 sm:p-8">
                    {flash.status && <p role="status" className="mb-5 rounded-lg border border-abyss-2/40 bg-abyss-2/10 p-3 text-sm text-abyss-2">{flash.status}</p>}
                    <form onSubmit={submit} className="space-y-4" noValidate>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="Your name" error={form.errors.name}><input className={inputClass} autoComplete="name" required {...set('name')} /></Field>
                            <Field label="Email for the reply" error={form.errors.email}><input type="email" className={inputClass} autoComplete="email" required {...set('email')} /></Field>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <Field label="Topic" error={form.errors.topic}>
                                <select className={inputClass} required {...set('topic')}>
                                    <option value="" disabled>Choose a topic</option>
                                    {topics.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
                                </select>
                            </Field>
                            <Field label="Order number (optional)" hint="For payments, e.g. DW-C238-KH8P" error={form.errors.order}><input className={inputClass} {...set('order')} /></Field>
                        </div>
                        <Field label="Message" error={form.errors.message}>
                            <textarea rows={7} className={`${inputClass} py-2`} required minLength={10} maxLength={5000} {...set('message')} />
                        </Field>
                        {/* Left empty by people; filled by spam bots. */}
                        <div aria-hidden className="absolute -left-[9999px]">
                            <label>Website<input tabIndex={-1} autoComplete="off" {...set('website')} /></label>
                        </div>
                        <Button type="submit" disabled={form.processing} className="w-full sm:w-auto">{form.processing ? 'Sending…' : 'Send message'}</Button>
                    </form>
                </div>
            </div>
        </SiteLayout>
    );
}
