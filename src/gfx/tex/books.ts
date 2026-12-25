// The library. One tile is two long shelves; the seed comes from the colours, so every colour scheme is a different bookcase.
import type { Hex } from '../../core/types.ts';
import { chroma, hue, inkOf, lch, lum, mix, shade, soften, tint, tone, type Family, type Paint, type Painter } from './kit.ts';
import { grain, rivet } from './common.ts';
import { catFace, letters, motif, scribble, textWidth, type Motif } from './motifs.ts';

const TITLES = [
  'MOBY LICK', 'ROMEOW & JULIET', 'WAR & FLEAS', 'PURRSUASION', 'THE PAWDYSSEY', 'LES MEOWSERABLES', 'ANNA CLAWENINA', 'WUTHERING BITES', 'DON QUIMEOWTE',
  'CATERBURY TALES', 'ADVANCED NAPPING', 'JANE HAIR', 'LITTLE MICE', 'BOXES A-M', 'BOXES N-Z', 'WARM LAPS', 'FISH', 'MORE FISH', 'HISS & TELL', 'SENSE & SNACKS',
  '3 AM: A MEMOIR', 'IT FELL BY ITSELF', 'OF MICE', 'GREAT HAIRBALLS', 'PAWRADISE LOST', 'HOW TO SIT', 'HUMANS: WHY?', 'LASER THEORY', 'A TAIL OF 2 KITTIES',
  'BIRDS I MET', 'MEOW', 'MEOW II', 'JEKYLL & HISS', 'OPEN THIS DOOR', 'KNOCK IT OFF', 'THE BIG SLEEP', 'THE GREAT CATSBY', 'MEOWBETH', 'FRANKENFELINE',
  'LORD OF THE STRINGS', 'PAWS & EFFECT', 'BLEAK MOUSE', 'VANITY FUR', 'TWELFTH BITE', 'A MIDSUMMER NAP', 'THE RED DOT', 'THE RED DOT RETURNS', 'HAMLET, WITH HAM',
  'OLIVER WHISKERS', 'GREAT EXPECTORATIONS', 'THE TIN', 'THE OTHER TIN', 'DRACULAP', 'CATCH 22 MICE', 'THE HOUND: A HORROR',
];

type Style = 'bands' | 'title' | 'label' | 'plain' | 'tome' | 'stripes';
interface Binding { cover: Hex; trim: Hex; gold: Hex; style: Style; title: string; emblem: Motif; volume?: number }

