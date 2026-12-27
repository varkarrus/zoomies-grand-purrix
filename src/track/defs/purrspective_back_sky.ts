// Around VANISHING POINT: clouds and far towers that hang from above, because this is the ceiling; on the last lap a paw reaches in and turns the whole drawing by a quarter.
import type { Motion, V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import { farTowers } from './purrspective_sky.ts';
import { RAD } from './purrspective_path.ts';
import { quarter, TURN } from './purrspective_back_plan.ts';

/** The world turns about a line along z through this point, and its clouds are this far from it: nothing of it ever comes through the roads. */
const HUB: V3 = [20, -85, 0], OUT = 196;
const horizon: Motion = (_t, p, q, c) => { const a = (180 + 90 * quarter(c.finalT)) * RAD * 0.5; p.set(...HUB); q.set(0, 0, Math.sin(a), Math.cos(a)); };

export function sky(k: TrackKit): void {
  // drawn clouds: an outline, hatching, and the paper showing through
  k.mat('drawnCloud', { color: '#ffffff', shade: 'unlit', ink: 0, double: true, alpha: 0.98, glsl: `vec2 p = uv/52. + time*vec2(.004, .002), id = floor(p); float edge = 9.;
    for(int j = -1; j <= 1; j++) for(int i = -1; i <= 1; i++){ vec2 c = id + vec2(i, j); float h = hash21(c), g = hash21(c*1.7 + 3.1), r = (.26 + .46*g)*smoothstep(.22, .5, noise(c*.41 + 1.7)); if(r > .03) edge = min(edge, length(p - c - .5 - (vec2(h, fract(h*57.3)) - .5)*.6) - r); }
    float w = fwidth(p.x) + fwidth(p.y), far = smoothstep(.12, .7, w), line = (1. - smoothstep(.006, .006 + w, abs(edge))) + .5*(1. - smoothstep(.004, .004 + w, abs(edge + .07))), hatch = .28*(1. - smoothstep(.10, .10 + w*9., abs(fract((p.x + p.y)*9.) - .5)))*step(edge, -.09)*step(.55, noise(p*1.3)); float body = 1. - smoothstep(-w, w, edge);
    albedo = mix(vec3(.105, .19, .56), vec3(.80, .87, 1.), clamp(line + hatch, 0., 1.)*(1. - .75*far)); alpha = max(body*.72, line*.9)*(1. - smoothstep(330., 500., length(uv))); if(alpha < .02) discard;` });
  k.mover('horizon', { solid: false, castShadow: false, motion: horizon, build: () => {
    const s = G.shape(); for (const [x, z] of [[-520, -520], [-520, 520], [520, 520], [520, -520]] as const) G.vert(s, x, -OUT, z, 0, 1, 0, x, z); s.i.push(0, 1, 2, 0, 2, 3); k.add(s, { mat: 'drawnCloud' });
    k.group({ at: [0, -136, 0] }, () => farTowers(k));
  } });
  turner(k);
}

/** The paw of whoever is drawing all this. It comes in from the left, takes hold of the horizon, turns, and lets go. */
function turner(k: TrackKit): void {
  const reach = 62, z = -300;
  k.mover('turner', { solid: false, castShadow: false, motion: (_t, p, q, c) => {
    const T = c.finalT, near = T < 0 ? 0 : Math.min(1, Math.max(0, (T - TURN.from + 2.6) / 2)) * (1 - Math.min(1, Math.max(0, (T - TURN.to - 0.6) / 2.6))), e = near * near * (3 - 2 * near), a = (90 * quarter(T) - 140) * RAD, r = reach + 330 * (1 - e);
    // it stands beyond everything, on a circle round the vanishing point
    p.set(130 + Math.cos(a) * r, 40 + Math.sin(a) * r - (near ? 0 : 4000), z); const h = (a - Math.PI / 2) / 2; q.set(0, 0, Math.sin(h), Math.cos(h));
  }, build: () => { // the arm runs outward (+y), the toes hold the drawing
    k.lathe([[0, -26], [18, -24], [30, -12], [32, 4], [25, 20], [21, 40], [23, 160], [26, 420]], { mat: 'milkW', sides: 28, solid: false });
    for (const x of [-21, -7.5, 7.5, 21]) k.ball(10.5, { mat: 'milkW', at: [x, -21 + Math.abs(x) * 0.22, 8], seg: 18, squash: 1.15, solid: false });
    k.ball(12, { mat: 'gum', at: [0, 0, 24], seg: 18, squash: 0.8, solid: false }); for (const x of [-20, -7, 7, 20]) k.ball(5, { mat: 'gum', at: [x, -21 + Math.abs(x) * 0.22, 17], seg: 12, solid: false });
    k.torus(25.5, 3.4, { mat: 'gum', at: [0, 74, 0], solid: false }); // whoever draws at night wears a cuff
  } });
}
