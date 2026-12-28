// The simulation says what happened. This says what it looks, sounds and feels like.
import * as THREE from 'three';
import type { SfxName } from '../audio/sfx.ts';
import type { EntityKind, ItemId, KnockableModel, SimEvent, TrackData } from '../core/types.ts';
import type { BurstKind, FxSystem, WordOptions } from '../gfx/fx.ts';
import { CEL_HIT } from '../gfx/fx/kinds.ts';
import { G } from '../gfx/toon.ts';
import type { RaceSim } from '../sim/race.ts';
import { clamp01 } from '../core/math.ts';
import { DUST, BOOST_COLOR, TIER_COLORS, type RacerView } from './racer.ts';
import type { Mood, Sound } from './sound.ts';

/** What happens to the view of one local player: a kick for the camera, a wash of colour, a buzz in the hand. */
export interface Feel {
  shake(cat: number, power: number): void;
  flash(cat: number, color: string, power: number): void;
  rumble(cat: number, power: number, seconds: number): void;
  /** A ledge is coming: the closing ring. */
  ledge(cat: number, pos: THREE.Vector3, eta: number): void;
  grabbed(cat: number, perfect: boolean): void;
  /** Something hard has just happened. Only the animated look shows it: with wedges that point at the cat. */
  impact(cat: number, power: number): void;
}

const KNOCK: Record<KnockableModel['sound'], [SfxName, BurstKind]> = {
  ceramic: ['knockCeramic', 'shards'], glass: ['knockGlass', 'glass'], metal: ['knockMetal', 'stars'], wood: ['knockWood', 'splinters'], paper: ['knockPaper', 'paper'], plastic: ['knockPlastic', 'dust'], plant: ['knockPlant', 'soil'], soft: ['knockSoft', 'dust'],
};
const USE: Record<ItemId, SfxName> = { kibble: 'kibble', catnip: 'catnip', catnip3: 'catnip', hairball: 'hairball', yarn: 'yarnRoll', cucumber: 'cucumber', box: 'boxOn', feather: 'feather', hiss: 'hiss', tuna: 'tuna', cone: 'cone', reddot: 'reddot', roomba: 'roomba' };
const POP: Record<EntityKind, BurstKind> = { hairball: 'dust', yarn: 'yarn', cucumber: 'water', reddot: 'reddot', hiss: 'hiss' };
const v = new THREE.Vector3(), w = new THREE.Vector3(), d = new THREE.Vector3();

/** What a drawn cat says when it comes down hard. */
const THUD = ['PLOP!', 'OOF!', 'THUD!', 'FLUMP!'];

export class Presenter {
  private fx: FxSystem; private audio: Sound; private race: RaceSim; private track: TrackData; private racers: readonly RacerView[]; private feel: Feel;
  private hush: boolean; private spoke: number[]; private lastAny = -9; private rollT = 0; private lastPlace: number[] = []; private bells = new Map<string, number>();

  constructor(o: { fx: FxSystem; audio: Sound; race: RaceSim; racers: readonly RacerView[]; feel: Feel; mute?: boolean }) {
    this.fx = o.fx; this.audio = o.audio; this.race = o.race; this.track = o.race.track; this.racers = o.racers; this.feel = o.feel; this.hush = o.mute ?? false; this.spoke = o.racers.map(() => -9);
    this.giants = this.track.style.giants ?? 0; if (this.giants) for (let i = 0; i < 8; i++) { G.uPaws.value[i].set(0, -999, 0, 0); G.uSteps.value[i].set(0, -999, 0, 99); }
  }

  sfx(name: SfxName, cat = -1, vol = 1, rate = 1, pos?: THREE.Vector3): void {
    if (this.hush) return; const r = this.racers[cat]; if (r?.local && !pos) this.audio.sfx(name, { vol, rate }); else this.audio.sfx(name, { pos: pos ?? r?.pos, vol, rate });
  }
  /** Cats comment, but not all at once and not all the time. */
  say(cat: number, mood: Mood, chance = 1, gap = 2.4): void {
    if (this.hush) return; const t = this.race.time, r = this.racers[cat]; if (t - this.spoke[cat] < gap || (!r.local && t - this.lastAny < 0.35) || Math.random() > chance) return; this.spoke[cat] = t; this.lastAny = t;
    this.audio.voice(r.cat.def.voice, mood, r.local ? { vol: 0.9 } : { pos: r.pos, vol: 0.8 });
  }
  private lastWord = -9;
  /** A lettered word. In the animated look there is only ever one at a time, and it is gone before one would like to see the road behind it. */
  private word(text: string, at: THREE.Vector3, o: WordOptions, mine: boolean): void {
    if (this.track.style.cel) { const t = this.race.time; if (t - this.lastWord < (mine ? 0.2 : 0.5)) return; this.lastWord = t; o.time = 0.42; } this.fx.word(text, at, o);
  }
  private paws(cat: number): THREE.Vector3 { const P = this.racers[cat].visual.paws; return v.copy(P[2]).lerp(P[3], 0.5); }

