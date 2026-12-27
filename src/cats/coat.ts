// Fur, painted in the fragment shader from the bind-pose position: crisp at any distance, no textures, no UVs.
// Every pattern is a snippet of GLSL that writes `c` (the fur colour) and may use:
//   p     bind position in unscaled cat units (see Anatomy in rig.ts), +x = the cat's left;  n = bind normal
//   cy    height remapped so that every body shape has its belly at 0.43 and its back at 0.90
//   h     head space: origin in the middle of the skull, 1 unit = the head scale; the face is around z = +0.27
//   f     (abs(h.x), h.y), for symmetric things on the face
//   head, legK   how much this spot belongs to the head / a leg (0..1);  tl = 0..1 along the tail (negative before it)
//   fur   directional noise (-.5 .. .5) that frays edges along the lie of the fur;  wob = slow noise for organic outlines
//   px    size of a pixel in cat units: every edge is anti-aliased with it through in_(distance, px)
//   creamBody, creamFace, socks   masks of where light fur usually sits
import * as THREE from 'three';
import type { CatLook, CoatPattern } from '../core/types.ts';
import { createToonMaterial } from '../gfx/toon.ts';
import { PATCHES, patchOf } from './adopted.ts';
import { GHOST, SHADE } from './kit.ts';
import { costume, mitted, princess, ticked, type Pattern } from './newcoats.ts';
import type { Anatomy } from './rig.ts';

const PARS = /* glsl */ `
in vec4 vPart;
uniform vec3 uCBase, uCSecond, uCThird, uCBelly, uCSocks, uCNose, uCEar, uCInk, uCBean, uCSheen;
uniform vec4 uHeadC;      // xyz middle of the skull, w scale
uniform vec4 uBodyC;      // belly y, back y, half width, leg length factor
uniform vec4 uTailC;      // root y, root z, length, fluff
uniform vec4 uPaws;       // front x, front z, back x, back z of the balls of the paws
uniform vec4 uCatK;       // size, paw scale, blush, snout
uniform vec3 uWith;       // 1 = black fur, fluff in the ears, a scar
uniform vec4 uPatches[3];   // fur of another colour: one paw, the chest, the end of the tail; w = 1 where there is some
uniform vec4 uFx;         // wet, tuna, ghost, shade
uniform vec2 uMouth;      // open, tongue out
uniform float uBoxed;     // 1 = looking out of a cardboard box: the face is in the dark
float in_(float d, float w){ return smoothstep(w, -w, d); }
/** An ink stroke of half width w at distance d from its spine; thinner than a pixel it fades instead of growing fat. */
float inked(float d, float w, float px){ return smoothstep(w + px, w - px, abs(d))*min(1., 1.6*w/px); }
/** Tapered stroke from a (half width wa) to b (wb). */
float stroke(vec2 p, vec2 a, vec2 b, float wa, float wb){ vec2 q = p-a, d = b-a; float t = clamp(dot(q,d)/dot(d,d), 0., 1.); return length(q - d*t) - mix(wa, wb, t); }
/** A brush stroke that swells in the middle and bows sideways. */
float brush(vec2 p, vec2 a, vec2 b, float w, float bow){ vec2 q = p-a, d = b-a; float l = length(d); d /= l; float t = dot(q,d)/l, s = clamp(t, 0., 1.); float o = dot(q, vec2(-d.y, d.x)) - bow*4.*s*(1.-s); return max(abs(o), (abs(t-.5)-.5)*l) - w*sqrt(max(4.*s*(1.-s), 0.)); }
float ell(vec2 p, vec2 r){ float k = length(p/r); return (k-1.)*min(r.x,r.y); }
float ell3(vec3 p, vec3 r){ float k = length(p/r); return (k-1.)*min(r.x,min(r.y,r.z)); }
float smin_(float a, float b, float k){ float t = max(k-abs(a-b), 0.)/k; return min(a,b) - t*t*k*.25; }
/** Heart with its point down, about 1 unit tall. */
float heart(vec2 p){ p.x = abs(p.x); p.y += .55; if(p.x + p.y > 1.) return length(p - vec2(.25,.75)) - .3535534; vec2 a = p - vec2(0.,1.), b = p - .5*max(p.x+p.y, 0.); return sqrt(min(dot(a,a), dot(b,b)))*sign(p.x - p.y); }
`;

/** Tabby markings, shared by several cats. All return 0..1 darkness. */
const TABBY = /* glsl */ `
/** Where a stripe has tapered to nothing (s = 0) the fraying must not bring it back as a row of drips. */
float gone(float s){ return .007*(1. - smoothstep(.0, .25, s)); }
float tabbyHead(vec3 h, float px, float fur){
  float ax = abs(h.x), a = atan(h.y + .02, h.z + .02); // a: 0 = face, half pi = crown, pi = nape
  float w = fur*.010, m = 0., open = smoothstep(.95, .42, a);
  // three bold lines run from the brow over the crown to the nape; on the brow they spread into an M
  float mid = ax - .016*smoothstep(.40, .75, a)*smoothstep(3.0, 2.2, a) + .004 + w*.5; m = max(m, in_(mid, px)*step(.45, a));
  float s1 = smoothstep(.34, .62, a)*smoothstep(3.0, 2.2, a), s2 = smoothstep(.40, .70, a)*smoothstep(2.9, 1.9, a);
  float l1 = abs(ax - .064 - .030*open + .012*smoothstep(1.4, 2.6, a)) - .0165*s1 + w + gone(s1); m = max(m, in_(l1, px));
  float l2 = abs(ax - .126 - .050*open + .020*smoothstep(1.4, 2.6, a)) - .0150*s2 + w + gone(s2); m = max(m, in_(l2, px));
  // cheeks: two swooshes from the corner of the eye
  vec2 s = vec2(h.z, h.y); s.y += .55*(s.x - .02)*(s.x - .02);
  float c1 = brush(s, vec2(.135, -.012), vec2(-.16, -.050), .0165, .006), c2 = brush(s, vec2(.080, -.095), vec2(-.13, -.150), .0155, .006);
  return max(m, in_(min(c1, c2) + w, px)*smoothstep(.225, .25, ax));
}
float tabbyTail(float tl, float px, float fur){
  float f = tl*6.2 - .35, d = (abs(fract(f)-.5) - .27)*uTailC.z/6.2 + fur*.012;
  return max(in_(d, px), in_((.86-tl)*uTailC.z + fur*.02, px));
}
float tabbyBody(vec3 p, vec3 n, float cy, float px, float fur, float legK){
  float w = fur*.013, m = 0., v = clamp((cy-.43)/.47, 0., 1.);
  float s0 = smoothstep(.36, .24, p.z), spine = abs(p.x) - (.036 + .008*sin(p.z*23.))*s0 + w + gone(s0)*2.; m = max(m, in_(spine, px)*step(.6, v)*step(0., n.y));
  // flank stripes: broad at the spine, pointed at the belly, leaning back a little
  const float P = .146; float q = (p.z + .05 + .10*(1.-v)*(1.-v) + .012*sin(v*9.))/P, i = floor(q), g = hash11(i + 31.);
  float reach = .16 + .26*g, hw = .034*smoothstep(reach, reach + .55, v) + .006*step(reach, v);
  float st = abs(fract(q)-.5)*P - hw + w + step(v, reach)*.1; m = max(m, in_(max(st, p.z - .30), px));
  // bracelets on the legs
  const float R = .083; float r = cy/R + .25*sin(p.z*14.), lh = abs(fract(r)-.5)*R - .0165*smoothstep(-.5, .35, n.x*sign(p.x)) + w;
  return max(m, in_(lh, px)*smoothstep(.385, .37, cy)*step(.17, cy)*step(.3, legK));
}
`;


