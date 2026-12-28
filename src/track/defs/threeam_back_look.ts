// 2:59 AM, the paint box and the rules of the night: petrol and moonlight, a red rug with cream hems, spilt milk. Everything the front builds is recoloured, turned round and set back on its way in here.
import type { DeepPartial, Hex, MatSpec, MotionContext, SignData, StyleSpec, SurfSpec, SurfType, V3, ZoneData } from '../../core/types.ts';
import { TrackKit } from '../kit.ts';
import type { Prim, Rot } from '../kit.ts';
import type { Shape } from '../geo.ts';
import { NIGHT_SKY, RUG, STYLE as FRONT, c3 } from './threeam_look.ts';
import { earlier, still } from './threeam_back_plan.ts';

export const M = { night: '#061a22', petrol: '#0f4552', teal: '#2c8f93', pale: '#cfeee6', milk: '#fff9ec', cream: '#ffe9bd', red: '#ff4a32', deep: '#7c1420', amber: '#ffb347', led: '#ff2a1a', ink: '#04222c' } satisfies Record<string, Hex>;

// ------------------------------------------------------------------------------------------------- other colours
const seen = new Map<Hex, Hex>();
/** Violet turns petrol, pink turns red, mint turns to the light of a lamp in the next room. Whatever is food stays what it is. */
export function shift(h: Hex): Hex {
  const was = seen.get(h); if (was) return was; const n = parseInt(h.slice(1), 16), r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo; let out = h;
  if (h.length === 7 && d > 0.02) {
    const hue = 60 * (hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4); let H = hue, S = d / hi, V = hi; const k = (a: number, z: number): number => (hue - a) / (z - a);
    if (hue >= 208 && hue < 312) { H = 178 + 16 * k(208, 312); S *= 0.86; V = V ** 1.06; } else if (hue >= 312 && hue < 356) { H = 352 + 14 * k(312, 356); S = Math.min(1, S * 1.02); } else if (hue >= 146 && hue < 180) { H = 42; S *= 0.42; V = Math.min(1, V * 1.02); }
    H = ((H % 360) + 360) % 360; const f = (q: number): string => { const x = (q + H / 60) % 6; return Math.round(255 * (V - V * S * Math.max(0, Math.min(x, 4 - x, 1)))).toString(16).padStart(2, '0'); }; out = `#${f(5)}${f(3)}${f(1)}`;
  }
  seen.set(h, out); return out;
}

/** The same for the colours inside a paint: they are written as light, not as paint. */
const inside = (g: string): string => g.replace(/vec3\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*\)/g, (all, ...m) => {
  const v = m.slice(0, 3).map(Number); if (v.some((x) => !(x <= 1.05)) || v.filter((x) => x === 0).length > 1) return all; const h = `#${v.map((x) => Math.round(255 * Math.min(1, x) ** (1 / 2.2)).toString(16).padStart(2, '0')).join('')}`, o = shift(h); if (o === h) return all;
  return `vec3(${[1, 3, 5].map((i) => ((parseInt(o.slice(i, i + 2), 16) / 255) ** 2.2).toFixed(3)).join(',')})`;
});

// ------------------------------------------------------------------------------------------------- what the front has written down
interface Rewrite { text?: string; spin?: boolean; at?: V3; rot?: Rot; fg?: Hex; size?: [number, number]; gone?: boolean }
const SIGNS: Record<string, Rewrite> = {
  'WELCOME\nBACK.\nAGAIN.': { text: 'OUT?\nAT THIS\nHOUR?', spin: true }, 'YOU ARE STILL UP?': { text: 'YOU ARE UP ALREADY?' }, 'PLEASE CLOSE\nTHE DOOR': { spin: true }, 'I CAN SEE\nTHE BOTTOM': { gone: true }, 'NO CATS\nON THE BED': { gone: true }, 'DO NOT': { text: 'DO NOT\nBOUNCE', at: [0, 5.45, -1.7], rot: [-99, 0, 0], size: [8.8, 4.6] }, BOUNCE: { gone: true },
  EMPTY: { text: 'FULL' }, '(half full)': { text: '(AGAIN)' }, CHAMPION: {}, 'gone for a\nmidnight snack.\n- the fridge': { text: 'back before\nyou notice.\n- the fridge' }, 'tick.': { text: 'tock.' },
  'FLOOR CLOSES\nAT 3:00': { text: 'FLOOR OPENS\nAT 3:00' }, 'NO FLOOR.\nSORRY.': { text: 'NO FLOOR\nYET.' }, 'MIND THE\nEVERYTHING': { text: 'EVERYTHING\nMINDS YOU' },
  DEPARTURES: { text: 'ARRIVALS' }, '3:00': { text: '2:59' }, BOARDING: { text: 'FULL OF CATS' }, CANCELLED: { text: 'DEPARTED' }, DELAYED: { text: 'YESTERDAY' }, DIVERTED: { text: 'ON TIME' },
  'TO BED': { text: 'GET UP' }, 'NEXT STOP': { text: 'NO STOP' }, 'SUCKO 3000': { text: '000E OKCUS' }, 'THIS SIDE UP': { text: 'THIS SIDE DOWN' }, 'SOAKING\nsince tuesday': { text: 'SOAKING\nuntil tuesday' },
};

