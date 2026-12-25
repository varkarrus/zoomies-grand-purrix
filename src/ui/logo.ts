// ZOOMIES! drawn letter by letter: a tabby-striped word caught mid-sprint. The two O's are the eyes of the cat it really is
// (they follow whatever you point at), the Z has the tail.
import { el } from './dom.ts';

type Pt = [x: number, y: number, r?: number];

const INK = '#2a1f3d', CREAM = '#fff6e4';
const n = (v: number): string => String(Math.round(v * 10) / 10);

/** A closed polygon with every corner rounded by its own radius: letters cut from thick card. */
function cut(pts: Pt[], warp: (x: number, y: number) => [number, number]): string {
  let d = '';
  const c = pts.length;
  for (let i = 0; i < c; i++) {
    const [ax, ay] = pts[(i + c - 1) % c], [bx, by, r = 9] = pts[i], [cx, cy] = pts[(i + 1) % c];
    const la = Math.hypot(ax - bx, ay - by), lc = Math.hypot(cx - bx, cy - by);
    const ra = Math.min(r, la * 0.48) / la, rc = Math.min(r, lc * 0.48) / lc;
    const p = warp(bx + (ax - bx) * ra, by + (ay - by) * ra), q = warp(bx, by), s = warp(bx + (cx - bx) * rc, by + (cy - by) * rc);
    d += `${i ? 'L' : 'M'}${n(p[0])} ${n(p[1])}Q${n(q[0])} ${n(q[1])} ${n(s[0])} ${n(s[1])}`;
  }
  return d + 'Z';
}

function ring(rx: number, ry: number, cx: number, cy: number, warp: (x: number, y: number) => [number, number]): string {
  const pts: Pt[] = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 30]); }
  return cut(pts, warp);
}

// Letter shapes: x to the right, y from 0 (baseline) up to about -100.
const Z: Pt[] = [[3, -101, 13], [104, -106, 13], [108, -66, 9], [60, -35, 5], [107, -38, 11], [112, 1, 13], [-6, 3, 13], [-9, -36, 9], [42, -68, 5], [0, -66, 11]];
const M: Pt[] = [[-3, 1, 12], [8, -101, 14], [45, -102, 13], [64, -60, 5], [85, -103, 13], [122, -101, 14], [130, 1, 12], [94, 2, 11], [90, -44, 5], [76, -9, 11], [54, -9, 11], [40, -44, 5], [35, 2, 11]];
const I: Pt[] = [[-1, 1, 12], [3, -101, 13], [43, -102, 13], [45, 1, 12]];
const E: Pt[] = [[-1, 1, 13], [3, -101, 14], [86, -103, 12], [88, -71, 11], [45, -70, 4], [45, -64, 4], [78, -65, 10], [79, -37, 10], [44, -37, 4], [44, -31, 4], [90, -33, 11], [92, 2, 13]];
const S: Pt[] = [[0, -103, 32], [86, -105, 12], [89, -72, 11], [47, -71, 4], [47, -64, 4], [94, -66, 27], [96, 3, 33], [-3, 3, 12], [-5, -31, 11], [44, -32, 4], [44, -38, 4], [-1, -36, 27]];
const BANG: Pt[] = [[-3, -112, 16], [46, -115, 16], [36, -40, 11], [11, -39, 11]];

// Tabby stripes, as tapered blades reaching in from the edges.
const blade = (x: number, y: number, dx: number, dy: number, w: number): Pt[] => {
  const l = Math.hypot(dx, dy), nx = -dy / l * w, ny = dx / l * w;
  return [[x - nx - dx * 0.15, y - ny - dy * 0.15, 1], [x + dx * 0.5 - nx * 0.75, y + dy * 0.5 - ny * 0.75, 12], [x + dx, y + dy, 1], [x + dx * 0.5 + nx * 0.9, y + dy * 0.5 + ny * 0.9, 12], [x + nx - dx * 0.15, y + ny - dy * 0.15, 1]];
};

