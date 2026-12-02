import { useState } from 'react';
import { artUrl } from '../../art/manifest';
import { BIOME } from '../../art/palette';
import { CLASS_LABEL } from '../HeroTile';

// "What waits below": one row per layer of the first circle, each with its five creatures, on a depth line.
export default function Bestiary({ layers, intro }) {
    const [all, setAll] = useState(false);
    const shown = all ? layers : layers.slice(0, 3);
    return (
        <section className="relative px-4 py-24">
            <div className="mx-auto max-w-5xl">
                <h2 data-fade className="text-center font-display text-3xl sm:text-4xl">What waits below</h2>
                <p data-fade className="mx-auto mt-3 max-w-xl text-center text-muted">{intro}</p>

                <ol id="bestiary-layers" className="relative mt-14 space-y-10 border-l border-surface-2 pl-6 sm:pl-10">
                    {shown.map((layer, i) => {
                        const light = BIOME[i % BIOME.length];
                        return (
                            <li key={layer.name} data-fade className="relative">
                                <span aria-hidden className="absolute -left-[31px] top-6 size-3 rounded-full sm:-left-[47px]" style={{ background: light.rim, boxShadow: `0 0 16px ${light.rim}` }} />
                                <div className="overflow-hidden rounded-2xl border border-surface-2 p-4 sm:p-6" style={{ background: `radial-gradient(ellipse at 50% 0%, ${light.glow}33, #0b0d14 70%)` }}>
                                    <p className="text-xs uppercase tracking-widest text-muted">Floors {layer.floors[0]}–{layer.floors[1]}</p>
                                    <h3 className="font-display text-2xl" style={{ color: light.rim }}>{layer.name}</h3>
                                    <ul className="mt-4 flex snap-x gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-5 sm:overflow-visible">
                                        {layer.creatures.map((c) => (
                                            <li key={c.name} className="group w-28 shrink-0 snap-start text-center sm:w-auto">
                                                <img src={artUrl({ key: `b${i}-${c.class}`, name: c.name, class: c.class, faction: c.faction, enemy: true, biome: i }, 'full')}
                                                    alt={`${c.name}, ${CLASS_LABEL[c.class]}`} loading="lazy"
                                                    className="aspect-[200/260] w-full rounded-xl transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-[1.03]" />
                                                <p className="mt-2 truncate text-sm">{c.name}</p>
                                                <p className="text-xs text-muted">{CLASS_LABEL[c.class]}</p>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </li>
                        );
                    })}
                </ol>
                {!all && layers.length > 3 && (
                    <div className="mt-8 text-center">
                        <button type="button" onClick={() => setAll(true)} aria-controls="bestiary-layers" className="min-h-11 rounded-lg border border-surface-2 px-6 font-semibold hover:bg-surface-2">
                            Show {layers.length - 3} more layers
                        </button>
                    </div>
                )}
                <p className="mt-10 text-center text-sm text-muted">Past the sixth layer, the circle begins again — with elites.</p>
            </div>
        </section>
    );
}
