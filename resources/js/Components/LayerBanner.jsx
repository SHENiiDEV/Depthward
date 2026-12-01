export default function LayerBanner({ info }) {
    return (
        <div className="mt-3 rounded-xl bg-surface p-3 text-sm">
            <p className="text-xs uppercase tracking-wide text-muted">Layer {info.layer} · {info.biome}</p>
            {info.modifiers.length === 0 ? (
                <p className="mt-1 text-muted">No modifiers on the first layer.</p>
            ) : (
                <ul className="mt-1 space-y-1">
                    {info.modifiers.map((m) => (
                        <li key={m.key}><b className="text-amber">{m.name}</b> <span className="text-muted">— {m.text}</span></li>
                    ))}
                </ul>
            )}
        </div>
    );
}
