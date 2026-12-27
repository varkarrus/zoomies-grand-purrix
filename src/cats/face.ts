// The eyes: two slightly bulging patches that hug the head, drawn entirely by a shader so that lids, pupils and moods are
// crisp at any size. Where a lid covers the eye the patch is simply cut away and the real fur underneath shows.
import * as THREE from 'three';
import type { CatLook, V3 } from '../core/types.ts';
import { createToonMaterial } from '../gfx/toon.ts';
import { GHOST } from './kit.ts';
import { vadd, vcross, vnorm, type CatBody } from './mesh.ts';
import { REGION } from './sdf.ts';

/** How far the patch reaches beyond the open eye, in eye units: room for lashes and closed-eye arcs. */
const REACH = 1.42;

export interface EyeShape { x: number; y: number; w: number; h: number; slant: number; almond: number }

/** Placement and shape of the left eye in head units. Round-faced cats get rounder eyes, slender cats almond ones. */
export function eyeShape(look: CatLook): EyeShape {
  if (look.quirks?.includes('biped')) return { x: 0.128, y: 0.010, w: 0.084, h: 0.063, slant: 0.16, almond: 0.90 };
  const slender = Math.min(1, Math.max(0, (1.1 - look.chonk) / 0.28)), flat = Math.min(1, Math.max(0, (1 - look.snout) / 0.4));
  return { x: 0.142 + 0.008 * flat, y: 0.000 - 0.008 * flat, w: 0.086 + 0.006 * flat, h: 0.097 - 0.010 * slender + 0.004 * flat, slant: 0.10 + 0.20 * slender, almond: 0.35 + 0.55 * slender };
}

/** Both eyes as one geometry, relative to the head bone (`rest` = where that sits in the bind pose). Kept with the body. */
export function eyeGeometry(look: CatLook, body: CatBody, rest: THREE.Vector3): THREE.BufferGeometry {
  const have = body.fitted.get('eyes'); if (have) return have.geometry;
  const { anatomy: a, field: f } = body, H = a.headK, e = eyeShape(look), n = 12, pos: number[] = [], nrm: number[] = [], eye: number[] = [], idx: number[] = [], skull = f.inRegion(REGION.head), m = skull.length;
  const front = f.raycast(vadd(a.head, [e.x * H, e.y * H, H]), [0, 0, -1], 0, 4, skull) ?? vadd(a.head, [e.x * H, e.y * H, 0.25 * H]);
  const g: V3 = [0, 0, 0]; f.normal(front[0], front[1], front[2], 0.05, g, skull, m);
  // look mostly forward, a little along the curve of the face
  const fwd = vnorm([g[0] * 0.72, g[1] * 0.35 + 0.02, g[2]]), right = vnorm(vcross([0, 1, 0], fwd)), up = vcross(fwd, right);
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const u = (i / n * 2 - 1) * REACH, v = (j / n * 2 - 1) * REACH, r2 = Math.min(1, (u * u + v * v) / (1.25 * 1.25));
    const o = vadd(vadd(vadd(front, right, u * e.w * H), up, v * e.h * H), fwd, 0.25 * H);
    const hit = f.raycast(o, [-fwd[0], -fwd[1], -fwd[2]], 0, 4, skull) ?? vadd(o, fwd, -0.25 * H), p = vadd(hit, fwd, (0.004 + 0.020 * (1 - r2)) * H);
    f.normal(hit[0], hit[1], hit[2], 0.04, g, skull, m);
    pos.push(...p); nrm.push(...vnorm(vadd(vadd(g, right, u * 0.35), up, v * 0.35))); eye.push(u, v, 1);
  }
  const each = pos.length; for (let i = 0; i < each; i += 3) { pos.push(-pos[i], pos[i + 1], pos[i + 2]); nrm.push(-nrm[i], nrm[i + 1], nrm[i + 2]); eye.push(eye[i], eye[i + 1], -1); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, q = p + 1, r = p + n + 2, s = p + n + 1, o = each / 3; idx.push(p, q, r, p, r, s, o + p, o + r, o + q, o + p, o + s, o + r); }
  const P = Float32Array.from(pos, (v, i) => v * look.size - rest.getComponent(i % 3)), out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nrm), 3));
  out.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); out.setAttribute('aEye', new THREE.BufferAttribute(new Float32Array(eye), 3)); out.setIndex(idx);
  out.computeBoundingSphere(); body.fitted.set('eyes', { geometry: out });
  return out;
}

