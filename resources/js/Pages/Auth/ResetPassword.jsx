import { Head, useForm } from '@inertiajs/react';
import { Button, Card, Field, Shell, inputClass } from '../../Components/ui';

export default function ResetPassword({ token, email }) {
    const { data, setData, post, processing, errors } = useForm({ token, email: email ?? '', password: '', password_confirmation: '' });
    return (
        <Shell backdrop>
            <Head title="New password" />
            <Card>
                <h1 className="mb-6 font-display text-2xl">Choose a new password</h1>
                <form onSubmit={(e) => { e.preventDefault(); post('/reset-password'); }} className="space-y-4">
                    <Field label="Email" error={errors.email}>
                        <input type="email" className={inputClass} value={data.email} onChange={(e) => setData('email', e.target.value)} />
                    </Field>
                    <Field label="New password" error={errors.password} hint="At least 8 characters, letters and digits">
                        <input type="password" autoComplete="new-password" className={inputClass} value={data.password} onChange={(e) => setData('password', e.target.value)} />
                    </Field>
                    <Field label="Repeat password">
                        <input type="password" autoComplete="new-password" className={inputClass} value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)} />
                    </Field>
                    <Button type="submit" disabled={processing} className="w-full">Save password</Button>
                </form>
            </Card>
        </Shell>
    );
}