const PATCHY = /* glsl */ `float patchy(vec3 p, vec3 c, vec3 r, float w){ return ell3(p - c, r) + w; }`;

const PATTERNS: Record<CoatPattern, Pattern> = {
  tabby: {
    pars: TABBY,
    body: /* glsl */ `
      float m = head > .5 ? tabbyHead(h, px, fur) : tl > .06 ? tabbyTail(tl, px, fur) : tabbyBody(p, n, cy, px, fur, legK);
      if(kind == 1) m = in_(.80 - vPart.z + fur*.05, px*3.);
      c = mix(c, uCSecond, m); c = mix(c, uCBelly, head > .5 ? creamFace : creamBody); c = mix(c, uCSocks, socks);`,
  },
  ticked: ticked(TABBY), mitted, princess, costume,
  solid: {
    // one colour, but never flat: a paler face, chest and belly with a soft painted edge, a deeper saddle along the back, and here and there a few strokes of the brush, the way one draws plush
    pars: /* glsl */ `
/** Short strokes in little groups, each like a comma: pressed down, then drawn out the way the fur lies (against q.x). q runs along the fur and across it, in cat units. */
float plush(vec2 q, float px){
  q /= vec2(.062, .030); q.x += .5*mod(floor(q.y), 2.); vec2 i = floor(q), r = hash22(i + 3.7), g = q - i - vec2(.5 + .25*(r.x - .5), .5); g.y += .9*g.x*g.x - .10; float t = clamp(.5 - g.x/.84, 0., 1.);
  float grown = smoothstep(.46, .62, noise(i*vec2(.30, .17) + 9.)); return in_((abs(g.y) - .15*smoothstep(0., .22, t)*(1. - t))*.030, px)*step(abs(g.x), .42)*grown*step(.25, r.y)*smoothstep(.0042, .0018, px);
}`,
    body: /* glsl */ `
      float back = smoothstep(.70, .95, cy + wob*.12)*(1.-head); c = mix(c, uCSecond, back*.65 + .8*smoothstep(.72, .95, tl)); if(kind == 1) c = mix(c, uCSecond, .8);
      if(kind == 0 && uWith.x < .5){ vec2 q = head > .5 ? vec2(-atan(h.y + .02, h.z + .02)*.27, h.x) : tl > .02 ? vec2(p.z, atan(p.x, p.y - uTailC.x)*.10) : legK > .5 ? vec2(p.y, p.z + p.x) : vec2(p.z, atan(p.x, p.y - .58)*.25); if(head < .5 || h.z < .05) c = mix(c, c*vec3(.74, .76, .84), plush(q, px)*(legK > .5 ? smoothstep(.26, .36, p.y) : 1.)); }
      float pale = head > .5 ? in_(muz + .004 + wob*.02, px*3.) : max(max(in_(bib - .01, px*4.), .8*in_(seat, px*2.)), smoothstep(.50, .44, cy)*(1.-legK)); c = mix(c, uCBelly, pale*.75);`,
  },
  tuxedo: {
    body: /* glsl */ `
      float d = 1e3;
      if(head > .5){ // white muzzle that runs up between the eyes in a sharp point
        d = smin_(ell(f - vec2(.045, -.125), vec2(.115, .080)), ell(f - vec2(0., -.22), vec2(.17, .12)), .05); d = min(d, stroke(f, vec2(0., -.10), vec2(0., .165), .060, .001)) + fur*.010; d = max(d, .02 - h.z);
      } else if(tl > .02) d = (.80 - tl)*uTailC.z + fur*.04;
      else { // starched shirt front, white belly
        d = ell3(p - vec3(0., uBodyC.y - .23, .60), vec3(.150*uBodyC.z, .30, .26)); d = smin_(d, max(belly + .012, (abs(p.x) - .16*uBodyC.z)), .06) + fur*.026; }
      c = mix(c, uCSecond, in_(d, px)); float gl = cy - (p.z > -.1 ? .165 : .235) + fur*.03; c = mix(c, uCSocks, in_(gl, px)*(1.-step(.5, head))*step(tl, 0.02));`,
  },
  calico: {
    pars: PATCHY,
    body: /* glsl */ `
      float o = 1e3, b = 1e3, w = wob*.085 + fur*.022;
      if(head > .5){
        o = patchy(h, vec3(.215, .16, .13), vec3(.175, .235, .24), w); o = min(o, patchy(h, vec3(.12, .10, -.26), vec3(.13, .16, .16), w));
        b = patchy(h, vec3(-.235, .19, -.02), vec3(.165, .175, .21), w); b = min(b, patchy(h, vec3(-.10, -.05, -.28), vec3(.12, .13, .14), w));
        b = min(b, ell(h.xy - vec2(-.085, -.118), vec2(.020, .016)) + (h.z < .1 ? 1. : 0.));
        if(kind == 1){ o = h.x > 0. ? -1. : 1.; b = -o; }
      } else if(tl > .0){ float t = tl*uTailC.z + w*.6; o = max(t - .27, -t - .06); b = max(.27 - t, t - .74); o = min(o, max(.74 - t, t - .86)); }
      else {
        o = patchy(p, vec3(-.13, .84, .17), vec3(.20, .20, .19), w); o = min(o, patchy(p, vec3(.19, .70, -.40), vec3(.17, .21, .20), w)); o = min(o, patchy(p, vec3(-.17, .30, .24), vec3(.10, .13, .12), w));
        b = patchy(p, vec3(.11, .88, -.06), vec3(.19, .17, .175), w); b = min(b, patchy(p, vec3(-.19, .70, -.46), vec3(.13, .20, .17), w)); b = min(b, patchy(p, vec3(.19, .60, .33), vec3(.10, .13, .10), w));
      }
      c = mix(c, uCSecond, in_(o, px)); c = mix(c, uCThird, in_(b, px)); if(p.y < .13*uCatK.y && head < .5) c = uCBelly;`,
  },
  tortie: {
    pars: PATCHY,
    body: /* glsl */ `
      // two pots of paint, tipped over the same cat: big puddles, so that they still read from far behind. Half the face, but neither ear: from behind nobody shall take her for the cat with two halves
      float w = wob*.080 + fur*.024, o;
      if(head > .5){ o = max(h.x + .045*sin(h.y*13. + h.z*8. + .6) + w*.7, -h.z - .02 + w); o = min(o, patchy(h, vec3(.24, -.02, .02), vec3(.10, .12, .13), w)); o = min(o, patchy(h, vec3(-.08, -.06, -.27), vec3(.13, .10, .12), w)); if(kind == 1) o = 1.; }
      else {
        o = patchy(p, vec3(.17, .70, -.43), vec3(.21, .27, .20), w); o = min(o, patchy(p, vec3(-.17, .76, .16), vec3(.19, .27, .20), w)); o = min(o, patchy(p, vec3(-.20, .40, -.40), vec3(.13, .13, .16), w));
        o = min(o, patchy(p, vec3(.03, .95, -.12), vec3(.12, .13, .10), w)); o = min(o, patchy(p, vec3(.17, .42, .27), vec3(.12, .15, .13), w));
        if(tl > 0.) o = mix(o, (.10 - sin(tl*15.5 + 3.3))*.055 + w*.4, smoothstep(0., .10, tl));
      }
      c = mix(uCThird, uCBase, smoothstep(.45, .75, fbm3((head > .5 ? h : p)*vec3(7., 5., 4.5) + fur*.3)) * .8); c = mix(c, uCSecond, in_(o, px)); c = mix(c, uCBelly, in_((.80 - tl)*uTailC.z + fur*.04, px));
      c = mix(c, uCBelly, head > .5 ? creamFace : max(in_(bib + .02, px), in_(belly + .02, px)*step(tl, 0.)));
      float sk = p.z > -.05 ? (p.x > 0. ? .19 : .02) : (p.x > 0. ? .02 : .15); c = mix(c, uCSocks, in_((sk > .1 ? min(cy - sk, p.y - .128*uCatK.y) : cy - sk) + fur*.03, px)*(1.-step(.5, head)));`,
  },
  points: {
    body: /* glsl */ `
      // colour gathers where the cat is coolest: face, ears, paws, tail. Laid on in two washes, wet in wet
      float d; if(head > .5) d = smoothstep(.31, .13, length((vec3(f, h.z) - vec3(.02, -.050, .235))*vec3(.94, 1.0, .85)) + wob*.05 + fur*.012); else d = smoothstep(.42, .18, cy + fur*.05 + .04*step(p.z, -.05));
      if(tl > -.1) d = max(d, smoothstep(-.02, .44, tl + fur*.05)); if(kind == 1) d = 1.;
      vec3 warm = mix(uCBase, uCSecond, .30)*vec3(1.05, .96, .86); c = mix(uCBase, warm, .55*smoothstep(.72, .95, cy + wob*.1)*(1.-head)); c = mix(c, uCBelly, max(in_(bib, px*3.), smoothstep(.52, .45, cy))*(1.-head));
      c = mix(c, mix(uCBase, uCSecond, .50)*vec3(1.08, .98, .88), smoothstep(.10, .42, d)); c = mix(c, uCSecond, smoothstep(.45, .72, d));`,
  },
  bicolor: {
    body: /* glsl */ `
      float w = wob*.05 + fur*.024, d; // coloured cap and coat over white
      if(head > .5){ d = .045 - f.x + .55*max(-.02 - h.y, 0.) - .30*max(h.y - .06, 0.); d = max(d, -(h.y + .075 + .25*f.x - .30*max(.12 - h.z, 0.))) + w*.6; if(h.z < -.05) d = -h.y - .16 + w; }
      else if(tl > .0) d = (tl - .80)*uTailC.z + w; else d = .60 - cy + w*1.4 + .20*smoothstep(.22, .42, p.z) - .06*smoothstep(-.2, -.45, p.z);
      c = mix(uCSecond, uCBase, in_(d, px)); if(kind == 1) c = uCBase;`,
  },
  spotted: {
    pars: TABBY,
    body: /* glsl */ `
      float m; if(head > .5) m = tabbyHead(h, px, fur); else if(tl > .06) m = tabbyTail(tl, px, fur);
      else { vec2 q = vec2(p.z, atan(p.x, p.y - .58)*.235)/.105, i = floor(q); m = 0.; for(int k=0;k<9;k++){ vec2 g = i + vec2(k%3, k/3) - 1.; vec2 r = hash22(g + 4.2); float d = (length((q - g - .5 - (r-.5)*.5)*vec2(.8, 1.05)) - .20 - .10*r.x)*.105 + fur*.012; m = max(m, in_(d, px)); } m *= step(.13*uCatK.y, p.y); }
      if(kind == 1) m = in_(.80 - vPart.z + fur*.05, px*3.);
      c = mix(c, uCSecond, m); c = mix(c, uCBelly, head > .5 ? creamFace : creamBody*step(cy, .6)); c = mix(c, uCSocks, socks);`,
  },
  rosettes: {
    pars: /* glsl */ `
/** Distance to the nearest point of a jittered 3d lattice: spots that never stretch. */
float spots(vec3 q){ vec3 i = floor(q), f = fract(q); float d = 9.; for(int a=0;a<27;a++){ vec3 g = vec3(a%3, (a/3)%3, a/9) - 1., k = i + g, o = g + .5 + (vec3(hash31(k), hash31(k + 17.3), hash31(k + 41.7)) - .5)*.72 - f; d = min(d, dot(o, o)); } return sqrt(d); }
/** Leopard rosettes on the unrolled flank (x = along the spine, y = around the body): x = distance to the broken dark ring, y = to its warm middle. */
vec2 rosettes(vec2 q){
  const float cell = .122; vec2 id = floor(q/cell); float ink = 1., mid = 1.;
  for(int j=-1;j<=1;j++) for(int i=-2;i<=1;i++){
    vec2 k = id + vec2(i,j), r = hash22(k + 13.7), m = (k + .5 + (r - .5)*.42 + vec2(.5*mod(k.y, 2.), 0.))*cell;
    if(m.x < -.44 || m.x > .40 || abs(m.y) > .45 - .36*smoothstep(.14, .38, m.x)) continue; // only whole rosettes: they stop before the chest, the legs and the tail
    vec2 o = (m - q)*vec2(.84, 1.08); float a = atan(o.y, o.x), l = length(o), R = cell*(.27 + .07*r.x), lob = sin(a*3. + r.y*6.28)*.55 + sin(a*5. + r.x*17.)*.45;
    ink = min(ink, abs(l - R) - cell*(.070 + .085*lob)); mid = min(mid, l - R);
  }
  return vec2(ink, mid);
}`,
    body: /* glsl */ `
      float w = fur*.008;
      if(head > .5){
        // face paint: brow lines, cheek bars, freckles on the crown; wild cats wear a white eyespot on the back of each ear
        float a = atan(h.y + .02, h.z + .02), ax = f.x; float l = abs(ax - .040 - .045*smoothstep(.9, .4, a)) - .0125*smoothstep(.30, .55, a)*smoothstep(1.75, 1.2, a); l = min(l, abs(ax - .100 - .055*smoothstep(.9, .4, a)) - .012*smoothstep(.36, .6, a)*smoothstep(1.6, 1.1, a));
        vec2 s = vec2(h.z, h.y); float ch = min(brush(s, vec2(.18, -.02), vec2(-.12, -.075), .014, .012), brush(s, vec2(.13, -.10), vec2(-.10, -.165), .013, .010)); if(ax > .225) l = min(l, ch);
        if(a > 1.5) l = min(l, (spots(h/.105) - .25)*.105);
        c = mix(c, uCSecond, in_(l + w, px)); c = mix(c, uCBelly, creamFace); float br = in_(ell(f - vec2(.135, .118), vec2(.060, .020)) + w, px)*step(.05, h.z); c = mix(c, uCBelly, br*.85);
        if(kind == 1){ float ac = abs(vPart.y) > 1. ? vPart.y - 2. : 9.; c = mix(uCSecond, uCBelly, in_(length(vec2(ac*.60, vPart.z - .47)) - .19, .03)); }
      } else if(tl > .02){ float d = (abs(fract(tl*5.4 + .2) - .5) - .19)*uTailC.z/5.4 + w*2.; c = mix(c, uCSecond, max(in_(d, px)*step(tl, .70), in_((.80 - tl)*uTailC.z, px))); }
      else {
        c = mix(c, uCBelly, max(smoothstep(.02, -.01, belly + .02), creamBody));
        vec2 r = rosettes(vec2(p.z + .013, atan(p.x, p.y - .60*(uBodyC.y/.9))*.235)); c = mix(c, uCThird, in_(r.y, px)); c = mix(c, uCSecond, in_(r.x + w, px));
        c = mix(c, uCSecond, in_(max((spots(p/.092) - .27)*.092 + w, .016 - r.x), px)*step(.105*uCatK.y, p.y)); // plain spots wherever no rosette fits
        float sp = abs(p.x) - .016*(.55 + .45*sin(p.z*42.)); c = mix(c, uCSecond, in_(sp, px)*step(.82, cy)*step(.3, n.y)*step(p.z, .34));
      }`,
  },
  hairless: {
    pars: /* glsl */ `
/** One soft fold: a dark crease with a lit lip. Returns signed shade. */
float fold(float d, float w){ return -smoothstep(w, 0., abs(d)) + .7*smoothstep(w, 0., abs(d - w*1.5)); }`,
    body: /* glsl */ `
      float blushy = 0., k = 0.; float wv = wob*.05;
      if(head > .5){ float a = atan(h.y + .02, h.z + .02);
        for(int i=0;i<3;i++){ float fi = float(i); float d = a - (.78 + .22*fi) - .35*f.x*f.x*8. + .05*sin(h.x*34. + fi*2.); k += fold(d*.27, .010)*smoothstep(.17 - .03*fi, .10, f.x); }
        k += fold(length((f - vec2(.13, .0))*vec2(1., .95)) - .135, .009)*smoothstep(.02, -.06, h.y)*step(.05, h.z)*step(.09, f.x); // bags under the eyes
        vec2 s = vec2(h.z, h.y); k += (fold(s.y + .13 + .5*(s.x)*(s.x), .010) + fold(s.y + .175 + .4*s.x*s.x, .010))*smoothstep(.22, .27, f.x)*smoothstep(-.20, -.08, s.x);
        blushy = smoothstep(.11, .02, length(f - vec2(.0, -.07)))*step(.1, h.z); if(kind == 1) blushy = .75*smoothstep(.0, .7, vPart.z);
      } else {
        float nk = dot(p - vec3(0., uBodyC.y - .10, .36), normalize(vec3(0., .55, .8))); for(int i=0;i<4;i++) k += fold(nk - .045*float(i) + .012*sin(p.x*22. + float(i)*2.) + wv, .012)*smoothstep(.30, .38, p.z);
        float hx = length(vec2(p.z + .36, cy - .60)); for(int i=0;i<3;i++) k += fold(hx - .20 - .036*float(i) + wv, .011)*smoothstep(.0, .12, p.z + .36)*step(tl, -.05)*smoothstep(-.12, .02, .74 - cy);
        float sx = length(vec2(p.z - .30, cy - .62)); for(int i=0;i<2;i++) k += fold(sx - .19 - .036*float(i) + wv, .011)*smoothstep(.02, -.10, p.z - .30)*smoothstep(-.12, .02, .74 - cy);
        float kn = cy - (p.z > -.05 ? .285 : .26); k += (fold(kn, .010) + fold(kn - .032, .010))*step(.4, legK);
        if(tl > -.06) k += fold((abs(fract(tl*14.) - .5) - .25)*uTailC.z/14., .010)*smoothstep(.35, .0, tl);
        blushy = max(smoothstep(.17, .05, cy), max(smoothstep(.55, 1., tl), .7*smoothstep(.05, .0, abs(kn + .02))*legK));
        blushy = max(blushy, .6*in_(ell3(p - vec3(.10, .88, -.16), vec3(.075, .06, .06)) + wob*.05, px*2.)); blushy = max(blushy, .6*in_(ell3(p - vec3(-.13, .80, -.44), vec3(.06, .07, .05)) + wob*.05, px*2.));
        c = mix(c, uCBelly, smoothstep(.56, .46, cy)*(1.-legK)*.9);
      }
      c = mix(c, uCSecond, clamp(blushy, 0., 1.)*.75); c = mix(c, uCSecond*.78, clamp(-k, 0., 1.)*.80); c += .09*max(k, 0.); rim *= 1.3;`,
  },
  cosmic: {
    pars: /* glsl */ `
/** Little twinkling stars strewn over the sphere of view directions; the biggest get a four-pointed gleam. */
float stars(vec3 q, float dens){
  vec3 i = floor(q), o = fract(q) - .5; float r = hash31(i + 3.1); if(r > dens) return 0.;
  o -= (vec3(hash31(i + 9.7), hash31(i + 21.3), hash31(i + 5.9)) - .5)*.5; float k = fract(r*57.31), tw = .6 + .4*sin(uTime*(1.5 + 4.*k) + r*90.), s = .07 + .10*k*k;
  vec2 e = abs(vec2(dot(o, vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0])), dot(o, vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]))));
  float gleam = step(.80, k)*max(0., 1. - (e.x*e.y*260. + (e.x + e.y)*2.6))*smoothstep(.4, .1, abs(dot(o, normalize(vWorld - cameraPosition)))); return (smoothstep(s, s*.35, length(o)) + gleam)*tw;
}`,
    body: /* glsl */ `
      // a window into deep space: clouds live in the cat, stars far behind it
      vec3 q = p*2.6 + vec3(0., -uTime*.05, uTime*.11); float n1 = fbm3(q + 1.7*fbm3(q*.9 + uTime*.04)), n2 = fbm3(q*1.4 + 7.3 - uTime*.05);
      c = mix(uCBase*.55, uCBase*1.5, smoothstep(.25, .75, n2)); c = mix(c, uCSecond, smoothstep(.50, .74, n1)*.90); c = mix(c, uCThird, smoothstep(.52, .72, n2)*smoothstep(.72, .40, n1)*.85); c = mix(c, vec3(1., .93, .85), smoothstep(.74, .90, n1));
      float st = stars(V*58. + vec3(uTime*.10, uTime*.05, 0.), .42) + .7*stars(V*104. - vec3(uTime*.08, 0., uTime*.05), .34);
      if(tl > 0.) c = mix(c, uCThird, smoothstep(.55, 1.05, tl)*.6); if(kind == 1) c = mix(c, uCSecond, .5*vPart.z);
      glow = c*.55 + vec3(1., .97, .9)*st*1.9; c *= .62; ndlBias = .35;
      float fr = pow(1. - max(dot(N, V), 0.), 3.5); glow += mix(uCThird, uCSecond, .5 + .5*sin(p.z*5. + uTime*1.3))*fr*.80; rim = 0.; brushy = 0.;`,
  },
  gold: {
    pars: /* glsl */ `
float petals(vec2 q, float r, float k){ float a = atan(q.y, q.x); return length(q) - r*(.80 + .20*abs(cos(a*k))); }`,
    body: /* glsl */ `
      // glazed ceramic with gold leaf: a painted studio reflection instead of fur
      float small = kind == 0 && head < .5 && tl <= 0. ? max(smoothstep(.27, .15, p.y), clamp(vPart.y*1.6, 0., 1.)*smoothstep(.52, .38, p.y)) : 0.; // paws and shins are too small for a whole studio: one highlight
      vec3 R = reflect(-V, N); float e = R.y + .16*(1. - small)*sin(R.x*5. + R.z*3.); e = mix(e, max(e, -.17), .9*head*smoothstep(-.02, .12, h.z)); /* no shadow over the smile */ e = mix(e, min(e, .5), small); vec3 dk = uCSecond*vec3(.92, .64, .36), md = uCBase, lt = mix(uCBase, vec3(1., .97, .74), .72);
      c = mix(dk, uCSecond, smoothstep(-.80, -.35, e)); c = mix(c, md, smoothstep(-.28, -.18, e)); c = mix(c, lt, smoothstep(.34, .42, e)); c = mix(c, md*1.05, smoothstep(.62, .70, e)); c = mix(c, vec3(1., .98, .86), smoothstep(.86, .92, e)); spec = 1.; ndlBias = .18;
      float red = 1e3, wh = 1e3; if(head > .5){ if(kind == 1 && abs(vPart.y) < 1.) red = -1.; red = min(red, ell(f - vec2(.215, -.085), vec2(.040, .032)) + step(h.z, 0.)); }
      else { // a chrysanthemum on each haunch, coins along the spine, red lacquered toes
        vec2 s = vec2(p.z + .36, cy - .63); float fl = petals(s, .135, 8.); if(n.x*side > .1 || p.z < -.4){ red = fl; wh = max(petals(s, .112, 8.), .046 - length(s)); }
        vec2 u = vec2(p.x, fract((p.z + .01)/.17 + .5)*.17 - .085); float coin = abs(length(u*vec2(1., .9)) - .043) - .008; coin = min(coin, max(abs(u.x), abs(u.y)) - .012); if(cy > .80 && n.y > .3 && abs(p.z - .03) < .24) red = min(red, coin);
        if(tl > 0.) red = min(red, (.80 - tl)*uTailC.z); red = min(red, max(p.y - .020*uCatK.y, -n.y)); }
      float rk = in_(red, px); c = mix(c, uCThird*mix(.72, 1.25, smoothstep(-.2, .6, e)), rk); c = mix(c, vec3(1., .96, .86), in_(wh, px)*rk);`,
  },
  cardboard: {
    pars: /* glsl */ `
/** Hand-drawn marker line of half width w. */
float marker(float d, float w, vec2 q){ return abs(d + (noise(q*26.) - .5)*.010) - w*(.75 + .5*noise(q*19. + 4.)); }
float bar(vec2 q, vec2 b){ q = abs(q) - b; return max(q.x, q.y); }`,
    body: /* glsl */ `
      // brown card: flutes showing through as faint ribs, torn edges, printed marks and a child's marker pen
      vec3 an = abs(n); vec2 u = an.x > an.y && an.x > an.z ? p.zy : an.y > an.z ? p.xz : p.xy; float rib = sin(u.x*230.); float fade = smoothstep(.012, .004, px);
      c *= 1. + fade*(.035*rib) + (noise(u*vec2(60., 5.)) - .5)*.10; c = mix(c, uCSecond, .28*smoothstep(.60, .75, noise(u*vec2(9., 7.) + 3.)));
      if(vPart.z > .5 && kind == 0){ // folded from many little flaps: each takes the light a bit differently, the creases are worn pale
        vec2 e2 = min(vUvw, 1. - vUvw), ew = fwidth(vUvw) + 1e-5; float cr = min(e2.x/ew.x, e2.y/ew.y); c *= .92 + .18*hash21(floor(n.xz*37.) + floor(n.y*29.)); c = mix(c, uCBelly*1.08, .40*smoothstep(1.5, .4, cr)*smoothstep(.55, .75, noise(u*9.))*smoothstep(.02, .006, px)); }
      float ink_ = 1e3, red = 1e3;
      if(head > .5){ float a = atan(h.y + .02, h.z + .02); if(kind == 0){ ink_ = marker(f.x - .055 - .05*smoothstep(.95, .45, a), .0075, h.xy) + step(a, .62) + step(1.55, a); vec2 s = vec2(h.z, h.y); ink_ = min(ink_, marker(s.y + .035 + .3*s.x*s.x, .007, s) + step(f.x, .235) + step(.13, s.x) + step(s.x, -.14)); ink_ = min(ink_, marker(s.y + .115 + .3*s.x*s.x, .007, s) + step(f.x, .235) + step(.11, s.x) + step(s.x, -.12)); } }
      else if(tl > .03){ float q = tl*7.; ink_ = marker((fract(q) - .5)*uTailC.z/7., .011, p.zy) + step(.95, tl); }
      else {
        float v = clamp((cy-.43)/.47, 0., 1.), q = (p.z + .03 + .02*sin(cy*20.))/.15; ink_ = marker((fract(q)-.5)*.15, .010, vec2(p.z, cy)) + step(v, .52 + .14*hash11(floor(q))) + step(.33, p.z);
        // printed on the haunch: this side up
        vec2 s = vec2((p.z + .36)*side, cy - .585)/.105; float up_ = 1e3; for(int i=-1;i<=1;i+=2){ vec2 t = s - vec2(float(i)*.42, 0.); up_ = min(up_, min(bar(t - vec2(0., -.22), vec2(.11, .42)), max(abs(t.x)*1.1 + t.y - .78, .12 - t.y))); } up_ = min(up_, bar(s - vec2(0., -.82), vec2(.80, .065)));
        if(n.x*side > .35 && abs(s.x) < 1.1) { red = up_*.105; ink_ = max(ink_, .012 - max(abs(s.x) - 1., abs(s.y) - 1.)*.105); }
        if(n.z < -.7 && p.z < -.4){ ink_ = 1e3; s = vec2(p.x, cy - .575)/.125; up_ = 1e3; for(int i=-1;i<=1;i+=2){ vec2 t = s - vec2(float(i)*.50, 0.); up_ = min(up_, min(bar(t - vec2(0., -.22), vec2(.14, .44)), max(abs(t.x)*1.05 + t.y - .80, .14 - t.y))); } red = min(up_, bar(s - vec2(0., -.84), vec2(.96, .085)))*.125; } // and on the end that everybody behind him gets to see
      }
      if(kind == 1 && (abs(vPart.y) > .80 && abs(vPart.y) < 1.20)) c = mix(uCSecond, uCBase, .5 + .5*sin(vPart.z*90.)); // the cut edge shows the flutes
      c = mix(c, uCThird, in_(ink_, px)*.88); c = mix(c, vec3(.72, .10, .08), in_(red, px)*.80); ndlBias = .04;`,
  },
};

