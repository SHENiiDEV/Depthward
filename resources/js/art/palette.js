// "Glowing depth" palette: near-black silhouettes lit from behind by faction / biome light.
export const FACTION = {
    order: { rim: '#F5C66B', glow: '#E8B45A', cloth: '#3a2a12', accent: '#fff1c9' },
    exiles: { rim: '#8DB8FF', glow: '#4C8DFF', cloth: '#14233f', accent: '#dbe8ff' },
    deepborn: { rim: '#6BEAF7', glow: '#22D3EE', cloth: '#0b2c31', accent: '#d6fbff' },
    ashen: { rim: '#FF8466', glow: '#E5484D', cloth: '#3a1410', accent: '#ffd9cf' },
};

// Enemy light per biome (index = biome of the floor).
export const BIOME = [
    { name: 'Collapsed Halls', rim: '#D29A62', glow: '#9a5a2a', sky: ['#1c140e', '#07080D'] },
    { name: 'Fungal Caverns', rim: '#9BE07A', glow: '#3f8f3a', sky: ['#0f1a10', '#07080D'] },
    { name: 'Drowned City', rim: '#5FD1C4', glow: '#1f7f78', sky: ['#0a1a1c', '#07080D'] },
    { name: 'Deep Forges', rim: '#FFA24A', glow: '#c2410c', sky: ['#22110a', '#07080D'] },
    { name: 'Bone Forest', rim: '#E6DFC8', glow: '#8a8270', sky: ['#18171a', '#07080D'] },
    { name: 'Heart of the Rift', rim: '#B49BFF', glow: '#6C4BFF', sky: ['#140f26', '#07080D'] },
];

export const RARITY_LIGHT = { common: '#9AA0AE', rare: '#4C8DFF', epic: '#A855F7', legendary: '#E8B45A' };

/** Light gets colder and stranger with depth: amber near the surface, cyan, then violet. */
export function depthHue(layer) {
    const stops = [32, 190, 265, 300];
    const i = Math.min(stops.length - 1, Math.floor(layer / 2));
    return stops[i];
}
