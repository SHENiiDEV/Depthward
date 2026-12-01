import { BIOME, FACTION, RARITY_LIGHT } from './palette';

// Procedural vector art for heroes and enemies, in one style. Raster art (AI or artist) can replace it per hero:
// see manifest.js. Variants: "portrait" (card), "figure" (battle, transparent), "full" (hero screen illustration).

const DARK = '#0a0c13';

function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

function rng(seed) {
    let s = seed || 1;
    return () => {
        s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
        return ((s >>> 0) % 10000) / 10000;
    };
}

const EMBLEM = {
    order: (x, y, c) => `<circle cx="${x}" cy="${y}" r="5" fill="${c}"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="${x - 0.8}" y="${y - 12}" width="1.6" height="5" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`).join('')}`,
    exiles: (x, y, c) => `<path d="M${x - 8} ${y} A8 8 0 1 1 ${x + 4} ${y + 7}" fill="none" stroke="${c}" stroke-width="2.4"/><path d="M${x - 2} ${y - 10} L${x + 3} ${y + 10}" stroke="${c}" stroke-width="2"/>`,
    deepborn: (x, y, c) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="5" fill="none" stroke="${c}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="2.6" fill="${c}"/>`,
    ashen: (x, y, c) => `<path d="M${x} ${y - 11} C${x + 9} ${y - 2} ${x + 6} ${y + 8} ${x} ${y + 9} C${x - 6} ${y + 8} ${x - 9} ${y - 2} ${x} ${y - 11} Z M${x} ${y - 2} C${x + 3} ${y + 2} ${x + 2} ${y + 6} ${x} ${y + 6} C${x - 2} ${y + 6} ${x - 3} ${y + 2} ${x} ${y - 2} Z" fill="${c}" fill-rule="evenodd"/>`,
};

function helm(cls, r, rim, eye, boss) {
    const crest = 8 + r() * 10;
    const parts = {
        guardian: `<path d="M84 100 Q84 76 100 74 Q116 76 116 100 L113 108 L87 108 Z"/><path d="M98 74 Q100 ${74 - crest} 104 ${70 - crest} Q104 74 102 76 Z"/><rect x="86" y="94" width="28" height="4" fill="${DARK}" stroke="none"/>`,
        blade: `<path d="M86 104 Q84 80 100 78 Q116 80 114 104 L106 110 L94 110 Z"/><path d="M88 86 L${76 - r() * 6} ${70 - crest / 2} L92 82 Z"/><path d="M112 86 L${124 + r() * 6} ${70 - crest / 2} L108 82 Z"/>`,
        marksman: `<path d="M82 108 Q80 82 100 ${68 - crest / 3} Q120 82 118 108 Q110 100 100 100 Q90 100 82 108 Z"/>`,
        mage: `<path d="M84 108 Q84 90 92 84 L100 ${50 - crest} L108 84 Q116 90 116 108 Q100 100 84 108 Z"/>`,
        warden: `<path d="M86 104 Q86 80 100 79 Q114 80 114 104 L108 110 L92 110 Z"/><path d="M84 88 L116 88 L114 84 L86 84 Z"/>`,
    };
    const crown = boss ? `<path d="M82 80 L86 60 L92 76 L100 54 L108 76 L114 60 L118 80 Z"/>` : '';
    const eyes = `<rect x="91" y="95" width="6" height="2.6" rx="1" fill="${eye}" stroke="none"/><rect x="103" y="95" width="6" height="2.6" rx="1" fill="${eye}" stroke="none"/>`;
    return `<g fill="url(#shade)" stroke="${rim}" stroke-opacity="0.75" stroke-width="1.2" filter="url(#rim)">${parts[cls] ?? parts.blade}${crown}</g><g filter="url(#glow)">${eyes}</g>`;
}

