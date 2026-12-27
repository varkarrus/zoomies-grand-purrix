// The inker. Every solid thing leaves its normal, outline id and ink strength in one picture and its depth in another (see infoMaterial).
// Two passes make drawn lines of them:
//
//   EDGE_FRAG  asks of every pair of neighbouring pixels what kind of line belongs between them. Contours (one thing in front of another) go into xy as
//              arrows pointing away from the nearer thing; how much of any line there is goes into zw, for edges met going sideways and going up.
//   INK_FRAG   draws. The edges are blurred with a small round brush; for a straight edge the length of the blurred arrow falls off like a bell
//              curve, whatever way the edge runs, so it tells how far away the edge is to a fraction of a pixel. Lines are cut out of that: even and
//              smooth where the edge is a staircase, closed over gaps of a pixel, and pointed where an edge ends, like a pen stroke. On something
//              thinner than the pen the arrows of both sides cancel out, so it gets one fine line instead of two fat ones.
import * as THREE from 'three';
import { GLSL_NOISE_TABLE, GLSL_OCT } from './shaderlib.ts';

/** Depth to distance. uCam = near, far, tan(fovx / 2), tan(fovy / 2); uShift = how far the frustum is off centre. */
export const DEPTH_LIB = /* glsl */ `
uniform highp sampler2D tDepth; uniform vec4 uCam; uniform vec2 uShift;
float distOf(float d){ return (uCam.x*uCam.y)/(uCam.y - d*(uCam.y-uCam.x)); }
float viewDist(vec2 uv){ return distOf(textureLod(tDepth, uv, 0.).r); }
vec3 viewPos(vec2 uv, float z){ return vec3((uv*2.-1.+uShift)*uCam.zw*z, -z); }
`;

/** The ink channel, whether or not racers wear bright outlines (then ink lives in its lower half, and marks above it). */
export const INK_OF = 'float inkOf(float w){ return uMarks > 0. ? (w > .515 ? 1. : w*2.) : w; }';

