// BACKYARD BURROW, the paint box. Above it is Backyard Bolt's late afternoon; below, every floor has a light of its own, and one walks from one into the next:
// umber where the dog digs, honey where the ants live, violet and leaf green in the mine, and at the bottom the light comes from below.
import { clamp01, smooth } from '../../core/math.ts';
import type { DeepPartial, Hex, StyleSpec, V3, WearContext } from '../../core/types.ts';
import type { TrackKit } from '../kit.ts';
import { STYLE as GARDEN, paints } from './garden_looks.ts';
import { SCHEDULE } from './burrow_plan.ts';

export { flat, gloss } from './garden_looks.ts';
export const NIP = '#63e58c', NIPDEEP = '#1f9a5a', HOT = '#ff7a2c', EMBER = '#ffc04a', HONEY = '#f0a63c', MAHOGANY = '#7a3040', BONEY = '#fff0d0', HAT = '#ffd23f', IRON = '#5d6384', MOLE = '#5a4a66', SNOUT = '#ff9fb2';

/** Which light where on the lap: each floor fades into the next one over a few units of road. */
const STOPS: [s: number, look: string][] = [[-1, ''], [SCHEDULE.chute + 26, 'dig'], [SCHEDULE.nursery - 14, 'nest'], [SCHEDULE.leap - 4, 'mine'], [SCHEDULE.lake - 26, 'lava'], [SCHEDULE.geyser + 62, '']];
const FADE = 34;
export function light(s: number): string | [string, string, number] {
  let i = 0; while (i < STOPS.length - 1 && s >= STOPS[i + 1][0]) i++; const u = i ? smooth(clamp01((s - STOPS[i][0]) / FADE)) : 1; return i === 0 || u >= 1 ? STOPS[i][1] : [STOPS[i - 1][1], STOPS[i][1], u];
}
const below = (o: { fog: Hex; far: number; near?: number; sky: Hex; ground: Hex; amb: number; key: Hex; keyI: number; dir?: V3; sat?: number; temp?: number; expo?: number; vig?: number; rim: Hex }): DeepPartial<StyleSpec> => ({
  sky: { top: o.fog, mid: o.fog, bottom: o.fog, clouds: { amount: 0 } }, fog: { color: o.fog, near: o.near ?? 60, far: o.far, max: 0.92 }, sun: { dir: o.dir ?? [0.35, 0.9, 0.25], color: o.key, intensity: o.keyI, shadow: o.ground, shadowStrength: 0.12 },
  ambient: { sky: o.sky, ground: o.ground, intensity: o.amb }, shade: { rimColor: o.rim }, grade: { saturation: o.sat ?? 1.1, temperature: o.temp ?? 0, vignette: o.vig ?? 0.34, exposure: o.expo ?? 1 }, bloom: { strength: 0.6 },
});
export const STYLE: DeepPartial<StyleSpec> = {
  ...GARDEN,
  looks: {
    dig: below({ fog: '#4b2c3a', far: 300, sky: '#ffeedd', ground: '#8d6470', amb: 0.6, key: '#ffe6c4', keyI: 0.4, rim: '#ffd9a8', sat: 1.02 }),
    nest: below({ fog: '#8c4a35', far: 320, sky: '#fff2cc', ground: '#b56a58', amb: 0.62, key: '#fff0c8', keyI: 0.42, rim: '#fff0b8', sat: 1.04 }),
    mine: below({ fog: '#2c2550', far: 420, near: 90, sky: '#b4b6ff', ground: '#5a3f86', amb: 0.6, key: '#c8d4ff', keyI: 0.36, rim: '#9fffc4', temp: -0.03, vig: 0.4 }),
    lava: below({ fog: '#5a1c30', far: 330, near: 50, sky: '#c08ab8', ground: '#ff7a3c', amb: 0.66, key: '#ff9a5a', keyI: 0.5, dir: [0.3, -0.55, 0.35], rim: '#ffb060', temp: 0.03, vig: 0.42 }),
  },
  wear: (c: WearContext) => light(c.s),
  ambientFx: [{ kind: 'pollen', amount: 0.6, color: '#fff3b0', look: '' }, { kind: 'dust', amount: 0.7, color: '#ffd9a0', look: 'dig' }, { kind: 'dust', amount: 0.8, color: '#fff0b0', look: 'nest' }, { kind: 'fireflies', amount: 0.8, color: '#7dffae', look: 'mine' }, { kind: 'embers', amount: 1, color: '#ffb04a', look: 'lava' }],
};