function weapon(cls, rim, glow, accent, faction, r) {
    switch (cls) {
        case 'guardian':
            return `<g fill="url(#shade)" stroke="${rim}" stroke-opacity="0.75" stroke-width="1.2" filter="url(#rim)">
                <path d="M46 132 L94 132 L94 170 Q94 200 70 214 Q46 200 46 170 Z"/>
                <path d="M134 150 L140 150 L141 212 L133 212 Z" fill="url(#metal)"/><rect x="128" y="146" width="18" height="5"/></g>
                <g filter="url(#glow)">${EMBLEM[faction]?.(70, 166, glow) ?? ''}</g>`;
        case 'blade': {
            const tip = 52 - r() * 14;
            return `<g fill="url(#shade)" stroke="${rim}" stroke-opacity="0.75" stroke-width="1.2" filter="url(#rim)">
                <path d="M136 170 L${170 + r() * 6} ${tip} L${176 + r() * 6} ${tip + 4} L142 172 Z" fill="url(#metal)"/><path d="M128 162 L150 176 L146 180 L124 166 Z"/>
                <path d="M64 170 L44 214 L49 216 L69 172 Z" fill="url(#metal)"/></g>
                <path d="M138 168 L${172} ${tip + 2}" stroke="${accent}" stroke-width="1" opacity="0.8" filter="url(#glow)"/>`;
        }
        case 'marksman':
            return `<g fill="none" stroke="${rim}" stroke-width="3" filter="url(#rim)"><path d="M60 104 Q18 162 60 222"/></g>
                <path d="M60 104 L60 222" stroke="${accent}" stroke-width="1" opacity="0.7"/>
                <path d="M60 163 L132 150" stroke="${rim}" stroke-width="2"/><path d="M132 150 L124 145 L125 154 Z" fill="${glow}" filter="url(#glow)"/>
                <g fill="url(#shade)" stroke="${rim}" stroke-opacity="0.75" stroke-width="1.2"><path d="M124 124 L134 120 L142 170 L132 172 Z"/></g>`;
        case 'mage':
            return `<g fill="url(#shade)" stroke="${rim}" stroke-opacity="0.75" stroke-width="1.2" filter="url(#rim)"><path d="M140 72 L145 72 L147 246 L141 246 Z"/></g>
                <g filter="url(#glow)"><circle cx="142" cy="62" r="11" fill="${glow}"/><circle cx="142" cy="62" r="5" fill="${accent}"/>
                ${[0, 1, 2].map((i) => `<circle cx="${60 + r() * 20}" cy="${90 + i * 34 + r() * 10}" r="${1.6 + r() * 1.8}" fill="${glow}" opacity="${0.5 + r() * 0.5}"/>`).join('')}</g>`;
        case 'warden':
            return `<ellipse cx="100" cy="90" rx="30" ry="9" fill="none" stroke="${glow}" stroke-width="2" opacity="0.8" filter="url(#glow)"/>
                <g fill="url(#shade)" stroke="${rim}" stroke-opacity="0.75" stroke-width="1.2" filter="url(#rim)"><path d="M55 96 L60 96 L61 246 L55 246 Z"/><path d="M50 98 L66 98 L64 122 L52 122 Z"/></g>
                <g filter="url(#glow)"><rect x="54" y="103" width="8" height="15" rx="2" fill="${glow}"/><rect x="56" y="106" width="4" height="9" fill="${accent}"/></g>`;
        default:
            return '';
    }
}


