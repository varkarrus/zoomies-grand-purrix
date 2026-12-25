// Drawn lettering and pictures as plain paths, so the same letter can be painted with a brush or bent out of neon tube.
//  * STROKES: a casual sign painter's alphabet, one centre line per stroke. Capitals stand 70 units tall on the baseline (y = 0,
//    y points down as on a canvas), small letters 47, tails reach 20 below.
//  * PIXELS:  a 5 x 7 dot alphabet.
//  * ICONS:   pictures in a 100 x 100 box around the origin.

export type P2 = [number, number];
export const norm = (x: number, y: number): P2 => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };

/** Moves every point of a closed outline inward by d (clockwise as seen with y down). */
export function inset(pts: P2[], d: number): P2[] {
  return pts.map((p, i) => {
    const a = pts.at(i - 1)!, b = pts[(i + 1) % pts.length];
    const into = norm(p[0] - a[0], p[1] - a[1]), out = norm(b[0] - p[0], b[1] - p[1]);
    const nx = -(into[1] + out[1]), ny = into[0] + out[0], l2 = nx * nx + ny * ny;
    if (l2 < 0.05) return p; // turns back on itself: there is no inside
    const k = Math.min(3, 2 / l2) * d;
    return [p[0] + nx * k, p[1] + ny * k];
  });
}

/** A run of points [x0, y0, x1, y1, ...]. */
export interface Poly { pts: number[]; closed: boolean }

/** Flattens an SVG-style path (M L H V Q C Z, absolute or relative). `step` is the length of a segment on curves. */
export function flatten(d: string, step = 4): Poly[] {
  const out: Poly[] = [], tok = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  let i = 0, x = 0, y = 0, startX = 0, startY = 0, cmd = '', cur: Poly | null = null;
  const to = (nx: number, ny: number) => {
    if (!cur) out.push((cur = { pts: [x, y], closed: false }));
    cur.pts.push(nx, ny);
    x = nx;
    y = ny;
  };
  const curve = (x1: number, y1: number, x2: number, y2: number, x3: number, y3: number) => {
    const x0 = x, y0 = y, len = Math.hypot(x1 - x0, y1 - y0) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2);
    const n = Math.max(2, Math.min(24, Math.ceil(len / step)));
    for (let s = 1; s <= n; s++) {
      const t = s / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t;
      to(a * x0 + b * x1 + c * x2 + e * x3, a * y0 + b * y1 + c * y2 + e * y3);
    }
  };
  const close = () => {
    if (cur) {
      const p = cur.pts;
      cur.closed = true;
      if (Math.hypot(p[0] - x, p[1] - y) < 0.01) p.length -= 2; // no doubled point at the seam
    }
    cur = null;
    x = startX;
    y = startY;
  };
  while (i < tok.length) {
    if (/[a-zA-Z]/.test(tok[i])) cmd = tok[i++];
    const relative = cmd === cmd.toLowerCase(), ox = relative ? x : 0, oy = relative ? y : 0;
    const X = () => Number(tok[i++]) + ox, Y = () => Number(tok[i++]) + oy;
    switch (cmd.toUpperCase()) {
      case 'M':
        x = startX = X();
        y = startY = Y();
        cur = null;
        cmd = relative ? 'l' : 'L';
        break;
      case 'L': to(X(), Y()); break;
      case 'H': to(X(), y); break;
      case 'V': to(x, Y()); break;
      case 'Q': { // as a cubic
        const a = X(), b = Y(), c = X(), e = Y();
        curve(x + ((a - x) * 2) / 3, y + ((b - y) * 2) / 3, c + ((a - c) * 2) / 3, e + ((b - e) * 2) / 3, c, e);
        break;
      }
      case 'C': curve(X(), Y(), X(), Y(), X(), Y()); break;
      case 'Z': close(); break;
      default: throw new Error(`path: unexpected "${cmd}" in ${d}`);
    }
  }
  return out;
}

/** An ellipse as a path, turned by `deg`. */
export function oval(cx: number, cy: number, rx: number, ry = rx, deg = 0): string {
  const k = 0.5523, a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  const p = (x: number, y: number) => `${(cx + x * rx * c - y * ry * s).toFixed(2)} ${(cy + x * rx * s + y * ry * c).toFixed(2)}`;
  return `M${p(1, 0)} C${p(1, k)} ${p(k, 1)} ${p(0, 1)} C${p(-k, 1)} ${p(-1, k)} ${p(-1, 0)} ` +
    `C${p(-1, -k)} ${p(-k, -1)} ${p(0, -1)} C${p(k, -1)} ${p(1, -k)} ${p(1, 0)} Z`;
}

