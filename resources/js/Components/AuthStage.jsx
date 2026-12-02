import { Shell, inputClass } from './ui';

/** Larger inputs and buttons used by every sign-in page. */
export const authField = `${inputClass} !min-h-12 text-base`;
export const authButton = '!min-h-12 text-base';

/**
 * The stage for the account pages: a painted scene behind everything (cross-fading when `scene`
 * changes), a story panel on the left on large screens and the form card on the right.
 */
export function AuthStage({ scenes, scene = 0, aside, kicker, children }) {
    return (
        <Shell>
            <div aria-hidden className="fixed inset-0 -z-10 overflow-hidden">
                {scenes.map((src, i) => (
                    <img key={src} src={src} alt="" className="absolute inset-0 h-full w-full scale-105 object-cover transition-opacity duration-1000"
                        style={{ opacity: i === scene ? 1 : 0 }} />
                ))}
                <div className="absolute inset-0 bg-bg/45 lg:bg-gradient-to-r lg:from-bg/10 lg:via-bg/35 lg:to-bg/85" />
                <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-bg to-transparent" />
                <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-bg/80 to-transparent" />
            </div>

            <div className={`mx-auto grid w-full max-w-6xl items-center gap-10 py-6 lg:min-h-[calc(100vh-12rem)] lg:py-10 ${aside ? 'lg:grid-cols-[1fr_minmax(0,600px)]' : 'max-w-xl'}`}>
                {aside && <div className="hidden lg:block">{aside}</div>}
                <div className="w-full rounded-3xl border border-surface-2/80 bg-surface/85 p-6 shadow-2xl backdrop-blur-md sm:p-10">
                    {kicker && <p className={`text-sm text-amber ${aside ? 'lg:hidden' : ''}`}>{kicker}</p>}
                    {children}
                </div>
            </div>
        </Shell>
    );
}

/** A chapter of the story panel: kicker, title, a line of text and the art that belongs to it. */
export function StoryChapter({ id, kicker, title, text, children }) {
    return (
        <div key={id} className="register-in">
            <p className="text-sm text-amber">{kicker}</p>
            <h2 className="mt-2 font-display text-4xl leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] xl:text-5xl">{title}</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-text/90 drop-shadow-[0_1px_8px_rgba(0,0,0,0.9)]">{text}</p>
            {children && <div className="mt-8">{children}</div>}
        </div>
    );
}
