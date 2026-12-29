// The whole evening: title, menus, loading, races, cups, podium. Owns the frame loop and answers everything the menus ask for.
import { loadSong, songIds } from '../audio/songs/index.ts';
import { festive } from '../core/calendar.ts';
import { lostOnTheWay } from '../core/fetched.ts';
import type { SfxName } from '../audio/sfx.ts';
import { ENDLESS, MUSICAL } from '../sim/boxes.ts';
import { spareCoats } from '../cats/adopted.ts';
import { catById, guests, ROSTER } from '../cats/roster.ts';
import { CatVisual } from '../cats/visual.ts';
import { InputHub } from '../core/input.ts';
import { BOXED, type SaveStore } from '../core/save.ts';
import { COUNTER, line, send, type Outcome } from '../core/count.ts';
import type { CatVoice, CC, CupId, LightData, RaceConfig, RacerResult, TrackData, TrackInfo } from '../core/types.ts';
import { FxSystem } from '../gfx/fx.ts';
import { GfxRenderer, type QualityLevel, type RenderView } from '../gfx/renderer.ts';
import { TrackView } from '../gfx/trackview.ts';
import { POINTS } from '../sim/race.ts';
import { lapEnd } from '../sim/route.ts';
import { buildTrack, fetchTrack, hasTrack, TRACKS } from '../track/index.ts';
import { cupTracks, INFO, infoOf } from '../track/infos.ts';
import { Credits } from '../ui/ending.ts';
import { Delivery, despite, Ordeal, verdict } from '../ui/unboxing.ts';
import { CUP_LOOK, cupName, lastOfAll, ON_THE_DOT } from '../ui/icons.ts';
import type { Source } from '../ui/nav.ts';
import { raceOf, UNLOCK_TEXT } from '../ui/copy.ts';
import { UI, type Backdrop, type Player, type SessionRequest, type UiHost } from '../ui/ui.ts';
import { MEDALS } from './medals.ts';
import { Photographer, starring } from './photo.ts';
import { sillyOn } from './pantry.ts';
import { sillyStyle } from './silly.ts';
import { Tutor } from './lessons.ts';
import type { Outing } from './outing.ts';
import { Session, type Parts } from './session.ts';
import type { Mood, Sound } from './sound.ts';
import { Stage } from './stage.ts';
import { Blackout } from './blackout.ts';
import { Ending } from './ending.ts';
import { Arrival } from './arrival.ts';
import { Unboxing } from './unboxing.ts';

/** What the desktop app offers to the page. */
export interface Shell { quit(): void; fullscreen?(on: boolean): void; /** Writes a picture into the folder of the game and says what it is called there. */ picture?(name: string, bytes: ArrayBuffer): Promise<string> }

interface Cup { order: TrackInfo[]; race: number; cats: string[]; points: number[]; gained: number[]; /** Where everybody stood after the race before. */ rank: number[]; wins: number; seen: 'race' | 'results' | 'standings' | 'podium' }
interface Loaded { id: string; mirror: boolean; track: TrackData; view: TrackView; lights: LightData[] }

const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, Math.max(0, ms)));
/** Lets the browser draw once. */
const breathe = (): Promise<void> => new Promise((r) => { let done = false; const go = (): void => { if (!done) { done = true; r(); } }; requestAnimationFrame(() => setTimeout(go, 0)); setTimeout(go, 120); });
/** Older tracks with a start gate of their own; the younger ones say so themselves (TrackDef.gate). The others get the ready-made one. */
const OWN_GATE = new Set(['school', 'kitchen', 'alley', 'harbor', 'library', 'tomb', 'aquarium', 'catmas', 'cardboard', 'dojo', 'yarnbow']);
/** ...and these want nothing but the chequers. */
const LINE_ONLY = new Set(['catmas', 'yarnbow']);
const LADDER: QualityLevel[] = ['low', 'medium', 'high', 'ultra'];
const MEDALS_OF = ['gold', 'silver', 'bronze'] as const, LULLABY = (): string => (songIds().includes('bedtime') ? 'bedtime' : 'results');

export class Game implements UiHost, Parts {
  readonly tracks = TRACKS; readonly save: SaveStore; readonly gfx: GfxRenderer; readonly fx: FxSystem; readonly audio: Sound; readonly input = new InputHub(); readonly ui: UI;
  readonly canQuitApp: boolean; thumbs?: Record<string, string>;
  session: Session | null = null; stage: Stage | null = null; req: SessionRequest | null = null; cup: Cup | null = null; loaded: Loaded | null = null;
  /** Set by automated runs: bots of this skill drive the players. */
  robots: number | undefined; seed = 0;
  private shell: Shell | null; private last = 0; private busy = false; private scene: 'race' | 'film' | 'stage' | 'none' = 'none'; private news: string[] = []; private song = ''; private quality: QualityLevel = 'high'; private slowFor = 0; private frames = 0; private spent = 0;

