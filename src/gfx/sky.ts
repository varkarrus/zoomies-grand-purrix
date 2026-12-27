// The painted sky dome: gradient, clouds, stars, sun / moon / enormous cat's eye, plus a custom GLSL hook.
import * as THREE from 'three';
import { GLSL_NOISE } from './shaderlib.ts';
import { G } from './toon.ts';
import type { StyleSpec } from '../core/types.ts';

const VERT = /* glsl */ `out vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; gl_Position.z = p.w*.999999; }`;

/** Many small stars, and a few big ones with four points. They hang in the cells of a grid; big ones too far off the dome would be cut by the walls of theirs. */
const STARS = /* glsl */ `float px = length(fwidth(dir)); if(y > -.12) for(int big = 0; big < 2; big++){
    vec3 p = dir*(big == 0 ? 90. : 21.), id = floor(p); float h = hash31(id + float(big)*7.); if(h < 1. - (big == 0 ? .055 : .07)*uStarAmt) continue;
    vec3 at = id + .5 + (vec3(fract(h*913.), fract(h*2129.), fract(h*4243.)) - .5)*.4, off = p - at; if(big == 1 && abs(length(at) - 21.) > .2) continue; float r = fract(h*5857.), beat = uTime*(1. + 3.*fract(h*9176.)) + h*4000., tw = 1. - uTwinkle*.6*(.5 + .5*sin(beat));
    float s; if(big == 0){ float w = .10 + .20*r, wide = max(w, px*95.); s = smoothstep(wide, wide*.3, length(off))*w*w/(wide*wide); } // never smaller than a pixel, but paler: it must not flicker
    else { vec3 e = normalize(vec3(-dir.z, 0., dir.x) + 1e-4), u = cross(e, dir); vec2 q = abs(vec2(dot(off, e), dot(off, u)))/(.09 + .10*r); s = smoothstep(1.05, .75, pow(q.x + 1e-4, .55) + pow(q.y + 1e-4, .55)) + .5*smoothstep(.5, .0, length(q)); }
    col += uStar*mix(vec3(1.12, .92, .76), vec3(.82, .94, 1.14), fract(h*3701.))*s*tw*smoothstep(-.1, .15, y);
  }`;

/** What every disc shares: a, how far from its middle; r, its size; q, the place on it in radii; m, inside or not. */
const disc = (paint: string): string => /* glsl */ `{
    float a = acos(clamp(dot(dir, uDiscDir.xyz), -1., 1.)), r = uDiscDir.w, x = max(a - r, 0.)/(r*.7 + .03);
    vec3 up = abs(uDiscDir.y) > .95 ? vec3(1,0,0) : vec3(0,1,0), tx = normalize(cross(uDiscDir.xyz, up)), ty = cross(tx, uDiscDir.xyz); vec2 q = vec2(dot(dir,tx), dot(dir,ty))/sin(r);
    // a close glow in its own colour, and two painted rings that borrow the colour of the sky, so that a night stays blue
    float brush = br*3.; col += mix(uDisc, uMid*2., smoothstep(0., 1.3, x))*uDiscGlow*(.45*exp(-x*2.6) + .035*(smoothstep(1.06, .98, x + brush) + smoothstep(2.35, 2.2, x + brush)));
    float l = length(q), m = dot(dir, uDiscDir.xyz) > 0. ? smoothstep(1., .985, l) : 0.; vec3 dc = uDisc;
    ${paint}
    col = mix(col, dc*(1. + uDiscGlow*.4), m); }`;
