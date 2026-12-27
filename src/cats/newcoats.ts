// The coats of the four who come with "There and Cat Again", painted after photos. Same rules as in coat.ts: a snippet of GLSL that writes `c`.
export interface Pattern { pars?: string; body: string; /** Draws its own face instead of the usual cat's mouth. */ face?: string }

/** Long fur falls in strands: noises drawn out along the way it lies (down and back over the flanks, along the tail): x broad, y fine, -.5 .. .5; z = 0..1, single brush strokes with sharp edges. */
const STRANDS = /* glsl */ `
vec3 strands(vec3 p, float tl, float px){
  vec3 q = tl > .02 ? vec3(p.x*13. + p.z*3., p.y*13., p.z*3.4) : vec3(p.x*8., p.y*5.5 + p.z*2.5, p.z*4.2 - p.y*1.5), k = tl > .02 ? vec3(p.x*30., p.y*30., p.z*5.2) : vec3(p.x*9., (p.y*.82 + p.z*.57)*5.5, (p.z*.82 - p.y*.57)*34.);
  float a = noise3(k + 3.1), soft = clamp(px*30., .015, .22); return vec3(noise3(q + 5.3) - .5, noise3(q*vec3(2.3, 2.1, 1.7) + 1.9) - .5, smoothstep(.60 - soft, .60 + soft, a)*smoothstep(.022, .008, px)); }`;

/** Bilbo. Every hair is banded, so the fur is gold with a dark grain in it: red-brown and dense along the back, open gold on cheeks and flanks, white below. Rings toward the end of the tail, and a black tip. */
export const ticked = (tabby: string): Pattern => ({
  pars: tabby,
  body: /* glsl */ `
      vec2 q = head > .5 ? vec2(-atan(h.y + .02, h.z + .02)*.27, h.x) : tl > .02 ? vec2(p.z, atan(p.x, p.y - uTailC.x)*.10) : legK > .5 ? vec2(p.y, abs(n.x) > .5 ? p.z : p.x) : vec2(p.z, atan(p.x, p.y - .58)*.25); // down the legs, seen from the side that faces us: a mixture of both would draw rings like in wood
      float back = head > .5 ? smoothstep(.07, .30, h.y - f.x*.42 + wob*.03)*smoothstep(-.35, .1, h.z + .30)*.8 : tl > .02 ? smoothstep(-.03, .05, p.y - uTailC.x)*.75 : smoothstep(.54, .86, cy + wob*.12)*(1.-legK*.55);
      vec3 rust = mix(uCThird, uCSecond, .40); c = mix(c, rust, back*.70);
      if(kind == 0){ // the grain: short dark hairs with light ones between them
        vec2 g0 = q/vec2(.040, .0105); g0.x += .5*mod(floor(g0.y), 2.) + .7*noise(g0*.21); vec2 gi = floor(g0), gf = fract(g0) - .5, gr = hash22(gi + 5.1); float hair = (1. - smoothstep(.10, .34, abs(gf.y + gf.x*.35)))*(1. - smoothstep(.22, .50, abs(gf.x)))*smoothstep(.0070, .0030, px);
        c = mix(c, uCSecond, hair*step(.46 - .30*back, gr.x)*(.36 + .34*back)); c = mix(c, uCBelly, hair*step(gr.x, .17)*(.42 - .12*back));
        c = mix(c, uCSecond, smoothstep(.56, .80, noise(q*vec2(16., 34.) + 3.))*(.08 + .20*back)); }
      if(head > .5){
        float a = atan(h.y + .02, h.z + .02), w2 = fur*.010; // thin lines from the brow up over the crown, a stripe from the corner of the eye across the cheek and a fainter one below it
        float s = min(stroke(f, vec2(.032, .125), vec2(.040, .235), .0095, .004), min(stroke(f, vec2(.078, .128), vec2(.092, .232), .0105, .004), stroke(f, vec2(.128, .140), vec2(.150, .215), .0090, .004)));
        c = mix(c, uCSecond, in_(s + w2, px*1.6)*.62*step(.0, h.z));
        c = mix(c, uCThird, in_(ell(f - vec2(0., -.005), vec2(.050, .072)) + fur*.012, px*5.)*.45*step(.05, h.z)); // rust down the bridge of the nose
        float s2 = min(stroke(f, vec2(.238, -.012), vec2(.335, .006), .0105, .004), stroke(f, vec2(.232, -.078), vec2(.325, -.082), .0080, .003)); c = mix(c, uCSecond, in_(s2 + w2, px*2.)*.50*step(-.05, h.z));
      } else {
        float yoke = abs(p.z - .335 - .30*(cy - .62)*(cy - .62) + wob*.03) - .020 + fur*.02; c = mix(c, uCSecond, in_(yoke, px*4.)*.30*smoothstep(.42, .55, cy)*step(tl, .0)*(1.-.4*legK)); // a darker band over the shoulders, where a collar would be
        if(legK > .3 && tl < .02) c = mix(c, uCSecond, tabbyBody(p, n, cy, px, fur, legK)*.34);
      }
      if(tl > .02){ // the rings begin half way down the tail and get darker; the end looks dipped in ink
        float fq = tl*7.6 - .20, ring = in_((abs(fract(fq) - .5) - .23)*uTailC.z/7.6 + fur*.014, px*1.5); c = mix(c, uCSecond*.80, ring*smoothstep(.36, .62, tl)*.92); c = mix(c, uCSecond*.46, in_((.86 - tl)*uTailC.z + fur*.03, px*1.5)); }
      if(kind == 1) c = mix(c, uCSecond, .22);
      float pale = head > .5 ? step(.02, h.z)*max(in_(muz + .004 + wob*.02 + fur*.02, px*3.), .55*in_(ell(f - vec2(.128, .010), vec2(.098, .100)), px*8.)) : max(max(in_(bib - .035 + fur*.03, px*4.), in_(seat, px*2.)), smoothstep(.56, .48, cy)*(1.-legK));
      c = mix(c, uCBelly, pale*.92); c = mix(c, uCSocks, socks);`,
});