/** What the animator plays with. x = left eye, y = right eye where there are two values. */
export interface EyeUniforms extends Record<string, THREE.IUniform> {
  uBlink: { value: THREE.Vector2 }; // 0 open .. 1 closed
  uHappy: { value: number }; // 0..1 lower lids push up; closed eyes become ^ ^
  uAngry: { value: number }; // -1 worried .. 1 furious
  uSleepy: { value: number }; // 0..1 heavy lids
  uWide: { value: number }; // 0..1 startled: bigger opening
  uPupil: { value: number }; // 0 slit .. 1 huge
  uGaze: { value: THREE.Vector2 }; // -1..1, +x = toward the cat's left, +y = up
  uEyeFx: { value: number }; // 0 none, 1 dizzy spiral, 2 hearts, 3 stars, 4 crosses
}

const PARS = /* glsl */ `
in vec3 vEye;
uniform vec4 uFx; uniform vec3 uIrisL, uIrisR, uEyeInk; uniform vec2 uBlink, uGaze, uEyeForm, uLid; uniform float uHappy, uAngry, uSleepy, uWide, uPupil, uEyeFx, uLash, uLiner, uSmile;
/** Signed distance-ish to the visible part of the eye; x = -1 is the corner by the nose, +1 the outer one. */
float eyeEdge(vec2 e, float blink){
  float happy = max(uHappy, uSmile);
  float x = clamp(e.x, -1.1, 1.1), tilt = uEyeForm.x*x*(.5 + .5*abs(x)); vec2 q = vec2(e.x, e.y - tilt);
  float d = mix(length(q) - 1., max(length(q + vec2(0., .222)), length(q - vec2(0., .222))) - 1.122, uEyeForm.y);
  float top = mix(1.4, .06 + .06*x, uSleepy); // heavy lid
  top = min(top, uAngry > 0. ? mix(1.5, .40 + .52*x, uAngry) : mix(1.5, .50 - .44*x, -uAngry));
  float bot = mix(-1.5, -.34 + .24*(1.-x*x), uHappy); // a smile pushes the lower lid up
  float shut = mix(-.30 - .24*(1.-x*x), -.10 + .60*(1.-x*x), happy) + tilt;
  float b = smoothstep(0., 1., blink); top = mix(min(top, 1.1), shut, b); bot = mix(max(bot, -1.1), shut, b);
  return max(d, max(e.y - top, bot - e.y));
}
float dash(vec2 p, vec2 a, vec2 b, float wa, float wb){ vec2 q = p-a, d = b-a; float t = clamp(dot(q,d)/dot(d,d), 0., 1.); return length(q - d*t) - mix(wa, wb, t); }
`;

