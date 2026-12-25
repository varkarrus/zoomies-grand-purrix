// Hand-cut panels. `plate(el, ...)` puts an inked shape behind an element, cut to the element's real size: corners a little
// off, outline thicker here than there, a hard shadow, halftone if asked. Colours come from CSS variables on the element:
//   --fill, --ink, --drop (shadow), --tone (halftone dots)
import { Rng } from '../core/rng.ts';

export type Edge = 't' | 'r' | 'b' | 'l';
export interface PlateOptions {
  seed?: number;
  cut?: number; // how crooked the corners are (rem)
  r?: number; // corner radius (rem)
  ink?: number; // outline (rem), 0 = none
  drop?: [number, number] | null; // hard shadow offset (rem)
  slant?: number; // pushes the top edge sideways (rem): speed
  torn?: Edge[]; // edges ripped instead of cut
  core?: string; // colour of the paper's inside, showing along the rip
  tail?: Edge[]; // swallow-tail ends, for ribbons
  tone?: number; // rows of halftone dots rising from the bottom edge
}

type Pt = [number, number, number];
const f = (v: number): string => String(Math.round(v * 10) / 10);

/** Closed outline with a radius per corner. */
function outline(pts: Pt[]): string {
  let d = '';
  for (let i = 0, c = pts.length; i < c; i++) {
    const [ax, ay] = pts[(i + c - 1) % c], [x, y, r] = pts[i], [bx, by] = pts[(i + 1) % c];
    const la = Math.hypot(ax - x, ay - y) || 1, lb = Math.hypot(bx - x, by - y) || 1;
    const ka = Math.min(r, la * 0.5) / la, kb = Math.min(r, lb * 0.5) / lb;
    d += `${i ? 'L' : 'M'}${f(x + (ax - x) * ka)} ${f(y + (ay - y) * ka)}Q${f(x)} ${f(y)} ${f(x + (bx - x) * kb)} ${f(y + (by - y) * kb)}`;
  }
  return d + 'Z';
}