/** Whatever carries the race has a little light of its own down here. */
const lamp = (r: number, g: number, b: number): string => `emissive += albedo*vec3(${r},${g},${b});`;
/** Everybody has come this way: paw prints down the middle. */
const paws = (ink: string, S: number, strength = 0.5): string => `{ vec2 q = uv*${S.toFixed(1)}; float near = smoothstep(.55, .06, fwidth(q.x) + fwidth(q.y)), i = floor(q.y/3.1); vec2 c = vec2(q.x - (fract(i*.5)*4. - 1.)*.62 - 1.7*sin(i*.17), mod(q.y, 3.1) - 1.6)/.62; float d = length(c*vec2(1., 1.25)) - .68;
  for (int j = 0; j < 4; j++) { float a = float(j)*.52 - .78; d = min(d, length(c - vec2(sin(a)*1.25, cos(a)*1.25)) - .3); } albedo = mix(albedo, albedo*${ink}, ${strength.toFixed(2)}*smoothstep(.1, -.1, d)*near); }`;

export function burrowPaints(k: TrackKit): void {
  paints(k);
  // earth, with what is in it: layers, pebbles, the odd root. The deeper, the redder
  k.mat('earth', { tex: 'dirt', color: '#96634c', color2: '#6e4640', color3: '#96634c', scale: 13, glsl: `float h = wpos.y + 2.2*noise(wpos.xz*.07) + .7*noise(wpos.xz*.31), b = floor(h/3.1), f = fract(h/3.1); albedo *= mix(vec3(.80, .74, .78), vec3(1.16, 1.06, .92), hash11(b + 40.)); albedo = mix(albedo, albedo*vec3(.62, .55, .60), smoothstep(.12, .0, f)*.7); albedo *= mix(vec3(1.08, 1., .92), vec3(.80, .62, .60), smoothstep(-4., -44., wpos.y)); ${lamp(0.1, 0.05, 0.02)}` });
  k.mat('burrowfloor', { tex: 'dirt', color: '#85564a', color2: '#643f3c', color3: '#85564a', scale: 9, surf: 'rough', glsl: lamp(0.08, 0.04, 0.02) });
  k.mat('slideway', { color: '#f0cfa6', foot: 'dirt', glsl: `vec2 q = vec2(uv.x + .5*sin(uv.y*.05), uv.y); float g = noise(vec2(q.x*2.2, q.y*.05))*.6 + noise(vec2(q.x*5.1, q.y*.11 + 7.))*.4; albedo *= mix(vec3(.80, .70, .62), vec3(1.05, 1.02, .98), smoothstep(.34, .62, g)); float claw = abs(fract(q.x*.55 + .12*noise(vec2(q.y*.08, floor(q.x*.55)))) - .5), run = smoothstep(.52, .6, noise(vec2(floor(q.x*.55)*3.1, q.y*.045))); albedo = mix(albedo, albedo*vec3(.66, .50, .42), smoothstep(.07, .02, claw)*run*.8); ${lamp(0.3, 0.17, 0.05)}` }); // where many claws have come down
  k.mat('barrier', { tex: 'hazard', color: '#ff5a4a', color2: '#fff6e6', scale: 3 });
  k.mat('kerbstone', { tex: 'cobble', color: '#e8cda4', color2: '#8a5a40', scale: 3.4, glsl: lamp(0.22, 0.14, 0.05) });
  k.mat('root', { tex: 'bark', color: '#c98f5e', color2: '#8a5a3c', scale: 5, surf: 'scratch' });
  // the collection
  k.mat('fossil', { color: BONEY, foot: 'stone', glsl: `float n = noise(wpos.xz*.4 + wpos.y*.3)*.6 + noise(wpos.xy*1.3)*.4; albedo *= mix(vec3(.80, .66, .52), vec3(1.05, 1.03, 1.), smoothstep(.28, .6, n)); ${lamp(0.26, 0.2, 0.1)}` });
  k.mat('runner', { tex: 'rug', color: '#c8412f', color2: '#ffd079', color3: '#7a1f3a', scale: 8, glsl: lamp(0.34, 0.14, 0.05) }); k.mat('museum', { tex: 'parquet', color: '#b8794a', color2: '#7d4a32', scale: 11, glsl: lamp(0.1, 0.05, 0.02) });
  k.mat('spotbeam', { color: '#ffe9b0', shade: 'holo', alpha: 0.16, double: true, ink: 0, glsl: 'alpha *= smoothstep(11., 0., uv.y)*.9 + .1;' });
  // the ants: packed amber, sugar, leaves for belts
  k.mat('amber', { color: '#cf8f4a', glsl: `vec2 q = abs(n.y) > .6 ? wpos.xz : abs(n.x) > abs(n.z) ? wpos.zy : wpos.xy; vec2 g = q/5.2, r = vec2(1., 1.732), a = mod(g, r) - .5*r, b = mod(g - .5*r, r) - .5*r, c = dot(a, a) < dot(b, b) ? a : b, id = floor((g - c)/r*2. + .5); float d = max(abs(c.x), dot(abs(c), normalize(r))), h = hash21(id); albedo *= mix(vec3(.80, .66, .56), vec3(1.10, 1.05, .92), h); albedo = mix(albedo, albedo*vec3(.60, .42, .36), smoothstep(.42, .49, d)); emissive += vec3(1., .62, .16)*step(.93, h)*smoothstep(.4, .1, d)*(.35 + .15*sin(time*1.4 + h*90.)); ${lamp(0.16, 0.08, 0.01)}` }); // cells, some of them with a light on
  k.mat('nestfloor', { tex: 'dirt', color: '#a5674a', color2: '#7d4a3a', color3: '#a5674a', scale: 9, surf: 'rough', glsl: lamp(0.12, 0.05, 0) });
  k.mat('antroad', { color: '#ffeabf', foot: 'dirt', glsl: `float g = noise(uv*vec2(1.1, .3))*.6 + noise(uv*3.1)*.4; albedo *= mix(vec3(.86, .76, .62), vec3(1.04, 1.02, .98), smoothstep(.3, .62, g)); ${paws('vec3(.72, .52, .40)', 1, 0.45)} ${lamp(0.3, 0.17, 0.03)}` });
  k.mat('belt', { tex: 'arrows', color: '#8fcf4e', color2: '#e6f7a8', scale: 5.5, scroll: [0, -1.6], foot: 'leaves', glsl: lamp(0.24, 0.2, 0.04) });
  k.mat('tube', { color: '#f2b04c', double: true, foot: 'dirt', glsl: `vec2 q = vec2(uv.x, uv.y); float ring = abs(fract(q.y/7.) - .5), h = hash21(floor(vec2(q.x/3.456, q.y/7.))); albedo *= mix(vec3(.86, .74, .62), vec3(1.06, 1.02, .92), h*.6 + .4*noise(q*.5)); albedo = mix(albedo, albedo*vec3(.66, .46, .36), smoothstep(.44, .49, ring)); float lane = fract(q.x/11.519) - .5, dash = step(fract(q.y/6.), .55); albedo = mix(albedo, vec3(1., .98, .9), smoothstep(.022, .014, abs(lane))*dash*.9); ${lamp(0.34, 0.18, 0.02)}` });
  k.mat('egg', { color: '#fff6e0', spec: 0.35, glsl: `float f = pow(1. - abs(dot(n, normalize(cameraPosition - wpos))), 2.); emissive += vec3(1., .72, .36)*(.16 + .3*f); albedo = mix(albedo, vec3(.92, .68, .48), .35*smoothstep(.3, .7, noise(wpos.xz*.5 + wpos.y*.4)));`, surf: { type: 'bounce', power: 27, foot: 'cloth' } });
  k.mat('sugar', { tex: 'snow', color: '#efe2ee', color2: '#f3c6c0', scale: 11, surf: { type: 'ice', foot: 'sand' }, glsl: `vec2 g = floor(wpos.xz*1.6); float h = hash21(g); emissive += vec3(1., .95, .85)*step(.93, h)*pow(max(0., sin(time*2. + h*70.)), 8.)*.9; ${lamp(0.24, 0.17, 0.1)}` });
  k.mat('sugarheap', { tex: 'snow', color: '#fffaf2', color2: '#ffdcc8', scale: 11, surf: { type: 'rough', foot: 'sand' }, glsl: lamp(0.2, 0.13, 0.08) }); k.mat('lump', { color: '#ffffff', foot: 'sand', glsl: `float s = noise(uv*9.); albedo *= .9 + .14*s; ${lamp(0.24, 0.18, 0.12)}` });
  // the mine
  k.mat('rockface', { tex: 'rock', color: '#6f68a8', color2: '#453a78', scale: 17, glsl: `float n = noise(wpos.xy*.05 + wpos.z*.05), v = noise(vec2(wpos.x*.08 + wpos.z*.09, wpos.y*.3)); albedo *= mix(vec3(.86, .82, 1.02), vec3(1.14, 1.06, 1.1), n); float ore = smoothstep(.03, .0, abs(v - .5))*smoothstep(.52, .6, noise(wpos.xz*.05 + 9.)); albedo = mix(albedo, vec3(.30, .90, .52), ore*.8); emissive += vec3(.10, .55, .26)*ore*(.7 + .3*sin(time*1.1 + wpos.y*.2)); float hot = smoothstep(-92., -130., wpos.y); albedo *= mix(vec3(1.), vec3(.86, .52, .56), hot); emissive += vec3(.62, .17, .05)*hot*hot*(.5 + .5*noise(wpos.xz*.06 + time*.12)); ${lamp(0.05, 0.05, 0.09)}` }); // its roots glow
  k.mat('minefloor', { tex: 'gravel', color: '#6a5f98', color2: '#463c70', scale: 7, surf: 'rough', glsl: lamp(0.05, 0.05, 0.1) });
  k.mat('trestle', { tex: 'planks', color: '#eab377', color2: '#8a5a48', scale: 9, uvRot: 1, glsl: `${paws('vec3(.62, .50, .56)', 9, 0.4)} ${lamp(0.24, 0.15, 0.08)}` } as Parameters<TrackKit['mat']>[1]); k.mat('beamwood', { tex: 'planks', color: '#a8714f', color2: '#6b4238', scale: 8, glsl: lamp(0.08, 0.04, 0.02) });
  k.mat('sisal', { tex: 'sisal', color: '#ffd9a0', color2: '#c98f5a', scale: 5, surf: 'scratch', glsl: lamp(0.24, 0.16, 0.08) });
  k.mat('orepath', { color: '#d9d2e6', foot: 'stone', glsl: `float g = noise(uv*vec2(1.4, .8))*.55 + noise(uv*4.3)*.45; albedo *= mix(vec3(.72, .70, .86), vec3(1.05, 1.03, 1.02), smoothstep(.32, .6, g)); float c = noise(uv*.7 + 4.); albedo = mix(albedo, vec3(.42, .92, .58), smoothstep(.62, .68, c)*.55); ${paws('vec3(.60, .56, .74)', 1, 0.4)} ${lamp(0.22, 0.24, 0.26)}` });
  k.mat('nip', { color: NIP, shade: 'glow', emissive: 0.75, glsl: 'albedo *= mix(.55, 1.15, smoothstep(-.6, .8, n.y + .5*n.x)); emissive *= .85 + .25*sin(time*1.7 + wpos.x*.4 + wpos.z*.3);' });
  k.mat('veinwall', { color: '#4fe08a', shade: 'glow', emissive: 0.6, surf: { type: 'boost', vein: true, power: 0.75 }, glsl: `float w = noise(vec2(uv.y*.09 - time*.5, uv.x*.5))*.6 + noise(vec2(uv.y*.3 - time*1.3, uv.x*1.3 + 3.))*.4, claw = 0.; for (int j = 0; j < 3; j++) claw = max(claw, smoothstep(.09, .03, abs(uv.x - 1.9 - float(j)*.62 - .3*sin(uv.y*.22 + float(j)*.4)))*step(fract(uv.y/16. + float(j)*.05), .62)); vec2 q = vec2(uv.y*.62, wpos.y*.24), cell = floor(q); float near = 9., next = 9., h = 0.; for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) { vec2 c = cell + vec2(a, b); float d = distance(q, c + .15 + .7*vec2(hash21(c), hash21(c + 17.))); if (d < near) { next = near; near = d; h = hash21(c + 5.); } else next = min(next, d); } albedo = mix(vec3(.05, .40, .27), vec3(.40, .92, .50), smoothstep(.35, .72, w))*(.46 + .8*h); float crack = smoothstep(.09, .02, next - near), grain = abs(fract((q.x*(h - .5) + q.y*(.4 + h))*4.) - .5); albedo *= .82 + .42*smoothstep(.1, .5, grain)*step(.35, h) + .25*near; albedo = mix(albedo, vec3(.72, 1., .62), crack*.75); albedo = mix(albedo, vec3(1., 1., .86), claw); emissive = albedo*(.18 + .5*claw + .45*crack + .5*step(.94, h)*(.5 + .5*sin(time*3. + h*200.)));` });
  k.mat('iron', { color: IRON, spec: 0.7, foot: 'metal', glsl: lamp(0.08, 0.08, 0.12) }); k.mat('cart', { tex: 'metalplate', color: '#c9574a', color3: '#8a3a3c', scale: 6, foot: 'metal', glsl: lamp(0.14, 0.05, 0.04) });
  // the bottom
  k.mat('crust', { color: '#86606c', foot: 'stone', glsl: `float e = n.y > .5 ? 0. : 1.; float c = noise(wpos.xz*.5)*.6 + noise(wpos.xz*1.7)*.4; albedo *= mix(.75, 1.2, c); emissive += vec3(1., .32, .05)*e*smoothstep(1.4, -1.2, wpos.y + 126. + .8*noise(wpos.xz*.8))*.9; ${lamp(0.08, 0.03, 0.03)}` });
  k.mat('ashroad', { color: '#dccfd2', foot: 'stone', glsl: `vec2 g = uv/6.4, r = vec2(1., 1.732), a = mod(g, r) - .5*r, b = mod(g - .5*r, r) - .5*r, c = dot(a, a) < dot(b, b) ? a : b, id = floor((g - c)/r*2. + .5); float d = max(abs(c.x), dot(abs(c), normalize(r))), h = hash21(id); albedo *= mix(vec3(.80, .72, .74), vec3(1.04, 1., .98), h); albedo = mix(albedo, vec3(.42, .20, .22), smoothstep(.45, .485, d)); emissive += vec3(1., .34, .06)*smoothstep(.455, .5, d)*(.55 + .35*sin(time*1.8 + h*30.)); ${lamp(0.22, 0.11, 0.08)}` }); // six-sided columns, and what is between them
  k.mat('lavaflow', { color: '#ff6a1c', shade: 'glow', emissive: 0.75, surf: 'kill', ink: 0.2, glsl: `vec2 p = (wpos.xz + step(abs(n.y), .6)*vec2(0., wpos.y*.3 + time*7.))*.055; vec2 q = vec2(noise(p + time*.05), noise(p + 5.2 - time*.04)); float a = noise(p*1.9 + q*2.6 + time*.06), b = noise(p*6. + q*4.); float skin = smoothstep(.44, .6, a*.72 + b*.28); albedo = mix(vec3(1., .78, .22), vec3(.98, .30, .05), smoothstep(.2, .5, a)); albedo = mix(albedo, vec3(.36, .07, .10), skin*.9); emissive = albedo*mix(.95, .35, skin); float pop = noise(wpos.xz*.2 + time*.4); emissive += vec3(1., .5, .1)*smoothstep(.78, .86, pop)*.5;` });
  // the shaft: every layer one has come down through, in passing, the other way round
  k.mat('strata', { color: '#ffffff', foot: 'stone', glsl: `float y = wpos.y + 1.6*noise(vec2(uv.x*.12, 3.)) + .5*noise(vec2(uv.x*.5, wpos.y*.2)); vec3 c = mix(vec3(.30, .16, .20), vec3(.36, .27, .52), smoothstep(-118., -84., y)); c = mix(c, vec3(.80, .46, .17), smoothstep(-56., -50., y)); c = mix(c, vec3(.52, .28, .18), smoothstep(-28., -22., y)); c = mix(c, vec3(.42, .26, .15), smoothstep(-9., -6., y)); float h = hash11(floor(y/2.6)); albedo = c*mix(.78, 1.2, h); albedo *= mix(.8, 1.15, noise(vec2(uv.x*.35, wpos.y*.55))); float ore = smoothstep(.035, .0, abs(noise(vec2(uv.x*.13, y*.11)) - .5))*step(-108., y)*step(y, -58.); albedo = mix(albedo, vec3(.35, .92, .55), ore); emissive += vec3(.1, .6, .28)*ore; emissive += vec3(.95, .30, .06)*smoothstep(-92., -128., y)*(.35 + .3*noise(vec2(uv.x*.2, y*.12 - time*1.4))); emissive += albedo*vec3(.2, .15, .12);` });
  k.mat('jet', { color: '#fff4dc', shade: 'holo', alpha: 0.5, double: true, ink: 0, glsl: 'float f = noise(vec2(uv.x*.5 + 3.*sin(wpos.y*.03), uv.y*.07 - time*3.2))*.6 + noise(vec2(uv.x*1.3, uv.y*.17 - time*5.6))*.4; alpha *= smoothstep(.46, .74, f)*mix(.5, 1., smoothstep(-22., -6., wpos.y)); albedo = mix(vec3(1., .74, .42), vec3(1.), smoothstep(-110., -40., wpos.y));' }); // thin inside the shaft: one wants to see where one is
  k.mat('puff', { color: '#fffaf2', shade: 'unlit', alpha: 0.34, ink: 0, glsl: 'alpha *= smoothstep(.08, .85, abs(dot(n, normalize(cameraPosition - wpos))))*smoothstep(3., 18., distance(cameraPosition, wpos));' }); // steam has no edge, and it makes way for whoever flies through it
  k.mat('leak', { color: '#bfeeff', shade: 'holo', alpha: 0.55, double: true, ink: 0, glsl: 'float f = noise(vec2(uv.x*1.6, uv.y*.16 + time*2.6))*.6 + noise(vec2(uv.x*4., uv.y*.3 + time*4.4))*.4; alpha *= smoothstep(.36, .7, f)*smoothstep(0., .8, uv.x);' });
  k.mat('fairy', { color: '#ffffff', shade: 'glow', emissive: 0.85, glsl: 'emissive *= .7 + .5*step(.5, fract(time*.7 + hash11(floor(wpos.x*.6 + wpos.z*.9))));' });
  k.mat('lampglass', { color: '#ffd98a', shade: 'glow', emissive: 1.1 }); k.mat('nightlight', { color: '#ffb84a', shade: 'glow', emissive: 0.7 }); k.mat('gloom', { color: '#2a1c2c' });
}
