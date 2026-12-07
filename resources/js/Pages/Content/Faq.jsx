import { Head, Link, usePage } from '@inertiajs/react';
import { SiteLayout } from '../../Components/ui';

/** Full FAQ: questions grouped by topic, each opening in place. */
export default function Faq({ groups }) {
    const { company } = usePage().props;
    return (
        <SiteLayout>
            <Head title="FAQ">
                <meta name="description" content="Answers about Depthward: getting started, gameplay, summons, payments and your account." />
            </Head>
            <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-[220px_minmax(0,1fr)]">
                <div>
                    <h1 className="font-display text-4xl sm:text-5xl">FAQ</h1>
                    <nav aria-label="Topics" className="mt-6 hidden lg:block">
                        <ol className="space-y-2 text-sm">
                            {groups.map((g, i) => <li key={g.title}><a href={`#t-${i}`} className="text-muted no-underline hover:text-text">{g.title}</a></li>)}
                        </ol>
                    </nav>
                </div>
                <div className="max-w-3xl space-y-10">
                    {groups.map((g, i) => (
                        <section key={g.title} id={`t-${i}`} className="scroll-mt-24">
                            <h2 className="mb-3 font-display text-2xl text-amber">{g.title}</h2>
                            <div className="divide-y divide-surface-2 rounded-2xl bg-surface">
                                {g.items.map(({ q, a }) => (
                                    <details key={q} className="group px-5 py-4">
                                        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                                            {q}
                                            <span aria-hidden className="text-xl text-amber transition-transform duration-200 group-open:rotate-45">+</span>
                                        </summary>
                                        <div className="mt-3 space-y-3 leading-relaxed text-muted">{a.map((para) => <p key={para}>{para}</p>)}</div>
                                    </details>
                                ))}
                            </div>
                        </section>
                    ))}
                    <p className="text-muted">Still stuck? <Link href="/contact">Contact us</Link>, write to <a href={`mailto:${company.email}`}>{company.email}</a> or read the <Link href="/guides">guides</Link>.</p>
                </div>
            </div>
        </SiteLayout>
    );
}
