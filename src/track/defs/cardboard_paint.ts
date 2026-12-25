// Cardboard Kingdom, everything that is drawn and not built: felt pen, crayon, chalk and poster paint, as bodies for `matHook` (see gfx/materials.ts).
// A drawing costs no triangles, so whatever is flat belongs here: the painted sky, doodles on the road, cave paintings in the kitchen rolls, the wallpaper.
// `P` is always a place in track units, `aa` the size of a pixel there.

/** sRGB hex to the linear numbers a shader wants. */
export const lin = (hex: string): string => `vec3(${[1, 3, 5].map((i) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4).toFixed(4); }).join(',')})`;
const f = (n: number): string => (Number.isInteger(n) ? `${n}.` : `${n}`);

/** Distance to a line from a to b. Macros, because a hook is one function body and cannot hold another. */
const PENS = `
#define SEG(p,a,b) length((p)-(a)-((b)-(a))*clamp(dot((p)-(a),(b)-(a))/dot((b)-(a),(b)-(a)),0.,1.))
#define SHAKE(p,k,s) ((vec2(noise((p)*(k)), noise((p)*(k) + 31.7)) - .5)*(s))
`;

/** Twelve things everybody can draw, about 1.7 in radius: needs `q`, fills `d` with the distance to the nearest line. `n` picks one. */
const DRAW = `
float l = length(q), d = 9.; vec2 s = vec2(abs(q.x), q.y), g = vec2(q.x, abs(q.y));
if(n < 1.){ if(l < 1.75) d = (.5 - abs(fract(l/.5 - atan(q.y, q.x)/6.2832) - .5))*.5; }
else if(n < 2.){ d = min(abs(l - 1.5), length(vec2(s.x - .5, (q.y - .4)*.6)) - .06); if(q.y < -.15) d = min(d, abs(l - .9)); }
else if(n < 3.){ float a = mod(atan(q.x, q.y) + .6283, 1.2566) - .6283; vec2 z = l*vec2(abs(sin(a)), cos(a)); d = SEG(z, vec2(0.,1.75), vec2(.423,.582)); }
else if(n < 4.) d = abs(length(vec2(q.x, q.y + .35 - .75*sqrt(s.x + .02))) - 1.15)*.9;
else if(n < 5.){ if(q.x > -1.2) d = abs(length(vec2(q.x - .25, g.y + 1.)) - 1.8); d = min(d, min(SEG(g, vec2(-1.2,.05), vec2(-2.,.75)), SEG(g, vec2(-2.,.75), vec2(-1.75,0.)))); d = min(d, length(q - vec2(1.,.22)) - .07); }
else if(n < 6.){ d = abs(l - 1.2); d = min(d, min(SEG(s, vec2(.35,1.15), vec2(.95,1.8)), SEG(s, vec2(.95,1.8), vec2(1.12,.5)))); d = min(d, length(s - vec2(.42,.25)) - .1); d = min(d, min(SEG(s, vec2(.5,-.25), vec2(1.75,-.1)), SEG(s, vec2(.5,-.42), vec2(1.7,-.62)))); d = min(d, SEG(s, vec2(0.,-.3), vec2(.25,-.5))); }
else if(n < 7.){ vec2 b = abs(q); if(max(b.x, b.y) < 1.6) d = min(abs(b.x - .52), abs(b.y - .52)); d = min(d, min(abs(length(q - vec2(-1.04,1.04)) - .33), abs(l - .33))); b = abs(vec2(q.x - 1.04, s.y > 0. ? q.y - 1.04 : q.y + 1.04)); if(max(b.x, b.y) < .34) d = min(d, abs(b.x - b.y)*.7); }
else if(n < 8.) d = min(abs(l - 1.1 - .32*cos(atan(q.y, q.x)*6.))*.8, abs(l - .4));
else if(n < 9.){ float a = mod(atan(q.y, q.x) + .314, .628) - .314; d = min(abs(l - .8), SEG(l*vec2(cos(a), sin(a)), vec2(1.1,0.), vec2(1.7,0.))); }
else if(n < 10.){ d = SEG(q, vec2(-1.6,0.), vec2(1.,0.)); float r = floor((q.x + 1.2)/.5); if(r >= 0. && r < 4.) d = min(d, SEG(vec2(q.x + 1.2 - (r + .5)*.5 + g.y*.25, q.y), vec2(0.,-.8 + .1*r), vec2(0.,.8 - .1*r))); d = min(d, min(SEG(g, vec2(-1.6,0.), vec2(-2.1,.6)), SEG(g, vec2(-2.1,.6), vec2(-2.,0.)))); d = min(d, min(SEG(g, vec2(1.,.7), vec2(1.9,0.)), SEG(g, vec2(1.,0.), vec2(1.,.7)))); d = min(d, length(q - vec2(1.3,.14)) - .07); }
else if(n < 11.) d = min(SEG(q, vec2(0.,-1.6), vec2(0.,1.5)), SEG(s, vec2(0.,1.6), vec2(.8,.7)));
else { d = min(SEG(s, vec2(0.,1.8), vec2(1.4,.7)), SEG(s, vec2(1.1,.8), vec2(1.1,-1.3))); d = min(d, SEG(q, vec2(-1.1,-1.3), vec2(1.1,-1.3))); d = min(d, min(SEG(q, vec2(-.25,-1.3), vec2(-.25,-.4)), SEG(q, vec2(-.25,-.4), vec2(.35,-.4)))); d = min(d, SEG(q, vec2(.35,-.4), vec2(.35,-1.3))); }
`;