/** Schroedinger: two cats in one coat. The left half is black, the right half an orange tabby; the seam runs dead straight. */
const CHIMERA: Pattern = {
  pars: TABBY,
  body: /* glsl */ `
      float m = head > .5 ? tabbyHead(h, px, fur) : tl > .06 ? tabbyTail(tl, px, fur) : tabbyBody(p, n, cy, px, fur, legK); if(kind == 1) m = in_(.80 - vPart.z, px*3.);
      vec3 warm = mix(uCSecond, uCSecond*vec3(.74, .52, .42), m), cold = mix(uCBase, uCBase*1.9 + .02, m*.55); // the black half is a ghost tabby
      float s = p.x + fur*.006; c = mix(warm, cold, smoothstep(-px, px, s)); c = mix(c, uCBelly, head > .5 ? 0. : in_(bib + .03, px));
      c = mix(c, s > 0. ? uCBelly : uCBase, socks*step(tl, 0.));`,
};

/** A lock of fur gets its open "V" of ink from the side; pointing straight at the viewer it would be a silly closed loop. Wet ones hang. */
const LOCKS = /* glsl */ `
if(aLock.w > 0.){ vec3 lw = aLock.xyz; wp.y -= uFx.x*aLock.w*.34*uCatK.x;
  #ifdef USE_SKINNING
  lw = mat3(skinM)*lw;
  #endif
  vId -= aLock.w*smoothstep(.42, .75, abs(dot(normalize(mat3(im)*lw), normalize(cameraPosition - wp.xyz)))); }`;