  // ------------------------------------------------ giants (style.giants): the ground gives way a little wherever one of them comes down
  private giants: number; private tremor: number[] = []; private later: { t: number; name: SfxName; pos: THREE.Vector3; vol: number; rate: number }[] = []; private drumT = 0; private alarmT = -9;
  /** Somebody fifty feet tall comes down: a ring of dust, a thud below everything else, a short shake for whoever is near, and after a moment a car alarm. */
  private stamp(cat: number, power: number): void {
    const r = this.racers[cat], t = this.race.time, k = power * this.giants; if (cat < 8) G.uSteps.value[cat].set(r.pos.x, r.pos.y, r.pos.z, 0);
    this.fx.burst('landing', r.pos, { up: r.cat.nrm, color: this.dust(cat), scale: 0.8 + 0.5 * k, count: 0.6 + 0.8 * k }); this.sfx('giantStep', cat, (r.local ? 0.5 : 0.3) * k, 1.15 - 0.2 * k, r.local ? undefined : r.pos);
    this.racers.forEach((o, i) => { if (!o.local || t - (this.tremor[i] ?? -9) < 0.3) return; const near = clamp01(1 - o.pos.distanceTo(r.pos) / 24), p = k * near * (i === cat ? 0.2 : 0.26); if (p > 0.03) { this.tremor[i] = t; this.feel.shake(i, p); this.feel.rumble(i, p, 0.07); } });
    if (t - this.alarmT > 2.2 && Math.random() < 0.6 * k) { this.alarmT = t; this.later.push({ t: t + 0.35 + 0.3 * Math.random(), name: 'carHorn', pos: r.pos.clone(), vol: 0.22, rate: 1.5 + 0.35 * Math.random() }); }
  }
  private giantSteps(dt: number, locals: readonly number[]): void {
    const P = G.uPaws.value, S = G.uSteps.value; for (let i = 0; i < 8; i++) { S[i].w += dt; const r = this.racers[i]; if (r) P[i].set(r.pos.x, r.pos.y, r.pos.z, r.cat.state === 'ground' ? clamp01(r.cat.vel.length() / 14) * this.giants : 0); }
    this.later = this.later.filter((l) => { if (this.race.time < l.t) return true; this.sfx(l.name, -1, l.vol, l.rate, l.pos); return false; });
    // four paws on asphalt, heard from a few streets away
    const r = this.racers[locals[0]]; this.drumT -= dt; if (this.drumT <= 0 && r && r.cat.state === 'ground') { const v0 = r.cat.vel.length(); if (v0 > 9) { this.drumT = 9 / v0; this.sfx('giantStep', locals[0], 0.07 * this.giants, 1.7 + 0.2 * Math.random()); } }
  }

  /** Continuous little things that are not events. */
  update(dt: number, locals: readonly number[]): void {
    if (this.giants) this.giantSteps(dt, locals);
    this.rollT -= dt; if (this.rollT <= 0) for (const i of locals) if (this.race.items.held[i].rolling > 0) { this.rollT = 0.085; this.sfx('itemRoll', i, 0.5, 0.92 + 0.3 * Math.random()); break; }
  }