function draw(svg: SVGSVGElement, w: number, h: number, rem: number, o: PlateOptions): void {
  const rng = new Rng((o.seed ?? 1) * 7919 + 13);
  const cut = (o.cut ?? 0.28) * rem, r = (o.r ?? 0.9) * rem, ink = (o.ink ?? 0.3) * rem, slant = (o.slant ?? 0) * rem;
  const j = (): number => rng.range(-1, 1) * cut;
  // corners clockwise from the top left, then the points along each edge
  const base: [number, number][] = [[slant * 0.5 + j(), j()], [w + slant * 0.5 + j(), j()], [w - slant * 0.5 + j(), h + j()], [-slant * 0.5 + j(), h + j()]];
  const grow = base.map(() => ink * rng.range(0.78, 1.32));
  const names: Edge[] = ['t', 'r', 'b', 'l'];
  const ring = (out: boolean, seed: number): string => {
    const rr = new Rng(seed), pts: Pt[] = [];
    const corner = base.map(([x, y], i): [number, number] => {
      const g = out ? grow[i] : 0;
      return [x + (i === 0 || i === 3 ? -g : g), y + (i < 2 ? -g : g)];
    });
    for (let e = 0; e < 4; e++) {
      const [ax, ay] = corner[e], [bx, by] = corner[(e + 1) % 4], dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
      const nx = dy / len, ny = -dx / len; // outward for a clockwise ring in screen space
      const ripped = o.torn?.includes(names[e]), rippedBefore = o.torn?.includes(names[(e + 3) % 4]);
      pts.push([ax, ay, ripped || rippedBefore ? 0.15 * rem : (out ? r + ink * 0.6 : r)]);
      if (ripped) {
        // Long lazy stretches, sudden little bites.
        let at = 0, level = 0;
        while (true) {
          const calm = rr.range(0, 1) > 0.45;
          at += rem * (calm ? rr.range(0.7, 2.1) : rr.range(0.22, 0.55));
          if (at > len - 0.4 * rem) break;
          level = calm ? level * 0.4 + rr.range(-0.12, 0.12) : rr.range(-0.3, 0.34);
          const t = at / len, push = level * rem;
          pts.push([ax + dx * t + nx * push, ay + dy * t + ny * push, (calm ? 0.35 : 0.06) * rem]);
        }
      } else if (o.tail?.includes(names[e])) {
        const depth = Math.min(len * 0.34, 1.3 * rem);
        pts.push([ax + dx * 0.5 - nx * depth, ay + dy * 0.5 - ny * depth, 0.2 * rem]);
      } else if (len > 5 * rem) {
        // scissors never run perfectly straight
        const t = rr.range(0.35, 0.65), push = rr.range(-0.32, 0.32) * cut;
        pts.push([ax + dx * t + nx * push, ay + dy * t + ny * push, len * 0.3]);
      }
    }
    return outline(pts);
  };
  const seed = (o.seed ?? 1) * 31 + 7, inner = ring(false, seed), outer = ink > 0 ? ring(true, seed) : inner;
  let s = '';
  if (o.drop !== null) { const [dx, dy] = o.drop ?? [0.28, 0.42]; s += `<path class="pl-s" d="${outer}" transform="translate(${f(dx * rem)} ${f(dy * rem)})"/>`; }
  if (ink > 0) s += `<path class="pl-i" d="${outer}"/>`;
  if (o.torn && o.core) s += `<g fill="${o.core}">${o.torn.map((e) => `<path d="${ring(false, seed + 77)}" transform="translate(${e === 'l' ? -0.26 * rem : e === 'r' ? 0.26 * rem : 0} ${e === 't' ? -0.3 * rem : e === 'b' ? 0.3 * rem : 0})"/>`).join('')}</g>`;
  s += `<path class="pl-f" d="${inner}"/>`;
  if (o.tone) {
    const u = 0.56 * rem, rows = o.tone, hh = rows * u, id = `pt${(o.seed ?? 1)}x${Math.round(w)}x${Math.round(h)}`;
    let dots = '';
    for (let i = 0; i < rows * 2; i++) {
      const y = i * u * 0.5, rad = u * 0.42 * Math.pow(i / (rows * 2 - 1), 0.8), x = i % 2 ? u * 0.5 : 0;
      dots += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rad)}"/>${x === 0 ? `<circle cx="${f(u)}" cy="${f(y)}" r="${f(rad)}"/>` : ''}`;
    }
    s += `<pattern id="${id}" width="${f(u)}" height="${f(hh)}" patternUnits="userSpaceOnUse" patternTransform="translate(0 ${f(h - hh + 0.1 * rem)})"><g class="pl-d">${dots}</g></pattern><clipPath id="${id}c"><rect x="${f(-rem)}" y="${f(h - hh + 0.1 * rem)}" width="${f(w + 2 * rem)}" height="${f(hh + rem)}"/></clipPath><path d="${inner}" fill="url(#${id})" clip-path="url(#${id}c)"/>`;
  }
  svg.setAttribute('viewBox', `0 0 ${f(w)} ${f(h)}`);
  svg.innerHTML = s;
}

const plates = new WeakMap<Element, { svg: SVGSVGElement; o: PlateOptions; w: number; h: number }>();
let observer: ResizeObserver | null = null;

function watch(): ResizeObserver {
  observer ??= new ResizeObserver((entries) => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    for (const e of entries) {
      const p = plates.get(e.target);
      const t = e.target as HTMLElement, w = t.offsetWidth, h = t.offsetHeight;
      if (!p || !w || !h || (p.w === w && p.h === h)) continue;
      p.w = w; p.h = h;
      draw(p.svg, w, h, rem, p.o);
    }
  });
  return observer;
}

let autoSeed = 0;

/** Gives `el` an inked, hand-cut background. Returns `el`. */
export function plate<T extends HTMLElement>(el: T, o: PlateOptions = {}): T {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'plate');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  el.prepend(svg);
  el.classList.add('has-plate');
  plates.set(el, { svg, o: { seed: ++autoSeed, ...o }, w: 0, h: 0 });
  watch().observe(el, { box: 'border-box' });
  return el;
}

/** Real halftone (dots that shrink) as a CSS image: `rows` of dots fading upward, repeating sideways. */
export function halftone(rows: number, color: string): string {
  const u = 20, h = rows * u;
  let s = '';
  for (let i = 0; i < rows * 2; i++) {
    const y = i * u / 2, rad = f(u * 0.43 * Math.pow(i / (rows * 2 - 1), 0.75));
    s += i % 2 ? `<circle cx='10' cy='${y}' r='${rad}'/>` : `<circle cx='0' cy='${y}' r='${rad}'/><circle cx='20' cy='${y}' r='${rad}'/>`;
  }
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="${u}" height="${h}" fill="${color}">${s}</svg>`);
}

/** Markup as a CSS image that survives any kind of quoting around it. */
export const svgUrl = (markup: string): string => `url(data:image/svg+xml,${encodeURIComponent(markup).replace(/['()]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)})`;
