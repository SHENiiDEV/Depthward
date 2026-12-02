import { Head, Link } from '@inertiajs/react';
import { SiteLayout } from '../../Components/ui';

/** The guides index: the first guide large, the rest in a grid. */
export default function Guides({ guides }) {
    const [first, ...rest] = guides;
    return (
        <SiteLayout>
            <Head title="Guides">
                <meta name="description" content="Guides to Depthward: your first hour, factions, summon rates, modes, rebirth and seasons." />
            </Head>
            <div className="mx-auto max-w-6xl px-4 py-14">
                <h1 className="font-display text-4xl sm:text-5xl">Guides</h1>
                <p className="mt-3 max-w-2xl text-lg text-muted">Everything you need to go deeper, with the game's real numbers.</p>

                {first && (
                    <Link href={`/guides/${first.slug}`} className="group relative mt-10 block overflow-hidden rounded-3xl no-underline">
                        <img src={first.image} alt="" className="h-80 w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-bg via-bg/50 to-transparent" />
                        <div className="absolute bottom-0 p-6 sm:p-8">
                            <p className="text-sm text-amber">Start here</p>
                            <h2 className="mt-1 font-display text-3xl text-text">{first.title}</h2>
                            <p className="mt-2 max-w-xl text-text/80">{first.summary}</p>
                        </div>
                    </Link>
                )}

                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {rest.map((g) => (
                        <Link key={g.slug} href={`/guides/${g.slug}`} className="group block overflow-hidden rounded-2xl bg-surface no-underline transition-colors hover:bg-surface-2">
                            <img src={g.image} alt="" loading="lazy" className="h-44 w-full object-cover opacity-85 transition-opacity group-hover:opacity-100" />
                            <div className="p-5">
                                <h2 className="font-display text-xl text-text">{g.title}</h2>
                                <p className="mt-2 text-sm text-muted">{g.summary}</p>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </SiteLayout>
    );
}
