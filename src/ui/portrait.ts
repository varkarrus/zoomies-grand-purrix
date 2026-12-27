// Cat heads as inked stickers, generated from the same CatLook that builds the 3D cats: ears, cheeks, snout, coat, eyes and
// accessory all follow the numbers; a small table adds each cat's personality (one brain cell, one eye, no patience...).
import type { CatDef, CatLook, Hex } from '../core/types.ts';
import { furOf, patchOf } from '../cats/adopted.ts';
import { catById } from '../cats/roster.ts';
import { meowna } from './meowna.ts';

const INK = '#2a1f3d';
const r1 = (v: number): string => String(Math.round(v * 10) / 10);

export function mix(a: Hex, b: Hex, t: number): Hex {
  const p = (h: Hex, i: number): number => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  let s = '#';
  for (let i = 0; i < 3; i++) s += Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, '0');
  return s;
}
export const luma = (h: Hex): number => (0.3 * parseInt(h.slice(1, 3), 16) + 0.59 * parseInt(h.slice(3, 5), 16) + 0.11 * parseInt(h.slice(5, 7), 16)) / 255;

export type Mood = 'neutral' | 'happy' | 'sad' | 'angry' | 'dizzy';
export interface HeadOptions {
  mood?: Mood;
  bust?: boolean; // with neck, shoulders and whatever is worn there
  dark?: boolean; // locked: only a silhouette
  cut?: boolean | Hex; // die-cut sticker border, cream unless a colour is given
  small?: boolean; // for list icons: no whiskers, bolder lines
  close?: boolean; // framed for a square photo: as large as it gets, ears may stick out at the top
}

type Mouth = 'cat' | 'blep' | 'smirk' | 'shout' | 'shiver' | 'flat' | 'grin' | 'fang' | 'wide' | 'tiny' | 'none' | 'open' | 'frown';
interface Persona { mouth: Mouth; pupil: number; brow?: 'raise' | 'worry' | 'cross' | 'both'; arcs?: boolean; squint?: number; tilt?: number; cross?: number }
/** What the numbers cannot say. pupil 0 = slit, 1 = black saucers. */
const PERSONA: Record<string, Persona> = {
  biscuit: { mouth: 'blep', pupil: 0.95, tilt: -5, cross: 4 },
  domino: { mouth: 'smirk', pupil: 0.5, brow: 'raise', tilt: 3 },
  miso: { mouth: 'cat', pupil: 0.62, squint: 0.3, tilt: 4 },
  void: { mouth: 'none', pupil: 0.16, tilt: 0 },
  duchess: { mouth: 'frown', pupil: 0.45, squint: 0.34, tilt: -3 },
  bjorn: { mouth: 'cat', pupil: 0.55, squint: 0.16, tilt: 2 },
  noodle: { mouth: 'shiver', pupil: 0.3, brow: 'worry', tilt: -2 },
  sesame: { mouth: 'shout', pupil: 0.4, brow: 'cross', tilt: -4 },
  loaf: { mouth: 'flat', pupil: 0.7, tilt: 2 },
  bean: { mouth: 'fang', pupil: 0.9, brow: 'cross', tilt: 5 },
  saffron: { mouth: 'smirk', pupil: 0.35, squint: 0.18, tilt: -4 },
  patches: { mouth: 'grin', pupil: 0.4, tilt: 4 },
  lucky: { mouth: 'open', pupil: 0.6, arcs: true, tilt: -4 },
  boxcar: { mouth: 'wide', pupil: 1, tilt: 3 },
  schrody: { mouth: 'cat', pupil: 0.5, tilt: -2 },
  nebula: { mouth: 'tiny', pupil: 0.8, squint: 0.12, tilt: 3 },
  bilbo: { mouth: 'tiny', pupil: 1, brow: 'worry', tilt: -6, cross: 2 },
  sashimi: { mouth: 'cat', pupil: 0.85, tilt: 4 },
  ceviche: { mouth: 'cat', pupil: 0.8, squint: 0.1, tilt: -4 },
  meowna: { mouth: 'smirk', pupil: 0.5 },
};

/** Cats that are not on the list look the way their papers say. */
function persona(L: CatLook): Persona {
  const cross = L.eyes.angry ?? 0, sleepy = L.eyes.sleepy ?? 0, smile = !!L.quirks?.includes('smile');
  return { mouth: smile ? 'open' : cross > 0.3 ? 'frown' : cross > 0.1 || sleepy > 0.2 ? 'flat' : 'cat', pupil: cross > 0.1 ? 0.4 : 0.62, arcs: smile, tilt: (Math.round(L.ears * 90 + L.tail * 70 + L.head * 50) % 7) - 3 };
}

let serial = 0;

/** Tapered stripe from a (wide) to b (pointed), bowed sideways a little. */
function stripe(ax: number, ay: number, bx: number, by: number, w: number, bow = 0): string {
  const l = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / l, ny = (bx - ax) / l;
  const mx = (ax + bx) / 2 + nx * bow, my = (ay + by) / 2 + ny * bow, h = w / 2;
  return `M${r1(ax + nx * h)} ${r1(ay + ny * h)}Q${r1(mx + nx * h * 1.1)} ${r1(my + ny * h * 1.1)} ${r1(bx)} ${r1(by)}Q${r1(mx - nx * h * 1.1)} ${r1(my - ny * h * 1.1)} ${r1(ax - nx * h)} ${r1(ay - ny * h)}Z`;
}

const spark = (x: number, y: number, s: number, c: Hex): string => `<path d="M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z" fill="${c}"/>`;

/** The head shape in numbers, shared by portrait and minimap pip. */
function shape(L: CatLook): { W: number; top: number; bot: number; jaw: number; cy: number; k: number } {
  const cy = 110, box = L.coat.pattern === 'cardboard';
  return {
    cy, W: 60 * (0.9 + (L.chonk - 0.84) * 0.46), top: cy - 48, bot: cy + 46 + (L.snout - 1) * 14,
    jaw: box ? 1 : 0.62 - (L.snout - 1) * 0.45 + (L.chonk - 1) * 0.25, k: 0.9 + (L.head * L.size - 0.9) * 0.34,
  };
}

