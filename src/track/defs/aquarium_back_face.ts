// FEEDING TIME, what the front puts up, turned round for whoever comes from the other side.
import { Quaternion, Vector3 } from 'three';
import type { V3 } from '../../core/types.ts';
import { rotQuat } from '../kit.ts';
import type { TrackKit } from '../kit.ts';
import { BOARD, CHANNEL, EAST, HALL, LINE, OUT, POLAR } from './aquarium_halls.ts';
import { LIGHTS, turned } from './aquarium_back_plan.ts';
import { lift } from './aquarium_plan.ts';
import type { Pt } from './aquarium_plan.ts';

/** The side of the balcony that has lost its railing. */
const SIDE = -11.6;

/** Yesterday's words and today's. null = taken down. */
const TEXTS: Record<string, string | null> = {
  CLOSED: 'OPEN', 'TONIGHT:\nCLOSED': 'TODAY:\nOPEN', 'SEAL SHOW 3 PM\n(HE IS TIRED)': 'FEEDING TIME 11 AM\n(AND ALL DAY)', 'OPEN\n9 TO 6\n(IN THEORY)': 'OPEN\n9 TO 6\n(REALLY)', 'NIGHT TOURS\nCANCELLED': 'DAY TOURS\nALSO WET',
  'NO RUNNING, PLEASE': 'THANK YOU FOR WALKING', 'THANK YOU FOR WALKING': 'NO RUNNING, PLEASE', 'TOO LATE': 'LUNCH', 'EXIT THROUGH THE GIFT SHOP': 'THIS WAS THE EXIT. HELLO', 'QUEUE FROM HERE:\n3 HOURS': 'QUEUE FROM HERE:\n9 LIVES',
  'STRIKE!   CATS 300   PENGUINS 12': 'STRIKE!   CATS 301   PENGUINS 12', 'TONIGHT: PENGUINS': 'TODAY: PENGUINS', 'ON LOAN: 3 BONES\n(ASK THE DOG)': '3 BONES RETURNED\n(A BIT CHEWED)', 'DO NOT CLIMB\nON THE WHALE': 'THANK YOU FOR NOT\nCLIMBING ON THE WHALE',
  'JELLYFISH: BOUNCE\nAT YOUR OWN RISK': null, BOUNCY: null, SENSIBLE: null, 'MISSED? CLIMB!': null, 'YOU MUST BE\nTHIS FLUFFY\nTO BOUNCE': null,
};
/** What is written on the other side of boards that stand with their back to us. */
const BACKS: Record<string, string> = {
  'OTTO HEARD\nIT TOO': 'ON YOUR LEFT:\nFISH', 'WE HEARD THAT': 'ON YOUR RIGHT:\nMORE FISH', 'NOT EVEN\nA LITTLE': 'ABOVE YOU:\nALSO FISH', 'DO NOT TAP\nTHE GLASS': 'THEY HAVE\nPAID',
  'ON LOAN: 3 BONES\n(ASK THE DOG)': '3 BONES RETURNED\n(A BIT CHEWED)', 'PLEASE DO NOT\nENCOURAGE BRUNO': 'BRUNO HAS\nEATEN. TWICE', 'LANE 1:\nSHARKS': 'BOOKED:\nOTTO', 'LANE 2:\nBIGGER SHARKS': 'BOOKED:\nOTTO, TOO', 'LANE 3:\nBEGINNERS': 'BOOKED:\nREST OF OTTO',
  'THE BIG TANK': 'THE JELLYFISH HALL', 'TRY NOT TO LOOK LIKE FOOD': 'MIND YOUR HEAD. THEY MIND THEIRS', 'FREE\nGERALD': 'FREE\nHERRING', 'NOT A\nSNACK': 'STILL NOT\nA SNACK', 'GLUG!': 'GLUG?', 'TAP YOUR\nOWN GLASS': 'IT IS\nELEVEN', 'LONGER\nLUNCHES': 'SECOND\nLUNCHES', 'WE ARE NOT\nA SCREENSAVER': 'WE ARE\nHUNGRY',
};
/** These hang free and are turned to face whoever comes from the other side. */
const TURNED = new Set(['MIND THE TONSILS', 'NO RUNNING\nNO DIVING\nNO CATS', 'DO NOT CLIMB\nON THE WHALE']);