/** A book standing on (x, y), seen from its spine. `flat` keeps the title readable when the book lies on its side. */
function volume(p: Painter, x: number, y: number, w: number, h: number, b: Binding, flat = false): void {
  const r = p.r, c = b.cover, top = y - h, cx = x + w / 2, ink = inkOf(c, 0.6), pale = lum(c) > 0.72, print = pale ? b.trim : b.gold;
  p.area(p.slab(x - 1.6, top - 2.2, w + 3.2, h + 3, 4, 0.8)).fill(ink);
  p.area(p.slab(x + 0.6, top, w - 1.2, h, 3.5, 0.7)).fill(c);
  const bar = (u: number, t: number, col: Hex, a = 1): void => { p.line(x + w * u, top + 5, x + w * u, y - 4, { w: w * t, vary: 0.14, wob: w * 0.02, taper: 7, tip: 0.6 }).fill(col, a); };
  bar(0.86, 0.24, shade(c, 0.17)); bar(0.16, 0.14, tint(c, 0.17));
  /** A strip round the spine; the ends dip a little, because the spine is round. */
  const hoop = (v: number, t: number, col: Hex): void => { const q = top + h * v, s = w * 0.045; p.area(soften([x + 1, q - s, cx, q, x + w - 1, q - s, x + w - 1, q + t - s, cx, q + t, x + 1, q + t - s], 3)).fill(col); };
  const rule = (v: number, t = 1.8): void => { const q = top + h * v, s = w * 0.045; p.curve([x + 2.5, q - s, cx, q, x + w - 2.5, q - s], { w: t, vary: 0.3, taper: 2, tip: 0.6, wob: 0.3 }).fill(print); };
  const raised = (v: number): void => { hoop(v, 7, shade(c, 0.34)); hoop(v, 4.6, tint(c, 0.1)); p.line(x + w * 0.12, top + h * v + 1, x + w * 0.4, top + h * v + 2, { w: 1.7, taper: 5 }).fill(tint(c, 0.5)); rule(v - 0.014); rule(v + 10.5 / h); };
  const name = (from: number, to: number, col: Hex): void => {
    const room = (to - from) * h, H = Math.min(w * 0.5, room / (textWidth(b.title, 1) * 0.92)); if (H < 7) return;
    const len = textWidth(b.title, H) * 0.92, o = { color: col, weight: 0.18, narrow: 0.92, wonk: 0.25 };
    if (flat) letters(p, b.title, cx - H / 2, y - (1 - to) * h - (room - len) / 2, H, { ...o, rot: -Math.PI / 2 }); else letters(p, b.title, cx + H / 2, top + from * h + (room - len) / 2, H, { ...o, rot: Math.PI / 2 });
  };
  const seal = (v: number, col: Hex): void => { if (w > 21) motif(p, b.emblem, cx, top + h * v, Math.min(w * 0.31, 13), { fill: col, rot: flat ? -Math.PI / 2 : 0 }); };
  if (b.style === 'bands') {
    hoop(0.17, h * 0.17, b.trim); if (w > 24) scribble(p, x + w * 0.24, top + h * 0.17 + 16, w * 0.54, Math.floor((h * 0.17 - 22) / 10), 10, b.gold, 0.22); else rule(0.25, 2.4);
    for (const v of [0.13, 0.35, 0.57, 0.8]) raised(v);
    seal(0.48, print); if (b.volume) letters(p, ['I', 'II', 'III', 'IV', 'V'][b.volume - 1], cx, top + h * 0.655, Math.min(17, w * 0.5), { color: print, align: 'center', weight: 0.16, wonk: 0.15 });
    rule(0.94, 2.4);
  } else if (b.style === 'title') {
    hoop(0.055, 9, b.trim); rule(0.095); name(0.13, 0.74, print); rule(0.785); seal(0.86, print); hoop(0.93, 9, b.trim);
  } else if (b.style === 'label') {
    p.area(p.slab(x + w * 0.13, top + h * 0.1, w * 0.74, h * 0.3, 2, 1)).fill(lch(0.93, 0.035, 85)); if (w > 22) { p.line(x + w * 0.24, top + h * 0.1 + 13, x + w * 0.76, top + h * 0.1 + 13, { w: 3.4, tip: 0.6 }).fill(b.trim); scribble(p, x + w * 0.26, top + h * 0.1 + 26, w * 0.48, Math.floor((h * 0.3 - 34) / 11), 11, mix(lch(0.93, 0.035, 85), inkOf(b.trim, 0.4), 0.55), 0.17); }
    seal(0.62, print); rule(0.87); rule(0.89);
    p.hatch(cx, y - h * 0.24, 6, w * 0.6, 7, -0.8, 1.571, { w: 1.4, taper: 6, tip: 0.1 }).fill(shade(c, 0.22)); // bookcloth
  } else if (b.style === 'tome') {
    for (const v of [0.16, 0.72]) { hoop(v, 24, b.trim); hoop(v, 3, tint(b.trim, 0.25)); rivet(p, cx, top + h * v + 12, 4, b.gold); }
    if (flat || w < 40) seal(0.44, print); else catFace(p, cx, top + h * 0.45, w * 0.3, { fur: b.gold, ink, mood: 'sleepy', w: 1.8 });
  } else if (b.style === 'stripes') {
    for (const v of [0.08, 0.14, 0.2, 0.74, 0.8]) hoop(v, 7, b.trim); name(0.27, 0.7, print); rule(0.9);
  } else { rule(0.1, 2.4); rule(0.13); rule(0.84); rule(0.87, 2.4); if (w > 26) name(0.2, 0.78, print); }
  // wear and light
  p.line(x + w * 0.2, top + 9, x + w * 0.2, top + h * r.range(0.3, 0.7), { w: Math.min(3, w * 0.07), vary: 0.4, gap: 1.1, gapLen: 14, taper: 12, tip: 0.1 }).fill(tint(c, 0.5));
  p.line(x + 3, top + 2, x + w - 4, top + 2.4, { w: 2, gap: 1.5, taper: 5 }).fill(tint(c, 0.42));
  if (r.chance(0.5)) p.area([x + w - 7, y - 1, x + w - 0.5, y - 1, x + w - 0.5, y - 9]).fill(tint(c, 0.36));
}

