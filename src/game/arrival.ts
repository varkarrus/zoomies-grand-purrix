// A cat that has been won comes in a box: the one Meowna came in (boxset.ts), on the same stage, only that nobody minds. It stands there, and something in it
// cannot wait, each in its own way (WAYS). One press, whoever it is that presses, and it is out. The words are in ui/unboxing.ts, and the card with the name comes after it.
//
//   wait   as long as anybody likes. The box does a round of what it does, and then another
//   open   three and a half seconds or so. Another press, and we have seen it
//   over
import * as THREE from 'three';
import type { Mood } from '../audio/voice.ts';
import type { SfxName } from '../audio/sfx.ts';
import { catById } from '../cats/roster.ts';
import { CatVisual } from '../cats/visual.ts';
import { clamp01, damp, lerp } from '../core/math.ts';
import type { CatAnimInput, CatStatus, LightData } from '../core/types.ts';
import type { FxSystem } from '../gfx/fx.ts';
import type { GfxRenderer, RenderView } from '../gfx/renderer.ts';
import { madeFor } from '../gfx/toon.ts';
import { TrackView } from '../gfx/trackview.ts';
import { AWAY, BOX, boxSet, HUB, SIDES, type BoxSet, type Parcel, type Part } from './boxset.ts';
import type { Sound } from './sound.ts';

const FOV = 26, RAD = Math.PI / 180, TAU = Math.PI * 2, TAN = Math.tan((FOV * RAD) / 2), CALM = { leaderLap: 1, finalT: -1 };
/** Whoever is still pressing on because of what came before does not mean the box. */
const EARLY = 0.45, SEEN = 0.5;
const smooth = (a: number, b: number, x: number): number => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
/** Up at a, down again at b. */
const bump = (a: number, b: number, x: number): number => (x <= a || x >= b ? 0 : Math.sin(((x - a) / (b - a)) * Math.PI));
/** Something that hits the ground at a, and what is left of it. */
const thud = (a: number, x: number, long = 0.09): number => (x < a ? 0 : Math.exp(-(x - a) / long));

/** Everything that moves, as it is at one moment. The box turns about a point on the floor, `px` to the right of its middle. */
const REST = {
  x: 0, y: 0, px: 0, yaw: 0, roll: 0, pitch: 0, belly: 0, /** 0 shut .. 1 folded out */ lid0: 0, lid1: 0, lid2: 0, lid3: 0, /** 0 standing .. 1 on the floor */ fall: 0,
  /** Eyes at the hole, and where they look. */ look: 0, side: 0, gx: 0, gy: 0, blink: 0, wide: 0.1,
  /** 0 in the box .. 1 out of it: where then, how high, and which way round. */ out: 0, cx: 0, cy: 0, cz: 0, face: 0, lean: 0, /** 0 small enough for the box .. 1 as large as life */ size: 0, /** 1 as deep as a cat, 0 as deep as a sheet of cardboard */ deep: 1, flat: 0, ghost: 0,
  paw: 0, beck: 0, shine: 0, /** The picture: how high it is, what is in the middle. */ h: 2.9, my: 1.02, mx: 0,
};
type Now = typeof REST; const FIELDS = Object.keys(REST) as (keyof Now)[];
type Cue = [at: number, name: SfxName, vol?: number, rate?: number];

interface Way {
  parcel: Parcel; /** Seconds of one round. */ round: number; stir(t: number, s: Now): void; stirs: Cue[]; /** A little something from the lid, now and then. */ leak?: number;
  long: number; open(t: number, s: Now): void; opens: Cue[]; cry: [at: number, mood: Mood]; pose(t: number): CatAnimInput['pose']; /** When there is something to throw, and when the paws touch the floor. */ pop: number; lands: number; bow: number;
}

/** Up over the edge and down on all fours, while the walls fall over. */
const leap = (t: number, s: Now): void => {
  s.belly = 0.09 * bump(0, 0.16, t); s.y = -0.0; s.lid0 = s.lid1 = s.lid2 = s.lid3 = smooth(0.1, 0.2, t); s.fall = Math.min(1, Math.max(0, t - 0.12) / 0.34) ** 2; s.fall -= 0.07 * thud(0.46, t) * Math.abs(Math.sin((t - 0.46) * 19));
  const k = clamp01((t - 0.1) / 0.55); s.out = smooth(0, 0.6, k); s.size = smooth(0, 0.7, k); s.cy = 1.15 * Math.sin(k * Math.PI) * (1 - 0.35 * k); s.flat = 0.6 * thud(0.65, t, 0.08); s.h = t < 0.75 ? 3.4 : 2.5; s.my = t < 0.75 ? 1.12 : 0.72;
};