// ------------------------------------------------------------------------------------------------- the kit that does it
type Mat = MatSpec & { surf?: SurfType | SurfSpec };
/** Movers of the front that keep the right time: they are run at, dodged, or have to come together in the end. */
const TRUE = /^(gap|stripes|vacuum|dot|beam|landing)/;
export class NightKit extends TrackKit {
  /** What I build myself goes through untouched. */
  private own = 0;
  /** Zones of the front that are not wanted. */
  drop: (kind: ZoneData['kind'], at: V3) => boolean = () => false;
  /** Places where the milk will stand: nobody sits there. */
  taken: (at: V3) => boolean = () => false;
  mine(fn: () => void): void { this.own++; try { fn(); } finally { this.own--; } }
  /** And in the middle of it something the front has made: it is repainted all the same. */
  theirs(fn: () => void): void { const n = this.own; this.own = 0; try { fn(); } finally { this.own = n; } }
  override mat(name: string, s: Mat): string { return super.mat(name, this.own ? s : { ...s, ...(s.glsl ? { glsl: inside(s.glsl) } : {}), ...(s.color ? { color: shift(s.color) } : {}), ...(s.color2 ? { color2: shift(s.color2) } : {}), ...(s.color3 ? { color3: shift(s.color3) } : {}), ...(s.emissiveColor ? { emissiveColor: shift(s.emissiveColor) } : {}) }); }
  /** A copy is a copy: its colours have been changed already. */
  override matLike(name: string, base: string, change: Partial<Mat>): string { const c = { ...change }; if (!this.own) { for (const q of ['color', 'color2', 'color3', 'emissiveColor'] as const) if (c[q]) c[q] = shift(c[q]); if (c.glsl) c.glsl = inside(c.glsl); } this.own++; try { return super.matLike(name, base, c); } finally { this.own--; } }
  /** Where the front has two surfaces in one place that nobody sees from its side: another place, or nothing at all. */
  mend: (o: Prim) => Prim | null = (o) => o;
  override add(s: Shape, p: Prim): this { const o = this.own ? p : this.mend(p); if (!o) return this; return super.add(s, this.own || typeof o.tint !== 'string' ? o : { ...o, tint: shift(o.tint) }); }
  /** The plates on the dresser are seen from far away on this side, and a painted rim does not bear that: they get another pattern. */
  override place(prop: string, o: Parameters<TrackKit['place']>[1]): this { const at = this.toWorld(o.at), name = !this.own && prop.startsWith('home-plate|rim') && at[2] < -90 ? [...(this as unknown as { props: Map<string, unknown> }).props.keys()].find((n) => n.startsWith('home-plate|f')) ?? prop : prop; return this.taken(at) ? this : super.place(name, this.own || typeof o.tint !== 'string' ? o : { ...o, tint: shift(o.tint) }); }
  override spectator(at: V3, yaw: number, o: Parameters<TrackKit['spectator']>[2] = {}): this { return this.taken(this.toWorld(at)) ? this : super.spectator(at, yaw, o); }
  override light(at: V3, color: Hex, o: Parameters<TrackKit['light']>[2] = {}): this { return super.light(at, this.own ? color : shift(color), o); }
  override zone(kind: ZoneData['kind'], c: V3, size: V3, o: Parameters<TrackKit['zone']>[3] = {}): this { return !this.own && this.drop(kind, this.toWorld(c)) ? this : super.zone(kind, c, size, o); }
  /** The formula of a paint that exists already. */
  formula(name: string): string { return (this as unknown as { mats: Record<string, MatSpec> }).mats[name].glsl ?? ''; }
  /** Pads point the other way. */
  override boostPad(at: V3, dir: Rot, o: Parameters<TrackKit['boostPad']>[2] = {}): this { const paint = { color: M.amber, color2: '#fffbe6' as Hex, ...o }; if (this.own) return super.boostPad(at, dir, paint); if (this.taken(this.toWorld(at))) return this; const [p, y, r] = typeof dir === 'number' ? [0, dir, 0] : dir; return super.boostPad(at, [-p, y + 180, -r], paint); }
  override sign(o: { at: V3; rot?: Rot; size: [number, number]; fg: Hex } & Omit<SignData, 'pos' | 'quat' | 'size' | 'fg' | 'mover'>): this {
    if (this.own) return super.sign(o); const icon = (o as { icon?: string }).icon; if (icon === 'arrowL' || icon === 'paw') return this; if (icon === 'chevrons') { const [a, b, c] = o.rot as V3; return super.sign({ ...o, fg: M.led, rot: [a, b + 180, c] }); } const q = SIGNS[(o as { text?: string }).text ?? ''] ?? {}; if (q.gone) return this; const rot = q.rot ?? o.rot ?? 0, [p, y, r] = typeof rot === 'number' ? [0, rot, 0] : rot;
    return super.sign({ ...o, ...(q.text ? { text: q.text } : {}), at: q.at ?? o.at, rot: q.spin ? [p, y, r + 180] : rot, size: q.size ?? o.size, fg: q.fg ?? shift(o.fg), ...(o.bg ? { bg: shift(o.bg) } : {}) });
  }
  /** Time runs backwards for everything the front has set going, until it does not run at all. */
  override mover(name: string, o: Parameters<TrackKit['mover']>[1]): number {
    if (this.own || /^gap/.test(name)) return super.mover(name, o); const calm: MotionContext = { leaderLap: 1, finalT: -1 }, now = TRUE.test(name) ? (t: number, c: MotionContext): number => (name === 'vacuum' || name === 'stripes' ? still(t, c, 3.4, 0.05) : still(t, c)) : earlier, h = o.hazard;
    const quiet = (c: MotionContext): MotionContext => { Object.assign(calm, c); calm.finalT = -1; return calm; };
    return super.mover(name, { ...o, motion: (t, p, q, c) => o.motion(now(t, c), p, q, quiet(c)), ...(h ? { hazard: { ...h, ...(h.when ? { when: (t: number, c: MotionContext) => h.when!(now(t, c), quiet(c)) } : {}) } } : {}) });
  }
}