interface Letter { pts: Pt[]; x: number; y: number; rot: number; s: number; stripes: Pt[][]; glint: Pt[]; sock?: [from: number, to: number, h: number][]; toes?: number[] }
const LETTERS: Letter[] = [
  { pts: Z, x: 0, y: 2, rot: -3, s: 1.08, stripes: [blade(34, -104, 7, 25, 6), blade(56, -105, 6, 20, 5), blade(77, -106, 5, 25, 6), blade(22, -34, 16, -22, 5), blade(92, -78, -18, 5, 5)],
    glint: [[13, -76], [13, -91], [27, -92]], sock: [[-14, 122, 17]], toes: [22, 38, 76, 92] },
  { pts: M, x: 366, y: 2, rot: 2, s: 1.09, stripes: [blade(4, -76, 24, 5, 5), blade(1, -54, 21, 3, 5), blade(126, -76, -24, 5, 5), blade(127, -54, -21, 3, 5), blade(65, -62, 0, 22, 5)],
    glint: [[17, -80], [19, -91], [31, -92]], sock: [[-10, 48, 19], [82, 140, 19]], toes: [10, 23, 105, 118] },
  { pts: I, x: 512, y: 6, rot: -2, s: 1.04, stripes: [blade(0, -74, 23, 5, 5.5), blade(46, -58, -21, 5, 5), blade(-1, -38, 22, 4, 5.5)],
    glint: [[12, -80], [13, -91], [25, -92]], sock: [[-10, 60, 18]], toes: [15, 29] },
  { pts: E, x: 564, y: 0, rot: 1.5, s: 1.09, stripes: [blade(0, -80, 23, 4, 5), blade(0, -50, 21, 0, 5), blade(62, -104, 3, 20, 5), blade(44, -104, 3, 15, 4.5), blade(82, -50, -18, 1, 4.5)],
    glint: [[13, -80], [14, -92], [27, -92]], sock: [[-10, 104, 16]], toes: [18, 32, 64, 78] },
  { pts: S, x: 663, y: 6, rot: -2.5, s: 1.13, stripes: [blade(42, -106, 5, 23, 5.5), blade(63, -106, 5, 19, 5), blade(98, -42, -25, 3, 5.5), blade(1, -56, 22, -4, 5)],
    glint: [[11, -70], [12, -84], [24, -93]], sock: [[-14, 110, 16]], toes: [22, 38, 66] },
  { pts: BANG, x: 786, y: -6, rot: 8, s: 1.22, stripes: [blade(0, -88, 21, 5, 5), blade(43, -74, -19, 5, 5), blade(7, -56, 16, 4, 4.5)], glint: [[9, -92], [9, -103], [20, -104]] },
];
const EYES = [{ x: 174, y: -52, rx: 65, ry: 59 }, { x: 299, y: -57, rx: 67, ry: 61 }];

/** Letters lean into the sprint and grow a little toward the front of the word. */
const lean = (x: number, y: number): [number, number] => {
  const grow = 0.96 + 0.15 * (x / 800);
  return [x - y * 0.2, y * grow - x * 0.012];
};
const place = (l: { x: number; y: number; rot: number; s: number }) => (x: number, y: number): [number, number] => {
  const a = l.rot * Math.PI / 180, cx = 50, cy = -50;
  const u = (x - cx) * l.s, v = (y - cy) * l.s;
  return lean(l.x + cx + u * Math.cos(a) - v * Math.sin(a), l.y + cy + u * Math.sin(a) + v * Math.cos(a));
};

let serial = 0;

export class Logo {
  readonly root: HTMLElement;
  private tail: SVGPathElement;
  private tailStripes: SVGPathElement;
  private pupils: SVGGElement[];
  private lids: SVGPathElement[];
  private svg: SVGSVGElement;
  private look: [number, number] = [0, 0];
  private aim: [number, number] = [0, 0];
  private wide = 0.42;
  private wideAim = 0.42;
  private t = 0;
  private blink = 2.5;
  /** Nobody is playing, so the cat may as well sleep. */
  asleep = false;
  private lids01 = 0; // how far the eyes have fallen shut

