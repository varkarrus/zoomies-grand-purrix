// RETURN TICKET, part 2: the kit that turns the station round for the night. Signs that hung with their backs to us are hung the other way, arrows point where we are going, lamps are down
// to half, and whatever the front does on its last lap stays asleep when the Backside has other plans for that place.
import type { DeepPartial, Hex, MotionContext, StyleSpec, V3 } from '../../core/types.ts';
import { TrackKit } from '../kit.ts';

/** Half past eleven: a moon, a lot of blue, and the lamps that the night shift has left on. */
export const NIGHT: DeepPartial<StyleSpec> = {
  sky: { top: '#141a4a', mid: '#5a4a9a', bottom: '#2a2f66', clouds: { color: '#8f86d0', shadow: '#3f3a80', amount: 0.35, style: 'puffy' }, stars: { amount: 0.7, color: '#dfe6ff' }, disc: { dir: [-0.42, 0.74, -0.4], size: 0.07, color: '#fff6d8', glow: 0.5, kind: 'cateye' } },
  fog: { color: '#2f3578', near: 90, far: 620, max: 0.72 },
  sun: { dir: [-0.42, 0.74, -0.4], color: '#b9ccff', intensity: 0.62, shadow: '#1d2260', shadowStrength: 0.7 },
  ambient: { sky: '#a9b8ff', ground: '#8a6a86', intensity: 0.5 },
  grade: { exposure: 1.06, contrast: 1.08, saturation: 1.14, vignette: 0.32 }, bloom: { strength: 0.62, threshold: 0.9 },
  ambientFx: [{ kind: 'dust', amount: 0.4, color: '#b9ccff' }],
};

/** Writing that would tell people the wrong thing tonight: what it says instead, or '' for "take it down". */
const SAYS: Record<string, string> = {
  'ALL TRAINS': 'HOME', 'VISIT LITTER SQUARE\nSOFT. WARM. YOURS.': 'VISIT BED\nSOFT. WARM. YOURS.', 'HUMANS PAY': 'HUMANS WENT HOME', 'HOP IN.\nIT WILL NOT STOP': 'NOT IN SERVICE\nNOT IN THE MOOD', 'FLOOR ENDS.\nWALL CONTINUES.': 'FLOOR IS BACK.\nWALL TAKES THE CREDIT.',
  'FLOOR RESUMES. SORRY.': 'FLOOR ENDS.\nSTILL.', 'HOLD ON TO YOUR HAT': 'WHOSE HAT IS THIS?', 'ROOF PASSENGERS: PLEASE HOP OFF HERE': 'ROOF PASSENGERS: PLEASE STAY ON', 'MIND THE GAP. IT MINDS YOU.': 'THE GAP HAS GONE TO BED', 'DARK AHEAD\nWIDEN PUPILS': 'LIGHT AHEAD\nNARROW PUPILS',
  'CLOSED FOR\nSIFTING': 'STILL CLOSED FOR\nSIFTING', 'NOW SHOWING: BIRD (3 HOURS)': 'SOLD OUT. TRY NEXT DOOR', 'WAY\nOUT': '', 'WAY UP': '', 'BUS\nSOON': 'BUS\nTOMORROW', 'HOP': '', "DON'T": '', 'NO\nWALKING': '',
};
type Sign = Parameters<TrackKit['sign']>[0];

export class BackKit extends TrackKit {
  /** Set while building something of the front whose last lap is not ours. */
  private asleep = false;
  still(fn: () => void): void { this.asleep = true; try { fn(); } finally { this.asleep = false; } }