// ------------------------------------------------------------------------------------------------------ the stroke alphabet

/** One letter per line: the character, its width, its strokes. */
const S = (text: string): Record<string, [number, string]> => Object.fromEntries(text.trim().split('\n').map((line) => {
  const [ch, width, ...d] = line.trim().split(' ');
  return [ch, [Number(width), d.join(' ')]];
}));

/** Advance width and centre lines of every letter. */
export const STROKES: Record<string, [number, string]> = {
  ' ': [24, ''],
  ...S(`
A 53 M5 0C13 -23 20 -48 27 -70C33 -48 40 -23 49 0M14 -25C22 -28 32 -28 40 -26
B 47 M10 -69C9 -46 9 -23 10 -1M5 -67C23 -74 39 -68 38 -54C37 -42 23 -38 12 -37C29 -39 44 -33 43 -18C42 -2 22 3 5 -1
C 48 M43 -57C37 -71 20 -73 11 -58C3 -44 3 -17 14 -5C25 5 40 1 45 -13
D 52 M10 -68C9 -46 9 -22 11 -1M5 -67C28 -74 47 -60 47 -36C47 -11 28 3 6 -1
E 45 M40 -67C29 -71 19 -70 10 -68C9 -46 8 -22 11 -2C21 1 32 1 41 -3M10 -36C18 -38 26 -38 34 -36
F 42 M40 -67C29 -71 19 -70 10 -68C9 -46 9 -22 10 1M10 -34C18 -36 26 -36 33 -34
G 52 M44 -58C38 -71 21 -73 11 -58C2 -44 3 -16 14 -5C25 5 42 1 45 -12C46 -19 45 -25 45 -30C39 -31 33 -31 27 -30
H 51 M9 -69C8 -46 8 -22 9 0M42 -70C41 -46 41 -22 43 0M9 -34C20 -37 31 -37 41 -35
I 21 M10 -69C9 -46 9 -22 11 0
J 41 M32 -69C32 -48 34 -25 30 -11C26 3 9 5 4 -12
K 49 M9 -69C8 -46 8 -22 9 0M42 -68C32 -54 21 -43 10 -33C22 -26 34 -12 45 1
L 41 M10 -69C9 -46 8 -22 10 -2C19 1 29 1 39 -3
M 65 M6 0C9 -24 12 -47 15 -69C21 -50 27 -33 32 -18C38 -35 44 -51 49 -69C53 -47 56 -24 59 0
N 53 M9 0C8 -24 8 -46 10 -69C20 -46 32 -22 43 -2C44 -24 44 -48 43 -70
O 55 M29 -70C11 -71 5 -52 5 -34C5 -14 14 1 28 1C43 1 50 -15 50 -35C50 -56 42 -70 27 -70
P 45 M10 1C9 -22 9 -46 10 -68M5 -66C24 -75 41 -68 40 -50C39 -34 23 -29 11 -31
Q 55 M29 -70C11 -71 5 -52 5 -34C5 -14 14 1 28 1C43 1 50 -15 50 -35C50 -56 42 -70 27 -70M31 -18C37 -11 43 -3 52 6
R 48 M10 1C9 -22 9 -46 10 -68M5 -66C24 -75 41 -68 39 -51C38 -37 23 -33 12 -34C24 -29 34 -13 45 1
S 45 M39 -58C35 -72 15 -74 9 -60C4 -46 15 -41 24 -37C36 -32 43 -26 39 -12C34 4 11 4 4 -12
T 47 M3 -66C17 -70 31 -70 45 -68M24 -68C24 -46 23 -22 24 1
U 51 M8 -69C7 -46 5 -20 13 -6C21 5 36 4 41 -8C45 -20 44 -46 43 -70
V 50 M4 -69C11 -46 17 -22 25 0C33 -22 40 -46 46 -70
W 70 M4 -69C8 -46 13 -22 19 0C25 -18 30 -36 35 -53C40 -36 45 -18 51 0C57 -22 62 -46 66 -70
X 49 M6 -68C17 -46 31 -22 44 1M43 -69C32 -46 17 -22 4 0
Y 47 M4 -69C10 -56 16 -44 24 -34C31 -44 38 -56 43 -70M24 -34C23 -23 23 -12 24 1
Z 47 M6 -67C17 -70 30 -70 41 -68C30 -46 16 -22 5 -2C17 1 30 1 43 -3
0 49 M26 -70C10 -71 5 -52 5 -34C5 -14 12 1 25 1C38 1 44 -14 44 -35C44 -56 38 -70 24 -70
1 29 M5 -55C11 -59 16 -64 19 -70C18 -46 18 -22 19 0
2 45 M6 -54C9 -72 36 -76 38 -54C39 -36 15 -20 5 -2C17 0 30 0 42 -3
3 44 M6 -61C15 -75 37 -73 36 -55C35 -42 23 -39 16 -38C28 -39 40 -32 39 -18C37 2 13 5 4 -10
4 48 M36 0C35 -24 35 -46 36 -69C25 -52 13 -36 4 -20C17 -23 31 -23 45 -21
5 45 M39 -68C29 -70 19 -70 11 -68C10 -58 9 -48 8 -39C19 -48 40 -44 39 -22C38 3 13 4 5 -9
6 47 M36 -68C19 -62 6 -42 6 -21C6 -4 15 1 24 1C36 1 42 -10 41 -22C40 -37 29 -42 20 -39C12 -36 7 -28 6 -20
7 43 M4 -66C15 -70 28 -70 40 -68C31 -46 22 -22 17 1
8 47 M35 -61C28 -75 9 -72 9 -56C9 -41 39 -36 40 -18C40 5 6 5 6 -15C6 -32 37 -40 37 -55C37 -58 36 -60 35 -61
9 46 M40 -49C39 -63 32 -71 21 -70C9 -69 4 -58 5 -49C6 -36 17 -32 27 -35C35 -38 40 -46 40 -52C41 -32 35 -12 24 1
a 41 M33 -41C24 -51 7 -47 6 -23C5 -4 15 2 23 0C31 -3 34 -17 34 -43C33 -26 33 -8 40 0
b 42 M9 -70C8 -46 8 -22 9 -2M9 -23C13 -45 36 -51 36 -24C36 0 15 6 9 -7
c 37 M33 -37C27 -51 7 -49 6 -24C5 2 28 5 34 -11
d 43 M34 -70C33 -46 33 -20 35 0M34 -27C30 -51 7 -51 6 -22C5 5 30 6 34 -20
e 40 M7 -24C17 -23 28 -25 34 -29C32 -52 7 -51 6 -23C5 4 28 5 35 -9
f 30 M30 -63C22 -75 13 -69 13 -54C13 -36 13 -18 14 1M4 -41C11 -44 20 -44 27 -43
g 41 M34 -39C28 -51 7 -51 6 -26C5 -3 28 -1 34 -24M34 -45C34 -24 36 2 32 12C28 25 9 23 6 11
h 42 M9 -70C8 -46 8 -22 9 0M9 -23C13 -45 34 -53 34 -28C34 -18 34 -8 35 0
i 19 M9 -45C9 -30 9 -14 10 0M9.5 -63L10 -62
j 22 M14 -45C14 -24 16 2 12 13C9 23 0 22 -3 14M14.5 -63L15 -62
k 40 M9 -70C8 -46 8 -22 9 0M33 -45C26 -36 18 -29 10 -23C20 -17 28 -8 37 1
l 20 M9 -70C8 -46 7 -20 10 -5C11 0 15 2 19 -2
m 61 M9 -46C9 -30 9 -14 9 0M9 -23C12 -45 30 -52 31 -28C31 -18 31 -8 31 0M31 -23C34 -45 52 -52 53 -28C53 -18 53 -8 54 0
n 42 M9 -46C9 -30 9 -14 9 0M9 -23C13 -45 34 -53 34 -28C34 -18 34 -8 35 0
o 41 M22 -47C9 -48 6 -34 6 -23C6 -8 11 1 21 1C32 1 36 -10 36 -24C36 -39 31 -47 20 -47
p 42 M9 -46C8 -22 8 2 9 22M9 -23C13 -47 36 -51 36 -24C36 2 15 6 9 -8
q 42 M34 -39C28 -51 7 -51 6 -24C5 5 30 5 34 -20M34 -46C33 -22 33 2 35 22
r 31 M9 -46C9 -30 9 -14 9 0M9 -23C12 -38 20 -49 30 -43
s 35 M29 -38C25 -51 8 -51 7 -37C7 -24 30 -26 29 -12C28 4 8 4 4 -9
t 30 M14 -62C13 -42 12 -18 15 -6C17 3 24 2 28 -3M3 -42C11 -45 20 -45 27 -44
u 42 M8 -46C7 -30 6 -12 12 -3C19 6 32 0 33 -18M33 -46C33 -30 33 -14 35 0
v 36 M4 -46C9 -30 13 -14 18 0C24 -14 29 -30 33 -46
w 54 M4 -46C7 -30 11 -14 15 0C20 -12 24 -24 27 -37C30 -24 34 -12 39 0C43 -14 47 -30 51 -46
x 37 M5 -45C13 -30 23 -14 33 0M32 -46C24 -30 13 -14 3 0
y 39 M5 -46C9 -32 14 -16 20 -4M35 -46C29 -26 22 2 16 13C12 21 5 23 0 19
z 37 M5 -43C13 -46 24 -46 32 -45C24 -30 13 -14 4 -2C13 1 24 1 34 -2
. 17 M8 -2L8.5 -1
, 18 M9 -3C10 3 7 8 4 11
! 20 M10 -70C10 -50 9 -34 9 -23M9 -2L9.5 -1
? 40 M5 -55C7 -73 35 -77 35 -55C35 -41 20 -38 20 -23M20 -2L20.5 -1
' 14 M8 -70C8 -63 7 -57 6 -52
" 26 M8 -70C8 -63 7 -57 6 -52M19 -70C19 -63 18 -57 17 -52
- 33 M5 -31C13 -33 21 -33 28 -32
_ 44 M3 6C16 4 28 4 41 6
: 17 M8 -40L8.5 -39M8 -5L8.5 -4
; 18 M9 -40L9.5 -39M9 -5C10 1 7 7 4 10
/ 33 M4 5C13 -22 21 -48 29 -73
& 52 M46 0C33 -14 14 -38 14 -54C14 -72 35 -73 34 -56C33 -42 6 -36 6 -16C6 5 37 8 46 -25
+ 42 M5 -31C16 -32 27 -32 37 -31M21 -47C20 -37 20 -26 21 -15
= 40 M5 -40C15 -42 25 -42 35 -41M5 -21C15 -23 25 -23 35 -22
# 50 M18 -65C16 -44 13 -24 10 -5M37 -65C35 -44 32 -24 29 -5M6 -46C19 -48 32 -48 45 -47M4 -23C17 -25 30 -25 43 -24
% 57 M46 -68C35 -46 22 -22 11 1M16 -68C7 -68 6 -45 15 -45C25 -45 25 -68 15 -68M42 -24C33 -24 32 -1 41 -1C51 -1 51 -24 41 -24
( 26 M21 -76C6 -54 6 -16 21 8
) 26 M5 -76C20 -54 20 -16 5 8
* 36 M18 -68C18 -58 18 -50 18 -42M7 -62C14 -58 22 -52 29 -48M29 -62C22 -58 14 -52 7 -48
< 36 M30 -52C21 -44 12 -37 5 -31C13 -25 22 -18 31 -11
> 36 M6 -52C15 -44 24 -37 31 -31C23 -25 14 -18 5 -11
@ 66 M44 -40C38 -52 21 -48 20 -31C19 -14 36 -12 43 -26C44 -34 45 -40 45 -46C44 -30 44 -17 52 -16C61 -16 63 -34 58 -48C51 -70 20 -74 9 -52C0 -32 6 -2 30 2C38 3 46 2 52 -2
$ 45 M39 -56C35 -69 15 -71 9 -58C4 -45 15 -40 24 -37C36 -32 43 -26 39 -13C34 1 11 1 4 -13M23 -77C22 -50 22 -22 23 8
° 24 M12 -70C3 -70 3 -53 12 -53C21 -53 21 -70 11 -70
· 17 M8 -32L8.5 -31
• 24 M11 -32L12 -31L11 -30
… 48 M8 -2L8.5 -1M24 -2L24.5 -1M40 -2L40.5 -1
~ 42 M5 -28C10 -40 18 -38 22 -32C26 -25 33 -26 37 -37
→ 58 M5 -31C20 -33 36 -33 50 -31M36 -48C42 -41 47 -36 52 -31C46 -26 40 -20 35 -14
← 58 M53 -31C38 -33 22 -33 8 -31M22 -48C16 -41 11 -36 6 -31C12 -26 18 -20 23 -14
↑ 40 M20 0C19 -22 19 -46 20 -66M5 -48C11 -54 16 -60 20 -67C25 -60 30 -54 36 -49
↓ 40 M20 -70C19 -48 19 -24 20 -4M5 -22C11 -16 16 -10 20 -3C25 -10 30 -16 36 -21
♥ 50 M25 -4C8 -22 2 -36 6 -48C10 -60 23 -58 25 -44C28 -58 41 -60 45 -48C48 -36 42 -22 25 -4
★ 54 M27 -66C30 -56 32 -48 35 -43C41 -43 47 -43 52 -42C45 -37 40 -32 37 -28C39 -20 41 -12 43 -5C37 -9 31 -14 27 -18C22 -14 16 -9 11 -5C13 -12 15 -20 17 -28C13 -32 8 -37 2 -42C8 -43 14 -43 19 -43C22 -48 24 -56 27 -66
♪ 42 M14 -8C16 -30 17 -50 17 -66C24 -62 34 -58 35 -44M14 -8C13 2 2 4 3 -5C4 -12 13 -13 14 -8`),
};
STROKES['×'] = [40, 'M7 -46C16 -36 25 -26 34 -16M33 -47C24 -36 15 -26 6 -15'];
STROKES['–'] = STROKES['—'] = [44, 'M5 -31C16 -33 28 -33 39 -32'];
STROKES['’'] = STROKES['‘'] = STROKES["'"];
STROKES['“'] = STROKES['”'] = STROKES['"'];
STROKES['¡'] = [20, 'M10 22C10 2 11 -14 11 -25M11 -46L10.5 -47'];
STROKES['¿'] = [40, 'M35 7C33 25 5 29 5 7C5 -7 20 -10 20 -25M20 -46L19.5 -47'];