const DISC = {
  sun: disc('dc *= mix(1.12, .94, smoothstep(.2, 1., l));'),
  // the dark plains of this moon look like something
  moon: disc(`{ vec2 w = q + (vec2(noise(q*5.), noise(q*5. + 9.)) - .5)*.10; float paw = length((w - vec2(0., -.24))/vec2(.43, .34)) - 1.; vec2 t = vec2(abs(w.x), w.y);
      paw = min(paw, min(length((t - vec2(.17, .44))/vec2(.145, .20)) - 1., length((t - vec2(.50, .19))/vec2(.145, .19)) - 1.)); dc *= 1. - .22*smoothstep(.07, -.07, paw) - .07*smoothstep(.5, .6, noise(q*6. + 9.));
      dc *= 1. - .16*smoothstep(.25, 1.1, dot(q, vec2(.7, -.6))); }`),
  // an eye watches the night, and now and then it blinks
  cateye: disc(`{ float t = mod(uTime, 17.), lid = smoothstep(0., .12, t)*smoothstep(.34, .20, t); m *= smoothstep(.02, -.02, abs(q.y) - (1. - lid)*sqrt(max(1.0004 - q.x*q.x, 0.)));
      float fibre = noise(vec2(atan(q.y, abs(q.x))*11., l*1.8)); dc = mix(uDisc*1.16, uDisc*vec3(.86, .66, .40), smoothstep(.30, .95, l + (fibre - .5)*.35)); dc *= 1. - .10*step(.62, fibre)*smoothstep(.2, .4, l);
      dc = mix(dc, uDisc*vec3(.34, .20, .22), .8*smoothstep(.87, .95, l)); dc *= 1. - .22*smoothstep(.35, .9, q.y);
      dc = mix(dc, vec3(.02, .01, .05), smoothstep(.015, -.015, abs(q.x) - (.19 + .035*sin(uTime*.4))*(1. - q.y*q.y/.72)));
      dc += smoothstep(.17, .14, length(q - vec2(-.36, .40)))*1.4 + smoothstep(.075, .055, length(q - vec2(.30, -.36)))*.9; }`),
};

/**
 * Cumulus as a painter does them: a heap of balls on a flat base that dissolves into the haze, light on the side of the sun, one tone of shade
 * below. They stand in cells round the horizon, a row of big ones and a row of small ones higher up; whole cells close the circle without a seam.
 */
const CUMULUS = /* glsl */ `
uniform vec3 uSunward; uniform int uPuffs;
/** p = place relative to the middle of the base, in half widths. Returns how solid the cloud is there, and how light. */
vec2 heap(vec2 p, float seed, float tall, float side, float px){
  float bump = abs(noise(p*8. + seed)*2. - 1.)*.7 + abs(noise(p*19. + seed)*2. - 1.)*.3; // round bulges, sharp dents
  float d = 9., lit = 0., hit = 0.; vec2 L = normalize(vec2(side*.8, 1.)), wp = p + (vec2(noise(p*3. + seed), noise(p*3. + seed + 31.)) - .5)*.06;
  for(int i = 0; i < uPuffs; i++){ // from the front to the back: a row of small ones along the base, then bigger ones that rise above them, then the crown
    float k = float(i), h1 = hash11(seed + k*7.13), h2 = hash11(seed*1.7 + k*3.71), row = k < 7. ? 0. : k < 12. ? 1. : 2., n = row < .5 ? 7. : row < 1.5 ? 5. : 3.;
    float u = ((k - (row < .5 ? 0. : row < 1.5 ? 7. : 12.) + .5)/n*2. - 1.)*(.88 - .24*row) + (h1 - .5)*(.16 + .14*row), e = sqrt(max(1. - u*u, 0.));
    float r = (row < .5 ? .10 + .13*e : row < 1.5 ? .15 + .15*e : .17 + .09*e)*(.68 + .62*h2);
    vec2 q = wp - vec2(u, (row < .5 ? .03 + .08*h1 : row < 1.5 ? .02 + .24*e + .20*h1 : .20 + .30*e + .24*h1)*tall); float dist = length(q) - r - bump*.04;
    if(hit < .5 && dist < 0.){ hit = 1.; q /= r; lit = dot(q, L)*.6 + .2*sqrt(max(1. - dot(q, q), 0.)) - .35*smoothstep(.09, .0, row > .5 ? d : 1.); } // what is in front leaves a shade
    d = min(d, dist);
  }
  float body = smoothstep(px, -px, d)*smoothstep(-.02, .03 + .09*noise(vec2(p.x*5., seed)), p.y - .16*smoothstep(.5, 1.12, abs(p.x))); // the base is flat, rises a little to both ends, and dissolves into the haze
  return vec2(body, lit + (p.y - .30*tall)*2.1 + (noise(p*11. + seed) - .5)*.25); // the shade belongs to the whole heap, the puffs only give it a scalloped border
}
vec3 cumulus(vec3 col, vec3 dir, float an, float time){
  float el = asin(clamp(dir.y, -1., 1.));
  for(int row = 1; row >= 0; row--){
    float cells = row == 0 ? 10. : 14., w = 6.2831853/cells, a = (an + time*(row == 0 ? .6 : 1.))/w, at = floor(a);
    for(int j = -1; j <= 1; j++){
      float c = at + float(j), id = mod(c, cells) + float(row)*40. + 3.; if(hash11(id*1.37) > uCloudAmt*(row == 0 ? 1.5 : .95) + .05) continue;
      float h = hash11(id*2.91), half_ = w*(row == 0 ? .42 + .30*h : .24 + .24*h), base = row == 0 ? .035 + .05*hash11(id*5.3) : .40 + .34*hash11(id*4.7);
      float x = (a - c - .5 - (hash11(id*3.3) - .5)*.6)*w; vec2 p = vec2(x*cos(base), el - base)/half_; if(abs(p.x) > 1.25 || p.y < -.1 || p.y > 1.4) continue;
      float turn = x + (c + .5)*w - an, side = dot(uSunward.xz, vec2(-sin(an - turn), cos(an - turn)));
      vec2 k = heap(p, id*11.7, row == 0 ? .75 + .55*hash11(id*6.1) : .55, side, .0016/half_);
      vec3 paint = mix(mix(uCloudShade, uTop, .16), uCloud, .55*smoothstep(-.22, -.15, k.y) + .45*smoothstep(.10, .17, k.y)); if(row == 1) paint = mix(paint, uTop, .12);
      col = mix(col, mix(col, paint, row == 0 ? smoothstep(.0, .12, dir.y)*.3 + .7 : 1.), k.x);
    }
  }
  return col;
}`;