/** Soaked fur clings, and it turns out how little cat there was: a feather boa of a tail becomes a piece of string. uSoak = how much of the tail, of the body is fluff. */
const CLING = /* glsl */ `
if(uFx.x > .001 && aPart.x < .5){ float back = (uTailC.y - position.z/uCatK.x)/uTailC.z; transformed -= normal*uFx.x*uSoak.y*uCatK.x*(1. - aPart.w); transformed.xy = mix(vec2(0., uTailC.x*uCatK.x), transformed.xy, 1. - uFx.x*uSoak.x*smoothstep(0., .22, back)); }`;

/** The mouth of a cat, closed and open, and the roots of its whiskers. */
const MOUTH = /* glsl */ `      // mouth: philtrum and the two little arcs under the whisker pads
      float lw = .0056, mo = stroke(f, vec2(0., -.080), vec2(0., -.126), lw*.7, lw);
      vec2 a = (f - vec2(.040, -.126))*vec2(1., 1.35); float an = atan(a.y, a.x); // lower half of a circle, open upward
      float arc = an < .15 ? abs(length(a) - .040) - lw*mix(.35, 1., smoothstep(.15, -.9, an)) : min(length(a - vec2(-.040, 0.)) - lw, length(a - vec2(.0395, .006)) - lw*.35);
      bool jaw = abs(vPart.z) > 1.5; // once it drops, the jaw wears the contour of the lower lip along its rim instead of the arcs
      inkLine = max(inkLine, in_(jaw && uMouth.x > .02 ? abs(h.y + .149) + .0014 - .0056*smoothstep(.15, .5, uMouth.x) : min(mo, arc), hpx)*step(.12, h.z));
      if(uMouth.x > .001 && !jaw){ // open: everything between the lip line and the dropped jaw is mouth; a slightly open one is a small gap below the arcs, and its corners leave their ends only as it opens wide
        float wd = smoothstep(.10, .50, uMouth.x), cor = mix(.078, .1085, wd), lx = min(f.x, .080) - .040, lip = -.126 - sqrt(max(.0016 - lx*lx, 0.))/1.35 + max(f.x - .080, 0.)*.4*wd, low = -.128 - .125*uMouth.x*(1. - f.x*f.x/(cor*cor));
        vec3 j = vec3(h.x/.108, min(h.y + .146, 0.)/.100, min(h.z - .075 - .05*(uCatK.w - 1.), 0.)/.168); float dm = max(max(h.y - lip, low - h.y), (length(j) - 1.)*.09), im = in_(dm, hpx);
        vec3 mc = mix(vec3(.22, .02, .06), vec3(.42, .06, .11), smoothstep(-.14, -.20, h.y)); mc = mix(mc, vec3(1., .44, .48), in_(ell(vec2(h.x, h.y + .232 + .02*uMouth.x), vec2(.066, .056)), hpx)*smoothstep(.45, .8, uMouth.x)); // the back of the tongue
        c = mix(c, mc, im); glow += mc*im*.22; brushy *= 1. - im; inkLine = max(inkLine*(1. - im), in_(abs(dm + .002) - .0042, hpx));
      }
      vec2 w0 = f - vec2(.090, -.106); float fr = min(length(w0 - vec2(.0, .004)), min(length(w0 - vec2(.018, -.008)), length(w0 - vec2(.004, -.020)))) - .0042; // whisker roots
      inkLine = max(inkLine, in_(fr, hpx)*.55*step(.12, h.z));
`;

