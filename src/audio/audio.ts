// The sound of the game while it runs. Everything here is mixing: the sounds themselves are rendered by the other files, in workers, and
// arrive as finished buffers (see render.ts for why nothing is synthesised live: it costs nothing to play and never stutters).
//
//   cats, sounds, voices, places ──> world (muffled a little) ──┐
//   echo of the place             ──────────^                   ├──> master ──> glue ──> ceiling ──> speakers
//   interface sounds, jingles     ──────────────────────────────┤
//   song stems ──> fade ──> duck ──> muffle ────────────────────┘
//
// Nothing here needs to be ready: sounds asked for before they are rendered, or before the player has touched anything, are simply not
// played, and music, places and cats start as soon as they can.
import { AMBIENCES, type Happening, type Place } from './ambience.ts';
import { SR, db } from './dsp.ts';
import { CAT_LOOPS, CatSound, STEP_TAKES, type CatLoop, type CatStage, type CatState, type Heard, type Point } from './purr.ts';
import { STEMS, type RenderedSong, type Stem } from './sequencer.ts';
import { LOCAL_FROM, SFX_NAMES, inTune, levelOf, takesOf, type SfxName } from './sfx.ts';
import type { Job } from './render.ts';
import { stage } from './karaoke.ts';
import { Studio, toBuffer } from './studio.ts';
import { MOODS, takesFor, type Mood } from './voice.ts';
import type { CatVoice, FootSound } from '../core/types.ts';

export type { SfxName, Mood, Place, CatState };

/** Sounds that belong to the interface or the show rather than to the world: always clear, never echoing, never muffled. */
const FLAT = new Set<SfxName>(['count', 'go', 'lap', 'finalLap', 'finish', 'unlock', 'camera', 'itemRoll', 'uiMove', 'uiSelect', 'uiBack', 'uiError', 'uiStart', 'uiToggle']);
/** The music steps back for these: [how loud it stays, for how many seconds]. */
const DUCK: Partial<Record<SfxName, [number, number]>> = {
  go: [0.65, 0.5], finalLap: [0.1, 2.3], finish: [0.12, 3.1], unlock: [0.1, 4.2],
  zoomies: [0.55, 1.2], zoomiesReady: [0.7, 0.8], tuna: [0.45, 2.2], hiss: [0.6, 0.6], thunder: [0.7, 1.5],
  organSting: [0.4, 1.4], monsterYawn: [0.65, 2.4], topple: [0.75, 1.6], cannon: [0.7, 0.7], siren: [0.75, 3],
};
/** Songs of the menus and the jingles: nobody takes their band apart, so they are kept as one buffer instead of three, and they stay in memory. */
const WHOLE = new Set(['title', 'menu', 'flyover', 'results', 'bedtime', 'jingle_win', 'jingle_lose', 'jingle_podium']);
/** What usually follows a song is rendered while it plays, so that it can start on the dot. (After the last lap of a race come the results.) */
const NEXT: Record<string, string> = { title: 'menu', menu: 'flyover', results: 'jingle_podium' };
/** Who renders what: the accompaniment is as much work as all the rest, so two workers share it. */
const SHARES: [Stem, [number, number]?][] = [['music', [0, 2]], ['music', [1, 2]], ['drums'], ['lead'], ['final']];
/** The takes of these are the steps of a tune: asked for again within so many seconds, they go one step further. */
const WALK: Partial<Record<SfxName, number>> = { kibble: 1.4, itemRoll: 0.4 };
/** Rendered first, because they may be wanted the moment somebody touches a key. */
const FIRST: SfxName[] = ['uiMove', 'uiSelect', 'uiBack', 'uiToggle', 'uiError', 'uiStart', 'whoosh', 'pageTurn', 'camera', 'count', 'go', 'jump', 'land', 'driftStart', 'tier1', 'tier2', 'tier3', 'boost', 'purrfect'];
/** What paws can play on a piano: root, fifth, octave, ninth and twelfth. None of them is ever wrong, in major or in minor. */
const KEYS = [0, 7, 12, 14, 19];
const FEET: FootSound[] = ['wood', 'tile', 'stone', 'grass', 'dirt', 'sand', 'metal', 'carpet', 'paper', 'glass', 'snow', 'water', 'cloth', 'yarn', 'leaves', 'neon', 'keys'];

const NEAR = 13; // units at which something is half as loud as next to your ears
const FAR = 110; // beyond this nothing is heard
const clamp = (x: number, lo = 0, hi = 1): number => Math.min(hi, Math.max(lo, x));
const smooth = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** Volume sliders: half way is a little less than half as loud, and the bottom is silence. */
const slider = (v: number): number => clamp(v) ** 1.25;

/** One of the fixed number of sounds that can play at once. Those of the interface are only louder or softer; those of the world are also somewhere: dull when far, left or right, with an echo. */
interface Channel { gain: GainNode; there: { lp: BiquadFilterNode; pan: StereoPannerNode; send: GainNode } | null; src: AudioBufferSourceNode | null; name: string; loud: number; since: number; until: number }
interface Shot { pos?: Point; vol?: number; rate?: number; pan?: number; wet?: number; level: number; same: number; gap: number; pool: Channel[] }

export class AudioEngine {
  readonly music: Music;
  /** Resolves when every sound effect is in memory. Nobody has to wait for it, but a loading screen may. */
  readonly ready: Promise<void>;
  private studio = new Studio();
  private ctx: BaseAudioContext | null = null;
  private volumes = { master: 0.8, music: 0.7, sfx: 0.9 };
  private touched = Infinity; // when the player last did something that lets the browser make noise; Infinity without speakers

  private master!: GainNode; private world!: GainNode; private veil!: BiquadFilterNode; private flat!: GainNode; private sfxVolume!: GainNode; private echoIn!: GainNode;
  private echo: { node: ConvolverNode; out: GainNode } | null = null;
  private channels: Channel[] = []; private paws: Channel[] = []; private front: Channel[] = [];

