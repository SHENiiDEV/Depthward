import { Head, useForm } from '@inertiajs/react';
import { AuthStage, StoryChapter, authButton, authField } from '../../Components/AuthStage';
import { Button, Field } from '../../Components/ui';

export default function ResetPassword({ token, email }) {
    const { data, setData, post, processing, errors } = useForm({ token, email: email ?? '', password: '', password_confirmation: '' });
    const story = (
        <StoryChapter id="reset" kicker="A new key" title="Choose a password only you know"
            text="Use at least 8 characters with letters and digits. After saving, log in with the new password." />
    );
    return (
        <AuthStage scenes={['/art/scenes/gate.webp']} aside={story} kicker="A new key">
            <Head title="New password" />
            <h1 className="mb-8 mt-2 font-display text-3xl sm:text-4xl lg:mt-0">Choose a new password</h1>
            <form onSubmit={(e) => { e.preventDefault(); post('/reset-password'); }} className="space-y-5">
                <Field label="Email" error={errors.email}>
                    <input type="email" autoComplete="email" className={authField} value={data.email} onChange={(e) => setData('email', e.target.value)} />
                </Field>
                <Field label="New password" error={errors.password} hint="At least 8 characters, letters and digits">
                    <input type="password" autoComplete="new-password" className={authField} value={data.password} onChange={(e) => setData('password', e.target.value)} />
                </Field>
                <Field label="Repeat password">
                    <input type="password" autoComplete="new-password" className={authField} value={data.password_confirmation} onChange={(e) => setData('password_confirmation', e.target.value)} />
                </Field>
                <Button type="submit" disabled={processing} className={`${authButton} w-full`}>Save password</Button>
            </form>
        </AuthStage>
    );
}
