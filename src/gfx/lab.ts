// The darkroom: what the renderer does to a picture only while somebody is taking photographs. A lens that blurs what is not in focus, a lens that makes the
// nose the main character, and the films (films.ts). It exists while the camera is out and is thrown away with everything in it afterwards, so races neither
// draw nor compile any of this.
import * as THREE from 'three';
import { FILMS, type Film } from './films.ts';
import { DEPTH_LIB } from './ink.ts';
import { FXAA_FRAG, Pass } from './renderer.ts';
import { GLSL_NOISE } from './shaderlib.ts';

/** Blur sizes: how far (in 1080p pixels) something is spread, minus for what is nearer than the subject. */
const SIZE_FRAG = /* glsl */ `
uniform sampler2D tSrc; uniform vec4 uLens; uniform vec2 uRes; uniform float uPx, uTable; // uLens: distance, depth that stays sharp, blur far away, most blur
${DEPTH_LIB}
void main(){
  // a drawn line lies half on the thing it belongs to and half on what is behind it: the nearest neighbour decides, so outlines stay as sharp as their owners
  float z = viewDist(vUv); for(int i = 0; i < 8; i++){ float a = float(i)*.7854; z = min(z, viewDist(vUv + vec2(cos(a), sin(a))*2.1*uPx/uRes)); }
  float d = z - uLens.x, size = max(abs(d) - uLens.y, 0.)*sign(d)/z;
  if(uTable >= 0.){ float y = vUv.y - uTable; size = -smoothstep(.10, .55, abs(y))*1.6; } // a model on a table: sharp along one line, whatever is there
  o = vec4(min(texture(tSrc, vUv).rgb, vec3(24.)), clamp(size*uLens.z, -uLens.w, uLens.w));
}`;
/** Collects light on a spiral. What is sharp keeps out of the blur behind it, and what is out of focus in front spreads over everything. */
const GATHER_FRAG = /* glsl */ `
uniform sampler2D tSrc; uniform vec4 uLens; uniform vec2 uRes; uniform float uPx, uTaps;
void main(){
  vec4 me = texture(tSrc, vUv); vec3 sum = me.rgb; float w = 1., big = uLens.w, lod = max(0., log2(big*uPx*1.25/sqrt(uTaps)));
  for(float i = .5; i < uTaps; i++){
    float r = sqrt(i/uTaps)*big, a = i*2.3999632; vec4 s = textureLod(tSrc, vUv + vec2(cos(a), sin(a))*r*uPx/uRes, lod);
    float size = s.a < 0. ? -s.a : min(s.a, max(abs(me.a)*1.6, 0.)); // things behind never spread over a sharp cat
    float k = smoothstep(r - 1.6, r + .4, size)*(1. + 1.5*smoothstep(.8, 3., max(s.r, max(s.g, s.b)))); sum += s.rgb*k; w += k;
  }
  o = vec4(sum/w, 1.);
}`;