const ANY: Way = {
  parcel: { label: 'CONTENTS: 1 CAT' }, round: 2.6, stirs: [[0.3, 'politeKnock'], [0.46, 'politeKnock'], [1.5, 'boxShake', 0.6]],
  stir(t, s) { const r = bump(1.5, 1.75, t); s.roll = 0.02 * r * Math.sin(t * 60); s.x = 0.02 * r * Math.sin(t * 47); s.belly = 0.02 * (thud(0.3, t) + thud(0.46, t)); s.look = smooth(0.7, 0.8, t) * (1 - smooth(2.3, 2.42, t)); s.blink = bump(1.1, 1.24, t); s.gx = 0.6 * Math.sin(t * 2.2); },
  long: 3.2, open: leap, opens: [[0.06, 'boxBurst'], [0.62, 'land']], cry: [0.75, 'happy'], pose: (t) => (t < 0.5 ? 'loaf' : 'sit'), pop: 0.12, lands: 0.65, bow: 0.12,
};

const WAYS: Record<string, Way> = {
  // Somebody opens the lid from inside, one flap at a time and without a sound, because that is how one opens a lid. Then she comes down the way a feather does.
  ceviche: {
    parcel: { label: 'CONTENTS: 1 PRINCESS', glow: '#ffedbe' }, round: 3.6, stirs: [[0.5, 'boxGlow', 0.22, 1.335]],
    stir(t, s) { const up = smooth(0.4, 1, t) * (1 - smooth(2.5, 3.1, t)); s.lid0 = 0.16 * up; s.lid1 = 0.11 * up; s.lid2 = s.lid3 = 0.05 * up; s.look = smooth(0.2, 0.5, t); s.blink = smooth(1.5, 1.85, t) * (1 - smooth(2.15, 2.6, t)); /* slowly, and she means it */ s.gy = 0.3; s.gx = 0.3 * Math.sin((t / 3.6) * TAU); s.wide = 0.25; s.belly = 0.008 * Math.sin((t / 1.8) * TAU); },
    long: 4.3, open(t, s) {
      s.lid0 = smooth(0, 0.34, t); s.lid1 = smooth(0.14, 0.48, t); s.lid2 = smooth(0.26, 0.6, t); s.lid3 = smooth(0.36, 0.7, t); s.shine = smooth(0.1, 0.5, t) * (1 - smooth(1.5, 2.1, t)); s.fall = smooth(1.7, 2.4, t); s.look = 1 - smooth(0, 0.2, t); const down = smooth(1.55, 2.9, t), air = smooth(0.4, 1.35, t) * (1 - smooth(2.6, 2.95, t));
      s.out = smooth(0.4, 0.95, t); s.size = smooth(0.7, 1.3, t); s.cy = 1.3 * smooth(0.4, 1.4, t) * (1 - down); s.cx = 0.24 * air * Math.sin((t - 1.4) * 3.1); s.lean = -0.09 * air * Math.cos((t - 1.4) * 3.1); s.face = 0.3 * air * Math.sin((t - 1.4) * 3.1); s.flat = 0.1 * thud(2.92, t, 0.16);
      s.gy = -0.2; s.blink = smooth(3.15, 3.4, t) * (1 - smooth(3.6, 3.95, t)); s.wide = 0.2; s.h = lerp(3.7, 2.55, smooth(1.7, 2.8, t)); s.my = lerp(1.4, 0.78, smooth(1.7, 2.8, t));
    },
    opens: [[0.02, 'boxFlaps', 0.35, 1.15], [0.12, 'boxGlow', 0.8, 1.335], [2.36, 'boxFlaps', 0.35, 0.9], [2.92, 'land', 0.35]], cry: [3.05, 'trill'], pose: (t) => (t < 2.5 ? 'loaf' : 'sit'), pop: 0.55, lands: 2.92, bow: 0.3,
  },
  // Contents settle in transit. This one has not: it has been at sea since it was packed, and there is one eye at the hole, watching the horizon.
  patches: {
    parcel: { label: 'CONTENTS: 1 CAPTAIN' }, round: 3.2, stirs: [[0.35, 'boxCreak', 0.5, 0.9], [1.95, 'boxCreak', 0.5, 0.8]],
    stir(t, s) { const a = (t / 3.2) * TAU; s.px = Math.sin(a) > 0 ? 0.6 : -0.6; s.roll = -0.11 * Math.sin(a); s.y = 0.015 * Math.abs(Math.sin(a)); s.pitch = 0.02 * Math.cos(a * 2); s.look = 1; s.wide = 0; s.gx = 0.85 * Math.sin(a + 1.9); s.blink = bump(1.45, 1.6, t); },
    long: 3.7, open(t, s) {
      const k = clamp01((t - 0.62) / 0.5); s.px = t < 0.32 ? 0.6 : -0.6; s.roll = t < 0.32 ? -0.19 * Math.sin((t / 0.32) * Math.PI) : 0.23 * bump(0.32, 0.72, t); s.belly = 0.1 * thud(0.72, t); s.look = 1 - smooth(0.4, 0.55, t); s.lid0 = s.lid1 = s.lid2 = s.lid3 = smooth(0.6, 0.74, t); // two seas, and the second one is over the side
      s.fall = Math.min(1, Math.max(0, t - 0.7) / 0.34) ** 2 - 0.07 * thud(1.04, t) * Math.abs(Math.sin((t - 1.04) * 19)); s.out = smooth(0, 0.6, k); s.size = smooth(0, 0.7, k); s.cy = 0.9 * Math.sin(k * Math.PI) * (1 - 0.35 * k); s.flat = 0.5 * thud(1.12, t, 0.08);
      s.lean = 0.13 * Math.sin((t - 1.12) * 3.9) * smooth(1.12, 1.3, t) * (1 - smooth(1.9, 2.7, t)); /* the floor does not move here. It takes a moment */ s.gx = 0.5 * bump(1.7, 2.5, t); s.wide = 0; s.h = t < 1.2 ? 3.4 : 2.5; s.my = t < 1.2 ? 1.12 : 0.74;
    },
    opens: [[0.04, 'boxCreak', 0.7, 0.85], [0.36, 'boxCreak', 0.8, 0.7], [0.7, 'boxBurst'], [1.12, 'landHeavy', 0.6]], cry: [2.62, 'meow'], pose: (t) => (t < 1.0 ? 'loaf' : t < 2.55 ? 'idle' : 'sit'), pop: 0.72, lands: 1.12, bow: 0.72,
  },
  // Practising. A little higher every time, with a look at where the edge is in between.
  saffron: {
    parcel: { label: 'CONTENTS: PART LEOPARD' }, round: 3, stirs: [[0.36, 'boxShake', 0.35], [0.98, 'boxShake', 0.5], [1.7, 'land', 0.6]],
    stir(t, s) { for (const [at, high, long] of [[0.1, 0.09, 0.26], [0.66, 0.18, 0.32], [1.24, 0.34, 0.46]]) { s.y += high * bump(at, at + long, t); s.belly += 0.05 * bump(at - 0.1, at + 0.02, t) + 0.06 * thud(at + long, t); s.pitch += 0.05 * high * Math.sin((t - at) * 14) * bump(at, at + long, t); } s.look = smooth(1.9, 2.0, t) * (1 - smooth(2.75, 2.85, t)); s.gy = 0.8; s.gx = 0.5 * Math.sin((t - 1.9) * 6); s.wide = 0.35; },
    long: 3.6, open(t, s) {
      const k = clamp01((t - 0.24) / 0.92), arc = Math.sin(k * Math.PI); s.belly = 0.12 * bump(0, 0.26, t); s.lid0 = s.lid1 = s.lid2 = s.lid3 = smooth(0.22, 0.32, t); s.fall = Math.min(1, Math.max(0, t - 0.26) / 0.36) ** 2 - 0.07 * thud(0.62, t) * Math.abs(Math.sin((t - 0.62) * 19)); s.look = 1 - smooth(0.1, 0.2, t);
      s.out = smooth(0, 0.35, k); s.size = smooth(0, 0.4, k); s.cy = 1.95 * arc; s.face = TAU * smooth(0.22, 0.9, k); s.lean = 0.12 * Math.sin(k * TAU); s.flat = 0.7 * thud(1.16, t, 0.08); s.wide = 0.3 * (1 - smooth(1.9, 2.1, t)); s.blink = bump(2.1, 2.5, t); s.h = t < 1.16 ? 4.2 : 2.5; s.my = t < 1.16 ? 1.66 : 0.74;
    },
    opens: [[0.2, 'boxBurst'], [0.3, 'whoosh', 0.6], [1.16, 'land']], cry: [1.35, 'happy'], pose: (t) => (t < 0.6 ? 'loaf' : t < 1.6 ? 'idle' : 'sit'), pop: 0.28, lands: 1.16, bow: 0.26,
  },
  // The wave was meant for you.
  lucky: {
    parcel: { label: 'CONTENTS: 1 LUCK', paw: '#ffc933' }, round: 2.4, stirs: [[0.12, 'boxBell'], [0.72, 'boxBell'], [1.32, 'boxBell'], [1.92, 'boxBell', 0.7]],
    stir(t, s) { s.lid1 = 0.82; s.paw = 1; s.beck = 0.5 - 0.5 * Math.cos((t / 0.6) * TAU); s.look = 1; s.wide = 0; s.blink = 0; s.roll = 0.012 * Math.sin((t / 1.2) * TAU); s.belly = 0.012 * s.beck; },
    long: 3.5, open(t, s) { leap(t, s); s.paw = 1 - smooth(0, 0.1, t); s.wide = 0; }, opens: [[0.02, 'boxBell', 1, 1.335], [0.06, 'boxBurst'], [0.62, 'land'], [1.0, 'boxBell'], [1.48, 'boxBell'], [1.96, 'boxBell'], [2.44, 'boxBell', 0.8], [2.92, 'boxBell', 0.6]], cry: [0.8, 'happy'], pose: (t) => (t < 0.42 ? 'loaf' : 'wave'), pop: 0.12, lands: 0.65, bow: 0.12,
  },
  // He is a box, after all: it goes for a walk. What is in it has been packed flat.
  boxcar: {
    parcel: { label: 'CONTENTS: 1 BOX' }, round: 3.2, stirs: [[0.26, 'boxShake', 0.35], [0.66, 'boxShake', 0.35], [1.06, 'boxShake', 0.45], [1.86, 'boxShake', 0.35], [2.26, 'boxShake', 0.35], [2.66, 'boxShake', 0.45]],
    stir(t, s) { // three steps to the right on two corners, a look, and three back
      const back = t > 1.6, u = back ? t - 1.6 : t, n = Math.min(2, Math.floor(u / 0.4)), k = u < 1.2 ? clamp01((u - n * 0.4) / 0.28) : 1, way = back ? -1 : 1, foot = n % 2 ? -1 : 1, at = (n + k * k * (3 - 2 * k)) * 0.09; s.x = way * (at - 0.135); s.px = foot * 0.6; s.roll = u < 1.2 ? -foot * 0.13 * Math.sin(k * Math.PI) : 0; s.yaw = 0.1 * way * Math.sin((Math.min(1, u / 1.2) - 0.5) * Math.PI); s.belly = u < 1.2 ? 0.02 * thud(n * 0.4 + 0.26, u, 0.05) : 0;
      s.look = 1; s.wide = 0.2; s.gx = 0.9 * way * (u < 1.25 ? 1 : 1 - 2 * smooth(1.25, 1.38, u)); s.blink = bump(1.3, 1.42, u);
    },
    long: 3.7, open(t, s) {
      const down = 0.46, f = Math.max(0, t - down); s.belly = 0.08 * bump(0, 0.14, t); s.y = 0.52 * bump(0.12, down, t); s.lid0 = s.lid1 = s.lid2 = s.lid3 = smooth(down - 0.02, down + 0.08, t); s.fall = Math.min(1, f / 0.3) ** 2 - 0.07 * thud(down + 0.3, t) * Math.abs(Math.sin((f - 0.3) * 19)); s.look = 1 - smooth(0.02, 0.1, t);
      s.out = smooth(down - 0.04, down + 0.04, t); s.size = smooth(down - 0.02, down + 0.2, t); s.deep = 1 - s.out; s.lean = 0.16 * thud(down + 0.2, t, 0.35) * Math.sin((f - 0.2) * 17); // a sheet of cardboard, with a cat on it
      s.face = TAU * smooth(1.05, 1.85, t); const p = Math.max(0, t - 1.9); if (p) { s.deep = 1 + (p < 0.4 ? 0.42 * Math.exp(-p / 0.1) * Math.cos(p * 26) - Math.exp(-p / 0.028) : 0); s.cy = 0.42 * bump(1.9, 2.3, t); s.flat = 0.5 * thud(2.3, t, 0.08) - 0.25 * bump(1.88, 2.06, t); s.face = 0.35 * smooth(1.95, 2.25, t); }
      s.wide = 0.2 + 0.5 * bump(1.88, 2.4, t); s.h = t < 0.6 ? 3.3 : 2.55; s.my = t < 0.6 ? 1.1 : 0.76;
    },
    opens: [[0.1, 'whoosh', 0.5], [0.46, 'landHeavy', 0.7], [0.48, 'boxFlaps'], [0.76, 'knockPaper', 0.7], [1.08, 'pageTurn', 0.8], [1.9, 'cardPop'], [2.3, 'land']], cry: [2.02, 'happy'], pose: (t) => (t < 0.4 ? 'loaf' : 'idle'), pop: 1.92, lands: 2.3, bow: 0.46,
  },
  // Left and right of the hole at once, or neither. The box is the two hundred and fifty-first.
  schrody: {
    parcel: { label: 'CONTENTS: 0-1 CATS' }, round: 3.4, stirs: [[0.95, 'politeKnock', 1, 0.94], [2.35, 'politeKnock', 1, 1.06]],
    stir(t, s) { const second = t > 1.5, u = second ? t - 1.4 : t; s.look = smooth(0.15, 0.27, u) * (1 - smooth(0.86, 0.94, u)); s.side = second ? 0.13 : -0.13; s.gx = second ? -0.7 : 0.7; s.wide = 0.15; s.belly = 0.03 * thud(0.95, u); s.roll = (second ? 1 : -1) * 0.022 * thud(0.95, u, 0.12); /* the knock comes from where the eyes were not */ },
    long: 3.7, open(t, s) {
      const go = 0.42, k = clamp01((t - go) / 0.46), f = Math.max(0, t - go - 0.46); s.px = -BOX.w / 2; s.roll = (Math.PI / 2) * (k * k - 0.055 * thud(go + 0.46, t, 0.1) * Math.abs(Math.sin(f * 17))) + 0.03 * bump(0.24, 0.4, t); s.x = -0.12 * smooth(go + 0.1, go + 0.6, t); s.lid0 = 0.72 * smooth(0.7, 0.9, t); s.lid1 = 0.9 * smooth(0.72, 0.9, t); s.lid2 = 0.55 * smooth(0.7, 0.95, t); s.lid3 = 0.92 * smooth(0.66, 0.86, t);
      s.out = smooth(go - 0.02, go + 0.02, t); s.size = smooth(go, go + 0.36, t); s.cx = 0.3; s.cz = -0.1; s.ghost = 0.85 * (1 - smooth(go + 0.3, go + 0.85, t)); s.face = lerp(-0.85, -0.12, smooth(1.55, 1.95, t)); s.gx = lerp(-0.7, 0, smooth(1.6, 1.8, t)); s.blink = bump(2.0, 2.3, t); s.wide = 0; s.h = t < 1.5 ? 3.0 : 2.65; s.my = t < 1.5 ? 0.95 : 0.8; s.mx = -0.3 * smooth(0.3, 1, t);
    },
    opens: [[0.4, 'boxCreak', 0.7, 1.2], [0.86, 'boxBurst', 0.75], [0.9, 'boxFlaps'], [1.16, 'knockPaper', 0.6]], cry: [2.05, 'meow'], pose: (t) => (t < 0.4 ? 'loaf' : t < 1.5 ? 'wave' : 'sit'), pop: 0.88, lands: 9, bow: 0.8,
  },
  // Not heavy. She comes up like the moon and has a look at who it was.
  nebula: {
    parcel: { label: 'CONTENTS: 1 SKY', glow: '#a78bff' }, round: 4, stirs: [[0.4, 'boxGlow', 0.35]], leak: 0.85,
    stir(t, s) { const a = (t / 4) * TAU; s.y = 0.15 + 0.05 * Math.sin(a * 2); s.yaw = 0.09 * Math.sin(a); s.roll = 0.03 * Math.sin(a + 1); s.pitch = 0.025 * Math.sin(a * 2 + 2); const q = 0.075 + 0.05 * Math.sin(a * 2 + 1); s.lid0 = s.lid1 = q; s.lid2 = s.lid3 = q * 0.8; s.look = smooth(1.2, 1.6, t) * (1 - smooth(3.0, 3.4, t)); s.blink = bump(2.1, 2.4, t); s.gx = 0.35 * Math.sin(a * 2); s.gy = 0.4; s.wide = 0.2; },
    long: 4.1, open(t, s) {
      s.y = 0.15 * (1 - smooth(0.5, 0.95, t)); s.lid0 = s.lid1 = smooth(0, 0.5, t); s.lid2 = s.lid3 = smooth(0.08, 0.55, t); s.shine = smooth(0.02, 0.4, t) * (1 - smooth(1.05, 1.5, t)); s.fall = smooth(1.35, 2.15, t); s.look = 1 - smooth(0, 0.15, t);
      s.out = smooth(0.18, 0.75, t); s.size = smooth(0.85, 1.4, t); s.cy = 1.22 * smooth(0.18, 1.25, t) * (1 - smooth(1.75, 2.65, t)) + 0.05 * Math.sin(t * 3.4) * smooth(0.9, 1.2, t) * (1 - smooth(1.9, 2.4, t)); s.face = TAU * smooth(0.8, 2.55, t); s.flat = 0.2 * thud(2.65, t, 0.12); s.gy = -0.3; s.blink = bump(2.75, 3.05, t); s.wide = 0.15; s.h = lerp(3.8, 2.6, smooth(1.7, 2.6, t)); s.my = lerp(1.42, 0.78, smooth(1.7, 2.6, t));
    },
    opens: [[0.02, 'boxGlow'], [0.1, 'boxFlaps', 0.4, 0.9], [2.1, 'boxFlaps', 0.5, 0.8], [2.62, 'land', 0.6]], cry: [2.75, 'trill'], pose: (t) => (t < 2.2 ? 'loaf' : 'sit'), pop: 0.5, lands: 2.65, bow: 0.3,
  },
};

