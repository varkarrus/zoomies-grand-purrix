// The films one can put into the camera (game/photo.ts). A film changes the look of the track (StyleSpec) and then prints the finished picture its own way:
// `glsl` is the body of `vec3 film(vec2 uv, vec2 p)`, where p counts 1080p pixels from the lower left corner, so that dots, threads and pen strokes keep their
// size in a picture of any resolution. lab.ts tells what else there is to work with: pic(), tone(), inked(), paint(), dist(), idAt() ...
//
// Films that draw lines of their own ask the inker for glowing lines in a very dark picture: whatever is brighter than half is then a line, and what is
// below that is the paint, one tenth as bright (see drawn()).
import type { DeepPartial, StyleSpec } from '../core/types.ts';
import { makeStyle } from './style.ts';

export interface Film { id: string; name: string; note: string; style: (s: StyleSpec) => StyleSpec; glsl?: string; /** Snow, flicker and rain: redrawn this many times a second. */ alive?: number }

type Tweak = { [K in keyof StyleSpec]?: Partial<StyleSpec[K]> };
/** The same track with some of its numbers changed. The hooks of the track (sky and grading) stay, or their shaders would have to be built anew. */
function tweak(s: StyleSpec, t: Tweak): StyleSpec {
  const o = { ...s } as Record<string, unknown>; for (const [k, v] of Object.entries(t)) o[k] = { ...(s as unknown as Record<string, object>)[k], ...(v as object) };
  if (s.cel) o.cel = { ...s.cel, line: 1, brush: 1, swell: 0, edge: 0, glow: 0, film: 0 }; // it prints itself, and a film wants to do that
  return o as unknown as StyleSpec;
}
const PLAIN: Partial<StyleSpec['grade']> = { contrast: 1, saturation: 1, temperature: 0, tint: '#ffffff', vignette: 0, paper: 0, grain: 0, chroma: 0, posterize: 0 };
/** Lines so bright and paint so dark that a film can tell them apart. */
const drawn = (s: StyleSpec, width: number, t: Tweak = {}): StyleSpec => tweak(s, {
  ink: { color: '#ffffff', glow: 11, strength: 1, width: s.ink.width * width, boil: 0, ...t.ink },
  shade: { hatch: 'none', hatchStrength: 0, brush: 0, ...t.shade }, bloom: { strength: 0 }, grade: { ...PLAIN, exposure: s.grade.exposure * 0.1, ...t.grade }, ...(t.sun ? { sun: t.sun } : {}), ...(t.ambient ? { ambient: t.ambient } : {}),
});