  private bank = new Map<string, AudioBuffer>(); private making = new Map<string, Promise<AudioBuffer>>();
  private lastTake = new Map<string, number>(); private lastTime = new Map<string, number>();
  private steps = new Map<SfxName, number>();

  private ears: { pos: Point; right: Point }[] = []; private earCount = 0;
  private fair = 1; // several players at one screen: everybody's own noises step back a little, or four of them would drown the band
  private heard: Heard = { gain: 1, pan: 0, cutoff: 20000 };
  private cats: Seat[] = [];
  private stage: CatStage | null = null;
  private loops = {} as Record<CatLoop, AudioBuffer | null>;
  private purrs = new Map<number, [AudioBuffer | null, AudioBuffer | null]>();

  private place: Place | null = null; private bed: { place: Place; src: AudioBufferSourceNode; gain: GainNode } | null = null;
  private due: { name: string; what: Happening; at: number }[] = [];
  private retired: { node: AudioNode; at: number }[] = []; // silent from that time on, and cut off by the next `tick`

  /** `context` is for tools that listen to the engine without speakers (an OfflineAudioContext). */
  constructor(o: { context?: BaseAudioContext } = {}) {
    this.music = new Music(this.studio);
    const jobs: Promise<unknown>[] = [];
    const urgent = (n: SfxName): number => { const i = FIRST.indexOf(n); return i < 0 ? (SFX_NAMES.indexOf(n) < LOCAL_FROM ? 4 : 8) : i < 6 ? 0 : 2; };
    for (const name of SFX_NAMES) for (let k = 0; k < takesOf(name); k++) jobs.push(this.fetch(`${name}/${k}`, { kind: 'sfx', name, take: k }, urgent(name) + (k ? 1 : 0)));
    this.ready = Promise.all(jobs).then(() => undefined);
    for (const name of Object.keys(CAT_LOOPS) as CatLoop[]) { this.loops[name] = null; void this.fetch(name, { kind: 'loop', name }, 5).then((b) => { this.loops[name] = b; }); }
    for (const foot of FEET) for (let k = 0; k < STEP_TAKES; k++) void this.fetch(`step/${foot}/${k}`, { kind: 'step', foot, take: k }, 6);
    if (o.context) this.wire(o.context);
  }

  /** The audio context once there is one, for tools that want to play something of their own. */
  get context(): BaseAudioContext | null { return this.ctx; }