/**
 * The sky of a painted background: a deep blue laid on in broad strokes, and one enormous bank of cloud that towers out of the haze, cut out of three tones
 * with a hard edge: light, the shade of its own billows, and the haze at its foot. Higher up a few long brush strokes, dry at the end.
 */
const PAINTED = /* glsl */ `
/** Billows: how deep inside the nearest of many balls. x goes round the horizon in n cells. */
float billow(vec2 p, float n, float seed){ vec2 i = floor(p), f = p - i; float d = 9.; for(int y = -1; y <= 1; y++) for(int x = -1; x <= 1; x++){ vec2 g = vec2(x, y), h = hash22(vec2(mod(i.x + g.x, n), i.y + g.y) + seed); vec2 o = g + .2 + .6*h - f; d = min(d, length(o)/(.62 + .5*h.x)); } return 1. - d; }
/** How deep inside the bank a place is, and how much of that the big and the small billows do. */
vec3 bank(float an, float el, float turn, vec2 off){
  float u = an/6.2831853, x = fract(u + turn)*16. + off.x*2.546, y = el*2.546 + off.y*2.546, i = floor(x), f = x - i, k = f*f*(3. - 2.*f);
  float a = hash11(mod(i, 16.) + 3.), b = hash11(mod(i + 1., 16.) + 3.), tall = mix(a*a, b*b, k)*2.3*uCloudAmt + .16; // towers and gaps
  float big = billow(vec2(x, y)*1.5, 24., 5.)*.60 + billow(vec2(x, y)*4., 64., 9.)*.26, small = billow(vec2(x, y)*11., 176., 2.)*.10; return vec3((tall - y)*1.15 + big + small - .16, big, small);
}
vec3 painted(vec3 col, vec3 dir, float an, float time){
  float el = asin(clamp(dir.y, -1., 1.)); if(el < -.12) return col; an += 3.1415927;
  { // strokes of a wide brush in the blue
    float n = noise(vec2(an*3.5 + el*5., el*13. - an*1.2)), m = noise(vec2(an*9., el*40. - an*5.)); col *= 1. + (floor(n*4. + m*.8)/4. - .45)*.10*smoothstep(.02, .4, el)*smoothstep(0., .25, abs(an - 6.2831853)); }
  { // long dry strokes high up
    vec2 p = dir.xz/(dir.y + .28)*1.15 + vec2(time*1.5, 0.); p = mat2(.86, .5, -.5, .86)*p; float body = noise(vec2(p.x*.55, p.y*2.1)) , dry = noise(vec2(p.x*2.2, p.y*26.)), v = body + (dry - .5)*.38*smoothstep(.45, .75, body); float e = fwidth(v) + .01;
    col = mix(col, mix(uCloud, uMid, .30), smoothstep(.76 - e, .76 + e, v)*.55*smoothstep(.16, .5, dir.y)*smoothstep(.0, .3, uCloudAmt)); }
  if(uRays > 0.){ // wide flat rays go out from the sun, one tone lighter than the sky, and melt away on their way up
    vec3 s = uDiscDir.xyz, u = normalize(cross(s, vec3(0., 1., 0.))), v = cross(u, s); vec2 q = vec2(dot(dir, u), dot(dir, v)); float a = atan(q.y, q.x)/6.2831853*17. + .3, i = floor(a), f = abs(fract(a) - .5), wide = .16 + .13*hash11(mod(i, 17.) + 5.), w = fwidth(a) + .002; if(w > .5) w = .01;
    float reach = .75 + .5*hash11(mod(i, 17.) + 11.), far = acos(clamp(dot(dir, s), -1., 1.)); col = mix(col, mix(col, uCloud*1.05, .34), smoothstep(wide + w, wide - w, f)*smoothstep(reach, .10, far)*uRays); }
  float turn = time*.02; vec3 here = bank(an, el, turn, vec2(0.)); float d = here.x - 1.6*exp(-5.*max(length((dir - uDiscDir.xyz)*vec3(.62, 1., .62)) - uDiscDir.w, 0.)), /* the sun makes itself a hole */ e = max(fwidth(d), .004); if(d < -e || el > 1.05) return col;
  float side = dot(uSunward.xz, vec2(-dir.z, dir.x)); vec2 L = normalize(vec2(side + .001, max(uSunward.y, .2) + .45)); vec3 to = bank(an, el, turn, L*.05);
  float lit = here.y - to.y + (here.z - to.z)*.6, z = max(fwidth(lit), .006), rim = smoothstep(.20, .02, d); // every billow is light where it bulges towards the sun and has its shade on the other side
  vec3 shade = mix(uCloudShade, uCloud, .34), c = mix(shade, uCloud, smoothstep(-z, z, lit + .035 + rim*.12)); c = mix(uCloudShade, c, smoothstep(-z, z, lit + .115 + rim*.2)); c = mix(c, uCloud*1.10, smoothstep(-z, z, lit - .085));
  c = mix(c, uMid, smoothstep(.17, -.02, el)*.75); // the foot stands in the haze
  return mix(col, c, smoothstep(-e, e, d));
}`;

