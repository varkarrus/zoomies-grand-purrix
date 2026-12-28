// GLSL shared by every material and post pass.
import { GLSL_HATCH } from './hatch.ts';

export const GLSL_NOISE = /* glsl */ `
float hash11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float hash31(vec3 p3){ p3 = fract(p3 * .1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y) * p3.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash21(i), hash21(i+vec2(1,0)), f.x), mix(hash21(i+vec2(0,1)), hash21(i+vec2(1,1)), f.x), f.y); }
float noise3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(hash31(i), hash31(i+vec3(1,0,0)), f.x), mix(hash31(i+vec3(0,1,0)), hash31(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash31(i+vec3(0,0,1)), hash31(i+vec3(1,0,1)), f.x), mix(hash31(i+vec3(0,1,1)), hash31(i+vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*noise(p); p = p*2.03+17.1; a *= .5; } return s; }
float fbm3(vec3 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*noise3(p); p = p*2.03+17.1; a *= .5; } return s; }
vec3 hsv2rgb(vec3 c){ vec3 p = abs(fract(c.xxx + vec3(1., 2./3., 1./3.)) * 6. - 3.); return c.z * mix(vec3(1.), clamp(p - 1., 0., 1.), c.y); }
float luma(vec3 c){ return dot(c, vec3(.2126, .7152, .0722)); }
`;

/**
 * The same helpers for scene materials, with the random numbers read from a little table (uNoise) instead of computed. Direct3D
 * unrolls and inlines every noise call, so this halves the time a fur shader takes to translate. One texel holds the four corners of its cell.
 */
export const GLSL_NOISE_TABLE = /* glsl */ `
uniform sampler2D uNoise;
${GLSL_NOISE.slice(GLSL_NOISE.indexOf('float hash11('), GLSL_NOISE.indexOf('float noise(vec2 p)'))}
float noise(vec2 p){ vec2 i = floor(p), f = p - i; f = f*f*(3.-2.*f); vec4 c = texelFetch(uNoise, ivec2(i) & 255, 0); vec2 m = mix(c.xz, c.yw, f.x); return mix(m.x, m.y, f.y); }
float noise3(vec3 p){ vec3 i = floor(p), f = p - i; f = f*f*(3.-2.*f); ivec2 k = ivec2(i.xy) + int(i.z)*ivec2(37, 17);
  vec4 c = mix(texelFetch(uNoise, k & 255, 0), texelFetch(uNoise, (k + ivec2(37, 17)) & 255, 0), f.z); vec2 m = mix(c.xz, c.yw, f.x); return mix(m.x, m.y, f.y); }
${GLSL_NOISE.slice(GLSL_NOISE.indexOf('float fbm(vec2 p)'))}`;

/** The table behind GLSL_NOISE_TABLE: 256 x 256 RGBA, holding the values of hash21 at a cell's corners (00, 10, 01, 11). */
export function noiseTable(): Uint8Array {
  const fr = (x: number) => x - Math.floor(x), h = (x: number, y: number) => { let a = fr(x * 0.1031), b = fr(y * 0.1031), c = a; const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; return fr((a + b) * c); };
  const v = new Float32Array(65536), out = new Uint8Array(65536 * 4); for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) v[y * 256 + x] = h(x, y);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const o = (y * 256 + x) * 4, X = (x + 1) & 255, Y = ((y + 1) & 255) * 256; out[o] = v[y * 256 + x] * 255.99; out[o + 1] = v[y * 256 + X] * 255.99; out[o + 2] = v[Y + x] * 255.99; out[o + 3] = v[Y + X] * 255.99; }
  return out;
}

export const GLSL_OCT = /* glsl */ `
vec2 octEncode(vec3 n){ n /= (abs(n.x)+abs(n.y)+abs(n.z)); vec2 e = n.z >= 0. ? n.xy : (1.-abs(n.yx))*vec2(n.x>=0.?1.:-1., n.y>=0.?1.:-1.); return e*.5+.5; }
vec3 octDecode(vec2 e){ e = e*2.-1.; vec3 n = vec3(e, 1.-abs(e.x)-abs(e.y)); float t = max(-n.z, 0.); n.xy += vec2(n.x>=0.?-t:t, n.y>=0.?-t:t); return normalize(n); }
`;

export const MAX_LIGHTS = 12;

/**
 * What every lit material knows about the picture it is in (the values live in toon.ts, `G`). All of it lies in one block of GPU memory that is filled once per
 * view, or every draw call would have to bring two dozen values along. A vec3 takes the place of four numbers: a float after it fills the gap.
 */