const still = (): CatAnimInput => ({
  state: 'ground', stateTime: 0, speed: 0, speed01: 0, steer: 0, drift: 0, driftTier: 0, boost: 0, zoomies: 0, braking: false, vUp: 0, airTime: 0, glide: false, wallSide: 0, climbSpeed: 0,
  mantle: 0, mantlePerfect: false, trick: 0, trickId: 0, stun: 0, stunKind: 'spin', look: null, mood: 'neutral', pose: 'loaf',
});
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), AT = new THREE.Vector3(), Q = new THREE.Quaternion(), R = new THREE.Quaternion(), TURN = new THREE.Quaternion(), E = new THREE.Euler();
/** How large a cat is while it is in the box, at most: the ears have to stay under the lid (by `ROOM`, because they move). Nobody can see more of it than the eyes. */
const PACKED = 0.6, ROOM = 0.06, PEEP = BOX.hole + 0.012;
/** Flaps in degrees from the plane of their wall: folded out, and when the walls are lying. The one in front hangs over the edge of the stage. */
const FOLDED = [104, 38, 82, 66], SPREAD = [66, 6, 4, 3], LYING = [94, 83, 88, 87], LIDS = ['lid0', 'lid1', 'lid2', 'lid3'] as const;

export class Arrival {
  readonly views: RenderView[]; readonly style; clock = 0; phase: 'wait' | 'open' | 'over' = 'wait'; t = 0;
  /** It has begun: from now on the frames belong to it. */
  live = false;
  private gfx: GfxRenderer; private fx: FxSystem; private audio: Sound; private o: { shake: number; soft: boolean }; private way: Way; private set: BoxSet; private view: TrackView; private lights: LightData[]; private camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 0.3, 200); private root = new THREE.Group();
  private cat: CatVisual; private anim = still(); private status: CatStatus = { cone: 0, box: 0, roomba: 0, tuna: 0, tangled: 0, wet: 0, ghost: 0 }; private eyes = 0.8; private ahead = 0.4; private packed = PACKED;
  private now: Now = { ...REST }; private was: Now = { ...REST }; private spin = 0; private jolt = 0; private bow = { p: new THREE.Vector3(), q: new THREE.Quaternion(), t: -1 }; private frame = { h: 3.5, y: 1.16, x: 0 };

  constructor(gfx: GfxRenderer, fx: FxSystem, audio: Sound, who: string, o: { shake: number; soft: boolean }) {
    this.gfx = gfx; this.fx = fx; this.audio = audio; this.o = o; this.way = WAYS[who] ?? ANY; this.set = boxSet('', this.way.parcel); this.style = this.set.data.style; const other = gfx.lights; this.view = madeFor(this.style, () => new TrackView(gfx, this.set.data)); this.lights = gfx.lights; gfx.lights = other;
    this.cat = madeFor(this.style, () => new CatVisual(catById(who), { lod: 0 })); this.root.add(this.cat.root); gfx.scene.add(this.root); this.view.root.visible = this.root.visible = false; this.views = [{ camera: this.camera, x: 0, y: 0, w: 1, h: 1, focus: new THREE.Vector3(0, 0.7, 0.2), fx: {} }];
    for (let i = 0; i < 30; i++) this.cat.update(1 / 30, this.anim, this.status); this.eyes = this.cat.headWorld.y; this.ahead = this.cat.headWorld.z; this.packed = Math.min(PACKED, (BOX.h - ROOM - PEEP) / (this.tall() - this.eyes)); audio.prepareVoices([this.cat.def.voice]);
  }
  /** Where the tips of the ears are. */
  private tall(): number {
    let top = 0; this.cat.root.updateMatrixWorld(true); this.cat.root.traverse((o) => { const m = o as THREE.SkinnedMesh; if (m.isSkinnedMesh && m.visible) for (let i = 0; i < m.geometry.attributes.position.count; i += 3) top = Math.max(top, m.getVertexPosition(i, A).applyMatrix4(m.matrixWorld).y); }); return top;
  }
  get eye(): THREE.PerspectiveCamera { return this.camera; }
  /** Puts everything where the shader compiler can see it, before anybody else does. */
  rehearse(aspect: number): void { this.show(true); this.act(0); this.shoot(aspect, 0); this.view.update(0, 0, CALM); }
  begin(): void { this.fx.clear(); this.live = true; }
  private show(on: boolean): void { this.view.root.visible = this.root.visible = on; if (on) { this.gfx.lights = this.lights; this.gfx.setStyle(this.style); this.fx.setStyle(this.style); } this.fx.clear(); }
  dispose(): void { this.live = false; this.show(false); this.cat.dispose(); this.view.dispose(); this.root.removeFromParent(); }

  /** The button. Returns whether that was what it took. */
  press(): boolean {
    if (this.phase === 'wait' && this.clock > EARLY) { Object.assign(this.was, this.now); this.phase = 'open'; this.t = 0; this.jolt = 1; return true; }
    if (this.phase === 'open' && this.t > SEEN) this.phase = 'over'; return false;
  }
  /** Seen it. */
  skip(): void { this.phase = 'over'; }

  update(dt: number, aspect: number): void {
    const { way: W } = this, before = this.t; this.clock += dt; this.t += dt; this.jolt *= Math.exp(-dt / 0.09);
    if (this.phase === 'wait') { if (!before) this.audio.sfx('sunMotor', { vol: 0.6 }); const a = before % W.round, b = a + dt; for (const c of W.stirs) if ((c[0] > a && c[0] <= b) || c[0] + W.round <= b) this.cue(c); if (W.leak && Math.floor(this.t / W.leak) > Math.floor(before / W.leak)) this.leak(); }
    else if (this.phase === 'open') { const at = (x: number): boolean => x >= before && x < this.t; for (const c of W.opens) if (at(c[0])) this.cue(c); if (at(W.cry[0])) this.audio.voice(this.cat.def.voice, W.cry[1], { vol: 0.9 }); if (at(W.pop)) this.pop(); if (at(W.lands) && W !== WAYS.ceviche /* a feather raises no dust */) { this.jolt = 0.8; this.fx.burst('landing', B.set(this.now.cx, 0.02, this.now.cz + 0.1), { scale: 0.45 }); } if (this.t >= W.long) this.phase = 'over'; }
    this.act(dt); this.shoot(aspect, dt); this.view.update(this.clock, dt, CALM); this.fx.update(dt, [this.camera]);
  }
  private cue([, name, vol = 1, rate = 1]: Cue): void { this.audio.sfx(name, { vol, rate }); if (name === 'boxBurst' || name === 'landHeavy') this.jolt = 1.4; }
  private leak(): void { const a = this.clock * 2.4; this.fx.burst('stars', B.set(0.6 * Math.sin(a * 1.7), BOX.h + this.now.y + 0.05, 0.42 * Math.cos(a)), { scale: 0.22, count: 0.4, color: Math.sin(a * 3) > 0 ? '#ffe066' : '#9fe8ff' }); }
  private pop(): void {
    if (this.way === WAYS.ceviche) { for (const q of [-0.4, 0.4]) this.fx.burst('feathers', B.set(q, 1.2, 0.1), { scale: 0.3, count: 0.45, color: q > 0 ? '#ffedc4' : '#ffffff' }); return; } // nobody bangs anything about her ears
    const { fx, now: s } = this, x = s.roll > 1 ? -1.6 : 0, y = s.roll > 1 ? 0.7 : 1.15; if (this.o.soft) fx.burst('dust', B.set(x, 0.6, 0.2), { scale: 0.8 }); else if (this.way === ANY || this.way === WAYS.lucky) fx.burst('cardboard', B.set(x, 0.8, 0.2), { scale: 0.42 });
    for (const q of [-0.7, 0, 0.7]) fx.burst('confetti', B.set(x + q, y - 0.3 * Math.abs(q), 0.1), { scale: 0.5, color: q ? undefined : '#ffd23f' });
  }

  // --------------------------------------------------------------------------------------- one moment after the other

  private act(dt: number): void {
    const { now: s, was, way: W } = this, open = this.phase !== 'wait'; Object.assign(s, REST);
    if (open) { W.open(this.t, s); const k = smooth(0, 0.12, this.t); if (k < 1) for (const f of FIELDS) s[f] = lerp(was[f], s[f], k); }
    else { W.stir(this.t % W.round, s); const calm = 0.4 + 0.6 * this.o.shake, k = smooth(0.1, 0.6, this.clock) * calm; s.x *= k; s.roll *= k; s.yaw *= k; s.pitch *= k; s.h = lerp(3.5, 2.8, smooth(0.1, 1.8, this.clock)); s.my = lerp(1.16, 0.88, smooth(0.1, 1.8, this.clock)); }
    this.box(dt); this.who(dt);
    this.spin += dt * 0.62 * (open && this.t < 1.2 ? 2.6 : 1); const sun = this.set.things.sun; sun.p.copy(HUB); sun.q.setFromEuler(E.set(0.015 * Math.sin(this.spin), 0.02 * Math.cos(this.spin), this.spin + 0.012 * Math.sin(this.clock * 21)));
  }

  private box(dt: number): void {
    const { now: s, set: { things: th }, bow } = this; TURN.setFromEuler(E.set(s.pitch, s.yaw, s.roll, 'YXZ')); AT.set(s.px + s.x, s.y, 0).add(A.set(-s.px, 0, 0).applyQuaternion(TURN));
    const put = (n: Part, p: THREE.Vector3, q: THREE.Quaternion): void => { th[n].p.copy(p).applyQuaternion(TURN).add(AT); th[n].q.copy(TURN).multiply(q); };
    SIDES.forEach((side, i) => {
      const sag = 0.02 * this.jolt * Math.sin(this.clock * 44 + i), lie = Math.max(0, s.fall) * LYING[i], lid = s[LIDS[i]]; Q.setFromEuler(E.set(0, side.yaw, 0)); A.set(0, 0, side.out).applyQuaternion(Q); Q.multiply(R.setFromEuler(E.set((s.belly + sag * 0.6) * (i > 1 ? 0.8 : 1) + lie * RAD, 0, 0))); put(`wall${i}` as Part, A, Q); put(`band${i}` as Part, A, Q);
      B.set(0, BOX.h - (i > 1 ? 0.012 : 0), 0).applyQuaternion(Q).add(A); C.set(-0.27, 0.27, 0.02).applyQuaternion(Q).add(A); R.setFromEuler(E.set(lerp(lerp(-90, FOLDED[i], lid), SPREAD[i], clamp01(s.fall)) * RAD + 0.5 * sag * lid, 0, 0)); put(`flap${i}` as Part, B, R.premultiply(Q));
      if (i === 0 && bow.t < 0) { put('bow', C, R.copy(Q).multiply(TURNED)); if (this.phase === 'open' && this.t >= this.way.bow) { bow.t = 0; bow.p.copy(th.bow.p); bow.q.copy(th.bow.q); } }
      if (i === 0) { const off = BOX.tall * (0.38 + 0.8 * s.look); for (const q of [0, 1] as const) { if (s.fall > 0.02 || s.out > 0.5) { th[q ? 'dark1' : 'dark0'].p.y = AWAY; continue; } B.set(0, BOX.hole + (q ? -off : off), -BOX.t - 0.006).applyQuaternion(Q).add(A); put(q ? 'dark1' : 'dark0', B, Q); } }
    });
    put('floor', A.set(0, 0, 0), Q.identity());
    if (bow.t >= 0) { bow.t += dt; const t = bow.t; th.bow.p.set(bow.p.x - 2.9 * t, bow.p.y + 4.6 * t - 5.2 * t * t, bow.p.z + 1.1 * t); th.bow.q.setFromEuler(E.set(5 * t, 6 * t, 4 * t)).multiply(bow.q); if (th.bow.p.y < -3) th.bow.p.y = AWAY; }
    if (this.way.parcel.paw) { if (s.paw < 0.02) th.paw.p.y = AWAY; else put('paw', A.set(0.24, BOX.h - 0.62 * (1 - s.paw) - 0.02, 0.05), Q.setFromEuler(E.set(-0.22 + 0.72 * s.beck, 0, -0.12))); }
    if (this.way.parcel.glow) { if (s.shine < 0.02) th.shine.p.y = AWAY; else { th.shine.p.set(0, s.y - 2.3 * (1 - s.shine), 0); th.shine.q.setFromEuler(E.set(0, this.clock * 0.4, 0)); } }
  }

  /** Whoever it is: with the eyes at the hole as long as it is in there, whatever the box does, and then out of it. */
  private who(dt: number): void {
    const { cat, now: s, anim, status } = this, S = lerp(this.packed, 1, s.size), root = cat.root, k = s.out; anim.pose = this.phase === 'wait' ? 'loaf' : this.way.pose(this.t);
    A.set(s.side, PEEP - this.eyes * this.packed, 0.5 - (this.ahead + 0.33) * this.packed).applyQuaternion(TURN).add(AT); B.set(s.cx, 0, s.cz); root.position.lerpVectors(A, B, k); root.position.y += s.cy; Q.setFromEuler(E.set(0, s.face, s.lean, 'ZYX')); root.quaternion.copy(TURN).slerp(Q, k);
    root.scale.set(S * (1 + 0.13 * s.flat), S * (1 - 0.24 * s.flat), S * (1 + 0.13 * s.flat) * Math.max(0.045, s.deep));
    cat.animator.soaked = 0; cat.animator.update(dt, anim); const e = cat.eyes, inside = 1 - k; if (inside > 0.5) { e.uSleepy.value = 0; e.uHappy.value *= 0.3; e.uAngry.value = 0; }
    if (s.blink > 0) { const b = Math.max(e.uBlink.value.x, s.blink); e.uBlink.value.set(b, b); } e.uWide.value = Math.max(e.uWide.value, s.wide); if (inside > 0.5 || s.gx || s.gy) e.uGaze.value.set(s.gx, s.gy); status.ghost = s.ghost; cat.settle(dt, status);
  }

  /** As in the other scene: the words are at the bottom, so the box stands higher than one would put it. */
  private shoot(aspect: number, dt: number): void {
    const { now: s, camera: c, frame: f } = this, k = dt ? damp(this.phase === 'open' && this.t < 0.4 ? 11 : 4.5, dt) : 1; f.h += (s.h - f.h) * k; f.y += (s.my - f.y) * k; f.x += (s.mx - f.x) * k;
    const big = this.phase === 'wait' ? 1 : Math.max(1, this.cat.def.look.size), high = f.h * big, need = Math.max(high, (this.phase === 'wait' ? 2.0 : this.way.long && s.mx ? 2.9 : 2.4) / aspect), d = need / (2 * TAN), mid = f.y * big + (need - high) * 0.06, w = 0.014 * this.o.shake * this.jolt;
    c.aspect = aspect; c.fov = FOV; c.position.set(f.x + 0.1 * Math.sin(this.clock * 0.31), mid + 0.115 * d + w * Math.sin(this.clock * 83), d); C.set(f.x, mid + w * Math.sin(this.clock * 83), 0); c.lookAt(C); c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
}
/** The bow has been tied by hand. */
const TURNED = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.09));