/** Things that live on shelves. Each stands on (0, 0) and is about 100 wide. */
const KNICKKNACKS: ((p: Painter, ink: Hex, gold: Hex, pop: Hex) => void)[] = [
  (p, ink) => { // the librarian
    motif(p, 'curl', 0, -33, 47, { fill: '#e39a4c', ink, w: 3.4 });
    for (const [x, a] of [[4, -0.3], [18, -0.1], [31, 0.25]]) p.curve([x, -63 + Math.abs(a) * 14, x + 4 + a * 10, -52, x + 1 + a * 14, -43], { w: 5, taper: 9, tip: 0.1 }); p.fill('#c2703a');
  },
  (p, ink, gold, pop) => { // a globe, on which every continent is a paw
    p.curve([-20, -3, 0, -8, 20, -3], { w: 8 }).line(0, -4, 0, -20, { w: 7 }).fill(ink); p.curve([22, -86, 40, -54, 20, -22, -4, -16], { w: 5.5, taper: 6 }).fill(gold);
    p.dot(0, -54, 35.5, 35.5, 0.02).fill(ink); p.dot(0, -54, 32, 32, 0.02).fill(mix(pop, '#4f9fc0', 0.65)); motif(p, 'paw', -6, -60, 17, { fill: '#8fbf6a', rot: -0.3 }); motif(p, 'paw', 20, -38, 9, { fill: '#8fbf6a', rot: 0.6 });
    p.curve([-24, -68, -16, -78, -6, -82], { w: 5, taper: 8, tip: 0.2 }).fill('#e8f6f4');
  },
  (p, ink, gold) => { // an hourglass; the sand is kibble
    for (const y of [-4, -88]) p.box(-25, y - 7, 50, 11); p.box(-22, -84, 4.5, 80).box(17.5, -84, 4.5, 80).fill(ink); for (const y of [-4, -88]) p.box(-22, y - 5, 44, 6); p.fill(gold);
    const g = [-15, -82, 15, -82, 13, -62, 3, -46, 13, -30, 15, -11, -15, -11, -13, -30, -3, -46, -13, -62]; p.area(soften(g, 4)).fill('#dcebe6'); p.area([-12, -66, 12, -66, 2, -48, -2, -48]).area(soften([-14, -12, -9, -24, 0, -30, 9, -24, 14, -12], 3)).box(-1, -50, 2, 26).fill('#c98a4b'); p.ribbon(soften(g, 4), { w: 2.6 }, true).fill(ink);
  },
  (p, ink) => { // a fishbowl
    p.dot(0, -40, 42, 40, 0.02).box(-24, -84, 48, 12).fill(ink); p.dot(0, -40, 38.5, 36.5, 0.02).fill('#bfe3e6'); p.area(soften([-37, -50, -15, -54, 12, -48, 37, -52, 34, -20, 18, -5, -18, -5, -34, -20], 4)).fill('#7cc3cf'); p.box(-21, -82, 42, 8).fill('#d9eef0');
    motif(p, 'fish', 3, -30, 18, { fill: '#f08a3c', ink, w: 2.2 }); p.dot(-20, -44, 3).dot(-16, -54, 2.2).fill('#e8f6f4'); p.curve([-28, -52, -30, -40, -26, -26], { w: 4, taper: 8, tip: 0.2 }).fill('#ffffff');
  },
  (p, ink, _gold, pop) => { // a fern, slightly chewed
    for (const a of [-1.2, -0.7, -0.25, 0.2, 0.65, 1.15]) { const s = Math.sin(a), c = Math.cos(a), l = 70 - Math.abs(a) * 12; for (const [w, col] of [[10.5, ink], [6.5, mix(pop, '#5f9f5a', 0.8)]] as [number, Hex][]) p.curve([0, -36, s * l * 0.5, -36 - c * l * 0.7 - 5, s * l, -34 - c * l * 0.72 + Math.abs(a) * 14], { w, taper: 38, tip: w > 8 ? 0.4 : 0.1 }).fill(col); }
    const pot = [-23, -42, 23, -42, 17, -1, -17, -1]; p.area(soften(pot.map((v) => v * 1.1), 2)).area([-28, -46, 28, -46, 27, -32, -27, -32]).fill(ink); p.area(pot).area([-25, -43, 25, -43, 24, -35, -24, -35]).fill('#c96f4a'); p.box(-19, -30, 5, 24).fill('#e39a74'); motif(p, 'paw', 3, -17, 9, { fill: '#f3d9b8' });
  },
  (p, ink, gold) => { motif(p, 'mouse', 0, -21, 36, { fill: '#a8a3b8', ink, w: 3 }); p.box(-3, -8, 6, 9).fill(gold); p.curve([-3, -4, -13, -10, -10, 2, -3, -3], { w: 2.6 }).fill(gold); }, // clockwork: look, but do not touch
  (p, ink, gold) => { p.box(-32, -14, 64, 15).fill(ink); p.box(-29, -11, 58, 9).fill(gold); motif(p, 'bastet', 0, -58, 44, { fill: tone(gold, -0.06), ink, w: 3.2 }); p.curve([-22, -34, -12, -56, -3, -70], { w: 5, taper: 12, tip: 0.1 }).fill(tint(gold, 0.55)); }, // the founder
  (p, ink, _gold, pop) => { // tea, going cold
    p.curve([33, -32, 50, -30, 47, -14, 27, -12], { w: 8 }).area(soften([-36, -42, 36, -42, 31, -12, 14, -1, -14, -1, -31, -12], 3)).fill(ink); p.area(soften([-32, -39, 32, -39, 28, -13, 12, -4, -12, -4, -28, -13], 3)).fill('#f1e6d2'); p.box(-29, -30, 58, 6).fill(pop); motif(p, 'heart', 0, -15, 7, { fill: pop });
    p.curve([-10, -52, -18, -64, -6, -74, -14, -88], { w: 4.6, taper: 16, tip: 0.1 }).curve([9, -50, 2, -62, 13, -72, 7, -82], { w: 4, taper: 16, tip: 0.1 }).fill(tint(ink, 0.45));
  },
];