const HOOK = /* glsl */ `
{
  float sd = vEye.z; vec2 e = vEye.xy/(1. + .10*uWide); float blink = sd > 0. ? uBlink.x : uBlink.y;
  blink = max(blink, uSmile*(1. - smoothstep(.25, .6, uWide))*step(uEyeFx, .5)); // painted shut in a smile until something really startles it
  #ifdef GOOGLY
  e *= sd > 0. ? .96 : 1.20; // no two googly eyes are the same size
  #endif
  float d = eyeEdge(e, blink); const float E = .02;
  vec2 gd = vec2(eyeEdge(e + vec2(E,0.), blink) - eyeEdge(e - vec2(E,0.), blink), eyeEdge(e + vec2(0.,E), blink) - eyeEdge(e - vec2(0.,E), blink))/(2.*E);
  d /= max(length(gd), .75); float w = length(fwidth(e))*.55, shut = smoothstep(.6, 1., blink);
  // ink: heavy along the upper lid, a soft hairline below (a full ring of black makes a cat stare), thin at the corners; a short point toward the nose and a flick outward
  float upper = smoothstep(-.35, .50, e.y - uEyeForm.x*e.x - mix(0., -.5, shut)), lw = mix(mix(.024, .115, upper), .085, shut)*mix(1., smoothstep(1.12, .55, abs(e.x)), .30 + .5*shut);
  #ifdef HUMAN
  lw *= .62;
  #endif
  float line = abs(d - lw*.4) - lw;
  float tl = uEyeForm.x*.9, make = 1e3; float open = 1. - shut;
  { // liner: a wing at the outer corner and a point toward the nose; lashes along the outer half. Never inside the opening
    float x = 1e3; if(uLiner > 0.){ x = dash(e, vec2(.90, .16 + tl), vec2(1.40, .44 + tl*1.5), .155, .0); x = min(x, dash(e, vec2(-.94, -.12 - tl), vec2(-1.36, -.46 - tl), .115, .0)); }
    if(uLash > 0.) for(int i=0;i<3;i++){ float a = .26 + .36*float(i); vec2 u = vec2(cos(a), sin(a)); x = min(x, dash(e, u*.98 + vec2(0., tl*.5*u.x), u*(1.36 - .05*float(i)) + vec2(.10, .08 + tl*.7*u.x), .100, .0)); }
    make = max(x, -d - .02) + shut; line = min(line, make); }
  float inkA = smoothstep(w, -w, line)*(1. - .40*(1. - upper)*open), inside = smoothstep(w, -w, d);
  #ifdef HUMAN
  { float cr = abs(e.y - (mix(1.12, .86, max(uSleepy*.6, blink)) - .52*e.x*e.x + uEyeForm.x*e.x)) - .012 - .016*smoothstep(-.9, .4, e.x); cr = max(cr, abs(e.x + .02) - .88); inkA = max(inkA, smoothstep(w, -w, cr)*.62*(1. - inside)); // the fold over the lid
    float wg = dash(e, vec2(.86, .10 + tl), vec2(1.24, .30 + tl*1.2), .075, .0); inkA = max(inkA, smoothstep(w, -w, max(wg, -d))); }
  #endif
  alpha = max(inkA, inside); if(alpha < .02) discard;
  vec3 iris = sd > 0. ? uIrisL : uIrisR; vec2 g = e - vec2(uGaze.x*sd*.26, uGaze.y*.20 - .02);
  float r = length(g*vec2(1.,.94)); vec3 c = mix(iris*1.30 + .08, iris*.50, smoothstep(-.80, .75, e.y)); // lit from below, shaded by the lid
  c = mix(c, iris*.42, smoothstep(.74, 1.02, r)*smoothstep(-1.1, .1, g.y)); // limbal ring
  { float an = atan(g.y, g.x); float ray = noise(vec2(an*7., 3.))*.6 + noise(vec2(an*17., 9.))*.4; c *= 1. + (ray-.5)*.35*smoothstep(.2,.5,r)*smoothstep(1.,.7,r); }
  #ifdef HUMAN
  if(uEyeFx < .5){ // white all round, a brown disc in the middle of it: nobody looks less like a cat
    vec2 g3 = e - vec2(uGaze.x*sd*.56, uGaze.y*.26 + .02); g3.y *= .80; float r3 = length(g3), R3 = .52, P3 = mix(.15, .27, uPupil); c = mix(vec3(.99, .97, .94), vec3(.80, .85, .92), smoothstep(.0, .85, e.y)); c = mix(c, vec3(.93, .74, .70), .55*smoothstep(-.60, -1., e.x));
    float an3 = atan(g3.y, g3.x), ray3 = noise(vec2(an3*6., 3.))*.6 + noise(vec2(an3*15., 9.))*.4; vec3 ir = mix(iris*1.75, iris*.62, smoothstep(-.42, .34, g3.y))*(1. + (ray3 - .5)*.5*smoothstep(.16, .30, r3)); ir = mix(ir, iris*.34, smoothstep(R3 - .13, R3 - .01, r3)); ir = mix(ir, vec3(.035, .022, .030), smoothstep(w, -w, r3 - P3));
    c = mix(c, ir, smoothstep(w, -w, r3 - R3)); vec2 q3 = vec2(g3.x*sd, g3.y); c = mix(c, vec3(1.08), max(smoothstep(w, -w, length((q3 - vec2(-.17, .17))/vec2(1., 1.15)) - .115), smoothstep(w, -w, length(q3 - vec2(.17, -.20)) - .050)*.8));
  } else
  #endif
  #ifdef GOOGLY
  if(uEyeFx < .5){ // a white plastic dome with a loose black disc in it: gravity wins
    vec2 g2 = e - vec2(uGaze.x*sd*.34, uGaze.y*.34 - .20); float R = mix(.30, .56, uPupil); c = mix(vec3(.98, .98, .94), vec3(.80, .84, .90), smoothstep(.55, 1., length(e - vec2(-.12*sd, .16))));
    c = mix(c, c*.72, smoothstep(R + .16, R - .02, length(g2 - vec2(.03*sd, -.05)))); c = mix(c, vec3(.05, .04, .06), smoothstep(w, -w, length(g2) - R)); c = mix(c, vec3(.32, .31, .36), smoothstep(w, -w, abs(length(g2 - vec2(-.02*sd, .03)) - R*.72) - .02)*step(0., g2.y)*.8);
  } else
  #endif
  if(uEyeFx < .5){
    // the pupil: a slit with pointed ends that swells into a big soft oval
    float hw = mix(.09, .76, uPupil), hh = mix(.82, .77, uPupil), k = (hh*hh - hw*hw)/(2.*hw), R = hw + k;
    float slit = length(vec2(abs(g.x) + max(k, 0.), g.y)) - R, oval = (length(g/vec2(hw, hh)) - 1.)*min(hw, hh);
    float pd = mix(slit, oval, smoothstep(.15, .5, uPupil));
    c = mix(c, vec3(.045, .025, .075) + iris*.16*smoothstep(-.05, -.75, g.y), smoothstep(w, -w, pd));
  } else {
    vec3 fc = vec3(.045,.025,.075); float sh = 1e3;
    if(uEyeFx < 1.5){ c = vec3(1.,.98,.92); float a = atan(e.y, e.x)*sd + uTime*7.; float rr = length(e); sh = abs(fract(rr*1.9 - a/6.2831853) - .5)*.52 - .085; sh = max(sh, rr - .92); }
    else if(uEyeFx < 2.5){ vec2 q = vec2(abs(e.x), e.y + .62)/(1.30 + .10*sin(uTime*8.)); fc = vec3(1.,.18,.38); c = vec3(1.,.88,.90);
      sh = q.x + q.y > 1. ? length(q - vec2(.25,.75)) - .3535 : sqrt(min(dot(q - vec2(0.,1.), q - vec2(0.,1.)), dot(q - .5*max(q.x+q.y,0.), q - .5*max(q.x+q.y,0.))))*sign(q.x - q.y); }
    else if(uEyeFx < 3.5){ float a = atan(e.x, e.y) + sin(uTime*3.)*.2; float s = 6.2831853/5.; a = mod(a + s*.5, s) - s*.5; vec2 q = length(e)*vec2(sin(abs(a)), cos(a)); fc = vec3(1.,.82,.18); c = vec3(.30,.13,.45);
      vec2 tip = vec2(0., .84), val = .36*vec2(sin(s*.5), cos(s*.5)), n2 = normalize(vec2(tip.y - val.y, val.x)); sh = dot(q - tip, n2); }
    else { vec2 q = abs(e*vec2(1.,.9)); c = vec3(1.,.98,.92); sh = abs(q.x - q.y)*.707 - .12; sh = max(sh, max(q.x,q.y) - .62); }
    c = mix(c, fc, smoothstep(w, -w, sh));
  }
  c *= 1. - .42*smoothstep(-.34, .0, d)*smoothstep(-.1, .6, e.y); // shadow of the upper lid
  { vec2 q = vec2(e.x*sd, e.y) - uGaze*.10; // catch-lights, on the same side in both eyes
    float a = (length((q - vec2(-.30, .34))/vec2(.27, .31)) - 1.)*.29, b = length(q - vec2(.31, -.44)) - .125;
    float hl = max(smoothstep(w, -w, a), smoothstep(w, -w, b)*.85)*(uEyeFx < .5 || uEyeFx > 1.5 && uEyeFx < 3.5 ? 1. : 0.);
    #ifdef HUMAN
    if(uEyeFx < .5) hl = 0.;
    #endif
    c = mix(c, vec3(1.08), hl); }
  vec3 amb = mix(uAmbGround, uAmbSky, .6) + uSunColor*.75; float lit = mix(1., clamp(luma(amb)*1.05, .35, 1.1), .6);
  c = mix(uEyeInk, c*lit, inside*(1. - inkA));
  c = mix(c, (iris*.95 + .16)*lit, smoothstep(w, -w, line + lw*.45)*shut*(sd > 0. ? uLid.x : uLid.y)); // dark fur swallows ink: there a shut eye is drawn in light
  if(max(uLiner, uLash) > 1.5) c = mix(c, (iris*.62 + .07)*lit, smoothstep(w, -w, make + .025)*(sd > 0. ? uLid.x : uLid.y)); // and so is make-up that somebody has ticked
  albedo = c; ink = step(.5, alpha); id = .93; N = normalize(mix(N, V, .5));
${GHOST}}`;

