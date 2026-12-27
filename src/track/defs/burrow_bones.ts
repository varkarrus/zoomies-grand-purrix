// BACKYARD BURROW: the slide under the paddling pool, and the dog's bone collection, which is a museum. He has never thrown anything away.
import { clamp01, smooth } from '../../core/math.ts';
import type { TrackKit } from '../kit.ts';
import { BONES, CHUTE, CUT, FOSSIL, MOLE, MOLE_CUT, NURSERY_HALL, SPINE, THROAT } from './burrow_plan.ts';
import { bed, gallery, ground, hall, mouth, within } from './burrow_rock.ts';

/** The slide: a gallery that banks into its bends, polished by the seat of somebody's trousers. */
export function chute(k: TrackKit): void {
  bed(k, CHUTE, { mat: 'slideway', edge: 'kerbstone', side: 'burrowfloor', curbH: 0.3 }); gallery(k, CHUTE, { mat: 'earth', floor: 'burrowfloor', w: 12, h: (s) => (s > CHUTE.len - 34 ? 10.5 : 13), from: CUT, to: CHUTE.len - 8 });
}
/** The way round for whoever has manners and knocks: narrow, and it comes out on top. */
export function molehole(k: TrackKit): void {
  bed(k, MOLE, { mat: 'slideway', edge: 'kerbstone', side: 'burrowfloor', curbH: 0.25, curbW: 0.6, to: MOLE.len - 22 }); gallery(k, MOLE, { mat: 'earth', floor: 'burrowfloor', w: (s) => 10.4 - 3.4 * smooth(clamp01((s - MOLE_CUT) / 26)), h: (s) => 10 - smooth(clamp01((s - MOLE_CUT) / 26)), rough: 1, from: MOLE_CUT, to: MOLE.len, floorTo: MOLE.len - 22 }); gallery(k, SPINE, { mat: 'earth', w: 7, h: 9, rough: 1, to: 13 }); // the hall slopes: over her tail there is still a roof of the tunnel's own
}

const inBones = [within(CHUTE, 12, 10.5, 1.5), within(MOLE, 7, 9, 3), (x: number, y: number, z: number): boolean => x > 40 && Math.abs(z - 126) < 14 && y > -45 && y < -11];
export function bones(k: TrackKit): void {
  hall(k, BONES, { mat: 'earth', rough: 3, cell: 6, open: (x, y, z) => inBones.some((q) => q(x, y, z)), below: 1 }); ground(k, BONES, [FOSSIL], { mat: 'museum', bumps: 0 }); bed(k, FOSSIL, { mat: 'runner', edge: 'fossil', side: 'burrowfloor', to: FOSSIL.len });
  mouth(k, CHUTE, CHUTE.len - 8.5, { mat: 'earth', w: 12, h: 10.5, out: 5.4, face: -1 });
  // the step out of the old cat's mouth, and the hole behind it that leads to the ants
  k.box(3, 9, 30, { mat: 'earth', at: [59.4, -45.4, 126], world: true }); gallery(k, THROAT, { mat: 'earth', w: 14, h: 30, floor: 'nestfloor', rough: 1.2 }); mouth(k, THROAT, 27.5, { mat: 'amber', w: 14, h: 30, out: 13, face: -1 }); mouth(k, THROAT, 5, { mat: 'earth', w: 14, h: 30, out: 15, face: 1 });
}
/** Her backbone, from the tip of the tail to the top of the skull: vertebrae with just enough room between them for a claw. */
export function spine(k: TrackKit): void { k.road([...MOLE.way(MOLE.len - 25, MOLE.len - 5, 5), ...SPINE.way(0, SPINE.len, 6, 2.6)], { mat: 'fossil', thick: 1.4, dome: 0.25 }); }
export const nurseryDoor = (x: number, y: number, z: number): boolean => x < NURSERY_HALL.x0 + 9 && Math.abs(z - 126) < 14 && y < -13;