function frag(s: StyleSpec): string {
  const k = s.sky, c = k.clouds, st = k.stars, d = k.disc;
  return /* glsl */ `
precision highp float;
layout(location=0) out vec4 oColor;
in vec3 vDir; uniform float uTime;
uniform vec3 uTop, uMid, uBot, uCloud, uCloudShade, uStar, uDisc; uniform vec4 uDiscDir; uniform vec4 uWear; uniform float uDiscGlow, uCloudAmt, uCloudSpeed, uStarAmt, uTwinkle;
${GLSL_NOISE}${c && (c.style ?? 'puffy') === 'puffy' ? CUMULUS : c?.style === 'painted' ? `uniform vec3 uSunward; uniform float uRays;${PAINTED}` : ''}
// Noise round the horizon: the last stretch before the angle jumps from +pi to -pi fades over into what comes after the jump.
#define ROUND(F, an, k, o, v) mix(F(vec2((an)*(k) + (o), v)), F(vec2(((an) - 6.2831853)*(k) + (o), v)), smoothstep(2.1, 3.1415927, an))
vec3 sky(vec3 dir, vec3 base, float time){ ${k.glsl ?? 'return base;'} }
void main(){
  vec3 dir = normalize(vDir); float y = dir.y, an = atan(dir.z, dir.x);
  float br = (ROUND(fbm, an, 3., 0., y*9.) - .5)*.07; // brushy gradient
  vec3 col = y > 0. ? mix(uMid, uTop, smoothstep(0., .75, y + br)) : mix(uMid, uBot, smoothstep(0., -.35, y + br));
  ${st ? STARS : ''}
  ${d ? DISC[d.kind ?? 'sun'] : ''}
  ${c ? `{ float t = uTime*.004*uCloudSpeed; ${c.style === 'streaks'
    ? `float n = ROUND(fbm, an, 2.2, t*4., y*26.); float m = smoothstep(1.-uCloudAmt*.75, 1.05-uCloudAmt*.6, n + .25)*smoothstep(-.02,.1,y)*smoothstep(.95,.3,y); col = mix(col, mix(uCloudShade,uCloud, smoothstep(.45,.7,n)), m*.85);`
    : c.style === 'ukiyoe'
      ? `for(int i=0;i<3;i++){ float fi = float(i); float b = .10 + fi*.13; float w = .035 + .02*fi; float n = ROUND(noise, an, 2.6, t*(3.+fi*2.) + fi*9., fi); float hw = w*smoothstep(1.-uCloudAmt, 1.15-uCloudAmt*.8, n+.25); float m = smoothstep(.004,-.004, abs(y - b - .018*sin(an*5.+fi*2.)) - hw); col = mix(col, mix(uCloudShade, uCloud, smoothstep(-hw,hw,y-b)), m); }`
      : c.style === 'scribble'
        ? `vec2 p = dir.xz/(abs(y)+.25)*2.2 + t*6.; float n = noise(p*.8); float m = smoothstep(1.-uCloudAmt*.8, 1.02-uCloudAmt*.8, n+.12)*step(.02,y); float sc = abs(fract((p.x+p.y*.4)*5.+noise(p*3.))-.5)*2.; col = mix(col, uCloud, m*(.55+.45*step(.35,sc)));`
        : c.style === 'painted' ? 'col = painted(col, dir, an, t*2.5);' : `col = cumulus(col, dir, an, t*2.5);`}
  }` : ''}
  col = sky(dir, col, uTime);
  oColor = vec4(col, 1.);
}`;
}