export const FILMS: readonly Film[] = [
  { id: 'was', name: 'As it was', note: 'Nobody will believe you either way.', style: (s) => s },

  {
    id: 'summer', name: 'Summer 1962', note: 'It was always four in the afternoon.',
    style: (s) => tweak(s, {
      sun: { color: '#ffe6b8', intensity: s.sun.intensity * 1.05, shadow: s.sun.shadow }, shade: { hatch: 'none', hatchStrength: 0, brush: 0.35 }, ink: { strength: s.ink.strength * 0.78, width: s.ink.width * 0.85, color: '#3d222b' },
      bloom: { strength: s.bloom.strength + 0.12, threshold: Math.min(s.bloom.threshold, 0.95), radius: 0.8 }, grade: { ...PLAIN, exposure: s.grade.exposure * 0.94, contrast: 1.05, saturation: 1.12, temperature: 0.25 },
    }),
    glsl: /* glsl */ `
      vec3 c = pic(uv), soft = vec3(0.); for(int i = 0; i < 8; i++){ float a = float(i)*.7854; soft += pic(uv + vec2(cos(a), sin(a))*6.*uPx/uRes); } soft /= 8.;
      c = fair(c, .34); soft = fair(soft, .34); c = mix(c, 1. - (1. - c)*(1. - soft), .14); // a cheap lens in good light
      float l = luma(c), deep = 1. - smoothstep(.04, .50, l); c = mix(vec3(l), c, 1.10 - .22*smoothstep(.6, 1., l));
      c = pow(clamp(c, 0., 1.), vec3(1.02, 1.08, 1.20)); c = mix(vec3(.116, .130, .168), vec3(1.0, .955, .830), c); // blacks went blue and whites went cream
      c = mix(c, c*vec3(.84, 1.02, 1.14) + vec3(0., .014, .034), deep*.65);
      // somebody opened the back of the camera for a moment: light crept in at a corner and along the other edge, red first, then yellow
      vec2 q = (uv - vec2(1.04, 1.02))*vec2(uRes.x/uRes.y, 1.); float side = exp(-pow((uv.x + .01 - .02*noise(vec2(uv.y*2.6, 3.)))*19., 2.))*(.4 + .6*noise(vec2(uv.y*1.7, 9.)));
      float leak = clamp(smoothstep(.98, .05, length(q) + .26*noise(uv*2.2 + 4.))*.86 + side*.85, 0., .9); c = mix(c, mix(vec3(1., .36, .17), vec3(1., .80, .42), leak*leak) + .16*c, leak);
      c *= 1. - .30*smoothstep(.48, 1.06, length((uv - .5)*vec2(1.30, 1.18)));
      return c + (noise(p*.75 + 3.) + noise(p*1.4) - 1.)*.036;`,
  },

  {
    id: 'ink', name: 'Ink on paper', note: 'One pen. No second attempts.',
    style: (s) => drawn(s, 1.05, { shade: { steps: 3, softness: 0.09, rim: 0 }, ink: { wobble: 1.5 } }),
    glsl: /* glsl */ `
      float t = 0.; for(int i = 0; i < 6; i++){ float a = float(i)*1.0472; t += luma(paint(uv + vec2(cos(a), sin(a))*2.6*uPx/uRes)); }
      float here = shine(luma(paint(uv))); t = 1. - fair(shine(t/6.), 1.); t = mix(t, 1. - fair(here, 1.), .4);
      float k = pen(p, .82, 6.6, (t - .22)*3.4);
      k = max(k, pen(p + 31., 1.27, 7., (t - .46)*4.2));
      k = max(k, pen(p + 77., -.66, 7.2, (t - .66)*5.));
      k = max(k, smoothstep(.80, .90, t + (noise(p*.09) - .5)*.08)*.96);
      if(eyeAt(uv) > .5) k = max(1. - smoothstep(.36, .47, here), pen(p, .82, 5., (.82 - here)*1.1)); // a good likeness is all in the eyes
      k = max(k*(.86 + .14*noise(p*.5)), inked(uv));
      vec3 sheet = vec3(.966, .945, .895)*(1. - .035*fbm(p*.02) - .03*noise(p*.7));
      return mix(sheet, vec3(.105, .085, .155), k*.95);`,
  },

  {
    id: 'wood', name: 'Woodblock', note: 'Eleven blocks, one mouse-hair brush.',
    style: (s) => drawn(s, 1.7, { shade: { steps: 2, softness: 0.012, rim: 0, ao: s.shade.ao * 0.4, wobble: 0.05 }, ink: { wobble: 0.7 } }),
    glsl: /* glsl */ `
      vec2 q = uv + vec2(1.6, -1.1)*uPx/uRes; // the colour blocks never sit quite where the lines are
      float eye = eyeAt(uv); vec3 c = lab(eye > .5 ? paint(uv) : flatten(q)), best = vec3(1.); float least = 9.; c.x = mix(c.x, lab(vec3(toLin(vec3(fair(c.x, 1.))))).x, .45*(1. - eye)); // the eyes are cut by the master himself
      const vec3 INKS[13] = vec3[13](vec3(.955,.905,.800), vec3(.850,.780,.640), vec3(.655,.780,.790), vec3(.360,.545,.640), vec3(.125,.240,.410), vec3(.835,.315,.190), vec3(.890,.690,.300), vec3(.490,.610,.400),
        vec3(.255,.390,.310), vec3(.560,.420,.360), vec3(.915,.655,.575), vec3(.155,.135,.170), vec3(.640,.600,.610));
      for(int i = 0; i < 13; i++){ vec3 d = c - lab(toLin(INKS[i])); float e = dot(d*vec3(1., 1.75, 1.75), d*vec3(1., 1.75, 1.75)); if(e < least){ least = e; best = INKS[i]; } }
      float sky = skyAt(q), grain = fbm(vec2(p.x*.010 + noise(p*.006)*2.5, p.y*.16));
      if(sky > .5){ // bokashi: the ink is wiped off the block by hand, so every sky fades
        vec3 pale = mix(vec3(.955,.905,.800), vec3(.655,.780,.790), smoothstep(.35, .85, uv.y)); best = mix(best, pale, .6);
        best = mix(best, vec3(.180,.330,.520), .85*smoothstep(.84, 1.03, uv.y + (grain - .5)*.03));
      }
      best = mix(best, vec3(.955,.905,.800), (.10 + .30*smoothstep(.40, .75, grain))*.62*(1. - .8*eye)); best *= .975 + .05*noise(p*.6);
      float line = inked(uv)*(.90 + .10*noise(p*.4))*(1. - eye); best = mix(best, vec3(.110,.095,.135), line);
      return seal(best, p);`,
  },

  {
    id: 'oil', name: 'In oils', note: 'To hang above the stairs.',
    style: (s) => tweak(s, { shade: { hatch: 'none', hatchStrength: 0, brush: Math.min(1, s.shade.brush + 0.2), steps: 3, softness: 0.12 }, ink: { strength: 0.34, width: s.ink.width * 0.8, color: '#2b1a1c' }, bloom: { strength: s.bloom.strength * 0.4 }, grade: { ...PLAIN, contrast: 1.04, saturation: 1.05, temperature: 0.2 } }),
    glsl: /* glsl */ `
      float z = dist(uv), back = smoothstep(uFocus*1.25 + .8, uFocus*3.2 + 5., z), size = mix(5.2, 11.5, back); // small brushes for the sitter, large ones for the rest
      vec2 sway = (vec2(noise(p*.022), noise(p*.022 + 50.)) - .5)*mix(3., 14., back)*uPx/uRes; vec3 c = stroked(uv + sway, p, size); vec2 d = vec2(2.2*uPx)/uRes;
      float hx = luma(stroked(uv + sway + vec2(d.x, 0.), p, size)) - luma(c), hy = luma(stroked(uv + sway + vec2(0., d.y), p, size)) - luma(c);
      float an = noise(p*.009)*6.3, bristle = noise(vec2(dot(p, vec2(cos(an), sin(an)))*.055, dot(p, vec2(-sin(an), cos(an)))*.55)) - .5;
      vec2 th = fract(p/3.6) - .5; float weave = (abs(th.x) - abs(th.y))*(mod(floor(p.x/3.6) + floor(p.y/3.6), 2.)*2. - 1.), relief = clamp((hy - hx)*2.8, -.22, .26) + bristle*.17 + weave*.06;
      c = fair(c, .5); float l = luma(c); c = mix(vec3(l), c, .98); c = pow(clamp(c, 0., 1.), vec3(1.28, 1.36, 1.52))*vec3(1.05, .99, .90); // forty years above a fireplace
      vec3 umber = mix(vec3(.105, .066, .050), vec3(.400, .275, .170), l*l*.9 + .30*noise(uv*vec2(5., 4.) + 3.)); c = mix(c, umber*1.12, back*.66*(1. - .35*smoothstep(.75, 1., l)));
      c *= 1. + relief*(1. + .4*back); c += .085*smoothstep(.12, .30, relief)*smoothstep(1.1, .2, length(uv - vec2(.3, .95))); // varnish
      return c*(1. - .55*smoothstep(.36, 1.0, length((uv - vec2(.5, .47))*vec2(1.36, 1.24))));`,
  },

  {
    id: 'news', name: 'Newsprint', note: 'Comes off on the paws.',
    style: (s) => tweak(s, { ink: { width: s.ink.width * 1.6, color: '#0c0a12', strength: 1 }, shade: { hatch: 'none', hatchStrength: 0, brush: 0.2, steps: 2 }, bloom: { strength: 0 }, grade: { ...PLAIN } }),
    glsl: /* glsl */ `
      const float C = 7.6; vec2 r = vec2(p.x + p.y, p.y - p.x)*.70711/C, cell = (floor(r) + .5)*C; vec2 c = vec2(cell.x - cell.y, cell.x + cell.y)*.70711;
      float l = 0.; for(int i = 0; i < 4; i++) l += luma(pic((c + (vec2(i & 1, i >> 1) - .5)*C*.55)*uPx/uRes)); l /= 4.; float near = luma(pic(uv)), wide = 0.;
      for(int i = 0; i < 8; i++){ float a = float(i)*.7854; wide += luma(pic(uv + vec2(cos(a), sin(a))*17.*uPx/uRes)); } wide /= 8.;
      l = mix(l, near, .55) + (near - wide)*.55; l = smoothstep(-.02, .97, fair(l, 1.)); // retouched by hand, for clarity
      vec2 w = cos(fract(r)*6.28318); float s = .5 - .25*(w.x + w.y), aa = .11*max(1., 1.3/uPx);
      float ink = 1. - smoothstep(s - aa, s + aa, l*1.10 - .04 + (noise(p*.35) - .5)*.10);
      ink *= .86 + .14*noise(p*.23 + 9.) - .20*smoothstep(.70, .95, fbm(p*vec2(.006, .05)));
      float grain = noise(p*vec2(.12, .9)) + noise(p*vec2(.9, .16) + 5.);
      vec3 sheet = vec3(.915, .885, .810) - .030*grain - .05*smoothstep(.52, .8, fbm(p*.012));
      float back = step(.45, noise(vec2(p.x*.09, floor(p.y/13.)*7.1)))*step(.42, fract(p.y/13.))*.026; // the page behind, showing through
      return mix(sheet - back, vec3(.125, .110, .140), ink);`,
  },

  {
    id: 'silent', name: 'Moving picture', note: 'Piano not included.', alive: 9,
    style: (s) => tweak(s, { shade: { hatch: 'none', hatchStrength: 0, steps: 3, softness: 0.12, brush: 0.2 }, ink: { width: s.ink.width * 0.95, color: '#0d0808', strength: s.ink.strength * 0.95 }, bloom: { strength: s.bloom.strength + 0.15, threshold: 0.9, radius: 0.85 }, grade: { ...PLAIN, contrast: 1.06 } }),
    glsl: /* glsl */ `
      const vec3 BLIND = vec3(.24, .50, .26); // to red, and fond of blue
      vec2 j = (vec2(hash21(vec2(uSeed, 3.)), hash21(vec2(uSeed, 8.))) - .5)*vec2(.0012, .0034), u = uv + j; vec2 a = vec2(uRes.x/uRes.y, 1.), q = (uv - .5)*a;
      float soft = 0.; for(int i = 0; i < 8; i++){ float k = float(i)*.7854 + .4; soft += dot(pic(u + vec2(cos(k), sin(k))*5.*uPx/uRes), BLIND); }
      vec2 e = max(vec2(dot(pic(u), BLIND), soft/8.) - uKey.x, 0.)/(uKey.y - uKey.x); e = min(e, .52) + .55*(1. - exp(-max(e - .52, 0.)/.52)); soft = e.y; // it goes white slowly: a cat in front of a firework is still a cat
      float l = e.x, r = length(q)/length(a)*2.; l = mix(l, soft, .10 + .6*smoothstep(.55, 1., r)); l = mix(l, 1. - (1. - l)*(1. - soft), .16);
      l = pow(clamp(l, 0., 1.), 1.24); l = l*l*(3. - 2.*l)*.45 + l*.55; l *= (.95 + .07*hash21(vec2(uSeed, 1.)))*(1. + .10*(noise(vec2(uv.x*2.2, uSeed*.7)) - .5));
      float s = 0.; for(int i = 0; i < 3; i++){ float k = float(i), x = hash21(vec2(floor(uSeed/3.) + k*13., 5.)), d = abs((uv.x - x - .0025*sin(uv.y*5. + k))*uRes.x/uPx); s += (1. - smoothstep(.3, 1.1, d))*step(.35, noise(vec2(uv.y*9. + k*7., uSeed)))*(k < 2. ? .24 : -.30); }
      vec2 g = floor(p/95.), f = (fract(p/95.) - hash22(g + uSeed*1.7)*.8 - .1)*95.; float h = hash21(g*1.31 + uSeed); s += step(.955, h)*(1. - smoothstep(1.4, 2.8, length(f*vec2(1., .55 + h))))*(h > .98 ? .55 : -.6);
      l = clamp(l + s + (hash21(p*.83 + uSeed*5.) - .5)*.075, 0., 1.);
      vec3 tone = mix(mix(vec3(.050, .038, .046), vec3(.520, .430, .345), smoothstep(0., .5, l)), vec3(.985, .945, .845), smoothstep(.36, 1., l));
      return mix(tone, vec3(.030, .023, .028), smoothstep(.80, .985, r + (noise(q*7.) - .5)*.012));`,
  },

  {
    id: 'telly', name: 'Television', note: 'Please do not adjust the cat.', alive: 12,
    style: (s) => tweak(s, { shade: { hatch: 'none', hatchStrength: 0 }, ink: { width: s.ink.width * 1.15 }, bloom: { strength: s.bloom.strength + 0.15, threshold: Math.min(1, s.bloom.threshold), radius: 0.75 }, grade: { ...PLAIN, contrast: 1.06, saturation: 1.12 } }),
    glsl: /* glsl */ `
      vec2 q = uv*2. - 1., b = q*(1. + vec2(.030, .045)*(q*q).yx); vec2 tv = b*.5*1.025 + .5; float asp = uRes.x/uRes.y;
      float big = uPx*1080./uRes.y, N = floor(216./(big*big)), res = uRes.y/N; // lines; small pictures get fewer of them, and where they would be thinner than pixels there are none
      vec2 e = abs(b)*vec2(asp, 1.); float in_ = length(max(e - vec2(asp, 1.) + .17, 0.)) - .15; // the round corners of the glass
      float row = floor(tv.y*N), wob = (hash21(vec2(row, uSeed)) - .5)*.0010 + .0022*exp(-pow((tv.y - fract(uSeed*.113))*26., 2.))*sin(tv.y*170.);
      vec2 u = vec2(tv.x + wob, (row + .5)/N), px = vec2(1.9*uPx/uRes.x, 0.);
      float y = luma(pic(u))*.46 + luma(pic(u + px))*.27 + luma(pic(u - px))*.27; vec3 col = vec3(0.); float w = 0.;
      for(int i = -4; i <= 4; i++){ float k = exp(-float(i*i)*.09); col += pic(u + px*float(i)*2.6 + px*1.6)*k; w += k; } col /= w; // colour never was as sharp as light
      col = max(col + (y - luma(col))*1.12, 0.); col = fair(col, .32); col = pow(col, vec3(1.14)); col += vec3(.05, .07, .10)*luma(pic(u - px*9.))*.6; // the neighbour's aerial
      float beam = fract(tv.y*N) - .5, line = exp(-beam*beam*(9. - 5.5*luma(col))); float tri = tv.x*asp*N*1.12; vec3 mask = .62 + .76*vec3(step(fract(tri), .333), step(abs(fract(tri) - .5), .1667), step(.667, fract(tri)));
      float fine = smoothstep(2.6, 4.6, res); col *= mix(1., line*1.30, (.60 + .20*fine)*smoothstep(1.7, 2.9, res)); col *= mix(vec3(1.), mask, .50*fine);
      col += (hash21(p + uSeed*7.3) - .5)*.055 + .016; col *= 1.17 - .46*dot(q*.72, q*.72);
      vec2 g = uv - vec2(.22, .86); col += .055*smoothstep(.34, .0, length(g*vec2(1.5, 2.6)))*vec3(.85, .95, 1.); // a window, on the glass
      return mix(col, vec3(.045, .038, .055) + .05*smoothstep(.03, .0, in_), smoothstep(-.004, .004, in_));`,
  },

  {
    id: 'blue', name: 'Blueprint', note: 'Tolerance: one whisker.',
    style: (s) => drawn(s, 0.95, { ink: { wobble: 0.5, strength: 1 }, shade: { steps: 2, rim: 0 } }),
    glsl: /* glsl */ `
      float here = shine(luma(paint(uv))), soft = 0.; for(int i = 0; i < 8; i++){ float a = float(i)*.7854 + .39; soft += shine(luma(paint(uv + vec2(cos(a), sin(a))*4.6*uPx/uRes))); } soft /= 8.;
      float l = fair(shine(luma(flatten(uv))), 1.), e = inked(uv), sky = skyAt(uv), eye = eyeAt(uv);
      e = max(e, smoothstep(.035, .13, soft - here)*.62*(1. - sky)); e = mix(e, 1. - smoothstep(.30, .46, here), eye); // whatever is darker than its surroundings has been drawn, too
      vec3 blue = mix(vec3(.055, .165, .395), vec3(.095, .265, .550), .35 + .65*fbm(p*.006 + 3.));
      blue = mix(blue, vec3(.265, .475, .760), smoothstep(.15, 1., l)*.55); blue *= 1. - .18*smoothstep(.5, 1.1, length((uv - .5)*vec2(1.5, 1.3)));
      vec2 g = abs(fract(p/27. + .5) - .5)*27., G5 = abs(fract(p/135. + .5) - .5)*135.; float aa = max(.6, .75/uPx);
      float grid = max(1. - smoothstep(0., aa, min(g.x, g.y) - .1), 0.)*.12 + max(1. - smoothstep(0., aa, min(G5.x, G5.y) - .35), 0.)*.16;
      float dark = (1. - smoothstep(.10, .34, l))*(1. - sky), hatch = (1. - smoothstep(.35, .35 + aa, abs(fract((p.x + p.y)*.0884) - .5)*8.))*dark*.34;
      blue += (grid + hatch)*vec3(.62, .78, .95)*(1. - e);
      float fold = min(abs(uv.x - .5)*uRes.x, abs(uv.y - .5)*uRes.y)/uPx; blue += .07*exp(-fold*fold*.35) - .03*exp(-(fold - 3.)*(fold - 3.)*.2);
      return mix(blue, vec3(.900, .950, 1.), e*(.80 + .20*noise(p*.8))*.97) + (noise(p*.9) - .5)*.022;`,
  },

  {
    id: 'three', name: '3 AM', note: 'The eyes do that by themselves.', alive: 10,
    style: (s) => tweak(s, { sun: { intensity: s.sun.intensity * 0.6 }, shade: { hatch: 'none', hatchStrength: 0, rim: Math.max(0.5, s.shade.rim) }, ink: { width: s.ink.width * 1.1, color: '#050308' }, bloom: { strength: s.bloom.strength * 0.5 }, grade: { ...PLAIN, exposure: s.grade.exposure * 1.1 } }),
    glsl: /* glsl */ `
      vec2 j = vec2((hash21(vec2(floor(p.y/3.), uSeed)) - .5)*.0012, 0.); vec3 c = pic(uv + j); float z = dist(uv), sky = skyAt(uv);
      float l = pow(fair(luma(c), .85), 1.35)*mix(.10, 1.05, exp(-max(z - uFocus, 0.)/(uFocus*.9 + 4.)))*(1. - .55*sky)*smoothstep(-.2, 1.4, z); vec2 q = (uv - .5)*vec2(uRes.x/uRes.y, 1.);
      float glow = 0., n = 0.; for(int i = 0; i < 28; i++){ float a = float(i)*2.39996, r = sqrt(float(i) + .5)*4.2; vec2 u = uv + vec2(cos(a), sin(a))*r*uPx/uRes; glow += eyeAt(u)*(1. - r/23.); n += 1. - r/23.; } glow /= n;
      float own = eyeAt(uv); l = mix(l, mix(.16, 1.12, smoothstep(.16, .46, luma(c))), own); l += glow*glow*(1. - own)*1.5 + glow*(1. - own)*.10; // the pupils stay what they are
      l = l*1.12 + .024; l += (hash21(floor(p/1.6) + uSeed*3.1) - .5)*(.10 + .10*(1. - l)) + step(.9975, hash21(floor(p/2.2) + uSeed))*.35;
      l *= .955 + .045*sin(p.y*2.0944); l = clamp(l, 0., 1.2);
      vec3 g = mix(vec3(.010, .045, .028), vec3(.125, .560, .235), smoothstep(0., .55, l)); g = mix(g, vec3(.800, 1., .730), smoothstep(.50, 1.08, l));
      return g*(1. - .90*smoothstep(.50, .92, length(q*vec2(.80, 1.))));`,
  },

  {
    id: 'stitch', name: 'Cross-stitch', note: 'It took her eleven months.',
    style: (s) => tweak(s, { ink: { width: s.ink.width * 2.3, color: '#2a1f3d', strength: 1, wobble: 0 }, shade: { hatch: 'none', hatchStrength: 0, brush: 0, steps: 2, softness: 0.01 }, bloom: { strength: 0 }, grade: { ...PLAIN, contrast: 1.12, saturation: 1.22 } }),
    glsl: /* glsl */ `
      const float C = 9.6; vec2 cell = floor(p/C), f = fract(p/C) - .5, m = (cell + .5)*C*uPx/uRes; vec3 c = vec3(0.);
      for(int i = 0; i < 9; i++) c += pic(m + (vec2(i % 3, i / 3) - 1.)*C*.30*uPx/uRes); c = fair(c/9., .5); // nine looks at what the stitch has to stand for
      c = mix(vec3(luma(c)), c, 1.08); c = floor(c*7. + .5)/7.; c = mix(c, vec3(.985, .965, .920), .04); vec2 jig = (hash22(cell) - .5)*.07; f += jig;
      float up = abs(f.x - f.y)*.7071, down = abs(f.x + f.y)*.7071, aa = max(.05, .55/(C*uPx)), len = max(abs(f.x), abs(f.y));
      float A = (1. - smoothstep(.215 - aa, .215 + aa, up))*step(len, .56), B = (1. - smoothstep(.215 - aa, .215 + aa, down))*step(len, .56);
      float twist = .5 + .5*sin((f.x + f.y)*26. + (f.x - f.y)*13.), twistB = .5 + .5*sin((f.x - f.y)*26. - (f.x + f.y)*13.);
      vec3 sheet = vec3(.930, .895, .815)*(.90 + .12*noise(p*.5)); sheet *= 1. - .55*(1. - smoothstep(.07, .17, length(fract(p/C + .5) - .5))); sheet *= .93 + .07*step(.5, fract((cell.x + cell.y)*.5));
      vec3 o_ = sheet*(1. - .38*max(A, B)); o_ = mix(o_, c*(.72 + .20*twist)*(1. - .30*smoothstep(.10, .215, up)), A);
      o_ = mix(o_, o_*.62, (1. - smoothstep(.215, .32, down))*A); return mix(o_, c*(.84 + .26*twistB)*(1.06 - .32*smoothstep(.08, .215, down)), B);`,
  },
];
/** A style on film. If the track wears several looks, each of them is filmed as if it were the whole track: otherwise it would put its own light and ink over those of the film. */
export function onFilm(f: Film, s: StyleSpec): StyleSpec {
  const o = f.style(s); if (o === s || !s.looks) return o;
  return { ...o, looks: Object.fromEntries(Object.entries(s.looks).map(([k, l]) => { const { sun, ambient, shade, ink, bloom, grade, cel } = f.style(makeStyle(s as DeepPartial<StyleSpec>, l)); return [k, { ...l, sun, ambient, shade, ink, bloom, grade, ...(cel ? { cel } : {}) }]; })) };
}
export const filmById = (id: string): Film => FILMS.find((f) => f.id === id) ?? FILMS[0];