/** How much light a shut eye needs to be seen on the fur around it; x for the cat's left eye, y for the right one. */
function lidLight(look: CatLook): THREE.Vector2 {
  const k = look.coat, p = k.pattern, left = p === 'points' || p === 'calico' ? k.second : p === 'tortie' ? k.third ?? k.base : k.base, right = p === 'points' || p === 'tortie' || p === 'bicolor' && k.third ? k.second : k.base;
  const on = (hex: string) => { const c = new THREE.Color(hex); return 1 - THREE.MathUtils.smoothstep(c.r * 0.21 + c.g * 0.72 + c.b * 0.07, 0.035, 0.10); };
  return new THREE.Vector2(on(left), on(right));
}

/** Everything about a face that is only paint. */
export function makeUp(u: EyeUniforms, look: CatLook, own: boolean): void {
  const has = (q: 'lashes' | 'liner' | 'smile') => (look.quirks?.includes(q) ? 1 : 0), ink = own ? 2 : 1; // the cast wears black, whatever its fur
  u.uIrisL.value.set(look.eyes.left); u.uIrisR.value.set(look.eyes.right ?? look.eyes.left); u.uLid.value.copy(lidLight(look)); u.uLash.value = has('lashes') * ink; u.uLiner.value = has('liner') * ink; u.uSmile.value = has('smile');
}

