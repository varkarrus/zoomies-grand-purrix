// The B-Side, the main road and the other ways.
import type { RouteNode, V3 } from '../../core/types.ts';
import * as F from '../feats.ts';
import type { Road } from '../kit.ts';
import { BUTTON, CAP, EQ, GAP, MIXER, ONE, PADS, RUNWAY, SLAB, TWO, arc, node } from './needle_plan.ts';
import type { BackKit } from './needle_back_look.ts';
import { INNER, LEDGE, LIFT, ONE_ARM, PAVEMENT, SETTLED, TWO_ARM, WOOFERS } from './needle_back_plan.ts';
import { along } from './needle_back_set.ts';

const push = (k: BackKit, R: Road, s: number, w: number): void => { const f = R.at(s), p = f.pos.clone().addScaledVector(f.up, 0.04); k.boostPad([p.x, p.y, p.z], [(-Math.asin(f.tan.y) * 180) / Math.PI, (Math.atan2(f.tan.x, f.tan.z) * 180) / Math.PI, 0], { w, l: 6, color: '#ff6a3c', color2: '#fff6d8' }); };
/** On to the mixer and round its front, to the edge where the faders begin. */
const slab = (): RouteNode[] => [node([20, MIXER.y, 96.6], 6, { tag: 'slab' }), ...[...SLAB].reverse().slice(2).map((p, i, A) => node(p, 7, i === A.length - 1 ? { tag: 'rim', jump: 'tap' } : {}))];

export function mainRoute(k: BackKit, run: Road, throat: Road): void {
  const R = RUNWAY, M = MIXER.y, y = ONE.y, E = EQ, rw = run.nodes(12).reverse(), line = rw.reduce((b, n, i) => (Math.abs(n.p[0]) < 2 && Math.abs(n.p[2] - R.line) < Math.abs(rw[b].p[2] - R.line) ? i : b), 0), h = (i: number) => E.y0 + E.step * i + 0.3;
  const one = along(k, ONE_ARM, false).nodes(11);
  k.main([
    node([0, R.y, R.line], 9, { tag: 'line' }), ...rw.slice(line + 1).filter((q) => q.p[2] > R.land + 18).map((q) => ({ ...q, w: 8 })), node([R.x, R.y, R.land + 11], 7, { tag: 'pord', air: true }), ...LIFT.map((p) => node(p, 5, { air: true })),
    node([BUTTON.x + 8, BUTTON.y, -108.5], 5, { tag: 'top' }), node([-50, h(4), -109], 5, { air: true }), node([-18, h(2), -107.5], 5), node([-8, h(2), -108], 5, { air: true }), node([5, h(1), -109.6], 5), node([13.4, h(1), -111], 5, { air: true }), node([24, LEDGE.y, -113], 5, { tag: 'ledge' }), node([37, LEDGE.y, -118.4], 4.5), node([LEDGE.x - 0.4, LEDGE.y, -120], 4.5, { air: true, tag: 'dive' }),
    node([90, 0, -114], 7), node([101, 0, -99], 7, { tag: 'fork' }), node([105.5, 0, -82], 7), node([105.4, y, -62], 7), node([104.4, y, -46], 6), ...throat.nodes(12).slice(0, -1).map((q) => ({ ...q, w: 6 })),
    node([60, 0, 78.8], 6, { tag: 'out' }), node([WOOFERS.at[0] + 0.6, 0.6, WOOFERS.at[2] - 0.4], 5, { air: true }), ...slab(),
    node([CAP.b, M, 60], 5), node([CAP.b + 0.6, M, 46.5], 5, { jump: 'tap' }), node([CAP.a - 1, M, 35], 5), node([CAP.a, M, 23.4], 5, { jump: 'tap' }), node([-8, M, 11], 6),
    node([PADS.x, M + 0.5, -4], 7, { tag: 'pads' }), node([PADS.x, M + 0.5, -20], 7), node([PADS.x - 0.4, M, -37], 7, { tag: 'plaza' }), node([-10, M, -47], 7), node([-18.6, M, -56], 6), node([-29, M, -60.6], 6), ...one.slice(1, -1).map((q) => ({ ...q, w: 5 })),
    ...arc(ONE.x, ONE.z, ONE.road, 196, 324, y, y, 18).map((p, i) => node(p, 7, i === 3 ? { tag: 'west' } : {})), node([-92, y, 78], 8), node([-74, 0, 93], 8, { tag: 'exit' }), ...rw.slice(0, line).map((q, i, A) => ({ ...q, w: 8, ...(i === A.length - 2 ? { tag: 'home' } : {}) })),
  ]);
  k.zone('cannon', [R.x, R.y + 4, R.land + 9], [18, 9, 5], { path: LIFT, power: 3 });
}