/** Doodles strewn over a surface: at most one in each cell of a grid, `some` of the cells have one. */
const doodles = (o: { cell: [number, number]; some: number; ink: number; size: number; colors: string[]; seed?: number }): string => `{
vec2 cell = vec2(${f(o.cell[0])},${f(o.cell[1])}), id = floor(P/cell), q = (fract(P/cell) - .5)*cell; float h = hash21(id + ${f(o.seed ?? 3)}), r1 = hash21(id*1.7 + 4.), r2 = hash21(id*2.3 + 9.), sz = ${f(o.size)}*(.75 + .5*r2);
if(h < ${f(o.some)}){
q -= (vec2(r1, r2) - .5)*max(cell - 4.4*sz, 0.); float t = (hash21(id + 21.) - .5)*.9; q = vec2(q.x*cos(t) + q.y*sin(t), q.y*cos(t) - q.x*sin(t))/sz; q += SHAKE(q + id*3., 1.5, .26); float n = floor(r1*12.);
${DRAW}
float k = floor(r2*${f(o.colors.length)}); vec3 pen = ${o.colors.slice(0, -1).map((c, i) => `k < ${i + 1}. ? ${lin(c)} : `).join('')}${lin(o.colors[o.colors.length - 1])};
albedo = mix(albedo, pen, (1. - smoothstep(.07, .08 + aa/sz*1.2, d))*${f(o.ink)}*smoothstep(1.5, .3, aa)*(.7 + .5*noise(q*7.))); } }
`;

/** Card road: worn down the middle by a great many paws, and drawn on by somebody waiting for the paint to dry. */
export const ROAD = `${PENS}
vec2 P = uv*12.; float aa = clamp(length(fwidth(P)), .01, 4.), lane = 2.4*sin(P.y*.023) + 1.2*sin(P.y*.061 + 1.);
albedo *= 1. - .13*smoothstep(4.4, .8, abs(P.x - lane))*(.3 + .9*noise(P*vec2(.55, .05)));
for(int i = 0; i < 2; i++){ float I = float(i), L = 2.3, id = floor(P.y/L), y = (id + .5)*L, sd = mod(id, 2.)*2. - 1., c = i == 0 ? 2.2*sin(y*.031) - 1.4 : 3.6*sin(y*.017 + 2.) + 2.2; vec2 q = vec2(P.x - c - sd*.55, P.y - y)*1.18, t = vec2(abs(q.x), q.y);
float d = min(length(q*vec2(1.,1.2) + vec2(0.,.12)) - .36, min(length(t - vec2(.17,.5)) - .14, length(t - vec2(.46,.26)) - .13)); albedo = mix(albedo, i == 0 ? albedo*vec3(.60,.52,.47) : mix(albedo, ${lin('#d9789a')}, .7), (1. - smoothstep(0., .05 + aa, d))*.6*smoothstep(1.3, .25, aa)*step(.22, noise(vec2(y*.045, 7. + I*9.)))); }
${doodles({ cell: [8.4, 13], some: 0.36, ink: 0.72, size: 1.05, colors: ['#2d4a86', '#c23a30', '#2f8a4a', '#5a4032', '#7a4fb0'] })}
{ vec2 cell = vec2(9., 41.), id = floor(P/cell + .37), q = (fract(P/cell + .37) - .5)*cell; float l = length(q + SHAKE(q, .8, .2)); albedo = mix(albedo, albedo*vec3(.66,.52,.42), step(hash21(id + 5.), .4)*(1. - smoothstep(.1, .2 + aa, abs(l - 2.7)))*(.25 + .75*noise(q*.9 + id))*.8); }`;

/** Pavements belong to chalk. */
export const PAVE = `${PENS}
if(n.y > .5){ vec2 P = -uv*6.; float aa = clamp(length(fwidth(P)), .01, 4.); albedo *= .92 + .14*noise(P*1.3);
${doodles({ cell: [4.6, 6], some: 0.62, ink: 0.85, size: 0.82, colors: ['#fffdf6', '#ffe08a', '#ffc7d6', '#bfe4f0'], seed: 11 })} }`;