  /** Call from any click, tap or key press, as often as you like: browsers only let a page make noise after the player has touched it. */
  async unlock(): Promise<void> {
    this.touched = performance.now();
    if (!this.ctx) {
      const ctx = new AudioContext({ sampleRate: SR, latencyHint: 'interactive' });
      this.wire(ctx);
      setInterval(() => { if (ctx.state === 'running') this.tick(); }, 200);
      // nobody wants to hear a game they cannot see
      document.addEventListener('visibilitychange', () => { void (document.hidden ? ctx.suspend() : ctx.resume()); });
    }
    const ctx = this.ctx as AudioContext;
    if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise((go) => setTimeout(go, 400))]); // without a real gesture resume() never answers
  }

  private wire(ctx: BaseAudioContext): void {
    this.ctx = ctx;
    const gain = (value: number, to?: AudioNode): GainNode => { const g = ctx.createGain(); g.gain.value = value; if (to) g.connect(to); return g; };
    // The ceiling only touches peaks above -2 dB: up to there it is a straight line, then it bends over and never quite reaches full scale.
    const ceiling = ctx.createWaveShaper(), curve = new Float32Array(4097), knee = 0.8;
    for (let i = 0; i <= 4096; i++) { const x = (i / 2048 - 1) * 2, a = Math.abs(x); curve[i] = Math.sign(x) * (a <= knee ? a : knee + (0.985 - knee) * Math.tanh((a - knee) / (0.985 - knee))); }
    ceiling.curve = curve;
    const trim = gain(0.5, ceiling); // the curve covers -2..+2, so that overshoots bend instead of being cut off
    ceiling.connect(ctx.destination);
    const glue = ctx.createDynamicsCompressor();
    glue.threshold.value = -12; glue.knee.value = 10; glue.ratio.value = 3; glue.attack.value = 0.006; glue.release.value = 0.16;
    glue.connect(gain(db(LIFT - GLUE_MAKEUP), trim));
    this.master = gain(0, glue);
    this.sfxVolume = gain(0, this.master);
    this.flat = gain(1, this.sfxVolume);
    this.world = gain(1); this.veil = ctx.createBiquadFilter(); this.veil.type = 'lowpass'; this.veil.frequency.value = 20000; this.veil.Q.value = 0.3;
    this.world.connect(this.veil); this.veil.connect(gain(WORLD, this.sfxVolume));
    this.echoIn = gain(1);
    const idle = { src: null, name: '', loud: 0, since: 0, until: 0 };
    const somewhere = (): Channel => {
      const lp = ctx.createBiquadFilter(), g = gain(0), pan = ctx.createStereoPanner(), send = gain(0, this.echoIn);
      lp.type = 'lowpass'; lp.frequency.value = 20000; lp.Q.value = 0.3;
      lp.connect(g); g.connect(pan); pan.connect(this.world); pan.connect(send);
      return { gain: g, there: { lp, pan, send }, ...idle };
    };
    this.channels = Array.from({ length: 22 }, somewhere); this.paws = Array.from({ length: 7 }, somewhere); this.front = Array.from({ length: 8 }, () => ({ gain: gain(0, this.flat), there: null, ...idle }));
    this.stage = { ctx, out: this.world, own: 1, loop: (n) => this.loops[n], purr: (v, running) => this.purr(v, running), hear: (p) => this.hear(p) };
    this.music.wire(ctx, this.master, (x) => this.muffleWorld(x), (node, at) => { this.retired.push({ node, at }); });
    this.setVolumes(this.volumes);
    if (this.place) this.arrive(this.place);
  }

  setVolumes(v: { master: number; music: number; sfx: number }): void {
    this.volumes = { ...v };
    this.music.volume(slider(v.music));
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(slider(v.master), t, 0.02); this.sfxVolume.gain.setTargetAtTime(slider(v.sfx), t, 0.02);
  }

  // ---------------------------------------------------------------------------------------------- where we are

  /** Where the players listen from, normally the cameras. `right` points to the right of the screen. */
  setListeners(l: { pos: Point; right: Point }[]): void {
    this.earCount = l.length;
    if (this.stage) this.stage.own = l.length > 1 ? l.length ** -0.4 : 1;
    this.fair = l.length > 1 ? l.length ** -0.3 : 1;
    for (let i = 0; i < l.length; i++) {
      const e = (this.ears[i] ??= { pos: { x: 0, y: 0, z: 0 }, right: { x: 1, y: 0, z: 0 } }), { pos, right } = l[i];
      e.pos.x = pos.x; e.pos.y = pos.y; e.pos.z = pos.z; e.right.x = right.x; e.right.y = right.y; e.right.z = right.z;
    }
  }

  /** What a point in the world sounds like: as loud as it is for the player who is nearest to it. The result is overwritten by the next call. */
  private hear(p: Point): Heard {
    const h = this.heard;
    let best = Infinity, pan = 0;
    for (let i = 0; i < this.earCount; i++) {
      const e = this.ears[i], x = p.x - e.pos.x, y = p.y - e.pos.y, z = p.z - e.pos.z, d = Math.sqrt(x * x + y * y + z * z);
      if (d >= best) continue;
      best = d; pan = ((x * e.right.x + y * e.right.y + z * e.right.z) / Math.max(4, d)) * 0.85; // closer than four units there is no left and right worth hearing
    }
    if (this.earCount === 0) best = 0;
    if (this.earCount > 1) pan *= 0.4; // several players share the speakers: left on their screen is not left in the room
    h.gain = best > FAR ? 0 : (1 / (1 + (best / NEAR) ** 1.6)) * smooth(FAR, FAR * 0.7, best);
    h.pan = clamp(pan, -1, 1);
    h.cutoff = best < 14 ? 20000 : Math.max(1800, 20000 * 0.1 ** ((best - 14) / 80));
    return h;
  }

  /** Changes the room: its echo, its background and everything that happens in it now and then. */
  setSpace(place: Place): void {
    this.music.late = 0; // another race, even if it is in the same place
    if (place === this.place) return;
    this.place = place;
    if (this.ctx) this.arrive(place);
  }

  private arrive(place: Place): void {
    const ctx = this.ctx!, a = AMBIENCES[place], t = ctx.currentTime;
    if (this.bed) { const { src, gain } = this.bed; gain.gain.setTargetAtTime(0, t, 0.3); src.stop(t + 2); this.bed = null; }
    this.due = [];
    for (const key of this.bank.keys()) if (/^(bed|space|event)\//.test(key) && !['menu', place].includes(key.split('/')[1])) this.bank.delete(key); // megabytes for every place
    void this.fetch(`bed/${place}`, { kind: 'bed', place }, 3).then((buffer) => {
      if (this.place !== place || this.bed) return;
      const src = ctx.createBufferSource(), gain = ctx.createGain();
      src.buffer = buffer; src.loop = true; gain.gain.value = 0; gain.gain.setTargetAtTime(1 / WORLD, ctx.currentTime, 0.6);
      src.connect(gain); gain.connect(this.world); src.start(0, Math.random() * buffer.duration);
      this.bed = { place, src, gain };
    });
    void this.fetch(`space/${place}`, { kind: 'space', place }, 3).then((buffer) => {
      if (this.place !== place) return;
      const node = ctx.createConvolver(), out = ctx.createGain(), old = this.echo, now = ctx.currentTime;
      node.buffer = buffer; out.gain.value = 0; out.gain.setTargetAtTime(ECHO_GAIN, now, 0.08);
      this.echoIn.connect(node); node.connect(out); out.connect(this.world);
      this.echo = { node, out };
      if (old) { this.echoIn.disconnect(old.node); old.out.gain.setTargetAtTime(0, now + 0.3, 0.3); this.retired.push({ node: old.out, at: now + 3 }); }
    });
    for (const [name, what] of Object.entries(a.events)) {
      for (let k = 0; k < what.takes; k++) void this.fetch(`event/${place}/${name}/${k}`, { kind: 'event', place, name, take: k }, 7);
      this.due.push({ name, what, at: t + 0.5 + Math.random() * what.every[1] });
    }
  }

  /** Resolves when nothing is waiting to be rendered any more. For tools. */
  async settled(): Promise<void> { while (this.making.size) { await Promise.allSettled(this.making.values()); await new Promise((go) => setTimeout(go)); } }

  /** Housekeeping, a few times a second: the little things that happen in a place, and switching off what nobody hears. It goes by the clock of the sound, which waits while the page is hidden or a film is made picture by picture. */
  tick(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const t = ctx.currentTime;
    const swell = this.bed && AMBIENCES[this.bed.place].swell, more = swell ? db(swell * this.music.lateness()) : 1; // it rains harder
    if (swell) this.bed!.gain.gain.setTargetAtTime(more / WORLD, t, 3);
    for (const e of this.due) {
      if (t < e.at) continue;
      const [lo, hi] = e.what.every;
      e.at = t + lo + Math.random() * (hi - lo);
      const b = this.pick(`event/${this.place}/${e.name}`, e.what.takes), wide = e.what.wide ?? 0.9;
      if (b) this.shoot(b, `event/${e.name}`, { pan: (Math.random() * 2 - 1) * wide, vol: ((0.75 + 0.25 * Math.random()) * more) / WORLD, rate: 0.95 + 0.1 * Math.random(), wet: e.what.wet, level: 0.05, same: 2, gap: 0, pool: this.channels });
    }
    for (const c of this.cats) c?.sound?.rest(); // seats may be taken in any order
    for (let i = this.retired.length - 1; i >= 0; i--) if (t > this.retired[i].at) this.retired.splice(i, 1)[0].node.disconnect();
  }

  // -------------------------------------------------------------------------------------------- single sounds

  /** While the browser holds the sound back nothing may be played, or it would all pile up and burst out at once later. */
  private get awake(): boolean { return this.ctx !== null && (this.ctx.state === 'running' || performance.now() - this.touched < 400); }

  /**
   * Plays a sound: at a place in the world, or for the player alone when there is no `pos`. For the player two of them make a tune when they
   * come in quick succession, so they choose their own pitch: 'kibble' climbs a scale, a whole row of it all the way up, and 'itemRoll' is
   * one tick of the wheel (call it about twelve times a second).
   */
  sfx(name: SfxName, o: { pos?: Point; vol?: number; rate?: number } = {}): void {
    if (!this.awake || !SFX_NAMES.includes(name)) return; // tracks ask for sounds by name (sfx:...), and a slip of the pen must not stop the picture
    const takes = takesOf(name), walk = o.pos ? undefined : WALK[name], roll = name === 'itemRoll';
    let rate = o.rate ?? 1, take: number | undefined;
    if (walk) {
      const step = this.ctx!.currentTime - (this.lastTime.get(name) ?? -9) < walk ? (this.steps.get(name) ?? 0) + 1 : 0;
      this.steps.set(name, step);
      take = roll ? step % takes : Math.min(step, takes - 1);
      rate = roll ? 2 ** (Math.floor(step / takes) / 6) : 1; // the wheel goes round and round, a tone higher every time
    } else if (!inTune(name)) rate *= 1 + 0.07 * (Math.random() - 0.5); // nothing physical ever sounds the same twice
    const b = this.pick(name, takes, take);
    if (!b) return;
    const flat = FLAT.has(name), played = this.shoot(b, name, { pos: o.pos, vol: (o.vol ?? 1) * (o.pos || flat ? 1 : this.fair), rate, wet: this.place ? AMBIENCES[this.place].wet : 0, level: db(levelOf(name)), same: flat && !roll ? 1 : 3, gap: o.pos ? 0.05 : 0.03, pool: flat ? this.front : this.channels });
    const duck = DUCK[name];
    if (duck && played > 0.3) this.music.duck(duck[0], duck[1]);
  }

  /** A cat says something. A cat only has one mouth: whatever it was saying before is cut short. */
  voice(cat: CatVoice, mood: Mood, o: { pos?: Point; vol?: number } = {}): void {
    if (!this.awake) return;
    const id = voiceId(cat), key = `voice/${id}/${mood}`, takes = takesFor(cat, mood), b = this.pick(key, takes);
    const say = (buffer: AudioBuffer): void => { this.shoot(buffer, `voice/${id}`, { pos: o.pos, vol: (o.vol ?? 1) * (o.pos ? 1 : this.fair), rate: 1, wet: this.place ? AMBIENCES[this.place].wet : 0, level: 0.3, same: 1, gap: 0.12, pool: this.channels }); };
    if (b) { say(b); return; }
    const asked = this.ctx!.currentTime;
    for (let k = 0; k < takes; k++) void this.fetch(`${key}/${k}`, { kind: 'voice', cat, mood, take: k }, k ? 4 : 0).then((buffer) => { if (k === 0 && this.ctx!.currentTime - asked < 0.3) say(buffer); });
  }

  /** Renders everything these cats may want to say, so that nobody is speechless when it matters. Cats in a race are prepared by `cat()`. */
  prepareVoices(cats: CatVoice[], moods: Mood[] = MOODS): void {
    for (const cat of cats) for (const mood of moods) for (let k = 0; k < takesFor(cat, mood); k++) void this.fetch(`voice/${voiceId(cat)}/${mood}/${k}`, { kind: 'voice', cat, mood, take: k }, 6 + Math.min(2, k));
  }

  footstep(foot: FootSound, o: { pos: Point; vol: number; rate: number }): void {
    if (!this.awake) return;
    const b = this.pick(`step/${foot}`, STEP_TAKES);
    if (foot === 'keys') { const at = Math.abs(Math.floor((o.pos.x + o.pos.y + o.pos.z) / 3)) % 8, n = KEYS[at < 5 ? at : 8 - at]; o = { ...o, vol: o.vol * 1.5, rate: 2 ** ((this.music.root + n) / 12) * this.music.rate }; }
    if (b) this.shoot(b, 'step', { ...o, wet: this.place ? AMBIENCES[this.place].wet * 0.6 : 0, level: 0.12, same: 7, gap: 0.012, pool: this.paws });
  }

  /** A take of a sound that is not the one played last, or exactly the one asked for. Null when nothing is rendered yet. */
  private pick(name: string, takes: number, take?: number): AudioBuffer | null {
    let k = take ?? Math.floor(Math.random() * takes);
    if (take === undefined && takes > 1 && k === this.lastTake.get(name)) k = (k + 1) % takes;
    const b = this.bank.get(`${name}/${k}`) ?? this.bank.get(`${name}/0`) ?? null;
    if (b) this.lastTake.set(name, k);
    return b;
  }

  /**
   * Plays a buffer on a free channel and returns how loud it is here. Sounds that nobody would hear are not played at all. The same
   * sound at the same moment only plays once, and when it is crowded the quietest or oldest gives way.
   */
  private shoot(buffer: AudioBuffer, name: string, o: Shot): number {
    const ctx = this.ctx!, t = ctx.currentTime, h = o.pos ? this.hear(o.pos) : null, here = (h ? h.gain : 1) * (o.vol ?? 1), loud = here * o.level;
    if (here < 0.03) return 0;
    let same = 0, free: Channel | null = null, oldest: Channel | null = null, quietest: Channel | null = null;
    for (const c of o.pool) {
      if (t >= c.until) { free ??= c; continue; }
      if (c.name === name) { if (t - c.since < o.gap && c.loud > loud * 0.5) return here; same++; if (!oldest || c.since < oldest.since) oldest = c; }
      if (!quietest || c.loud * (1 - fadeAge(c, t)) < quietest.loud * (1 - fadeAge(quietest, t))) quietest = c;
    }
    let c = same >= o.same ? oldest : free;
    if (!c) { if (quietest!.loud * (1 - fadeAge(quietest!, t)) > loud) return 0; c = quietest!; }
    // a channel that is taken away from another sound needs a few milliseconds to let go of it
    let at = t;
    if (c.src && t < c.until) { c.gain.gain.cancelScheduledValues(t); c.gain.gain.setTargetAtTime(0, t, 0.004); c.src.stop(t + 0.016); at = t + 0.016; }
    const rate = o.rate ?? 1, src = ctx.createBufferSource(), { there } = c;
    src.buffer = buffer; src.playbackRate.value = rate; src.connect(there ? there.lp : c.gain);
    c.gain.gain.setValueAtTime(here * (there && buffer.numberOfChannels === 1 ? Math.SQRT2 : 1), at); // the panner turns a mono sound down by 3 dB
    if (there) {
      there.pan.pan.setValueAtTime(clamp(h ? h.pan : o.pan ?? 0, -1, 1), at);
      there.lp.frequency.setValueAtTime(h ? h.cutoff : 20000, at);
      there.send.gain.setValueAtTime((o.wet ?? 0) * (h ? 1 + 1.2 * (1 - h.gain) : 1), at); // far things are mostly echo
    }
    src.start(at);
    c.src = src; c.name = name; c.loud = loud; c.since = t; c.until = at + buffer.duration / rate + 0.01;
    this.lastTime.set(name, t);
    return here;
  }

  /** Finds a buffer or has it rendered. */
  private fetch(key: string, job: Job, urgency: number): Promise<AudioBuffer> {
    const have = this.bank.get(key);
    if (have) return Promise.resolve(have);
    let p = this.making.get(key);
    if (!p) {
      p = this.studio.render(job, urgency).then(({ audio }) => toBuffer(audio)).then((b) => { this.bank.set(key, b); return b; }).finally(() => this.making.delete(key));
      this.making.set(key, p);
    }
    return p;
  }

  // ----------------------------------------------------------------------------------------------------- cats

  /** The purr, claws and wind of cat number `i`. Call `set` every frame; a cat nobody reports on falls silent by itself. */
  cat(i: number): { set(o: CatState): void; stop(): void } { return (this.cats[i] ??= new Seat(() => this.stage)); }

  private purr(voice: CatVoice, running: boolean): AudioBuffer | null {
    const id = voiceId(voice);
    let p = this.purrs.get(id);
    if (!p) {
      const pair: [AudioBuffer | null, AudioBuffer | null] = [null, null];
      this.purrs.set(id, (p = pair));
      for (const k of [0, 1]) void this.fetch(`purr/${id}/${k}`, { kind: 'purr', cat: voice, effort: k }, 1).then((b) => { pair[k] = b; });
      this.prepareVoices([voice]);
    }
    return p[running ? 1 : 0];
  }

  private muffleWorld(x: number): void {
    const t = this.ctx!.currentTime;
    this.veil.frequency.setTargetAtTime(20000 * (1500 / 20000) ** x, t, 0.06); this.world.gain.setTargetAtTime(1 - 0.35 * x, t, 0.06);
  }
}