/** Accents by combining character, drawn over a letter whose top is at y = 0 and whose middle is x = 0. */
const MARKS: Record<string, string> = {
  '\u0300': 'M-9 -18C-4 -14 1 -11 5 -8',
  '\u0301': 'M9 -18C4 -14 -1 -11 -5 -8',
  '\u0302': 'M-11 -8C-6 -13 -3 -16 0 -19C3 -16 6 -13 11 -8',
  '\u0303': 'M-12 -10C-6 -20 0 -14 3 -11C7 -8 10 -12 12 -17',
  '\u0308': 'M-9 -13L-8.5 -12M9 -13L9.5 -12',
  '\u030a': 'M0 -20C-8 -20 -8 -8 0 -8C8 -8 8 -20 0 -20',
  '\u030c': 'M-11 -18C-6 -14 -3 -11 0 -8C3 -11 6 -14 11 -18',
};
/** The hook of a c-cedilla is the only one that hangs below. */
const CEDILLA = '\u0327', CEDILLA_PATH = 'M0 2C6 8 4 16 -6 14';

interface Glyph { w: number; polys: Poly[] }

const glyphs = new Map<string, Glyph | null>();
/** One drawn letter: its advance width and centre lines, or null if nobody has drawn it (e.g. kanji). */
export function glyph(ch: string): Glyph | null {
  let g = glyphs.get(ch);
  if (g === undefined) glyphs.set(ch, (g = STROKES[ch] ? { w: STROKES[ch][0], polys: flatten(STROKES[ch][1]) } : accented(ch)));
  return g;
}