/** Marker-pen windows with crayoned panes, so one paint makes a whole city. Leaves the roof and a shop-high strip at the bottom alone. The brush did not reach everywhere, and it is a box after all. */
export const WINDOWS = `
float cov = noise(vec2(uv.x*.45, uv.y*2.9) + floor(wpos.xz*.06))*.62 + noise(uv*vec2(.21,.85) + 7.)*.38; albedo = mix(${lin('#c08d56')}, albedo, smoothstep(.17, .29, cov))*(.93 + .13*noise(vec2(uv.x*.6, uv.y*4.1)));
if(abs(n.y) < .5 && uv.y > 4.6){
  vec2 c = vec2(4.6, 5.4), g = (uv - vec2(0., 4.8))/c, id = floor(g), f = (fract(g) - .5)*c; vec2 r = vec2(hash21(id + 3.1), hash21(id*1.7 + floor(wpos.xz*.05)));
  f += (vec2(noise(uv*1.1), noise(uv*1.1 + 9.)) - .5)*.5; vec2 half_ = vec2(1.05 + r.x*.25, 1.45 + r.y*.2), q = abs(f) - half_; float d = max(q.x, q.y);
  float hatch = noise(vec2(uv.x*2.2 + uv.y*1.4, uv.y*.35 - uv.x*.2)*2.4); vec3 pane = r.x > .62 ? vec3(1.,.80,.22) : r.x > .2 ? vec3(.36,.62,.88) : vec3(.97,.94,.86);
  albedo = mix(albedo, pane, step(d, -.05)*smoothstep(.18, .45, hatch)*.92);
  float who = hash21(id*2.9 + floor(wpos.xz*.05)); // some windows have a tenant
  if(who > .84 && d < 0.){ vec2 h = vec2(f.x, f.y + half_.y*.55); float e = min(length(h) - .62, max(abs(abs(h.x) - .38) + (h.y - .5)*.5 - .22, .3 - h.y)); albedo = mix(albedo, vec3(.05,.035,.06), step(e, 0.)); albedo = mix(albedo, vec3(.98,.86,.20), step(length(vec2(abs(h.x) - .25, h.y - .08)) - .1, 0.)); }
  float line = max(1. - smoothstep(.09, .17, abs(d)), (1. - smoothstep(.05, .11, min(abs(f.x), abs(f.y + .1))))*step(d, 0.)*step(who, .84));
  line = max(line, (1. - smoothstep(.1, .18, abs(f.y + half_.y + .28)))*step(abs(f.x), half_.x + .35));
  albedo = mix(albedo, vec3(.055,.035,.05), line*.9);
}`;

/** Rolled board: seams run round in a spiral, which also makes speed visible. */
export const SPIRAL = `
float turns = uv.y/13. + uv.x/50.27; float fr = fract(turns); float seam = 1. - smoothstep(.012, .035, min(fr, 1. - fr));
albedo *= mix(1., .82, step(.5, fr)*.55) * (.94 + .1*noise(uv*vec2(.7, 6.))); albedo = mix(albedo, vec3(.22,.11,.05), seam*.75);`;

/** The inside of a kitchen roll is a cave, and a cave wants paintings. The cats in them run, in two poses. */
export const CAVE = `${PENS}${SPIRAL}
{ float aa = clamp(length(fwidth(uv)), .01, 4.), side = uv.x < 25.13 ? -1. : 1., L = 12.5, id = floor(uv.y/L + side*.25), h = hash21(vec2(id, side*3. + 8.)), pose = mod(floor(time*7.) + id, 2.)*2. - 1.;
vec2 q = vec2((fract(uv.y/L + side*.25) - .5)*L, 8.*acos(clamp(n.y, -1., 1.)) - 12.4 - (hash21(vec2(id, side)) - .5)*3.)/(2.1 + .5*h); q += SHAKE(q + id, 1.3, .3); float l = length(q), d = 9.; vec2 g = vec2(q.x, abs(q.y)); vec3 pen = h > .5 ? ${lin('#8e2f16')} : ${lin('#33221a')}; float fill = 9.;
if(h < .30){ // a cat in full flight, and what it is after
  d = SEG(q, vec2(-1.1,.2), vec2(.9,.3)); d = min(d, SEG(q, vec2(-1.1,.32), vec2(.8,.44))); vec2 e = q - vec2(1.35,.8); fill = length(e) - .42; d = min(d, min(SEG(vec2(abs(e.x), e.y), vec2(.36,.2), vec2(.34,.72)), SEG(vec2(abs(e.x), e.y), vec2(.34,.72), vec2(.08,.38))));
  float w = .42*pose; d = min(d, min(SEG(q, vec2(-1.,.2), vec2(-1.15 - w,-.85)), SEG(q, vec2(-.9,.2), vec2(-1.05 + w,-.85)))); d = min(d, min(SEG(q, vec2(.75,.3), vec2(.85 + w,-.8)), SEG(q, vec2(.85,.3), vec2(.95 - w,-.8)))); d = min(d, min(SEG(q, vec2(-1.1,.25), vec2(-1.7,.75)), SEG(q, vec2(-1.7,.75), vec2(-1.65 + .12*pose,1.5))));
  vec2 m = (q - vec2(2.6,-.55 + .08*pose))*vec2(1.,1.5); fill = min(fill, length(m) - .27); d = min(d, SEG(q, vec2(2.35,-.6), vec2(1.85,-.5 - .1*pose))); }
else if(h < .46){ d = q.x > -1.2 ? abs(length(vec2(q.x - .25, g.y + 1.)) - 1.8) : 9.; d = min(d, min(SEG(g, vec2(-1.2,.05), vec2(-2.,.75)), SEG(g, vec2(-2.,.75), vec2(-1.75,0.)))); fill = length(q - vec2(1.,.22)) - .1; d = min(d, abs(q.x - .45) + step(.55, g.y)); }
else if(h < .66){ vec2 t = vec2(abs(q.x), q.y); fill = min(length(q*vec2(1.,1.15) + vec2(0.,.35)) - .85, min(length(t - vec2(.42,1.05)) - .32, length(t - vec2(1.1,.5)) - .3)); pen = ${lin('#fff0d8')}; }
else if(h < .82){ // the one with the tin opener. A god, probably
  d = min(abs(length(q - vec2(0.,1.3)) - .42), SEG(q, vec2(0.,.88), vec2(0.,-.3))); d = min(d, min(SEG(q, vec2(0.,-.3), vec2(-.55,-1.4)), SEG(q, vec2(0.,-.3), vec2(.55,-1.4)))); d = min(d, min(SEG(q, vec2(0.,.55), vec2(-.95,.95 + .15*pose)), SEG(q, vec2(0.,.55), vec2(.95,.95)))); d = min(d, min(abs(length(q - vec2(1.25,1.2)) - .26), SEG(q, vec2(.95,.7), vec2(1.1,1.7)))); float a = mod(atan(q.x, q.y - 1.3) + .39, .785) - .39, r = length(q - vec2(0.,1.3)); d = min(d, SEG(r*vec2(cos(a), sin(a)), vec2(.7,0.), vec2(1.,0.))); }
float ink = max(1. - smoothstep(.09, .1 + aa*.5, d), 1. - smoothstep(0., .03 + aa*.5, fill)); albedo = mix(albedo, pen, ink*.85*(.78 + .3*noise(uv*vec2(2.6,.8)))*smoothstep(1.8, .5, aa));
// and paws have polished the floor
float low = 8.*acos(clamp(n.y, -1., 1.))*side; albedo *= 1. + .12*smoothstep(3.4, .4, abs(low + 1.2*sin(uv.y*.06)))*(.4 + .8*noise(vec2(uv.x*.8, uv.y*.05))); }`;

