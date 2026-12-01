import { Head, Link, usePage } from '@inertiajs/react';
import { Footer } from '../Components/ui';

// Stage 1 placeholder: the scroll-driven landing is built in stage 2.
export default function Landing() {
    const { auth } = usePage().props;
    return (
        <>
            <Head title="There is no bottom" />
            <div className="flex min-h-screen flex-col">
                <main className="flex flex-1 flex-col items-center justify-center px-4 text-center">
                    <h1 className="font-display text-5xl font-bold text-amber sm:text-7xl">Depthward</h1>
                    <p className="mt-4 text-lg text-muted">There is no bottom. How deep will you go?</p>
                    <Link href={auth.user ? '/camp' : '/register'} className="mt-8 inline-flex min-h-11 items-center rounded-lg bg-amber px-8 font-semibold text-bg no-underline">
                        Play free
                    </Link>
                    {!auth.user && <Link href="/login" className="mt-4 text-sm">I already have an account</Link>}
                </main>
                <Footer />
            </div>
        </>
    );
}