// ------------------------------------------------------------------------------------------------- the light
const sky = NIGHT_SKY.replace('vec3(.30,.03,.34)', 'vec3(.02,.22,.26)').replace('vec3(.0,.20,.22)', 'vec3(.20,.05,.04)').replace('vec3(.30,1.,.72)', 'vec3(.86,1.,.40)').replace('vec3(1.,.30,.62)', 'vec3(.55,.95,.90)');
export const STYLE: DeepPartial<StyleSpec> = {
  ...FRONT, sky: { top: '#020a10', mid: '#0b3440', bottom: '#04141a', stars: { amount: 0.5, color: '#d8fff4', twinkle: 0.8 }, glsl: sky }, fog: { color: '#0a2f3a', near: 110, far: 640, max: 0.82 },
  sun: { dir: [-0.42, 0.78, 0.46], color: '#d9f2e6', intensity: 0.66, shadow: '#04202c', shadowStrength: 0.6 }, ambient: { sky: '#3fa3b0', ground: '#a8482c', intensity: 0.6 },
  shade: { steps: 3, softness: 0.1, wobble: 0.25, hatchStrength: 0.12, rim: 0.6, rimColor: '#ffe7b0', ao: 0.7 }, ink: { color: '#1fa7a8', width: 1.5, strength: 0.95, glow: 0.22, fadeNear: 70, fadeFar: 420 },
  bloom: { strength: 0.8, threshold: 0.84, radius: 0.75 }, grade: { exposure: 1.12, contrast: 1.08, saturation: 1.1, temperature: 0.04, tint: '#ffffff', vignette: 0.36, paper: 0.1, grain: 0.05, chroma: 0.24 }, ambientFx: [{ kind: 'dust', amount: 0.5, color: '#d6fff0' }],
  // the moment that does not want to be over: the colour goes out of it, the milk shines
  looks: { stuck: { sky: { top: '#0b1418', mid: '#3a5a60', bottom: '#122226' }, fog: { color: '#2c464c' }, ambient: { sky: '#8fc3c6', ground: '#7d5a52', intensity: 0.66 }, sun: { color: '#f4fff8', intensity: 0.8 }, ink: { color: '#8fe6dc' }, grade: { saturation: 0.72, contrast: 1.16, exposure: 1.1, temperature: -0.12, vignette: 0.5 } } },
  wear: (c) => (c.finalT >= 0 ? 'stuck' : ''), fade: 1.4,
};

