// The route as a hand-inked loop, tinted by height, with the racers as tiny cat heads. The line is painted once on a canvas;
// only the heads move, and they move by transform alone.
import { catById } from '../cats/roster.ts';
import type { Hex, HudState } from '../core/types.ts';
import { el } from './dom.ts';
import { INK } from './icons.ts';
import { catColor, mix } from './portrait.ts';

type P3 = { x: number; y: number; z: number };
export interface MapRoute { route: readonly P3[]; colors: readonly [Hex, Hex, Hex]; mirror: boolean; others: readonly (readonly P3[])[]; /** Golden dots. */ marks?: readonly P3[]; /** The line does not go on from these points to the next ones (portals). */ breaks?: readonly number[]; /** It does not come back to where it began. */ open?: boolean }

const HEAD = 'M4 9L5.500 1.500L10.500 5.500H13.500L18.500 1.500L20 9C22.500 17 18 21.500 12 21.500S1.500 17 4 9Z';

/** Where a far away piece of road really is, and how far the map moves it. */
interface Isle { x0: number; x1: number; z0: number; z1: number; dx: number; dz: number }
/** Some roads go on in another place altogether (a museum, and through its clock the Stone Age). Drawn where they are, both would be tiny: the smaller piece moves up to the larger one, so that the road goes on about where it stopped. */
function apart(route: readonly P3[], breaks: readonly number[]): Isle[] {
  let from = 0; const parts = [...breaks.filter((b) => b < route.length - 1), route.length - 1].map((to) => { const p = { from, to, x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity }; for (let i = from; i <= to; i++) { const { x, z } = route[i]; p.x0 = Math.min(p.x0, x); p.x1 = Math.max(p.x1, x); p.z0 = Math.min(p.z0, z); p.z1 = Math.max(p.z1, z); } from = to + 1; return p; });
  const big = parts.reduce((a, b) => (b.to - b.from > a.to - a.from ? b : a)), all = { ...big }, span = Math.max(big.x1 - big.x0, big.z1 - big.z0), gap = span * 0.1, isles: Isle[] = [];
  for (const p of parts) {
    const far = Math.max(p.x0 - big.x1, big.x0 - p.x1, p.z0 - big.z1, big.z0 - p.z1); if (p === big || far < span * 0.3) continue;
    const w = p.x1 - p.x0, d = p.z1 - p.z0, beside = Math.max(all.x1 - all.x0 + gap + w, all.z1 - all.z0, d) <= Math.max(all.z1 - all.z0 + gap + d, all.x1 - all.x0, w), before = p.to < big.from, a = route[before ? p.to : p.from], b = route[before ? big.from : big.to];
    const within = (v: number, lo: number, hi: number): number => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v)));
    const dx = beside ? (p.x0 + p.x1 > big.x0 + big.x1 ? all.x1 + gap - p.x0 : all.x0 - gap - p.x1) : within(b.x - a.x, big.x0 - p.x0, big.x1 - p.x1), dz = beside ? within(b.z - a.z, big.z0 - p.z0, big.z1 - p.z1) : p.z0 + p.z1 > big.z0 + big.z1 ? all.z1 + gap - p.z0 : all.z0 - gap - p.z1, m = Math.min(60, far * 0.4);
    isles.push({ x0: p.x0 - m, x1: p.x1 + m, z0: p.z0 - m, z1: p.z1 + m, dx, dz }); all.x0 = Math.min(all.x0, p.x0 + dx); all.x1 = Math.max(all.x1, p.x1 + dx); all.z0 = Math.min(all.z0, p.z0 + dz); all.z1 = Math.max(all.z1, p.z1 + dz);
  }
  return isles;
}

export class MiniMap {
  readonly el: HTMLElement;
  private canvas = document.createElement('canvas');
  private pips: HTMLElement[] = []; private pals = new Set<number>();
  private last: { u: number; v: number; x: number; y: number; z: number }[] = [];
  private project: ((x: number, z: number) => void) | null = null; // leaves its answer in `u` and `v`, 0..1 of the box
  private u = 0;
  private v = 0;
  private size = 0;