/** Two shelves, each twice as long as it is high. */
const SHEET = 1024;

const books: Paint = (p, color, color2, color3) => {
  const r = p.r, wood = color2 ?? lch(0.5, 0.075, 55), gold = color3 ?? lch(0.82, 0.12, 85), L = lum(color), C = Math.max(0.05, chroma(color)), h = hue(color), back = shade(wood, 0.52, 0.78);
  p.ground(back);
  for (let k = 0; k < 8; k++) p.stripe(k * 128 + 70, 60, true, 1); p.fill(shade(wood, 0.45, 0.78)); // the boards of the back panel

  const other = (dh: number, dl: number, k: number): Hex => lch(Math.min(0.8, Math.max(0.28, L + dl)), C * k, h + dh);
  const covers = [color, color, other(24, 0.05, 0.95), other(-28, -0.05, 0.9), shade(color, 0.24), other(170, -0.03, 0.62), other(125, 0.02, 0.6), other(-120, -0.08, 0.7), lch(0.84, 0.055, 82), other(190, -0.2, 0.5)];
  const N = 80, hues = p.deal(covers, N), titles = r.shuffle([...TITLES]), toys = r.shuffle([...KNICKKNACKS]), marks = p.deal<Motif>(['paw', 'fish', 'star', 'moon', 'bone', 'ankh', 'heart', 'sit', 'leaf', 'sun', 'udjat', 'bell'], N);
  const styles = p.deal<Style>(['title', 'bands', 'title', 'label', 'plain', 'title', 'stripes'], N);
  let nth = 0;
  const bind = (style?: Style): Binding => { const i = nth++ % N, cover = hues[i], t = hues[(i + 3) % N], trim = Math.abs(lum(t) - lum(cover)) + 0.6 * Math.abs(chroma(t) - chroma(cover)) > 0.09 ? t : shade(cover, 0.4); return { cover, trim: lum(cover) > 0.72 ? shade(trim, lum(trim) > 0.6 ? 0.45 : 0.1) : trim, gold, style: style ?? styles[i], title: titles[i % titles.length], emblem: marks[i] }; };

  // a shelf is a set, a leaning book, a stack with something on it, whatever else was put there, and single volumes between them
  type Item = { w: number; draw: (x: number, y: number, w: number) => void };
  const single = (): Item => { const b = bind(), w = b.style === 'plain' ? r.range(20, 30) : b.style === 'title' ? r.range(34, 50) : r.range(32, 46), t = r.range(338, 432); return { w, draw: (x, y, q) => volume(p, x + 1, y, q - 2.4, t, b) }; };
  const set = (n: number): Item => { const b = bind('bands'), t = r.range(368, 420); return { w: n * 35, draw: (x, y, q) => { for (let k = 0; k < n; k++) volume(p, x + 1 + (k * q) / n, y, q / n - 2.4, t + (k === 1 ? 1.5 : 0), { ...b, volume: k + 1 }); } }; };
  const lean = (): Item => { const b = bind('title'), t = r.range(330, 372), a = r.range(0.09, 0.13); return { w: 38 + Math.sin(a) * t, draw: (x, y, q) => p.at(x + q - 40, y, 380, -a, 1, () => volume(p, 0, 0, 37, t, b)) }; };
  const tome = (): Item => { const b = bind('tome'); return { w: 66, draw: (x, y, q) => volume(p, x + 1, y, q - 2.4, 396, { ...b, cover: covers[8], trim: shade(color, 0.3) }) }; };
  const toy = (x: number, y: number, k: number): void => { const t = toys.pop(); if (t) p.at(x, y, 170, 0, k, () => t(p, inkOf(back, 0.3), gold, color)); };
  const nook = (): Item => ({ w: 128, draw: (x, y, q) => toy(x + q / 2, y, 1.2) }); // kept free on purpose
  const pile = (): Item => {
    const bs = Array.from({ length: r.int(3, 5) }, (_, i) => ({ b: bind(i === 1 ? 'plain' : 'title'), l: r.range(116, 136), t: r.range(29, 38), o: r.range(-4, 4) }));
    return { w: 140, draw: (x, y, q) => { let top = y; for (const { b, l, t, o } of bs) { top -= t; p.at(x + (q - l) / 2 + o, top, 200, Math.PI / 2, 1, () => volume(p, 0, 0, t - 1.5, l, b, true)); } toy(x + q / 2, top - 2, 1.24); } };
  };

  const plans = [[set(r.int(3, 5)), pile(), tome(), lean()], [pile(), set(r.int(2, 4)), nook(), lean(), tome()]], signs = r.shuffle(['A - C', 'NAPS', 'FISH', 'MICE', 'D - F', 'BIRDS', 'SHH!', 'TALES']);
  plans.forEach((plan, k) => {
    const floor = k * 512, base = floor + 470;
    p.stripe(floor, 18, false, 2).fill(shade(back, 0.4)); for (let x = 4; x < SHEET; x += 9) p.line(x, floor + 14, x - 5, floor + r.range(26, 44), { w: 4.2, taper: 16, tip: 0.1 }); p.fill(shade(back, 0.4)); // shadow of the board above
    r.shuffle(plan);
    const items: Item[] = []; let total = plan.reduce((a, i) => a + i.w, 0);
    // two to four volumes before every special piece, then whatever still fits
    for (const it of plan) { for (let n = r.int(2, 4); n > 0 && total < SHEET - 40; n--) { const e = single(); items.push(e); total += e.w; } items.push(it); }
    while (total < SHEET - 22) { const e = single(); items.push(e); total += e.w; }
    let x = r.range(0, SHEET); const fit = SHEET / total;
    for (const it of items) { it.draw(x, base, it.w * fit); x += it.w * fit; }

    // the board itself, with brass labels
    p.stripe(base - 1, 43, false, 0.8).fill(wood); p.stripe(base + 9, 9, false, 1.4).fill(tint(wood, 0.08)); p.stripe(floor + 501, 11, false, 1).fill(shade(wood, 0.24));
    grain(p, 0, base + 6, SHEET, 28, shade(wood, 0.26), { n: 5, pen: 1.8, sway: 2, margin: 0 });
    p.across(base + 2.4, { w: 3.6, gap: 0.5, gapLen: 20 }).fill(tint(wood, 0.42)); p.across(base - 1.6, { w: 4, vary: 0.5 }).across(floor + 510.5, { w: 4.4, vary: 0.4 }).fill(shade(back, 0.4));
    for (const bx of [256, 768]) { const u = bx + (k ? 90 : -90); p.area(p.slab(u - 36, base + 7, 72, 27, 5, 0.8)).fill(shade(wood, 0.6)); p.area(p.slab(u - 33, base + 9, 66, 22, 4, 0.8)).fill(gold); p.area(p.slab(u - 27, base + 13, 54, 14, 2, 0.6)).fill(lch(0.94, 0.03, 88)); letters(p, signs.pop() ?? '', u, base + 15.5, 9, { color: shade(back, 0.2), align: 'center', wonk: 0.2 }); }
  });
};

export const library = { books: { paint: books, sheet: SHEET, detail: 2, reshuffle: true } } satisfies Family;