  override mat(name: string, spec: Parameters<TrackKit['mat']>[1]): string {
    if (/^(shaft|beam)$/.test(name)) return super.mat(name, { ...spec, color: '#a9c0ff', alpha: 0.13 }); // the moon shines where the sun did
    const dim = ({ metro: 'albedo *= vec3(.60,.64,.96); emissive *= vec3(.62,.62,.85);', mural: 'albedo *= vec3(.62,.62,.9); emissive *= .5;', floor: 'albedo *= vec3(.72,.70,.92);', walk: 'albedo *= vec3(.72,.70,.92);', facade: 'albedo *= vec3(.62,.62,.95);', facade2: 'albedo *= vec3(.62,.62,.95);', sand: 'albedo *= vec3(.80,.74,.92); emissive *= vec3(.45,.5,.95);', tabby: 'albedo *= vec3(.92,.86,1.);' } as Record<string, string>)[name];
    return super.mat(name, dim ? { ...spec, glsl: `${spec.glsl ?? ''} ${dim}` } : spec);
  }
  override mover(name: string, o: Parameters<TrackKit['mover']>[1]): number {
    if (!this.asleep) return super.mover(name, o); const m = o.motion; return super.mover(name, { ...o, motion: (t, p, q, c) => m(t, p, q, { ...c, finalT: -1 } as MotionContext) });
  }
  override zone(...a: Parameters<TrackKit['zone']>): this { return this.asleep && a[0] === 'cannon' ? this : super.zone(...a); }
  /** Boards over the road show their written side to whoever comes, arrows round a bend point the other way, and what is painted on the floor is painted for us. */
  override sign(o: Sign): this {
    const text = o.text !== undefined && o.text in SAYS ? SAYS[o.text] : o.text; if (text === '' && !o.icon) return this; if (o.icon === 'arrowU') return this;
    const s: Sign = { ...o, ...(text === undefined ? {} : { text }) }, [x, y, z] = o.at, hung = x === 0 && y === 0 && z === 0.27;
    if (hung) { if (/arrow/.test(o.icon ?? '')) { if (text) delete s.icon; else s.icon = 'paw'; } return super.sign({ ...s, at: [0, 0, -0.27], rot: 180 }); }
    if (o.icon === 'arrowL' || o.icon === 'arrowR') s.icon = o.icon === 'arrowL' ? 'arrowR' : 'arrowL';
    if (Array.isArray(o.rot) && o.rot[0] === -90) { s.rot = [-90, o.rot[1] + 180, o.rot[2]]; if (text === 'MIND THE') s.at = [x, y, -104.3]; else if (text === 'CAT' && z === -103.4) s.at = [x, y, -99.9]; } // two lines on Tabby Road: the first one has to lie further away from us
    return super.sign(s);
  }
  /** The buns of the bridge fell into the gap together with the bridge. */
  override knock(kind: string, at: V3, o: { rot?: number; scale?: number; color?: Hex } = {}): this { return at[1] === 14 && at[0] > 0 && at[2] < -440 && at[2] > -470 ? this : super.knock(kind, at, { ...o, rot: (o.rot ?? 0) + 180 }); }
  /** Signs of our own: exactly as written. */
  own(o: Sign): this { return super.sign(o); }
  /** A lit board of our own, hung from two rods: reads for whoever looks along `yaw` + 180. */
  plate(at: V3, yaw: number, w: number, h: number, text: string, bg: Hex, fg: Hex = '#fff8e6', rod = 0): this {
    this.deco(() => this.group({ at, rot: yaw }, () => { this.box(w + 0.5, h + 0.5, 0.36, { mat: 'paint', tint: '#1d2048', at: [0, -h / 2 - 0.25, -0.02] }); this.box(w, h, 0.42, { mat: 'paint', tint: bg, at: [0, -h / 2, 0] }); if (rod) for (const x of [-w * 0.4, w * 0.4]) this.cyl(0.12, rod, { mat: 'steel', tint: '#aab4cc', at: [x, h / 2, 0], sides: 6 }); }));
    this.group({ at, rot: yaw }, () => { this.own({ at: [0, 0, 0.26], size: [w * 0.94, h * 0.9], text, font: 'display', fg }); }); return this;
  }
}