/** Belts and currents run the other way, boost pads and arrows point back. */
export function aboutFace(k: TrackKit, build: () => void): void {
  const own = { road: k.road, box: k.box, wedge: k.wedge, boostPad: k.boostPad, group: k.group, rail: k.rail, curve: k.curve, wall: k.wall, add: k.add, sign: k.sign, mover: k.mover, knock: k.knock };
  /** Drawn along the way we go, so that the pictures on them stand upright. */
  const LAID = new Set(['runner', 'belt', 'deck', 'plank', 'walkway']);
  const back = <T extends { surf?: unknown }>(o: T): T => { const s = o.surf as { push?: V3 } | undefined; return s && typeof s === 'object' && s.push ? { ...o, surf: { ...s, push: s.push.map((v) => -v) } } : o; };
  Object.assign(k, {
    road: (p: Parameters<typeof k.road>[0], o: Parameters<typeof k.road>[1]) => { const last = o.mat === 'runner' && Math.abs(p[p.length - 1].p[2] + 16) < 0.01, q = last ? lift(p as Pt[], 0.02) : p, r = own.road.call(k, LAID.has(o.mat) ? turned(q as Pt[]) : p, back(o)); return LAID.has(o.mat) ? own.curve.call(k, p) : r; }, // whoever asked for the road still gets it the way it was asked for
    box: (w: number, h: number, d: number, o: Parameters<typeof k.box>[3]) => {
      if (o.mat === 'floor' && d === HALL.z1 - 58 && o.at) return own.box.call(k, w, h, d - 0.2, { ...o, at: [o.at[0], o.at[1], o.at[2] - 0.1] }); // ends just before the wall: from the tunnel one sees both
      return own.box.call(k, o.mat === 'lamp' && w === OUT - EAST ? w - 0.2 : w, h, d, o.mat === 'belt' ? { ...back(o), rot: 180 } : back(o));
    },
    // the whale has one on its back; ours in its belly is put up along with it, because it has to swing with the whale
    boostPad: (at: V3, dir: number | V3, o?: Parameters<typeof k.boostPad>[2]) => { if (at[0] === 0 && at[1] > 35 && at[2] === -13) own.boostPad.call(k, [0, 23.78, -14], [-3.8, 0, 0], { w: 4.4, l: 6 }); return own.boostPad.call(k, at, typeof dir === 'number' ? dir + 180 : dir, o); },
    // the ramp at the channel stands on the other bank now
    wedge: (w: number, h: number, d: number, o: Parameters<typeof k.wedge>[3]) => own.wedge.call(k, o.at?.[2] === CHANNEL.z1 + 3.5 ? w - 0.2 : w, h, d, o.at?.[2] === CHANNEL.z1 + 3.5 ? { ...o, at: [o.at[0], o.at[1], CHANNEL.z0 - 3.5], rot: 0 } : o),
    // no springboard: it pointed at a catwalk that has been taken in for painting
    group: (o: Parameters<typeof k.group>[0], fn: () => void) => { if (o.at !== BOARD.at) own.group.call(k, o, fn); },
    // the fairy lights go somewhere else today
    rail: (p: V3[], o: Parameters<typeof k.rail>[1]) => own.rail.call(k, p === LINE ? LIGHTS : p, o),
    curve: (p: Parameters<typeof k.curve>[0], o: Parameters<typeof k.curve>[1]) => own.curve.call(k, p[0].p === LINE[0] ? LIGHTS.map((q) => ({ p: q })) : p, o),
    sign: (o: Parameters<typeof k.sign>[0]) => {
      const text = o.text !== undefined && o.text in TEXTS ? TEXTS[o.text] : o.text; if (text === null) return; const r: V3 = typeof o.rot === 'number' ? [0, o.rot, 0] : [...(o.rot ?? [0, 0, 0])] as V3;
      if (Math.abs(Math.sin((r[0] * Math.PI) / 180)) > 0.9) r[2] += 180; else if (o.text !== undefined && TURNED.has(o.text)) r[1] += 180; // what lies flat is turned on the spot
      own.sign.call(k, { ...o, text, rot: r, icon: o.icon === 'arrowR' ? 'arrowL' : o.icon });
      const b = o.text === undefined ? undefined : BACKS[o.text]; if (b) { const n = new Vector3(0, 0, -0.75).applyQuaternion(rotQuat(r, new Quaternion())); own.sign.call(k, { ...o, text: b, at: [o.at[0] + n.x, o.at[1] + n.y, o.at[2] + n.z], rot: [-r[0], r[1] + 180, -r[2]] }); }
    },
    // the skittles stand where the leap from the pier comes down, with their point towards it
    knock: (kind: string, at: V3, o?: Parameters<typeof k.knock>[2]) => own.knock.call(k, kind, kind === 'skittle' ? [188.4 - at[0], at[1] + 0.02 + (at[0] - 78.4) * 0.0107, at[2]] : at, kind === 'skittle' ? { ...o, rot: 90 } : o),
    // the columns of bubbles stood on the landings of a ramp that is not there; the kindergartens would cross where the leap from the pier comes down and right behind the boxes, so today they sit on the stands
    mover: (name: string, o: Parameters<typeof k.mover>[1]) => { if (!/^(column|penguin\d)/.test(name)) own.mover.call(k, name, o); },
    // the balcony has a door on the side of the scratching post
    wall: (a: [number, number], b: [number, number], o: Parameters<typeof k.wall>[2]) => (a[0] === SIDE ? k : a[0] === POLAR.x1 && b[0] === POLAR.x1 ? own.wall.call(k, [a[0] - 0.06, a[1]], [b[0] - 0.06, b[1]], { ...o, t: 1.88 }) : own.wall.call(k, a, b, o)), // a little thinner on the side of the pool, where other things end flush with it
    add: (s: Parameters<typeof k.add>[0], o: Parameters<typeof k.add>[1]) => (o.at && Math.abs(o.at[0] - SIDE - 0.25) < 0.3 && o.at[1] > 33 && o.at[2] > 64 && o.at[2] < 88.5 ? k : own.add.call(k, s, o)),
  });
  try { build(); } finally { for (const key of Object.keys(own)) delete (k as unknown as Record<string, unknown>)[key]; }
}