export const GLOBALS = [
  ['mat4', 'uView'], ['mat4', 'uProj'], ['mat4', 'uShadowMat0'], ['mat4', 'uShadowMat1'], ['mat4', 'uShadowMat2'],
  ['vec4', 'uLightPos', MAX_LIGHTS], // xyz, radius
  ['vec3', 'uLightCol', MAX_LIGHTS],
  ['vec4', 'uShade'], // steps, softness, wobble, brush
  ['vec4', 'uHatch'], // kind, scale(px), strength, rim
  ['vec4', 'uFog'], // near, far, max, height
  ['vec4', 'uWear'], // the share of looks 1 to 4 (StyleSpec.looks) in this view
  ['vec3', 'uSunDir'], ['float', 'uTime'],
  ['vec3', 'uSunColor'], ['float', 'uPx'], // pixels per 1080p-pixel (uRes.y / 1080)
  ['vec3', 'uShadowColor'], ['float', 'uShadowStrength'],
  ['vec3', 'uAmbSky'], ['float', 'uShadowOn'],
  ['vec3', 'uAmbGround'], ['float', 'uFogHeightFade'],
  ['vec3', 'uRimColor'], ['float', 'uLightCount'],
  ['vec3', 'uFogColor'], ['float', 'uMarksOn'],
  ['vec3', 'uWind'], ['vec3', 'uEye'],
  ['vec2', 'uRes'], // render size of the current view in pixels
] as const satisfies readonly (readonly [type: 'mat4' | 'vec4' | 'vec3' | 'vec2' | 'float', name: string, count?: number])[];
/** More of the same, at the end of the block: only shaders made for the animated look (StyleSpec.cel) know about these. */
export const CEL_GLOBALS = [
  ['vec4', 'uCel'], // depth of the shade, gloss, brush, light along the edge
  ['vec3', 'uCelWorld'], ['float', 'uNow'], // uTime holds its drawings in this look, uNow does not
  ['vec3', 'uCelFur'], ['float', 'uCelDots'], ['vec3', 'uCelCloth'],
] as const satisfies readonly (readonly [type: 'vec4' | 'vec3' | 'float', name: string])[];
export const GLSL_GLOBALS = /* glsl */ `
layout(std140) uniform Globals {
${GLOBALS.map(([type, name, count]: readonly [string, string, number?]) => `  highp ${type} ${name}${count ? `[${count}]` : ''};`).join('\n')}
#ifdef CEL
${CEL_GLOBALS.map(([type, name]) => `  highp ${type} ${name};`).join('\n')}
#endif
};
uniform sampler2D uBrush;
uniform highp sampler2DShadow uShadow0, uShadow1, uShadow2;
// three.js would bring these along with every material
#define viewMatrix uView
#define projectionMatrix uProj
#define cameraPosition uEye
`;

