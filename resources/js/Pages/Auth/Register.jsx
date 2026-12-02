import { Head, Link, useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { Button, Field, Shell, inputClass } from '../../Components/ui';
import HeroArt from '../../Components/HeroArt';
import LivingArt from '../../Components/landing/LivingArt';
import { dialCodes } from '../../dialCodes';

const field = `${inputClass} !min-h-12 text-base`;

const STEPS = [
    { title: 'Account', label: 'Account', fields: ['email', 'password'] },
    { title: 'Personal details', label: 'About you', fields: ['name', 'surname', 'phone', 'date_of_birth'] },
    { title: 'Address', label: 'Address', fields: ['street', 'city', 'country', 'post_code', 'terms'] },
];

// One chapter of the way down per step: its painted backdrop and what waits there (facts from the game).
const CHAPTERS = [
    { scene: '/art/scenes/gate.webp', kicker: 'I · The gate', title: 'The descent starts here', text: 'Create your account and the gate opens. Depthward is free and runs in your browser, on your phone or your computer.' },
    { scene: '/art/scenes/camp.webp', kicker: 'II · The camp', title: 'Your squad is waiting', text: 'Three heroes of the Order join you at once: Varyn the guardian, Seren the blade and Halric the marksman.' },
    { scene: '/art/scenes/expeditions.webp', kicker: 'III · The chasm', title: 'One step from the first floor', text: 'Your first summon is free and always gives an epic hero. Battles play themselves in about a minute.' },
];
const STARTERS = [
    { key: 'varyn', name: 'Varyn', class: 'guardian', faction: 'order', rarity: 'rare' },
    { key: 'seren', name: 'Seren', class: 'blade', faction: 'order', rarity: 'common' },
    { key: 'halric', name: 'Halric', class: 'marksman', faction: 'order', rarity: 'common' },
];

/** The left-hand story panel: the chapter of the current step with the hero who belongs to it. */
function Chapter({ step }) {
    const c = CHAPTERS[step];
    return (
        <div key={step} className="register-in">
            <p className="text-sm text-amber">{c.kicker}</p>
            <h2 className="mt-2 font-display text-4xl leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] xl:text-5xl">{c.title}</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-text/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)]">{c.text}</p>
            <div className="mt-8">
                {step === 0 && (
                    <div className="w-56 overflow-hidden rounded-2xl ring-1 ring-amber/40 shadow-[0_0_40px_rgba(232,180,90,0.25)]">
                        <LivingArt name="varyn" alt="Varyn the guardian" className="aspect-[4/5] w-full object-cover" />
                    </div>
                )}
                {step === 1 && (
                    <div className="flex gap-3">
                        {STARTERS.map((h) => (
                            <div key={h.key} className="w-36 overflow-hidden rounded-xl bg-surface/80 ring-1 ring-amber/30">
                                <HeroArt hero={h} variant="full" alt={h.name} className="aspect-[200/260] w-full object-cover" />
                                <p className="px-2 py-1.5 text-center font-display text-sm">{h.name}</p>
                            </div>
                        ))}
                    </div>
                )}
                {step === 2 && (
                    <div className="flex items-end gap-4">
                        <div className="w-48 overflow-hidden rounded-2xl ring-1 ring-[#A855F7]/60 shadow-[0_0_40px_rgba(168,85,247,0.35)]">
                            <LivingArt name="kaelith" alt="Kaelith, an epic blade" className="aspect-[4/5] w-full object-cover" />
                        </div>
                        <p className="max-w-[12rem] pb-2 text-sm text-muted">Epic heroes like Kaelith can answer your first summon.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

function adultCutoff() {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 18);
    return d.toISOString().slice(0, 10);
}

// Client-side rules mirror RegisterRequest; the server stays the source of truth.
const rules = {
    email: (v) => (!v ? 'Email is required.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Enter a valid email.' : null),
    password: (v) => (v.length < 8 ? 'At least 8 characters.' : !/[A-Za-z]/.test(v) || !/\d/.test(v) ? 'Use letters and digits.' : null),
    name: (v) => (v.trim().length < 2 || v.trim().length > 50 ? '2–50 characters.' : null),
    surname: (v) => (v.trim().length < 2 || v.trim().length > 50 ? '2–50 characters.' : null),
    phone: (v) => (!/^\d{6,14}$/.test(v.replace(/[\s\-().]/g, '')) ? 'Enter a valid phone number.' : null),
    date_of_birth: (v) => (!v ? 'Date of birth is required.' : v > adultCutoff() ? 'You must be at least 18 years old.' : null),
    street: (v) => (!v.trim() ? 'Address is required.' : v.length > 255 ? 'Up to 255 characters.' : null),
    city: (v) => (!v.trim() ? 'City is required.' : null),
    country: (v) => (!v ? 'Select a country.' : null),
    post_code: (v) => (!v.trim() ? 'Post code is required.' : v.length > 12 ? 'Up to 12 characters.' : null),
};

function strength(p) {
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Za-z]/.test(p) && /\d/.test(p)) s++;
    if (p.length >= 12 || /[^A-Za-z0-9]/.test(p)) s++;
    return s;
}