const FILM_LIB = /* glsl */ `
uniform sampler2D tSrc, tInfo; uniform vec2 uRes, uKey; uniform float uPx, uSeed, uBulge, uFocus; // uFocus: how far away the subject is
${DEPTH_LIB}${GLSL_NOISE}
/** A fisheye: angles instead of distances from the middle. uBulge = tangent of half the angle of view, 0 = an honest lens. */
vec2 bend(vec2 uv){
  if(uBulge <= 0.) return uv; vec2 a = vec2(uRes.x/uRes.y, 1.), q = (uv*2. - 1.)*a; float r = length(q), c = length(a);
  return r < 1e-4 ? uv : q/r*tan(r*atan(c*uBulge)/c)/uBulge/a*.5 + .5;
}
vec3 pic(vec2 uv){ return texture(tSrc, bend(uv)).rgb; }
/** Printers look at a picture before they print it: from uKey.x, nearly the darkest there is, to uKey.y, nearly the brightest, becomes black to white. */
float fair(float l, float k){ return mix(l, clamp((l - uKey.x)/(uKey.y - uKey.x), 0., 1.), k); }
vec3 fair(vec3 c, float k){ float l = max(luma(c), 1e-3); return c*(fair(l, k)/l); }
float shine(float l){ return pow(max(l, 0.), .4545); }
vec3 toLin(vec3 c){ return mix(c/12.92, pow((max(c, 0.) + .055)/1.055, vec3(2.4)), step(.04045, c)); }
/** For films that get glowing lines in a dark picture: how much of a line there is, and the paint without it, both 0..1. */
float inked(vec2 uv){ vec3 c = pic(uv); return smoothstep(.46, .92, min(c.r, min(c.g, c.b))); }
vec3 paint(vec2 uv){ return min(toLin(pic(uv))*10., vec3(1.2)); }
float dist(vec2 uv){ return viewDist(bend(uv)); }
float skyAt(vec2 uv){ return step(.999999, texture(tDepth, bend(uv)).r); }
float eyeAt(vec2 uv){ vec4 i = texture(tInfo, bend(uv)); return step(abs(i.z - .93), .0025)*step(.2, i.w)*(1. - skyAt(uv)); }
/** Oklab: distances between colours are what they look like. */
vec3 lab(vec3 c){
  c = pow(max(mat3(.4122214708, .2119034982, .0883024619, .5363325363, .6806995451, .2817188376, .0514459929, .1073969566, .6299787005)*c, 0.), vec3(1./3.));
  return mat3(.2104542553, 1.9779984951, .0259040371, .7936177850, -2.4285922050, .7827717662, -.0040720468, .4505937099, -.8086757660)*c;
}
/** Paint with the small stuff taken out: of eight directions around a point, those with the least going on. Lines do not count. */
vec3 flatten(vec2 uv){
  vec4 sum = vec4(paint(uv), 1.)*1e-4;
  for(int k = 0; k < 8; k++){
    vec3 m = vec3(0.), s = vec3(0.); float n = 1e-3, a0 = float(k)*.7854;
    for(int i = 0; i < 6; i++){ float f = float(i), a = a0 + (mod(f, 3.) - 1.)*.27, d = i < 3 ? .45 : 1.; vec3 c = pic(uv + vec2(cos(a), sin(a))*7.*d*uPx/uRes); float w = 1. - smoothstep(.40, .55, min(c.r, min(c.g, c.b))); c = min(toLin(c)*10., vec3(1.2)); m += c*w; s += c*c*w; n += w; }
    m /= n; s = abs(s/n - m*m); sum += vec4(m, 1.)*smoothstep(1., 4., n)/(1e-4 + pow((s.r + s.g + s.b)*300., 4.));
  }
  return sum.rgb/sum.a;
}
/** The same idea with a round brush in eight directions: dabs of paint. */
vec3 stroked(vec2 uv, vec2 p, float r){
  vec4 sum = vec4(0.); float turn = noise(p*.012)*3.;
  for(int k = 0; k < 8; k++){
    vec3 m = vec3(0.), s = vec3(0.); float a0 = float(k)*.7854 + turn;
    for(int i = 0; i < 6; i++){ float f = float(i), a = a0 + (mod(f, 3.) - 1.)*.27, d = i < 3 ? .48 : 1.; vec3 c = pic(uv + vec2(cos(a), sin(a))*r*d*uPx/uRes); m += c; s += c*c; }
    m /= 6.; s = abs(s/6. - m*m); float w = 1./(1e-5 + pow((s.r + s.g + s.b)*260., 4.)); sum += vec4(m, 1.)*w;
  }
  return sum.rgb/sum.a;
}
/** Strokes of a pen, evenly apart and as wide as it is dark. The hand is not a ruler, and it lifts the pen now and then. */
float pen(vec2 p, float angle, float gap, float dark){
  if(dark <= 0.) return 0.; float c = cos(angle), s = sin(angle); vec2 q = vec2(c*p.x + s*p.y, c*p.y - s*p.x); q.y += (noise(q*vec2(.010, .035)) - .5)*gap*1.5;
  float row = floor(q.y/gap), f = abs(fract(q.y/gap) - .5)*gap, press = .55 + .9*noise(vec2(q.x*.021, row*7.31)), w = min(dark, 1.)*gap*.30*press, aa = max(.55, .7/uPx);
  return (1. - smoothstep(w - aa*.5, w + aa, f))*smoothstep(.08, .16, noise(vec2(q.x*.012 + row*3.1, row*1.7)) + dark*.12)*min(1., .4 + dark*1.6);
}
/** The mark of the printer, in the lower right corner. */
vec3 seal(vec3 c, vec2 p){
  vec2 q = p - vec2(uRes.x/uPx - 74., 82.); if(max(abs(q.x), abs(q.y)) > 60.) return c; q += (vec2(noise(p*.11), noise(p*.11 + 9.)) - .5)*2.2;
  float box = length(max(abs(q) - vec2(25., 34.), 0.)) - 5., pad = length((q - vec2(0., -9.))*vec2(1., 1.18)) - 11.5;
  for(int i = 0; i < 4; i++){ float x = float(i) - 1.5; pad = min(pad, length((q - vec2(x*9.6, 10.5 - abs(x)*abs(x)*3.6 + (abs(x) < 1. ? 3. : 0.)))*vec2(1., .82)) - 4.3); }
  float aa = max(.7, .8/uPx), k = (1. - smoothstep(-aa, aa, box))*smoothstep(-aa, aa, pad); return mix(c, vec3(.800, .215, .140), k*(.72 + .28*noise(p*.33)));
}`;

