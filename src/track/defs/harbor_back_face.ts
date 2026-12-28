// LOW TIDE, about face. The front's own furniture, for cats who come from the other side: what is painted on the road turns round, signs say something else, and what swims goes down with the sea.
import { Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { C, W } from './harbor_paint.ts';
import { PLANK, QUAY, RISE, STAGE, STEP, WALK, YARD } from './harbor_shore.ts';
import { CHUTE, RAMP } from './harbor_works.ts';
import { LOW, tide } from './harbor_back_plan.ts';

/** What the front says, and what it says today. null = nothing at all. */
const TEXTS: Record<string, string | null> = {
  'NO RUNNING': 'ALMOST', ALMOST: 'NOW RUN', 'LAND HERE': 'LEAP HERE', 'NOT BAD': 'HOLD ON', 'LAST WARM SPOT': 'FIRST WARM SPOT', 'NEW CAT': 'LIVES:', PUFF: 'PHEW', PANT: 'WHEE',
  'MIND THE GAP': null, 'GAP: MINDED': 'MIND THE CHAIN', WHEEEE: 'NOT WHEEEE', 'BRAKES ARE FOR DOGS': 'UPHILL IS FOR GOATS', 'BOATS LAND HERE. SO DO CATS': null, UNSINKABLE: 'STUCK', 'STILL FLOATING': 'NOT FLOATING',
};
/** Boards that turn their back on us get something written on it. */
const BACKS: Record<string, string> = {
  'GULL\nAHEAD': 'GULL\nBEHIND', 'HE WAS\nHERE FIRST': 'HE IS\nSTILL HERE', 'SOUP OF\nTHE DAY:\nMILK': 'SOUP OF\nTHE NIGHT:\nMILK', 'BUY ONE,\nGET\nSTARED AT': 'CLOSED.\nWE STILL\nSTARE', 'COD\nTODAY.\nODD\nTOMORROW': 'IT IS\nTOMORROW.\nODD', 'NO\nTASTING.\nNO\nLICKING': 'WHO\nLICKED\nTHIS?',
  'SLIPPERY WHEN FISH': 'STILL FISH', 'CRABS\n(SIDEWAYS)': 'SHORT CUT.\nBRING TOWEL', 'WIPE YOUR\nPAWS': 'WELL,\nTOO LATE', 'DO NOT ROLL\nIN THE CATNIP': 'WE SAW\nTHAT', 'THIS WAS YOUR IDEA': 'UP. ON ICE. FINE', 'SEA (WET)': 'SEA (OUT)', 'LAND (DRY)': 'LAND (IN)', 'IT IS FINE.\nYOU HAVE NINE': 'EASY PART\nFROM HERE', 'NO.\nQUAY': 'STILL\nNO', 'NOT\nFOR SALE': 'STILL NOT\nFOR SALE',
  'SOUTH\nPOLE?': 'NORTH\nPOLE?', 'CLOSE THE DOOR.\nWERE YOU BORN IN A BOX?': 'THANK YOU. IT WAS COLD', 'NO LICKING\nTHE WALLS': 'TONGUE\nBACK IN',
};
/** What the whale is heard doing. She is not here: no water. */
const WHALE = new Set(['sfx:thunder', 'sfx:splash', 'sfx:steam']);
/** Everything of the front that swims. */
const AFLOAT = new Set(['tug', 'leaper', 'ring', 'angler', 'moored', 'liner']);
/** The tug keeps to where there is water both ways. */
const OUT: Record<string, number> = { tug: -46, leaper: -70, ring: -70 };

/** The windsock hangs where the wire goes up today: a taller mast, a step aside. */
const SOCK: V3 = [-111.4, 14, 11.4], HIGHER: V3 = [0, 8, 1.7];
const ROADS = [QUAY, PLANK, STAGE, WALK, STEP, YARD, RISE, CHUTE, RAMP];
const N = new Vector3(), Q = new Quaternion();

/** Runs `build` while the kit turns whatever the front puts up. */
export function aboutFace(k: TrackKit, build: () => void): void {
  const own = { add: k.add, sign: k.sign, mover: k.mover, group: k.group, spectator: k.spectator, zone: k.zone, place: k.place }, at = (p?: V3): V3 => k.toWorld(p ?? [0, 0, 0]), still = (): boolean => k['moverIndex'] < 0;
  k.add = (s, o) => {
    if (still() && o.mat === 'foam') return k; // the edge of the water is somewhere else today
    if (still() && o.mat === 'mark' && o.tint === C.navy && !o.at) return k; // arrows on the scratching wall, for cats who come the other way
    if (still() && o.at && o.at[0] === SOCK[0] && o.at[2] === SOCK[2]) return own.add.call(k, s, { ...o, at: [SOCK[0], o.at[1] + HIGHER[1], SOCK[2] + HIGHER[2]] });
    if (still() && o.mat === 'sisal' && o.at?.[1] === 6 && o.at[2] === 79.7) return own.add.call(k, s, { ...o, at: [o.at[0], 5.93, o.at[2]] }); // the net below the roof: nobody saw its upper edge until the wires led there
    if (still() && o.mat?.startsWith('boost') && typeof o.rot === 'number') return own.add.call(k, s, { ...o, rot: o.rot + 180 }); // the pads in the ice hall
    return own.add.call(k, s, o.mat === 'mark' && typeof o.rot === 'number' ? { ...o, rot: o.rot + 180 } : o);
  };
  k.place = (name, o) => { // the four boxes under the bridge stand a little in each other, and today we drive along them: each gets a size of its own
    if (name !== 'low' || !o.at || o.at[2] < 212) return own.place.call(k, name, o);
    const far = o.at[0] < -100 ? 1 : 0, left = o.at[2] < 218 ? 1 : 0, w = 1 - far * 0.03; return own.place.call(k, name, { ...o, at: [o.at[0] + left * 0.08, 0, 218 + (o.at[2] - 218) * w], scale: [w, 1.17 - far * 0.03 - left * 0.012, 1] });
  };
  k.spectator = (p, yaw, o) => { // they look towards whoever is coming, and we come from the other end of the road
    const w = at(p); let near = 1e9, tx = 0, tz = 1; for (const { pts } of ROADS) for (let i = 1; i < pts.length; i++) { const a = pts[i - 1].p, b = pts[i].p, d = Math.hypot(b[0] - w[0], b[1] - w[1], b[2] - w[2]); if (d < near) { const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; near = d; tx = (b[0] - a[0]) / l; tz = (b[2] - a[2]) / l; } }
    const x = Math.sin((yaw * Math.PI) / 180), z = Math.cos((yaw * Math.PI) / 180), f = near < 45 && still() ? 2 * (x * tx + z * tz) : 0; return own.spectator.call(k, p, (Math.atan2(x - f * tx, z - f * tz) * 180) / Math.PI, o);
  };
  k.zone = (kind, c, size, o) => (o?.name && WHALE.has(o.name) ? k : own.zone.call(k, kind, c, size, o));
  k.sign = (o) => {
    const text = o.text !== undefined && o.text in TEXTS ? TEXTS[o.text] : o.text; if (text === null) return k;
    if (o.text !== undefined && o.text in BACKS) k.group({ at: o.at, rot: o.rot }, () => { k.box(o.size[0], o.size[1], 0.16, { mat: 'paint', tint: '#fff2dc', at: [0, -o.size[1] / 2, -0.95], solid: false }); own.sign.call(k, { at: [0, 0, -1.09], rot: 180, size: o.size, text: BACKS[o.text!], fg: '#3a3350' }); });
    if (o.icon === 'chevrons') { const [x, , z] = at(o.at), stage = x > 80 && z > 150; own.group.call(k, { at: o.at, rot: o.rot }, () => own.sign.call(k, { ...o, at: [0, 0, stage ? -0.52 : 0], rot: [0, stage ? 180 : 0, 180] })); return k; } // they point round the bend the other way; on the stage we see the back of the board
    if (o.icon === 'arrowR' && at(o.at)[0] < -250 && o.text) return own.sign.call(k, { ...o, icon: 'arrowL' });
    N.set(0, 0, 1).applyQuaternion(Q.copy(k['worldQuat'](o.rot))); const r = o.rot; const ground = N.y > 0.8 && Array.isArray(r);
    return own.sign.call(k, { ...o, text, ...(ground ? { rot: [r[0], r[1], r[2] + 180] as V3 } : {}) });
  };
  k.mover = (name, o) => own.mover.call(k, name, name === 'windsock' ? { ...o, motion: (t, p, q, c) => { o.motion(t, p, q, c); p.y += HIGHER[1]; p.z += HIGHER[2]; } } : AFLOAT.has(name) ? { ...o, motion: (t, p, q, c) => { o.motion(t, p, q, c); p.y += tide(t, c) - W; p.x += OUT[name] ?? 0; } } : o);
  k.group = (o, fn) => own.group.call(k, still() && o.at && o.at[1] === W && Math.hypot(o.at[0], o.at[2] - 100) > 230 ? { ...o, at: [o.at[0], LOW + 1, o.at[2]] } : o, fn); // ships in the mist: nobody sees how deep they lie
  try { build(); } finally { Object.assign(k, own); }
}