/** One cat's place in the race. It exists before there is anything to play sound with. */
class Seat {
  sound: CatSound | null = null;
  private stage: () => CatStage | null;
  constructor(stage: () => CatStage | null) { this.stage = stage; }
  set(o: CatState): void {
    if (!this.sound) { const s = this.stage(); if (!s) return; this.sound = new CatSound(s); }
    this.sound.set(o);
  }
  stop(): void { this.sound?.stop(); }
}

const GLUE_MAKEUP = 2.9; // dB that browsers add behind a compressor with these settings (measured); taken off again
const LIFT = 1.5; // dB: a race with everything going on then peaks just below the ceiling
const WORLD = db(-2.5); // the cats and their noises make room for the music; the places are quiet enough as they are
const ECHO_GAIN = 2.2; // convolvers normalise their impulse response to something very quiet
const fadeAge = (c: Channel, t: number): number => clamp((t - c.since) / Math.max(0.05, c.until - c.since));
/** Two cats with the same throat share their sounds. */
const voiceId = (v: CatVoice): number => ('human' in v ? -1 : 1) * (Math.round(v.pitch * 100) * 1e6 + Math.round(v.formant * 100) * 1e3 + Math.round(v.rasp * 100));

// -------------------------------------------------------------------------------------------------------- music