  constructor(canvas: HTMLCanvasElement, root: HTMLElement, save: SaveStore, audio: Sound, shell: Shell | null) {
    this.save = save; this.audio = audio; this.shell = shell; this.canQuitApp = !!shell;
    const q = save.settings.quality; this.quality = q === 'auto' ? 'high' : q; this.gfx = new GfxRenderer(canvas, this.quality); this.fx = new FxSystem(this.gfx); this.ui = new UI(root, this);
    const fit = (): void => { this.gfx.resize(innerWidth, innerHeight, Math.min(devicePixelRatio || 1, 2)); this.session?.layout(); }; fit(); addEventListener('resize', fit); addEventListener('pagehide', () => this.count('shut'));
    this.blackout = new Blackout(this.gfx, {
      tracks: () => [this.loaded?.view, this.stage?.['view'], this.finale?.['view'], (this.crate as Unboxing | null)?.['view']], view: () => (this.finale ?? this.crate ?? (this.scene === 'stage' ? this.stage : this.session))?.views[0],
      freeze: () => { this.save.flush(); this.pause(true); }, say: (text) => this.ui.notice(text), leave: () => { this.save.flush(); this.input.racing = false; },
    });
  }
  private blackout: Blackout;

  // ------------------------------------------------------------------------------------------------- the frame

  run(): void { this.last = performance.now(); const step = (now: number): void => { requestAnimationFrame(step); const dt = Math.min(0.1, Math.max(0, (now - this.last) / 1000)); this.last = now; try { this.frame(dt); this.stumbles = 0; } catch (e) { this.stumble(e); } }; requestAnimationFrame(step); }
  /** One bad picture is nobody's business. When a race has nothing else any more, it is lost, but the evening is not. */
  private stumble(e: unknown): void {
    if (!this.stumbles++) reportError(e); if (this.stumbles > 60 && this.crate?.live) { ('tussle' in this.crate ? this.crate.tussle : this.crate).phase = 'over'; this.stumbles = 0; return; } if (this.stumbles < 60 || this.scene !== 'race' || this.busy) return;
    this.stumbles = 0; if (this.photographer) this.camera.away(); void this.home().then(() => this.ui.toast('That race has fallen behind the cupboard. Everything won before it is still here.', 'alert'));
  }
  private stumbles = 0;

  frame(dt: number): void {
    this.input.poll(); this.ui.update(dt); if (this.blackout.dark) { this.input.endFrame(); return; } let views: RenderView[] | null = null, clock = 0;
    if (this.crate?.live) { const c = this.crate; c.update(dt, innerWidth / innerHeight); views = c.views; clock = c.clock; }
    else if (this.finale) { const e = this.finale; e.update(dt, innerWidth / innerHeight); if (e.visible) views = e.views; clock = e.clock; }
    else if (this.scene === 'stage' && this.stage) { this.stage.update(dt, innerWidth / innerHeight); views = this.stage.views; clock = this.stage.clock; }
    else if (this.session && (this.scene === 'race' || this.scene === 'film')) { const s = this.session; s.update(dt); if (this.session === s) { views = s.views; clock = s.clock; } if (this.photographer) { this.photographer.update(dt); views = this.photographer.views; this.photographer.remember(); } if (this.scene === 'film' && !this.busy && (s.race.over || s.race.time > 150)) this.film(); }
    if (views) this.gfx.render(views, clock);
    this.input.endFrame(); if (!document.hidden) this.pace(dt, this.scene === 'race' && !this.session?.paused);
  }

  /** Steps the picture quality down when this machine cannot keep up. Only while the player left the choice to us. */
  private pace(dt: number, racing: boolean): void {
    this.frames++; this.spent += dt; if (this.spent < 1) return; const fps = this.frames / this.spent; this.frames = 0; this.spent = 0; this.best = Math.max(this.best, fps); // some screens show 30, 48 or 50 pictures a second and no more
    if (!racing || this.save.settings.quality !== 'auto') { this.slowFor = 0; return; }
    this.slowFor = fps < Math.min(50, this.best * 0.9) ? this.slowFor + 1 : 0; if (this.slowFor >= 4) { this.slowFor = 0; const i = LADDER.indexOf(this.quality); if (i > 0) { this.auto = this.quality = LADDER[i - 1]; this.gfx.setQuality(this.quality); } }
  }
  private best = 0; private autos: QualityLevel[] = ['high', 'high', 'high', 'high']; // for one player, two, three and four: what is too much for four pictures in one window may well do for one
  /** What `auto` has come down to for as many players as there are now. */
  private get auto(): QualityLevel { return this.autos[(this.req?.players.length || 1) - 1]; }
  private set auto(q: QualityLevel) { for (let k = (this.req?.players.length || 1) - 1; k < 4; k++) if (LADDER.indexOf(this.autos[k]) > LADDER.indexOf(q)) this.autos[k] = q; }
  private settle(): void { const S = this.save.settings, q = S.quality === 'auto' ? this.auto : S.quality; if (q !== this.gfx.quality) { this.quality = q; this.gfx.setQuality(q); } }

  // -------------------------------------------------------------------------------------------------- the host