  handle(e: SimEvent): void {
    const { fx, racers, feel } = this;
    if ('cat' in e) {
      const r = racers[e.cat], c = r.cat, up = c.up, mine = r.local, at = r.pos;
      switch (e.t) {
        case 'jump': {
          const k = e.kind;
          if (k === 'super') { this.sfx('superjump', e.cat); fx.burst('feathers', r.body, { up, vel: c.vel, follow: r.body }); fx.burst('landing', at, { up }); feel.shake(e.cat, 0.25); }
          else if (k === 'wall' || k === 'kick') { this.sfx('wallJump', e.cat, 0.9); fx.burst('scratch', at, { dir: w.copy(c.wallN), up: d.copy(c.wallN), scale: 1.1 }); fx.burst('dust', at, { dir: w, up }); this.say(e.cat, 'chirp', 0.25); }
          else { this.sfx('jump', e.cat, mine ? 0.75 : 0.5, 0.97 + 0.06 * Math.random()); fx.burst('dust', at, { dir: w.copy(c.h).negate(), up, color: this.dust(e.cat) }); this.say(e.cat, 'mrrp', mine ? 0.16 : 0.08, 5); }
          break;
        }
        case 'land': {
          const hard = e.impact > 0.55; this.sfx(hard ? 'landHeavy' : 'land', e.cat, 0.35 + 0.6 * e.impact, 1.05 - 0.1 * e.impact);
          if (e.impact > 0.22) fx.burst(hard ? 'landing' : 'dust', at, { up: c.nrm, dir: w.copy(c.h).negate(), color: this.dust(e.cat), scale: 0.7 + e.impact * 0.6 });
          if (hard) { feel.shake(e.cat, 0.12 + (e.impact - 0.55) * 0.5); feel.rumble(e.cat, e.impact * 0.5, 0.09); if (this.track.style.cel && mine) { feel.impact(e.cat, 0.45 + 0.3 * e.impact); this.word(THUD[Math.floor(Math.random() * THUD.length)], w.copy(at).addScaledVector(up, 1.9), { follow: r.body, scale: 0.8 }, true); } } if (this.giants && e.impact > 0.2) this.stamp(e.cat, 0.45 + 0.55 * e.impact); break;
        }
        case 'drift-start': this.sfx('driftStart', e.cat, 0.6); fx.burst('skid', this.paws(e.cat), { dir: w.crossVectors(c.h, up).multiplyScalar(-e.dir), up: c.nrm, color: this.dust(e.cat) }); if (this.giants) this.stamp(e.cat, 0.35); break;
        case 'drift-tier': if (e.tier > 0) { this.sfx((['tier1', 'tier2', 'tier3'] as const)[e.tier - 1], e.cat, mine ? 0.85 : 0.35); fx.burst((['spark1', 'spark2', 'spark3'] as const)[e.tier - 1], this.paws(e.cat), { up: c.state === 'wallrun' ? c.wallN : up, vel: c.worldVel(w) }); feel.rumble(e.cat, 0.12 * e.tier, 0.06); } break;
        case 'boost': {
          const big = e.kind === 'pad' || e.kind === 'item' || e.kind === 'zoomies' || e.tier >= 3; if (e.kind === 'pad') this.sfx('pad', e.cat); else if (e.kind !== 'zoomies' && e.tier > 0) this.sfx(big ? 'boostBig' : 'boost', e.cat, mine ? 0.9 : 0.5);
          const tint = e.kind === 'drift' || e.kind === 'wall' ? TIER_COLORS[Math.min(3, Math.max(1, e.tier))] : e.kind === 'pad' || e.kind === 'item' || e.kind === 'zoomies' ? null : BOOST_COLOR[e.kind]; // the flame has the colour of the trail it leaves
          if (e.tier > 0 || e.kind === 'pad') fx.burst(big ? 'boostBig' : 'boost', this.paws(e.cat), { dir: w.copy(c.h).negate(), up, vel: c.worldVel(d), follow: r.body, ...(tint ? { color: tint } : {}) });
          if (big) { feel.shake(e.cat, 0.16); feel.rumble(e.cat, 0.45, 0.16); r.cheer(1.2); } if (e.kind === 'pad' || e.kind === 'item') this.say(e.cat, 'happy', 0.3); break;
        }
        case 'wall-start': this.sfx('wallStart', e.cat, 0.8); fx.burst('scratch', at, { dir: w.copy(c.h).negate(), up: d.copy(c.wallN) }); break;
        case 'climb-start': this.sfx('climb', e.cat, 0.8); fx.burst('scratch', w.copy(at).addScaledVector(up, 1.2), { dir: d.copy(up).negate(), up: c.wallN }); break;
        case 'ledge-cue': if (mine) { feel.ledge(e.cat, e.pos, e.eta); this.sfx('ledge', e.cat, 0.45); } break;
        case 'mantle':
          feel.grabbed(e.cat, e.perfect);
          if (e.perfect) { this.sfx('purrfect', e.cat, mine ? 1 : 0.4); fx.burst('purrfect', e.pos, { up, follow: r.body }); r.cheer(1.6); feel.rumble(e.cat, 0.25, 0.08); }
          else { this.sfx('mantle', e.cat, 0.7); fx.burst('dust', e.pos, { up, dir: w.copy(c.h).negate(), color: this.dust(e.cat) }); } break;
        case 'rail-on': this.sfx('railOn', e.cat, 0.8); fx.burst('stars', at, { up, count: 0.4, scale: 0.6 }); break;
        case 'trick': this.sfx('trick', e.cat, mine ? 0.8 : 0.35, 0.95 + e.id * 0.05); fx.burst('trick', r.body, { up, scale: 0.8, vel: c.worldVel(w), follow: r.body }); break;
        case 'trick-land': if (e.idle) this.sfx('trickLand', e.cat, mine ? 0.35 : 0.15); else if (e.ok) { this.sfx('trickLand', e.cat, mine ? 0.8 : 0.35); fx.burst('trickland', at, { up: c.nrm, follow: r.body }); r.cheer(1); } else { this.sfx('stumble', e.cat, 0.9); fx.burst('sweat', r.visual.headWorld, { follow: r.body }); feel.shake(e.cat, 0.3); r.sulk(1.4); } break;
        case 'glide': if (e.on) this.sfx('glideOn', e.cat, 0.6); break;
        case 'bounce': this.sfx('bounce', e.cat, 0.9, 0.95 + 0.1 * Math.random()); fx.burst('bounce', at, { up: c.nrm }); this.say(e.cat, 'trill', 0.35); feel.rumble(e.cat, 0.3, 0.1); break;
        case 'bonk': if (e.force > 0.12) { this.sfx('bonk', e.cat, 0.4 + 0.6 * e.force); fx.burst('bonk', r.visual.headWorld, { up, count: 0.4 + e.force * 0.6, scale: 0.7 + e.force * 0.3, follow: r.body }); feel.shake(e.cat, 0.15 + 0.35 * e.force); feel.rumble(e.cat, 0.3 + 0.4 * e.force, 0.12); r.sulk(1); if (e.force > 0.5) this.say(e.cat, 'angry', 0.6); } break;
        case 'bump': { const o = racers[e.other]; w.copy(r.body).lerp(o.body, 0.5); this.sfx('bump', mine ? e.cat : o.local ? e.other : -1, 0.35 + 0.6 * e.force, 1, mine || o.local ? undefined : w); fx.burst('dust', w, { up, scale: 0.8 }); for (const x of [e.cat, e.other]) { feel.shake(x, 0.08 + e.force * 0.25); feel.rumble(x, 0.2 + 0.4 * e.force, 0.07); } if (e.force > 0.35) { this.say(e.cat, 'angry', 0.3); o.sulk(1); } break; }
        case 'hit': this.hit(e, r, up); break;
        case 'block': this.sfx('boxBlock', e.cat); fx.burst('cardboard', r.body, { up, vel: c.worldVel(w) }); feel.shake(e.cat, 0.25); break;
        case 'portal': r.interrupt(); this.sfx('portal', e.cat, mine ? 0.9 : 0.4); fx.burst('poof', w.copy(e.from).addScaledVector(up, 0.7), { up, scale: 1.2 }); fx.burst('stars', d.copy(e.to).addScaledVector(up, 0.7), { up, count: 0.7 }); feel.flash(e.cat, '#dff2ff', 0.75); feel.rumble(e.cat, 0.4, 0.12); break;
        case 'carried': this.sfx('splash', e.cat, 0.8); fx.burst('splash', at, { up }); r.wet = 1; this.say(e.cat, 'trill', 0.8); feel.rumble(e.cat, 0.4, 0.2); break;
        case 'splash': this.sfx('splash', e.cat); fx.burst('splash', e.pos, { up }); r.wet = 1; this.say(e.cat, 'yowl', 0.9); feel.rumble(e.cat, 0.5, 0.25); break;
        case 'fall': this.sfx('fall', e.cat, mine ? 0.8 : 0.3); r.interrupt(); this.say(e.cat, 'yowl', mine ? 0.7 : 0.4); break;
        case 'respawn': r.interrupt(); this.sfx('respawn', e.cat, mine ? 0.7 : 0.25); fx.burst('poof', c.pos, { up }); break;
        case 'item-box': this.sfx('boxPop', e.cat, mine ? 0.8 : 0.4, 0.95 + 0.1 * Math.random()); fx.burst('itembox', this.race.boxes[e.box].pos, { up, vel: c.worldVel(w) }); break;
        case 'item-get': if (mine) this.sfx('itemGet', e.cat, 0.8); break;
        case 'item-use': this.use(e.cat, e.item, r, up); break;
        case 'kibble': this.sfx('kibble', e.cat, mine ? 0.5 : 0.16, 1 + 0.045 * (c.kibble % 10)); if (mine) fx.burst('kibble', e.pos, { up, vel: c.worldVel(w).multiplyScalar(0.5) }); break;
        case 'knock': { const m = this.track.knockModels[e.kind], [s, b] = KNOCK[m?.sound ?? 'plastic']; this.sfx(s, -1, mine ? 0.9 : 0.55, 0.92 + 0.16 * Math.random(), e.pos); fx.burst(b, e.pos, { vel: c.worldVel(w).multiplyScalar(0.4), count: 0.7 }); if (this.giants) { /* houses go like a kicked sandcastle */ fx.burst('landing', e.pos, { scale: 1.15, count: 1.3, color: '#efd9c4' }); fx.burst('dust', d.copy(e.pos).addScaledVector(up, 0.8), { scale: 1.2, count: 1.6, color: '#e3cbbd', vel: c.worldVel(w).multiplyScalar(0.3) }); this.sfx('topple', -1, mine ? 0.4 : 0.2, 1.25 + 0.3 * Math.random(), e.pos); } break; }
        case 'zoomies-ready': if (mine) this.sfx('zoomiesReady', e.cat, 0.8); fx.burst('exclaim', r.visual.headWorld, { follow: r.body }); break;
        case 'zoomies': if (e.on) { this.sfx('zoomies', e.cat, mine ? 1 : 0.6); fx.burst('zoomies', r.body, { up, dir: w.copy(c.h).negate(), follow: r.body, vel: c.worldVel(d) }); this.say(e.cat, 'yowl', 0.9, 0.5); feel.shake(e.cat, 0.45); feel.flash(e.cat, '#ff9ad8', 0.35); feel.rumble(e.cat, 0.8, 0.3); } break;
        case 'overtake': if (mine) { this.sfx('overtake', e.cat, 0.55); fx.burst('overtake', r.body, { up, vel: c.worldVel(w), follow: r.body }); r.cheer(0.8); if (e.place === 1) this.say(e.cat, 'happy', 0.7); } else { const was = this.lastPlace; for (const o of racers) if (o.local && this.race.place[o.cat.index] === e.place + 1 && was[o.cat.index] === e.place) { this.sfx('overtaken', o.cat.index, 0.4); this.say(e.cat, 'trill', 0.4); } } break;
        case 'lap': if (mine) this.sfx('lap', e.cat, 0.8); break;
        case 'final-lap': if (mine) this.sfx('finalLap', e.cat); break;
        case 'finish': if (c.retired) break; /* it has a box now */ fx.burst('confetti', r.body, { up, count: mine ? 1.6 : 0.7, scale: 1.2, vel: c.worldVel(w).multiplyScalar(0.6) }); if (mine) { if (!this.race.playersDone) this.sfx('finish', e.cat); /* the last one home gets a real jingle */ this.sfx('crowd', e.cat, 0.7); r.cheer(e.place <= 3 ? 9 : 1); if (e.place > 4) r.sulk(6); this.say(e.cat, e.place <= 3 ? 'happy' : 'sad', 1, 0); } break;
        case 'trigger': if (e.name.startsWith('sfx:')) { const n = e.name.slice(4) as SfxName, t = this.race.time, key = mine ? `${n} mine` : n; if (t - (this.bells.get(key) ?? -9) > 2.5) { /* a robot far away must not swallow one's own */ this.bells.set(key, t); this.sfx(n, -1, 0.9, 1, r.pos); } } break;
      }
      for (const o of racers) if (o.local) this.lastPlace[o.cat.index] = this.race.place[o.cat.index];
    } else if (e.t === 'entity-pop') {
      fx.burst(POP[e.kind], e.pos, { scale: 1.1 }); if (e.kind === 'cucumber') { fx.burst('leaves', e.pos, { color: '#7cc04a', count: 0.5 }); this.sfx('knockSoft', -1, 0.7, 1.3, e.pos); } else if (e.kind === 'hairball') this.sfx('hairballBounce', -1, 0.7, 0.9, e.pos); else if (e.kind === 'yarn') this.sfx('yarnHit', -1, 0.6, 1.1, e.pos);
    }
  }