  constructor() {
    const id = `lg${serial++}-`;
    const shapes = LETTERS.map((l) => cut(l.pts, place(l)));
    const rings = EYES.map((e) => ring(e.rx, e.ry, e.x, e.y, lean));
    const ears = [
      cut([[118, -80, 6], [98, -153, 12], [196, -106, 8]], lean),
      cut([[270, -108, 8], [364, -166, 12], [360, -84, 6]], lean),
    ];
    const earsIn = [
      cut([[131, -100, 4], [114, -136, 7], [166, -110, 6]], lean),
      cut([[306, -116, 6], [352, -147, 7], [349, -106, 4]], lean),
    ];
    // The dot of the exclamation mark is a paw print.
    const bang = place(LETTERS[5]);
    const dot = [ring(16.5, 13, 21, -10, bang), ring(6, 7.4, 1, -22, bang), ring(6.2, 7.8, 13.5, -31, bang), ring(6.2, 7.8, 28.5, -31, bang), ring(6, 7.4, 41, -22, bang)];

    const eye = (i: number): string => {
      const e = EYES[i], [cx, cy] = lean(e.x, e.y), rx = e.rx - 21, ry = (e.ry - 17) * (0.96 + 0.15 * e.x / 800);
      return `<g transform="translate(${n(cx)} ${n(cy)}) skewX(-9)">
        <clipPath id="${id}e${i}"><ellipse rx="${n(rx)}" ry="${n(ry)}"/></clipPath>
        <ellipse rx="${n(rx + 7)}" ry="${n(ry + 7)}" fill="${INK}"/>
        <g clip-path="url(#${id}e${i})">
          <rect x="-70" y="-70" width="140" height="140" fill="#9bd83a"/>
          <ellipse cx="4" cy="11" rx="${n(rx * 0.94)}" ry="${n(ry * 0.8)}" fill="#e6f56c"/>
          <g class="pupil"><path d="M0-40C11-24 15-12 15 0S11 24 0 40C-11 24-15 12-15 0S-11-24 0-40Z" fill="${INK}"/></g>
          <path d="M-60-60H60V${n(-ry * 0.5)}Q0 ${n(-ry * 0.92)}-60 ${n(-ry * 0.5)}Z" fill="${INK}" opacity=".24"/>
          <ellipse cx="${n(-rx * 0.4)}" cy="${n(-ry * 0.4)}" rx="9" ry="11.5" fill="#fff" transform="rotate(20)"/>
          <circle cx="${n(rx * 0.44)}" cy="${n(ry * 0.46)}" r="4.5" fill="#fff"/>
          <path class="lid" d="M-80-160H80V-64Q0-42-80-64Z" fill="#ff9a2b" stroke="${INK}" stroke-width="7"/>
        </g>
      </g>`;
    };

    const [nx, ny] = lean(238, -12);
    const nose = `<g transform="translate(${n(nx)} ${n(ny)})" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round"><path d="M-15-9Q0-15 15-9Q13 5 0 10Q-13 5-15-9Z" fill="#ff7f8f" stroke-width="7"/></g>`;

    /** A speed line: fat at the word, a hair at the far end. */
    const streak = (x: number, y: number, l: number, w: number): string =>
      `<path d="M${n(x + w * 1.6)} ${y}Q${n(x - w * 0.4)} ${n(y - w * 0.62)} ${n(x - l * 0.35)} ${n(y - w * 0.4)}L${x - l} ${y}L${n(x - l * 0.35)} ${n(y + w * 0.4)}Q${n(x - w * 0.4)} ${n(y + w * 0.62)} ${n(x + w * 1.6)} ${y}Z"/>`;
    const streaks = streak(-22, -44, 132, 17) + streak(-30, -13, 196, 24) + streak(-8, 17, 120, 15) + streak(196, 40, 250, 22) + streak(120, 62, 130, 14);

    /** Cream socks with a furry hem. */
    const sock = (from: number, to: number, h: number, w: (x: number, y: number) => [number, number]): string => {
      const teeth = Math.round((to - from) / 11), pts: Pt[] = [[from, 20, 1]];
      for (let i = 0; i <= teeth * 2; i++) pts.push([from + (to - from) * i / (teeth * 2), i % 2 ? -h - 6 : -h + 2, i % 2 ? 1 : 3]);
      pts.push([to, 20, 1]);
      return `<path d="${cut(pts, w)}" fill="#fff0d6"/>`;
    };
    const line = (pts: Pt[], w: (x: number, y: number) => [number, number]): string => {
      const q = pts.map((p) => w(p[0], p[1]));
      return `M${n(q[0][0])} ${n(q[0][1])}` + (q.length === 3 ? `Q${n(q[1][0])} ${n(q[1][1])} ${n(q[2][0])} ${n(q[2][1])}` : `L${n(q[1][0])} ${n(q[1][1])}`);
    };
    const letterArt = LETTERS.map((l, i) => {
      const w = place(l), d = shapes[i];
      return `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/>
        <clipPath id="${id}l${i}"><path d="${d}"/></clipPath><g clip-path="url(#${id}l${i})"><path d="${d}" fill="#e8641b"/>
        <path d="${d}" fill="#ff9a2b" transform="translate(-6 -6)"/>
        <g fill="#c9430f">${l.stripes.map((s) => `<path d="${cut(s, w)}"/>`).join('')}</g>
        ${(l.sock ?? []).map((k) => sock(k[0], k[1], k[2], w)).join('')}
        ${l.toes ? `<path d="${l.toes.map((x) => line([[x, 6], [x - 0.5, -9]], w)).join('')}" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>` : ''}</g>
        <path d="${line(l.glint, w)}" fill="none" stroke="#ffe3a6" stroke-width="7.5" stroke-linecap="round"/>`;
    }).join('');
    const eyeArt = rings.map((d, i) => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/><path d="${ears[i]}" fill="#ff9a2b"/><path d="${earsIn[i]}" fill="#ff7f8f"/>
        <clipPath id="${id}r${i}"><path d="${d}"/></clipPath><g clip-path="url(#${id}r${i})"><path d="${d}" fill="#e8641b"/><path d="${d}" fill="#ff9a2b" transform="translate(-5 -6)"/></g>${eye(i)}`).join('');

    const title = (paint: string): string => `<text x="6" y="29" font-family="'Bagel Fat One'" font-size="80" ${paint} rotate="-3 2 -2 3 -2 0 2 -3 2 -2 3 -4" dy="0 -3 4 -3 3 0 -3 3 -4 4 -3 2" textLength="484" lengthAdjust="spacingAndGlyphs">GRAND PURRIX</text>`;
    // Chequered end of the ribbon, like a finish flag.
    const flag = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<rect x="${(k % 2) * 17}" y="${-52 + Math.floor(k / 2) * 26}" width="17" height="26" fill="${(k % 2) ^ (Math.floor(k / 2) % 2) ? CREAM : INK}"/>`).join('');
    const band = 'M-74-46L606-56 578-4 610 48-60 52-40 4Z';

    this.root = el('div.logo', {
      html: `<svg viewBox="-222 -236 1130 440" overflow="visible" role="img" aria-label="ZOOMIES! Grand Purrix">
      <defs><path id="${id}t" d=""/><g id="${id}s">${[...shapes, ...rings, ...ears, ...dot].map((d) => `<path d="${d}"/>`).join('')}</g></defs>
      <g transform="rotate(-5 330 -50)">
        <g fill="${CREAM}" stroke="${INK}" stroke-width="6" stroke-linejoin="round">${streaks}</g>
        <g class="logo-sub" transform="translate(268 86) rotate(1)">
          <path d="${band}" transform="translate(8 13)" fill="${INK}" stroke="${INK}" stroke-width="15" stroke-linejoin="round"/>
          <path d="${band}" fill="${INK}" stroke="${INK}" stroke-width="15" stroke-linejoin="round"/>
          <clipPath id="${id}b"><path d="${band}"/></clipPath>
          <g clip-path="url(#${id}b)"><path d="${band}" fill="#d92350"/><path d="${band}" fill="#ff4565" transform="translate(0 -9)"/>
            <g transform="translate(512 0) skewX(-6)">${flag}</g><path d="M509-60L498 60M548-60L537 60" stroke="${INK}" stroke-width="6"/></g>
          ${title(`stroke="${INK}" stroke-width="16" stroke-linejoin="round" fill="${INK}"`)}${title(`fill="${CREAM}"`)}
        </g>
        <g stroke-linejoin="round" stroke-linecap="round">
          <g transform="translate(8 14)" fill="${INK}" stroke="${INK}" stroke-width="40"><use href="#${id}t"/><use href="#${id}s"/></g>
          <g fill="${CREAM}" stroke="${CREAM}" stroke-width="38"><use href="#${id}t"/><use href="#${id}s"/></g>
          <g fill="${INK}" stroke="${INK}" stroke-width="19"><use href="#${id}t"/><use href="#${id}s"/></g>
        </g>
        <use href="#${id}t" fill="#ff9a2b"/><path class="ts" fill="#c9430f"/>
        ${letterArt}${eyeArt}
        ${nose}
        <g class="zz" font-family="'Bagel Fat One'" fill="${CREAM}" stroke="${INK}" stroke-width="13" stroke-linejoin="round" paint-order="stroke"><text x="404" y="-150" font-size="54" style="--i:0">z</text><text x="404" y="-150" font-size="66" style="--i:1">z</text><text x="404" y="-150" font-size="78" style="--i:2">Z</text></g>
        <g fill="#ff7f8f">${dot.map((d) => `<path d="${d}"/>`).join('')}</g>
      </g></svg>`,
    });
    this.svg = this.root.querySelector('svg')!;
    this.tail = this.svg.querySelector(`#${id}t`)!;
    this.tailStripes = this.svg.querySelector('.ts')!;
    this.pupils = [...this.svg.querySelectorAll<SVGGElement>('.pupil')];
    this.lids = [...this.svg.querySelectorAll<SVGPathElement>('.lid')];
    this.update(0);
  }