/** Sashimi. The whole face is one dark mask that goes up in brown smoke toward the brow and the cheeks; cream crown, a white ruff all the way round, a brown saddle in strands, dark sleeves with white mittens. */
export const mitted: Pattern = {
  pars: STRANDS,
  body: /* glsl */ `
      vec3 st = strands(p, tl, px); thigh = 0.; vec3 brown = mix(uCThird, uCSecond, .38);
      if(head > .5){
        float m = length((vec3(f, h.z) - vec3(0., -.055, .27))*vec3(.90, .96, .74)) + wob*.075 + fur*.045 + st.x*.03;
        float temple = length((vec3(f, h.z) - vec3(.245, .150, -.02))*vec3(1., .8, .8)) + wob*.05 + fur*.03; // from the ears the dark runs down the sides into the mask
        float crown = smoothstep(.20, .27, h.y + .10*(.10 - h.z) + fur*.05)*smoothstep(.150, .095, f.x + wob*.05);
        float smoke = max(smoothstep(.415, .315, m), smoothstep(.20, .12, temple)), night = max(smoothstep(.365, .245, m), smoothstep(.155, .080, temple));
        night *= 1. - .62*smoothstep(.060, .0, ell(f - vec2(.105, .165), vec2(.085, .034)) + fur*.03)*step(.0, h.z); // lighter over the eyes
        c = mix(uCBelly, brown, smoke*.92); c = mix(c, uCSecond, night); c = mix(c, uCBelly, crown*.85); inkC = mix(uCInk, uCThird*.80, night); // on a black mask one draws in brown
        if(kind == 1) c = mix(uCSecond, brown, .30*smoothstep(.45, .0, vPart.z));
      } else if(tl > .02){ // a plume with silver hairs in it
        c = mix(uCSecond, brown, .55 + .9*st.x); c = mix(c, uCBelly, .62*smoothstep(.10, .30, st.y + .35*st.x)); c = mix(mix(uCBase, brown, .72), c, smoothstep(.02, .20, tl + fur*.08 + st.x*.06));
      } else {
        float ruff = smoothstep(.215, .305, p.z + .10*(cy - .7) + wob*.08 + fur*.05 + st.x*.09), top = smoothstep(.47, .66, cy + wob*.10 + fur*.05 + st.x*.13), saddle = top*(1. - ruff);
        c = mix(uCBase, uCBelly, max(ruff, smoothstep(.60, .46, cy))*.9); c = mix(c, uCThird, saddle*.86); c = mix(c, brown, saddle*.70*smoothstep(-.04, .22, st.x + .3*st.y)); c = mix(c, uCSecond, saddle*st.z*.42*smoothstep(-.10, .16, st.x)); c = mix(c, uCBase, saddle*st.z*.85*smoothstep(-.04, -.20, st.x)); c = mix(c, uCThird, (1. - saddle)*(1. - ruff)*st.z*.30); c = mix(c, uCBase*.93, ruff*st.z*.55);
        c = mix(c, brown, .55*smoothstep(-.40, -.56, p.z)*smoothstep(.55, .75, cy));
        bool fore = p.z > -.05; float up = fore ? smoothstep(.60, .40, cy + fur*.06 + st.x*.08) : .50*smoothstep(.50, .30, cy + fur*.06 + st.x*.08); c = mix(c, mix(uCSecond, brown, .25), up*smoothstep(.15, .45, legK)); // sleeves
        float mitt = fore ? .200 : .255; c = mix(c, uCSocks, in_(cy - mitt + fur*.035 + .012*sin(p.x*60.), px)*smoothstep(.1, .4, legK));
      }`,
};