/** Card seen from its edge, where somebody has torn the paper off: sheets, the waves between them, and the marks of those who could not walk past. uv.x goes up the wall. */
export const SKRATCH = `
{ float aa = clamp(length(fwidth(uv)), .01, 3.), h = uv.x, x = uv.y, row = h/.66, id = floor(row), f = fract(row), see = smoothstep(.40, .10, aa);
float line = max(1. - smoothstep(.07, .13 + aa, min(f, 1. - f)*.66), 1. - smoothstep(.05, .11 + aa, abs(f - .5 - .34*sin(x*4.6 + id*2.1))*.55)); albedo *= .82 + .26*noise(vec2(x*.22, id*3.1)); albedo = mix(albedo*mix(.93, .62, see), albedo*1.18, line*see + (1. - see)*.5);
for(int i = 0; i < 2; i++){ float I = float(i); vec2 c = vec2(4.3 + I*1.9, 3.9), P = vec2(x + I*2.3, h - .5 - I*1.1), k = floor(P/c), q = (fract(P/c) - .5)*c - (hash22(k + I*9.) - .5)*vec2(1.4, .9); float g = hash21(k + 4. + I); q.x += q.y*(g - .5)*1.5; float d = abs(fract(q.x/.44 + .5) - .5)*.44 + .045*abs(q.y); albedo = mix(albedo, ${lin('#7a451c')}, (1. - smoothstep(.07, .12 + aa*.6, d))*step(abs(q.x), .88)*step(abs(q.y), 1.35)*step(.3, g)*.8); }
float torn = max(h - 7.5 - .7*noise(vec2(x*1.1, 3.)) - .25*noise(vec2(x*4., 8.)), .75 + .6*noise(vec2(x*.9, 6.)) + .25*noise(vec2(x*4., 1.)) - h); albedo = mix(albedo, ${lin('#c99a60')}, step(0., torn)); albedo = mix(albedo, ${lin('#fff0d2')}, 1. - smoothstep(.10, .16 + aa, abs(torn + .06))); }`;