export class Sky {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  constructor() {
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial());
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 1000; // after opaque things: early-z does the rest
    this.mesh.name = 'sky';
  }
  setStyle(s: StyleSpec): void {
    const old = this.mesh.material, k = s.sky, c = (h?: string) => new THREE.Color(h ?? '#ffffff'); const d = k.disc ? new THREE.Vector3(...k.disc.dir).normalize() : new THREE.Vector3(0, 1, 0);
    const fresh = new THREE.ShaderMaterial({
      name: 'sky', glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: frag(s), side: THREE.BackSide, depthWrite: false, depthFunc: THREE.LessEqualDepth,
      uniforms: {
        uTime: { value: 0 }, uWear: G.uWear, uTop: { value: c(k.top) }, uMid: { value: c(k.mid) }, uBot: { value: c(k.bottom) },
        uCloud: { value: c(k.clouds?.color) }, uCloudShade: { value: c(k.clouds?.shadow) }, uCloudAmt: { value: k.clouds?.amount ?? 0 }, uCloudSpeed: { value: k.clouds?.speed ?? 1 },
        uStar: { value: c(k.stars?.color) }, uStarAmt: { value: k.stars?.amount ?? 0 }, uTwinkle: { value: k.stars?.twinkle ?? 0.5 }, uSunward: { value: new THREE.Vector3(...s.sun.dir).normalize() }, uPuffs: { value: 15 },
        uDisc: { value: c(k.disc?.color) }, uDiscDir: { value: new THREE.Vector4(d.x, d.y, d.z, k.disc?.size ?? 0.06) }, uDiscGlow: { value: k.disc?.glow ?? 0.5 }, uRays: { value: s.cel?.rays ?? 0 },
      },
    });
    if (old.fragmentShader === fresh.fragmentShader) { Object.assign(old.uniforms, fresh.uniforms); return; } // other colours are no reason to translate a shader again
    old.dispose(); this.mesh.material = fresh;
  }
  update(_camPos: THREE.Vector3, _far: number, time: number): void { this.mesh.material.uniforms.uTime.value = time; }
  dispose(): void { this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
