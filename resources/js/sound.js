// Tiny Web Audio synth: no audio files. Sound is OFF by default and toggled with one button.
const KEY = 'depthward.sound';
let ctx = null;
let ambient = null;

export function soundEnabled() {
    try { return localStorage.getItem(KEY) === 'on'; } catch { return false; }
}

export function setSoundEnabled(on) {
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private mode */ }
    if (!on) stopAmbient();
    window.dispatchEvent(new CustomEvent('depthward:sound', { detail: on }));
}

function audio() {
    if (!soundEnabled()) return null;
    try {
        ctx ??= new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
        return ctx;
    } catch { return null; }
}

function tone(freq, { at = 0, dur = 0.15, type = 'sine', vol = 0.12, slide = null } = {}) {
    const a = audio();
    if (!a) return;
    const t = a.currentTime + at;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
}

const RARITY_NOTES = { common: [392], rare: [392, 523], epic: [392, 523, 659], legendary: [392, 523, 659, 784, 1047] };

export const sfx = {
    hit: () => tone(140 + Math.random() * 40, { dur: 0.07, type: 'square', vol: 0.04, slide: 60 }),
    ult: () => tone(110, { dur: 0.5, type: 'sawtooth', vol: 0.08, slide: 40 }),
    victory: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, { at: i * 0.11, dur: 0.25, type: 'triangle' })),
    defeat: () => [392, 330, 262].forEach((f, i) => tone(f, { at: i * 0.16, dur: 0.3, type: 'triangle', vol: 0.09 })),
    crack: () => tone(900, { dur: 0.12, type: 'square', vol: 0.03, slide: 200 }),
    charge: (seconds = 1.6) => tone(110, { dur: seconds, type: 'sawtooth', vol: 0.035, slide: 660 }),
    boom: () => { tone(70, { dur: 0.6, type: 'sine', vol: 0.18, slide: 30 }); tone(2400, { dur: 0.25, type: 'triangle', vol: 0.03, slide: 300 }); },
    flip: () => tone(1300, { dur: 0.05, type: 'triangle', vol: 0.03, slide: 900 }),
    reveal: (rarity) => (RARITY_NOTES[rarity] ?? RARITY_NOTES.common).forEach((f, i) => tone(f, { at: i * 0.09, dur: 0.35, type: 'triangle', vol: 0.1 })),
    reward: () => [784, 1047].forEach((f, i) => tone(f, { at: i * 0.08, dur: 0.18, type: 'sine', vol: 0.08 })),
};

// Quiet ambient pad for the camp screen.
export function startAmbient() {
    const a = audio();
    if (!a || ambient) return;
    const g = a.createGain();
    g.gain.value = 0.0001;
    g.gain.exponentialRampToValueAtTime(0.025, a.currentTime + 2);
    const oscs = [55, 82.4, 110.5].map((f) => {
        const o = a.createOscillator();
        o.type = 'sine';
        o.frequency.value = f;
        o.connect(g);
        o.start();
        return o;
    });
    g.connect(a.destination);
    ambient = { g, oscs };
}

export function stopAmbient() {
    if (!ambient || !ctx) return;
    const { g, oscs } = ambient;
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
    oscs.forEach((o) => o.stop(ctx.currentTime + 0.5));
    ambient = null;
}
