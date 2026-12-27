// Leftovers, the paint box: the kitchen of Breakfast Dash at half past eight in the evening. The sun has gone round the house and looks in through the windows from the side,
// low and orange; whatever it does not reach is violet, and the lamps are on.
import type { DeepPartial, StyleSpec, V3 } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { kitchenMats } from './kitchen_room.ts';

/** Low, from the garden: long beams across the milk as far as lane B. */
export const DUSK: V3 = [-0.62, 0.46, 0.64];

export const EVENING: DeepPartial<StyleSpec> = {
  sky: { top: '#3b3a8c', mid: '#ff9a78', bottom: '#ffd3a0', clouds: { color: '#ffb49c', shadow: '#8c62ac', amount: 0.5 }, disc: { dir: DUSK, size: 0.075, color: '#fff0c0', glow: 0.5, kind: 'sun' } },
  fog: { color: '#a585b8', near: 200, far: 900, max: 0.4 },
  sun: { dir: DUSK, color: '#ffa65c', intensity: 1.05, shadow: '#5f62a8', shadowStrength: 0.7 }, ambient: { sky: '#c3c2ee', ground: '#8a6aa0', intensity: 0.42 },
  ambientFx: [{ kind: 'dust', amount: 0.5, color: '#ffc890' }], grade: { contrast: 1.08, saturation: 1.12 }, bloom: { strength: 0.42 },
};

/** The kitchen's paints, with what a whole day has done to them. */
export function eveningMats(k: TrackKit): void {
  kitchenMats(k);
  k.matLike('beam', 'beam', { color: '#ffb068', alpha: 0.17 });
  // The milk has turned. Nobody wades through that: whoever falls in is fished out
  k.mat('milk', { color: '#dfe6a2', spec: 0.5, scale: 1, surf: { type: 'water', foot: 'water' }, glsl: 'vec2 q = wpos.xz; float m = 3.1*(noise(q*.07 + vec2(time*.03, 0.)) + .5*noise(q*.16 - vec2(0., time*.04))), f = abs(fract(m) - .5), w = fwidth(m); albedo *= mix(vec3(1.), vec3(.62,.80,.42), .9*smoothstep(.09 + w, .09, f)); albedo = mix(albedo, vec3(.98,.95,.80), smoothstep(.60, .63, noise(q*.34 + 4.))*.85);' });
  k.matLike('pour', 'pour', { color: '#e6ebb4' });
  // The foam in the sink is for running on. What came over the edge bounces
  k.matLike('suds', 'foam', { color: '#f2f0ff', surf: { type: 'bounce', power: 28 } }); k.matLike('foam', 'foam', { color: '#f2f0ff', surf: { type: 'road', foot: 'water' } });
  k.mat('terry', { tex: 'carpet', color: '#fff3da', color2: '#f6b49a', surf: 'scratch', foot: 'cloth' });
}
