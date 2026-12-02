import { Head, Link, useForm } from '@inertiajs/react';
import { Button, Card, Field, Shell, inputClass } from '../../Components/ui';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({ email: '', password: '', remember: false });
    return (
        <Shell backdrop>
            <Head title="Log in" />
            <Card>
                <h1 className="mb-6 font-display text-2xl">Log in</h1>
                <form onSubmit={(e) => { e.preventDefault(); post('/login'); }} className="space-y-4">
                    <Field label="Email" error={errors.email}>
                        <input type="email" autoComplete="email" className={inputClass} value={data.email} onChange={(e) => setData('email', e.target.value)} />
                    </Field>
                    <Field label="Password" error={errors.password}>
                        <input type="password" autoComplete="current-password" className={inputClass} value={data.password} onChange={(e) => setData('password', e.target.value)} />
                    </Field>
                    <label className="flex items-center gap-2 text-sm text-muted">
                        <input type="checkbox" checked={data.remember} onChange={(e) => setData('remember', e.target.checked)} /> Remember me
                    </label>
                    <Button type="submit" disabled={processing} className="w-full">Log in</Button>
                </form>
                <p className="mt-4 flex justify-between text-sm">
                    <Link href="/forgot-password">Forgot password?</Link>
                    <Link href="/register">Create account</Link>
                </p>
            </Card>
        </Shell>
    );
}