/** One buffer of a song: a stem, or 'stem@version' where the song has versions. */
type Part = Stem | `${Stem}@${string}`;
/** `all`: everything has been rendered. A song with versions starts as soon as its first one is there. */
interface Loaded { id: string; stems: Partial<Record<Part, AudioBuffer>>; info: RenderedSong; all: boolean }
/** `since`: when the parts that came in last begin to play. Until then nobody touches the faders, or they would open for somebody who is not there yet. */
interface Playing { song: Loaded; hurried: boolean; since: number; mix: GainNode; stems: Partial<Record<Part, { src: AudioBufferSourceNode; gain: GainNode }>> }
/** What a layer of a song with versions is playing: `on`, and `x` (0..1) of the way over to `to`. */
interface Slot { on?: string; to?: string; x: number }
const partsOf = (x: { stems: Partial<Record<Part, unknown>> }): Part[] => Object.keys(x.stems) as Part[];
const SEMITONE = 2 ** (1 / 12);
/** Seconds since the first bar of the loop into beats, and back. Some songs change their tempo on the way: those bring their bar lines along. */
const along = (g: [number, number][], v: number, by: 0 | 1): number => { let i = 1; while (i < g.length - 1 && g[i][by] < v) i++; const a = g[i - 1], b = g[i], to = 1 - by; return a[to] + ((v - a[by]) / (b[by] - a[by])) * (b[to] - a[to]); };
const beatAt = ({ grid, bpm }: RenderedSong, x: number): number => (grid ? along(grid, x, 0) : (x * bpm) / 60);
const secondsAt = ({ grid, bpm, loopEnd }: RenderedSong, beat: number): number => { const end = grid?.at(-1); return !grid ? (beat * 60) / bpm : loopEnd > 0 && beat > end![1] ? end![0] + along(grid, beat - end![1], 1) : along(grid, beat, 1); };
/** Phones and small laptops keep the versions that are not playing yet in mono: half the memory. */
const small = (): boolean => ((navigator as { deviceMemory?: number }).deviceMemory ?? 8) <= 4 || (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches);