// Armour and cloth detail over the humanoid body: belt, plate seams, rivets, gauntlets, knee guards.
function armour(cls, rim, glow, accent, r) {
    const seam = `stroke="${rim}" stroke-opacity="0.45" stroke-width="1" fill="none"`;
    const heavy = cls === 'guardian' || cls === 'blade';
    return `
        <path d="M84 134 Q100 ${142 + r() * 3} 116 134" ${seam}/><path d="M86 154 Q100 160 114 154" ${seam}/>
        ${heavy ? `<path d="M80 168 Q100 176 120 168" ${seam}/><path d="M100 122 L100 176" ${seam}/>` : `<path d="M92 124 L100 140 L108 124" ${seam}/>`}
        <path d="M75 182 Q100 188 125 182" stroke="${rim}" stroke-opacity="0.55" stroke-width="2.4" fill="none"/>
        <circle cx="100" cy="185.5" r="2.4" fill="none" stroke="${accent}" stroke-opacity="0.8" stroke-width="1"/>
        ${[[66, 124], [79, 119], [121, 119], [134, 124]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="${accent}" opacity="0.75"/>`).join('')}
        <rect x="57" y="166" width="11" height="9" rx="2" fill="url(#shade)" stroke="${rim}" stroke-opacity="0.7" stroke-width="1"/>
        <rect x="132" y="164" width="11" height="9" rx="2" fill="url(#shade)" stroke="${rim}" stroke-opacity="0.7" stroke-width="1"/>
        ${heavy ? `<path d="M88 212 L94 208 L98 214 Z M112 212 L106 208 L102 214 Z" fill="${rim}" opacity="0.55"/>` : ''}`;
}

// Cloak folds that fall into darkness.
function folds(rim, r) {
    return Array.from({ length: 4 }, (_, i) => {
        const x = 82 + i * 12 + r() * 4;
        return `<path d="M${x} 140 Q${x - 6 + r() * 12} 200 ${x - 8 + r() * 6} 244" stroke="${rim}" stroke-opacity="${0.12 + r() * 0.12}" stroke-width="1.4" fill="none"/>`;
    }).join('');
}

// Class aura, drawn behind the figure.
function aura(cls, glow, accent, r) {
    switch (cls) {
        case 'mage':
            return `<g filter="url(#glow)" opacity="0.85"><ellipse cx="100" cy="236" rx="62" ry="12" fill="none" stroke="${glow}" stroke-width="1.4" stroke-dasharray="6 5"/>
                ${Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return `<rect x="${(100 + Math.cos(a) * 62 - 2).toFixed(1)}" y="${(236 + Math.sin(a) * 12 - 2).toFixed(1)}" width="4" height="4" fill="${accent}" transform="rotate(45 ${(100 + Math.cos(a) * 62).toFixed(1)} ${(236 + Math.sin(a) * 12).toFixed(1)})"/>`; }).join('')}</g>`;
        case 'warden':
            return `<path d="M76 0 L124 0 L116 246 L84 246 Z" fill="url(#pillar)" opacity="0.55"/>`;
        case 'guardian':
            return `<g opacity="0.7" filter="url(#glow)"><ellipse cx="100" cy="246" rx="52" ry="9" fill="none" stroke="${glow}" stroke-width="1.6"/><ellipse cx="100" cy="246" rx="38" ry="6" fill="none" stroke="${glow}" stroke-width="0.8"/></g>`;
        case 'marksman':
            return `<g fill="none" stroke="${glow}" stroke-opacity="0.45" stroke-width="1.2">${[0, 1, 2].map((i) => `<path d="M${20 + i * 6} ${120 + i * 26} Q60 ${110 + i * 26} 100 ${124 + i * 26}"/>`).join('')}</g>`;
        default:
            return `<g filter="url(#glow)">${Array.from({ length: 6 }, () => `<path d="M${150 + r() * 30} ${60 + r() * 90} l${2 + r() * 4} ${-3 - r() * 4}" stroke="${accent}" stroke-width="1.4"/>`).join('')}</g>`;
    }
}

// Rarity: epic heroes trail violet embers, legendaries carry a crown of light.
function rarityFx(rarity, r) {
    if (rarity === 'legendary') {
        const rays = Array.from({ length: 14 }, (_, i) => {
            const a = (i / 14) * Math.PI * 2;
            const len = 22 + (i % 2) * 12;
            return `<path d="M${(100 + Math.cos(a) * 20).toFixed(1)} ${(92 + Math.sin(a) * 20).toFixed(1)} L${(100 + Math.cos(a) * (20 + len)).toFixed(1)} ${(92 + Math.sin(a) * (20 + len)).toFixed(1)}" stroke="#ffd98a" stroke-opacity="0.55" stroke-width="1.6" stroke-linecap="round"/>`;
        }).join('');
        return `<g filter="url(#glow)">${rays}${Array.from({ length: 10 }, () => `<circle cx="${40 + r() * 120}" cy="${40 + r() * 190}" r="${0.8 + r() * 1.6}" fill="#ffd98a" opacity="${0.4 + r() * 0.5}"/>`).join('')}</g>`;
    }
    if (rarity === 'epic') {
        return `<g filter="url(#glow)">${Array.from({ length: 9 }, () => `<circle cx="${40 + r() * 120}" cy="${60 + r() * 180}" r="${0.8 + r() * 1.4}" fill="#C084FC" opacity="${0.4 + r() * 0.5}"/>`).join('')}</g>`;
    }
    return '';
}

// Enemy species per biome. Returns null when the biome uses the humanoid body (halls, drowned, bone get armour or rags on top).
function creature(biome, cls, r, rim, glow, accent) {
    const g = (inner) => `<g fill="url(#shade)" stroke="${rim}" stroke-opacity="0.75" stroke-width="1.2" filter="url(#rim)">${inner}</g>`;
    const eye = (x, y, rr = 3) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="#ff3b3b" filter="url(#glow)"/>`;
    switch (biome % 6) {
        case 1: { // Fungal Caverns: spore beasts with wide caps
            const w = 46 + r() * 16;
            const spots = Array.from({ length: 6 }, () => `<circle cx="${100 + (r() - 0.5) * w * 1.4}" cy="${84 + r() * 14}" r="${2 + r() * 3}" fill="${glow}" opacity="0.8"/>`).join('');
            const spores = Array.from({ length: 10 }, () => `<circle cx="${40 + r() * 120}" cy="${40 + r() * 200}" r="${1 + r() * 2}" fill="${rim}" opacity="${0.3 + r() * 0.5}"/>`).join('');
            return `${g(`<path d="M86 246 Q78 190 86 120 L114 120 Q122 190 114 246 Z"/><path d="M86 160 Q60 170 54 200 L62 204 Q70 180 88 176 Z"/><path d="M114 160 Q140 170 146 200 L138 204 Q130 180 112 176 Z"/><path d="M${100 - w} 112 Q100 ${40 - r() * 14} ${100 + w} 112 Q100 124 ${100 - w} 112 Z"/>`)}
                <g filter="url(#glow)">${spots}${spores}</g>${eye(93, 132, 2.4)}${eye(107, 132, 2.4)}`;
        }
        case 3: // Deep Forges: stone golems up front, fire spirits behind
            if (cls === 'guardian' || cls === 'blade') {
                const cracks = `<path d="M90 140 L100 156 L94 172 M110 132 L104 150 L114 166 M80 200 L90 214" fill="none" stroke="${glow}" stroke-width="2.4" filter="url(#glow)"/>`;
                return `${g(`<path d="M80 246 L82 196 L96 192 L98 246 Z"/><path d="M102 246 L104 192 L118 196 L120 246 Z"/><path d="M70 118 L130 118 L136 196 L64 196 Z"/><path d="M54 122 L72 118 L74 176 L48 184 Z"/><path d="M146 122 L128 118 L126 176 L152 184 Z"/><rect x="44" y="178" width="22" height="20" rx="4"/><rect x="134" y="178" width="22" height="20" rx="4"/><path d="M84 116 L84 88 L116 88 L116 116 Z"/>`)}
                    ${cracks}<rect x="90" y="98" width="20" height="4" fill="${glow}" filter="url(#glow)"/>`;
            }
            return `<g filter="url(#glow)"><path d="M100 ${40 + r() * 12} C130 90 140 140 124 190 C140 200 132 236 100 246 C68 236 60 200 76 190 C60 140 70 90 100 ${40 + r() * 12} Z" fill="${glow}" opacity="0.55"/>
                <path d="M100 90 C118 126 122 160 110 200 C118 214 110 232 100 236 C90 232 82 214 90 200 C78 160 82 126 100 90 Z" fill="${accent}" opacity="0.5"/></g>
                ${g(`<path d="M86 150 Q100 136 114 150 Q112 170 100 176 Q88 170 86 150 Z"/>`)}${eye(94, 154, 2.6)}${eye(106, 154, 2.6)}`;
        case 5: { // Heart of the Rift: tentacled spawn with one great eye
            const tent = Array.from({ length: 6 }, (_, i) => {
                const x = 70 + i * 12;
                const sway = (r() - 0.5) * 30;
                return `<path d="M${x} 170 Q${x + sway} 210 ${x + sway * 1.4} 248 L${x + sway * 1.4 + 6} 248 Q${x + sway + 8} 208 ${x + 10} 170 Z"/>`;
            }).join('');
            return `${g(`${tent}<path d="M100 ${70 - r() * 10} C150 80 156 150 130 176 L70 176 C44 150 50 80 100 ${70 - r() * 10} Z"/>`)}
                <circle cx="100" cy="124" r="18" fill="${glow}" opacity="0.35" filter="url(#glow)"/><circle cx="100" cy="124" r="11" fill="#ff3b3b" filter="url(#glow)"/><ellipse cx="100" cy="124" rx="3" ry="9" fill="${DARK}"/>`;
        }
        default:
            return null;
    }
}