/** Ceviche. Cream, with the mask of a small bandit: a diamond on the brow, two dark patches round the eyes that run out over the cheeks, a grey muzzle, and one white line beside the nose. A dark cuff above each white boot. */
export const princess: Pattern = {
  pars: STRANDS,
  body: /* glsl */ `
      vec3 st = strands(p, tl, px); thigh = 0.;
      if(head > .5){
        float w = fur*.026 + wob*.030, front = smoothstep(-.06, .08, h.z + wob*.05);
        float d = ell(f - vec2(0., .165), vec2(.090, .128)); d = smin_(d, stroke(f, vec2(0., .08), vec2(0., -.05), .046, .064), .04);
        vec2 e = f - vec2(.168, -.030); e = vec2(e.x*.90 - e.y*.43, e.x*.43 + e.y*.90); d = smin_(d, ell(e, vec2(.140, .090)), .035); d = smin_(d, ell(f - vec2(0., -.100), vec2(.118, .080)), .05); d += w;
        vec3 ash = mix(uCSecond, uCBase, .30); float tan_ = smoothstep(.120, .0, d)*front; c = mix(uCBase, mix(uCThird, ash, .45), tan_*.85); c = mix(c, mix(ash, uCSecond, .88), in_(d, px*5.)*front*.96);
        float br = min(stroke(f, vec2(.036, .150), vec2(.050, .262), .0085, .004), stroke(f, vec2(.0, .165), vec2(.0, .275), .0085, .004)); c = mix(c, uCSecond*.62, in_(br + fur*.010, px*2.)*.60*front); // darker strokes in the diamond
        c = mix(c, uCSecond*.70, .72*in_(ell(f - vec2(.150, -.012), vec2(.122, .104)) + fur*.02, px*8.)*front); // deeper round the eyes
        c = mix(c, uCBelly, in_(ell(f - vec2(0., -.222), vec2(.100, .066)) + w*.6, px*3.)*front); // chin
        float line = h.y > -.112 ? stroke(h.xy, vec2(.034, -.044), vec2(.041, -.112), .0050, .0100) : stroke(h.xy, vec2(.041, -.112), vec2(.030, -.190), .0100, .020); c = mix(c, uCBelly, in_(line + fur*.006, px*1.4)*front);
        float tip = length((vec3(f, h.z) - vec3(.205, .262, -.055))*vec3(1., 1.05, .80)); c = mix(c, mix(ash, uCSecond, .5), smoothstep(.135, .060, tip + fur*.05 + st.x*.05)*.62);
        if(kind == 1) c = mix(uCSecond*.80, uCThird, .28*smoothstep(.35, .0, vPart.z));
      } else if(tl > .02){ // enormous, and she knows it
        vec3 ash = mix(uCSecond, uCBase, .30); c = mix(uCSecond, ash, .30 + 1.1*st.x); c = mix(c, uCSecond*.66, st.z*.60*step(st.x, .02)); c = mix(c, mix(ash, uCBelly, .40), .80*smoothstep(.15, .30, st.y + .3*st.x)); c = mix(uCBase, c, smoothstep(.03, .15, tl + fur*.07 + st.x*.05));
      } else {
        float top = smoothstep(.66, .90, cy + wob*.12 + fur*.05 + st.x*.13)*smoothstep(.42, .26, p.z); c = mix(uCBase, uCBelly, smoothstep(.62, .46, cy)*.9); c = mix(c, uCThird, top*.62); c = mix(c, uCThird, .30*smoothstep(.10, .30, st.x)*smoothstep(.5, .6, cy)); c = mix(c, uCBelly, .60*smoothstep(-.08, -.28, st.x + .4*st.y)); c = mix(c, mix(uCThird, uCBase, .25), st.z*.62*smoothstep(-.05, .15, st.x + .3*top)*smoothstep(.44, .52, cy));
        c = mix(c, uCBelly, in_(bib - .04, px*8.)*.8);
        bool fore = p.z > -.05; float lo = fore ? .205 : .235, hi = fore ? .430 : .345, cuff = in_(max(lo - cy, cy - hi) + fur*.060 + st.x*.05, px*3.)*smoothstep(.15, .45, legK); c = mix(c, uCSecond, cuff*.92);
        c = mix(c, uCSocks, in_(cy - lo + fur*.03 + .010*sin(p.x*70.), px)*smoothstep(.1, .4, legK));
      }`,
};