const layersOf = (layer: Stem | 'all'): Stem[] => (layer === 'all' ? ['drums', 'music', 'lead'] : [layer]);

export class Music {
  private studio: Studio;
  private ctx: BaseAudioContext | null = null;
  private ducker!: GainNode; private veil!: BiquadFilterNode; private out!: GainNode;
  private onMuffle: (x: number) => void = () => {}; private retire: (node: AudioNode, at: number) => void = () => {};
  private songs = new Map<string, Promise<Loaded | null>>();
  private wanted: { id: string; fade: number } | null = null; private now: Playing | null = null;
  private desk = new Map<Stem, Slot>(); private shade = 0;
  private heat = 1; private fog = 0; private level = 0.6; private last = false;
  private clock = { at: 0, heard: 0, rate: 1 }; // at that time so many seconds of the song had been played, and since then it runs at that rate
  private low = { to: 1, until: 0 }; // how far the music has stepped back, and until when

  /** The root of the song's key, in semitones from the nearest C, and how much faster and higher than written it is being played. For whoever wants to join in. */
  get root(): number { const r = this.now?.song.info.root ?? 0; return r > 6 ? r - 12 : r; }
  get rate(): number { return this.clock.rate; }

  constructor(studio: Studio) { this.studio = studio; stage.beat = () => (this.song === 'homeroom' || this.song === 'homeroom-b' ? this.beat : null); stage.song = () => this.song ?? ''; stage.pulse = () => this.beat; }

  /** @internal */
  wire(ctx: BaseAudioContext, to: AudioNode, onMuffle: (x: number) => void, retire: (node: AudioNode, at: number) => void): void {
    this.ctx = ctx; this.onMuffle = onMuffle; this.retire = retire;
    this.ducker = ctx.createGain(); this.veil = ctx.createBiquadFilter(); this.veil.type = 'lowpass'; this.veil.frequency.value = 20000; this.veil.Q.value = 0.5; this.out = ctx.createGain(); this.out.gain.value = this.level;
    this.ducker.connect(this.veil); this.veil.connect(this.out); this.out.connect(to);
    if (this.fog) this.muffle(this.fog);
    if (this.wanted) void this.begin(this.wanted);
  }
  /** @internal */
  volume(gain: number): void { this.level = gain; if (this.ctx) this.out.gain.setTargetAtTime(gain, this.ctx.currentTime, 0.02); }

  /** Renders a song, so that `play` can start it at once. Takes a second or two in the background. Never fails: see `load`. */
  async prepare(id: string): Promise<void> { await this.load(id); }

  /**
   * Starts a song (again, if it was in its final lap). Asking for the song that is already playing changes nothing. The song before it
   * plays on until the new one is ready. `fade`: seconds for the old one to leave and the new one to arrive.
   */
  play(id: string, o: { fade?: number } = {}): void {
    if (this.wanted?.id === id && !this.last) return;
    this.wanted = { id, fade: o.fade ?? 0 }; this.last = false; this.desk.clear(); if (this.shade) this.filter(0);
    void this.begin(this.wanted);
  }

  private async begin(want: { id: string; fade: number }): Promise<void> {
    const song = await this.load(want.id);
    if (!song || this.wanted !== want || !this.ctx || (this.now?.song === song && !this.now.hurried)) return;
    this.leave(Math.max(0.08, want.fade));
    const { ctx } = this, t = ctx.currentTime + 0.05, mix = ctx.createGain(), stems: Playing['stems'] = {};
    mix.connect(this.ducker);
    if (want.fade > 0) { mix.gain.setValueAtTime(0, t); mix.gain.linearRampToValueAtTime(1, t + want.fade); }
    this.now = { song, mix, stems, hurried: false, since: 0 }; if (!WHOLE.has(song.id)) this.late = 0; this.clock = { at: t, heard: 0, rate: 1 };
    for (const p of partsOf(song)) this.join(p, t); // all at the same time: they stay together to the sample
    if (this.last) this.hurry(0.05);
    if (NEXT[want.id]) void this.load(NEXT[want.id], 3);
  }

  /** Lets one more part of the song in, at the place where the others are at the time `t`. */
  private join(p: Part, t: number): void {
    const { now, ctx } = this, { info, stems } = now!.song, src = ctx!.createBufferSource(), gain = ctx!.createGain(), at = this.time(t), loops = info.loopEnd > 0;
    src.buffer = stems[p]!; src.playbackRate.value = this.clock.rate;
    if (loops) { src.loop = true; src.loopStart = info.loopStart; src.loopEnd = info.loopEnd; }
    gain.gain.value = at > 0 ? 0 : this.share(p); // whoever comes late sneaks in
    src.connect(gain); gain.connect(now!.mix); src.start(t, loops && at > info.loopEnd ? info.loopStart + ((at - info.loopStart) % (info.loopEnd - info.loopStart)) : at);
    now!.stems[p] = { src, gain };
  }

  /** The last lap: everything runs a semitone faster and higher (or as much as the song's `rush` says), and the stem reserved for it joins in. No gap, nothing to load. */
  finalLap(): void {
    if (this.last) return;
    this.last = true; this.hurry(this.now?.song.info.rush ? 1.2 : 0.5);
    void this.load('results', 3);
  }