// Extra details over the humanoid body for the halls (rags), the drowned (weed, fins) and the bone forest (ribs, skull).
function humanoidDressing(biome, r, rim, glow) {
    switch (biome % 6) {
        case 2:
            return `<g fill="none" stroke="${glow}" stroke-width="1.6" opacity="0.8">${Array.from({ length: 7 }, () => {
                const x = 74 + r() * 52;
                return `<path d="M${x} ${118 + r() * 20} q${(r() - 0.5) * 10} 30 ${(r() - 0.5) * 6} ${50 + r() * 40}"/>`;
            }).join('')}</g><path d="M84 86 L74 72 L88 80 Z M116 86 L126 72 L112 80 Z" fill="${rim}" opacity="0.8"/>`;
        case 4:
            return `<g fill="none" stroke="${rim}" stroke-width="1.6" opacity="0.9">${[134, 144, 154, 164, 174].map((y) => `<path d="M${84 + (y - 134) / 6} ${y} Q100 ${y + 6} ${116 - (y - 134) / 6} ${y}"/>`).join('')}<path d="M100 128 L100 182"/></g>
                <path d="M90 104 L94 110 M110 104 L106 110 M95 108 L105 108" stroke="${rim}" stroke-width="1.4"/>`;
        default:
            return '';
    }
}