  sfx(name: SfxName): void { this.audio.sfx(name, { vol: 0.8 }); }
  music(id: string): void {
    if (id === 'podium') { this.jingle('jingle_podium', 8.4); id = 'title'; } if (id === this.song) return; this.song = id; this.audio.music.muffle(0); const rest = new Promise((r) => setTimeout(r, Math.max(0, this.rings - performance.now())));
    void Promise.all([this.audio.music.prepare(id), rest]).then(() => { if (this.song === id) this.audio.music.play(id, { fade: 0.4 }); });
  }
  private rings = 0;
  /** The last race once more, for the results screen. */
  readonly projector = {
    watch: (on: boolean): void => { const s = this.session; if (!s) return; s.hurry = 1; if (!on && s.star >= 0) { s.star = 0; s.follow(-1); } this.music(on ? s.track.info.music : 'results'); },
    hurry: (): number => { const s = this.session; return s ? (s.hurry = s.hurry > 1 ? 1 : 3) : 1; },
    follow: (step: number): string | null => { const s = this.session, i = s ? s.follow(step) : -1; return i < 0 ? null : s!.o.cfg.cats[i]; },
  };
  /** Somebody walks about with a camera while the world stands still, on the pause menu or in the middle of the repeat (photo.ts, ui/photo.ts). */
  readonly camera = {
    out: (by: Source): Photographer | null => {
      const s = this.session; if (!s || this.scene !== 'race' || this.busy || this.photographer) return null; const { players, cfg } = s.o, mine = players.findIndex(({ device: d }) => d.kind === by.kind && (d.kind !== 'keyboard' || by.kind !== 'keyboard' || d.layout === by.layout) && (d.kind !== 'gamepad' || by.kind !== 'gamepad' || d.index === by.index));
      const p = new Photographer(s, this.gfx, s.phase === 'after' ? starring(s) : cfg.players[Math.max(0, mine)], s.views[Math.max(0, mine)] ?? s.views[0]), was = { paused: s.paused, tv: document.body.classList.contains('old-tv') }; s.paused = true; document.body.classList.remove('old-tv'); this.audio.music.muffle(0.93);
      this.putAway = () => { p.dispose(); s.paused = was.paused; document.body.classList.toggle('old-tv', was.tv); this.audio.music.muffle(was.paused ? 0.75 : 0); }; return (this.photographer = p);
    },
    away: (): void => { this.photographer = null; this.putAway?.(); this.putAway = null; },
  };
  private photographer: Photographer | null = null; private putAway: (() => void) | null = null;
  /** A short piece that plays once. Whatever is asked for meanwhile waits for its last note. */
  private jingle(id: string, seconds: number): void { this.song = id; this.rings = performance.now() + seconds * 1000; void this.audio.music.prepare(id).then(() => { if (this.song === id || performance.now() < this.rings - seconds * 700) this.audio.music.play(id, { fade: 0.1 }); }); }
  voice(cat: string | CatVoice, mood: string): void { this.audio.voice(typeof cat === 'string' ? catById(cat).voice : cat, mood as Mood, { vol: 0.9 }); }
  unlockAudio(): void { this.audio.unlock().catch(() => undefined); /* no speakers, no sound, but still a game */ }
  medalTimes(trackId: string, cc: CC): [number, number, number] | null { return MEDALS[trackId]?.[cc] ?? null; }
  quitApp(): void { this.save.flush(); this.shell?.quit(); }

  applySettings(): void {
    const S = this.save.settings; this.audio.setVolumes({ master: S.master, music: S.music, sfx: S.sfx }); this.settle();
    this.session?.layout(); this.ui.layoutHuds(); if (this.scene !== 'none') this.dress();
  }
  /** Applies the look of whatever is in the window. */
  private dress(): void {
    const race = this.scene === 'race', on = sillyOn(this.save.data.silly, this.save.sardineCount()), s = this.scene === 'stage' ? this.stage!.style : this.loaded?.track.style; document.body.classList.toggle('old-tv', race && on.has('tv'));
    if (s) { const w = race ? sillyStyle(s, on) : s; this.gfx.setStyle(w); this.fx.setStyle(w); }
  }

  backdrop(b: Backdrop): void {
    if (b.kind === 'none') { if (this.scene !== 'race') this.show('none'); return; }
    if (b.kind === 'track') { if (hasTrack(b.track)) void fetchTrack(b.track).catch(() => undefined); return; }
    if (b.kind === 'title') { if (!this.busy && this.loaded) this.film(); return; }
    this.stage ??= this.newStage();
    if (b.kind === 'cat') { this.show('stage'); this.stage.cat(b.slot ?? 0, b.of ?? 1, b.cat, b.picked ?? false, b.fit); }
    else { this.show('stage'); this.stage.podium(b.cats, 1); }
  }

  private newStage(): Stage { return new Stage(this.gfx, this.fx, this.ui, (id) => this.save.catUnlocked(id)); }

  private show(scene: Game['scene']): void {
    if (scene === this.scene) return; this.scene = scene; if (scene === 'none') document.body.classList.remove('old-tv'); const race = scene === 'race' || scene === 'film'; this.stage?.show(scene === 'stage'); this.session?.show(race); if (this.loaded && !this.session) this.loaded.view.root.visible = race; if (race && this.loaded) this.gfx.lights = this.loaded.lights;
    if (scene !== 'none') this.dress();
  }

  // ------------------------------------------------------------------------------------------------- the title

