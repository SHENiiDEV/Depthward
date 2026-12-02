import { Head, Link, useForm } from '@inertiajs/react';
import { AuthStage, StoryChapter, authButton, authField } from '../../Components/AuthStage';
import { Button, Field } from '../../Components/ui';

export default function ForgotPassword() {
    const { data, setData, post, processing, errors } = useForm({ email: '' });
    const story = (
        <StoryChapter id="forgot" kicker="Lost the way?" title="Every gate has a key"
            text="Enter the email address of your account and we will send you a link to choose a new password." />
    );
    return (
        <AuthStage scenes={['/art/scenes/gate.webp']} aside={story} kicker="Lost the way?">
            <Head title="Reset password" />
            <h1 className="mb-2 mt-2 font-display text-3xl sm:text-4xl lg:mt-0">Reset password</h1>
            <p className="mb-8 text-muted">The link arrives in a few minutes. Check your spam folder if it does not.</p>
            <form onSubmit={(e) => { e.preventDefault(); post('/forgot-password'); }} className="space-y-5">
                <Field label="Email" error={errors.email}>
                    <input type="email" autoComplete="email" className={authField} value={data.email} onChange={(e) => setData('email', e.target.value)} />
                </Field>
                <Button type="submit" disabled={processing} className={`${authButton} w-full`}>Send reset link</Button>
            </form>
            <p className="mt-6 text-sm text-muted">Remembered it? <Link href="/login">Log in</Link></p>
        </AuthStage>
    );
}