/**
 * @param {{key: string, class: string, faction?: string, rarity?: string, enemy?: boolean, biome?: number, boss?: boolean}} unit
 * @param {'portrait'|'figure'|'full'} variant
 */
export function heroSvg(unit, variant = 'figure') {
    const r = rng(hash(`${unit.key ?? unit.name}|${unit.class}`));
    const enemy = !!unit.enemy;
    const biome = BIOME[(unit.biome ?? 0) % BIOME.length];
    const f = FACTION[unit.faction] ?? FACTION.order;
    const rim = enemy ? biome.rim : f.rim;
    const glow = enemy ? biome.glow : f.glow;
    const accent = enemy ? '#ffe2d6' : f.accent;
    const cloth = enemy ? '#1a1414' : f.cloth;
    const eye = enemy ? '#ff3b3b' : f.accent;
    const back = enemy ? glow : (RARITY_LIGHT[unit.rarity] ?? glow);

    const hem = Array.from({ length: 7 }, (_, i) => `L${134 - i * 11.3} ${244 + (enemy ? r() * 12 : r() * 5)}`).join(' ');
    const body = `
        <path d="M80 118 Q58 190 64 246 ${hem} L136 246 Q142 190 120 118 Z" fill="url(#cloak)" stroke="${rim}" stroke-opacity="0.55" stroke-width="1.2"/>${folds(rim, r)}
        <g fill="url(#shade)" stroke="${rim}" stroke-opacity="0.75" stroke-width="1.2" filter="url(#rim)">
            <path d="M84 246 L88 186 L100 182 L112 186 L116 246 L106 246 L100 204 L94 246 Z"/>
            <path d="M77 122 Q100 108 123 122 L127 188 Q100 198 73 188 Z"/>
            <path d="M70 126 L58 172 L67 175 L81 134 Z"/><path d="M130 126 L142 170 L133 173 L119 134 Z"/>
            <ellipse cx="74" cy="124" rx="${13 + r() * 4}" ry="9"/><ellipse cx="126" cy="124" rx="${13 + r() * 4}" ry="9"/>
        </g>
        ${armour(unit.class, rim, glow, accent, r)}
        ${enemy ? '' : `<g filter="url(#glow)" opacity="0.9">${EMBLEM[unit.faction]?.(100, 148, glow) ?? ''}</g>`}`;

    const species = enemy ? creature(unit.biome ?? 0, unit.class, r, rim, glow, accent) : null;
    const crown = unit.boss && species ? `<g fill="url(#shade)" stroke="${rim}" stroke-opacity="0.75" stroke-width="1.2"><path d="M78 ${species.includes('M100 4') ? 58 : 70} L84 48 L92 64 L100 40 L108 64 L116 48 L122 70 Z"/></g>` : '';
    const look = species
        ? species + crown
        : `${body}${enemy ? humanoidDressing(unit.biome ?? 0, r, rim, glow) : ''}${helm(unit.class, r, rim, eye, unit.boss)}${weapon(unit.class, rim, glow, accent, unit.faction, r)}`;
    const figure = `<g ${unit.boss ? 'transform="translate(100 246) scale(1.12) translate(-100 -246)"' : ''}>
        <ellipse cx="100" cy="248" rx="46" ry="7" fill="#000" opacity="0.55"/>
        ${species ? '' : aura(unit.class, glow, accent, r)}
        ${look}
        ${enemy ? '' : rarityFx(unit.rarity, r)}</g>`;

    const defs = `<defs>
        <radialGradient id="back" cx="50%" cy="42%" r="55%"><stop offset="0" stop-color="${back}" stop-opacity="0.75"/><stop offset="0.45" stop-color="${back}" stop-opacity="0.22"/><stop offset="1" stop-color="${back}" stop-opacity="0"/></radialGradient>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${enemy ? biome.sky[0] : cloth}"/><stop offset="1" stop-color="#07080D"/></linearGradient>
        <linearGradient id="shade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${rim}" stop-opacity="0.75"/><stop offset="0.14" stop-color="#11131d"/><stop offset="0.5" stop-color="#05060a"/><stop offset="0.86" stop-color="#11131d"/><stop offset="1" stop-color="${rim}" stop-opacity="0.75"/></linearGradient>
        <linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${accent}"/><stop offset="0.35" stop-color="${rim}"/><stop offset="1" stop-color="#1a1d28"/></linearGradient>
        <linearGradient id="cloak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cloth}"/><stop offset="0.6" stop-color="${cloth}" stop-opacity="0.85"/><stop offset="1" stop-color="#05060a" stop-opacity="0.9"/></linearGradient>
        <linearGradient id="pillar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${glow}" stop-opacity="0"/><stop offset="0.5" stop-color="${glow}" stop-opacity="0.35"/><stop offset="1" stop-color="${glow}" stop-opacity="0.05"/></linearGradient>
        <filter id="rim" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="0" result="a"/><feDropShadow dx="0" dy="0" stdDeviation="2.2" flood-color="${rim}" flood-opacity="0.85"/></filter>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>`;

    const backlight = `<ellipse cx="100" cy="128" rx="${variant === 'figure' ? 84 : 110}" ry="${variant === 'figure' ? 104 : 140}" fill="url(#back)"/>`;
    const motes = variant === 'full' ? Array.from({ length: 18 }, () => `<circle cx="${r() * 200}" cy="${r() * 260}" r="${0.6 + r() * 1.6}" fill="${glow}" opacity="${0.2 + r() * 0.6}"/>`).join('') : '';

    if (variant === 'portrait') {
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="52 52 96 96">${defs}<rect x="0" y="0" width="200" height="260" fill="url(#sky)"/>${backlight}${figure}</svg>`;
    }
    if (variant === 'full') {
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 260">${defs}<rect width="200" height="260" fill="url(#sky)"/>${backlight}${motes}${figure}</svg>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 260">${defs}${backlight}${figure}</svg>`;
}

const cache = new Map();

/** Data URL for an <img> or a canvas Image. */
export function heroDataUrl(unit, variant = 'figure') {
    const k = `${unit.key ?? unit.name}|${unit.class}|${unit.faction}|${unit.rarity}|${unit.enemy ? 'e' : 'h'}|${unit.biome ?? 0}|${unit.boss ? 'b' : ''}|${variant}`;
    if (!cache.has(k)) {
        cache.set(k, `data:image/svg+xml;charset=utf-8,${encodeURIComponent(heroSvg(unit, variant))}`);
    }
    return cache.get(k);
}
