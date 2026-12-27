// SILVER LINING, the Backside of Cloud Nine Lives. Night. She has gone back to sleep with her head on the wall, and whoever wants to come home has to do it on her breath.
//
// North is -z, the castle lies in the west at y 120, the farm in the south-east at y 12. The lap (1429), numbers = main road:
//   line in the courtyard, towards the west -> bend to the left -> three giant steps down, TIP TOE SHH (100) -> thunder alley, downhill (150-290) -> red, blue and yellow wing (tags red, blue, yellow)
//   -> two drifting clouds (drift1, drift0) -> the leaf at the top of the beanstalk (72 high, crown) -> once round it down the vine, which pulls (600-800) -> bean rows (root, pot)
//   -> up the moonbow (850-1040) -> into the bank by the vault, out by the door (60 high) -> off the forecourt (lip) and up on the first draught -> the air mail on its way home (94 high, deck, nose)
//   -> up on the second draught -> the balcony (120 high) -> line.
// Every drop of the front is a climb, and both leaps of faith are flights: whoever holds on to the glide is lifted, whoever does not finds rope curtains, a cloud full of lost luggage (lost) and a small aeroplane to hop on below.
// Other ways: tail (down her tail from the courtyard to the red wing, instead of steps and alley), rope (along the upper hem of the banner from the yellow wing to the leaf), slide (a tendril round the stalk instead of the vine),
// returns (over the silk at the landing field and up in a wide bend over the roof of the bank on to the post from behind). At 150 cc they are quicker by a tenth of a second (rope) to a good second (tail).
// Last lap = she rolls over, takes her tail with her, and all her breath becomes one great snore from the silk to the balcony (snore, instead of moonbow, bank and post; slumber is the same for whoever comes off the tendril).
// Fog closes the foot of the moonbow meanwhile. About four seconds quicker at 150 cc.
//
// The places themselves are built by the front's functions with `night`, `back` or `homeward` set. Numbers: cloud_back_plan. Light: cloud_back_look. New roads, wind, pillows: cloud_back_road.
// She herself: cloud_back_giant. What lies about, sits about and is written: cloud_back_life. What is odd on purpose: docs/issues/cloud-b.md.
import type { RouteNode, TrackDef, V3 } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import * as F from '../feats.ts';
import { bank } from './cloud_bank.ts';
import { castle, steps } from './cloud_castle.ts';
import { farm, shoots, worn } from './cloud_farm.ts';
import { fleet, sea } from './cloud_far.ts';
import { banner, mail } from './cloud_planes.ts';
import { storm } from './cloud_storm.ts';
import { clinging, COIL, topOf } from './cloud.ts';
import * as P from './cloud_plan.ts';
import * as B from './cloud_back_plan.ts';
import { sleeper } from './cloud_back_giant.ts';
import { life } from './cloud_back_life.ts';
import { nightMats, STYLE } from './cloud_back_look.ts';
import { crossing, draughts, lights, lost, moonbow, moved, pillows, rim, slide, tail } from './cloud_back_road.ts';
const { COURT, BANK, FARM, CROWN, node: n } = P;