  /** Nobody is playing, so the cats race each other, and somebody films it. Those who live here insist on being in it. */
  film(): void {
    if (!this.loaded) return; if (this.scene === 'film' && this.session && !this.session.race.over && this.session.race.time < 150) return;
    const s = this.session; if (s && !s.o.cfg.players.length && s.track === this.loaded.track && !s.race.over && s.race.time < 150) { this.show('film'); return; } // it only stood behind a menu
    this.session?.dispose(); this.session = null;
    const cats = shuffle([...this.save.data.cats, ...shuffle([...ROSTER])].slice(0, 8).map((c) => c.id)); this.scene = 'none'; this.ofTrack(); this.session = new Session(this, { track: this.loaded.track, view: this.loaded.view, players: [], cfg: { mode: 'versus', trackId: this.loaded.id, cc: 100, laps: 9, mirror: this.loaded.mirror, cats, players: [], items: 'normal', seed: 1 + Math.floor(Math.random() * 1e6) } }); this.show('film');
  }

  /** First thing after the page has opened. */
  async boot(on: (x: number) => void = () => undefined): Promise<void> { on(0.05); await this.ui.ready; await this.reel((x) => on(0.05 + x * 0.2)); this.film();
    // the film and the cat select show any of the twenty, and every coat is a shader of its own: this is where the loading screen meets them all
    const all = [...ROSTER, ...guests(), ...spareCoats(ROSTER)].map((c) => { const v = new CatVisual(c, { lod: 1 }); v.root.visible = false; this.gfx.scene.add(v.root); return v; }); this.stage ??= this.newStage();
    all[0].prewarm(); /* cone, box and vacuum look the same on everybody */ on(0.3); await breathe(); await this.compile((x) => on(0.3 + x * 0.7)); for (const v of all) v.dispose(); this.ui.show('title'); this.idle(); void this.stockUp(); }

  /** Has every track and every song sent over while somebody is still looking at the title. After that a cup does not mind when the connection goes for a walk. */
  private async stockUp(): Promise<void> { for (const t of TRACKS) await fetchTrack(t.id).catch(() => undefined); for (const id of songIds()) await loadSong(id).catch(() => undefined); }

  /** Fetches the track behind the title. If that one will not open, there are others. */
  private async reel(on?: (x: number) => void): Promise<void> {
    const list = [festive() ? 'catmas' : 'kitchen', 'kitchen', 'garden', TRACKS[0].id].filter((id, i, all) => hasTrack(id) && all.indexOf(id) === i); let last: unknown;
    for (const id of list) try { return await this.load(id, false, on); } catch (e) { console.error(last = e); } throw last;
  }

  /** Has the graphics driver translate every shader in the scene while the page stays alive. Seconds on the very first visit, nothing after that. */
  private async compile(on?: (x: number) => void): Promise<void> { const t = performance.now(), v = this.session?.views[0]; if (v) await this.blackout.warm(v.camera, on); this.log(`shaders ${(performance.now() - t).toFixed(0)} ms`); }
  private log(s: string): void { if (new URLSearchParams(location.search).has('verbose')) console.log(`# ${s}`); }
  /** Prepares cats for the cat select screen, one per quiet moment. */
  private idle(): void { const more = (): void => { if (this.scene === 'race' || this.busy) { setTimeout(more, 2000); return; } this.stage ??= this.newStage(); if (this.stage.prepare()) setTimeout(more, 90); }; setTimeout(more, 1500); }

  // -------------------------------------------------------------------------------------------------- loading

  async load(id: string, mirror: boolean, progress: (x: number) => void = () => undefined): Promise<void> {
    if (this.loaded?.id === id && this.loaded.mirror === mirror) { this.ofTrack(); progress(1); return; }
    const { gate = LINE_ONLY.has(id) ? 'line' : OWN_GATE.has(id) ? 'own' : null } = await fetchTrack(id); // before anything is taken down: if this does not arrive, everything is still standing
    this.session?.dispose(); this.session = null; this.loaded?.view.dispose(); this.loaded = null; progress(0.08); await breathe();
    const t0 = performance.now(), track = await buildTrack(id, mirror), t1 = performance.now(); progress(0.5); await breathe(); const t2 = performance.now();
    this.gfx.setStyle(track.style); this.fx.setStyle(track.style); const view = new TrackView(this.gfx, track, { banner: gate === 'line' ? 'line' : gate !== 'own' }); this.loaded = { id, mirror, track, view, lights: this.gfx.lights }; this.log(`built ${(t1 - t0).toFixed(0)} ms, view ${(performance.now() - t2).toFixed(0)} ms`); progress(0.9); await breathe();
  }

  /** Cats and shaders are made for the look that is on, and in between there may have been a stage with another one. */
  private ofTrack(): void { const { style } = this.loaded!.track; this.gfx.setStyle(style); this.fx.setStyle(style); }

  start(req: SessionRequest): void { if (this.busy) return; this.req = req; this.cup = null; this.unlockAudio(); if (req.mode === 'gp' && req.cup) { const cup = this.newCup(req); if (!cup.order.length) { this.ui.toast('This cup is still being knocked together.', 'alert'); return; } this.cup = cup; } void this.go(false); }

  private newCup(req: SessionRequest): Cup {
    const mine = req.players.map((p) => p.cat), cats = [...mine, ...this.rivals(mine)].slice(0, 8); const order = cupTracks(req.cup!, req.back).filter((t) => hasTrack(t.id));
    return { order, race: 0, cats, points: cats.map(() => 0), gained: cats.map(() => 0), rank: cats.map((_, i) => i), wins: 0, seen: 'race' };
  }