  private dust(cat: number): string { const f = this.racers[cat].cat.surf.foot; return (f && DUST[f]) || '#f4e4c6'; }

  private hit(e: Extract<SimEvent, { t: 'hit' }>, r: RacerView, up: THREE.Vector3): void {
    const { fx, feel } = this, i = e.cat;
    if (e.by === 'cone') { this.sfx('cone', i, r.local ? 0.9 : 0.3); fx.burst('poof', r.visual.headWorld, { up, scale: 0.8 }); this.say(i, 'sad', 0.8); return; }
    const S: Partial<Record<typeof e.by, SfxName>> = { yarn: 'yarnHit', reddot: 'reddotHit', tuna: 'bump', hazard: e.kind === 'squash' ? 'squash' : 'hit' }; this.sfx(S[e.by] ?? (e.kind === 'spin' ? 'spin' : e.kind === 'squash' ? 'squash' : 'hit'), i, 0.95);
    if (e.kind === 'spin') this.sfx('hit', i, 0.6);
    fx.burst('stars', r.body, { up, follow: r.body }); if (e.by === 'yarn') fx.burst('yarn', r.body, { up }); if (e.by === 'cucumber') fx.burst('exclaim', r.visual.headWorld, { follow: r.body, scale: 1.4 }); if (e.by === 'hazard' && e.kind === 'squash') fx.burst('landing', r.pos, { up, scale: 1.2 });
    if (this.track.style.cel) for (const l of CEL_HIT) fx.layer(l, r.body, { up, follow: r.body });
    this.word(e.kind === 'launch' ? 'YEOW!' : e.kind === 'squash' ? 'SPLAT!' : e.kind === 'bonk' ? 'BONK!' : e.kind === 'tangle' ? 'TWANG!' : e.kind === 'pounce' ? 'MINE!' : 'POW!', w.copy(r.visual.headWorld).addScaledVector(up, 1), { follow: r.body, scale: 1.15 }, r.local);
    this.say(i, e.kind === 'spin' ? 'angry' : 'yowl', 1, 0.6); r.sulk(3); feel.impact(i, 1); feel.shake(i, 0.55); feel.flash(i, '#ffffff', 0.25); feel.rumble(i, 0.9, 0.28);
    if (e.from >= 0 && e.from !== i) { const by = this.racers[e.from]; by.cheer(2); if (e.by !== 'bump') this.say(e.from, 'happy', 0.5); }
  }

