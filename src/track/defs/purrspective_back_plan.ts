// The lines of VANISHING POINT: the roads of Purrspective the other way round, and those that are new. Pure numbers, nothing is built here.
import { Vector3 } from 'three';
import type { RouteNode, V3 } from '../../core/types.ts';
import type { AltOptions } from '../kit.ts';
import * as F from '../feats.ts';
import { arr, dir, last, nodes, Pen, RAD, spotAt, under } from './purrspective_path.ts';
import type { Spot } from './purrspective_path.ts';
import { lift } from './purrspective_parts.ts';
import { paper, plan } from './purrspective_plan.ts';
import type { Plan } from './purrspective_plan.ts';

/** Seconds into the last lap at which the drawing is turned, and at which the page in the margin is a road. The leader is on the bridge then, on a straight, with the whole sky in front of it. */
export const TURN = { from: 4, to: 10, open: 14 } as const;
/** How far the drawing is turned: 0 = as it was, 1 = by a quarter. */
export const quarter = (finalT: number): number => (finalT < 0 ? 0 : F.ease(TURN.from, TURN.to, finalT));
/** The page stands this far beside the terrace: what is left there is down on it. */
export const PAGE_X = -31;
/** Where a camera has to be for the staircase to be one: behind a cat on the mark. */
export const EYE: V3 = [0, 3.7, -3.4], MARK = -11;

/** A road the other way round. */
export const back = (S: Spot[]): Spot[] => { const end = last(S).s; return S.map((x) => ({ ...x, node: undefined, s: end - x.s })).reverse(); };
const N = (S: Spot[], every = 5): RouteNode[] => nodes(S, every, false);
const tag = (S: Spot[], name: string): Spot[] => { S[0].node = { ...S[0].node, tag: name }; return S; };

export interface Alt { name: string; o: AltOptions; nodes: RouteNode[] }