/** The second roll: the bottom of the sea. Sand where one runs; the water begins at the foot of the walls and gets lighter towards the ceiling, where a boat goes over. Everybody in it swims along. */
export const SEA = `${PENS}${SPIRAL}
{ float aa = clamp(length(fwidth(uv)), .01, 4.), side = uv.x < 25.13 ? -1. : 1., arc = 8.*acos(clamp(n.y, -1., 1.)), beat = floor(time*7.), y = uv.y;
float up = arc - 5.9 - .9*sin(y*.29 + side) - .45*sin(y*.83 + side*2. + floor(time*2.)*.9), ha = noise(vec2(y*.42 + arc*.2, arc*2.1 + side*7.))*.6 + noise(vec2(y*1.6, arc*5.))*.4;
// starfish, shells and wet paws on the sand
{ vec2 c = vec2(4.6, 7.), P = vec2(arc*side, y), id = floor(P/c), q = (fract(P/c) - .5)*c - (hash22(id) - .5)*2.2; float h = hash21(id + 3.), r = length(q), a = mod(atan(q.x, q.y) + h*6. + .628, 1.2566) - .6283, star = dot(vec2(abs(r*sin(a)), r*cos(a)) - vec2(0., .92), vec2(.94, .34)); vec3 pen = h > .5 ? ${lin('#ef7d54')} : ${lin('#fff3df')}; if(h < .34){ star = abs(abs(r - .42) - .13) - .05; pen = ${lin('#a9743f')}; } if(h > .2) albedo = mix(albedo, pen, (1. - smoothstep(0., .04 + aa*.5, star))*.9*smoothstep(1.4, .3, aa)); }
if(up > -.6){ vec3 sea = mix(${lin('#1f8f9c')}, ${lin('#2f86d6')}, smoothstep(.5, 6., up + 2.*ha)); sea = mix(sea, ${lin('#9be3ea')}, smoothstep(10.5, 17., up + 3.*ha)); sea *= .80 + .42*ha;
// weed on the sand, one brush stroke per leaf
{ float g = y/1.5, id = floor(g), h = hash21(vec2(id, side*5.)), tall = (h > .42 ? 1.6 + 5.*hash21(vec2(id*1.7, side)) : 0.)*step(.38, noise(vec2(y*.13, side*9.))), x = (fract(g) - .5)*1.5 + .32*sin(up*1.5 + id*2. + beat*.55); sea = mix(sea, (h > .7 ? ${lin('#8fce57')} : ${lin('#2f9a55')})*(.8 + .4*ha), (1. - smoothstep(.0, .06 + aa*.5, abs(x) - .34*(1. - up/max(tall, .01))))*step(up, tall)); }
// everybody who lives here, in poster paint with a brown outline
float L = 11.5, cell = floor(y/L + side*.25), h = hash21(vec2(cell, side*3. + 21.)), pose = mod(beat + cell, 2.)*2. - 1.; vec2 q = vec2((fract(y/L + side*.25) - .5)*L - .5*sin(beat*.4 + cell), arc - 13.2 - (hash21(vec2(cell, side + 4.)) - .5)*2.6)/(1.75 + .5*h); q += SHAKE(q + cell, 1.3, .18); q.y += .06*pose;
float d = 9., mark = 9.; vec3 tint = ${lin('#ff9b3d')}, spot = ${lin('#fff3df')}; vec2 eye = vec2(.62, .22), t = vec2(abs(q.x), q.y); float er = .2;
if(h < .42){ d = min(length(q*vec2(.62, 1.)) - .74, max(abs(q.y + .1*pose) - .12 - (-q.x - 1.)*.8, max(-2. - q.x, q.x + .8))); mark = abs(abs(q.x + .12) - .3) - .11; if(h < .15) tint = ${lin('#ff7a8a')}; else if(h < .28){ tint = ${lin('#ffd84a')}; spot = ${lin('#e8483c')}; } }
else if(h < .58){ d = min(length(q - vec2(0., .55)) - .92, max(max(abs(fract(q.x*2.1 + .22*sin(q.y*5. + pose*1.6)) - .5)/2.1 - .15, abs(q.x) - .95), max(q.y - .3, -1.35 - q.y))); tint = ${lin('#c77ae0')}; eye = vec2(.34, .62); q.x = t.x; }
else if(h < .74){ d = max(length(q - vec2(0., .1)) - .95, .1 - q.y); d = min(d, max(abs(fract(q.x*2. + .5 + .3*sin(q.y*4. + pose)) - .5)/2. - .05, max(abs(q.x) - .8, max(q.y - .2, -1.5 - q.y)))); tint = ${lin('#ffb3d1')}; eye = vec2(.3, .5); er = .15; q.x = t.x; }
else if(h < .88){ q *= .8; d = min(length((q - vec2(.2, 0.))*vec2(.55, 1.)) - .85, min(length((q - vec2(-1.75, .55 + .12*pose))*vec2(1., 2.2)) - .42, length((q - vec2(-1.3, .2))*vec2(1., 1.3)) - .36)); tint = ${lin('#e8f3fa')}; spot = ${lin('#8fb4d9')}; mark = q.y + .22 + .1*sin(q.x*14.); mark = -mark; eye = vec2(1.05, .16); er = .15; }
else { d = min(length(q) - .82, min(max(abs(t.x - .56)*1.1 + (q.y - .75)*.7 - .3, .4 - q.y), SEG(q, vec2(-.98, -.3), vec2(-.98, 1.5)) - .13)); tint = ${lin('#f2a65a')}; spot = ${lin('#bfeaf5')}; mark = length((t - vec2(.33, .16))*vec2(1., 1.1)) - .36; eye = vec2(.33, .16); er = .13; q.x = t.x; }
float see = smoothstep(2., .5, aa); sea = mix(sea, mix(tint, spot, 1. - smoothstep(-.02, .03 + aa*.4, mark))*(.86 + .24*ha), (1. - smoothstep(0., .03 + aa*.4, d))*see); sea = mix(sea, ${lin('#3a2a3c')}, (1. - smoothstep(.05, .08 + aa*.5, abs(d)))*.85*see); float e = length(q - eye); sea = mix(sea, vec3(.95), (1. - smoothstep(er, er + .03 + aa*.3, e))*step(d, 0.)*see); sea = mix(sea, vec3(.03, .02, .04), 1. - smoothstep(er*.5, er*.5 + .03 + aa*.3, e));
// bubbles go up, a step at a time
{ vec2 c = vec2(3.1, 5.2), P = vec2(y, up - floor(time*7.)*.22), id = floor(P/c), b = (fract(P/c) - .5)*c - (hash22(id + side*3.) - .5)*vec2(1.8, 3.); float r = .16 + .22*hash21(id + 6.); sea = mix(sea, ${lin('#e9fbff')}, step(.62, hash21(id + 9.))*(1. - smoothstep(.05, .09 + aa*.5, abs(length(b) - r)))*.8*step(1., up)); }
// the top of the water, from below
{ float w = arc - 21.6 - .8*abs(sin(y*.55 + floor(time*3.)*.35)); sea = mix(sea, ${lin('#fffbe6')}, (1. - smoothstep(.10, .22 + aa*.5, abs(w)))*.85); sea = mix(sea, ${lin('#d8f6f2')}, smoothstep(0., .3, w)*.55); }
float foam = up - .5*ha; albedo = mix(albedo, sea, smoothstep(-.1, .1 + aa*.3, foam)); albedo = mix(albedo, ${lin('#fffdf6')}, (1. - smoothstep(.14, .3 + aa*.4, abs(foam - .1)))*.95); }
else albedo *= 1. - .16*smoothstep(-2.4, -.6, up); // wet sand
}`;