  private use(i: number, item: ItemId, r: RacerView, up: THREE.Vector3): void {
    const { fx, feel } = this, c = r.cat; this.sfx(USE[item], i, r.local ? 0.95 : 0.6); c.worldVel(w);
    switch (item) {
      case 'catnip': case 'catnip3': fx.burst('catnip', r.body, { up, vel: w, follow: r.body }); this.say(i, 'happy', 0.5); break;
      case 'hairball': fx.burst('dust', r.visual.headWorld, { dir: d.copy(c.h), up, color: '#a88a6a' }); break;
      case 'kibble': fx.burst('kibble', r.body, { up, vel: w }); break;
      case 'box': fx.burst('cardboard', r.body, { up, count: 0.4, vel: w }); break;
      case 'hiss': fx.burst('hiss', r.pos, { up, follow: r.pos }); this.say(i, 'hiss', 1, 0); feel.shake(i, 0.35); break;
      case 'tuna': fx.burst('tuna', r.body, { up, follow: r.body, vel: w }); feel.flash(i, '#ffe08a', 0.3); this.say(i, 'happy', 1, 0); break;
      case 'cone': this.say(i, 'happy', 0.8, 0); break;
      case 'roomba': fx.burst('poof', r.pos, { up }); break;
      case 'reddot': fx.burst('reddot', r.body, { up }); break;
      default: break;
    }
  }

  /** How exciting it is right now, 0..1, for the music. */
  static heat(race: RaceSim, i: number): number { const c = race.cats[i]; return clamp01(0.35 + (c.boostT > 0 ? 0.25 : 0) + (c.zoomT > 0 || c.tunaT > 0 ? 0.4 : 0) + (race.place[i] <= 2 ? 0.15 : 0) + (race.ctx.finalT >= 0 ? 0.15 : 0)); }
}