  /** Who else may turn up. Cats that have not been let in yet stay a surprise, the others who live with the player do not see why they should stay at home. */
  private rivals(mine: readonly string[]): string[] { return shuffle([...ROSTER.filter((c) => this.save.catUnlocked(c.id)), ...this.save.data.cats].map((c) => c.id).filter((c) => !mine.includes(c))); }

  private get info(): TrackInfo { return this.cup ? this.cup.order[this.cup.race] : infoOf(this.req!.trackId ?? '') ?? INFO.kitchen; }

  /** From wherever we are to the start line of the current race. `quick` = same track again, no ceremony. */
  private async go(quick: boolean): Promise<void> {
    if (this.busy || !this.req) return; this.busy = true; const req = this.req, info = this.info, color = CUP_LOOK[info.cup].main, song = this.audio.music.prepare(info.music).catch(() => undefined); this.song = ''; this.rings = 0;
    try {
      if (!quick) {
        await this.ui.transition(() => { this.audio.music.stop(0.5); this.show('none'); this.ui.show('loading', { track: info, cc: req.cc, mirror: req.mirror, ...(this.cup ? { race: this.cup.race + 1, races: this.cup.order.length } : {}) }); }, { color });
        const t0 = performance.now(); await this.load(info.id, req.mirror, (x) => this.ui.progress(x * 0.5)); this.begin(false); this.ui.progress(0.6); await breathe(); await this.compile((x) => this.ui.progress(0.6 + x * 0.34)); this.ui.progress(0.95); await Promise.race([song, wait(1500)]); this.ui.progress(1); await wait(1500 - (performance.now() - t0));
      }
      await this.ui.transition(async () => { this.audio.music.stop(0.2); this.audio.music.muffle(0); if (quick) this.begin(true); this.ui.show('none'); this.show('race'); await breathe(); }, { color });
    } catch (e) {
      console.error(e); this.busy = false; const C = this.cup, lost = lostOnTheWay(e), safe = lost && !!C && C.race > 0 && this.session?.phase === 'after';
      // in the middle of a cup the last race is still there: back to the standings, from where one can try again
      if (safe) { C.race--; C.seen = 'results'; await this.ui.transition(() => { this.show('race'); this.next(); }, { color }); } else await this.home();
      this.ui.toast(!lost ? `${info.name} would not open. The cats are looking into it.` : `${info.name} got lost on the way here. Is the internet still there?${safe ? ' The cup is safe: try again.' : ''}`, 'alert'); // not behind the curtain, nobody would read it
    }
    this.busy = false;
  }

  /** Lines everybody up on the loaded track. */
  private begin(quick: boolean): void {
    const req = this.req!, L = this.loaded!, C = this.cup, mine = req.players.map((p) => p.cat), n = mine.length, out = req.mode === 'chores', solo = out || req.mode === 'timetrial' || req.mode === 'school';
    const cats = C ? C.cats : solo ? mine : [...mine, ...this.rivals(mine)].slice(0, 8);
    // Players start at the back; in a cup, whoever leads the standings starts in front from the second race on.
    const order = cats.map((_, i) => i); if (C && C.race > 0) order.sort((x, y) => C.points[y] - C.points[x] || C.gained[y] - C.gained[x] || x - y); else order.sort((x, y) => (x < n ? 10 + x : x) - (y < n ? 10 + y : y)); const grid = cats.map((_, i) => order.indexOf(i));
    const cfg: RaceConfig = { mode: req.mode, trackId: L.id, cc: out ? 100 : req.cc, laps: out ? 99 /* nobody counts */ : req.boxes ? ENDLESS : L.track.info.laps ?? (C || req.mode === 'timetrial' ? 3 : req.laps), mirror: req.mirror, ...(req.boxes && !solo ? { boxes: MUSICAL } : {}), cats, grid, players: mine.map((_, i) => i), items: out || req.mode === 'timetrial' ? 'none' : req.items, seed: this.seed || 1 + Math.floor(Math.random() * 1e6) };
    this.session?.dispose(); this.scene = 'none'; if (C) C.seen = 'race'; this.settle();
    const trial = req.mode === 'timetrial', { chase } = this.save.last, goal = this.medalTimes(L.id, req.cc), mineIs = trial ? this.save.record(L.id, req.cc, req.mirror) : null, won = goal ? goal.findIndex((t) => (mineIs?.time ?? Infinity) <= t + ON_THE_DOT) : -1;
    this.session = new Session(this, { track: L.track, view: L.view, cfg, players: req.players, quick, robots: this.robots, ghost: trial && (chase === 'me' || chase === 'both') ? this.save.ghost(L.id, req.cc, req.mirror) : null, chase: trial && goal && (chase === 'next' || chase === 'both') ? Math.max(0, (won < 0 ? 3 : won) - 1) : undefined, event: C ? `${cupName(req.cup!, req.back)}. ${raceOf(C.race + 1, C.order.length, lastOfAll(req.cup!))}.` : undefined, onDone: (r) => this.finished(r), onHome: (place) => this.jingle(place <= 3 ? 'jingle_win' : 'jingle_lose', 4.6), tutor: req.mode === 'school' ? new Tutor(this.ui) : undefined, beat: mineIs ?? undefined });
    this.audio.setSpace(L.track.info.ambience); this.audio.prepareVoices(cats.map((id) => catById(id).voice));
  }