  /** The eyes turn toward a point on the page (CSS pixels). */
  lookAt(px: number, py: number): void {
    const r = this.svg.getBoundingClientRect();
    if (!r.width) return;
    const dx = (px - (r.left + r.width * 0.41)) / (r.width * 0.4), dy = (py - (r.top + r.height * 0.42)) / (r.width * 0.28);
    const l = Math.hypot(dx, dy) || 1, k = Math.min(1, l) / l;
    this.aim = [dx * k, dy * k];
    // Pupils go wide when something interesting comes close.
    this.wideAim = 0.36 + 0.8 * Math.max(0, 1 - l);
  }
  /** Something happened: saucers, for a moment. */
  startle(): void { this.wide = 1.5; }

  update(dt: number): void {
    this.t += dt;
    const k = 1 - Math.exp(-14 * dt);
    this.look[0] += (this.aim[0] - this.look[0]) * k;
    this.look[1] += (this.aim[1] - this.look[1]) * k;
    this.wide += (this.wideAim - this.wide) * k * 0.6;
    this.blink -= dt;
    if (this.blink < -0.16) this.blink = 2 + ((this.t * 7.3) % 1) * 4;
    if (this.asleep !== this.root.classList.contains('asleep')) { this.root.classList.toggle('asleep', this.asleep); if (!this.asleep) this.startle(); }
    // Nods off slowly, wakes at once.
    this.lids01 += ((this.asleep ? 1 : 0) - this.lids01) * (1 - Math.exp((this.asleep ? -1.3 : -26) * dt));
    const shut = this.blink < 0 ? Math.sin((-this.blink / 0.16) * Math.PI) : 0, peek = Math.max(0, Math.sin(((this.t % 7.5) - 6.4) * Math.PI));
    this.pupils.forEach((p) => p.setAttribute('transform', `translate(${n(this.look[0] * 20)} ${n(this.look[1] * 12)}) scale(${this.wide.toFixed(3)} .94)`));
    // Every now and then one eye checks whether dinner has been served.
    this.lids.forEach((p, i) => p.setAttribute('transform', `translate(0 ${n(Math.max(shut * 104, this.lids01 * (87 - (i ? 0 : 34 * peek))))})`));
    this.drawTail();
  }