const HOOK = (pat: Pattern) => /* glsl */ `
{
  int kind = int(vPart.x + .5); vec3 p = vObj/uCatK.x, n = normalize(vObjN); vec3 h = (p - uHeadC.xyz)/uHeadC.w; float head = vPart.w;
  float px = length(fwidth(p))*.6 + 1e-5, hpx = px/uHeadC.w, dist = distance(vWorld, cameraPosition), side = p.x < 0. ? -1. : 1.;
  float cy = p.y < uBodyC.x ? p.y*.43/uBodyC.x : .43 + (p.y-uBodyC.x)*.47/(uBodyC.y-uBodyC.x), tl = head > .5 ? -1. : (uTailC.y - p.z)/uTailC.z;
  float legK = kind == 0 ? vPart.y*(1.-head) : 0.; if(legK > .3) tl = -1.;
  float leg = smoothstep(.46, .36, cy)*(1.-head);
  float fur = (head > .5 ? noise3(vec3(atan(h.y+.08, h.x)*11., length(h.xy)*14., h.z*9.)) : mix(noise3(p*vec3(42.,42.,13.)), noise3(p*vec3(42.,13.,42.)), leg)) - .5, wob = noise3(p*8.3 + 2.7) - .5;
  float inner = smoothstep(.1, -.35, n.x*side), belly = cy - .470 + fur*.03 + .2*smoothstep(.25, .6, legK)*(1.-inner);
  float bib = ell3(p - vec3(0., uBodyC.y - .28, .60), vec3(.158, .215, .25)) + fur*.03;
  float seat = heart((vec2(p.x, p.y - uBodyC.y + .285))/.27)*.27 + fur*.018 + step(-.42, p.z) + step(.05, tl);
  float creamBody = max(in_(belly, px)*step(-.60, p.z)*smoothstep(.33, .36, cy), max(in_(bib, px), in_(seat, px)));
  float socks = in_(min(cy - .150 - .02*step(p.z, -.1), p.y - .128*uCatK.y) + fur*.03, px)*(1.-step(.5, head)); // on the shortest legs still the whole paw
  // muzzle, chin and a small blaze between the eyes
  vec2 f = vec2(abs(h.x), h.y);
  float muz = smin_(ell(f - vec2(.050, -.115), vec2(.092, .072)), ell(f - vec2(0., -.20), vec2(.125, .10)), .05);
  muz = smin_(muz, stroke(f, vec2(0., -.08), vec2(0., .055), .036, .004), .05) + fur*.012 + step(h.z, .05);
  float creamFace = in_(muz, hpx);
  vec3 c = uCBase, glow = vec3(0.); float inkLine = 0., brushy = 1., thigh = 1., toes = 1.; vec3 inkC = uCInk;
  ${pat.body}
  if(uPatches[0].w + uPatches[1].w + uPatches[2].w > .5 && kind == 0 && head < .5){ // small things by which one tells one cat from the next, on any coat
    vec3 at = tl > .02 ? vec3(0., 0., in_((.78 - tl)*uTailC.z + fur*.05, px)) : vec3(step(0., p.x)*step(-.05, p.z)*in_(min(cy - .19, p.y - .150*uCatK.y) + fur*.035, px), in_(ell3(p - vec3(.008, uBodyC.y - .27, .62), vec3(.088, .118, .24)) + wob*.03 + fur*.018, px), 0.);
    for(int i = 0; i < 3; i++){ float m = at[i]*uPatches[i].w; c = mix(c, uPatches[i].rgb, m); glow *= 1. - m; }
  }
  if(kind == 0 && head < .5 && tl < .04){ vec2 gz = vec2(dFdx(p.z), dFdy(p.z)); rim *= 1. - .9*smoothstep(.45, .8, n.y)*gz.y*gz.y/(dot(gz, gz) + 1e-12); } // seen from behind, the light along the crest of the rump would be a belt
  if(kind == 0){
    if(head < .5) ndlBias -= smoothstep(1.1, .8, length((h - vec3(0., -.30, .02))/vec3(.27, .17, .24))); // the throat lies in the shade of the chin, too close to it for a shadow map to be sure
    if(head > .5 && n.z > -.2){
${pat.face ?? MOUTH}      if(uWith.z > .5){ float sl = brush(h.xy, vec2(-.082, .195), vec2(-.190, -.135), .0125, -.010); c = mix(c, uCInk, in_(sl - .006, hpx)*.75); c = mix(c, vec3(1., .74, .66), in_(sl, hpx));
        vec2 sd = normalize(vec2(-.108, -.330)), q2 = h.xy - vec2(-.082, .195); float al = dot(q2, sd), cr = dot(q2, vec2(-sd.y, sd.x)); float tick = max(abs(fract(al/.058) - .5)*.058 - .0042, abs(cr) - .026); inkLine = max(inkLine, in_(tick, hpx)*step(.02, al)*step(al, .325)); }
      float bl = ell(f - vec2(.205, -.095), vec2(.052, .032)); c = mix(c, vec3(1., .33, .30)*max(luma(c), .25)*1.25, .42*uCatK.z*smoothstep(.035, -.03, bl)*step(0., h.z));
    }
    if(head < .5 && n.x*side > .25){ // the contour everybody draws on a cat: the front of the thigh
      vec2 s = vec2(p.z, cy); float hq = s.y - .52; inkLine = max(inkLine, inked(s.x + .100 + 1.5*hq*hq, .0062*smoothstep(.15, .02, abs(hq)), fwidth(s.x)*.6 + 1e-5)*.85*thigh*smoothstep(.6, .3, n.z));
    }
    if(head < .5 && uBodyC.z > 1.16 && uTailC.w < 1.5 && p.y > .6) for(int i=0;i<2;i++){ // there is more cat than neck: two rolls of it (long fur hides them)
      float w = .165 - .045*float(i); inkLine = max(inkLine, inked(p.z - .205 - .088*float(i) - 1.3*p.x*p.x, .0068*smoothstep(w, w*.4, abs(p.x)), px)*smoothstep(.25, .5, n.y)*.8);
    }
    if(head < .5 && p.y < .16*uCatK.y && toes > .5){ // toes and beans
      vec2 c0 = p.z > -.05 ? uPaws.xy : uPaws.zw; float k = uCatK.y; vec2 t = vec2(p.x*side - c0.x, p.z - c0.y - .05*k)/k; // paw space, z forward
      inkLine = max(inkLine, inked(abs(t.x) - .034 - .10*max(.10 - t.y, 0.), .0058*smoothstep(.030, .100, t.y), px/k)*step(.03, t.y)*smoothstep(-.35, -.2, n.y)*smoothstep(.140*k, .110*k, p.y));
      if(n.y < (vPart.z > .5 ? -.7 : -.05)){ // on cardboard only where it is truly the sole
        vec2 u = t - vec2(0., -.012); float pad = smin_(ell(u - vec2(0., .012), vec2(.046, .032)), smin_(ell(u - vec2(-.026, -.018), vec2(.026,.022)), ell(u - vec2(.026, -.018), vec2(.026,.022)), .02), .02);
        float toe = min(ell(u - vec2(sign(u.x)*.0225, .083), vec2(.0175, .0235)), ell(u - vec2(sign(u.x)*.060, .058), vec2(.0165, .0225)));
        float bean = in_(min(pad, toe), px/k); c = mix(c, uCBean, bean); c += .10*bean*smoothstep(.02, -.01, length(u - vec2(-.012, .022)) - .010);
      }
    }
  } else if(kind == 1){ // ears: vPart.y = across (front -1..1, back 1..3), vPart.z = up
    float acr = vPart.y; if(acr < 1. && acr > -1.){
      float pz = vPart.z/.88, pink = abs(acr) - .74*(1. - pz*pz*pz), iw = max(fwidth(pink), 1e-4); // a pointed arch
      vec3 ic = mix(uCEar, uCEar*vec3(.80,.62,.66), smoothstep(.55, .0, vPart.z)); c = mix(c, ic, in_(pink, iw));
      if(uWith.y > .5){ vec2 fq = vec2(acr + .95, vPart.z - .04); float fa = atan(fq.y*1.5, fq.x)*2.9 + .15*sin(fq.x*7.), ff = abs(fract(fa) - .5)*2.; // light fur fanning out from the inner corner
      float tuft = length(fq*vec2(.62, 1.)) - (.38 + .14*hash11(floor(fa) + 7.) + .10*smoothstep(1.4, .4, fq.x))*(1. - .62*pow(ff, 1.4)); c = mix(c, mix(uCBelly, uCBase, .15), in_(tuft, iw)*in_(pink-.05, iw)); }
      id += .10*step(pink, 0.);
    }
  } else if(kind == 2){ c = uCNose; spec = .8; c = mix(c*.72, c, smoothstep(-.9, -.1, vPart.z)); glow *= 0.; }
  else if(kind == 3){ // inside of the mouth
    float r = length(vPart.yz); c = vec3(.30, .05, .09); vec2 t = vPart.yz - vec2(0., .16); float tg = ell(t, vec2(.58, .66)); c = mix(c, vec3(.96, .42, .46), in_(tg, .04)); c = mix(c, vec3(.80,.28,.34), in_(abs(t.x) - .03, .03)*step(t.y, .35)*in_(tg, .04)); glow = c*.30*step(r, .915); c = mix(c, uCBelly, smoothstep(.90, .93, r)); }
  else if(kind == 4){ c = uCInk; ink = 0.; ndlBias = .6; glow *= 0.; }
  else if(kind == 5){ c = vec3(1., .97, .90); ndlBias = .5; glow *= 0.; }
  else if(kind == 6){ c = mix(vec3(1., .47, .52), vec3(.86, .30, .38), max(in_(abs(vPart.y) - .10, .08)*step(vPart.z, .75), smoothstep(.45, .2, vPart.z))); spec = .7; glow *= 0.; }
  if(uFx.x > .001){ // soaked: darker, combed into clumps, with beads of water running down
    float cl = head > .5 ? noise3(vec3(atan(h.y+.05, h.x)*17., length(h.xy)*7., h.z*6.)) : mix(noise3(p*vec3(62.,62.,9.)), noise3(p*vec3(62.,9.,62.)), max(leg, smoothstep(.35, .0, abs(n.y)))); cl = smoothstep(.30, .66, cl); c = mix(c, c*(c*.55 + .38), uFx.x*.9); c *= 1. - .24*uFx.x*(1.-cl); spec = max(spec, .55*uFx.x);
    vec2 dq = vec2(atan(p.x, p.z + .1)*5., p.y*5.5 + uTime*(.5 + .5*hash11(floor(atan(p.x, p.z + .1)*5.)))), di = floor(dq), dg = fract(dq) - .5; float dr = hash21(di + 5.);
    float dl = length((dg - vec2((dr - .5)*.5, 0.))*vec2(1., .62 + .3*step(0., dg.y))) - .13; if(dr > .55 && kind == 0){ float dm = in_(dl*.18, px)*uFx.x*smoothstep(.70, .40, n.y); c = mix(c, c*1.25 + .10, dm); glow += .85*dm*in_((length(dg - vec2((dr-.5)*.5 - .05, .07)) - .045)*.18, px); } }
  if(uFx.y > .001 && kind < 2){ // golden tuna: molten gold with a light sweeping over it
    vec3 R = reflect(-V, N); float e = R.y + .2*sin(R.x*4. + uTime*4.); vec3 g = mix(vec3(.52, .17, .01), vec3(.98, .50, .03), smoothstep(-.55, -.15, e)); g = mix(g, vec3(1., .74, .16), smoothstep(.10, .20, e)); g = mix(g, vec3(1., .95, .66), smoothstep(.46, .52, e)*smoothstep(.80, .72, e)); c = mix(c, g, uFx.y*.86);
    float sw = smoothstep(.16, .0, abs(fract(p.z*.55 + p.y*.35 - uTime*1.1) - .5)); glow += (vec3(1., .72, .25)*sw*.75 + g*.05)*uFx.y; spec = max(spec, uFx.y*.8); }
  #ifdef CEL
  if(uWith.x > .5 && kind < 2){ // black fur is told by the glossy shapes on it, cut like the tips of hair
    float k = dot(N, normalize(uSunDir*.55 + V*.55 + vec3(0., .5, 0.))), z = p.x*8.5 + p.z*(head > .5 ? 3. : 11.) + .6*noise(p.xz*6.), tooth = abs(fract(z) - .5)*2.*(.5 + .5*hash11(floor(z) + 3.)), e = max(fwidth(k), .004)*.8, at = .862 + .075*tooth;
    c = mix(c, c + uCSheen*.22 + .035, smoothstep(at - e, at + e, k)*smoothstep(.02, .006, px)); }
  else
  #endif
  if(uWith.x > .5 && kind < 2){ float fr = 1. - max(dot(N, V), 0.); glow += uCSheen*(.34*fr*fr*fr)*(1. - smoothstep(.03, .12, luma(c))); } // black cats need a little light along the edge to stay readable
  c = mix(c, inkC, inkLine); glow *= 1. - inkLine;
  if(uBoxed > .001 && kind != 1 && head > .5){ if(kind == 4 || kind == 0 && h.y > .284) discard; c = mix(c, c*.10 + vec3(.012, .006, .022), uBoxed); glow *= 1. - uBoxed; rim *= 1. - uBoxed; spec *= 1. - uBoxed; }
  if(kind == 0 && vPart.z < -.01 && vPart.z > -1.5) ink = mix(1., .42, smoothstep(.15, .85, -vPart.z)); // locks of fur are drawn with a lighter hand, or a mane turns into a thicket
  albedo = c * (1. + (albedo.g/max(uColor.g, .001) - 1.)*.6*brushy); emissive = glow;
  id = clamp(.5 + id*clamp(1.2/dist, .0, .32), .01, .99);
${GHOST}${SHADE}}`;

