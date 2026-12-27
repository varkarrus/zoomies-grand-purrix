// Leftovers, pudding: the tea trolley between the hob and the dining table. In the morning there was only air here. Whoever leaps off the hob lands on it, and what is on it is a jelly
// that nobody had room for: one bounce, and you are on the table. Its legs stand far apart, for the road below goes through underneath.
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import { BLUE, BRASS, BUTTER, CREAM, INK, TABLE, TEAL, WHITE, matte, shiny, steel } from './kitchen_room.ts';
import { lying } from './kitchen_back_foam.ts';

/** Where it stands, how high it is, and how far in front of its middle (z 0) the jelly sits. */
export const TROLLEY = [105.5, 61.2] as const, TRAY = TABLE;
const L = 30, W = 14, JELLY = -1.5;

export function trolley(k: TrackKit): void {
  // The legs by the table are solid for nobody: between them and the ironing board a cat could get stuck
  k.group({ at: [TROLLEY[0], 0, TROLLEY[1]] }, () => {
    k.box(W, 0.8, L, { mat: 'woodFlat', at: [0, TRAY - 0.8, 0], round: 0.2, surf: 'road' });
    for (const x of [-1, 1]) for (const z of [-1, 1]) { k.cyl(0.42, TRAY - 1.4, { ...steel(BRASS, [x * (W / 2 - 0.5), 1.2, z * (L / 2 - 1)], { sides: 8 }), solid: z > 0 }); k.deco(() => k.cyl(1.2, 0.7, { ...matte(INK, [x * (W / 2 - 0.85), 1.2, z * (L / 2 - 1)], { rot: [0, 0, 90], sides: 14 }) })); }
    k.deco(() => {
      for (const s of [-1, 1]) { k.box(0.4, 0.4, L, steel(BRASS, [s * (W / 2 - 0.1), TRAY - 0.2, 0], { round: 0.15 })); k.box(0.35, 0.5, L - 2, steel(BRASS, [s * (W / 2 - 0.5), TRAY - 1.7, 0])); }
      k.torus(2.6, 0.3, steel(BRASS, [-W / 2 - 0.4, TRAY - 1.2, L / 2 - 4], { rot: [0, 0, 90], arc: 180, sides: 6, seg: 14 }));
      // the dish under the jelly, and what goes with it
      k.lathe([[0, 0], [5.7, 0], [6.5, 0.45], [6.5, 0.6], [5.6, 0.1], [0, 0.1]], shiny(WHITE, [0, TRAY, JELLY], { sides: 32 })); for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; k.ball(0.62, matte(CREAM, [Math.cos(a) * 5.4, TRAY + 0.5, JELLY + Math.sin(a) * 5.4], { seg: 9, squash: 0.8 })); }
      H.cutlery(k, [6, TRAY + 0.1, 8.6], { kind: 'spoon', scale: 2.4, rot: 170 }); H.bowl(k, [-5.6, TRAY, 13], { color: TEAL, fill: 'empty', scale: 1.2 }); H.bowl(k, [-5.6, TRAY + 0.7, 13], { color: BUTTER, fill: 'empty', scale: 1.2, rot: 40 });
    });
    k.sign({ at: [0, TRAY + 0.05, 8.6], rot: lying(180, true), size: [5.4, 5.4], icon: 'chevrons', fg: CREAM });
    k.sign({ at: [-W / 2 - 0.05, TRAY - 1.6, -2], rot: -90, size: [13, 2.2], text: 'PUDDING (nobody had room)', fg: CREAM, bg: BLUE, font: 'hand' });
    // What lifts you stands still. What you see of it does not
    k.lathe([[0, 0.02], [6.4, 0.02], [4.4, 1.1], [2.2, 2], [0, 2.3]], { mat: 'trim', at: [0, TRAY, JELLY], sides: 18, only: 'collision', surf: { type: 'bounce', power: 23 } });
  });
  k.mover('jelly', {
    solid: false, motion: (t, pos, q) => { const a = 0.05 * Math.sin(t * 6.1), b = 0.04 * Math.sin(t * 5.3 + 1); pos.set(TROLLEY[0], TRAY + 0.1, TROLLEY[1] + JELLY); q.set(a, 0, b, 1).normalize(); },
    build: () => {
      k.lathe([[0, 0], [5, 0], [4.9, 0.6], [4.2, 0.9], [3.9, 1.35], [3, 1.5], [2.8, 2.1], [2.1, 2.45], [0, 2.5]], shiny('#e8344e', undefined, { sides: 28 })); k.torus(2.95, 0.16, shiny('#ff8a94', [0, 1.55, 0], { seg: 22, sides: 4 })); k.torus(4.15, 0.16, shiny('#ff8a94', [0, 0.95, 0], { seg: 24, sides: 4 }));
      k.ball(0.75, matte(CREAM, [0, 2.8, 0], { squash: 0.7, seg: 10 })); k.ball(0.45, shiny('#8fce4a', [0, 3.4, 0], { seg: 10 })); // that pea again
    },
  });
}
