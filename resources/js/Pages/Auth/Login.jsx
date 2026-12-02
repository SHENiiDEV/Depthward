import { Head, Link, useForm } from '@inertiajs/react';
import { AuthStage, StoryChapter, authButton, authField } from '../../Components/AuthStage';
import LivingArt from '../../Components/landing/LivingArt';
import { Button, Field } from '../../Components/ui';

export default function Login({ offlineHours }) {
    const { data, setData, post, processing, errors } = useForm({ email: '', password: '', remember: false });
    const story = (
        <StoryChapter id="login" kicker="The return" title="The Rift kept your place"
            text={`While you were away, your squad kept descending and earning gold for up to ${offlineHours} hours. It is waiting for you in the camp.`}>
            <div className="w-56 overflow-hidden rounded-2xl ring-1 ring-abyss-2/50 shadow-[0_0_40px_rgba(34,211,238,0.3)]">
                <LivingArt name="mirel" alt="Mirel, a legendary mage" className="aspect-[4/5] w-full object-cover" />
            </div>
        </StoryChapter>
    );

    return (
        <AuthStage scenes={['/art/scenes/abyss.webp']} aside={story} kicker="The return">
            <Head title="Log in" />
            <h1 className="mb-2 mt-2 font-display text-3xl sm:text-4xl lg:mt-0">Welcome back</h1>
            <p className="mb-8 text-muted">Log in to pick up where your squad left off.</p>
            <form onSubmit={(e) => { e.preventDefault(); post('/login'); }} className="space-y-5">
                <Field label="Email" error={errors.email}>
                    <input type="email" autoComplete="email" className={authField} value={data.email} onChange={(e) => setData('email', e.target.value)} />
                </Field>
                <Field label="Password" error={errors.password}>
                    <input type="password" autoComplete="current-password" className={authField} value={data.password} onChange={(e) => setData('password', e.target.value)} />
                </Field>
                <div className="flex items-center justify-between gap-4 text-sm">
                    <label className="flex items-center gap-2 text-muted">
                        <input type="checkbox" checked={data.remember} onChange={(e) => setData('remember', e.target.checked)} /> Remember me
                    </label>
                    <Link href="/forgot-password">Forgot password?</Link>
                </div>
                <Button type="submit" disabled={processing} className={`${authButton} w-full`}>Log in</Button>
            </form>
            <p className="mt-6 text-sm text-muted">New to Depthward? <Link href="/register">Create an account</Link></p>
        </AuthStage>
    );
}