export function createEyeMaterial(look: CatLook, fx: { value: THREE.Vector4 }, own: boolean): { material: THREE.ShaderMaterial; uniforms: EyeUniforms } {
  const e = eyeShape(look), googly = look.quirks?.includes('googly') ?? false;
  const uniforms: EyeUniforms = {
    uFx: fx,
    uIrisL: { value: new THREE.Color() }, uIrisR: { value: new THREE.Color() }, uEyeInk: { value: new THREE.Color(look.quirks?.includes('biped') ? '#231a26' : '#2b1626') },
    uBlink: { value: new THREE.Vector2() }, uHappy: { value: 0 }, uAngry: { value: look.eyes.angry ?? 0 }, uSleepy: { value: look.eyes.sleepy ?? 0 }, uWide: { value: 0 },
    uPupil: { value: 0.68 }, uGaze: { value: new THREE.Vector2() }, uEyeFx: { value: 0 }, uEyeForm: { value: googly ? new THREE.Vector2() : new THREE.Vector2(e.slant, e.almond) },
    uLid: { value: new THREE.Vector2() }, uLash: { value: 0 }, uLiner: { value: 0 }, uSmile: { value: 0 },
  };
  makeUp(uniforms, look, own);
  const material = createToonMaterial({ name: 'cat-eyes', shade: 'unlit', color: '#ffffff', uniforms, defines: googly ? { GOOGLY: 1 } : look.quirks?.includes('biped') ? { HUMAN: 1 } : {}, vertexPars: 'in vec3 aEye; out vec3 vEye;', vertexHook: 'vEye = aEye;', fragmentPars: PARS, surfaceHook: HOOK });
  material.blending = THREE.CustomBlending; // solid, yet its edge melts into the fur: smooth lids on every machine, with or without MSAA
  return { material, uniforms };
}
