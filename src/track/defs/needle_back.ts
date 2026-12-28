// THE B-SIDE, the Backside of Needle Drop: the same booth in the same night, three hours later. The other way round, slower, redder, and nobody has fed the record.
//
// Seen from the crowd, +x is right, the crowd is at +z, the DJ at -z. Deck one at x -104, deck two at x 104, the mixer between them (12 high), the runway out in the crowd at x 0 and x -58.
// The lap, numbers = main road:
//   line on the runway, towards the crowd with its empty bowls -> U-turn -> back towards the booth, off the end of the runway and up (what was the drop is a lift: LIFT), through the tambourines
//   -> on top of the lamps of the equaliser, down its four bars -> the ledge behind the DJ's window (26 high) -> leap down to the desk (tag 'dive')
//   -> deck two: its label has eyes and a mouth. In between the teeth, down the throat, along the belt under the desk, "BURP. SORRY", out beside the mixer -> three woofers throw one up on to it (tag 'slab')
//   -> two faders -> the launch pads, bottom row first -> down the arm of deck one, which turns against the road -> up the ramp to the runway -> line.
// What was a drop is a climb (cannon, end of the mixer) and what was a climb is a drop (equaliser, arm one, the way up behind it).
// Other ways: groove (round the outside of deck two), bass (into the open mixer on to a loudspeaker), band (over the headphones that hang above deck one; not on the last lap), crowd (over the paws).
// Last lap = somebody has switched to 45. Both arms lift off and swing over: arm two becomes a bridge from the ledge over the whole of deck two to the slab (bridge); arm one, which everybody runs down,
// ends on the inner side of deck one, below its brush (under, in place of the old way).
//
// Nearly everything is built by the front's functions with `back` and the like set, in other colours and slower: BackKit in needle_back_look. Numbers: needle_back_plan. New things: needle_back_set.
// Ways: needle_back_road. What lies about, sits about and is written: needle_back_life. What is odd on purpose: docs/issues/needle-b.md.
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { crowd, dj, fist, honour, lasers, pawsUp, rig, room, tambourines } from './needle_club.ts';
import { AMBER, DOZER, HOT, ICE, SUN, cansGear, console_, deskGear, dropSign, mixerGear, monitors, nap, patchBay, paw, speakerGear } from './needle_gear.ts';
import { BUTTON, HOOPS, MIXER, ONE, RUNWAY, SLAB } from './needle_plan.ts';
import { pads } from './needle_desk.ts';
import { deck, equaliser, lamps, lowBrush, mixer, runway, sliders, speaker } from './needle_road.ts';
import { BackKit, paints } from './needle_back_look.ts';
import { BAND, ONE_ARM, PAVEMENT, SLOW, TWO_ARM } from './needle_back_plan.ts';
import { clutter } from './needle_life.ts';
import { MESSAGE, NIGHT, ears, flyover, goodies, guests, notes, placemat } from './needle_back_life.ts';
import { corner, home } from './needle_back_home.ts';
import { mainRoute, ways } from './needle_back_road.ts';
import { arm, barrier, railing, belly, brushOne, gnawed, headband, label, inUse, ledge, lock, table, woofers } from './needle_back_set.ts';

export const track: TrackDef = {
  info: INFO['needle-b'],
  build() {
    const k = new BackKit(); paints(k);
    table(k); const run = runway(k, 'runway back'); deck(k, 'one', ONE, () => nap(k, ONE, '#ff5fa2', SUN, ['dozer', DOZER, 'sleep']), true); gnawed(k); label(k); const throat = belly(k); woofers(k); mixer(k, { back: true, wallEnd: 56 }); k.box(3, MIXER.y - 0.05, 9.95, { mat: 'paint', tint: '#5b4fc4', surf: 'slick', at: [30.56, 0, 60.97] }); k.box(3.1, 13.2, 0.5, { mat: 'lamp', tint: SUN, surf: 'slick', at: [30.56, 12, 56.2] }); pads(k, { back: true, pace: SLOW, colours: ['#ffb02e', '#ff4f6d', '#41e07a'], words: [['BOWL', 'MEOW', 'BIP'], ['TIN', 'HUM', 'BOP'], ['SPOON', 'NOW', 'BEEP']] }); sliders(k, true); speaker(k, { plain: true }); equaliser(k, -1, 14); ledge(k); const R = headband(k); barrier(k); railing(k);
    arm(k, 'arm one', ONE_ARM, AMBER, 4, true); arm(k, 'arm two', TWO_ARM, '#ff4565', 10); lock(k); inUse(k); brushOne(k); lowBrush(k, ONE, -112);
    lamps(k, [[22, 26, -113], [30, 26, -116], [40, 26, -119], [50, 26, -120]], 5); lamps(k, [[68, 0, -118.6], [86, 0, -116], [97, 0, -106], [103.5, 0, -92], [105, 0, -78], [105, 0, -72]], 7.4); lamps(k, [...SLAB].reverse(), 7.4); home(k, run); corner(k); lamps(k, [[-99, 0, 72.6], [-90, 0, 78.4], [-79, 0, 87], [-68, 0, 97], [-56, 0, 107.5]], 8.4);
    lamps(k, [BAND[11], ...PAVEMENT], 6); lamps(k, [[93, 0, 74.5], [85, 0, 81], [75, 0, 87], [63, 0, 89.6]], 5); lamps(k, [[23, 12, 72], [14, 12, 76.4], [4, 12, 78.6]], 5); k.start([0, RUNWAY.y, RUNWAY.line], 0, { width: 11 }); mainRoute(k, run, throat); ways(k, R);
    console_(k, { name: 'one', button: [-168, 0, 97], pitch: [-124, 0, 104], color: HOT }); console_(k, { name: 'two', button: [168, 0, 97], pitch: [120, 0, 104], color: ICE }); mixerGear(k, { back: true }); patchBay(k, MIXER.x + 0.1, -72, 11.6); cansGear(k, false); speakerGear(k, false); deskGear(k); monitors(k); paw(k); dropSign(k, [BUTTON.x, BUTTON.y, BUTTON.z], 'PORD'); clutter(k, true); goodies(k); placemat(k); guests(k); ears(k); notes(k); flyover(k);
    dj(k); fist(k); crowd(k, true); pawsUp(k); honour(k, true); rig(k, MESSAGE); room(k, NIGHT); lasers(k); tambourines(k, HOOPS);
    k.killBelow(-24); return k.finish();
  },
};