export interface CoatUniforms extends Record<string, THREE.IUniform> {
  uCatK: { value: THREE.Vector4 }; // size, paw scale, blush (animate .z: 0 none .. 1.5 very), snout
  uFx: { value: THREE.Vector4 }; // wet, golden tuna, ghost, shade: shared by everything the cat wears; set by the status layer
  uBoxed: { value: number };
  uMouth: { value: THREE.Vector2 }; // x = open, follows the jaw bone by itself (CatVisual.settle); y = tongue out, 0..1, for the animator
}

export interface Coat {
  material: THREE.ShaderMaterial;
  /** The same shader without colour: a ghost puts down its depth first, so that no leg shines through another. */
  veil: THREE.ShaderMaterial;
  uniforms: CoatUniforms;
}

const col = (h: string) => new THREE.Color(h);
/** Black fur plays by rules of its own. */
const dark = (look: CatLook): boolean => luma(col(look.coat.base)) < 0.06;
/** Two halves, two cats: with a third colour. */
const chimera = (look: CatLook): boolean => look.coat.pattern === 'bicolor' && !!look.coat.third;
/** What tells the shaders of two coats apart. The rest is paint. */
export const weave = (look: CatLook): string => look.coat.pattern + chimera(look);
/** What a coat may have or not have, and still be the same shader: the rules for black fur, fluff in the ears, a scar. */
const extras = (look: CatLook, v = new THREE.Vector3()): THREE.Vector3 => v.set(+(dark(look) && look.coat.pattern !== 'cosmic'), +(look.fluff > 0.02), +!!look.scar);
/** Fur of another colour in small places. */
const marks = (look: CatLook, to = PATCHES.map(() => new THREE.Vector4())): THREE.Vector4[] => { PATCHES.forEach((m, i) => { const on = look.quirks?.includes(m), c = col(on ? patchOf(look, m) : '#ffffff'); to[i].set(c.r, c.g, c.b, on ? 1 : 0); }); return to; };
/** How well one sees it blush. */
export const blush = (look: CatLook): number => (dark(look) ? 0.2 : look.coat.pattern === 'mitted' ? 0.3 : 1);