/** Puts a letter with accents together from its parts. */
function accented(ch: string): Glyph | null {
  const [base, ...marks] = ch.normalize('NFD'), stroke = STROKES[base];
  if (!stroke || !marks.length || marks.some((m) => m !== CEDILLA && !(m in MARKS))) return null;
  const [w, d] = stroke, top = base === base.toUpperCase() || 'bdfhkl'.includes(base) ? -70 : -46;
  const polys = flatten(base === 'i' ? d.split('M').slice(0, 2).join('M') : d); // the accent takes the place of the dot
  for (const m of marks) for (const p of flatten(m === CEDILLA ? CEDILLA_PATH : MARKS[m])) {
    for (let i = 0; i < p.pts.length; i += 2) {
      p.pts[i] += w / 2;
      if (m !== CEDILLA) p.pts[i + 1] += top;
    }
    polys.push(p);
  }
  return { w, polys };
}

export const isDrawn = (text: string): boolean => [...text].every((c) => c === ' ' || glyph(c) !== null);

// ------------------------------------------------------------------------------------------------------- the dot alphabet

/** Seven rows of five dots, each row one base-32 digit. */
const DOTS = 'Aehhvhhh Buhhuhhu Cehggghe Duhhhhhu Evgguggv Fvgguggg Gehgnhhf Hhhhvhhh Ie44444e J72222ic Khikokih Lggggggv Mhrllhhh Nhhpljhh Oehhhhhe Puhhuggg Qehhhlid Ruhhukih Sfgge11u Tv444444 Uhhhhhhe Vhhhhha4 Whhhllla Xhha4ahh Yhhha444 Zv1248gv 0ehjlphe 14c4444e 2eh1248v 3v2421he 426aiv22 5vgu11he 668guhhe 7v124888 8ehhehhe 9ehhf12c a00e1fhf bggmphhu c00egghe d11djhhf e00ehvge f698s888 g0fhhf1e hggmphhh i40c444e j20622ic kggikoki lc44444e m00qllhh n00mphhh o00ehhhe p00uhugg q00djf11 r00mpggg s00ege1u t88s8896 u00hhhjd v00hhha4 w00hhlla x00ha4ah y00hhf1e z00v248v .00000cc ,0000c48 !4444004 ?eh12404 \'c480000 "aaa0000 -000v000 _000000v :0cc0cc0 /01248g0 &cik8lid +044v440 #aavavaa %op248j3 (2488842 )8422248 *04lel40 =00v0v00 <248g842 >8421248 @eh1dlle $4fke5u4 °ciic000 →042v240 ←048v840 ↑4el4444 ↓4444le4 ♥0avve40 ★44veeah ·000cc00 ~008l200 [e88888e ]e22222e |4444444';
const PIXELS = new Map(DOTS.split(' ').map((w): [string, number[]] => [w[0], [...w.slice(1)].map((r) => parseInt(r, 32))]));