export const info = INFO['cloud-b'];
export const track: TrackDef = {
  info,
  build() {
    const k = new TrackKit(info, STYLE); nightMats(k); sea(k); fleet(k); castle(k); steps(k); sleeper(k); storm(k, true); crossing(k); banner(k, B.ROPE, 'SWAPPED COW. NO REFUNDS'); moved(k, P.MAIL, B.MAIL, () => mail(k, true)); lost(k); bank(k, true); moonbow(k); farm(k, true, [B.LANE, B.FOOTPATH, B.SIDEWAY]); slide(k); draughts(k); pillows(k); rim(k); lights(k);
    const fur = tail(k), vine = clinging(k, COIL, P.COIL.thick, { mat: 'vine', reach: 5 }), end = vine.length, wound = (s: number): number => topOf(vine, s) - 360 * F.ease(24, end - 44, s); worn(k, vine, wound, 3, end - 2); shoots(k, vine, wound, true);

    const start = B.turned(COURT), down = B.turned(P.FOOT), leaf = B.turned(CROWN), hall = B.turned(BANK), raft = B.turned(P.DRIFT[0].c), last = P.last;
    const back = (q: readonly RouteNode[]): RouteNode[] => [...q].reverse(), air = (d: B.Draught, from = 1, to = -1): RouteNode[] => d.along.slice(from, to).map((p) => ({ p, w: 7, air: true }));
    const wing = (i: number): RouteNode[] => { const c = B.turned(P.WINGS[i].c), h = P.WINGS[i].span / 2; return [n(c, -h + 15, 0, c.y, { w: 4.5 }), n(c, h - 1.5, 0, c.y, { w: 4.5, jump: 'hold', tag: ['yellow', 'blue', 'red'][i] })]; };
    k.main([
      n(start, 0, 0, 120, { w: 9 }), n(start, 5, 0, 120, { w: 9, tag: 'home' }), n(start, 18, 0, 120, { w: 9 }), n(start, 32, 0, 120, { w: 9 }), ...back(P.nodes(P.HOME)).map((q, i) => (i === 4 ? { ...q, w: 8 } : q)),
      ...[2, 1, 0].flatMap((i): RouteNode[] => [n(down, -i * P.STAIRS.run - 1, 0, P.FOOT.y + (i + 1) * P.STAIRS.rise, { w: 8, air: true, ...(i === 2 ? { tag: 'steps' } : {}) }), n(down, -i * P.STAIRS.run + 11, 0, P.FOOT.y + i * P.STAIRS.rise, { w: 8 })]),
      ...back(P.nodes(P.ALLEY)).slice(3, -2), { ...P.nodes(P.ALLEY)[1], tag: 'storm' }, n(B.turned(P.ALLEY[0]), -1.6, 0, P.ALLEY[0].y, { w: 7, jump: 'hold' }),
      ...wing(2), ...wing(1), ...wing(0),
      ...[1, 0].flatMap((i): RouteNode[] => { const { c, l } = P.DRIFT[i], q = B.turned(c); return [n(q, -l + 14, 0, c.y, { w: 7 }), n(q, l - 1.5, 0, c.y, { w: 7, jump: 'hold', tag: `drift${i}` })]; }),
      n(leaf, -29, 0, 72, { w: 6, tag: 'leaf' }), n(leaf, -18, 0, 72, { tag: 'crown' }), ...back(vine.nodes({ deg: wound, every: 6, w: 3.5 })).map((q, i, l) => (i === l.length - 2 ? { ...q, tag: 'root' } : q)), ...back(P.nodes(P.ROWS)).slice(2, -1),
      ...P.nodes(B.MOONBOW).filter((_, i) => i % 2 === 0 || i === B.MOONBOW.length - 1).map((q, i) => (i === 0 ? { ...q, tag: 'pot' } : q)),
      n(hall, -60, 0, BANK.y, { w: 5.6, tag: 'vault' }), n(hall, -42, 0, BANK.y, { w: 7 }), n(hall, -22, 0, BANK.y, { w: 7 }), n(hall, -4, 0, BANK.y, { w: 9 }), n(hall, 14, 0, BANK.y, { w: 9, tag: 'porch' }), n(B.LIP, -1.6, 0, BANK.y, { w: 8, jump: 'glide', tag: 'lip' }),
      ...air(B.FIRST), n(B.MAIL, P.DECK.tail + 9, 0, B.MAIL.y, { w: 5, tag: 'deck' }), n(B.MAIL, 0, 0, B.MAIL.y, { w: 5 }), n(B.MAIL, P.DECK.nose - 1.6, 0, B.MAIL.y, { w: 5, jump: 'glide', tag: 'nose' }),
      ...air(B.SECOND), n(B.BALCONY, 9, 0, 120, { w: 9, tag: 'balcony' }), n(B.BALCONY, 24, 0, 120, { w: 9 }), n(B.BALCONY, 44, 0, 120, { w: 9 }),
    ]);

    k.alt('tail', { from: 'home', to: 'red', when: 'early', weight: 0.35, skill: 0.5 }, [n(start, 16, 2, 120, { w: 5 }), n(start, 26, 7, 120, { w: 4 }), ...fur.nodes({ from: 5, to: fur.length - 2, deg: (s) => topOf(fur, s), every: 8, w: 3.5 }).map((q, i, l): RouteNode => (i === l.length - 1 ? { ...q, jump: 'tap' } : q)), n(B.turned(P.WINGS[2].c), 9 - P.WINGS[2].span / 2, 0, P.WINGS[2].c.y, { w: 4.5 }), n(B.turned(P.WINGS[2].c), 4, 0, P.WINGS[2].c.y, { w: 4.5 })]);
    k.alt('rope', { from: 'blue', to: 'crown', weight: 0.4, skill: 0.5 }, [...([[-7, 1.5], [3, 3.4]] as const).map(([f, s]): RouteNode => n(B.turned(P.WINGS[0].c), f, s, 80, { w: 3 })), n(B.turned(P.WINGS[0].c), 10.5, 4.9, 80, { w: 3, jump: 'tap' }), { p: B.ROPE[0], w: 2, rail: true }, ...B.ROPE.slice(1, -1).map((p): RouteNode => ({ p, w: 2, rail: true })), { p: last(B.ROPE), w: 2, air: true }, { p: [176, 72, 250.6], w: 4 }]);
    const tendril: RouteNode[] = [n(raft, -4, -2, raft.y, { w: 5 }), n(raft, 6, -4.5, raft.y, { w: 5 }), n(raft, 16.4, -7, raft.y, { w: 4, jump: 'hold' }), ...[...P.TOP].reverse().slice(1, 3).map((p, i): RouteNode => ({ p, w: 5, ...(i ? { jump: 'tap' as const } : {}) })), { p: B.SLIDE[0], w: 1.6, rail: true }, ...B.SLIDE.slice(1, -1).map((p): RouteNode => ({ p, w: 1.6, rail: true })), { p: last(B.SLIDE), w: 2, air: true }];
    k.alt('slide', { from: 'drift1', to: 'pot', when: 'early', weight: 0.4, skill: 0.4 }, [...tendril, ...B.FOOTPATH.slice(2, -1).map((p): RouteNode => ({ p, w: 4.4 }))]);
    // where somebody on her breath looks up from one stretch of it to the next
    const on = ([x, y, z]: V3): RouteNode => ({ p: [x, y + 4, z], w: 7, air: true, jump: 'glide' });
    const still = (l: V3[]): RouteNode[] => l.map((p, i) => ({ p, w: 5, ...(i === l.length - 1 ? { air: true } : {}) }));
    const silk: RouteNode = { p: [B.SILK.x, FARM + 1.6, B.SILK.z], w: 5, air: true };
    k.alt('returns', { from: 'root', to: 'deck', when: 'early', weight: 0.35, skill: 0.55 }, [...still(B.LANE.slice(1, -1)), silk, ...air(B.RETURNS, 1, 2), on(B.RETURNS.along[2]), ...air(B.RETURNS, 3), n(B.MAIL, P.DECK.tail + 6, 0, B.MAIL.y, { w: 5 })]);
    const snore = [silk, ...air(B.SNORE, 1, 2), on(B.SNORE.along[2]), ...air(B.SNORE, 3, 4), on(B.SNORE.along[4]), ...air(B.SNORE, 5, 9), on([158, 121, 8]), ...air(B.SNORE, 10)];
    // below the post, for whoever leaps without her breath: up the ropes on to the cloud with the lost luggage, and from its end into the second draught
    k.alt('lost', { from: 'porch', to: 'balcony', weight: 0.08, skill: 0 }, [n(hall, 22, -2, BANK.y, { w: 6 }), n(B.LIP, -1.6, -3, BANK.y, { w: 5, jump: 'hold' }), { p: P.at(B.LOST[0], -1.4, 1, 66), w: 5, air: true }, ...B.LOST.slice(1, -1).map((q): RouteNode => ({ p: P.p3(q), w: q.w - 2 })), n(last(B.LOST), -1.6, 0, last(B.LOST).y, { w: 6, jump: 'glide' }), { p: P.at(last(B.LOST), 14, 0, 92), w: 7, air: true }, { p: P.at(last(B.LOST), 30, 0, 114), w: 7, air: true }, { p: P.at(last(B.LOST), 46, 0, 122.6), w: 7, air: true }]);
    k.alt('snore', { from: 'root', to: 'balcony', when: 'final', settle: B.ROLL.ready, instead: true, weight: 1 }, [...still(B.LANE.slice(1, -1)), ...snore]);
    k.alt('slumber', { from: 'drift1', to: 'balcony', when: 'final', settle: B.ROLL.ready, weight: 0.4, skill: 0.4 }, [...tendril, ...still(B.SIDEWAY), ...snore]); // the tendril again: on the last lap its foot leads to the snore, not to the moonbow

    life(k, vine, wound); k.start([0, 120.3, 0], 270, { width: 11 }); return k.killBelow(-20).finish();
  },
};
