import { BIOME, FACTION } from './palette';
import { artUrl } from './manifest';

export const SCENE_W = 360;
export const SCENE_H = 460;
const FIG_W = 70;
const FIG_H = 91;

/** Grid position: enemies on top (back row furthest), player squad below. */
export function scenePos(u) {
    return { x: 60 + (u.slot % 3) * 120, y: u.side === 'd' ? (u.slot < 3 ? 172 : 92) : (u.slot < 3 ? 322 : 410) };
}

export function isBoss(u) {
    return u.name?.startsWith('Boss: ');
}

/** Loads a figure sprite per unit (player heroes in faction light, enemies in the biome's light). */
export function loadSprites(units, biome = 0) {
    const sprites = {};
    for (const u of units) {
        const img = new Image();
        img.src = artUrl({ key: u.key ?? u.name, name: u.name, class: u.class, faction: u.faction, enemy: u.side === 'd', biome, boss: isBoss(u) }, 'figure');
        sprites[u.id] = img;
    }
    return sprites;
}

export function lightOf(u, biome = 0) {
    return u.side === 'd' ? BIOME[biome % BIOME.length].rim : (FACTION[u.faction] ?? FACTION.order).glow;
}

/** Cave backdrop in the biome's light, with drifting motes. */
const BACKDROPS = {};

/** Painted arena for a biome, loaded once and shared between replays. */
function backdrop(biome) {
    const i = ((biome % BIOME.length) + BIOME.length) % BIOME.length;
    if (typeof Image === 'undefined') {
        return null;
    }
    if (!BACKDROPS[i]) {
        BACKDROPS[i] = new Image();
        BACKDROPS[i].src = `/art/scenes/battle-b${i}.webp`;
    }
    const img = BACKDROPS[i];
    return img.complete && img.naturalWidth ? img : null;
}

export function drawBackground(ctx, biome, now, still) {
    const b = BIOME[biome % BIOME.length];
    const painted = backdrop(biome);
    if (painted) {
        const s = Math.max(SCENE_W / painted.naturalWidth, SCENE_H / painted.naturalHeight);
        const w = painted.naturalWidth * s, h = painted.naturalHeight * s;
        ctx.drawImage(painted, (SCENE_W - w) / 2, (SCENE_H - h) / 2, w, h);
        // darken so figures and HP bars stay readable
        const shade = ctx.createLinearGradient(0, 0, 0, SCENE_H);
        shade.addColorStop(0, 'rgba(7,8,13,0.55)');
        shade.addColorStop(0.5, 'rgba(7,8,13,0.25)');
        shade.addColorStop(1, 'rgba(7,8,13,0.6)');
        ctx.fillStyle = shade;
        ctx.fillRect(0, 0, SCENE_W, SCENE_H);
        drawEmbers(ctx, b, now, still);
        return;
    }
    const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
    g.addColorStop(0, b.sky[0]);
    g.addColorStop(0.55, '#0b0d14');
    g.addColorStop(1, '#07080D');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, SCENE_W, SCENE_H);

    // rock silhouettes framing the arena
    ctx.fillStyle = '#05060a';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, 260); ctx.lineTo(18, 200); ctx.lineTo(10, 120); ctx.lineTo(34, 60); ctx.lineTo(26, 0);
    ctx.moveTo(SCENE_W, 0); ctx.lineTo(SCENE_W, 280); ctx.lineTo(SCENE_W - 22, 210); ctx.lineTo(SCENE_W - 12, 130); ctx.lineTo(SCENE_W - 36, 50); ctx.lineTo(SCENE_W - 20, 0);
    ctx.fill();

    // enemy light from above, ground glow below
    const top = ctx.createRadialGradient(SCENE_W / 2, 110, 10, SCENE_W / 2, 110, 220);
    top.addColorStop(0, `${b.glow}55`); top.addColorStop(1, 'transparent');
    ctx.fillStyle = top; ctx.fillRect(0, 0, SCENE_W, SCENE_H);
    ctx.fillStyle = '#12141C'; ctx.fillRect(24, SCENE_H / 2 + 14, SCENE_W - 48, 1);

    drawEmbers(ctx, b, now, still);
}