  // --------------------------------------------------------------------------------------------- after the race

  private finished(results: RacerResult[]): void {
    const s = this.session!, { cfg } = s.o, C = this.cup, info = s.track.info; if (s.outing) { this.back(s, s.outing); return; } this.count('done', results); const o = this.save.finishRace({ mode: cfg.mode, trackId: cfg.trackId, cc: cfg.cc, laps: cfg.laps, mirror: cfg.mirror, results, players: cfg.players, distance: lapEnd(s.track, cfg.laps), standardLaps: info.laps ?? 3 }); this.news.push(...o.unlocks);
    // the ghost is the best run without items; the record may well be a Grand Prix with catnip in it
    if (s.recorder) { const r = results.find((x) => x.cat === cfg.players[0]), old = this.save.ghost(cfg.trackId, cfg.cc, cfg.mirror), best = old ? Number(old.split('|')[2]) : Infinity; if (r && !r.dnf && !(r.time >= best)) this.save.setGhost(cfg.trackId, cfg.cc, s.recorder.encode(r.time), cfg.mirror); }
    if (C) { C.seen = 'results'; for (const r of results) { C.gained[r.cat] = r.points; C.points[r.cat] += r.points; if (cfg.players.includes(r.cat) && r.place === 1) C.wins++; } }
    s.broadcast(); this.ui.show('results', { mode: cfg.mode, track: info, cc: cfg.cc, mirror: cfg.mirror, results, players: cfg.players, records: o.records, ...(C ? { race: C.race + 1, races: C.order.length } : {}) });
  }

  /** They are back. Every tick has been saved when it happened, and this was no race: only the numbers of a lifetime want to know. */
  private back(s: Session, { watch }: Outing): void {
    const { cfg } = s.o, c = s.race.cats[cfg.players[0]], me: RacerResult = { cat: c.index, catId: cfg.cats[c.index], place: 1, time: s.race.time, lapTimes: [], dnf: false, points: 0, stats: { ...c.stats } };
    this.news.push(...this.save.finishRace({ mode: cfg.mode, trackId: cfg.trackId, cc: cfg.cc, laps: cfg.laps, mirror: cfg.mirror, results: [me], players: cfg.players, distance: watch.distance }).unlocks);
    s.broadcast(); this.ui.show('slip', { track: s.track.info, cat: me.catId, slip: watch });
  }

  /** One line for every player about the race that is ending, if they have said yes to that (core/count.ts). Each race is told once, and none that had hardly begun. */
  private count(ending: Outcome, results?: RacerResult[]): void {
    const s = this.session; if (!COUNTER || !s || s.counted || s.phase === 'after' || s.outing || this.robots !== undefined || !(s.race.time > 5)) return; s.counted = true;
    const { cfg, players } = s.o, S = this.save.settings, { device } = this.ui.nav; if (S.count === '' && results && cfg.mode !== 'school') this.ui.asking = true; if (S.count !== 'yes') return;
    const o = { ending, results, races: this.save.data.stats.races, help: (S.autoAccelerate ? 1 : 0) + (S.steerAssist ? 2 : 0), goal: this.medalTimes(cfg.trackId, cfg.cc), slack: ON_THE_DOT };
    players.forEach((p, i) => { const { kind } = players.length > 1 ? p.device : device; send(line(cfg, s.runner(i, kind === 'gamepad' ? 'pad' : kind === 'touch' ? 'touch' : 'keys'), o)); });
  }

  next(): void {
    const C = this.cup, req = this.req; if (!C || !req || this.busy) return; const players = req.players.map((_, i) => i), rows = C.cats.map((catId, cat) => ({ cat, catId, points: C.points[cat], gained: C.gained[cat], was: C.rank[cat] })).sort((x, y) => y.points - x.points || y.gained - x.gained);
    if (C.seen === 'results') { C.seen = 'standings'; rows.forEach((r, i) => { C.rank[r.cat] = i; }); this.ui.show('standings', { cup: req.cup!, back: req.back, cc: req.cc, race: C.race + 1, races: C.order.length, rows, players, next: C.order[C.race + 1] }); return; }
    if (C.race + 1 < C.order.length) { C.race++; void this.go(false); return; }
    C.seen = 'podium'; const place = 1 + rows.findIndex((r) => players.includes(r.cat)), best = rows[place - 1], o = this.save.finishCup({ cup: req.cup!, back: req.back, cc: req.cc, place, points: best.points, maxPoints: POINTS[0] * C.order.length, wins: C.wins, races: C.order.length, cat: best.catId }); this.news.push(...o.unlocks); this.bow = lastOfAll(req.cup!) && place <= 3 ? { cats: rows.filter((r) => players.includes(r.cat)).map((r) => r.catId), cup: req.cup!, place } : null; if (this.bow) void this.audio.music.prepare(LULLABY());
    this.busy = true; this.audio.music.stop(0.4); void this.ui.transition(() => { this.session?.dispose(); this.session = null; this.stage ??= this.newStage(); this.show('stage'); this.stage.podium(rows.map((r) => r.catId), place); this.ui.show('podium', { cup: req.cup!, back: req.back, cc: req.cc, rows, players, outcome: o }); this.audio.setSpace('menu'); this.busy = false; /* its buttons work as soon as they are there */ }, { color: CUP_LOOK[req.cup!].main }).catch((e) => { this.busy = false; console.error(e); });
  }