/** Lighting model: art-directed cel shading. */
export const GLSL_LIGHTING = /* glsl */ `
// One look at a shadow map: nine samples that add up to a tent five texels wide, so edges come out round and not in steps. Each is compared with the depth that
// the surface itself has at that spot (G is how its triangle really lies): nothing shades itself, and things need no lifting that would tear them off their shadows.
float shadowIn(highp sampler2DShadow map, mat4 m, vec3 c, vec3 N, vec3 G, float off){
  vec3 across = vec3(m[0].x, m[1].x, m[2].x), deep = vec3(m[0].z, m[1].z, m[2].z), g = mat3(m)*G; float size = float(textureSize(map, 0).x), k = dot(deep, deep)/dot(across, across);
  vec2 slope = g.xy*k*sign(-g.z)/max(abs(g.z), 1e-9); slope *= min(1., 12.*sqrt(k)/max(length(slope), 1e-9));
  c += mat3(m)*N*((.15 + 1.3*length(cross(G, uSunDir)))/(size*length(across))); // a sample covers four texels, which lie at different depths on a slope: that much lifting is needed
  c.z -= off*length(deep);
  vec2 at = c.xy*size + .5, base = floor(at) - .5, f = fract(at);
  vec3 wx = vec3(4. - 3.*f.x, 7., 1. + 3.*f.x), wy = vec3(4. - 3.*f.y, 7., 1. + 3.*f.y);
  vec3 ox = base.x + vec3((3. - 2.*f.x)/wx.x - 2., (3. + f.x)/7., f.x/wx.z + 2.), oy = base.y + vec3((3. - 2.*f.y)/wy.x - 2., (3. + f.y)/7., f.y/wy.z + 2.);
  #define LOOK(x, y) textureLod(map, vec3(vec2(x, y)/size, c.z + dot(vec2(x, y)/size - c.xy, slope)), 0.)
  return (wy.x*dot(wx, vec3(LOOK(ox.x, oy.x), LOOK(ox.y, oy.x), LOOK(ox.z, oy.x))) + wy.y*dot(wx, vec3(LOOK(ox.x, oy.y), LOOK(ox.y, oy.y), LOOK(ox.z, oy.y)))
        + wy.z*dot(wx, vec3(LOOK(ox.x, oy.z), LOOK(ox.y, oy.z), LOOK(ox.z, oy.z))))/144.;
}
float within(vec3 c){ vec2 e = abs(c.xy - .5); return c.z < 1. ? 1. - smoothstep(.44, .49, max(e.x, e.y)) : 0.; }
float shadowAt(vec3 wp, vec3 N){
  if(uShadowOn < .5) return 1.;
  vec3 dx = dFdx(wp), dy = dFdy(wp), G = cross(dx, dy), c = (uShadowMat2*vec4(wp, 1.)).xyz; float len = length(G); G = len > 0. ? G/len : N;
  // Where the sun only grazes: a ball is made of flat pieces, and some of them already lie in the shade of the ball itself where it should still be lit. So the look
  // starts well off whatever bulges (area/turn is its radius). Not in a hollow or on a flat wall, light would come through its
  // rim. In the map such a wall is a sliver of one or two texels, which cannot tell light from shade: what the sun barely touches counts as shade.
  float toSun = dot(N, uSunDir), area = dot(dx, dx) + dot(dy, dy), turn = dot(dFdx(N), dx) + dot(dFdy(N), dy), off = 0., less = 0.;
  if(turn > .02*area){ float r = .5*area/turn; off = max(min(r, .08), min(r, 1.2)*(1. - smoothstep(0., .4, toSun))); } else less = 1. - smoothstep(.05, .2, toSun);
  float a = uShadowOn > 1.5 ? within(c) : 0., close = a > 0. ? shadowIn(uShadow2, uShadowMat2, c, N, G, off) : 1.; if(a >= 1.) return close - less;
  c = (uShadowMat0*vec4(wp, 1.)).xyz; float b = within(c), s = b > 0. ? shadowIn(uShadow0, uShadowMat0, c, N, G, off) : 1.;
  if(b < 1.){ c = (uShadowMat1*vec4(wp, 1.)).xyz; float f = within(c); s = mix(f > 0. ? mix(1., shadowIn(uShadow1, uShadowMat1, c, N, G, off), f) : 1., s, b); }
  return mix(s, close, a) - less; // no seam where one map hands over to the next
}
float band(float x, float steps, float soft){
  if(steps < .5) return clamp(x, 0., 1.);
  if(steps < 2.5) return smoothstep(.5 - soft, .5 + soft, x);
  return .5*smoothstep(.34 - soft, .34 + soft, x) + .5*smoothstep(.68 - soft, .68 + soft, x);
}
${GLSL_HATCH}
#ifdef RIDES
#define PAINTED vObj /* the brushwork along the edge of a shade belongs to the thing: read off the place where it is right now, it would boil on everything that walks by */
#else
#define PAINTED wp
#endif
#ifdef CEL
// The animated look (StyleSpec.cel). CEL says what is being painted: 1 the world, 2 fur, 3 cloth, 4 other things that move, 5 what has to be read.
// One pot of paint for the light, one for the shade, a hard highlight. The shade keeps its colour and gets more of it.
vec3 shadePaint(vec3 a){
  #if CEL == 2
  vec3 tint = mix(uCelFur, vec3(1.), .40*smoothstep(.35, .8, luma(a))); // a white cat in the shade stays paler than the road it runs on
  #elif CEL == 3
  vec3 tint = uCelCloth;
  #else
  vec3 tint = uCelWorld;
  #endif
  float hi = max(a.r, .02), warm = clamp((a.r - a.b)/hi, 0., 1.); tint = mix(tint, tint.brg*vec3(.96, 1.42, 1.04), warm*warm*(3. - 2.*warm)*.58); // yellow goes to orange and red to wine, only pale and cool paint takes the blue of the sky
  #if CEL == 1
  float grey = luma(uCelWorld), pink = smoothstep(.02, .10, (a.b - a.g)/hi)*smoothstep(.10, .30, (a.r - a.g)/hi), wood = smoothstep(.36, .54, warm)*smoothstep(1., .88, warm)*(1. - pink);
  tint = mix(tint, mix(vec3(grey), uCelWorld, .12)*vec3(1.50, 1.22, .98), wood*.8); // wood stays wood
  tint = mix(tint, mix(vec3(grey), uCelWorld, .30)*vec3(1.34, 1.24, 1.10), pink); a = mix(a, vec3(luma(a)), .20*pink); // and blossom pink, but softly
  float l = luma(a); a *= mix(1., .72 + .56*smoothstep(.10, .85, l), smoothstep(.05, .3, l)); // what is painted on a road has to show in the shade as well: there the light things are lighter and the dark ones darker
  #endif
  vec3 s = a*tint; return max(mix(vec3(luma(s)), s, 1. + uCel.x), 0.);
}
float gLit = 1.; // whether the sun gets here
float gGap = 0.; // set by the glsl of a paint: 1 where a roof of leaves has a gap and lets the sun through
/**
 * The edge of a cast shadow as a printer makes it: a row or two of dots, big ones first. They lie on the floor or the wall, not on the screen, and each is one
 * whole dot, because the shade is looked up round its middle. Three units up towards the sun: what is no taller than a cat gets none, or dots would boil round everybody who runs.
 */
float printed(vec3 wp, vec3 N, float foot, float bend){
  float fade = uCelDots*smoothstep(36., 22., distance(wp, uEye))*smoothstep(.22, .11, foot)*step(bend, .12); if(fade <= .01 || uShadowOn < .5) return 0.;
  const float cell = .44; const vec3 up = vec3(0., 1., 0.); vec3 h = abs(N.y) > .6 ? vec3(0.) : normalize(vec3(-N.z, 0., N.x)), a = h == vec3(0.) ? vec3(.7071, 0., .7071) : (h + up)*.7071, b = h == vec3(0.) ? vec3(-.7071, 0., .7071) : (up - h)*.7071;
  vec2 q = vec2(dot(wp, a), dot(wp, b))/cell, d = floor(q) + .5 - q; vec3 to = (a*d.x + b*d.y)*cell, mid = wp + to - N*dot(to, N) + N*.12 + uSunDir*3., c = (uShadowMat0*vec4(mid, 1.)).xyz; if(within(c) <= .5) return 0.;
  a -= N*dot(a, N); b -= N*dot(b, N); mat3 m = mat3(uShadowMat0); a = m*a*.62; b = m*b*.62; c.z -= .0006;
  float dim = 1. - .25*(textureLod(uShadow0, c + a, 0.) + textureLod(uShadow0, c - a, 0.) + textureLod(uShadow0, c + b, 0.) + textureLod(uShadow0, c - b, 0.)), r = min(.60*sqrt(dim), .47)*smoothstep(.04, .14, dim), w = foot/cell*.75 + .01;
  return smoothstep(r + w, r - w, length(d))*step(.01, r)*fade;
}
vec3 toonLight(vec3 albedo, vec3 N, vec3 V, vec3 wp, float spec, float rimAmt, float ndlBias){
  float bend = length(fwidth(N))/max(length(fwidth(wp)), 1e-5), sh = shadowAt(wp, N);
  #if CEL == 1
  if(gGap > 0. && uShadowOn > .5){ // leaves have gaps, cats have none: what still lies in the shade five units further up towards the sun is under a tree, anything else is somebody's own shadow
    vec4 up5 = vec4(wp + uSunDir*5., 1.); vec3 c = (uShadowMat0*up5).xyz, f = (uShadowMat1*up5).xyz; gGap *= 1. - (within(c) > .5 ? textureLod(uShadow0, c, 0.) : within(f) > 0. ? textureLod(uShadow1, f, 0.) : 0.);
  }
  #endif
  sh = max(sh, gGap);
  #if CEL == 1
  float wob = (texture(uBrush, wp.xz*.043 + wp.y*.031).a - .5)*uShade.z; vec3 hemi = mix(uAmbGround, uAmbSky, N.y*.5 + .5);
  #else
  float wob = 0.; vec3 hemi = mix(uAmbGround, uAmbSky, .62); // a cel is flat, whichever way it looks
  #endif
  float x = dot(N, uSunDir)*.5 + ndlBias + wob*.5, e = max(fwidth(x)*.8, .002), g = sh + wob*.5 - .5, k = clamp(fwidth(sh)*.8, .03, .4); // an edge is as sharp as the pixels allow
  float t = smoothstep(-e, e, x)*smoothstep(-k, k, g); vec3 lit = hemi + uSunColor; float bright = luma(lit);
  #if CEL == 1 && SHADE == 0 && !defined(LEAVES)
  { float foot = max(length(dFdx(wp)), length(dFdy(wp))); if(t > .02 && gGap < .5) t = min(t, 1. - printed(wp, N, foot, bend)); }
  #endif
  gLit = step(.5, t); vec3 dim_ = shadePaint(albedo);
  #if CEL == 2 || CEL == 3
  { float up = dot(N, normalize(uSunDir + vec3(0., .5, 0.))) - .28, w = max(fwidth(up), .004); up = smoothstep(-w, w, up); dim_ *= mix(.84, 1.16, up);
    #if CEL == 2
    dim_ += uCelFur*(1. - smoothstep(.02, .16, luma(albedo)))*.075*up;
    #endif
  } // two tones in the shade as well, or a cat under a roof is a cut-out
  #endif
  vec3 col = mix(dim_*bright, albedo*lit, t);
  vec3 from = vec3(0.), glow = vec3(0.);
  for(int i=0;i<int(uLightCount);i++){
    vec3 d = uLightPos[i].xyz - wp; float dist = length(d), r = uLightPos[i].w; if(dist >= r) continue;
    float a = 1. - dist/r; a *= a; d /= max(dist, .001); float v = a*max(dot(N, d)*.6 + .4, 0.), n = v*3. + wob; v = mix(v, (floor(n) + smoothstep(.42, .58, fract(n)))/3., .8);
    col += albedo*uLightCol[i]*v; glow += uLightCol[i]*a; from += d*(a*luma(uLightCol[i]));
  }
  // highlights are shapes: a blot on what is round, two slanting strokes on a pane
  vec3 pale = mix(albedo, vec3(1.), .72)*(uAmbSky + uSunColor)*1.12;
  if(spec > .001){
    float s = pow(max(dot(N, normalize(uSunDir + V)), 0.), mix(14., 60., spec)), w = max(fwidth(s), .01), blot = smoothstep(.5 - w, .5 + w, s)*smoothstep(.01, .05, bend);
    float q = ((wp.x + wp.z)*.62 + wp.y*.85 + dot(V, vec3(3.1, 1.2, -2.3)))/5.2, f = fract(q), z = max(fwidth(q), .004);
    float pane = (smoothstep(.12 - z, .12 + z, f)*smoothstep(.40 + z, .40 - z, f) + smoothstep(.48 - z, .48 + z, f)*smoothstep(.56 + z, .56 - z, f))
      #if CEL == 5
      *0.
      #endif
      *step(.45, hash11(floor(q)))*smoothstep(.35, .08, z)*smoothstep(.03, .01, bend)*(1. - abs(N.y))*.6;
    col = mix(col, pale, min((blot*(.4 + .6*t) + pane)*(.35 + spec)*uCel.y, 1.));
  }
  float fr = 1. - max(dot(N, V), 0.);
  #if CEL == 2
  { // a band of light with a jagged edge lies across fur, and black fur is blue where the sun is
    float dark = 1. - smoothstep(.02, .16, luma(albedo)); col += uCelFur*dark*.085*t;
    vec3 H = normalize(uSunDir*.7 + V*.55 + vec3(0., .35, 0.)), X = normalize(cross(H, vec3(0., 1., .02))), Y = cross(X, H); float u = dot(N, X), v = dot(N, Y) + u*u*1.15, teeth = abs(fract(u*7. + .3) - .5), w = max(fwidth(v), .003);
    float on = smoothstep(-w, w, v + .02 - teeth*.16)*smoothstep(w, -w, v - .19)*smoothstep(.46, .44, abs(u))*step(0., dot(N, H))*smoothstep(-.3, -.1, x + sh - 1.);
    col = mix(col, mix(albedo, mix(uCelFur, vec3(1.), .55), .34 + .16*dark)*max(bright, .8), on*uCel.y*step(.5, sh));
  }
  #endif
  #if CEL > 1
  #if CEL != 2
  { // light spills over the edge that faces the sun (on fur the inker does that)
    float side = dot(N, uSunDir), r = fr*(.62 + .38*side), w = max(fwidth(r), .01), at = 1. - .52*uCel.w; col = mix(col, max(col, mix(albedo, vec3(1.), .45)*uRimColor*bright*1.15), smoothstep(at - w, at + w, r)*smoothstep(-.1, .1, side)*min(rimAmt, 1.)*(.35 + .65*step(.5, sh)));
  }
  #endif
  #endif
  float lamp = length(from);
  if(lamp > .004){ from /= lamp; float side = dot(N, from); col += glow*smoothstep(.02, .12, bend)*smoothstep(.60, .64, fr*(.62 + .38*side))*smoothstep(-.05, .05, side)*(1. - .6*t)*rimAmt*(albedo*.6 + .3); }
  return col;
}
#else
vec3 toonLight(vec3 albedo, vec3 N, vec3 V, vec3 wp, float spec, float rimAmt, float ndlBias){
  float bend = length(fwidth(N))/max(length(fwidth(wp)), 1e-5); // one over the radius of a ball that is as round as this place
  float sh = shadowAt(wp, N);
  float wob = (texture(uBrush, PAINTED.xz*.043 + PAINTED.y*.031).a - .5) * uShade.z;
  float ndl = dot(N, uSunDir) * .5 + .5 + ndlBias;
  float t = band(ndl + wob*.5, uShade.x, uShade.y) * smoothstep(.35, .65, sh + wob*.4);
  vec3 hemi = mix(uAmbGround, uAmbSky, N.y*.5+.5);
  vec3 lit = hemi + uSunColor;
  vec3 shade = mix(lit, uShadowColor * luma(lit) * 1.15 + hemi*.25, uShadowStrength);
  float hat = hatchPattern(gl_FragCoord.xy, clamp(1. - t, 0., 1.)*.55, PAINTED, N) * uHatch.z * (1.-t);
  vec3 L = mix(shade, lit, t);
  vec3 col = albedo * L;
  col *= 1. - hat*.55;
  // point lights: soft-banded pools of colour. What reaches a place, and roughly from where, is kept for the edges and highlights below.
  vec3 from = vec3(0.), glow = vec3(0.);
  for(int i=0;i<int(uLightCount);i++){ // a bound only known at run time keeps the translator from unrolling it
    vec3 d = uLightPos[i].xyz - wp; float dist = length(d); float r = uLightPos[i].w; if(dist >= r) continue;
    float a = 1. - dist/r; a *= a; d /= max(dist, .001);
    float v = a*max(dot(N, d)*.6 + .4, 0.); v = mix(v, floor(v*5.+.5+wob)/5., .55*step(.5,uShade.x));
    col += albedo * uLightCol[i] * v; glow += uLightCol[i]*a; from += d*(a*luma(uLightCol[i]));
  }
  float fr = 1. - max(dot(N,V),0.);
  // cartoon highlight and rim: from the sun, and from the lamps where they are what one sees by
  if(spec > .001){ vec3 H = normalize(uSunDir + V); float s = pow(max(dot(N,H),0.), mix(18., 90., spec)); col += uSunColor * smoothstep(.45,.6,s + wob*.15) * spec * .75 * (.35+.65*t); }
  float rim = smoothstep(.62,.74, fr*(.55+.45*N.y)) * uHatch.w * rimAmt; col += uRimColor * rim * (.25 + .5*t) * (albedo*.6+.4);
  float lamp = length(from);
  if(lamp > .004){
    from /= lamp; glow *= 1. - .6*t; float side = dot(N, from);
    if(spec > .001) col += glow * smoothstep(.45,.6, pow(max(dot(N, normalize(from + V)),0.), mix(18., 90., spec)) + wob*.15) * spec * .9;
    // Edges light up only on what is round; a long wall seen from the side has no edge to light.
    col += glow * smoothstep(.02,.12,bend) * smoothstep(.50,.62, fr*(.62 + .38*side)) * smoothstep(-.25,.25,side) * rimAmt * (albedo*.6 + .3);
  }
  return col;
}
#endif
vec3 applyFog(vec3 col, vec3 wp, vec3 camPos){
  float d = distance(wp, camPos); float f = clamp((d - uFog.x)/max(uFog.y-uFog.x, .01), 0., 1.); f = 1.-(1.-f)*(1.-f);
  if(uFogHeightFade > 0.) f = max(f, clamp((uFog.w - wp.y)/uFogHeightFade, 0., 1.)*smoothstep(10., 60., d));
  return mix(col, uFogColor, min(f, uFog.z));
}
`;