function drawEmbers(ctx, b, now, still) {
    for (let k = 0; k < 22; k++) {
        const x = (k * 97 + (still ? 0 : now / 60) * (0.3 + (k % 5) / 10)) % SCENE_W;
        const y = SCENE_H - ((k * 53 + (still ? 0 : now / 40) * (0.4 + (k % 3) / 6)) % SCENE_H);
        ctx.globalAlpha = 0.15 + (k % 4) / 10;
        ctx.fillStyle = k % 3 ? b.rim : '#E8B45A';
        ctx.fillRect(x, y, 1.6, 1.6);
    }
    ctx.globalAlpha = 1;
}

/** One combatant: breathing figure, lunge on attack, white flash when hit, fade-out on death. */
export function drawUnit(ctx, u, img, now, still) {
    const scale = isBoss(u) ? 1.25 : 1;
    const dir = u.side === 'a' ? -1 : 1;
    const lunge = still ? 0 : Math.sin(Math.min(1, u.lunge) * Math.PI) * 22 * dir;
    const breathe = still ? 1 : 1 + Math.sin(now / 520 + u.slot * 1.3) * 0.018;
    const w = FIG_W * scale, h = FIG_H * scale * breathe;
    const x = u.x - w / 2, y = u.y + 34 - h + lunge;
    const alpha = u.dead ? Math.max(0, 1 - u.deadFor / 500) : 1;
    if (alpha <= 0) return;

    ctx.globalAlpha = alpha;
    if (img?.complete && img.naturalWidth) {
        ctx.drawImage(img, x, y + (u.dead ? u.deadFor / 30 : 0), w, h);
        if (u.flash > 0) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = alpha * u.flash * 0.8;
            ctx.drawImage(img, x, y, w, h);
            ctx.globalCompositeOperation = 'source-over';
        }
    } else {
        ctx.fillStyle = u.side === 'a' ? '#22D3EE' : '#E5484D';
        ctx.beginPath(); ctx.arc(u.x, u.y, 20, 0, 7); ctx.fill();
    }
    u.hudY = y;
    ctx.globalAlpha = 1;
}

/** Name and health bar, drawn after every figure so overlapping rows never hide them. */
export function drawHud(ctx, u) {
    if (u.dead || u.hudY === undefined) return;
    const y = u.hudY - 6;
    ctx.fillStyle = 'rgba(7,8,13,0.7)'; ctx.fillRect(u.x - 28, y - 1, 56, 7);
    ctx.fillStyle = u.side === 'a' ? '#22D3EE' : '#E5484D'; ctx.fillRect(u.x - 27, y, 54 * Math.max(0, u.hp / u.max), 5);
    ctx.font = '600 10px Inter, sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(7,8,13,0.85)';
    const label = u.name.replace('Boss: ', '');
    ctx.strokeText(label, u.x, y - 4);
    ctx.fillStyle = '#ECE9E1'; ctx.fillText(label, u.x, y - 4);
}

/** Ultimate: the screen darkens and a ring of the caster's light bursts out. */
export function drawUltimates(ctx, ults, still) {
    for (const r of ults) {
        if (!still) {
            ctx.fillStyle = `rgba(0,0,0,${r.life * 0.45})`;
            ctx.fillRect(0, 0, SCENE_W, SCENE_H);
        }
        ctx.strokeStyle = r.color;
        ctx.globalAlpha = r.life;
        ctx.lineWidth = 4 * r.life + 1;
        ctx.shadowColor = r.color; ctx.shadowBlur = 18;
        ctx.beginPath(); ctx.arc(r.x, r.y, (1 - r.life) * 120 + 20, 0, 7); ctx.stroke();
        ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    }
}
