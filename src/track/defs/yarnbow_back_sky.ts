// The sky of Unravelled: the same corner of space an hour before breakfast. On one side a sun of wool comes up, on the other it is still night, and seven threads run from the one to the other.
// Colours are linear light. Directions: x = left on the map, z = up the map; the race starts towards (-0.17, z -0.98), straight at the sun.
import type { V3 } from '../../core/types.ts';

const unit = (v: V3): V3 => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], glsl = (v: V3): string => `vec3(${v.map((x) => x.toFixed(4)).join(',')})`;
/** Where the wool sun stands. */
export const SUN: V3 = unit([0, 0.16, -1]);
/** Where the seven threads are pulled to, as seen from the middle of the lap. */
const PULLED = unit([0.9, 0.17, 0.42]), ALONG = unit(cross(SUN, PULLED)), RIGHT = unit(cross([0, 1, 0], SUN)), UPWARDS = cross(SUN, RIGHT);

const stars = (cells: string, share: string, size: string, bright: string): string => /* glsl */ `
  { vec3 p = dir*${cells}, id = floor(p), f = fract(p)-.5; float h = hash31(id); if(h > 1.-${share}){ float a = fract(h*917.3), tw = .62+.38*sin(time*(.7+3.*a)+h*900.); vec3 o = (vec3(fract(h*131.),fract(h*293.),fract(h*437.))-.5)*.5; col += mix(vec3(.72,.86,1.), vec3(1.,.95,.84), a)*smoothstep(${size}*(.6+.8*a), ${size}*.2, length(f-o))*tw*${bright}*night; } }`;

export const SKY = /* glsl */ `
  float y = dir.y, k = dot(dir, ${glsl(SUN)}), side = dot(dir.xz, normalize(${glsl(SUN)}.xz)), dawn = smoothstep(-.55, 1., side), h = abs(y+.02)*mix(2.4, 1.15, dawn), night = clamp(1.15 - dawn*1.25 + smoothstep(.12,.62,y)*.9, 0., 1.);
  // from the sun upwards: apricot, rose, lilac, and then the night that is still there
  vec3 dark = mix(vec3(.040,.018,.150), vec3(.010,.010,.075), smoothstep(.0,.6,y)), rose = vec3(.80,.17,.36), col = dark;
  vec3 warm = mix(vec3(1.10,.52,.20), rose, smoothstep(.03,.24,h)); warm = mix(warm, vec3(.30,.13,.50), smoothstep(.20,.50,h)); warm = mix(warm, vec3(.045,.075,.26), smoothstep(.45,.85,h)); warm *= y < 0. ? mix(1., .42, smoothstep(0.,-.55,y)) : 1.;
  col = mix(dark + vec3(.30,.06,.26)*exp(-h*7.)*.6, warm, dawn);
  ${stars('74.', '.070', '.18', '1.3')}
  ${stars('150.', '.045', '.25', '.6')}
  // combed clouds: tufts of unspun wool, lit from below on the side of the sun
  { vec3 q = dir*vec3(3.2,11.,3.2) + vec3(time*.006,0.,0.); float n = fbm3(q + .7*vec3(noise3(dir*5.), 0., noise3(dir*5.+9.))), c = smoothstep(.50,.74,n)*smoothstep(.55,.12,abs(y-.10)), hair = .75+.5*noise(vec2((dir.x-dir.z)*30., y*150.+n*12.)); col = mix(col, mix(vec3(.16,.07,.34), vec3(1.15,.50,.42), dawn*dawn)*hair, c*mix(.45,.80,dawn)); }
  // what the front has painted with milk is a mist now
  { float d = dot(dir, normalize(vec3(.955,.12,-.28))) + (noise3(dir*2.6+40.)-.5)*.22, b = smoothstep(.24,0.,abs(d)); col += vec3(.34,.30,.62)*b*b*smoothstep(.35,.8,fbm3(dir*7.+60.))*.5*night; }
  // seven loose threads across the whole sky; the light on them runs away from the sun
  { float s = atan(dot(dir, cross(${glsl(ALONG)}, ${glsl(SUN)})), k), way = smoothstep(.12,.40,s)*smoothstep(3.0,2.6,s); if(way > 0.) for(int i = 0; i < 7; i++){ float f = float(i)-3., a = dot(dir, ${glsl(ALONG)}) - f*.024*(.35+sin(s*1.05)) - .020*sin(s*(5.+f*.7)+f*2.1)*sin(s) , l = smoothstep(.0052,.0022,abs(a)), twist = .72+.28*sin(s*420.+a*900.);
    vec3 c = i<1?vec3(1.,.11,.16):i<2?vec3(1.,.33,.06):i<3?vec3(1.,.68,.09):i<4?vec3(.17,.66,.18):i<5?vec3(.07,.50,.88):i<6?vec3(.17,.21,.90):vec3(.64,.15,.82); col = mix(col, c*twist*(.75+.9*pow(fract(s*.8-time*.35+f*.21), 8.)), l*way*.9); } }
  // the sun is a ball of wool, wound crosswise, and it has lost its end as well
  { vec2 p = vec2(dot(dir,${glsl(RIGHT)}), dot(dir,${glsl(UPWARDS)}))/max(k,.05)*6.2; float r = length(p); col += (vec3(1.1,.42,.12)*exp(-r*.85) + vec3(.5,.12,.10)*exp(-r*.32))*step(0.,k)*.8;
    if(k > .7 && r < 1.35){ vec3 n = vec3(p, sqrt(max(0.,1.-r*r))); float zone = step(.12, n.x*.5+n.y*.6-n.z*.25), t = zone > .5 ? dot(n, vec3(.55,-.80,.25)) : dot(n, vec3(.72,.60,.35)), w = abs(fract(t*9.)-.5)*2., ply = .5+.5*sin((zone > .5 ? n.x+n.y : n.x-n.y)*46.+t*30.); vec3 c = mix(vec3(1.,.42,.07), vec3(1.5,1.02,.42), sqrt(1.-w*w*.95))*(.86+.18*ply); c = mix(c, vec3(1.,.36,.12), smoothstep(.72,1.,r)*.6); col = mix(col, c, smoothstep(1.01,.985,r)); } }
  return col;`;