/** Meowna, after a picture by DALL-E 2. No fur at all: a shaggy white sweater, jeans, high-tops; face, neck and hands are pale blue. base = sweater, second = hair and the tail she has pinned on, third = skin, belly = rubber and chalk white, socks = canvas of the shoes. */
export const costume: Pattern = {
  pars: STRANDS + /* glsl */ `
/** The line of her mouth: under both pads of the muzzle, and then one corner goes up a good deal further than the other. */
const vec3 DENIM = vec3(.053, .100, .275), WORN = vec3(.200, .310, .530), THREAD = vec3(.80, .33, .055);
/** A row of stitches: d = distance from the line, s = way along it. */
float stitch(float d, float s, float px){ return in_(abs(d) - .0030, px)*mix(.62, step(.30, fract(s*46.)), smoothstep(.0085, .0040, px)); }
float smirk(float x){ return -.1505 + .0095*exp(-x*x/.00030) + (x > 0. ? .066*pow(smoothstep(.012, .176, x), 1.18) : .024*smoothstep(.020, .098, -x)); }`,
  body: /* glsl */ `
      vec3 st = strands(p, tl, px); thigh = 0.; toes = 0.; vec3 hk = vec3(.052, -.245, .220), hp_ = vec3(abs(p.x) - .120, p.y - .695, p.z + .320); float thigh_ = length(hp_ - hk*clamp(dot(hp_, hk)/dot(hk, hk), 0., 1.));
      bool lock0 = kind == 0 && vPart.z < -.01 && vPart.z > -1.5; float shin = dot(vec2(p.y - .45, p.z + .10), vec2(-.615, -.788)), hem = p.z + .352 - 1.05*max(.78 - p.y, 0.); bool shoe = !lock0 && head < .5 && tl < .02 && p.z < -.12 && p.y < .36 && (shin > .285 || p.y < .150);
      float neck_ = head < .5 ? dot(p - vec3(0., uBodyC.y - .245 + .150, .372), vec3(0., .72, .69)) : 1.;
      if(kind == 1){ c = mix(uCThird*vec3(.84, .92, 1.), vec3(.93, .96, .97), smoothstep(.10, .95, vPart.z)); c *= 1. - .10*smoothstep(.55, .75, noise(vec2(vPart.y*9., vPart.z*3.))); }
      else if(neck_ > 0. && legK < .3 && tl < .02 && !lock0){ // skin
        c = uCThird; float front = smoothstep(-.02, .12, h.z), n1 = noise(vec2(h.x*34. + h.y*6., h.y*7.)) - .5, n2 = noise(vec2(h.x*9., h.y*24.) + 7.) - .5;
        c = mix(c, vec3(.92, .96, .98), .72*front*smoothstep(-.02, .17, h.y + n1*.03)*smoothstep(.235, .06, f.x + n2*.03)); // light on the forehead
        c = mix(c, vec3(.90, .95, .93), .60*front*in_(ell(f - vec2(.168, -.098), vec2(.082, .062)) + n1*.05, px*8.)); // the cheeks are the one place where she grows a little fluff herself
        c = mix(c, uCThird*vec3(.60, .76, .92), .80*front*smoothstep(.052, -.030, ell(f - vec2(.136, .012), vec2(.112, .088)) + n2*.02)); // blue round the eyes
        c = mix(c, uCThird*vec3(.66, .80, .93), .55*front*smoothstep(.030, .0, abs(f.x - .030) - .004)*smoothstep(.10, .0, abs(h.y - .02))); // along the nose
        c = mix(c, uCThird*vec3(.64, .79, .93), .75*max(smoothstep(-.150, -.245, h.y), 1. - head)); c *= 1. + .10*n1;
        float scalp = max(in_(-ell(f - vec2(0., -.02), vec2(.258, .306)), px*5.), smoothstep(.0, -.05, h.z)*step(-.15, h.y)); c = mix(c, uCSecond*.80, scalp*step(.5, head));
      } else if(shoe){ // canvas, rubber, and a round patch on the ankle
        c = uCSocks*(.93 + .10*noise(vec2(p.x*150., shin*150.))); vec2 q = vec2(p.z + .262, p.y); float cap = q.x + .16*(p.y - .02);
        c = mix(c, uCBelly, in_(-cap, px)); inkLine = max(inkLine, in_(abs(cap) - .0032, px)*.8); c = mix(c, uCBelly, in_(abs(p.z + .532 + .4*(p.y - .13)) - .012, px)*step(p.z, -.50));
        vec2 b = vec2(p.z + .446, p.y - .196); float disc_ = length(b) - .037; if(n.x*side > .2){ c = mix(c, uCBelly, in_(disc_, px)); inkLine = max(inkLine, in_(abs(disc_ + .002) - .0028, px)*.8);
          float pw = ell(b + vec2(0., .008), vec2(.0155, .0120)); vec2 t2 = vec2(abs(b.x), b.y); pw = min(pw, min(ell(t2 - vec2(.0060, .0145), vec2(.0048, .0070)), ell(t2 - vec2(.0170, .0070), vec2(.0046, .0066)))); c = mix(c, uCSocks, in_(pw, px)); }
      } else if(tl > .02 && legK < .3 && !lock0){ // cheap plush, blue like the hair, the seam on top, white at the end
        c = uCSecond*(1.02 + .22*st.x); c = mix(c, uCSecond*.68, .55*st.z); c = mix(c, uCBase, in_((.84 - tl)*uTailC.z + fur*.05, px*1.5));
        c = mix(c, uCBelly, stitch(p.x, p.z*.5, px)*step(0., n.y)*.85);
      } else if(!lock0 && p.z < .06 && (hem < 0. || p.y < .53 || p.y < .66 && thigh_ < .128)){ // jeans: indigo, worn pale where one sits, kneels and creeps about on all fours
        float leg_ = smoothstep(.62, .50, p.y), tw = noise(vec2((p.y + p.x*.5)*230., (p.z - p.x)*230.)); c = DENIM*(.86 + .28*tw); float ang = atan(p.y - uBodyC.y + .275, -(p.z + .350)), arc = ang*.205, out_ = n.x*side;
        float worn = max(smoothstep(.30, .02, length(vec3(abs(p.x) - .165, p.y - .47, p.z + .02)*vec3(1., 1., 1.))), max(.85*smoothstep(.20, .03, length(vec2(abs(p.x) - .100, arc + .045)))*(1. - leg_), .55*leg_*smoothstep(.35, .95, n.z))); c = mix(c, WORN, worn*(.55 + .45*noise(vec2(p.x*24., (p.y + p.z)*24.))));
        for(int i = 0; i < 3; i++){ float q = shin + .085 - .052*float(i) + .035*sin(p.x*19. + float(i)*2.); c = mix(c, DENIM*.62, .55*leg_*in_(abs(q) - .0042*smoothstep(.30, .85, n.y + .4*n.z), px*2.)); } // folds at the back of the knee and over the shin
        if(leg_ < .5){
          c = mix(c, THREAD, stitch(hem + .048, p.x + p.y, px)); inkLine = max(inkLine, in_(abs(hem + .054) - .0022, px)*.55); // waistband
          if(ang > -1.2 && ang < 1.75){ c = mix(c, THREAD, max(stitch(abs(p.x) - .0070, arc, px), stitch(arc - .165 + .42*abs(p.x), p.x, px))*step(arc, .29)); // the seam in the middle, and the yoke
            vec2 q = vec2(abs(p.x) - .108, arc - .035); float w_ = .064 - .010*smoothstep(.06, -.08, q.y), pk = max(max(abs(q.x) - w_, q.y - .078), -q.y - .078 + .55*abs(q.x)); if(p.z < -.36){ c = mix(c, c*1.16, in_(pk, px)); inkLine = max(inkLine, in_(abs(pk) - .0022, px)*.6); c = mix(c, THREAD, max(stitch(pk + .0085, q.x + q.y, px), stitch(q.y - .060, q.x, px)*in_(pk + .008, px)));
              float mo_ = abs(length(vec2(abs(q.x) - .020, q.y - .012)) - .020); c = mix(c, THREAD, in_(max(max(mo_, q.y - .012) - .0026, pk + .012), px)); } } // on every pocket, the mouth of a cat
        } else c = mix(c, THREAD, stitch(abs(dot(p.xz - vec2(side*.150, -.21), vec2(0., 1.)) + .9*(p.y - .55)) - .0060, p.y, px)*smoothstep(.75, .9, out_));
        brushy = .55;
      } else { // the sweater: long strokes in several whites
        vec3 k2 = strands(p*1.6 + 4.7, tl, px*1.6); float lock_ = vPart.z < -.01 ? -vPart.z : 0.; c = mix(uCBase, uCBase*vec3(.74, .78, .87), .55*smoothstep(.66, .46, cy)); c = mix(c, uCBelly, .90*smoothstep(.0, -.20, st.x + .5*st.y)); c = mix(c, uCBase*vec3(.66, .66, .68), .60*smoothstep(.03, .22, st.x + .4*st.y)); c = mix(c, uCBase*vec3(.56, .57, .62), .55*st.z*smoothstep(-.12, .10, st.x)); c = mix(c, uCBase*vec3(.60, .61, .66), .45*k2.z*smoothstep(-.05, .12, k2.x)); c = mix(c, uCBelly, .75*st.z*smoothstep(.02, -.18, st.x)); c = mix(c, uCBase*vec3(.70, .72, .78), .50*smoothstep(.35, .0, lock_)*step(.001, lock_)); c = mix(c, uCBelly, .55*smoothstep(.45, 1., lock_));
      }`,
  face: /* glsl */ `
      float lw = .0052, sl = (smirk(h.x + .002) - smirk(h.x - .002))/.004, d_ = abs(h.y - smirk(h.x))/sqrt(1. + sl*sl), thin = smoothstep(.172, .110, h.x)*smoothstep(-.102, -.060, h.x);
      bool jaw = abs(vPart.z) > 1.5; float line_ = max(d_ - lw*(.30 + .70*thin), max(h.x - .168, -.100 - h.x)); line_ = min(line_, stroke(f, vec2(0., -.082), vec2(0., -.134), lw*.65, lw*.85));
      line_ = min(line_, stroke(h.xy, vec2(.162, -.100), vec2(.176, -.074), .0034, .0010)); // the dimple at the end of it
      if(jaw && uMouth.x > .02) line_ = abs(h.y + .149) + .0014 - .0056*smoothstep(.15, .5, uMouth.x);
      c = mix(c, vec3(.87, .58, .52), .70*in_(ell(h.xy - vec2(.012, -.1635), vec2(.036, .0085)), hpx*2.5)*step(.08, h.z)); // a little colour on the lower lip
      inkLine = max(inkLine, in_(line_, hpx)*step(.06, h.z));
      if(uMouth.x > .001 && !jaw){ // open: hanging from the same line
        float wd = smoothstep(.10, .50, uMouth.x), cor = mix(.070, .104, wd), x_ = h.x - .022, q_ = x_/cor, lip = smirk(h.x), low = lip - (.012 + .136*uMouth.x)*pow(max(1. - q_*q_, 0.), 1.45)*(1. + .15*q_);
        float dm = max(max(h.y - lip, low - h.y)*.86, abs(x_) - cor), im = in_(dm, hpx); vec3 mc = mix(vec3(.22, .03, .08), vec3(.44, .08, .13), smoothstep(-.14, -.20, h.y)); mc = mix(mc, vec3(.97, .97, .94), in_(max(lip - .020 - .010*uMouth.x - h.y, abs(x_) - cor*.86), hpx)*smoothstep(.15, .4, uMouth.x)); mc = mix(mc, vec3(.95, .45, .48), in_(ell(vec2(x_, h.y + .232 + .02*uMouth.x), vec2(.060, .054)), hpx)*smoothstep(.45, .8, uMouth.x));
        c = mix(c, mc, im); glow += mc*im*.22; brushy *= 1. - im; inkLine = max(inkLine*(1. - im), in_(abs(dm + .002) - .0042, hpx)); }
`,
};
