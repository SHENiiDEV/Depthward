import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { SiteLayout } from '../../Components/ui';

const KIND = { legal: 'Legal', guide: 'Guide', page: 'Depthward' };

/** One long-form page: a guide, the About page or a legal document, with a table of contents. */
export default function Article({ article, related }) {
    const { company } = usePage().props;
    const { meta, html, kind, version } = article;
    const body = useRef(null);
    const [toc, setToc] = useState([]);

    useEffect(() => {
        const heads = [...body.current.querySelectorAll('h2')];
        heads.forEach((h, i) => { h.id = h.id || `s-${i + 1}`; });
        setToc(heads.map((h) => [h.id, h.textContent]));
    }, [html]);

    const back = kind === 'guide' ? ['All guides', '/guides'] : null;
    return (
        <SiteLayout>
            <Head title={meta.title}>
                <meta name="description" content={meta.summary} />
            </Head>
            <header className="relative overflow-hidden border-b border-surface-2">
                {meta.image && (
                    <>
                        <img src={meta.image} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-50" />
                        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-bg/30" />
                    </>
                )}
                <div className={`relative mx-auto max-w-6xl px-4 ${meta.image ? 'pb-12 pt-24' : 'pb-10 pt-14'}`}>
                    {back ? <Link href={back[1]} className="text-sm no-underline">← {back[0]}</Link> : <p className="text-sm text-amber">{KIND[kind]}</p>}
                    <h1 className="mt-2 max-w-3xl font-display text-4xl leading-tight sm:text-5xl">{meta.title}</h1>
                    {meta.summary && <p className="mt-3 max-w-2xl text-lg text-muted">{meta.summary}</p>}
                    {kind === 'legal' && <p className="mt-3 text-sm text-muted">Version {version} · {company.name}</p>}
                </div>
            </header>

            <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[220px_minmax(0,1fr)]">
                {toc.length > 1 ? (
                    <nav aria-label="On this page" className="hidden lg:block">
                        <div className="sticky top-24">
                            <p className="mb-3 text-sm font-semibold text-text">On this page</p>
                            <ol className="space-y-2 border-l border-surface-2 text-sm">
                                {toc.map(([id, text]) => <li key={id}><a href={`#${id}`} className="-ml-px block border-l border-transparent pl-3 text-muted no-underline hover:border-amber hover:text-text">{text}</a></li>)}
                            </ol>
                        </div>
                    </nav>
                ) : <div className="hidden lg:block" />}
                <article ref={body} className="article max-w-3xl" dangerouslySetInnerHTML={{ __html: html }} />
            </div>

            {related?.length > 0 && (
                <section className="mx-auto max-w-6xl px-4 pb-8">
                    <h2 className="mb-4 font-display text-2xl">{kind === 'legal' ? 'Other documents' : 'Read next'}</h2>
                    <div className="grid gap-4 sm:grid-cols-3">
                        {related.map((r) => (
                            <Link key={r.slug} href={kind === 'legal' ? `/${r.slug}` : `/guides/${r.slug}`} className="group block overflow-hidden rounded-2xl bg-surface no-underline transition-colors hover:bg-surface-2">
                                {r.image && <img src={r.image} alt="" loading="lazy" className="h-32 w-full object-cover opacity-80 transition-opacity group-hover:opacity-100" />}
                                <div className="p-4">
                                    <p className="font-display text-lg text-text">{r.title}</p>
                                    <p className="mt-1 text-sm text-muted">{r.summary}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>
            )}
        </SiteLayout>
    );
}