export function catHead(cat: CatDef | string, o: HeadOptions = {}): string {
  const def = typeof cat === 'string' ? catById(cat) : cat, L = def.look, C = L.coat, id = `ch${serial++}-`; if (C.pattern === 'costume') return meowna(def, o);
  const own = !(def.id in PERSONA), P = PERSONA[def.id] ?? persona(L), has = (q: NonNullable<CatLook['quirks']>[number]): boolean => own && !!L.quirks?.includes(q); // the cast has been drawn by hand
  const mood = o.mood ?? 'neutral';
  const { W, top, bot, jaw, cy, k } = shape(L);
  const boxy = C.pattern === 'cardboard', bald = C.pattern === 'hairless';
  const darkCoat = luma(C.base) < 0.28;
  const line = o.small ? 1.35 : 1, w = 7 * line;
  const belly = C.belly ?? C.base;
  const shade = darkCoat ? mix(C.base, '#0c0618', 0.45) : mix(C.base, '#7a4fc0', luma(C.base) > 0.85 ? 0.2 : 0.3);
  const features = C.pattern === 'solid' && darkCoat ? '#8b78c4' : ((own && C.pattern === 'points') || C.pattern === 'mitted') && luma(C.second) < 0.3 ? mix(C.second, '#ffe3d2', 0.42) : INK; // ink would vanish on a black cat

  // ---- silhouette
  const wide = cy + 3 + (L.chonk - 1) * 16, low = cy + (bot - cy) * 0.78;
  const head = boxy
    ? `M${r1(100 - W + 6)} ${top + 2}L${r1(100 + W - 4)} ${top - 1}Q${r1(100 + W + 3)} ${top} ${r1(100 + W + 3)} ${top + 8}L${r1(100 + W)} ${r1(bot - 8)}Q${r1(100 + W)} ${r1(bot)} ${r1(100 + W - 8)} ${r1(bot)}L${r1(100 - W + 6)} ${r1(bot + 2)}Q${r1(100 - W - 2)} ${r1(bot + 1)} ${r1(100 - W - 2)} ${r1(bot - 7)}L${r1(100 - W - 1)} ${top + 10}Q${r1(100 - W - 1)} ${top + 2} ${r1(100 - W + 6)} ${top + 2}Z`
    : `M100 ${r1(top)}C${r1(100 + W * 0.55)} ${r1(top)} ${r1(100 + W)} ${r1(cy - 36)} ${r1(100 + W)} ${r1(wide)}C${r1(100 + W)} ${r1(low)} ${r1(100 + W * jaw)} ${r1(bot)} 100 ${r1(bot)}C${r1(100 - W * jaw)} ${r1(bot)} ${r1(100 - W)} ${r1(low)} ${r1(100 - W)} ${r1(wide)}C${r1(100 - W)} ${r1(cy - 36)} ${r1(100 - W * 0.55)} ${r1(top)} 100 ${r1(top)}Z`;

  const earY = top - (L.ears < 1 ? 41 * Math.pow(L.ears, 1.5) : 41 + (L.ears - 1) * 40), ears: string[] = [], inner: string[] = [], flaps: string[] = [], fold = own && !boxy ? (Math.max(0, L.earFold - 0.12) / 0.88) ** 0.7 : 0, torn = has('tornear') && !boxy;
  for (const s of [-1, 1]) {
    const e = L.ears, ix = 100 + s * W * (0.17 + (1 - Math.min(1, e)) * 0.7), iy = top + 8, ox = 100 + s * W * 0.98, oy = cy - 16;
    const tx = 100 + s * (W * 0.84 + 9 * (e - 0.9) + (e < 0.85 ? 5 : 0)), ty = earY;
    if (fold) { // the tip hangs down in front
      const k = 1 - 0.62 * fold, px = ix + (tx - ix) * k, py = iy + (ty - iy) * k - 2, qx = ox + (tx - ox) * k + s * 2, qy = oy + (ty - oy) * k, mx = (px + qx) / 2, my = (py + qy) / 2, down = my + (iy - ty) * 0.6 * fold + 4, over = `Q${r1(mx)} ${r1(Math.min(py, qy) - 4)}`;
      ears.push(s > 0 ? `M${r1(ix)} ${r1(iy)}L${r1(px)} ${r1(py)}${over} ${r1(qx)} ${r1(qy)}L${r1(ox)} ${r1(oy)}Z` : `M${r1(ox)} ${r1(oy)}L${r1(qx)} ${r1(qy)}${over} ${r1(px)} ${r1(py)}L${r1(ix)} ${r1(iy)}Z`);
      flaps.push(s > 0 ? `M${r1(px)} ${r1(py)}${over} ${r1(qx)} ${r1(qy)}Q${r1(qx)} ${r1(down - 4)} ${r1(mx + 6)} ${r1(down)}Q${r1(px + 3)} ${r1(down - 5)} ${r1(px)} ${r1(py)}Z` : `M${r1(qx)} ${r1(qy)}${over} ${r1(px)} ${r1(py)}Q${r1(px - 3)} ${r1(down - 5)} ${torn ? `${r1(mx - 1)} ${r1(down)}L${r1(mx - 7)} ${r1(down - 11)}L${r1(mx - 13)} ${r1(down - 2)}` : `${r1(mx - 6)} ${r1(down)}`}Q${r1(qx)} ${r1(down - 4)} ${r1(qx)} ${r1(qy)}Z`);
    } else if (s < 0 && torn) { // there was a hedge
      const at = (u: number, inward: number): string => `L${r1(ox - 1 + (tx - 3.5 - ox) * u + inward)} ${r1(oy + (ty + 5 - oy) * u)}`;
      ears.push(`M${r1(ox)} ${r1(oy)}${at(0.36, 0)}${at(0.5, 19)}${at(0.68, -1)}L${r1(tx - 3.5)} ${r1(ty + 5)}Q${r1(tx)} ${r1(ty - 1)} ${r1(tx + 5)} ${r1(ty + 3)}Q${r1((ix + tx) / 2 - 1)} ${r1((iy + ty) / 2 - 3)} ${r1(ix)} ${r1(iy)}Z`);
    } else ears.push(boxy
      ? (s > 0 ? `M${r1(ix)} ${iy}L${r1(tx - 4)} ${r1(ty)}L${r1(ox + 2)} ${r1(oy)}Z` : `M${r1(ox - 2)} ${r1(oy)}L${r1(tx + 4)} ${r1(ty)}L${r1(ix)} ${iy}Z`)
      : s > 0 ? `M${r1(ix)} ${r1(iy)}Q${r1((ix + tx) / 2 + 1)} ${r1((iy + ty) / 2 - 3)} ${r1(tx - 5)} ${r1(ty + 3)}Q${r1(tx)} ${r1(ty - 1)} ${r1(tx + 3.5)} ${r1(ty + 5)}Q${r1(ox + 5)} ${r1((oy + ty) / 2)} ${r1(ox)} ${r1(oy)}Z`
        : `M${r1(ox)} ${r1(oy)}Q${r1(ox - 5)} ${r1((oy + ty) / 2)} ${r1(tx - 3.5)} ${r1(ty + 5)}Q${r1(tx)} ${r1(ty - 1)} ${r1(tx + 5)} ${r1(ty + 3)}Q${r1((ix + tx) / 2 - 1)} ${r1((iy + ty) / 2 - 3)} ${r1(ix)} ${r1(iy)}Z`);
    const g = (x: number, y: number): [number, number] => { const gx = (ix + tx + ox) / 3, gy = (iy + ty + oy) / 3; return [gx + (x - gx) * 0.6 + s * 1.5, gy + (y - gy) * 0.6 + 1]; };
    const a = g(ix, iy), b = g(tx, ty), c = g(ox, oy);
    inner.push(`M${r1(a[0])} ${r1(a[1])}Q${r1((a[0] + b[0]) / 2)} ${r1((a[1] + b[1]) / 2 - 2)} ${r1(b[0])} ${r1(b[1])}Q${r1(c[0] + s * 3)} ${r1((b[1] + c[1]) / 2)} ${r1(c[0])} ${r1(c[1])}Z`);
  }
  const tufts: string[] = [];
  if (L.fluff >= 0.2) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const y = cy + 2 + i * 13, x = 100 + s * (W - 7 - i * i * 3.2), f = (11 + L.fluff * 15) * (L.chonk > 1.3 ? 0.7 : 1) - i * 2;
    const a = `${r1(x)} ${y - 7}`, b = `${r1(x - s * 6)} ${y + 12}`; // clockwise on both sides, so that everything merges
    tufts.push(`M${s > 0 ? a : b}L${r1(x + s * f)} ${r1(y + 8 + i * 3)}L${s > 0 ? b : a}Z`);
  }
  if (L.fluff > 0.2 && !boxy) tufts.push(`M91 ${top + 5}L95 ${r1(top - 6 - L.fluff * 5)}L100 ${top}L106 ${r1(top - 8 - L.fluff * 5)}L110 ${top + 6}Z`);
  if (has('cowlick')) tufts.push(`M88 ${top + 7}Q82 ${r1(top - 10)} 74 ${r1(top - 15)}Q90 ${r1(top - 17)} 97 ${r1(top - 7)}Q99 ${r1(top - 23)} 117 ${r1(top - 27)}Q109 ${r1(top - 16)} 112 ${r1(top - 6)}Q118 ${r1(top - 10)} 126 ${r1(top - 9)}Q115 ${r1(top - 3)} 113 ${top + 7}Z`);
  const lynx = !boxy && fold < 0.3 && (L.quirks?.includes('lynx') || (L.fluff > 0.9 && L.ears > 1.1)) ? [-1, 1].map((s) => { const x = 100 + s * (W * 0.84 + 3); return `M${r1(x - 9)} ${r1(earY + 17)}L${r1(x + s * 5)} ${r1(earY - 17)}L${r1(x + 9)} ${r1(earY + 17)}L${r1(x)} ${r1(earY + 11)}Z`; }).join('') : '';
  let mane = '';
  if (L.fluff >= 0.65) {
    const n = 26, rx = W + 7 + L.fluff * 17, ry = 52 + L.fluff * 13;
    for (let i = 0; i < n * 2; i++) {
      const a = (i / (n * 2)) * Math.PI * 2 + 0.06, f = i % 2 ? 0.86 : 1;
      mane += `${i ? 'L' : 'M'}${r1(100 + Math.cos(a) * rx * f)} ${r1(cy + 15 + Math.sin(a) * ry * f + (i % 2 ? 0 : 3))}`;
    }
    mane += 'Z';
  }
  const bw = W * (0.74 + (L.chonk - 1) * 0.3) * (own ? 1 + (1.1 - L.head) * 0.9 : 1), sh = bot + 13;
  const body = `M${r1(100 + bw * 0.7)} ${r1(cy + 24)}C${r1(100 + bw * 0.72)} ${r1(sh)} ${r1(100 + bw * 1.3)} ${r1(sh)} ${r1(100 + bw * 1.4)} 212H${r1(100 - bw * 1.4)}C${r1(100 - bw * 1.3)} ${r1(sh)} ${r1(100 - bw * 0.72)} ${r1(sh)} ${r1(100 - bw * 0.7)} ${r1(cy + 24)}Z`;
  const outline = [...ears, ...tufts, head, ...(mane ? [mane] : []), lynx, ...flaps];
  const outD = outline.join(''), allD = (o.bust ? body : '') + outD;
  let vb = '0 0 200 200';
  if (o.close) {
    const side = Math.min(172, Math.max(132, 2 * k * (mane ? W + 4 + L.fluff * 14 : W + 9 + (L.fluff >= 0.2 ? L.fluff * 9 : 0)))), foot = 118 + k * (bot + (L.accessory && !/toast|goggles|propeller|headband|ring/.test(L.accessory) ? 33 : 24) - 118);
    vb = `${r1(100 - side / 2)} ${r1(foot - side)} ${r1(side)} ${r1(side)}`;
  }
  const wrap = (s: string): string => `<svg class="cat-head" viewBox="${vb}" overflow="visible">${s}</svg>`;
  const turn = `transform="translate(100 118) rotate(${(o.small ? 0.5 : 1) * (P.tilt ?? 0)}) scale(${k.toFixed(3)}) translate(-100 -118)"`;
  const edge = o.cut === true ? '#fff6e4' : o.cut, cut = edge ? `<path d="${allD}" fill="${edge}" stroke="${edge}" stroke-width="${r1(w * 2 + 12)}" stroke-linejoin="round"/>` : '';

  if (o.dark) return wrap(`<g ${turn}>${cut}<path d="${allD}" fill="${INK}" stroke="${INK}" stroke-width="${w * 2}" stroke-linejoin="round"/><path d="${allD}" fill="#46386b"/><path d="${ears.join('')}${head}" fill="#54457d"/></g>`);

  // ---- coat
  const X = (s: number, v: number): number => 100 + s * v;
  let coat = '', earFill = C.base, innerFill = darkCoat ? mix(C.base, '#c77f9d', 0.55) : '#ff9fb0', maneFill = mix(C.base, belly, 0.55), bodyFill = C.base, flank = '', plainEars = C.pattern === 'points';
  /** The cast has been drawn from memory. Everybody else sat for it, so that their patches are on the side where they are. */
  const sat = (s: string): string => (own ? `<g transform="matrix(-1 0 0 1 200 0)">${s}</g>` : s);
  const muzzle = (c: Hex): string => {
    const m = 0.8 + 0.35 * (L.snout - 0.58), y = cy + 27 + (L.snout - 1) * 8;
    return `<g fill="${c}"><ellipse cx="${r1(100 - 11.5 * m)}" cy="${r1(y)}" rx="${r1(17 * m)}" ry="${r1(13.5 * m)}"/><ellipse cx="${r1(100 + 11.5 * m)}" cy="${r1(y)}" rx="${r1(17 * m)}" ry="${r1(13.5 * m)}"/><ellipse cx="100" cy="${r1(y + 13)}" rx="${r1(16 * m)}" ry="12"/></g>`;
  };
  const mStripes = (c: Hex, thin = 1): string => {
    let d = stripe(100, top - 3, 100, cy - 13, 10 * thin);
    for (const s of [-1, 1]) {
      d += stripe(X(s, 15), top - 2, X(s, 10), cy - 17, 9.5 * thin, s * 2) + stripe(X(s, 31), top + 2, X(s, 23), cy - 20, 9 * thin, s * 3);
      d += stripe(X(s, W + 3), cy + 5, X(s, W - 21), cy + 8, 8 * thin, s * 2) + stripe(X(s, W + 1), cy + 20, X(s, W - 19), cy + 18, 7.5 * thin, s * 2);
    }
    return `<path d="${d}" fill="${c}"/>`;
  };
  switch (C.pattern) {
    case 'tabby': coat = mStripes(C.second) + muzzle(belly); break;
    case 'ticked': {
      let hairs = ''; for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 14 + (i % 9) * 5, x = 100 + Math.cos(a) * r * 1.15, y = cy - 6 + Math.sin(a) * r * 0.9; hairs += `M${r1(x)} ${r1(y)}l${r1((x - 100) * 0.07)} 6`; }
      coat = `<path d="${hairs}" stroke="${mix(C.base, '#fff3d0', 0.5)}" stroke-width="2.600" stroke-linecap="round"/>${mStripes(mix(C.base, C.second, 0.62), 0.7)}<path d="M100 ${cy - 16}Q109 ${cy + 4} 118 ${cy + 16}H82Q91 ${cy + 4} 100 ${cy - 16}Z" fill="${belly}"/>${muzzle(belly)}`; break;
    }
    case 'mitted': // a burglar's mask that has slipped over the whole face
      earFill = C.second; plainEars = true; maneFill = belly; innerFill = '#e8798a'; bodyFill = belly;
      coat = `<radialGradient id="${id}w"><stop offset=".6" stop-color="${C.second}"/><stop offset="1" stop-color="${mix(C.second, C.third!, 0.75)}"/></radialGradient><path d="M0 -10H200V220H0Z" fill="${C.third}"/><ellipse cx="100" cy="${cy + 12}" rx="${r1(W * 1.12)}" ry="57" fill="url(#${id}w)"/><path d="M84 ${top - 6}Q92 ${top + 16} 88 ${top + 22}M100 ${top - 8}V${top + 20}M116 ${top - 6}Q108 ${top + 16} 112 ${top + 22}" fill="none" stroke="${mix(C.third!, C.base, 0.6)}" stroke-width="5" stroke-linecap="round"/>`; break;
    case 'princess': // the mask ends where the crown begins, and a drop of milk has stayed on it
      earFill = C.second; plainEars = true; maneFill = belly; innerFill = '#f0909c'; bodyFill = belly;
      coat = `<path d="M0 -10H200V220H0Z" fill="${mix(C.base, C.third!, 0.45)}"/><path d="M100 ${cy - 34}C122 ${cy - 40} ${r1(X(1, W * 0.98))} ${cy - 18} ${r1(X(1, W * 0.86))} ${cy + 12}C${r1(X(1, W * 0.74))} ${cy + 36} 122 ${bot + 6} 100 ${bot + 6}C78 ${bot + 6} ${r1(X(-1, W * 0.74))} ${cy + 36} ${r1(X(-1, W * 0.86))} ${cy + 12}C${r1(X(-1, W * 0.98))} ${cy - 18} 78 ${cy - 40} 100 ${cy - 34}Z" fill="${mix(C.second, C.third!, 0.25)}"/><path d="${stripe(100, top - 3, 100, cy - 22, 9)}${stripe(87, top - 2, 89, cy - 24, 8, 2)}${stripe(113, top - 2, 111, cy - 24, 8, -2)}" fill="${C.second}"/><path d="M104 ${cy + 12}Q113 ${cy + 16} 111 ${bot}Q104 ${bot + 4} 102 ${bot - 3}Q106 ${cy + 28} 104 ${cy + 12}Z" fill="${belly}"/>`; break;
    case 'solid': coat = belly !== C.base && luma(belly) > 0.3 ? muzzle(belly) : ''; break;
    case 'tuxedo': coat = `<path d="M100 ${cy - 22}C103 ${cy - 6} 107 ${cy + 4} 120 ${cy + 10}C143 ${cy + 20} 138 ${bot + 4} 100 ${bot + 4}C62 ${bot + 4} 57 ${cy + 20} 80 ${cy + 10}C93 ${cy + 4} 97 ${cy - 6} 100 ${cy - 22}Z" fill="${C.second}"/>`; break;
    case 'bicolor':
      if (C.third) { coat = sat(`<path d="M100 -10H230V210H100Q106 ${bot} 98 ${cy + 30}T102 ${cy}T98 ${cy - 30}Z" fill="${C.second}"/>`) + muzzle(own ? (luma(C.second) > luma(C.base) ? C.second : C.base) : belly); maneFill = C.base; flank = sat(`<path d="M100 100H220V210H100Z" fill="${C.second}"/>`); break; }
      if (own) bodyFill = C.second;
      coat = `<path d="M100 ${cy - 30}C104 ${cy - 8} 116 ${cy + 2} ${r1(X(1, W * 0.62))} ${cy + 8}Q${r1(X(1, W + 8))} ${cy + 12} ${r1(X(1, W + 12))} ${cy + 30}V${bot + 20}H${r1(X(-1, W + 12))}V${cy + 30}Q${r1(X(-1, W + 8))} ${cy + 12} ${r1(X(-1, W * 0.62))} ${cy + 8}C84 ${cy + 2} 96 ${cy - 8} 100 ${cy - 30}Z" fill="${C.second}"/>`;
      break;
    case 'calico':
      coat = sat(`<path d="M10 -20H92C103 ${cy - 44} 90 ${cy - 26} 91 ${cy - 8}C92 ${cy + 10} 74 ${cy + 21} 58 ${cy + 15}C48 ${cy + 11} 40 ${cy + 20} 20 ${cy + 16}Z" fill="${C.second}"/>
        <path d="M116 -20H200V${cy - 2}C176 ${cy + 4} 168 ${cy - 12} 150 ${cy - 15}C132 ${cy - 18} 116 ${cy - 30} 118 ${cy - 48}Z" fill="${C.third}"/>`) + muzzle(belly) + (own ? `<ellipse cx="77" cy="${cy + 34}" rx="3.6" ry="3" fill="${C.third}"/>` : '');
      break;
    case 'tortie':
      if (own) { // half the face, but neither ear
        const dark = C.third ?? C.base; earFill = mix(dark, C.base, 0.35); maneFill = bodyFill = dark; plainEars = true; flank = `<path d="M150 150C128 160 126 184 140 214H210V150Z" fill="${C.second}"/>`;
        coat = `<path d="M0 -20H220V220H0Z" fill="${dark}"/><g fill="${mix(dark, C.base, 0.5)}"><path d="M118 ${top - 6}L132 ${top + 14}L138 ${top + 4}L147 ${top + 26}L152 ${top + 12}L170 ${top + 20}V${top - 10}Z"/><path d="M112 ${cy + 38}L122 ${cy + 26}L132 ${cy + 36}L146 ${cy + 26}L170 ${cy + 40}V${bot + 9}H112Z"/></g>
        <path d="M-10 -20H97C104 ${cy - 40} 91 ${cy - 28} 95 ${cy - 14}C99 ${cy - 2} 90 ${cy + 4} 96 ${cy + 16}C102 ${cy + 34} 90 ${cy + 40} 98 220H-10Z" fill="${C.second}"/><path d="M210 ${cy - 8}C160 ${cy - 6} 146 ${cy + 8} 154 ${cy + 18}C158 ${cy + 26} 180 ${cy + 24} 210 ${cy + 26}Z" fill="${C.second}"/>${muzzle(belly)}`; break;
      }
      coat = `<path d="M104 -20H200V${cy - 14}C180 ${cy - 6} 170 ${cy - 20} 152 ${cy - 16}C130 ${cy - 12} 112 ${cy - 22} 106 ${cy - 34}Z" fill="${C.second}"/><path d="M20 ${cy - 6}C46 ${cy - 12} 62 ${cy + 8} 74 ${cy + 20}C80 ${cy + 40} 60 ${bot + 10} 30 ${bot + 10}Z" fill="${C.second}"/>
        <path d="M78 -10C92 ${top - 6} 96 ${cy - 34} 88 ${cy - 24}C76 ${cy - 12} 60 ${cy - 22} 62 ${cy - 34}C64 ${cy - 46} 62 ${top - 10} 78 -10Z" fill="${C.third}"/><path d="M200 ${cy + 6}C172 ${cy + 2} 150 ${cy + 14} 146 ${cy + 26}C142 ${cy + 42} 160 ${bot + 8} 200 ${bot}Z" fill="${C.third}"/>
        <path d="M40 -10L58 ${top - 14}L46 ${top + 6}L30 ${top}Z" fill="${C.third}"/>${muzzle(belly)}`;
      break;
    case 'points':
      earFill = C.second; innerFill = mix(C.second, '#ff9fb0', 0.35); maneFill = C.base;
      if (own) { coat = `<radialGradient id="${id}w"><stop offset=".58" stop-color="${C.second}"/><stop offset="1" stop-color="${C.second}" stop-opacity="0"/></radialGradient><ellipse cx="100" cy="${cy + 7}" rx="${r1(W * 0.96)}" ry="50" fill="url(#${id}w)"/>`; break; }
      coat = `<path d="M100 ${cy - 36}C110 ${cy - 26} 124 ${cy - 24} ${r1(X(1, W * 0.7))} ${cy - 10}C${r1(X(1, W * 0.86))} ${cy + 12} ${r1(X(1, W * 0.56))} ${bot + 6} 100 ${bot + 6}C${r1(X(-1, W * 0.56))} ${bot + 6} ${r1(X(-1, W * 0.86))} ${cy + 12} ${r1(X(-1, W * 0.7))} ${cy - 10}C76 ${cy - 24} 90 ${cy - 26} 100 ${cy - 36}Z" fill="${mix(C.base, C.second, 0.42)}"/>
        <path d="M100 ${cy - 18}C108 ${cy - 6} 130 ${cy + 4} ${r1(X(1, W * 0.5))} ${cy + 20}C132 ${bot + 4} 118 ${bot + 6} 100 ${bot + 6}C82 ${bot + 6} 68 ${bot + 4} ${r1(X(-1, W * 0.5))} ${cy + 20}C70 ${cy + 4} 92 ${cy - 6} 100 ${cy - 18}Z" fill="${C.second}"/>`;
      break;
    case 'spotted': case 'rosettes': {
      const spots: [number, number, number, number][] = [[-38, -22, 5, 6], [38, -23, 5, 6], [-47, -4, 5, 5], [48, -5, 5, 5], [-46, 26, 5.5, 5], [45, 27, 5.5, 5], [-34, 38, 4.5, 4], [33, 39, 4.5, 4]];
      coat = mStripes(C.second, 0.72) + spots.map(([x, y, a, b]) => `<ellipse cx="${100 + x * W / 57}" cy="${cy + y}" rx="${a}" ry="${b}" fill="${C.third ?? C.second}" stroke="${C.second}" stroke-width="4.5"/>`).join('') + muzzle(belly);
      if (own && C.pattern === 'rosettes') coat += `<path d="M${r1(X(-1, W * 0.6))} ${cy - 21}L${r1(X(-1, W * 0.34))} ${cy - 23}M${r1(X(1, W * 0.6))} ${cy - 21}L${r1(X(1, W * 0.34))} ${cy - 23}" stroke="${belly}" stroke-width="6" stroke-linecap="round"/>`;
      break;
    }
    case 'hairless':
      innerFill = mix(C.second, '#ff7f8f', 0.5);
      coat = `<ellipse cx="100" cy="${cy + 26}" rx="30" ry="18" fill="${belly}"/><g fill="none" stroke="${C.second}" stroke-width="5" stroke-linecap="round"><path d="M80 ${top + 6}Q100 ${top + 15} 120 ${top + 6}M74 ${top + 16}Q100 ${top + 27} 126 ${top + 16}M84 ${top + 28}Q100 ${top + 35} 116 ${top + 28}M${r1(X(-1, W - 4))} ${cy + 16}Q${r1(X(-1, W - 14))} ${cy + 24} ${r1(X(-1, W - 14))} ${cy + 34}M${r1(X(1, W - 4))} ${cy + 16}Q${r1(X(1, W - 14))} ${cy + 24} ${r1(X(1, W - 14))} ${cy + 34}"/></g>`;
      break;
    case 'cosmic':
      innerFill = C.second; maneFill = mix(C.belly ?? C.base, C.second, 0.35);
      if (own) {
        const pink = mix(C.base, C.second, 0.72), blue = mix(C.base, C.third ?? C.second, 0.72); earFill = mix(C.base, C.second, 0.5); plainEars = true;
        const cloud = (d: string, c: Hex): string => `<path d="${d}" fill="${c}" stroke="${mix(C.base, c, 0.5)}" stroke-width="13" stroke-linejoin="round" paint-order="stroke"/>`;
        coat = cloud(`M106 0C132 ${top + 4} 128 ${cy - 30} 112 ${cy - 24}C98 ${cy - 18} 104 ${cy - 6} 100 ${cy + 4}C94 ${cy - 8} 88 ${cy - 14} 90 ${cy - 28}C92 ${top + 8} 88 ${top} 106 0Z`, blue) + cloud(`M0 ${cy + 2}C48 ${cy + 6} 60 ${cy + 22} 78 ${cy + 26}C92 ${cy + 30} 84 ${bot - 4} 74 ${bot + 20}H0Z`, pink) + cloud(`M200 ${cy - 4}C160 ${cy + 6} 152 ${cy + 22} 134 ${cy + 26}C118 ${cy + 32} 122 ${bot} 128 ${bot + 20}H200Z`, pink);
        flank = `<path d="M0 140H70C84 164 72 184 80 214H0Z" fill="${blue}"/><path d="M200 140H132C118 164 132 184 122 214H200Z" fill="${pink}"/>`;
      } else coat = `<path d="M20 -10H96C90 ${cy - 40} 70 ${cy - 34} 62 ${cy - 16}C52 ${cy + 4} 40 ${cy - 8} 24 ${cy - 6}Z" fill="${belly}"/><path d="M200 ${cy - 10}C176 ${cy - 22} 166 ${cy + 4} 152 ${cy + 16}C140 ${cy + 26} 134 ${bot} 150 ${bot + 20}H200Z" fill="${mix(C.base, C.second, 0.62)}"/><path d="M200 ${cy + 14}C178 ${cy + 8} 170 ${cy + 26} 160 ${cy + 34}L170 ${bot + 20}H200Z" fill="${mix(C.base, C.third ?? C.second, 0.7)}"/>`;
      coat += `${spark(62, cy - 28, 7, '#fff6a9')}${spark(134, cy - 34, 9, '#ffffff')}${spark(104, cy - 30, 5, '#a9f7ff')}<g fill="#fff"><circle cx="78" cy="${cy - 38}" r="2"/><circle cx="148" cy="${cy - 18}" r="2.2"/><circle cx="50" cy="${cy + 8}" r="2.2"/><circle cx="120" cy="${top + 8}" r="1.8"/><circle cx="58" cy="${cy + 30}" r="2.4"/><circle cx="142" cy="${cy + 36}" r="2"/></g>`;
      break;
    case 'gold':
      innerFill = C.third ?? C.second;
      coat = `<g fill="${mix(C.base, C.third ?? '#d62839', 0.5)}"><circle cx="${r1(X(-1, W * 0.66))}" cy="${cy + 22}" r="8.500"/><circle cx="${r1(X(1, W * 0.66))}" cy="${cy + 22}" r="8.500"/></g><path d="${stripe(60, top + 14, 88, top + 6, 9, -3)}" fill="#fff8d0"/><circle cx="52" cy="${top + 24}" r="4" fill="#fff8d0"/>${muzzle(belly)}`;
      break;
    case 'cardboard':
      innerFill = C.second;
      coat = `<g stroke="${C.second}" stroke-width="4" fill="none"><path d="M${r1(X(-1, W + 4))} ${top + 14}H${r1(X(1, W + 6))}" stroke-dasharray="7 6"/><path d="M${r1(X(-1, W - 6))} ${bot - 7}H${r1(X(1, W - 6))}" stroke-width="3"/></g>`;
      break;
  }

  // ---- eyes
  const er = 14.6 * Math.sqrt(L.head) * (o.small ? 1.12 : 1), ex = W * (0.44 + (L.snout < 0.8 ? 0.03 : 0)), ey = cy + 1;
  const slender = Math.max(0, Math.min(1, (1.08 - L.chonk) / 0.24));
  const eye = (s: 1 | -1): string => {
    const x = 100 + s * ex, iris = s === 1 ? L.eyes.left : L.eyes.right ?? L.eyes.left; // the cat's left is on our right
    if (L.accessory === 'eyepatch' && s === -1) return '';
    const hidden = `${id}e${s === 1 ? 'r' : 'l'}`;
    const fur = C.pattern === 'calico' ? ((s === 1) === own ? C.second : C.base) : C.pattern === 'points' ? (own ? C.second : mix(C.base, C.second, 0.42)) : C.pattern === 'mitted' ? C.second : C.pattern === 'princess' ? mix(C.second, C.third!, 0.25) : own && C.pattern === 'tortie' ? (s === 1 ? C.third ?? C.base : C.second) : C.pattern === 'bicolor' && C.third && (s === 1) !== own ? C.second : C.base;
    const mark = luma(fur) < 0.3 ? mix(fur, '#d9cff5', 0.62) : INK, trim = mark === INK ? INK : mix(fur, iris, 0.6); // on black fur, make-up has to be light
    const lash = has('lashes') ? `<path d="${[-0.12, -0.5, -0.88].map((a) => { const c = s * Math.cos(a), n = Math.sin(a); return `M${r1(c * (er + 2))} ${r1(n * (er + 3))}L${r1(c * (er + 11) + s)} ${r1(n * (er + 11) - 2)}`; }).join('')}" fill="none" stroke="${trim}" stroke-width="${r1(4 * line)}" stroke-linecap="round"/>` : '';
    const wing = (rx: number, ry: number): string => (has('liner') ? `<path d="M${r1(s * rx * 0.2)} ${r1(-ry * 1.1)}Q${r1(s * rx)} ${r1(-ry * 1.05)} ${r1(s * (rx + 15))} ${r1(-ry * 0.98)}Q${r1(s * (rx + 6))} ${r1(-ry * 0.3)} ${r1(s * rx * 0.96)} ${r1(ry * 0.3)}Z" fill="${trim}"/>` : '');
    if (has('googly')) { const r = er * 1.24, a = (mood === 'dizzy' ? 4 : mood === 'happy' ? 5.1 : mood === 'sad' ? 1.6 : 0.5) + (s === 1 ? 0 : 2), d = r * 0.42; return `<g transform="translate(${r1(x)} ${ey}) scale(1.2)">${lash}${wing(er, er)}</g><circle cx="${r1(x)}" cy="${ey}" r="${r1(r)}" fill="#fff" stroke="${INK}" stroke-width="${r1(5 * line)}"/><circle cx="${r1(x + Math.cos(a) * d)}" cy="${r1(ey + Math.sin(a) * d)}" r="${r1(r * 0.52)}" fill="#1c1230"/><circle cx="${r1(x - r * 0.4)}" cy="${r1(ey - r * 0.45)}" r="${r1(r * 0.16)}" fill="#fff"/>`; }
    if (mood === 'dizzy') return `<path d="M${r1(x - 9)} ${ey - 9}L${r1(x + 9)} ${ey + 9}M${r1(x + 9)} ${ey - 9}L${r1(x - 9)} ${ey + 9}" stroke="${mark}" stroke-width="6.500" stroke-linecap="round"/>`;
    if (mood === 'happy' || (P.arcs && mood === 'neutral')) return `<path d="M${r1(x - er)} ${r1(ey + 5)}Q${r1(x)} ${r1(ey - er * 1.25)} ${r1(x + er)} ${r1(ey + 5)}" fill="none" stroke="${mark}" stroke-width="${r1(6.5 * line)}" stroke-linecap="round"/>${lash && `<g transform="translate(${r1(x)} ${r1(ey + 6)}) scale(1 .7)">${lash.replace(/stroke="[^"]*"/, `stroke="${mark}"`)}</g>`}`;
    if (boxy) return `<g><ellipse cx="${r1(x)}" cy="${ey}" rx="8.500" ry="${mood === 'sad' ? 8 : 11}" fill="${iris}"/><circle cx="${r1(x - 3)}" cy="${ey - 4}" r="2.800" fill="#fff"/>${mood === 'sad' ? `<path d="M${r1(x - 11)} ${ey - (s === 1 ? 17 : 11)}L${r1(x + 11)} ${ey - (s === 1 ? 11 : 17)}" stroke="${iris}" stroke-width="4.500" stroke-linecap="round"/>` : ''}</g>`;
    const rx = er * (1 + slender * 0.1), ry = er * (1.06 - slender * 0.14);
    const pr = Math.max(0, Math.min(1, mood === 'sad' ? 0.95 : P.pupil)), px = 2.6 + pr * rx * 0.52, py = ry * (0.92 - pr * 0.16);
    const sleepy = Math.max(L.eyes.sleepy ?? 0, mood === 'neutral' ? P.squint ?? 0 : 0), angry = mood === 'sad' ? 0 : mood === 'angry' ? 0.8 : (L.eyes.angry ?? 0) + (P.brow === 'cross' ? 0.35 : 0);
    let lid = '';
    if (sleepy > 0 || angry > 0 || mood === 'sad') {
      const base = -ry + ry * 2 * sleepy * 0.95 - 2;
      const inY = mood === 'sad' ? -ry * 1.05 : base + angry * ry * 0.95, outY = mood === 'sad' ? -ry * 0.15 : base - angry * ry * 0.35;
      const lx = s === 1 ? [inY, outY] : [outY, inY];
      lid = `<path d="M${r1(-rx * 1.5)} ${r1(-ry * 2)}H${r1(rx * 1.5)}V${r1(lx[1])}L${r1(-rx * 1.5)} ${r1(lx[0])}Z" fill="${fur}"/><path d="M${r1(-rx * 1.5)} ${r1(lx[0])}L${r1(rx * 1.5)} ${r1(lx[1])}" stroke="${INK}" stroke-width="${r1(5 * line)}"/>`;
    }
    const gx = (s === 1 ? -1 : 1) * (P.cross ?? 0) * (s === 1 ? 1 : 0.2), flick = slender > 0.4 && !o.small && !has('liner');
    return `<g transform="translate(${r1(x)} ${ey}) rotate(${r1(-s * slender * 13)})">${flick ? `<path d="M${s * rx * 0.7} ${-ry * 0.5}L${r1(s * (rx + 8))} ${r1(-ry * 0.72)}L${r1(s * rx * 0.98)} ${r1(ry * 0.12)}Z" fill="${INK}"/>` : ''}${lash}${wing(rx, ry)}
      <ellipse rx="${r1(rx + 3.4 * line)}" ry="${r1(ry + 3.4 * line)}" fill="${INK}"/><clipPath id="${hidden}"><ellipse rx="${r1(rx)}" ry="${r1(ry)}"/></clipPath><g clip-path="url(#${hidden})">
      <ellipse rx="${r1(rx)}" ry="${r1(ry)}" fill="${mix(iris, INK, 0.22)}"/><ellipse cy="${r1(ry * 0.32)}" rx="${r1(rx * 0.96)}" ry="${r1(ry * 0.9)}" fill="${iris}"/><ellipse cy="${r1(ry * 0.72)}" rx="${r1(rx * 0.7)}" ry="${r1(ry * 0.36)}" fill="${mix(iris, '#ffffff', 0.45)}"/>
      <ellipse cx="${r1(gx)}" cy="${mood === 'sad' ? 3 : 0}" rx="${r1(px)}" ry="${r1(py)}" fill="#1c1230"/>${lid}</g>
      <circle cx="${r1(-er * 0.34)}" cy="${r1(-er * (sleepy > 0.25 ? 0.02 : 0.36))}" r="${r1(er * 0.28)}" fill="#fff"/><circle cx="${r1(er * 0.34)}" cy="${r1(er * 0.44)}" r="${r1(er * 0.13)}" fill="#fff"/></g>`;
  };
  const brow = (): string => {
    if (boxy || mood === 'happy' || mood === 'dizzy') return '';
    const c = darkCoat ? '#6d5c9e' : mix(C.pattern === 'tuxedo' ? '#ffffff' : C.base, INK, 0.62), y = ey - er - 9;
    const at = (s: number, dIn: number, dOut: number): string => `M${r1(100 + s * (ex - 11))} ${r1(y + dIn)}Q${r1(100 + s * ex)} ${r1(y + (dIn + dOut) / 2 - 5)} ${r1(100 + s * (ex + 11))} ${r1(y + dOut)}`;
    if (mood === 'sad' || P.brow === 'worry') return `<path d="${at(-1, -6, 4)}${at(1, -6, 4)}" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
    if (P.brow === 'raise') return `<path d="${at(1, -5, -6)}" fill="none" stroke="${darkCoat ? '#8f92b8' : c}" stroke-width="5" stroke-linecap="round"/>`;
    if (P.brow === 'cross' || mood === 'angry') return `<path d="${at(-1, 6, -3)}${at(1, 6, -3)}" fill="none" stroke="${c}" stroke-width="5.500" stroke-linecap="round"/>`;
    return '';
  };

  // ---- nose, mouth, whiskers
  const ny = cy + 18 + (L.snout - 1) * 9, mk = features;
  const lip = `M100 ${ny + 5}V${ny + 11}`, omega = (a: number, d: number): string => `${lip}M${100 - a} ${ny + 9}Q${100 - a * 0.7} ${ny + 11 + d} 100 ${ny + 11}Q${100 + a * 0.7} ${ny + 11 + d} ${100 + a} ${ny + 9}`;
  const st = `fill="none" stroke="${mk}" stroke-width="${r1(4.4 * line)}" stroke-linecap="round" stroke-linejoin="round"`;
  const kind: Mouth = mood === 'happy' ? 'open' : mood === 'sad' ? 'frown' : mood === 'dizzy' ? 'shiver' : P.mouth;
  const maw = (rx: number, h: number, extra: string): string => `<path d="M${100 - rx} ${ny + 9}Q100 ${ny + 14} ${100 + rx} ${ny + 9}Q${100 + rx} ${ny + 9 + h} 100 ${ny + 10 + h}Q${100 - rx} ${ny + 9 + h} ${100 - rx} ${ny + 9}Z" fill="#a8193f" stroke="${mk}" stroke-width="${r1(4.4 * line)}" stroke-linejoin="round"/>${extra}`;
  const mouths: Record<Mouth, string> = {
    none: '', cat: `<path d="${omega(13, 9)}" ${st}/>`, tiny: `<path d="${omega(8, 7)}" ${st}/>`,
    blep: `<path d="M94 ${ny + 12}V${ny + 20}Q100 ${ny + 28} 106 ${ny + 20}V${ny + 12}Z" fill="#ff7f9c" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="${omega(14, 9)}" ${st}/>`,
    smirk: `<path d="${lip}M88 ${ny + 12}Q94 ${ny + 18} 100 ${ny + 11}Q108 ${ny + 20} 119 ${ny + 5}" ${st}/>`,
    shout: maw(15, 21, `<path d="M91 ${ny + 26}Q100 ${ny + 18} 109 ${ny + 26}Q100 ${ny + 32} 91 ${ny + 26}Z" fill="#ff7f9c"/><path d="M89 ${ny + 12}L93 ${ny + 19}L96 ${ny + 13}ZM104 ${ny + 13}L107 ${ny + 19}L111 ${ny + 12}Z" fill="#fff"/>`),
    open: maw(13, 14, `<path d="M92 ${ny + 20}Q100 ${ny + 14} 108 ${ny + 20}Q100 ${ny + 26} 92 ${ny + 20}Z" fill="#ff7f9c"/>`),
    shiver: `<path d="M84 ${ny + 14}L89 ${ny + 10}L94 ${ny + 16}L100 ${ny + 10}L106 ${ny + 16}L111 ${ny + 10}L116 ${ny + 14}" ${st}/>`,
    flat: `<path d="${lip}M88 ${ny + 13}Q100 ${ny + 9} 112 ${ny + 13}" ${st}/>`,
    frown: `<path d="${lip}M88 ${ny + 17}Q94 ${ny + 10} 100 ${ny + 11}Q106 ${ny + 10} 112 ${ny + 17}" ${st}/>`,
    grin: `<path d="M84 ${ny + 8}Q100 ${ny + 18} 119 ${ny + 4}Q116 ${ny + 24} 100 ${ny + 23}Q87 ${ny + 22} 84 ${ny + 8}Z" fill="#fff" stroke="${mk}" stroke-width="4.200" stroke-linejoin="round"/><path d="M92 ${ny + 12}V${ny + 21}M101 ${ny + 13}V${ny + 23}M110 ${ny + 11}V${ny + 21}" stroke="${mk}" stroke-width="2.600"/><path d="M101 ${ny + 13}H110V${ny + 21}L101 ${ny + 22}Z" fill="#ffc42e"/>`,
    fang: `<path d="${omega(14, 9)}" ${st}/><path d="M89 ${ny + 13}L92 ${ny + 22}L96 ${ny + 14}ZM104 ${ny + 14}L108 ${ny + 22}L111 ${ny + 13}Z" fill="#fff" stroke="${mk}" stroke-width="2.800" stroke-linejoin="round"/>`,
    wide: `<path d="M80 ${ny + 5}Q100 ${ny + 24} 122 ${ny + 3}" fill="none" stroke="${L.eyes.left}" stroke-width="5" stroke-linecap="round"/><path d="M76 ${ny + 7}L84 ${ny + 2}M118 ${ny + 1}L126 ${ny + 5}" stroke="${L.eyes.left}" stroke-width="4.500" stroke-linecap="round"/>`,
  };
  const nose = boxy ? `<path d="M93 ${ny - 3}L108 ${ny - 4}L100 ${ny + 4}Z" fill="${L.nose}"/>`
    : `<path d="M${91} ${ny - 4}Q100 ${ny - 9} 109 ${ny - 4}Q108 ${ny + 4} 100 ${ny + 6}Q92 ${ny + 4} 91 ${ny - 4}Z" fill="${L.nose}" stroke="${mk === INK ? INK : mix(C.base, '#000000', 0.3)}" stroke-width="${r1(4 * line)}" stroke-linejoin="round"/>`;
  const wc = darkCoat ? '#d9cff5' : bald ? 'none' : INK;
  const whiskers = o.small || boxy || bald ? (boxy && !o.small ? `<path d="M${r1(X(-1, W - 20))} ${cy + 20}L${r1(X(-1, W - 4))} ${cy + 17}M${r1(X(-1, W - 20))} ${cy + 28}L${r1(X(-1, W - 4))} ${cy + 30}M${r1(X(1, W - 20))} ${cy + 19}L${r1(X(1, W - 4))} ${cy + 15}M${r1(X(1, W - 20))} ${cy + 27}L${r1(X(1, W - 3))} ${cy + 29}" stroke="#2b2b2b" stroke-width="4" stroke-linecap="round"/>` : '')
    : `<path d="M${r1(X(-1, W * 0.52))} ${ny + 5}Q${r1(X(-1, W * 0.9))} ${ny - 2} ${r1(X(-1, W + 15))} ${ny + 1}M${r1(X(-1, W * 0.5))} ${ny + 12}Q${r1(X(-1, W * 0.9))} ${ny + 10} ${r1(X(-1, W + 12))} ${ny + 18}M${r1(X(1, W * 0.52))} ${ny + 5}Q${r1(X(1, W * 0.9))} ${ny - 2} ${r1(X(1, W + 15))} ${ny + 1}M${r1(X(1, W * 0.5))} ${ny + 12}Q${r1(X(1, W * 0.9))} ${ny + 10} ${r1(X(1, W + 12))} ${ny + 18}" fill="none" stroke="${wc}" stroke-width="3" stroke-linecap="round"/>`;

  const g = gear(L, { W, top, bot, cy, ex, ey, er, ny }, o.bust ?? false);
  const scar = L.scar ? `<path d="M${r1(100 + ex - 4)} ${ey - er - 14}L${r1(100 + ex + 5)} ${ey + er + 13}M${r1(100 + ex - 8)} ${ey - er - 5}L${r1(100 + ex + 5)} ${ey - er - 8}M${r1(100 + ex - 3)} ${ey + er + 8}L${r1(100 + ex + 10)} ${ey + er + 5}" stroke="#f0b8a4" stroke-width="4" stroke-linecap="round"/>` : '';
  const tear = mood === 'sad' ? `<path d="M${r1(100 + ex + 6)} ${ey + er + 2}Q${r1(100 + ex + 16)} ${ey + er + 14} ${r1(100 + ex + 7)} ${ey + er + 19}Q${r1(100 + ex - 2)} ${ey + er + 14} ${r1(100 + ex + 6)} ${ey + er + 2}Z" fill="#7fd4ff" stroke="${INK}" stroke-width="3.500" stroke-linejoin="round"/>` : '';
  const rim = darkCoat ? `<path d="${head}" fill="none" stroke="${mix(C.base, '#a79be0', 0.26)}" stroke-width="6" transform="translate(2.500 3)"/>` : '';

  return wrap(`${g.behind}<g ${turn}>${cut}
    <path d="${allD}" fill="${INK}" stroke="${INK}" stroke-width="${r1(w * 2)}" stroke-linejoin="round"/>
    ${o.bust ? `<path d="${body}" fill="${bodyFill}"/><clipPath id="${id}b"><path d="${body}"/></clipPath><g clip-path="url(#${id}b)">${flank}<ellipse cx="100" cy="196" rx="${r1(bw * 0.62)}" ry="42" fill="${C.pattern === 'tuxedo' || C.pattern === 'bicolor' ? C.third ? belly : C.second : belly}"/><path d="M100 ${cy + 20}m-90 0h180v${r1(bot - cy - 6)}q-90 26-180 0z" fill="${INK}" opacity=".22"/></g>` : ''}
    ${mane ? `<path d="${mane}" fill="${maneFill}"/><path d="${mane}" fill="${mix(maneFill, '#7a4fc0', 0.18)}" clip-path="url(#${id}m)"/><clipPath id="${id}m"><rect x="0" y="${cy + 34}" width="200" height="90"/></clipPath>` : ''}${o.bust && has('locket') ? `<path d="M100 ${r1(bot + 3)}C113 ${r1(bot + 4)} 119 ${r1(bot + 14)} 116 ${r1(bot + 24)}L109 ${r1(bot + 21)}L107 ${r1(bot + 35)}L100 ${r1(bot + 28)}L94 ${r1(bot + 36)}L91 ${r1(bot + 22)}L84 ${r1(bot + 25)}C81 ${r1(bot + 14)} 87 ${r1(bot + 4)} 100 ${r1(bot + 3)}Z" fill="${patchOf(L, 'locket')}"/>` : ''}
    ${g.neck}
    <path d="${outD.replace(mane, '')}" fill="none" stroke="${INK}" stroke-width="${o.bust || mane ? r1(w * 1.5) : 0}" stroke-linejoin="round"/>
    <clipPath id="${id}a"><path d="${ears.join('')}"/></clipPath><clipPath id="${id}h"><path d="${head}${tufts.join('')}"/></clipPath>
    <path d="${ears.join('')}" fill="${earFill}"/><g clip-path="url(#${id}a)">${plainEars ? '' : coat}</g>
    <path d="${inner.join('')}" fill="${innerFill}"${fold || torn ? ` clip-path="url(#${id}a)"` : ''}/>${lynx ? `<path d="${lynx}" fill="${C.second}"/>` : ''}
    <path d="${tufts.join('')}${head}" fill="${shade}"/><g clip-path="url(#${id}h)"><path d="${tufts.join('')}${head}" fill="${C.base}" transform="translate(-7 -8)"/><path d="M0 0H200V${cy}H0Z" fill="${C.base}" clip-path="url(#${id}h)" transform="translate(-6 -6)"/>${coat}${rim}</g>${fold ? `<clipPath id="${id}f"><path d="${flaps.join('')}"/></clipPath><path d="${flaps.join('')}" fill="${earFill}"/><g clip-path="url(#${id}f)">${plainEars ? '' : coat}</g><path d="${flaps.join('')}" fill="none" stroke="${INK}" stroke-width="${r1(5 * line)}" stroke-linejoin="round"/>` : ''}
    ${eye(-1)}${eye(1)}${brow()}${scar}${mouths[kind]}${nose}${whiskers}${tear}${g.face}</g>${g.front}`);
}

interface Pins { W: number; top: number; bot: number; cy: number; ex: number; ey: number; er: number; ny: number }

/** What the cat wears: things behind it, round its neck, on its face, and in front of everything. */
function gear(L: CatLook, p: Pins, bust: boolean): { behind: string; neck: string; face: string; front: string } {
  const c1 = L.accessoryColor ?? '#ff4565', c2 = L.accessoryColor2 ?? '#ffffff', O = `stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
  const d1 = mix(c1, '#3a1a78', 0.3), y = p.bot, out = { behind: '', neck: '', face: '', front: '' };
  const band = (c: string, h: number, sw = 6): string => `<path d="M${r1(100 - p.W * 0.78)} ${y - 6}Q100 ${y + 26} ${r1(100 + p.W * 0.78)} ${y - 6}L${r1(100 + p.W * 0.84)} ${y - 6 + h}Q100 ${y + 26 + h} ${r1(100 - p.W * 0.84)} ${y - 6 + h}Z" fill="${c}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  const bell = (by: number): string => `<circle cx="100" cy="${by}" r="11" fill="#ffd23f" ${O}/><path d="M92 ${by + 2}H108M100 ${by + 2}V${by + 8}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M94 ${by - 5}Q97 ${by - 8} 101 ${by - 8}" stroke="#fff6c0" stroke-width="3.500" fill="none" stroke-linecap="round"/>`;
  switch (L.accessory) {
    case 'bandana': if (bust) out.neck = `${band(c1, 13)}<path d="M${r1(100 - p.W * 0.7)} ${y + 5}Q100 ${y + 30} ${r1(100 + p.W * 0.7)} ${y + 5}L104 ${y + 50}Q100 ${y + 54} 96 ${y + 50}Z" fill="${c1}" ${O}/><g fill="${c2}"><circle cx="82" cy="${y + 24}" r="4"/><circle cx="100" cy="${y + 28}" r="4"/><circle cx="118" cy="${y + 24}" r="4"/><circle cx="100" cy="${y + 42}" r="3.500"/></g>`; break;
    case 'bowtie': if (bust) out.neck = `${band('#ffffff', 9)}<path d="M100 ${y + 21}L66 ${y + 5}Q60 ${y + 21} 66 ${y + 38}Z" fill="${c1}" ${O}/><path d="M100 ${y + 21}L134 ${y + 5}Q140 ${y + 21} 134 ${y + 38}Z" fill="${d1}" ${O}/><rect x="91" y="${y + 12}" width="18" height="19" rx="6" fill="${c1}" ${O}/>`; break;
    case 'bell': if (bust) out.neck = band(c1, 11) + bell(y + 25); break;
    case 'moon': if (bust) out.neck = `${band(c1, 10)}<path d="M107 ${y + 16}A15 15 0 1 0 116 ${y + 38}A13 13 0 0 1 107 ${y + 16}Z" fill="${c2}" ${O}/>`; break;
    case 'pearls': if (bust) { let s = ''; for (let i = -4; i <= 4; i++) s += `<circle cx="${100 + i * 12.5}" cy="${r1(y + 25 - i * i * 1.7)}" r="8" fill="${c1}" ${O}/><circle cx="${97 + i * 12.5}" cy="${r1(y + 22 - i * i * 1.7)}" r="2.200" fill="#e9d6ff"/>`; out.neck = `${s}<path d="M100 ${y + 27}L111 ${y + 38}L100 ${y + 52}L89 ${y + 38}Z" fill="${c2}" ${O}/><path d="M95 ${y + 38}L100 ${y + 33}" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`; } break;
    case 'scarf': if (bust) out.neck = `<path d="M118 ${y + 14}L146 ${y + 8}L152 210H116Z" fill="${d1}" ${O}/>${band(c1, 24)}<g stroke="${c2}" stroke-width="8" stroke-linecap="round"><path d="M70 ${y + 8}L66 ${y + 22}M92 ${y + 15}L91 ${y + 30}M116 ${y + 14}L118 ${y + 28}"/><path d="M122 ${y + 40}H146" stroke-width="7"/></g>`; break;
    case 'sweater': if (bust) out.neck = `<path d="M${r1(100 - p.W * 0.72)} ${y + 14}Q48 176 38 210H162Q152 176 ${r1(100 + p.W * 0.72)} ${y + 14}Z" fill="${c1}" ${O}/><path d="M46 190Q100 204 154 190" stroke="${c2}" stroke-width="9" fill="none"/>${band(c1, 21)}<path d="M66 ${y + 2}V${y + 20}M80 ${y + 9}V${y + 28}M94 ${y + 12}V${y + 32}M108 ${y + 12}V${y + 32}M122 ${y + 8}V${y + 27}M135 ${y + 1}V${y + 19}" stroke="${d1}" stroke-width="5" stroke-linecap="round"/>`; break;
    case 'goggles': out.face = `<path d="M${r1(100 - p.W * 0.97)} ${p.cy - 23}Q100 ${p.top + 4} ${r1(100 + p.W * 0.97)} ${p.cy - 23}" fill="none" stroke="${INK}" stroke-width="19"/><path d="M${r1(100 - p.W * 0.97)} ${p.cy - 23}Q100 ${p.top + 4} ${r1(100 + p.W * 0.97)} ${p.cy - 23}" fill="none" stroke="${c1}" stroke-width="9"/>${[-1, 1].map((s) => `<ellipse cx="${100 + s * 19}" cy="${p.top + 14}" rx="17.500" ry="14" fill="${c1}" ${O}/><ellipse cx="${100 + s * 19}" cy="${p.top + 14}" rx="10.500" ry="8" fill="${c2}" stroke="${INK}" stroke-width="4"/><path d="M${93 + s * 19} ${p.top + 13}Q${96 + s * 19} ${p.top + 8} ${101 + s * 19} ${p.top + 8}" stroke="#fff3c4" stroke-width="3.500" stroke-linecap="round" fill="none"/>`).join('')}`; break;
    case 'toast': out.face = `<g transform="rotate(-9 100 ${p.top})"><path d="M74 ${p.top + 8}V${p.top - 22}Q62 ${p.top - 26} 66 ${p.top - 39}Q70 ${p.top - 50} 100 ${p.top - 50}T134 ${p.top - 39}Q138 ${p.top - 26} 126 ${p.top - 22}V${p.top + 8}Q100 ${p.top + 14} 74 ${p.top + 8}Z" fill="${c2}" ${O}/><path d="M82 ${p.top + 1}V${p.top - 25}Q72 ${p.top - 30} 75 ${p.top - 36}Q80 ${p.top - 43} 100 ${p.top - 43}T125 ${p.top - 36}Q128 ${p.top - 30} 118 ${p.top - 25}V${p.top + 1}Q100 ${p.top + 6} 82 ${p.top + 1}Z" fill="${c1}"/><path d="M90 ${p.top - 32}L110 ${p.top - 34}L112 ${p.top - 15}Q104 ${p.top - 8} 99 ${p.top - 14}T90 ${p.top - 14}Z" fill="#ffe97a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>`; break;
    case 'propeller': out.face = `<g transform="rotate(4 100 ${p.top})"><path d="M66 ${p.top + 10}Q66 ${p.top - 27} 100 ${p.top - 27}T134 ${p.top + 10}Q100 ${p.top + 1} 66 ${p.top + 10}Z" fill="${c1}" ${O}/><path d="M88 ${p.top + 6}Q87 ${p.top - 22} 100 ${p.top - 25}Q113 ${p.top - 22} 112 ${p.top + 6}Q100 ${p.top + 3} 88 ${p.top + 6}Z" fill="${c2}"/><path d="M100 ${p.top - 27}V${p.top - 39}" ${O}/><path d="M100 ${p.top - 40}Q80 ${p.top - 56} 66 ${p.top - 46}Q70 ${p.top - 34} 100 ${p.top - 40}Q124 ${p.top - 30} 136 ${p.top - 38}Q128 ${p.top - 50} 100 ${p.top - 40}Z" fill="#5ac8fa" ${O}/><circle cx="100" cy="${p.top - 40}" r="5" fill="${c2}" stroke="${INK}" stroke-width="4"/></g>`; break;
    case 'headband': out.face = `<path d="M${r1(100 + p.W * 0.9)} ${p.cy - 22}L${r1(100 + p.W * 1.5)} ${p.cy - 34}L${r1(100 + p.W * 1.38)} ${p.cy - 18}L${r1(100 + p.W * 1.46)} ${p.cy - 4}Z" fill="${d1}" ${O}/><path d="M${r1(100 - p.W * 0.99)} ${p.cy - 17}Q100 ${p.top + 12} ${r1(100 + p.W * 0.99)} ${p.cy - 17}" fill="none" stroke="${INK}" stroke-width="21"/><path d="M${r1(100 - p.W * 0.99)} ${p.cy - 17}Q100 ${p.top + 12} ${r1(100 + p.W * 0.99)} ${p.cy - 17}" fill="none" stroke="${c1}" stroke-width="11"/><path d="M${r1(100 - p.W * 0.9)} ${p.cy - 19}Q100 ${p.top + 12} ${r1(100 + p.W * 0.9)} ${p.cy - 19}" fill="none" stroke="${c2}" stroke-width="3.500"/>`; break;
    case 'eyepatch': {
      const x = 100 - p.ex;
      out.face = `<path d="M${r1(x)} ${p.ey - 4}L${r1(100 + p.W * 0.5)} ${p.top - 1}M${r1(x)} ${p.ey}L${r1(100 - p.W)} ${p.cy + 2}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${r1(x - 19)} ${p.ey - 13}Q${r1(x)} ${p.ey - 21} ${r1(x + 18)} ${p.ey - 13}Q${r1(x + 19)} ${p.ey + 18} ${r1(x)} ${p.ey + 20}Q${r1(x - 19)} ${p.ey + 18} ${r1(x - 19)} ${p.ey - 13}Z" fill="${c1}" ${O}/><path d="M${r1(x - 9)} ${p.ey - 6}Q${r1(x - 3)} ${p.ey - 9} ${r1(x + 4)} ${p.ey - 8}" stroke="#5a5a78" stroke-width="4" stroke-linecap="round" fill="none"/>`;
      if (bust) out.neck = `${band(c2, 14)}<path d="M112 ${y + 18}L132 ${y + 40}L116 ${y + 42}L104 ${y + 22}Z" fill="${mix(c2, '#3a1a78', 0.3)}" ${O}/>`;
      break;
    }
    case 'luckybib': if (bust) {
      out.neck = `<path d="M62 ${y + 4}Q60 ${y + 44} 100 ${y + 50}Q140 ${y + 44} 138 ${y + 4}Z" fill="${c1}" ${O}/><path d="M69 ${y + 14}Q70 ${y + 38} 100 ${y + 42}Q130 ${y + 38} 131 ${y + 14}" fill="none" stroke="${c2}" stroke-width="4"/>${band(c1, 10)}${bell(y + 24)}`;
      out.front = `<g transform="translate(172 104) rotate(12)"><path d="M-17 70Q-20 20-16 0Q-13-22 4-22T23 0Q24 26 19 72Z" fill="${L.coat.base}" ${O} stroke-width="7"/><path d="M-13-2Q-12-18 4-18T20-2Q14 9 4 9T-13-2Z" fill="${L.coat.belly ?? '#fff'}"/><path d="M-2-20V-8M10-20V-8" stroke="${INK}" stroke-width="4.500" stroke-linecap="round"/></g>`;
    } break;
    case 'tape': out.face = `<g transform="rotate(-28 146 ${p.cy + 30})"><path d="M118 ${p.cy + 22}L122 ${p.cy + 28}L118 ${p.cy + 34}L122 ${p.cy + 40}H176V${p.cy + 22}Z" fill="${c1}" opacity=".94" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g><path d="M88 ${p.top - 6}H112V${p.top + 26}L106 ${p.top + 22}L100 ${p.top + 27}L94 ${p.top + 22}L88 ${p.top + 26}Z" fill="${c1}" stroke="${INK}" stroke-width="4.500" stroke-linejoin="round"/>`;
      if (bust) out.neck = `<path d="M40 ${y + 16}H160V210H40Z" fill="${mix(L.coat.base, '#7a4fc0', 0.16)}" ${O}/><g transform="rotate(-5 100 180)"><rect x="60" y="${y + 20}" width="80" height="19" rx="3" fill="none" stroke="${c2}" stroke-width="4"/><path d="M67 ${y + 34}V${y + 25}H72M67 ${y + 29.500}H71M77 ${y + 34}V${y + 25}H82V${y + 30}H77M80 ${y + 30}L83 ${y + 34}M87 ${y + 34}L90 ${y + 25}L93 ${y + 34}M103 ${y + 25}H98V${y + 34}H103V${y + 30}M109 ${y + 25}V${y + 34}M115 ${y + 25}V${y + 34}H120M132 ${y + 25}H126V${y + 34}H132M126 ${y + 29.500}H131" fill="none" stroke="${c2}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></g>`; break;
    case 'monocle': out.face = `<path d="M${r1(100 + p.ex + 14)} ${p.ey + 12}Q${r1(100 + p.W + 12)} ${p.cy + 40} ${r1(100 + p.W * 0.7)} ${p.bot + 12}" fill="none" stroke="${INK}" stroke-width="7"/><path d="M${r1(100 + p.ex + 14)} ${p.ey + 12}Q${r1(100 + p.W + 12)} ${p.cy + 40} ${r1(100 + p.W * 0.7)} ${p.bot + 12}" fill="none" stroke="${c1}" stroke-width="2.800" stroke-dasharray="5 3"/><circle cx="${r1(100 + p.ex)}" cy="${p.ey}" r="${r1(p.er + 8)}" fill="none" stroke="${INK}" stroke-width="12"/><circle cx="${r1(100 + p.ex)}" cy="${p.ey}" r="${r1(p.er + 8)}" fill="none" stroke="#f2c53d" stroke-width="5.500"/><path d="M${r1(100 + p.ex - 10)} ${p.ey - p.er - 2}Q${r1(100 + p.ex)} ${r1(p.ey - p.er - 8)} ${r1(100 + p.ex + 8)} ${p.ey - p.er - 3}" stroke="#fff3b0" stroke-width="3.500" stroke-linecap="round" fill="none"/>`; break;
    case 'angel': { // folded wings, and a halo worn like a tiara
      const wing = (s: number): string => `<g transform="translate(100 ${bust ? 168 : 150}) scale(${s} 1)"><path d="M34 6Q58-34 92-30Q98-22 92-14Q100-8 91 0Q96 10 84 13Q84 23 70 23Q56 30 36 26Z" fill="${c1}" ${O}/><path d="M92-14Q78-8 66-6M91 0Q78 4 66 4M84 13Q74 14 62 12" fill="none" stroke="${c2}" stroke-width="4" stroke-linecap="round"/></g>`;
      if (bust) out.behind = wing(1) + wing(-1);
      out.face = `<g transform="translate(103 ${p.top - 20}) rotate(-9)" fill="none"><ellipse rx="31" ry="9.500" stroke="${INK}" stroke-width="16"/><ellipse rx="31" ry="9.500" stroke="#ffd95e" stroke-width="7"/><path d="M-24-5Q-12-10 4-9.500" stroke="#fff6c8" stroke-width="3" stroke-linecap="round"/></g>`; break;
    }
    case 'ring': {
      const ell = (a: number, b: number): string => `M${a} 0A88 21 0 0 ${b} ${-a} 0`;
      const arc = (d: string): string => `<g transform="translate(100 ${bust ? 158 : 140}) rotate(-13)" fill="none"><path d="${d}" stroke="${INK}" stroke-width="20"/><path d="${d}" stroke="${c1}" stroke-width="9"/><path d="${d}" stroke="${c2}" stroke-width="3.500" transform="translate(0 2)"/></g>`;
      out.behind = arc(ell(88, 0)); out.front = arc(ell(88, 1)) + spark(24, 60, 11, '#fff6a9') + spark(180, 52, 8, '#a9f7ff');
      break;
    }
    default: break;
  }
  return out;
}

/** The most distinctive flat colour of a cat, for map pips, name tags and trails. */
export function catColor(cat: CatDef | string): Hex {
  const def = typeof cat === 'string' ? catById(cat) : cat, special: Record<string, Hex> = { domino: '#3c3f63', miso: '#ff9a4a', void: '#5b46b0', duchess: '#fbe3ea', sesame: '#ead2b0', bean: '#c99a72', patches: '#8a6a55', schrody: '#f08a3c', nebula: '#c95be0', bilbo: '#b8813f', sashimi: '#7a5c48', ceviche: '#fff0cf', meowna: '#2f8fc6' };
  if (special[def.id] || def.id in PERSONA) return special[def.id] ?? def.look.coat.base;
  const c = furOf(def.look); return luma(c) < 0.26 ? mix(c, '#7c6cf0', 0.55) : c; // black is hard to find on a map
}
