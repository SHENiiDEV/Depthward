import { Head, Link, useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { Button, Field } from '../../Components/ui';
import { AuthStage, StoryChapter, authButton, authField as field } from '../../Components/AuthStage';
import HeroArt from '../../Components/HeroArt';
import LivingArt from '../../Components/landing/LivingArt';
import { dialCodes } from '../../dialCodes';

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
        <StoryChapter id={step} kicker={c.kicker} title={c.title} text={c.text}>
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
        </StoryChapter>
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
        <AuthStage scenes={CHAPTERS.map((c) => c.scene)} scene={step} aside={<Chapter step={step} />} kicker={CHAPTERS[step].kicker}>
            <Head title="Create account" />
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
                        {step > 0 && <Button type="button" variant="ghost" className={authButton} onClick={() => setStep(step - 1)}>Back</Button>}
                        {step < STEPS.length - 1
                            ? <Button type="button" className={`${authButton} flex-1`} onClick={() => stepValid() && setStep(step + 1)}>Next</Button>
                            : <Button type="submit" className={`${authButton} flex-1`} disabled={!data.terms || processing}>Create account</Button>}
                    </div>
                </form>
                    <p className="mt-6 text-sm text-muted">Already have an account? <Link href="/login">Log in</Link></p>
        </AuthStage>
    );
}