const film = (body?: string): string => `${FILM_LIB}\nvec3 film(vec2 uv, vec2 p){ ${body ?? 'return pic(uv);'} }\nvoid main(){ o = vec4(clamp(film(vUv, vUv*uRes/uPx), 0., 1.), 1.); }`;

/** Not for sale: says how far away everything is, in quarters of a unit, and how bright. */
export const RULER: Film = { id: 'ruler', name: '', note: '', style: (s) => ({ ...s, bloom: { ...s.bloom, strength: 0 } }), glsl: 'float z = min(dist(uv)*4., 254.9); return vec3(floor(z)/255., fract(z), luma(pic(uv)));' };

export class Lab {
  /** Last pass of the renderer while the camera is out; its own copy, because three.js builds another program for it when it does not draw to the screen. */
  readonly smooth: Pass;
  film: Film = FILMS[0];
  /** 0 = everything is sharp. Otherwise how far the far distance is spread, in 1080p pixels; the subject stands at `focus`, and `sharp` around it stays clear. */
  blur = 0; focus = 5; sharp = 0.9;
  /** Toy town: height (0..1 from the bottom) of the strip that is sharp. Below 0: distance decides. */
  table = -1;
  /** Points of light a blurred spot is made of. */
  taps = 44;
  /** Tangent of half the angle of view of a fisheye, 0 = any other lens. */
  bulge = 0;
  /** Nearly the darkest and nearly the brightest there is in the picture. */
  readonly key = new THREE.Vector2(0.04, 0.96);
  /** Changes for films that flicker. */
  seed = 1;
  private size: Pass; private gather: Pass; private films = new Map<string, Pass>(); private ready = new Set<string>();
  private wet: THREE.WebGLRenderTarget | null = null; private dry: THREE.WebGLRenderTarget | null = null;
  private res = new THREE.Vector2(); private px = { value: 1 }; private lens = { value: new THREE.Vector4() }; private flicker = { value: 1 };

  constructor() {
    const v = <T>(value: T): { value: T } => ({ value }), depth = () => ({ tDepth: v(null), uCam: v(new THREE.Vector4()), uShift: v(new THREE.Vector2()) }), res = v(this.res);
    this.smooth = new Pass(FXAA_FRAG, { tSrc: v(null), uTexel: v(new THREE.Vector2()), uOn: v(1) });
    this.size = new Pass(SIZE_FRAG, { tSrc: v(null), ...depth(), uLens: this.lens, uRes: res, uPx: this.px, uTable: v(-1) });
    this.gather = new Pass(GATHER_FRAG, { tSrc: v(null), uLens: this.lens, uRes: res, uPx: this.px, uTaps: v(44) });
    for (const f of [RULER, ...FILMS]) this.films.set(f.id, new Pass(film(f.glsl), { tSrc: v(null), tInfo: v(null), ...depth(), uRes: res, uPx: this.px, uSeed: this.flicker, uBulge: v(0), uFocus: v(5), uKey: v(this.key) }));
  }