  pause(on: boolean): void {
    const s = this.session; if (!s || this.scene !== 'race' || this.busy || s.paused === on || (on && (s.phase === 'after' || s.race.playersDone || s.outing?.over /* the results are on their way, do not lose them */))) return; s.paused = on; this.input.racing = !on; this.audio.music.muffle(on ? 0.75 : 0); if (!on) this.save.touch();
    if (on) this.ui.show('pause', { mode: s.o.cfg.mode, cat: s.o.players[0]?.cat, canRestart: s.o.cfg.mode !== 'gp', canCarry: s.race.time > 0, slip: s.outing ? { track: s.o.cfg.trackId, now: s.outing.watch } : undefined }); else this.ui.show('none');
  }

  /** From the pause menu: somebody is behind a pillow and wants to be put back on the road. */
  carry(who: number): void { const s = this.session, i = s?.o.cfg.players[Math.max(0, who)]; if (s && i !== undefined && s.race.time > 0 && !s.race.finished[i] && !s.race.cats[i].retired) s.race.rescue(i); }
  restart(): void { if (this.busy || !this.req) return; this.count('again'); void this.celebrate().then(() => this.go(true)); }
  quit(): void { if (this.busy) return; this.count('left'); const last = this.bow; this.bow = null; void this.celebrate().then(() => (last ? this.ending(last.cats, last.cup, last.place) : undefined)).then(() => this.home()); }
  private async celebrate(): Promise<void> {
    this.news.push(...this.save.overdue()); const { unlocks, seen } = this.save.data; for (const id of this.news.splice(0)) if (id !== BOXED) await (UNLOCK_TEXT[id]?.cat ? this.deliver(id) : this.ui.unlocks([id]));
    if (unlocks.includes(BOXED) && !seen.includes(BOXED)) await this.open(true); // also if somebody closed the page on her the last time
  }

  private async home(): Promise<void> {
    if (this.busy) return; this.busy = true; this.audio.music.stop(0.4); this.song = ''; this.rings = 0;
    try {
      await this.ui.transition(async () => {
        const s = this.session; this.cup = null; this.session = null; this.scene = 'none'; this.audio.music.muffle(0); this.audio.setSpace('menu');
        try { s?.dispose(); if (!this.loaded) await this.reel(); this.busy = false; this.film(); } catch (e) { console.error(e); } this.busy = false; this.ui.show('main'); // whatever happens, there is a menu
      });
    } finally { this.busy = false; }
  }

  // ------------------------------------------------------------------------------------------- the last scene

  private finale: Ending | null = null; /** Who takes a bow after the last cup, and what for. */ private bow: { cats: string[]; cup: CupId; place: number } | null = null;
  /** Home by seven (ending.ts): with the cats that have won this cup, the best one first. When this resolves it is dark, and somebody has to open the iris on something else. */
  async ending(cats: string[] = ['biscuit'], cup: CupId = 'catnip', place = 1): Promise<void> {
    if (this.busy) return; this.busy = true; this.song = ''; this.rings = 0; const { ui, audio, save } = this, { settings: S, data } = save, song = LULLABY(), { main, deep } = CUP_LOOK[cup];
    try {
      const tune = audio.music.prepare(song), words = new Credits(ui, { now: () => this.finale?.t ?? 0, cats, soft: !S.flashes }); words.onSkip = () => audio.music.stop(0.3);
      await new Promise<void>((dark, no) => { ui.transition(() => { audio.music.stop(0.3); audio.music.muffle(0); audio.setSpace('dawn'); this.show('none'); ui.set([words]); dark(); }, { color: '#0b0820' }).catch(no); }); // the iris opens on black: no need to wait for that
      const e = this.finale = new Ending(this.gfx, this.fx, audio, { cats, guests: data.cats.map((c) => c.id), prize: MEDALS_OF[place - 1] ?? 'bronze', main, deep, shake: S.shake, song, lullaby: song === 'bedtime' }); await e.build(breathe);
      e.show(true); e.rehearse(true); await this.blackout.warm(e.eye); e.rehearse(false); await Promise.race([tune, wait(6000)]); e.open(); if (!data.seen.includes('ending')) { data.seen.push('ending'); save.touch(); }
      while (!e.over && !words.gone) await breathe();
    } catch (e) { console.error(e); /* then it was only a dream */ }
    try { this.finale?.dispose(); } catch (e) { console.error(e); } finally { this.finale = null; this.busy = false; } // nobody may be left in the dark here
  }
  /** Once more, from the scrapbook: with the cat that has raced the most, on the best cup it could find. */
  encore(): void {
    if (this.busy) return; const { save, ui } = this, { byCat } = save.data.stats, cat = [...ROSTER, ...save.data.cats].map((c) => c.id).sort((a, b) => (byCat[b] ?? 0) - (byCat[a] ?? 0))[0], won = (['catnip', 'moonbeam'] as const).flatMap((cup) => save.ccs().flatMap((cc) => [false, true].map((back) => MEDALS_OF.indexOf(save.cup(cup, cc, back)?.trophy ?? 'bronze'))));
    void this.ending([cat], 'catnip', 1 + Math.min(...won)).then(() => { ui.goingTo = 'scrapbook'; return this.home(); });
  }