/** The painted sky: big sheets of paper taped side by side, each from a pot that was mixed again, and on them everything a sky needs. Reads only the place, so all four walls are one picture. */
export const SKY = `${PENS}
bool ns = abs(n.z) > abs(n.x); float x = ns ? wpos.x : wpos.z, y = wpos.y, aa = clamp(fwidth(x) + fwidth(y), .02, 2.); vec2 p = vec2(x, y), w = p + SHAKE(p, .2, 1.5) + SHAKE(p, .9, .3);
float wall = ns ? (wpos.z > 0. ? 1. : 2.) : (wpos.x > 0. ? 3. : 4.), sh = x/45., tone = hash21(vec2(floor(sh), wall));
float st = noise(vec2(x*.035 + tone*9., y*.55 + (tone - .5)*x*.04))*.6 + noise(vec2(x*.12, y*1.7))*.4; albedo = mix(${lin('#d4eef6')}, ${lin('#5aa7e4')}, clamp(y/62. + (st - .5)*.5 + (tone - .5)*.2, 0., 1.))*(.88 + .24*st);
// a rainbow over the end of Main Street, another over the castle
if(ns){ vec2 c = wall < 2. ? vec2(-3., -1.) : vec2(-199., 1.); float R = wall < 2. ? 36. : 45., b = (length(w - c) - R)/2.3; if(b > 0. && b < 6.){ vec3 rb = b < 1. ? ${lin('#9a6fd0')} : b < 2. ? ${lin('#4a90dc')} : b < 3. ? ${lin('#63bd6c')} : b < 4. ? ${lin('#ffd84a')} : b < 5. ? ${lin('#ff9a3c')} : ${lin('#ee5247')}; float ha = noise(vec2(atan(w.y - c.y, w.x - c.x)*17., b*7.)); albedo = mix(albedo, rb*(.86 + .22*ha), smoothstep(.10, .26, ha)*.94*smoothstep(.0, .12, fract(b))); } }
// clouds: cut out by eye, crayoned white, outlined in blue
for(int i = 0; i < 2; i++){ float I = float(i); vec2 c = vec2(57., 25.), g = vec2(w.x + I*28. + wall*13., w.y - 18. - I*12.)/c, id = floor(g); float h = hash21(id*1.3 + I*17. + wall*5.); if(id.y < 0. || id.y > 1. || h < .34) continue;
vec2 q = ((fract(g) - .5)*c + vec2((h - .67)*22., (hash21(id + 8. + wall) - .5)*6.))/(.78 + .5*hash21(id + 5. + wall)); float d = length(q - vec2(0.,.6)) - 6.; d = min(d, length(q - vec2(-7.6,-1.4)) - 4.4); d = min(d, length(q - vec2(7.4,-.8)) - 4.9); d = min(d, length(q - vec2(-13.,-3.)) - 2.9); d = min(d, length(q - vec2(13.4,-2.7)) - 3.2); d = max(d, -q.y - 4.6 - .5*sin(q.x*.8));
float ha = noise(vec2(q.x*.8 + q.y*1.5, q.y*.25 - q.x*.1)*1.4), in_ = step(d, 0.); albedo = mix(albedo, ${lin('#fffdf6')}*(.92 + .1*noise(q*.6)), in_*smoothstep(.10, .24, ha)); albedo = mix(albedo, ${lin('#b9d6f0')}, in_*smoothstep(-1.2, -4.4, q.y + 1.2*noise(q*.7))*.8); albedo = mix(albedo, ${lin('#3f6fb5')}, (1. - smoothstep(.17, .2 + aa, abs(d)))*.85); }
// birds, as birds are drawn, and they do flap
{ vec2 c = vec2(23., 15.), id = floor(p/c), q = (fract(p/c) - .5)*c - (vec2(hash21(id + 2.), hash21(id + 6.)) - .5)*vec2(15.,8.); float h = hash21(id*1.9 + wall*7.); if(h > .83 && y > 20.){ float k = mod(floor(time*3. + h*40.), 2.); q.x = abs(q.x); float d = abs(length(q - vec2(1.15, -1.25 + .5*k)) - 1.6 + .2*k) + step(q.y, -.55 + .3*k)*9. + step(2.5, q.x)*9.; albedo = mix(albedo, ${lin('#2d3a5c')}, 1. - smoothstep(.12, .16 + aa, d)); } }
// where the rocket goes it is night, up to where the paint ran out
if(wall == 2.){ float s = length((w - vec2(-112., 50.5))*vec2(1., 1.18)) + 7.*(noise(p*.16) - .5) + 3.*(noise(vec2(x*.12, y*1.3)) - .5), m = 1. - smoothstep(29., 29.5, s); vec3 night = ${lin('#26336b')}*(.65 + .8*st); vec2 c = vec2(6.5), id = floor(p/c), q = (fract(p/c) - .5)*c - (hash22(id) - .5)*3.6; float h = hash21(id + 4.), l = length(q), a = mod(atan(q.x, q.y) + .6283, 1.2566) - .6283; vec2 z = l*vec2(abs(sin(a)), cos(a));
float d = h > .8 ? SEG(z, vec2(0.,1.15), vec2(.28,.38)) - .08 : l - .1 - .2*h; night = mix(night, ${lin('#ffe680')}, step(.25, h)*(1. - smoothstep(0., .06 + aa, d))); albedo = mix(albedo, night, m); }
// hills with trees on them, all round the bottom, so that the kingdom does not end
{ float ha = noise(vec2(x*1.1 + y*.9, y*.22 - x*.16)*1.6), h1 = 9. + 7.*noise(vec2(x*.021, 3. + wall)) + 1.4*noise(vec2(x*.12, 8.)), h2 = 2.6 + 6.*noise(vec2(x*.036, 17. + wall));
float cx = (floor(x/15.) + .5)*15., gy = 9. + 7.*noise(vec2(cx*.021, 3. + wall)) + 1.4*noise(vec2(cx*.12, 8.)), th = hash21(vec2(cx, wall)); vec2 q = vec2(w.x - cx, w.y - gy); if(th > .35){ float t = max(abs(q.x) - .4, abs(q.y - 1.6) - 2.2), d = th > .68 ? length(q - vec2(0.,5.4)) - 2.7 : max(abs(q.x)*1.7 + q.y - 9., 2.6 - q.y); albedo = mix(albedo, ${lin('#8a5a34')}, step(t, 0.)); albedo = mix(albedo, (th > .68 ? ${lin('#74b84e')} : ${lin('#3f9a5c')})*(.8 + .4*ha), step(d, 0.)); albedo = mix(albedo, ${lin('#2c4a30')}, (1. - smoothstep(.12, .16 + aa, abs(d)))*.8); }
float d1 = w.y - h1, d2 = w.y - h2; albedo = mix(albedo, ${lin('#a5d469')}*(.78 + .42*ha), step(d1, 0.)); albedo = mix(albedo, ${lin('#3c6b38')}, (1. - smoothstep(.14, .18 + aa, abs(d1)))*.8); albedo = mix(albedo, ${lin('#62b159')}*(.78 + .42*ha), step(d2, 0.)); albedo = mix(albedo, ${lin('#2c5a34')}, (1. - smoothstep(.14, .18 + aa, abs(d2)))*.8); }
// where two sheets meet: a shadow, and parcel tape at three heights
{ float e = (.5 - abs(fract(sh) - .5))*45., sg = fract(sh) > .5 ? -1. : 1., ty = (fract(y/21.) - .5)*21. + e*sg*(tone - .5)*.1; albedo *= 1. - .3*(1. - smoothstep(.02, .22 + aa, e)); albedo = mix(albedo, ${lin('#f3dfae')}, step(e, 3.6 + .3*noise(vec2(y*4., 1.)))*step(abs(ty), 1.05)*.82); }`;