  private hurry(seconds: number): void {
    if (!this.now || !this.ctx) return;
    const t = this.ctx.currentTime, faster = this.now.song.info.rush ?? SEMITONE;
    this.now.hurried = true;
    this.clock = { at: t + seconds / 2, heard: this.time(t + seconds / 2), rate: faster };
    for (const s of partsOf(this.now)) {
      const x = this.now.stems[s]!;
      x.src.playbackRate.setValueAtTime(1, t); x.src.playbackRate.linearRampToValueAtTime(faster, t + seconds);
      x.gain.gain.setTargetAtTime(this.share(s), Math.max(t, this.now.since), 0.15);
    }
  }

  /** How much of the band plays. 0 = only the accompaniment, 0.35 = an ordinary moment of a race (the drums are in, the tune holds back a little), 0.5 = everybody, 1 = everybody, a touch louder. */
  intensity(x: number): void {
    if (Math.abs(clamp(x) - this.heat) < 0.01) return; // asked in every frame
    this.heat = clamp(x);
    if (!this.now || !this.ctx) return;
    this.balance(0.25);
  }
  private balance(slow: number): void {
    if (this.now && this.ctx) for (const s of partsOf(this.now)) this.now.stems[s]!.gain.gain.setTargetAtTime(this.share(s), Math.max(this.ctx.currentTime, this.now.since), slow);
  }
  private share(p: Part): number {
    const [s, version] = p.split('@') as [Stem, string?], x = this.heat, lift = 1 - 0.1 * (1 - smooth(0.6, 1, x));
    return (s === 'drums' ? smooth(0.02, 0.35, x) * lift : s === 'lead' ? smooth(0, 0.52, x) * lift : s === 'final' ? (this.last ? 1 : 0) : lift) * (version ? this.part(s, version) : 1);
  }

  // Songs with versions (`versions` in sequencer.ts): all of them run all the time, in step, and only the faders move. A layer is one of the
  // stems 'drums' 'music' 'lead', or 'all'. Everything here does nothing while a song without versions plays, and a song always starts
  // with its first version.

  /** Swaps a layer for that of another version, or for the 'next' one. Returns what the (last) layer plays now, null when this song has nothing to swap. `fade`: seconds. */
  version(layer: Stem | 'all', name: string, o: { fade?: number } = {}): string | null {
    const V = this.now?.song.info.versions; let on: string | null = null;
    if (V ? name !== 'next' && !V.includes(name) : name === 'next') return null;
    for (const s of layersOf(layer)) {
      const d = this.desk.get(s), had = d?.to && d.x > 0.5 ? d.to : d?.on ?? V?.[0];
      on = name === 'next' ? V![(V!.indexOf(had!) + 1) % V!.length] : name;
      this.desk.set(s, { on, x: 0 });
    }
    this.balance(Math.max(0.012, (o.fade ?? 0.06) / 3));
    return V ? on : null;
  }

  /** The crossfader: 0 = what the layer was playing, 1 = that version instead of it. It stays where it is put until somebody moves it or calls `version`. */
  blend(layer: Stem | 'all', name: string, x: number): void {
    if (this.now?.song.info.versions?.includes(name) === false) return;
    let moved = false;
    for (const s of layersOf(layer)) {
      const d = this.desk.get(s) ?? { x: 0 };
      if (d.to === name && Math.abs(clamp(x) - d.x) < 0.004) continue; // asked in every frame
      this.desk.set(s, { on: d.to && d.to !== name && d.x > 0.5 ? d.to : d.on, to: name, x: clamp(x) }); moved = true;
    }
    if (moved) this.balance(0.03);
  }

  /** Closes a filter over the music alone: 0 = open, 1 = only the bass comes through the wall. */
  filter(x: number): void { if (Math.abs(clamp(x) - this.shade) < 0.004) return; this.shade = clamp(x); if (this.ctx) this.tone(); }

  /** The drop: silence, and after `beats` everybody is back exactly on a beat. Returns how many seconds that is. */
  drop(beats = 1): number {
    const beat = this.beat;
    if (beat === null || !this.ctx) return 0;
    const t = this.ctx.currentTime, { info } = this.now!.song, wait = (secondsAt(info, Math.ceil(beat - 0.2) + beats) - secondsAt(info, beat)) / this.clock.rate, g = this.ducker.gain;
    this.low = { to: 0, until: t + wait };
    g.cancelScheduledValues(t); g.setTargetAtTime(0, t, 0.006); g.setTargetAtTime(1, t + wait - 0.008, 0.003);
    return wait;
  }

  /**
   * What the names of a track's trigger zones say (see docs/TRACK_GUIDE.md): 'music:drums:next', 'music:lead:cats', 'music:all:synth:0.8' (seconds), 'music:drop'.
   * With `x`, for zones that are faders: 'fader:all:house', 'fader:filter'. Other names are none of its business.
   */
  cue(name: string, x?: number): void {
    const [what, layer, version, fade] = name.replace(/^my-/, '').split(':');
    if (what === 'music' && layer === 'drop') this.drop();
    else if (what === 'music' && version) this.version(layer as Stem | 'all', version, fade ? { fade: Number(fade) } : {});
    else if (what === 'fader' && x !== undefined) { if (layer === 'filter') this.filter(x); else if (version) this.blend(layer as Stem | 'all', version, x); }
  }

  /** How much of a version is heard in its layer. The last-lap stem goes with the tune. One that is still being rendered is not missed: the first plays on until it is there. */
  private part(s: Stem, version: string): number {
    const { song } = this.now!, V = song.info.versions!, d = this.desk.get(s === 'final' ? 'lead' : s);
    const here = (n?: string): string => (n && V.includes(n) && (song.all || song.stems[`${s}@${n}` as Part]) ? n : V[0]);
    const a = here(d?.on), b = d?.to ? here(d.to) : a, x = ((d?.x ?? 0) * Math.PI) / 2;
    return a === b ? Number(version === a) : version === a ? Math.cos(x) : version === b ? Math.sin(x) : 0;
  }