const rug = RUG.replace(/\buv\b/g, 'ruv').replace('float br', 'vec2 ruv = -uv; float br').replaceAll(c3('#4dffd2'), c3('#ffedc4')).replaceAll(c3('#ffc2e2'), c3('#fff6df')).replaceAll(c3('#ff7fbd'), c3('#ffa45c')).replace('vec3(.085,.004,.20)', 'vec3(.10,.004,.012)')
  .replace('max(abs(m.x) - .013, abs(m.y - .115) - .135)', 'max(abs(m.x + m.y*.105) - .013, abs(m.y - .115) - .135)');
/** Goes over what the front has mixed, after everything is built. */
export function repaint(k: NightKit): void {
  k.mine(() => {
    k.matLike('rug', 'rug', { glsl: rug }); k.matLike('runner', 'runner', { glsl: rug });
    const c = 'vec2(wpos.x + 242., wpos.z + 93.)';
    // the sink fills up: teal, foam, and it turns the other way
    k.matLike('galaxy', 'galaxy', { color: '#0a3a44', glsl: `vec2 q = ${c}; float d = length(q), an = atan(q.y, q.x), sw = an - 5.2*log(d + 2.) - time*(.55 + 7./(d + 5.)); float arm = .5 + .5*cos(sw*2.), n = noise(vec2(cos(sw), sin(sw))*3.2 + d*.09), m = noise(vec2(cos(sw), sin(sw))*9. + d*.31); float a = smoothstep(.25, .95, arm*.62 + n*.5); vec3 col = mix(vec3(.004,.045,.07), vec3(.015,.20,.25), a); col = mix(col, vec3(.07,.52,.54), smoothstep(.72, 1.05, arm*.6 + m*.55)); col = mix(col, vec3(.92,.97,.88), smoothstep(.93, 1.10, arm*.55 + n*.3 + m*.35)); vec2 g = vec2(sw*7., d*1.1), id = floor(g); float st = smoothstep(.16, .04, length((fract(g) - .5)*vec2(.55*d/9., 1.)))*step(.84, hash21(id)); col += vec3(.9,1.,.95)*st*(.45 + .45*sin(time*5. + hash21(id)*40.)); albedo = col; emissive = col*.75;` });
    // the stream is milk now, and it climbs
    k.matLike('stream', 'stream', { emissive: 0.16, glsl: 'vec2 q = -uv; float a = abs(q.x), fw = fwidth(q.y), near = smoothstep(.12, .03, fw), n = noise(vec2(q.x*5. + 3., q.y*1.4 - time*1.6)), foam = smoothstep(.405, .43, a + (n - .5)*.08); vec3 c = mix(vec3(.62,.60,.50), vec3(.90,.87,.76), smoothstep(.25, .8, noise(vec2(q.x*7., q.y*.9 - time*2.1)))); float sk = noise(vec2(q.x*24. + 5., q.y*1.0 - time*3.4)); c = mix(c, vec3(.42,.52,.50), smoothstep(.62, .76, sk)*(.2 + .35*near)); float v = q.y*2. - time*2.4 + a*1.5, ar = abs(fract(v) - .5), e = fw*2. + .01; float chev = smoothstep(.12 + e, .12 - e, ar)*smoothstep(.24, .23, a); c = mix(c, vec3(.86,.07,.03), chev*.82*(.45 + .55*near)); c = mix(c, vec3(.02,.20,.24), foam); float rimf = smoothstep(.016, .0, abs(a + (n - .5)*.08 - .412)); c = mix(c, vec3(1.,.95,.82), max(rimf*near, smoothstep(.478, .486, a))); albedo = c;' });
    k.matLike('dialface', 'dialface', { color: '#e9efe0', glsl: k.formula('dialface').replace(/vec3 glow = vec3\([^)]*\)/, 'vec3 glow = vec3(1.,.10,.05)') });
  });
}