  // ------------------------------------------------------------------------------------------------- the box

  crate: Unboxing | Arrival | null = null;
  /** A reward that not everybody is sure about, with a hand on its head. Everybody loses; how, says the card afterwards. */
  async open(first: boolean): Promise<void> {
    if (this.busy) return; this.busy = true; this.song = ''; this.rings = 0; const { ui, audio, save } = this, { settings: S, data } = save, NEWS = first ? 'Something new' : 'Nothing new'; let line = '', aside = ''; const box = (): Unboxing | null => (this.crate instanceof Unboxing ? this.crate : null);
    try {
      const words = new Ordeal(ui, () => (this.crate?.live ? box() : null), NEWS); audio.music.stop(0.4);
      await ui.transition(async () => {
        this.show('none'); ui.set([words]); audio.music.muffle(0); audio.setSpace('menu'); await breathe(); const c = this.crate = new Unboxing(this.gfx, this.fx, audio, { tag: ['a cat', 'still a cat', 'a cat, honestly'][data.boxed % 3], shake: S.shake, soft: !S.flashes });
        c.rehearse(innerWidth / innerHeight); await this.blackout.warm(c.eye); c.begin();
      }, { color: '#7b5cff' });
      while (box() && box()!.tussle.phase !== 'over') await breathe(); const it = box(); if (it) { line = verdict(it.tussle); aside = despite(it.tussle); }
    } catch (e) { console.error(e); /* then she has let herself out */ }
    ui.set([]); data.boxed++; if (!data.seen.includes(BOXED)) data.seen.push(BOXED); save.touch(); const read = ui.unboxed('meowna', first ? UNLOCK_TEXT[BOXED].head : 'Meowna is out again', aside, line || 'Nobody saw how she got out.', NEWS);
    await wait(250); try { this.crate?.dispose(); } catch (e) { console.error(e); } finally { this.crate = null; } await read; this.busy = false; // what was on the canvas stays there until somebody paints over it
  }
  /** Everybody else who has been won comes in the same box, and one press lets them out (arrival.ts). Then the card, as ever. */
  private async deliver(id: string): Promise<void> {
    if (this.busy) return; this.busy = true; this.song = ''; this.rings = 0; const { ui, audio } = this, S = this.save.settings, news = UNLOCK_TEXT[id], box = (): Arrival | null => (this.crate instanceof Arrival && this.crate.live ? this.crate : null);
    try {
      const words = new Delivery(ui, box); audio.music.stop(0.4);
      await ui.transition(async () => {
        this.show('none'); ui.set([words]); audio.music.muffle(0); audio.setSpace('menu'); await breathe(); const c = this.crate = new Arrival(this.gfx, this.fx, audio, news?.cat ?? id, { shake: S.shake, soft: !S.flashes });
        c.rehearse(innerWidth / innerHeight); await this.blackout.warm(c.eye); c.begin();
      }, { color: '#7b5cff' });
      while (box() && box()!.phase !== 'over') await breathe();
    } catch (e) { console.error(e); /* a card says it just as well */ }
    ui.set([]); const read = news ? ui.unlocks([id]) : null; if (news) await wait(250); try { this.crate?.dispose(); } catch (e) { console.error(e); } finally { this.crate = null; } await read; this.busy = false;
  }
  /** Once more, because somebody thinks it can be done. The `first` time it is for everybody who is still waiting to be let out. For tests, ?box&cat=nebula,lucky says who that is. */
  unbox(first = false): void {
    if (this.busy) return; const { unlocks, seen } = this.save.data, due = first ? unlocks.filter((id) => !seen.includes(id) && UNLOCK_TEXT[id]?.cat) : [], q = new URLSearchParams(location.search), asked = first && q.has('box') && q.get('cat');
    const list = asked ? asked.split(',').map((c) => Object.keys(UNLOCK_TEXT).find((id) => UNLOCK_TEXT[id].cat === c) ?? c) : [...due.filter((id) => id !== BOXED), ...(!due.length || due.includes(BOXED) ? [BOXED] : [])];
    void (async () => { for (const id of list) await (id === BOXED ? this.open(first) : this.deliver(id)); })().then(() => { if (!first) this.ui.goingTo = 'cats'; return this.home(); });
  }

  // --------------------------------------------------------------------------------------- for automated runs

  /** Straight into a race without menus. */
  async quickRace(o: { track: string; cc?: CC; laps?: number; mode?: SessionRequest['mode']; cats?: string[]; mirror?: boolean; items?: SessionRequest['items']; quick?: boolean }): Promise<void> {
    const players: Player[] = (o.cats ?? ['biscuit']).map((cat, i) => ({ cat, device: { kind: 'keyboard', layout: (i % 2) as 0 | 1 } })); this.ui.players = players; this.req = { mode: o.mode ?? 'versus', trackId: o.track, cc: o.cc ?? 100, laps: o.laps ?? 3, mirror: o.mirror ?? false, items: o.items ?? 'normal', players }; this.cup = null;
    await this.ui.ready; await this.load(o.track, o.mirror ?? false); this.ui.show('none'); this.begin(o.quick ?? true); await this.compile(); this.show('race');
  }
}

function shuffle<T>(list: T[]): T[] { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; }