  /** 0 = clear, 1 = head in a bucket: cone of shame, under water, pause. The world goes along at half strength. */
  muffle(x: number): void {
    this.fog = clamp(x);
    if (!this.ctx) return;
    this.tone();
    this.onMuffle(this.fog);
  }
  private tone(): void { this.veil.frequency.setTargetAtTime(20000 * (430 / 20000) ** Math.max(this.fog, this.shade), this.ctx!.currentTime, 0.06); }

  /** Steps back for a jingle or a big moment. A small moment during a big one changes nothing. */
  duck(to: number, seconds: number): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, g = this.ducker.gain;
    if (t < this.low.until && to > this.low.to) return;
    this.low = { to, until: t + seconds };
    g.cancelScheduledValues(t); g.setTargetAtTime(to, t, 0.03); g.setTargetAtTime(1, t + seconds, 0.35);
  }

  stop(fade = 0.6): void { this.wanted = null; this.last = false; this.leave(Math.max(0.03, fade)); }

  private leave(fade: number): void {
    const p = this.now;
    if (!p || !this.ctx) return;
    this.now = null;
    const t = this.ctx.currentTime;
    p.mix.gain.cancelScheduledValues(t); p.mix.gain.setTargetAtTime(0, t, fade / 4);
    for (const s of partsOf(p)) p.stems[s]!.src.stop(t + fade * 1.6);
    this.retire(p.mix, t + fade * 1.6 + 0.3);
  }

  /** Seconds of music heard since the song began, at its own tempo. */
  private time(t: number): number { return this.clock.heard + (t - this.clock.at) * this.clock.rate; }
  /** How far a race has come, as far as the band can tell: 0 when its song begins, 0.5 after a minute and a quarter, 1 in the last lap. It stays there for the jingle and the results. */
  lateness(): number {
    if (this.now && this.ctx && !WHOLE.has(this.now.song.id)) this.late = Math.max(this.late, this.last ? 1 : clamp(this.time(this.ctx.currentTime) / 150, 0, 0.5));
    return this.late;
  }
  /** @internal */
  late = 0;
  /** The id of the song that can be heard; null when nothing is playing. */
  get song(): string | null { return this.now?.song.id ?? null; }
  /** Beats since the first bar of the loop, for things that want to nod along; null when nothing is playing. */
  get beat(): number | null {
    if (!this.now || !this.ctx) return null;
    const { info } = this.now.song, x = this.time(this.ctx.currentTime) - info.bodyStart;
    return beatAt(info, x < 0 || info.loopEnd === 0 ? x : x % info.loopSec);
  }

  /** A rendered song. One that is missing or broken becomes the title theme: a race without music is only half a race. */
  private load(id: string, urgency = 1): Promise<Loaded | null> {
    let p = this.songs.get(id);
    if (!p) {
      p = this.make(id, urgency).catch((e: Error) => { console.error(`The song "${id}" cannot be played: ${e.message}`); return null; }).then((song) => song ?? (id === 'title' ? null : this.load('title')));
      this.songs.set(id, p);
    }
    return p;
  }

  /** The song of a race takes over a hundred megabytes. It is kept for a rematch, but before the next one is rendered it has to go. */
  private tidy(): void { for (const old of this.songs.keys()) if (!WHOLE.has(old) && old !== this.wanted?.id && old !== this.now?.song.id) this.songs.delete(old); }

  private async make(id: string, urgency: number): Promise<Loaded | null> {
    const whole = WHOLE.has(id), shares = whole ? SHARES.filter(([stem]) => stem !== 'final') : SHARES;
    if (!whole) this.tidy();
    const raw = await Promise.all(shares.map(([stem, part]) => this.studio.render({ kind: 'stem', song: id, stem, part }, urgency)));
    if (raw[0].missing) { console.warn(`There is no song "${id}" yet`); return null; }
    const song = await this.master(id, shares.flatMap(([stem], i): [Stem, Float32Array[]][] => (raw[i].audio.length ? [[stem, raw[i].audio]] : [])), urgency, whole);
    if (song.info.versions && !this.studio.alone) void this.others(song).catch((e: Error) => console.error(`The versions of "${id}" cannot be played: ${e.message}`));
    return song;
  }
  private async master(id: string, parts: [Stem, Float32Array[]][], urgency: number, whole = false, version?: string): Promise<Loaded> {
    const info = (await this.studio.render({ kind: 'master', song: id, parts, whole, version }, urgency)).song!, stems: Loaded['stems'] = {}, name = version ?? info.versions?.[0];
    for (const s of STEMS) if (info.stems[s]) {
      const [l, r] = info.stems[s]!, mono = version !== undefined && small(), p: Part = info.split?.includes(s) ? `${s}@${name!}` : s;
      if (mono) for (let i = 0; i < l.length; i++) l[i] = (l[i] + r[i]) / 2;
      stems[p] = await toBuffer(mono ? [l] : [l, r]); delete info.stems[s];
    }
    return { id, stems, info, all: !info.versions };
  }

  /** The other versions of a song, one stem after the other: by now somebody is racing, and the first version is what they hear. */
  private async others(song: Loaded): Promise<void> {
    for (const version of song.info.versions!.slice(1)) {
      const parts: [Stem, Float32Array[]][] = [];
      for (const stem of song.info.split!) {
        if ((await this.songs.get(song.id)) !== song || this.studio.alone) return; // it has been given up for the next race (and perhaps rendered again since), or the workers have gone
        const { audio } = await this.studio.render({ kind: 'stem', song: song.id, version, stem }, 3);
        if (audio.length) parts.push([stem, audio]);
      }
      const more = await this.master(song.id, parts, 3, false, version);
      Object.assign(song.stems, more.stems); song.all = version === song.info.versions!.at(-1);
      if (this.now?.song !== song || !this.ctx) continue;
      const t = Math.max(this.ctx.currentTime + 0.05, this.clock.at + 0.7); // not while the record is getting faster
      for (const p of partsOf(more)) this.join(p, t);
      this.now.since = t; this.balance(0.05);
    }
  }
}