export default function Register({ countries }) {
    const { data, setData, post, processing, errors: serverErrors, setError, clearErrors, transform } = useForm({
        email: '', password: '', name: '', surname: '', dial: '', phone: '', date_of_birth: '',
        street: '', city: '', country: '', post_code: '', terms: false,
    });
    const [step, setStep] = useState(0);
    const [touched, setTouched] = useState({});
    const [localErrors, setLocalErrors] = useState({});

    const dialOptions = useMemo(() => {
        const seen = new Set();
        return Object.entries(dialCodes)
            .map(([code, dial]) => ({ code, dial }))
            .filter(({ code }) => countries.some((c) => c.code === code))
            .filter(({ dial }) => !seen.has(dial) && seen.add(dial));
    }, [countries]);

    transform((d) => ({ ...d, phone: `+${d.dial}${d.phone.replace(/\D/g, '')}` }));

    const errors = { ...localErrors, ...serverErrors };
    const validate = (field, value = data[field]) => {
        const err = field === 'terms' ? null : field === 'phone' && !data.dial ? 'Select a country code.' : rules[field]?.(value) ?? null;
        setLocalErrors((e) => ({ ...e, [field]: err }));
        if (serverErrors[field]) clearErrors(field);
        return err;
    };
    const update = (field, value) => {
        setData(field, value);
        if (touched[field]) validate(field, value);
        if (serverErrors[field]) clearErrors(field);
    };
    const blur = (field) => { setTouched((t) => ({ ...t, [field]: true })); validate(field); };

    const stepValid = () => {
        const bad = STEPS[step].fields.filter((f) => f !== 'terms' && validate(f));
        setTouched((t) => ({ ...t, ...Object.fromEntries(STEPS[step].fields.map((f) => [f, true])) }));
        return bad.length === 0;
    };

    const submit = (e) => {
        e.preventDefault();
        if (!stepValid()) return;
        post('/register', {
            onError: (errs) => {
                const first = STEPS.findIndex((s) => s.fields.some((f) => errs[f]));
                if (first >= 0) setStep(first);
            },
        });
    };

    const bind = (f) => ({ value: data[f], onChange: (e) => update(f, e.target.value), onBlur: () => blur(f), 'aria-invalid': !!errors[f] });
    const s = strength(data.password);

    return (
        <Shell>
            <Head title="Create account" />
            <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden">
                {CHAPTERS.map((c, i) => (
                    <img key={c.scene} src={c.scene} alt="" className="absolute inset-0 h-full w-full scale-105 object-cover transition-opacity duration-1000"
                        style={{ opacity: i === step ? 1 : 0 }} />
                ))}
                <div className="absolute inset-0 bg-bg/45 lg:bg-gradient-to-r lg:from-bg/10 lg:via-bg/35 lg:to-bg/85" />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-bg to-transparent" />
                <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-bg/80 to-transparent" />
            </div>

            <div className="mx-auto grid w-full max-w-6xl items-center gap-10 py-6 lg:min-h-[calc(100vh-12rem)] lg:grid-cols-[1fr_minmax(0,600px)] lg:py-10">
                <div className="hidden lg:block"><Chapter step={step} /></div>

                <div className="w-full rounded-3xl border border-surface-2/80 bg-surface/85 p-6 shadow-2xl backdrop-blur-md sm:p-10">
                    <p className="text-sm text-amber lg:hidden">{CHAPTERS[step].kicker}</p>
                    <ol className="mt-2 flex items-center gap-2 lg:mt-0" aria-label="Registration steps">
                        {STEPS.map((st, i) => (
                            <li key={st.title} className="flex flex-1 items-center gap-2" aria-current={i === step ? 'step' : undefined}>
                                <span className={`flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-semibold transition-colors ${i < step ? 'border-amber bg-amber text-bg' : i === step ? 'border-amber text-amber' : 'border-surface-2 text-muted'}`}>{i < step ? '✓' : i + 1}</span>
                                <span className={`hidden text-sm sm:inline ${i === step ? 'text-text' : 'text-muted'}`}>{st.label}</span>
                                {i < STEPS.length - 1 && <span className={`h-px flex-1 ${i < step ? 'bg-amber' : 'bg-surface-2'}`} />}
                            </li>
                        ))}
                    </ol>
                    <h1 className="mb-8 mt-8 font-display text-3xl sm:text-4xl">{STEPS[step].title}</h1>

                <form onSubmit={submit} className="space-y-5" noValidate>
                    {step === 0 && (<>
                        <Field label="Email" error={errors.email}>
                            <input type="email" autoComplete="email" className={field} {...bind('email')} />
                        </Field>
                        <Field label="Password" error={errors.password} hint="At least 8 characters, letters and digits">
                            <input type="password" autoComplete="new-password" className={field} {...bind('password')} />
                            {data.password && (
                                <span className="mt-2 flex gap-1" aria-label={['Weak', 'Fair', 'Good', 'Strong'][s]}>
                                    {[1, 2, 3].map((i) => <span key={i} className={`h-1 flex-1 rounded ${i <= s ? (s === 3 ? 'bg-abyss-2' : 'bg-amber') : 'bg-surface-2'}`} />)}
                                </span>
                            )}
                        </Field>
                    </>)}

                    {step === 1 && (<>
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field label="Name" error={errors.name}><input autoComplete="given-name" className={field} {...bind('name')} /></Field>
                            <Field label="Surname" error={errors.surname}><input autoComplete="family-name" className={field} {...bind('surname')} /></Field>
                        </div>
                        <Field label="Phone number" error={errors.phone}>
                            <span className="flex gap-2">
                                <select aria-label="Country code" className={`${field} !w-32`} value={data.dial} onChange={(e) => setData('dial', e.target.value)}>
                                    <option value="">+</option>
                                    {dialOptions.map(({ code, dial }) => <option key={dial} value={dial}>{`+${dial} (${code})`}</option>)}
                                </select>
                                <input type="tel" autoComplete="tel-national" className={field} {...bind('phone')} />
                            </span>
                        </Field>
                        <Field label="Date of birth" error={errors.date_of_birth}>
                            <input type="date" max={adultCutoff()} autoComplete="bday" className={field} {...bind('date_of_birth')} />
                        </Field>
                    </>)}

                    {step === 2 && (<>
                        <Field label="Street, house number, apartment" error={errors.street}><input autoComplete="street-address" className={field} {...bind('street')} /></Field>
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field label="City" error={errors.city}><input autoComplete="address-level2" className={field} {...bind('city')} /></Field>
                            <Field label="Post code" error={errors.post_code}><input autoComplete="postal-code" className={field} {...bind('post_code')} /></Field>
                        </div>
                        <Field label="Country" error={errors.country}>
                            <select autoComplete="country" className={field} {...bind('country')}>
                                <option value="">Select country…</option>
                                {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                            </select>
                        </Field>
                        <div>
                            <label className="flex items-start gap-2 text-sm">
                                <input type="checkbox" className="mt-1" checked={data.terms} onChange={(e) => setData('terms', e.target.checked)} />
                                <span>I agree to the{' '}
                                    <a href="/terms" target="_blank" rel="noopener">Terms &amp; Conditions</a> and{' '}
                                    <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a></span>
                            </label>
                            {errors.terms && <span role="alert" className="mt-1 block text-sm text-danger">{errors.terms}</span>}
                        </div>
                    </>)}

                    <div className="flex gap-3 pt-2">
                        {step > 0 && <Button type="button" variant="ghost" className="!min-h-12" onClick={() => setStep(step - 1)}>Back</Button>}
                        {step < STEPS.length - 1
                            ? <Button type="button" className="!min-h-12 flex-1 text-base" onClick={() => stepValid() && setStep(step + 1)}>Next</Button>
                            : <Button type="submit" className="!min-h-12 flex-1 text-base" disabled={!data.terms || processing}>Create account</Button>}
                    </div>
                </form>
                    <p className="mt-6 text-sm text-muted">Already have an account? <Link href="/login">Log in</Link></p>
                </div>
            </div>
        </Shell>
    );
}