  /** `mine`: racer indices that get a player colour. `own`: the one this map belongs to, if it is not everybody's; the others on the sofa are smaller then. */
  constructor(cats: readonly string[], mine: readonly number[], colors: readonly string[], own = -1) {
    this.el = el('div.map', null, this.canvas);
    cats.forEach((id, i) => {
      const p = mine.indexOf(i), pal = p >= 0 && own >= 0 && i !== own, me = p >= 0 && !pal, c = pal ? colors[p] : catColor(catById(id)); if (pal) this.pals.add(i);
      const pip = el(`div.pip${me ? '.me' : pal ? '.pal' : ''}`, { html: `<svg viewBox="0 0 24 24">${me ? `<path d="${HEAD}" fill="#fff" stroke="#fff" stroke-width="7.500" stroke-linejoin="round"/><path d="${HEAD}" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="${HEAD}" fill="${colors[p]}"/>` : `<path d="${HEAD}" fill="${c}" stroke="${INK}" stroke-width="3.400" stroke-linejoin="round"/>`}</svg>` });
      pip.style.opacity = '0';
      this.pips.push(pip);
      this.last.push({ u: NaN, v: NaN, x: NaN, y: NaN, z: -1 });
      this.el.appendChild(pip);
    });
  }

  private away = new Set<number>();
  private guests: number[] = [];
  /** Cats who are not in the race: ghosts, and whoever one is chasing. Always the same list, or an empty place where one is gone. */
  phantoms(list: readonly ({ x: number; z: number; color: string } | null)[]): void {
    if (!this.project) return;
    list.forEach((g, k) => {
      let i = this.guests[k]; if (i === undefined) {
        if (!g) return; i = this.guests[k] = this.pips.length; const pip = el('div.pip.gone', { html: `<svg viewBox="0 0 24 24"><path d="${HEAD}" fill="${g.color}" stroke="${INK}" stroke-width="3.400" stroke-linejoin="round"/></svg>` });
        pip.style.zIndex = '30'; this.pips.push(pip); this.last.push({ u: NaN, v: NaN, x: NaN, y: NaN, z: 30 }); this.el.appendChild(pip);
      }
      this.pips[i].style.visibility = g ? 'visible' : 'hidden'; if (g) { this.project!(g.x, g.z); this.put(i, this.u, this.v); }
    });
  }

  /** Paints the route. Call again when the box changes size. */
  draw(r: MapRoute | null): void {
    const box = this.el.clientWidth;
    this.size = box;
    if (!r || r.route.length < 3 || !box) { this.project = null; return; }
    const { route } = r;
    // Seen from above with +Z up the page, +X points left. Quarter turns bring the start direction upwards.
    const a = route[0], b = route[Math.min(route.length - 1, Math.max(2, Math.round(route.length * 0.015)))];
    const dx = -(b.x - a.x), dy = -(b.z - a.z);
    const turn = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 3 : 1) : dy > 0 ? 2 : 0;
    const cos = [1, 0, -1, 0][turn], sin = [0, 1, 0, -1][turn], flip = r.mirror ? -1 : 1;
    const isles = r.breaks?.length ? apart(route, r.breaks) : [], spin = (x: number, z: number): void => { for (const q of isles) if (x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1) { x += q.dx; z += q.dz; break; } this.u = (-x * cos + z * sin) * flip; this.v = -x * sin - z * cos; };
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, h0 = Infinity, h1 = -Infinity;
    for (const line of [route, ...r.others]) for (const p of line) {
      spin(p.x, p.z);
      x0 = Math.min(x0, this.u); x1 = Math.max(x1, this.u); y0 = Math.min(y0, this.v); y1 = Math.max(y1, this.v); h0 = Math.min(h0, p.y); h1 = Math.max(h1, p.y);
    }
    const span = Math.max(x1 - x0, y1 - y0, 1), pad = 0.075, k = (1 - pad * 2) / span;
    // Sits in the lower right corner of its box, like everything on that side of the screen.
    const ox = 1 - pad - (x1 - x0) * k, oy = 1 - pad - (y1 - y0) * k;
    const project = this.project = (x, z) => { spin(x, z); this.u = ox + (this.u - x0) * k; this.v = oy + (this.v - y0) * k; };
    const flat = (p: P3): [number, number] => { project(p.x, p.z); return [this.u, this.v]; };