const NO_DOTS = [31, 17, 17, 17, 17, 17, 31];
const PLAIN: Record<string, string> = { '’': "'", '–': '-', '—': '-' };

/** Lit dots of a letter as [column, row] pairs, column 0..4, row 0..6. Unknown letters light up as a box. */
export function dots(ch: string): [number, number][] {
  const out: [number, number][] = [], base = PLAIN[ch] ?? ch.normalize('NFD')[0];
  if (ch === ' ') return out;
  const rows = PIXELS.get(ch) ?? PIXELS.get(base) ?? PIXELS.get(base.toUpperCase()) ?? NO_DOTS;
  rows.forEach((bits, y) => { for (let x = 0; x < 5; x++) if (bits & (16 >> x)) out.push([x, y]); });
  return out;
}

// ------------------------------------------------------------------------------------------------------------------- icons

/** One layer of a picture. 'main' is painted in the sign's ink, 'cut' lets the board show through, 'accent' uses the border colour. */
export interface IconLayer {
  d: string;
  as: 'main' | 'cut' | 'accent';
  /** Draw as a line of this width instead of filling. */
  line?: number;
  /** Leave out when bending it from neon tube (or: only for neon). */
  tube?: 'skip' | 'only';
}

const PAW = 'M0 2C13 2 19 13 26 23C34 34 29 46 16 45C9 44 6 41 0 41C-6 41 -9 44 -16 45C-29 46 -34 34 -26 23C-19 13 -13 2 0 2Z';
const CAT = 'M-37 -43C-35 -48 -30 -47 -26 -43L-13 -30C-5 -33 5 -33 13 -30L26 -43C30 -47 35 -48 37 -43C44 -26 46 -8 42 10C37 31 20 41 0 41C-20 41 -37 31 -42 10C-46 -8 -44 -26 -37 -43Z';
const ARROW = 'M-44 -13C-28 -15 -12 -15 3 -14L1 -34C2 -38 6 -39 9 -36C22 -24 34 -13 45 -2C47 0 47 2 45 4C33 15 21 26 9 37C6 39 2 38 2 34L3 15C-12 14 -28 14 -43 13C-46 13 -47 11 -47 8L-48 -8C-48 -11 -47 -13 -44 -13Z';
/** Mirrors a path that has only absolute pairs of coordinates. */
const flipX = (d: string): string => {
  let n = 0;
  return d.replace(/-?\d*\.?\d+/g, (v) => (n++ % 2 === 0 ? String(-Number(v)) : v));
};
/** Turns such a path a quarter to the left: right becomes up. */
const quarter = (d: string): string => d.replace(/(-?\d*\.?\d+)\s+(-?\d*\.?\d+)/g, (_, x: string, y: string) => `${Number(y)} ${-Number(x)}`);