export function backPlan() {
  const front = plan(), v = (p: V3): Vector3 => new Vector3(...p);
  // the bridge without its lean at the end: here one arrives on it, falling up
  const upright = (S: Spot[]): Spot[] => S.map((x, i) => { const a = v(S[Math.max(0, i - 1)].p), b = v(S[Math.min(S.length - 1, i + 1)].p), h = b.sub(a).normalize(), r = new Vector3().crossVectors(h, new Vector3(0, 1, 0)).normalize(); return { ...x, node: undefined, up: arr(new Vector3().crossVectors(h, r).normalize()) }; });
  const wide = (x: Spot): Spot => { const u = Math.min(1, Math.max(0, (x.s - front.bridge[0].s - 14) / 22)); return { ...x, w: 7.5 + 3 * u * u * (3 - 2 * u) }; }, span = upright([...front.bridge, ...front.brink.slice(1)]).map(wide); // wider where cats come down on it

  // ---- the staircase of lines, through the right half of the flap; the left half is for those who come off the trampoline
  const door = v(last(front.brink).p).addScaledVector(dir(front.outYaw), 1.6), on = dir(front.outYaw + 180), side = new Vector3(-on.z, 0, on.x), top = door.clone().addScaledVector(side, 4.4).addScaledVector(on, 3).setY(10.7);
  const a = new Pen([0, 0.2, 0], [0, 0, -1], [0, 1, 0], 9), apron = a.run(21, { w: 8 }).cut(), stair = new Pen([2, 0.24, -19], [0, 0, -1], [0, 1, 0], 7.6).reach(arr(top.clone().addScaledVector(on, -9)), front.outYaw + 180, 44, { w: 4.8 }).go(9, { roll: 11, ease: true }).cut(); // it leans over at the end: that is how everybody rolls over the same shoulder
  const pad: V3 = [-9.2, 0.2, -47], spring = new Pen([-8.4, 0.24, -14], [-0.02, 0, -1], [0, 1, 0], 2.6).go(30).cut();

  // ---- over the lip of the fall, down the cliff beside it, along its foot to the west door of the tower
  const dry = front.river.findIndex((x) => x.s >= front.river[0].s + 28.4), lip = front.river[dry], T = front.T;
  const c = new Pen([lip.p[0], lip.p[1], lip.p[2] + 0.07], [-1, 0, 0], [0, 0, 1], 7.5), ledge = c.go(48.9).cut(), dive = c.arc(18, { turn: -90 }).go(20).arc(16, { pitch: 90 }).cut();
  const foot = new Pen(last(dive).p, [0, 0, 1], [0, 1, 0], 7.5); foot.run(T[2] + 2.6 - 19.5 - last(dive).p[2]).bend(19.4, -72, { w: 7 }).run(3.4); // not square to the tower: one has to leave it again on the left
  const strand = foot.cut();

  // ---- the lane under the ceiling where those come down who fell up from the court
  const catcher = new Pen([-61, 16.74, -30], [1, 0, 1], [0, -1, 0], 6).go(33).cut();

  // ---- the last lap: off the ceiling to the left, onto the page in the margin, over it and back onto the terrace
  const S = front.start.spots, fork = S.reduce((p, q) => (Math.abs(q.flat![1] - 374.3) < Math.abs(p.flat![1] - 374.3) ? q : p)), [fx, ft, fa] = fork.flat!;
  const fold = paper.draw(fx, ft, fa + 180, 8, [{ turn: -45, R: 24, w: 5.5 }, { len: 13 }], 0.24), plate = paper.draw(fold.x, fold.t, fold.yaw, 5.5, [{ len: 21 }], 0.24).spots;
  /** The page is drawn lying flat (Z along the terrace, X = down the page), then set up on its edge. */
  const onPage = (x: Spot): Spot => ({ ...x, p: [PAGE_X + x.p[1], -x.p[0], x.p[2]], up: [x.up[1], -x.up[0], x.up[2]] });
  const g = new Pen([-30, 0, 46], [0, 0, 1], [0, 1, 0], 9), page = g.run(16, { w: 8 }).reach([-47, 0, 138], 0, 26, { w: 7 }).bend(18.8, -180).run(42).cut().map(onPage);
  const h = new Pen(last(page).p, [0, 0, -1], [1, 0, 0], 7), hem = h.swing(33, arr(dir(146)), [0, 1, 0], 7).cut(), u = new Pen(last(h.spots).p, arr(dir(146)), [0, 1, 0], 7), margin = [...hem, ...u.run(14, { slope: -8, w: 6 }).cut().slice(1)];

  const pier = front.pier.map((x): Spot => ({ ...x, w: 14 - 7.4 * (14 - x.w) / 12 })),
    // once more round the slender tower than on the way up, or it would save too much. At its foot it lets go above the road instead of under it
    [ex, ey, ez] = [10.6, front.landing[0].p[1] + 0.35, front.T[2] - 13], foot0 = front.T[1] + 1, loops = Array.from({ length: 42 }, (_, i): V3 => { const a = (i + 1) * 15 * RAD, u = (i + 1) / 42; return [ex + 13 * Math.sin(a), foot0 + (ey - foot0) * (u - Math.sin(u * Math.PI * 2) * 0.05), ez + 13 * Math.cos(a)]; }),
    coast: V3[] = [[ex, foot0, ez + 13], ...loops, ...front.rail.slice(front.coils[0].length)], mouth = last(front.quay).s, L: Plan = { ...front, quay: front.quay.map((x) => { const u = Math.max(0, 1 - (mouth - x.s) / 15); return { ...x, w: x.w + 5.2 * u * u * (3 - 2 * u) }; }), pier, rail: coast, bridge: span, brink: [], sill: catcher, hatch: [] };
  const mark = (R: Spot[], t: number, name: string): Spot[] => { R.reduce((p, q) => (Math.abs(q.flat![1] - t) < Math.abs(p.flat![1] - t) ? q : p)).node = { tag: name }; return R; };
  const dial = (x: number, z: number, o: Partial<RouteNode> = {}): RouteNode => ({ p: [T[0] + x, T[1], T[2] + z], w: 5, ...o });
  const ribbon = lift(front.ribbon, 0.5), home = back(S); mark(home, 374.3, 'fold'); mark(home, 352, 'high'); mark(home, 170, 'wall'); mark(home, 27, 'home');

  const leapt = (S: Spot[]): Spot[] => { S[S.findIndex((x) => x.s > last(S).s - 26)].node = { tag: 'leap' }; return S; };
  const quay = back(L.quay);
  const main: RouteNode[] = [{ p: [0, 0.2, 0], w: 9 }, ...N(apron), ...N(stair), { p: last(stair).p, w: 4.6, air: true }];
  { const land = back(span); const i = land.findIndex((x) => x.s > 19); land[i].node = { tag: 'bridge' }; main.push(...nodes(land.slice(i), 5)); }
  main.push(...N(leapt(tag(back(ribbon), 'ribbon'))), ...N(tag(back(front.hub), 'hub')), ...N(back(front.blocks)), ...N(back(front.river.slice(dry))));
  main[main.length - 1].tag = 'lip';
  main.push(...N(ledge), ...N(dive), ...N(strand)); { const e = main[main.length - 1]; e.p = [T[0] - 31, T[1], T[2] + 2.6]; e.jump = 'tap'; }
  main.push(dial(-20.4, 5.4), dial(-13.5, 8.6), dial(-7, 13, { tag: 'dial' }), dial(-1.2, 19.5, { jump: 'tap' }), dial(0, 31.5, { w: 6, tag: 'quay' }));
  main.push(...N(quay).slice(1), ...N(tag(back(front.flights[3]), 'flight4')), ...N(back(front.flights[2])), ...N(tag(back(front.flights[1]), 'flight2')), ...N(tag(back(front.flights[0]), 'flight1')), ...N(tag(back(front.gate), 'gate')), ...N(tag(back(front.screw), 'house')), ...N(home).filter((n) => !(Math.abs(n.p[0]) < 0.1 && n.p[1] < 1 && n.p[2] < 6)));
  main.find((n) => n.p[2] < -3)!.tag = 'mark';

  // ==== other ways
  const ramp = Array.from({ length: 12 }, (_, i): Spot => { const t = 221.5 - 1.15 * i, u = i / 11; return { p: paper.on(8, t, 0.24 + 3.32 * u * u * (3 - 2 * u)), up: paper.up(t), w: 4.4, s: i * 1.15 }; });
  const alts: Alt[] = [];
  // through the upper half of the flap: right side up on the wrong side of everything
  const roof = under(back(span), 1), ring = under(back(ribbon), 1), face = under(back(front.hub), 1);
  /** The trampoline throws everybody along the same line, however fast they come: the upper half of the flap is not large. */
  const toss: V3[] = [[-6.6, 12.5, -55], [-1.6, 20.6, -65.5], [4.6, 23.6, -76], [8.6, 24, -84.5], spotAt(roof, 18, 0, 0.9).at];
  const south: RouteNode[] = [...N(back(front.pool)).slice(0, -1), dial(0, -31.2, { jump: 'tap' }), dial(-2.4, -21), dial(-7.5, -13), dial(-10.4, -4), dial(-11, 4)];
  alts.push({ name: 'spring', o: { from: 'mark', to: 'dial', weight: 0.35, skill: 0.25 }, nodes: [...N(spring), { p: pad, w: 2.5, air: true }, ...toss.slice(0, -1).map((p): RouteNode => ({ p, w: 4, air: true })), ...N(roof.filter((x) => x.s > 19)), ...N(ring).map((n, i) => (i < 7 ? { ...n, slow: 0.93 } : n)), ...N(face.filter((x) => x.s < 6)), ...N(back(front.belly)), ...N(back(front.sw)), ...N(back(front.lower)).slice(0, -1), ...N(back(front.fall).filter((x) => x.s > 20)), ...south] });
  // down the waterfall, and the water comes along
  alts.push({ name: 'fall', o: { from: 'lip', to: 'dial', weight: 0.4, skill: 0.2 }, nodes: [...N(back(front.river.slice(0, dry + 1))), ...N(back(front.fall)), ...south] });
  // the banister, now that it goes down
  const rail = [...L.rail].reverse();
  const way: RouteNode[] = rail.map((p, i) => ({ p, w: 1.5, rail: i < rail.length - 1, air: i === rail.length - 1 }));
  alts.push({ name: 'banister', o: { from: 'leap', to: 'quay', weight: 0.35, skill: 0.25 }, nodes: [...[[18, -1.2], [10, -2.4], [3.5, -3.4]].map(([d, right], i): RouteNode => ({ p: spotAt(back(ribbon), last(ribbon).s - ribbon[0].s - d, right).at, w: 3, ...(i > 1 ? { jump: 'tap' as const } : {}) })), ...way.slice(1), ...[46, 39].map((x) => dial(x, 0, { w: 3 })), dial(31.5, 0, { w: 4, jump: 'tap' }), dial(21, 1), dial(14, 6), dial(7, 13), dial(0.9, 20, { jump: 'tap' }), dial(0, 31, { w: 6 })] });
  // the leap of doubt: off the court, up
  const doubt: V3 = [-68.4, -25, -42.4];
  alts.push({ name: 'doubt', o: { from: 'flight1', to: 'fold', weight: 0.35, skill: 0.25 }, nodes: [{ p: [-90, -25.1, -56], w: 4 }, { p: [-82, -25, -54], w: 4 }, { p: [-73.8, -25, -47.4], w: 3 }, { p: [doubt[0], doubt[1] + 0.2, doubt[2]], w: 2.6, air: true }, { p: [-46, 16.8, -19], up: [0, -1, 0], w: 6 }, { p: [-38, 16.8, -9.4], up: [0, -1, 0], w: 6 }] });
  // straight over the ceiling, over the roofs and down their steps
  alts.push({ name: 'roofs', o: { from: 'high', to: 'wall', weight: 0.35, skill: 0.2 }, nodes: [...N(back(front.high.spots.filter((x) => x.flat![1] > 224))), ...N(ramp), ...([[3, 197, 3.5], [-1.6, 191.5, 2.9], [-2.2, 183.5, 0.4], [-1, 176, 0.2]] as const).map(([x, t, y]): RouteNode => ({ p: paper.on(x, t, y), up: paper.up(t), w: 4 }))] });
  // and what the last lap is about
  alts.push({ name: 'margin', o: { from: 'fold', to: 'home', when: 'final', settle: TURN.open, weight: 0.85, skill: 0.2 }, nodes: [...N(fold.spots), { p: plate[1].p, up: plate[1].up, w: 5, air: true }, { p: spotAt(page, 17).at, up: [1, 0, 0], w: 8 }, ...N(page.filter((x) => x.s > 21)), ...N(margin).slice(0, -1), { p: last(margin).p, w: 6, air: true }, { p: [-1.5, 0.2, 37], w: 7 }] });
  return { L, span, door, on, apron, stair, spring, pad, ledge, dive, strand, dry, catcher, fold: fold.spots, plate, page, margin, rail, doubt, ramp, main, alts, toss, roof, ring, ribbon, side };
}
export type Back = ReturnType<typeof backPlan>;
