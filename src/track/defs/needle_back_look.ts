// The B-Side, light and paint: the same club at the hour when nobody dances any more and everybody is hungry. What was violet is oxblood and darker, what was pink is a grill, what was ice is mint.
import type { DeepPartial, Hex, Motion, StyleSpec } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit, type Prim } from '../kit.ts';
import { LIVE, STYLE as DAY, paints as day } from './needle_look.ts';
import { SLOW, slowed } from './needle_back_plan.ts';

/** One hue of the A-side as the B-Side has it. Warm colours stay what they are: fur, brass, carrots. */
const turned = (h: number): number => (h < 165 || h > 343 ? h : h < 205 ? 156 : h < 290 ? 344 + ((h - 205) / 85) * 26 : 14 + ((h - 290) / 53) * 16);
function warm(r: number, g: number, b: number): [number, number, number] {
  const hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo; if (d < 0.03) return [r, g, b];
  const was = (60 * (hi === r ? (g - b) / d : hi === g ? 2 + (b - r) / d : 4 + (r - g) / d) + 360) % 360, h = turned(was) % 360, dim = was > 205 && was < 290 ? 0.62 : 1, f = (n: number): number => { const k = (n + h / 60) % 6; return hi - d * Math.max(0, Math.min(k, 4 - k, 1)); };
  return [f(5) * dim, f(3) * dim, f(1) * dim];
}
const two = (x: number): string => Math.round(x * 255).toString(16).padStart(2, '0');
export const aged = (c: string): Hex => { if (!/^#[0-9a-f]{6}$/i.test(c)) return c as Hex; const n = parseInt(c.slice(1), 16); return `#${warm((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255).map(two).join('')}` as Hex; };
const agedGlsl = (s: string): string => s.replace(/vec3\(([\d.]+), ?([\d.]+), ?([\d.]+)\)/g, (all, r, g, b) => { const c = [r, g, b].map(Number); return Math.max(...c) > 1 ? all : `vec3(${warm(c[0], c[1], c[2]).map((x) => x.toFixed(3)).join(',')})`; });
/** Every colour of a style, wherever it stands. */
const agedAll = <T>(x: T): T => (typeof x === 'string' ? (x.startsWith('#') ? aged(x) : agedGlsl(x)) : Array.isArray(x) || typeof x !== 'object' || x === null ? x : Object.fromEntries(Object.entries(x).map(([n, v]) => [n, agedAll(v)]))) as T;

/** Builds with the front's functions, but in the colours of this side and at its speed. `plain(() => ...)` = exactly the colours that are written there. */
export class BackKit extends TrackKit {
  private raw = false;
  constructor() { super(INFO['needle-b'], STYLE); }
  plain(fn: () => void): void { const was = this.raw; this.raw = true; try { fn(); } finally { this.raw = was; } }
  override add(...[s, o]: Parameters<TrackKit['add']>): this { return super.add(s, this.raw || typeof o.tint !== 'string' ? o : ({ ...o, tint: aged(o.tint) } as Prim)); }
  override sign(o: Parameters<TrackKit['sign']>[0]): this { return super.sign(this.raw ? o : { ...o, fg: aged(o.fg), ...(o.bg ? { bg: aged(o.bg) } : {}), ...(o.border ? { border: aged(o.border) } : {}) }); }
  override mat(name: string, spec: Parameters<TrackKit['mat']>[1]): string { return super.mat(name, this.raw ? spec : agedAll(spec)); }
  override mover(name: string, o: Parameters<TrackKit['mover']>[1]): number { const m: Motion = o.motion; return super.mover(name, this.raw ? o : { ...o, motion: (t, p, q, c) => m(t * SLOW, p, q, slowed(c)) }); }
}

const base = agedAll(DAY), LAST: DeepPartial<StyleSpec> = { fog: { color: '#8a3a16' }, ambient: { sky: '#ffc27a', ground: '#ff8a4a', intensity: 0.76 }, sky: { top: '#3a1206', mid: '#a04a18', bottom: '#3a1408' }, grade: { saturation: 1.2, exposure: 1.02 } };
export const STYLE: DeepPartial<StyleSpec> = {
  ...base,
  sky: { ...base.sky, top: '#0d0305', mid: '#4c0f18', bottom: '#160407' }, fog: { ...base.fog, color: '#430d16' },
  sun: { ...base.sun, color: '#ffe6c4', shadow: '#3a0a14' }, ambient: { sky: '#e8b8a0', ground: '#9a4a4a', intensity: 0.8 },
  shade: { ...base.shade, rimColor: '#ffd9a6' }, ink: { ...base.ink, color: '#1c0408' },
  looks: { beat: { bloom: { strength: 0.8 } }, drop: LAST, dropbeat: { ...LAST, bloom: { strength: 0.8 } } },
  wear: (c) => DAY.wear!({ ...c, t: c.t * SLOW, finalT: c.finalT < 0 ? c.finalT : c.finalT * SLOW }),
  // on the last lap it rains dinner
  ambientFx: [{ kind: 'dust', amount: 0.5, color: '#ffc9a0' }, { kind: 'confetti', amount: 0.8, color: '#c98240', look: 'drop' }, { kind: 'confetti', amount: 0.8, color: '#c98240', look: 'dropbeat' }],
};
/** Big arrows on a wall, 4.4 high, that go where one has to go. */
const ARROWS = `{ float s = uv.y/8. - time*.8 + abs(uv.x - 2.2)*.13, z = fwidth(s) + .015, f = fract(s), on = smoothstep(.36, .36 + z, f)*smoothstep(.86 + z, .86, f)*smoothstep(2.14, 2.04, abs(uv.x - 2.2)); albedo = mix(vec3(.26,.04,.07), vec3(1.,.82,.30), on)*mix(1., 1.25, on); }`;
/** Lights along an edge: heads with long tails, slowly enough not to flicker, and brighter on the last lap. */
const AHEAD = `{ ${LIVE} float f = fract(uv.y/16. - time*1.25), z = fwidth(uv.y)/16. + .03, head = f*f*smoothstep(1., 1. - z, f); albedo = mix(vec3(.42,.12,.08), vec3(.56,1.,.80), head)*(.55 + .45*D + head*(.35 + .35*D)); }`;
export function paints(k: BackKit): void {
  day(k, true); k.plain(() => {
    k.mat('gum', { tex: 'leather', color: '#e2506a', scale: 7, surf: 'slick' }); k.mat('coral', { color: '#ff6a5c', spec: 0.35, surf: 'slick' }); k.mat('belt', { tex: 'arrows', color: '#5a2028', color2: '#ffb347', scale: 5, scroll: [0, -2.4], shade: 'glow', emissive: 0.35 }); k.mat('this way', { color: '#ffffff', shade: 'glow', emissive: 0.5, scale: 1, ink: 0, glsl: ARROWS }); k.mat('homeward', { color: '#ffffff', shade: 'glow', emissive: 0.5, scale: 1, ink: 0, glsl: AHEAD }); k.mat('steel', { color: '#a89a94', spec: 0.8 });
  });
}
