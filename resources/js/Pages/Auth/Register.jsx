import { Head, Link, useForm } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { Button, Card, Field, Shell, inputClass } from '../../Components/ui';
import { dialCodes } from '../../dialCodes';

const STEPS = [
    { title: 'Account', fields: ['email', 'password'] },
    { title: 'Personal details', fields: ['name', 'surname', 'phone', 'date_of_birth'] },
    { title: 'Address', fields: ['street', 'city', 'country', 'post_code', 'terms'] },
];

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
        <Shell backdrop>
            <Head title="Create account" />
            <Card>
                <p className="text-xs text-muted">Step {step + 1} of {STEPS.length}</p>
                <div className="mt-2 flex gap-1" aria-hidden>
                    {STEPS.map((_, i) => <span key={i} className={`h-1 flex-1 rounded ${i <= step ? 'bg-amber' : 'bg-surface-2'}`} />)}
                </div>
                <h1 className="mb-6 mt-4 font-display text-2xl">{STEPS[step].title}</h1>

                <form onSubmit={submit} className="space-y-4" noValidate>
                    {step === 0 && (<>
                        <Field label="Email" error={errors.email}>
                            <input type="email" autoComplete="email" className={inputClass} {...bind('email')} />
                        </Field>
                        <Field label="Password" error={errors.password} hint="At least 8 characters, letters and digits">
                            <input type="password" autoComplete="new-password" className={inputClass} {...bind('password')} />
                            {data.password && (
                                <span className="mt-2 flex gap-1" aria-label={['Weak', 'Fair', 'Good', 'Strong'][s]}>
                                    {[1, 2, 3].map((i) => <span key={i} className={`h-1 flex-1 rounded ${i <= s ? (s === 3 ? 'bg-abyss-2' : 'bg-amber') : 'bg-surface-2'}`} />)}
                                </span>
                            )}
                        </Field>
                    </>)}

                    {step === 1 && (<>
                        <Field label="Name" error={errors.name}><input autoComplete="given-name" className={inputClass} {...bind('name')} /></Field>
                        <Field label="Surname" error={errors.surname}><input autoComplete="family-name" className={inputClass} {...bind('surname')} /></Field>
                        <Field label="Phone number" error={errors.phone}>
                            <span className="flex gap-2">
                                <select aria-label="Country code" className={`${inputClass} !w-28`} value={data.dial} onChange={(e) => setData('dial', e.target.value)}>
                                    <option value="">+</option>
                                    {dialOptions.map(({ code, dial }) => <option key={dial} value={dial}>{`+${dial} (${code})`}</option>)}
                                </select>
                                <input type="tel" autoComplete="tel-national" className={inputClass} {...bind('phone')} />
                            </span>
                        </Field>
                        <Field label="Date of birth" error={errors.date_of_birth}>
                            <input type="date" max={adultCutoff()} autoComplete="bday" className={inputClass} {...bind('date_of_birth')} />
                        </Field>
                    </>)}

                    {step === 2 && (<>
                        <Field label="Street, house number, apartment" error={errors.street}><input autoComplete="street-address" className={inputClass} {...bind('street')} /></Field>
                        <Field label="City" error={errors.city}><input autoComplete="address-level2" className={inputClass} {...bind('city')} /></Field>
                        <Field label="Country" error={errors.country}>
                            <select autoComplete="country" className={inputClass} {...bind('country')}>
                                <option value="">Select country…</option>
                                {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
                            </select>
                        </Field>
                        <Field label="Post code" error={errors.post_code}><input autoComplete="postal-code" className={inputClass} {...bind('post_code')} /></Field>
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
                        {step > 0 && <Button type="button" variant="ghost" onClick={() => setStep(step - 1)}>Back</Button>}
                        {step < STEPS.length - 1
                            ? <Button type="button" className="flex-1" onClick={() => stepValid() && setStep(step + 1)}>Next</Button>
                            : <Button type="submit" className="flex-1" disabled={!data.terms || processing}>Create account</Button>}
                    </div>
                </form>
                <p className="mt-4 text-sm text-muted">Already have an account? <Link href="/login">Log in</Link></p>
            </Card>
        </Shell>
    );
}
