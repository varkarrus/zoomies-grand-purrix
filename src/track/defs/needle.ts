// Needle Drop: a club at night, and the road runs over what the DJ is playing.
// THE LAP, 1650 units: along the runway through the crowd and surfing down onto the desk - left round deck one, which turns the way the road goes and which a paw scratches back and forth - up its tone arm onto the
// mixer, 0 to 12 - over nine launch pads that throw a cat a beat further on and change who plays what - across two fader caps that glide over the open mixer - wide round the front of the slab and down onto deck two,
// which turns against the road - up the carpet of a speaker, 0 to 26 (claws) - up the four bars of the equaliser, 26 to 46 - onto the red button, DROP, and three seconds through the air over everything, back to the runway.
// OTHER WAYS (seconds a lap at 150 cc against the main road): 'crowd' (over the paws of the crowd, half a second quicker, for everybody), 'cans' (over the headphones, about a second slower, the sardine and the view),
// 'gain' (along the lit meter wall beside the open mixer, half a second quicker), 'arm' (up the tone arm of deck two, narrow, two quicker), 'laser' (a rail up to the second bar, only on the last lap, two and a half quicker).
// THE LAPS: from the second one on the crowd stands guard of honour over the landing with glow sticks, and the wall of lamps says that the drop is coming.
// THE LAST LAP is the drop: everything goes from 33 to 45, the light turns orange, the DJ throws an arm up, the scratching gets rougher, the two fader caps move together so that there is no gap left, the laser is on, two fans of lasers sweep over the crowd and confetti falls.
// THE SONG: each row of pads swaps one part of it (drums, band, tune), each column is a version (needle_desk.ts, which also shows what is playing). The slab fades to house, the equaliser opens a filter up to the DROP (`fader:...` in needle_life.ts).
// The numbers are in needle_plan.ts, the road in needle_road.ts and needle_ways.ts, the light in needle_look.ts, what is odd on purpose and what is delicate in docs/issues/needle.md.
import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { STYLE, paints } from './needle_look.ts';
import { crowd, dj, fist, honour, lasers, pawsUp, rig, room, tambourines } from './needle_club.ts';
import { AMBER, DOZER, GIDDY, HOT, ICE, SUN, cansGear, console_, deskGear, dropSign, mixerGear, monitors, nap, patchBay, paw, speakerGear, tonearm } from './needle_gear.ts';
import { pads } from './needle_desk.ts';
import { clutter, early, ears, flyover, goodies, notes } from './needle_life.ts';
import { ARM_ONE, ARM_TWO, BUTTON, HOOPS, MIXER, ONE, RUNWAY, SLAB, TWO } from './needle_plan.ts';
import { arm, brush, deck, desk, equaliser, lamps, lowBrush, mainRoute, mixer, runway, skirt, sliders, speaker } from './needle_road.ts';
import { armTwo, cans, gain, laser, paws } from './needle_ways.ts';

export const track: TrackDef = {
  info: INFO.needle,
  build() {
    const k = new TrackKit(INFO.needle, STYLE); paints(k);
    desk(k); const run = runway(k); deck(k, 'one', ONE, () => nap(k, ONE, '#ff5fa2', SUN, ['dozer', DOZER, 'sleep']), true); deck(k, 'two', TWO, () => nap(k, TWO, '#4a7dff', ICE, ['giddy', GIDDY, 'sit'])); brush(k, ONE, 1, -MIXER.x); lowBrush(k, ONE, -112); lowBrush(k, TWO, 112); brush(k, TWO, -1, MIXER.x); mixer(k); lamps(k, [[-56, 0, 107.5], [-68, 0, 97], [-79, 0, 86.5], [-87, 0, 78]], 8.4); lamps(k, [[36, 0, 95.5], [52, 0, 92], [66, 0, 86], [78, 0, 78.4]], 8.4); lamps(k, [[119, 0, -72], [102, 0, -78], [84, 0, -86.5], [66, 0, -94], [47.5, 0, -97.4]], 8.4); lamps(k, [[-34.6, 12, -62], [-26, 12, -61], [-15, 12, -55], [-8, 12, -46], [-6, 12, -37.5]], 8); lamps(k, SLAB, 7.4); pads(k); sliders(k); speaker(k); equaliser(k); const one = arm(k, ARM_ONE, 5.5); skirt(k, one, 14, 52, { mat: 'panel', tint: '#8f86e0' });
    k.start([0, RUNWAY.y, RUNWAY.line], 180, { width: 11 }); mainRoute(k, run, one); paws(k); cans(k); gain(k); armTwo(k); laser(k); goodies(k); clutter(k); early(k); ears(k); notes(k); flyover(k);
    console_(k, { name: 'one', button: [-168, 0, 97], pitch: [-124, 0, 104], color: HOT }); console_(k, { name: 'two', button: [168, 0, 97], pitch: [120, 0, 104], color: ICE }); mixerGear(k); patchBay(k, MIXER.x + 0.1, -72, 11.6); cansGear(k); speakerGear(k); deskGear(k); monitors(k); paw(k); dropSign(k, [BUTTON.x, BUTTON.y, BUTTON.z]);
    tonearm(k, ARM_ONE, 5.5, { head: AMBER, hinge: 4 }); tonearm(k, ARM_TWO, 3.2, { head: '#ff4565', hinge: 8 });
    dj(k); fist(k); crowd(k); pawsUp(k); honour(k); rig(k); room(k); lasers(k); tambourines(k, HOOPS);
    k.killBelow(-24); return k.finish();
  },
};