/** The outside of deck two: once more round with the groove, and it goes the right way. */
function groove(k: BackKit): void { k.boostPad([83, 0.1, 82], -55, { w: 6, l: 6, color: '#ff6a3c', color2: '#fff6d8' }); k.alt('groove', { from: 'fork', to: 'slab', weight: 0.35, skill: 0.1 }, [node([117, 0, -78], 7), node([129, TWO.y, -56], 7), ...arc(TWO.x, TWO.z, TWO.road, 130, 8, TWO.y, TWO.y, 18).map((p) => node(p, 7)), node([98, TWO.y, 66], 6.5), node([87, 0.2, 76.5], 6), node([75, 0, 86], 6), node([62, 0, 88], 5), node([WOOFERS.at[0] + 0.6, 0.6, WOOFERS.at[2] + 1], 5, { air: true }), node([21, MIXER.y, 95], 5)]); }
/** Not over the faders but down between them: on the floor of the open mixer lies a loudspeaker that somebody has forgotten, and it is on. */
function bass(k: BackKit): void {
  const y = GAP.y, z = 43; k.box(0.3, 5, 43, { mat: 'led', tint: '#41e07a', at: [MIXER.wall - 0.1, MIXER.y + 1.5, 34.5], surf: F.VEIN }); // the meters are only to be looked at from here, but whoever gets there may run along them
  k.group({ at: [2.4, y, z], scale: [6.6, 1, 11] }, () => { k.cyl(1.08, 0.5, { mat: 'metal', r2: 1.03, sides: 28, surf: { type: 'bounce', power: 41 } }); k.cyl(0.97, 0.14, { mat: 'woofer', at: [0, 0.5, 0], sides: 28, surf: { type: 'bounce', power: 41 } }); });
  k.alt('bass', { from: 'slab', to: 'plaza', weight: 0.4, skill: 0.2 }, [node([8, MIXER.y, 88], 5), node([4, MIXER.y, 78], 5), node([3, MIXER.y, 67.4], 5, { air: true }), node([2.4, y + 0.6, z + 1], 5, { air: true }), node([-3, MIXER.y + 0.5, -9], 6), node([-5.4, MIXER.y + 0.5, -23], 6)]);
}
function band(k: BackKit, R: Road): void {
  k.alt('band', { from: 'plaza', to: 'exit', weight: 0.45, skill: 0.25, when: 'early' }, [node([-13, MIXER.y, -63], 6), node([-20, MIXER.y, -72], 5), ...R.nodes(12).map((q) => ({ ...q, w: 4 })), ...PAVEMENT.map((p) => node(p, 6))]); push(k, R, 22, 5);
}
/** Back over the crowd, uphill this time: bowls down, paws up. */
export const HUNGRY = 38;
function paws(k: BackKit): void {
  k.blocker(118, 1, 86, { at: [-69, -5, 157.4], surf: { type: 'bounce', power: HUNGRY, foot: 'cloth' } });
  k.alt('crowd', { from: 'exit', to: 'home', weight: 0.35, skill: 0.2 }, [node([-70, 0, 101], 6), node([-67, 0, 110], 5, { jump: 'hold' }), node([-56, -4, 139], 6, { air: true }), node([-29, -4, 167], 6, { air: true }), node([-3, RUNWAY.y, 191], 5)]);
}
/** The last lap: over deck two on the arm, and on deck one through below the brush. */
function swings(k: BackKit): void {
  const two = along(k, TWO_ARM, true), one = along(k, ONE_ARM, true);
  k.alt('bridge', { from: 'ledge', to: 'rim', weight: 0.75, skill: 0.1, when: 'final', settle: SETTLED }, [node([33, LEDGE.y, -112.5], 5), ...two.nodes(12).map((q, i, A) => ({ ...q, w: 3, ...(i === A.length - 1 ? { air: true } : {}) })), node([22, MIXER.y, 73], 5), node([8, MIXER.y, 80], 5), node([-8, MIXER.y, 79], 5)]);
  k.alt('under', { from: 'plaza', to: 'exit', when: 'final', instead: true, settle: SETTLED }, [node([-10, MIXER.y, -47], 7), node([-18.6, MIXER.y, -56], 6), node([-29, MIXER.y, -60.6], 6), ...one.nodes(11).slice(1).map((q) => ({ ...q, w: 5 })), ...INNER.map((p: V3) => node(p, 6)), node([-78, ONE.y, 68], 7), node([-77, 0, 82], 7)]);
}
export function ways(k: BackKit, R: Road): void { groove(k); bass(k); band(k, R); paws(k); swings(k); }