  private drawTail(): void {
    // A spine that leaves the Z, dips, then sweeps up into a hook; a wave travels along it toward the tip.
    const N = 18, mid: [number, number, number, number][] = [];
    let x = 36, y = -90, a = Math.PI * 1.1;
    for (let i = 0; i <= N; i++) {
      const s = i / N;
      mid.push([x, y, a, 17.5 - 2.5 * s]);
      a += (s < 0.4 ? -0.085 : 0.62 * (s - 0.4)) + 0.09 * Math.sin(s * 5 - this.t * 4.6) * (0.35 + s);
      x += Math.cos(a) * 12.5; y += Math.sin(a) * 12.5;
    }
    const pts: [number, number][] = [];
    const side = (i: number, k: number): [number, number] => { const [mx, my, ma, w] = mid[i]; return [mx - Math.sin(ma) * w * k, my + Math.cos(ma) * w * k]; };
    for (let i = 0; i <= N; i++) pts.push(side(i, 1));
    const [tx, ty, ta, tw] = mid[N];
    for (const b of [1.05, 0.52, 0, -0.52, -1.05]) pts.push([tx + Math.cos(ta + b) * tw, ty + Math.sin(ta + b) * tw]);
    for (let i = N; i >= 0; i--) pts.push(side(i, -1));
    let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
    for (let i = 1; i < pts.length - 1; i++) d += `Q${n(pts[i][0])} ${n(pts[i][1])} ${n((pts[i][0] + pts[i + 1][0]) / 2)} ${n((pts[i][1] + pts[i + 1][1]) / 2)}`;
    const e = pts[pts.length - 1];
    this.tail.setAttribute('d', d + `L${n(e[0])} ${n(e[1])}Z`);
    let st = '';
    for (const i of [5, 8, 11, 14]) {
      const p = side(i, 1), q = side(i, -1), r = side(i + 1, 1), s = side(i + 1, -1), m = mid[i + 1];
      st += `M${n(p[0])} ${n(p[1])}Q${n(m[0])} ${n(m[1])} ${n(q[0])} ${n(q[1])}L${n(s[0])} ${n(s[1])}Q${n(m[0] + Math.cos(m[2]) * 11)} ${n(m[1] + Math.sin(m[2]) * 11)} ${n(r[0])} ${n(r[1])}Z`;
    }
    this.tailStripes.setAttribute('d', st);
  }
}