/** Wallpaper for a room in the shade: wide stripes, with cats and stars in turn. Seen from very far away, so everything on it is big. */
export const WALLPAPER = `
bool ns = abs(n.z) > abs(n.x); vec2 P = vec2(ns ? wpos.x : wpos.z, wpos.y); float aa = clamp(length(fwidth(P)), .05, 6.); float s = abs(fract(P.x/64.) - .5)*2.; albedo = mix(albedo, albedo*vec3(1.13,1.12,1.10), smoothstep(.48, .48 + aa*.04, s));
albedo = mix(albedo, ${lin('#fff1d6')}, (1. - smoothstep(.5, .9 + aa, abs(s - .48)*32.))*.35);
vec2 c = vec2(32., 38.), g = P/c; g.y += .5*mod(floor(g.x), 2.); vec2 id = floor(g), q = (fract(g) - .5)*c, a = vec2(abs(q.x), q.y); float d;
if(mod(id.x + id.y*2., 4.) < 2.){ d = min(length(q*vec2(.9, 1.05)) - 6., max(abs(a.x - 4.2)*1.1 + (q.y - 3.)*.55 - 2.9, 2. - q.y)); d = max(d, 1. - length(a - vec2(2.5, .6))); }
else { float t = mod(atan(q.x, q.y) + .6283, 1.2566) - .6283; vec2 z = length(q)*vec2(abs(sin(t)), cos(t)); d = dot(z - vec2(0., 5.2), normalize(vec2(2.9, 1.))); }
albedo = mix(albedo, ${lin('#fff1d6')}, (1. - smoothstep(-aa*.5, aa*.7, d))*.42);`;