export const ICONS: Record<string, IconLayer[]> = {
  paw: [{ d: PAW, as: 'main' }, { d: oval(-33, -3, 9.5, 14, -24), as: 'main' }, { d: oval(-12.5, -28, 10, 15.5, -7), as: 'main' }, { d: oval(12.5, -28, 10, 15.5, 7), as: 'main' }, { d: oval(33, -3, 9.5, 14, 24), as: 'main' }],
  fish: [
    { d: 'M-27 1C-17 -21 16 -31 44 1C20 29 -14 24 -27 1Z', as: 'main' }, { d: 'M-24 1C-31 -12 -40 -22 -48 -24C-44 -12 -44 14 -49 26C-39 23 -30 13 -24 1Z', as: 'main' },
    { d: 'M0 -23C7 -33 14 -36 22 -36C22 -30 23 -25 25 -19C17 -23 9 -25 0 -23Z', as: 'main' }, { d: oval(27, -5, 4.6), as: 'cut' },
    { d: 'M15 -15C9 -6 9 7 15 16', as: 'cut', line: 3.6 }, { d: 'M1 -9C-4 -4 -4 4 1 9M-10 -9C-15 -4 -15 4 -10 9', as: 'cut', line: 3.2 }, { d: 'M40 5C36 8 33 8 30 7', as: 'cut', line: 3.2, tube: 'skip' },
  ],
  arrow: [{ d: ARROW, as: 'main' }], arrowR: [{ d: ARROW, as: 'main' }], arrowL: [{ d: flipX(ARROW), as: 'main' }], arrowU: [{ d: quarter(ARROW), as: 'main' }],
  chevrons: [{ d: 'M-20 -44L-2 -44C2 -44 4 -43 6 -40L28 -4C30 -1 30 1 28 4L6 40C4 43 2 44 -2 44L-20 44C-24 44 -25 42 -23 38L-2 4C-1 1 -1 -1 -2 -4L-23 -38C-25 -42 -24 -44 -20 -44Z', as: 'main' }],
  cat: [
    { d: CAT, as: 'main' }, { d: 'M-33 -36C-32 -39 -30 -38 -28 -36L-21 -28C-26 -25 -30 -22 -33 -17C-35 -24 -35 -30 -33 -36ZM33 -36C32 -39 30 -38 28 -36L21 -28C26 -25 30 -22 33 -17C35 -24 35 -30 33 -36Z', as: 'accent', tube: 'skip' },
    { d: `${oval(-17.5, 0, 7.4, 9.4, 8)}${oval(17.5, 0, 7.4, 9.4, -8)}`, as: 'cut' }, { d: `${oval(-17, 0.5, 2.6, 7.6, 4)}${oval(17, 0.5, 2.6, 7.6, -4)}`, as: 'main', tube: 'skip' },
    { d: 'M-5.5 13C-3 11.5 3 11.5 5.5 13C5 17 2 19.5 0 20.5C-2 19.5 -5 17 -5.5 13Z', as: 'accent' }, { d: 'M0 20C0 27 -7 30 -12 26M0 20C0 27 7 30 12 26', as: 'cut', line: 3 },
    { d: 'M-31 14L-52 10M-31 20L-50 24M31 14L52 10M31 20L50 24', as: 'main', line: 2.8 }, { d: 'M-34 14L-42 12.4M-34 20.8L-41 22.4M34 14L42 12.4M34 20.8L41 22.4', as: 'cut', line: 2.6, tube: 'skip' },
  ],
  skull: [
    { d: 'M-46 30C-51 27 -50 20 -44 20C-45 14 -38 11 -35 16L35 38C39 34 46 38 43 43C48 45 46 52 40 50C38 55 31 53 32 47L-38 26C-40 31 -44 32 -46 30ZM46 30C51 27 50 20 44 20C45 14 38 11 35 16L-35 38C-39 34 -46 38 -43 43C-48 45 -46 52 -40 50C-38 55 -31 53 -32 47L38 26C40 31 44 32 46 30Z', as: 'main', tube: 'skip' },
    { d: 'M-29 -46C-27 -49 -24 -48 -21 -45L-12 -36C-5 -38 5 -38 12 -36L21 -45C24 -48 27 -49 29 -46C34 -36 36 -24 35 -12C34 -2 30 5 24 9L23 21C22 26 18 28 14 28L-14 28C-18 28 -22 26 -23 21L-24 9C-30 5 -34 -2 -35 -12C-36 -24 -34 -36 -29 -46Z', as: 'main' },
    { d: `${oval(-14.5, -10, 9, 10.5, 10)}${oval(14.5, -10, 9, 10.5, -10)}M0 4C3 4 6 9 4.5 11.5C3 13 -3 13 -4.5 11.5C-6 9 -3 4 0 4Z`, as: 'cut' }, { d: 'M-9 18.5L-9 28M0 18.5L0 28M9 18.5L9 28', as: 'cut', line: 3.2 },
  ],
  yarn: [
    { d: oval(-4, -5, 37), as: 'main' }, { d: 'M-4 32C14 36 30 38 38 32C46 25 42 15 47 9', as: 'main', line: 6 },
    { d: 'M-37 -17C-22 -34 10 -36 28 -22M-39 -3C-24 -21 10 -23 32 -8M-36 11C-20 -8 6 -9 25 7', as: 'cut', line: 3.6 }, { d: 'M-17 -39C-4 -26 4 -10 3 6M-1 -42C14 -28 21 -10 19 13', as: 'cut', line: 3.6 }, { d: 'M-28 20C-14 10 0 10 11 21M-15 28C-8 22 -1 22 5 28', as: 'cut', line: 3.4 },
  ],
  bell: [
    { d: 'M-10 -36C-10 -50 10 -50 10 -36', as: 'main', line: 7 }, { d: oval(0, 5, 38, 37), as: 'main' }, { d: 'M-37 -1C-22 7 22 7 37 -1', as: 'cut', line: 4 }, { d: 'M-37 8C-22 16 22 16 37 8', as: 'cut', line: 4, tube: 'skip' },
    { d: `${oval(0, 23, 6)}`, as: 'cut' }, { d: 'M0 27L0 42', as: 'cut', line: 5 }, { d: 'M-22 -17C-17 -23 -11 -26 -5 -27', as: 'cut', line: 5, tube: 'skip' },
  ],
  milk: [
    { d: 'M-12 -47L12 -47C15 -47 16 -45 16 -43C16 -40 14 -39 13 -38C13 -28 25 -22 25 -8L25 37C25 44 21 47 15 47L-15 47C-21 47 -25 44 -25 37L-25 -8C-25 -22 -13 -28 -13 -38C-14 -39 -16 -40 -16 -43C-16 -45 -15 -47 -12 -47Z', as: 'main' },
    { d: 'M-18 -7C-12 -12 -6 -3 0 -7C6 -11 12 -3 18 -7L18 -10C16 -18 7 -24 7 -36L-7 -36C-7 -24 -16 -18 -18 -10Z', as: 'cut', tube: 'skip' }, { d: 'M-23 -7C-14 -12 -7 -3 0 -7C7 -11 14 -3 23 -7', as: 'cut', line: 3, tube: 'only' },
    { d: `M0 15C6 15 9 20 12 24C15 29 13 34 8 34C5 34 3 33 0 33C-3 33 -5 34 -8 34C-13 34 -15 29 -12 24C-9 20 -6 15 0 15Z${oval(-14, 14, 4, 5.8, -22)}${oval(-5.2, 5.5, 4, 6, -6)}${oval(5.2, 5.5, 4, 6, 6)}${oval(14, 14, 4, 5.8, 22)}`, as: 'accent' },
  ],
  moon: [{ d: 'M17 -45C-15 -46 -38 -24 -37 4C-36 32 -10 48 14 43C27 40 37 32 41 22C19 29 -3 18 -7 -5C-10 -22 1 -37 17 -45Z', as: 'main' }, { d: 'M-25 6C-22 11 -17 11 -14 7', as: 'cut', line: 3.6 }, { d: 'M-10 22C-7 26 -2 26 1 23', as: 'cut', line: 3.2, tube: 'skip' }, { d: 'M21 -27L36 -27L22 -9L38 -9', as: 'accent', line: 5 }],
  star: [{ d: 'M-5 -42C-3 -47 3 -47 5 -42L13 -20C14 -18 15 -17 17 -17L40 -16C46 -16 48 -10 43 -7L25 8C23 9 23 11 23 13L30 35C31 41 26 44 21 41L3 28C1 27 -1 27 -3 28L-21 41C-26 44 -31 41 -30 35L-23 13C-23 11 -23 9 -25 8L-43 -7C-48 -10 -46 -16 -40 -16L-17 -17C-15 -17 -14 -18 -13 -20Z', as: 'main' }],
  heart: [{ d: 'M0 42C-26 24 -45 5 -45 -15C-45 -32 -33 -41 -20 -40C-10 -39 -3 -33 0 -25C3 -33 10 -39 20 -40C33 -41 45 -32 45 -15C45 5 26 24 0 42Z', as: 'main' }],
  noentry: [{ d: oval(0, 0, 44), as: 'main' }, { d: 'M-27 -10L27 -10C29 -10 30 -9 30 -7L30 7C30 9 29 10 27 10L-27 10C-29 10 -30 9 -30 7L-30 -7C-30 -9 -29 -10 -27 -10Z', as: 'cut' }],
  warning: [{ d: 'M-7 -41C-4 -47 4 -47 7 -41L47 29C50 35 47 41 40 41L-40 41C-47 41 -50 35 -47 29Z', as: 'main' }, { d: 'M-6 -16C-6 -21 6 -21 6 -16L4 11C4 15 -4 15 -4 11Z', as: 'cut' }, { d: oval(0, 26, 5.6), as: 'cut' }],
};
