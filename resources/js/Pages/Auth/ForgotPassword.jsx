import { Head, useForm } from '@inertiajs/react';
import { Button, Card, Field, Shell, inputClass } from '../../Components/ui';

export default function ForgotPassword() {
    const { data, setData, post, processing, errors } = useForm({ email: '' });
    return (
        <Shell backdrop>
            <Head title="Reset password" />
            <Card>
                <h1 className="mb-6 font-display text-2xl">Reset password</h1>
                <form onSubmit={(e) => { e.preventDefault(); post('/forgot-password'); }} className="space-y-4">
                    <Field label="Email" error={errors.email}>
                        <input type="email" className={inputClass} value={data.email} onChange={(e) => setData('email', e.target.value)} />
                    </Field>
                    <Button type="submit" disabled={processing} className="w-full">Send reset link</Button>
                </form>
            </Card>
        </Shell>
    );
}