const colours = (look: CatLook): Record<string, THREE.Color> => {
  const k = look.coat, black = dark(look), belly = k.belly ?? k.base, nose = col(look.nose);
  return {
    uCBase: col(k.base), uCSecond: col(k.second), uCThird: col(k.third ?? k.second), uCBelly: col(belly), uCSocks: col(k.socks ?? belly), uCNose: nose,
    uCEar: k.pattern === 'costume' ? col('#c97b52') : black ? nose.clone().lerp(col(k.second), 0.35) : col('#f59a9a'), uCInk: col(k.pattern === 'costume' ? '#1f2c45' : black ? '#120d1c' : '#3a1f2b'),
    uCBean: black ? nose.clone().lerp(col('#ff9fb0'), 0.35) : nose.clone().lerp(col('#ffb3b3'), 0.4), uCSheen: col(k.base).lerp(col('#8f86ff'), 0.45),
  };
};
const shine = (look: CatLook): number => 0.25 + 0.75 * Math.min(1, luma(col(look.coat.base)) * 2.2);
/** New colours for a coat of the same `weave`. */
export function dye(coat: Coat, look: CatLook): void { const c = colours(look); for (const k in c) (coat.uniforms[k].value as THREE.Color).copy(c[k]); extras(look, coat.uniforms.uWith.value as THREE.Vector3); marks(look, coat.uniforms.uPatches.value as THREE.Vector4[]); coat.material.uniforms.uRim.value = shine(look); }