export const EDGE_FRAG = /* glsl */ `
uniform sampler2D tInfo; uniform float uMarks; uniform vec4 uInkB; uniform vec2 uInkFade;
${DEPTH_LIB}${GLSL_OCT}${INK_OF}
struct Px { float d, z; vec3 n; float id, ink; };
Px at(int x, int y){
  ivec2 p = clamp(ivec2(gl_FragCoord.xy) + ivec2(x,y), ivec2(0), textureSize(tInfo, 0) - 1);
  vec4 i = texelFetch(tInfo, p, 0); float d = texelFetch(tDepth, p, 0).r; return Px(d, distOf(d), octDecode(i.xy), i.z, inkOf(i.w));
}
/**
 * How far b is behind a or the other way round, k pixels further on; aa and bb are their neighbours on the far sides. Depth values are linear across
 * anything flat, so each side can foretell the other. Only a true step surprises both sides, in opposite ways: no floor seen from the side, no fold and
 * no round belly does that. On a floor seen almost from the side even a slight fold looks like a step; so a step has to be more than half a pixel high.
 * And between two steps a level shelf comes as a surprise to both sides, too; so no step can be higher than the pixels are apart.
 */
float stepOf(Px aa, Px a, Px b, Px bb, float k){
  float s1 = a.d - aa.d, s2 = b.d - bb.d, e1 = b.d - a.d - k*s1, e2 = a.d - b.d - k*s2;
  return max(min(.5*(abs(e1 - e2) - abs(e1 + e2)), abs(b.d - a.d)) - .6*min(abs(s1), abs(s2)), 0.)*a.z*b.z*(uCam.y - uCam.x)/(uCam.x*uCam.y)*uInkB.x;
}
/** What a step is worth: a contour (with a sign: + if a is in front), and any line at all. */
vec2 contour(Px a, Px b, float gap){
  float side = a.d < b.d ? 1. : -1., z = min(a.z, b.z), ink = min((side > 0. ? a.ink : b.ink)*4., 1.); if(ink <= 0. || z > uInkFade.y) return vec2(0.);
  float wide = smoothstep(.05 + .008*z, .22 + .025*z, gap); return vec2(side*wide, max(wide, min(gap/(.024 + .004*z), 1.)))*ink;
}
float apart(float a, float b){ float d = abs(a - b); return min(d, 1. - d); } // ids go round in a circle
/** Folds and seams between a and b. */
float crease(Px aa, Px a, Px b, Px bb){
  float ink = min(min(a.ink, b.ink)*4., 1.); if(ink <= 0. || min(a.z, b.z) > uInkFade.x*1.6) return 0.;
  float seam = apart(a.id, b.id) - min(apart(aa.id, a.id), apart(b.id, bb.id)); // a slow drift of ids over a skin is no seam
  // What turns steadily is round, not folded; and a sliver of side wall that is one pixel wide counts once, not on both its sides.
  float turn = length(a.n - b.n), back = min(length(a.n - bb.n), length(aa.n - b.n));
  turn = max(.5*(turn + min(turn, back)) - min(length(aa.n - a.n), length(b.n - bb.n)), 0.);
  return min(max(turn*1.35*uInkB.y, step(.0059, seam)*uInkB.z), 1.)*ink;
}
/** Tips of blades and whiskers fall apart into loose dots. A pixel with less than two neighbours of its own kind is no part of any line. */
float whole(ivec2 p, float id){
  int n = -1; for(int i = 0; i < 9; i++) if(apart(texelFetch(tInfo, ivec2(gl_FragCoord.xy) + p + ivec2(i%3 - 1, i/3 - 1), 0).z, id) < .0059) n++;
  return n > 1 ? 1. : 0.;
}
bool other(Px a, Px b){ return apart(a.id, b.id) > .0059; }
/**
 * A road that twists is made of flat pieces, and seen from low down they hide a little of each other. That is no contour: its normals are nearly alike on
 * both sides of the gap (quite alike means stairs) and hardly change on either side, and measured across the surface the step is a low one.
 */
float facet(Px aa, Px a, Px b, Px bb, float gap){
  float turn = length(a.n - b.n); if(gap <= 0. || turn > .16 || other(a, b) || length(aa.n - a.n) + length(b.n - bb.n) > .05) return 0.;
  float high = gap*abs(dot(a.d < b.d ? a.n : b.n, viewPos(gl_FragCoord.xy/vec2(textureSize(tInfo, 0)), 1.)));
  return smoothstep(.16, .10, turn)*max(smoothstep(.004, .008, turn)*smoothstep(.32, .2, high), smoothstep(.06, .03, high));
}
/** What pixel c sees between its neighbours l and r. */
vec2 across(Px ll, Px l, Px c, Px r, Px rr, ivec2 dir){
  float s1 = stepOf(ll, l, c, r, 1.), s2 = stepOf(l, c, r, rr, 1.), s = stepOf(ll, l, r, rr, 2.);
  // Every contour runs between two pixels and counts half for either of them, wherever the depth of c lies. Only a sliver of side wall that is
  // caught half way down the step has it all to itself.
  float real = 1. - facet(ll, l, r, rr, max(s, max(s1, s2))); vec2 e = contour(l, r, s)*(1. - .5*min(max(s1, s2)/max(s, 1e-6), 1.))*real;
  float f1 = max(contour(l, c, s1).y*real, crease(ll, l, c, r)), f2 = max(contour(c, r, s2).y*real, crease(l, c, r, rr)); if(e.y + f1 + f2 <= 0.) return e;
  bool a = other(l, c), b = other(c, r); float w1 = a && other(ll, l) ? whole(-dir, l.id) : 1., w2 = b && other(r, rr) ? whole(dir, r.id) : 1.;
  if(a && b) f1 *= whole(ivec2(0), c.id), f2 *= whole(ivec2(0), c.id);
  e *= w1*w2; return vec2(e.x, max(e.y, .5*(f1*w1 + f2*w2)));
}
void main(){
  o = vec4(128./255., 128./255., 0., 0.);
  Px c = at(0,0), l = at(-1,0), r = at(1,0), d = at(0,-1), u = at(0,1);
  if(max(max(c.ink, max(l.ink, r.ink)), max(d.ink, u.ink)) <= 0.) return;
  vec2 x = across(at(-2,0), l, c, r, at(2,0), ivec2(1,0)), y = across(at(0,-2), d, c, u, at(0,2), ivec2(0,1));
  o += vec4(x.x*127./255., y.x*127./255., x.y, y.y);
}`;