/** Fake torchlight, added to what is behind it: bright at the lamp, gone at the far end. Quantised, because somebody shakes the torch by hand. */
export const BEAM = `float k = clamp(1. - uv.y/9., 0., 1.); albedo *= k*k*(.86 + .14*noise(vec2(floor(time*12.), uv.x*.3)));`;

/** The walls of the dragon: dark as a cellar, so that the torches have something to do, with ribs and veins in wax crayon. */
export const BELLY = `
float ha = noise(vec2(uv.x*1.3 + uv.y*.8, uv.y*.2 - uv.x*.25)*1.8), v = abs(fract((uv.x + 1.4*sin(uv.y*.35) + 2.*noise(uv*.16))/4.6) - .5)*4.6; albedo *= .78 + .44*ha; albedo = mix(albedo, ${lin('#a8374a')}, (1. - smoothstep(.10, .24 + clamp(length(fwidth(uv)), 0., 1.), v))*.55*step(.3, noise(uv*.22 + 5.)));`;

/** The floor through it: pink in the middle, where the light falls, and dark along the walls; small bumps, as on any tongue. */
export const GULLET = `
float aa = clamp(length(fwidth(uv)), .01, 3.), e = abs(uv.x); vec2 g = uv*.85, i = floor(g), f = fract(g) - .5 - (hash22(i) - .5)*.5; float b = length(f) - .14 - .13*hash21(i + 3.); albedo *= .86 + .26*noise(vec2(uv.x*1.2 + uv.y*.7, uv.y*.2)*1.7);
albedo = mix(albedo, albedo*1.22, (1. - smoothstep(0., .1 + aa, b))*.6*smoothstep(1., .2, aa)); albedo *= mix(1., .42, smoothstep(5.2, 8.6, e + 1.1*noise(vec2(uv.y*.3, 2.))));`;

/** The bookmark: crowns and diamonds in gold thread. Somebody had a great deal of time. */
export const RIBBON = `
vec2 P = uv*5., q = vec2(P.x, mod(P.y, 11.) - 5.5), t = abs(q); float aa = clamp(length(fwidth(P)), .01, 3.), a = abs(fract(q.x/2.1 + .5) - .5)*2.1;
float d = max(max(t.x - 2.15 - (q.y - 1.9)*.16, (q.y - 1.9 + a*1.9)*.5), -(q.y + 1.1)); d = min(d, max(t.x - 1.75, abs(q.y + 1.75) - .36)); d = min(d, max(length(vec2(a, q.y - 2.35)) - .36, t.x - 2.6));
float b = min(t.x, abs(t.x - 5.2)); d = min(d, (b*1.25 + 5.5 - t.y - .95)*.62); d = min(d, length(vec2(t.x - 5.2, q.y)) - .32);
albedo = mix(albedo, ${lin('#ffd060')}*(1. - .26*smoothstep(.5, .1, aa)*step(.5, fract((P.x + P.y)*1.5))), 1. - smoothstep(-.02, .02 + aa, d));`;

/** A school ruler: grain, varnish, and years of ink. */
export const RULER_WOOD = `
albedo *= .90 + .16*noise(vec2(uv.x*5.5, uv.y*.22)); albedo = mix(albedo, albedo*vec3(.80,.62,.42), smoothstep(.62, .80, noise(vec2(uv.x*2.1 + 3., uv.y*.13)))*.5); albedo = mix(albedo, ${lin('#3d5f9e')}, smoothstep(.80, .86, noise(wpos.xz*.55 + 4.))*.55*step(.5, n.y));`;