  /** Has the shaders built in the background, in the order in which they are going to be needed and only a few at a time, or everything would stutter until the
   *  last one is there. Until a film, or the blur, is ready the picture does without. */
  async compile(gl: THREE.WebGLRenderer): Promise<void> {
    const target = new THREE.WebGLRenderTarget(4, 4), build = async (id: string, ...passes: Pass[]): Promise<void> => { const old = gl.getRenderTarget(); gl.setRenderTarget(target); const jobs = passes.map((p) => p.compile(gl)); gl.setRenderTarget(old); await Promise.all(jobs); this.ready.add(id); };
    await build('ruler', this.films.get('ruler')!, this.smooth); const line = FILMS.map((f) => f.id);
    const work = async (): Promise<void> => { while (line.length && !this.gone) { const [id] = line.splice(Math.max(0, line.indexOf(this.wanted)), 1); await build(id, this.films.get(id)!); } };
    if (!this.gone) await Promise.all([work(), build('blur', this.size, this.gather).then(work)]); target.dispose();
  }
  /** Is this film ready? Two more things can be asked for: the 'ruler', with which small pictures become possible, and the 'blur'. */
  has(id: string): boolean { return this.ready.has(id); }
  /** The film somebody is waiting for: it is next in line. */
  wanted = '';
  private gone = false;

  // Sparks and ribbons leave no depth behind, so they would be blurred like the wall they fly in front of. Those behind the subject are drawn before the blur and
  // the others after it; what tells them apart is a camera that sees no further, or no nearer, than that.
  private get blurs(): boolean { return this.blur > 0 && this.has('blur'); }
  private get splits(): boolean { return this.blurs && this.table < 0; }
  private slice(cam: THREE.PerspectiveCamera, near: number, far: number): void { const e = cam.projectionMatrix.elements; e[10] = -(far + near) / (far - near); e[14] = (-2 * far * near) / (far - near); }
  /** Only what is further away than the subject, if anything is going to be blurred. */
  behind(cam: THREE.PerspectiveCamera): void { if (this.splits) this.slice(cam, this.focus + this.sharp + 0.7, cam.far); }
  /** And now the rest. False if it has been drawn already. */
  before(cam: THREE.PerspectiveCamera): boolean { if (!this.splits) return false; this.slice(cam, cam.near, this.focus + this.sharp + 0.7); return true; }

  /** Blurs what is out of focus, before light blooms and colours are graded. */
  soften(gl: THREE.WebGLRenderer, hdr: THREE.WebGLRenderTarget, depth: THREE.Texture, cam: THREE.Vector4, px: number): void {
    this.res.set(hdr.width, hdr.height); this.px.value = px; if (!this.blurs) return;
    if (this.wet?.width !== hdr.width || this.wet.height !== hdr.height) { this.wet?.dispose(); this.wet = new THREE.WebGLRenderTarget(hdr.width, hdr.height, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); }
    this.lens.value.set(this.focus, this.sharp, this.blur, this.blur * 0.8); const s = this.size.mat.uniforms, g = this.gather.mat.uniforms;
    s.tSrc.value = hdr.texture; s.tDepth.value = depth; s.uCam.value.copy(cam); s.uTable.value = this.table; this.size.render(gl, this.wet);
    g.tSrc.value = this.wet.texture; g.uTaps.value = this.taps; this.gather.render(gl, hdr);
  }

  /** Where the finished picture waits for its film; null when there is nothing left to do to it. */
  tray(w: number, h: number): THREE.WebGLRenderTarget | null {
    if (!this.film.glsl && (this.bulge <= 0 || !this.has('was'))) return null;
    if (this.dry?.width !== w || this.dry.height !== h) { this.dry?.dispose(); this.dry = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }); }
    return this.dry;
  }

  /** Prints the picture in the tray. */
  develop(gl: THREE.WebGLRenderer, tray: THREE.WebGLRenderTarget, info: THREE.Texture, depth: THREE.Texture, cam: THREE.Vector4, out: THREE.WebGLRenderTarget | null): void {
    const p = this.films.get(this.film.id)!, u = p.mat.uniforms; u.tSrc.value = tray.texture; u.tInfo.value = info; u.tDepth.value = depth; u.uCam.value.copy(cam); u.uBulge.value = this.bulge; u.uFocus.value = this.focus; this.flicker.value = this.seed;
    const was = gl.outputColorSpace; gl.outputColorSpace = THREE.LinearSRGBColorSpace; p.render(gl, out); gl.outputColorSpace = was; // (makes the screen look like any other target, or it would get a second program)
  }

  dispose(): void {
    this.gone = true; for (const p of [this.smooth, this.size, this.gather, ...this.films.values()]) p.mat.dispose();
    this.wet?.dispose(); this.dry?.dispose(); this.wet = this.dry = null;
  }
}