export const INK_FRAG = /* glsl */ `
uniform sampler2D tColor, tInfo, tAO, tEdge; uniform vec2 uRes; uniform float uPx, uTime;
uniform vec3 uInkColor, uFogColor; uniform vec4 uFog;
uniform vec4 uInkA; // width, strength, wobble, boil
uniform vec4 uInkB; // depth, normal, id, glow
uniform vec4 uPen;  // half widths of the heaviest contour and fine line, size of the brush (all in pixels), level of the edge map that fits it
uniform vec4 uBell; // for contours and fine lines: how wide the bell curve is and what makes its top 1
uniform vec4 uCelB; // the animated look: how bold racers are drawn, glow, film, streaks
uniform vec3 uCelC; // size of the brush, how much a line swells, light along the edge
uniform vec2 uInkFade, uSun; // uSun: towards the light, on the screen
uniform float uAoStrength; uniform vec3 uAoColor; uniform float uMarks; uniform vec3 uMarkColors[9];
${DEPTH_LIB}${GLSL_NOISE_TABLE}${INK_OF}
float markOf(float w){ float m = floor((w*255. - 222.)/4. + .5); return m > .5 ? m : 0.; }
/** A line of a given half width around the place where s is 1. Below a pixel and a half it gets paler instead of thinner, or it would break up. */
float stroke(float s, float w, float sigma){
  float d2 = -2.*sigma*sigma*log(clamp(s, .002, 1.)); return w > .75 ? clamp(w + .5 - sqrt(d2), 0., 1.) : max(w, 0.)/.75*exp(-d2/.72);
}
void main(){
  vec3 col = texture(tColor, vUv).rgb; vec4 here = texture(tInfo, vUv);
  #ifdef CEL
  if(uAoStrength > 0. && here.w > 0. && inkOf(here.w) < .92) col *= mix(vec3(1.), mix(uAoColor, vec3(1.), .3 + .7*smoothstep(.52, .60, texture(tAO, vUv).r)), uAoStrength); else // in corners lies one more tone, with an edge. Not on a cel
  #endif
  if(uAoStrength > 0. && (here.w > 0. || here.z > 0.)) col *= mix(vec3(1.), mix(uAoColor, vec3(1.), smoothstep(.25,.95, texture(tAO, vUv).r)), uAoStrength);
  #ifdef CEL
  if(uCelC.z > 0. && inkOf(here.w) > .92){ // light along the edge that looks to the sun, as wide on a cat far off as on one close by. Only where something further away begins: a back goes on as it came
    float z = viewDist(vUv), d0 = textureLod(tDepth, vUv, 0.).r, k = (uCam.y - uCam.x)/(uCam.x*uCam.y)*z*z, open = 0., sun = smoothstep(.997, .999, texture(tColor, vUv).a); vec2 to = normalize(uSun + vec2(0., .35))/uRes*uCelC.z*11.*uPx*mix(.7, 1., sun)*mix(1., .55, smoothstep(12., 60., z));
    for(int i = 0; i < 3; i++){ vec2 off = to*(.82 + .16*float(i)); float a = textureLod(tDepth, vUv + off, 0.).r - d0, b = d0 - textureLod(tDepth, vUv - off, 0.).r; open += step(.26 + .03*z, min(a - b, a)*k); }
    col = mix(col, mix(max(col*1.7, vec3(.13, .14, .27)), vec3(1.10, 1.06, 1.) + col*.2, sun), open/3.*smoothstep(200., 90., z));
  }
  #endif
  // most of a picture is nowhere near a line, as a coarse level of the edge map knows
  if(uInkA.y > 0. && dot(textureLod(tEdge, vUv, uPen.w + 3.6).zw, vec2(1.)) > 0.){
    // the hand: a slow sway and a little tremor, drawn anew a few times a second
    vec2 fp = vUv*uRes/uPx; float seed = floor(uTime*uInkA.w)*17.31;
    vec2 sway = vec2(noise(fp/62. + seed), noise(fp/62. + 40. + seed)) - .5, tremor = vec2(noise(fp/19. + seed), noise(fp/19. + 70. + seed)) - .5;
    vec2 uv = vUv + (sway*1.7 + tremor*.6)*uInkA.z*uPx/uRes, t = uPen.z/uRes; vec4 a = vec4(0.), b = vec4(0.);
    for(int i = 0; i < 4; i++) a += textureLod(tEdge, uv + vec2((i & 1)*2 - 1, (i & 2) - 1)*.566*t, uPen.w);
    for(int i = 0; i < 8; i++){ float an = float(i)*.7853982 + .3926991; b += textureLod(tEdge, uv + vec2(cos(an), sin(an))*1.9*t, uPen.w); }
    vec2 away = ((a.xy + b.xy*.55)*255. - 128.*8.4)/127.; float wide = length(away)*uBell.y, fine = length(a.zw)*uBell.w;
    #ifdef CEL
    float over = 0.; if(fine < .5){ // a quick hand does not stop dead at a corner: long lines that run straight up or straight across go a little further
      vec2 on = (5. + 5.*noise(fp/40.))*uPx/uRes, up = vec2(0., on.y); on.y = 0.; float lv = uPen.w;
      vec4 l1 = textureLod(tEdge, uv - on, lv), l2 = textureLod(tEdge, uv - on*3., lv), r1 = textureLod(tEdge, uv + on, lv), r2 = textureLod(tEdge, uv + on*3., lv), d1 = textureLod(tEdge, uv - up, lv), d2 = textureLod(tEdge, uv - up*3., lv), u1 = textureLod(tEdge, uv + up, lv), u2 = textureLod(tEdge, uv + up*3., lv);
      vec4 go = vec4(min(l1.w, l2.w) - r2.w*2., min(r1.w, r2.w) - l2.w*2., min(d1.z, d2.z) - u2.z*2., min(u1.z, u2.z) - d2.z*2.); over = 9.*uBell.w*max(max(go.x, go.y), max(go.z, go.w));
      if(over > .04) for(int i = 0; i < 4; i++) over *= step(inkOf(textureLod(tInfo, uv + (i < 2 ? on : up)*(float(i & 1)*4. - 2.), 0.).w), .92); /* but not off a cat: fur has no corners */ }
    if(max(max(wide, fine), over) > .04){
    #else
    if(max(wide, fine) > .04){
    #endif
      vec2 q = 1.6*t, at = vUv; float z = viewDist(vUv), behind = z; // the nearest thing around owns the line
      float lit = luma(col);
      for(int i = 0; i < 4; i++){
        vec2 p = vUv + vec2((i & 1)*2 - 1, (i & 2) - 1)*q; float zp = viewDist(p); behind = max(behind, zp); if(zp < z){ z = zp; at = p; } lit = max(lit, luma(textureLod(tColor, p, 0.).rgb));
      }
      #ifdef CEL
      float ink_ = inkOf(texture(tInfo, at).w), actor = step(.92, ink_), press = mix(1., .42 + 1.25*smoothstep(.15, .85, noise(fp/70. + 9. + .16*sin(seed))), uCelC.y*mix(1., clamp(16./z, .25, 1.), actor))*mix(.4, 1., ink_)*mix(mix(1., .42, smoothstep(20., 100., z)), mix(1., uCelB.x, min(1., 14./z))*sqrt(min(1., 16./z))/clamp(uPx*1.25, .55, 1.) /* bolder in a small window */, actor); fine = max(fine, over*(1. - actor)); // strokes of a brush that swell and taper, at nearly the same places in every drawing: a line that is thick now and thin then flickers. The heavy ones belong to whoever plays a part, as long as they are not wider than a small cat far off, and the town in the distance is only hinted at
      #else
      float ink_ = inkOf(texture(tInfo, at).w), press = (.82 + .36*noise(fp/85. + 9.))*mix(.4, 1., ink_); // the hand presses now more, now less
      #endif
      // where lines crowd, a good inker holds back
      vec2 near = textureLod(tEdge, uv, uPen.w + 2.5).zw, around = textureLod(tEdge, uv, uPen.w + 4.).zw;
      press *= 1. - .55*smoothstep(.2, .56, max(near.x + near.y, (around.x + around.y)*1.3)*uPen.z)
        #ifdef CEL
        *(1. - .8*actor) // long fur is all edges, and a white Persian needs her outline most of all
        #endif
        ;
      // A contour is heavier the further back the background is, heaviest against the sky, and on the side that is turned away from the light. Far lines
      // are thinner, and fine ones leave the picture first.
      float heavy = (.74 + .34*smoothstep(.2 + .02*z, 3. + .3*z, behind - z))*(1. - .24*dot(away/max(length(away), .01), uSun));
      wide = stroke(wide, uPen.x*press*heavy*pow(min(1., 14./z), .36)*smoothstep(uInkFade.y, uInkFade.x, z), uBell.x);
      fine = stroke(fine, uPen.y*press*pow(min(1., 12./z), .3)*smoothstep(uInkFade.x*1.6, uInkFade.x*.5, z), uBell.z);
      float mist = clamp((z - uFog.x)/max(uFog.y - uFog.x, .01), 0., 1.); mist = min(1. - (1. - mist)*(1. - mist), uFog.z);
      // contours are nearly pure ink; fine lines, and all lines on leaves, take on a dark shade of their owner
      vec3 own = texture(tColor, at).rgb, ink = uInkB.w > 0. ? uInkColor*(1. + uInkB.w) : mix(uInkColor, own*.24, mix(.8, mix(.5, .25, wide), smoothstep(.3, .8, ink_)));
      #ifdef CEL
      if(uInkB.w <= 0.){ // coloured lines: a deep shade of what they run along, darker round the cast. The scenery is painted, a line there is a pencil that skips
        float l = luma(own); vec3 deep = max(mix(vec3(l), own, 1.5), 0.)*mix(.20, .13, actor); ink = mix(uInkColor, deep, mix(.72, .5, actor));
        fine *= mix(smoothstep(.30, .46, noise(fp/9. + seed) + .25*noise(fp/31.)), 1., max(actor, smoothstep(26., 8., z)));
      }
      #endif
      // In the middle of something black no black line will show. An inker leaves such lines open, in a light shade of what is there. (Racers have their own light.)
      if(lit < .017 && ink_ < .9 && luma(ink) < .04){
        for(int i = 0; i < 4; i++) lit = max(lit, luma(textureLod(tColor, vUv + vec2(i < 2 ? i*2 - 1 : 0, i < 2 ? 0 : i*2 - 5)*9.*uPx/uRes, 0.).rgb));
        ink = mix(ink, mix(vec3(1.), own/max(max(own.r, max(own.g, own.b)), 1e-4), .85)*.17, smoothstep(.017, .010, lit));
      }
      col = mix(col, mix(ink, uFogColor, mist*.75), min(max(wide, fine)*uInkA.y, 1.));
    }
  }
  if(uMarks > 0.){ // a bright band just outside every racer
    float own = markOf(here.w), z0 = viewDist(vUv), best = 0., hits = 0.;
    for(int i=0;i<16;i++){
      float a = float(i)*.3926991; vec2 u1 = vUv + vec2(cos(a), sin(a))*(i % 2 == 0 ? 1.5 : 3.4)*uPx/uRes; float m = markOf(texture(tInfo, u1).w);
      if(m > 0. && m != own && viewDist(u1) < z0 + .15){ best = m; hits += 1.; }
    }
    col = mix(col, uMarkColors[int(best)], clamp(hits/3., 0., 1.));
  }
  o = vec4(col, 1.);
}`;

/** Sets the pens for lines of a style's `width` in a picture with `px` pixels per 1080p pixel. The numbers for the brush are measured, not derived. */
export function setPens(width: number, px: number, pen: THREE.Vector4, bell: THREE.Vector4): void {
  const k = Math.max(0.5, px), s = Math.min(k, 1), big = Math.max(k, 1); // the brush cannot get smaller than the pixels it is made of
  pen.set(width * 1.05 * px, width * 0.42 * px, k, Math.log2(big));
  bell.set((0.36 + s) * big, (0.114 + 0.276 * s) * big, (0.56 + 0.36 * s) * big, (0.339 + 0.22 * s) * big);
}