export function createCoat(look: CatLook, a: Anatomy): Coat {
  const k = look.coat, J = a.joints, pat = chimera(look) ? CHIMERA : PATTERNS[k.pattern];
  const uniforms: CoatUniforms = {
    ...Object.fromEntries(Object.entries(colours(look)).map(([name, value]) => [name, { value }])),
    uHeadC: { value: new THREE.Vector4(a.head[0], a.head[1], a.head[2], a.headK) },
    uBodyC: { value: new THREE.Vector4(a.trunkY - 0.23 * a.girth, a.trunkY + 0.245 * a.girth, a.width, look.legs) },
    uTailC: { value: new THREE.Vector4(a.tailRoot[1], a.tailRoot[2], a.tailLen, look.tailFluff) },
    uPaws: { value: new THREE.Vector4(J.toesFL[0], J.toesFL[2], J.toesBL[0], J.toesBL[2]) },
    uCatK: { value: new THREE.Vector4(look.size, a.paw, blush(look), look.snout) }, uWith: { value: extras(look) }, uPatches: { value: marks(look) },
    uFx: { value: new THREE.Vector4() }, uSoak: { value: new THREE.Vector2(Math.min(0.6, Math.max(0, 0.24 + 0.42 * (look.tailFluff - 1))), 0.008 + 0.040 * look.fluff) }, uBoxed: { value: 0 }, uMouth: { value: new THREE.Vector2() },
  };
  const make = () => createToonMaterial({
    name: `coat-${k.pattern}`, cel: 'fur', color: '#ffffff', ids: true, uniforms, rim: shine(look), spec: 0,
    vertexPars: 'in vec4 aPart; in vec4 aLock; out vec4 vPart; uniform vec2 uMouth, uSoak; uniform vec4 uFx, uCatK, uTailC;', vertexHook: 'vPart = aPart; if(aPart.x < .5 && aPart.z < 0. && aPart.z > -1.5) vObj += aLock.xyz*aPart.z*uCatK.x; /* a lock has one colour, that of the skin it grows from: it is what frays the edges of stripes and patches */ if(aPart.x > 4.5) transformed += aLock.xyz*(aPart.x > 5.5 ? uMouth.y : uMouth.x);' + CLING, worldHook: LOCKS, fragmentPars: PARS + (pat.pars ?? ''), surfaceHook: HOOK(pat),
  });
  const veil = make(); veil.colorWrite = false;
  return { material: make(), veil, uniforms };
}

const luma = (c: THREE.Color) => c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722;