    const dpr = Math.min(2, devicePixelRatio || 1), c = this.canvas.getContext('2d') as CanvasRenderingContext2D, s = box * dpr;
    this.canvas.width = this.canvas.height = Math.round(s);
    c.scale(s, s);
    c.lineJoin = c.lineCap = 'round';
    const pts = route.map(flat), wobble = (i: number): number => 1 + 0.16 * Math.sin(i * 0.37) + 0.1 * Math.sin(i * 0.91 + 2);
    const cut = new Set(r.breaks), whole = !r.open; const trace = (list: [number, number][], closed: boolean): void => { c.beginPath(); list.forEach(([x, y], i) => (i && !(closed && cut.has(i - 1)) ? c.lineTo(x, y) : c.moveTo(x, y))); if (closed && whole) { if (cut.size) c.lineTo(...list[0]); else c.closePath(); } };
    const joined = (i: number, d: number): boolean => { if (!whole && i + d >= pts.length) return false; for (let k = i; k < i + d; k++) if (cut.has(k % pts.length)) return false; return true; };
    for (const o of r.others) {
      trace(o.map(flat), false); c.strokeStyle = INK; c.lineWidth = 0.03; c.stroke();
      c.setLineDash([0.012, 0.026]); c.strokeStyle = '#d9ccf5'; c.lineWidth = 0.013; c.stroke(); c.setLineDash([]);
    }
    trace(pts, true); c.strokeStyle = 'rgba(20,12,36,.45)'; c.lineWidth = 0.072; c.save(); c.translate(0.01, 0.016); c.stroke(); c.restore();
    trace(pts, true); c.strokeStyle = INK; c.lineWidth = 0.066; c.stroke();
    // Low stretches first, so that bridges cross over what they cross over.
    const step = Math.max(1, Math.floor(pts.length / 260)), bits: number[] = [];
    for (let i = 0; i < pts.length; i += step) bits.push(i);
    bits.sort((i, j) => route[i].y - route[j].y);
    const low = mix(r.colors[1], '#2a1f3d', 0.28), high = '#fff6e4';
    for (const i of bits) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + step) % pts.length], [mx, my] = joined(i, step * 2) ? pts[(i + step * 2) % pts.length] : pts[(i + step) % pts.length]; if (!joined(i, step)) continue;
      c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.lineTo((bx + mx) / 2, (by + my) / 2);
      c.strokeStyle = INK; c.lineWidth = 0.06 * wobble(i); c.stroke();
    }
    for (const i of bits) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + step) % pts.length], t = h1 - h0 < 3 ? 0.75 : (route[i].y - h0) / (h1 - h0); if (!joined(i, step)) continue;
      c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by);
      c.strokeStyle = t < 0.5 ? mix(low, r.colors[1], t * 2) : mix(r.colors[1], high, t * 2 - 1); c.lineWidth = 0.034 * wobble(i); c.stroke();
    }
    for (const m of r.marks ?? []) { const [mx, my] = flat(m); c.beginPath(); c.arc(mx, my, 0.033, 0, 7); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(mx, my, 0.021, 0, 7); c.fillStyle = '#ffd23f'; c.fill(); }
    // Start line
    const [sx, sy] = pts[0], [tx, ty] = pts[Math.min(pts.length - 1, 3)], l = Math.hypot(tx - sx, ty - sy) || 1;
    c.save(); c.translate(sx, sy); c.rotate(Math.atan2((ty - sy) / l, (tx - sx) / l));
    c.fillStyle = INK; c.fillRect(-0.02, -0.055, 0.04, 0.11);
    for (let i = 0; i < 8; i++) { c.fillStyle = (i + (i >> 2)) % 2 ? '#fff' : INK; c.fillRect(i < 4 ? -0.012 : 0, -0.046 + (i % 4) * 0.023, 0.012, 0.023); }
    c.restore();
    this.last.forEach((p, i) => { if (!Number.isNaN(p.u)) this.put(i, p.u, p.v); }); // also when nobody is moving
  }

  private put(i: number, u: number, v: number): void {
    const old = this.last[i], pip = this.pips[i], far = u < -0.15 || u > 1.15 || v < -0.15 || v > 1.15; if (far !== this.away.has(i)) { if (far) this.away.add(i); else this.away.delete(i); pip.classList.toggle('gone', far); } /* in another place altogether */ const x = Math.round(u * this.size * 4) / 4, y = Math.round(v * this.size * 4) / 4;
    if (Number.isNaN(old.u)) pip.style.opacity = '1';
    old.u = u; old.v = v;
    if (x === old.x && y === old.y) return;
    old.x = x; old.y = y;
    pip.style.transform = `translate(${x}px, ${y}px)`;
  }

  update(dots: HudState['dots']): void {
    if (!this.project) return;
    for (const d of dots) {
      const pip = this.pips[d.cat], old = this.last[d.cat];
      if (!pip) continue;
      this.project(d.x, d.z);
      this.put(d.cat, this.u, this.v);
      const z = d.me ? 40 : this.pals.has(d.cat) ? 30 : 20 - d.place;
      if (z !== old.z) { old.z = z; pip.style.zIndex = String(z); }
    }
  }
}
