// Everything the game remembers between naps: settings, key bindings, trophies, records, statistics, unlocks, ghosts.
//
// What a race or a cup changes is worked out by pure functions (applyRace, applyCup), so they can be tested under Node.
// SaveStore wraps them around localStorage and quietly falls back to plain memory where storage is missing or throws
// (sandboxed iframes, private windows, full disks).
import type { CatDef, CC, CupId, RaceMode, RacerResult, RacerStats } from './types.ts';
import { HOUSEFUL, ownId, reviveCats } from '../cats/adopted.ts';
import { guests, letIn, letOut, ROSTER } from '../cats/roster.ts';
import { infoOf } from '../track/infos.ts';

// ---------------------------------------------------------------------------------------------- bindings

export type Action = 'go' | 'brake' | 'left' | 'right' | 'jump' | 'drift' | 'item' | 'zoomies' | 'look';
export const ACTIONS: readonly Action[] = ['go', 'brake', 'left', 'right', 'jump', 'drift', 'item', 'zoomies', 'look'];

/** KeyboardEvent.code values per action. The first one is the one shown in menus and hints. */
export type KeyMap = Record<Action, string[]>;

/**
 * Layout 0 is the left half of the keyboard, layout 1 the right half. A lone player owns the whole keyboard: layout 0's
 * second choices (the arrow keys) are active until somebody claims layout 1. See `activeKeys`.
 * Ctrl and Alt are deliberately unused: Ctrl+W closes a browser tab, and nobody wants to lose like that.
 */
export const DEFAULT_KEYS: readonly [KeyMap, KeyMap] = [
  {
    go: ['KeyW', 'ArrowUp'], brake: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
    jump: ['Space'], drift: ['ShiftLeft', 'KeyK'], item: ['KeyE', 'KeyL'], zoomies: ['KeyQ', 'KeyJ'], look: ['KeyC'],
  },
  {
    go: ['ArrowUp'], brake: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'],
    jump: ['Slash'], drift: ['Quote', 'ShiftRight'], /* Windows keeps quiet about one Shift being let go while the other is still down */ item: ['Enter'], zoomies: ['Period'], look: ['Comma'],
  },
];

/** Standard-mapping gamepad buttons per action (steering is the left stick or the d-pad). First = the one shown. */
export const PAD_BUTTONS: Record<Exclude<Action, 'left' | 'right'> | 'pause', readonly number[]> = {
  go: [7], brake: [6], jump: [0], drift: [2, 5], item: [4, 1], zoomies: [3], look: [11, 13], pause: [9],
};

/** The keys that count right now. With both halves in use, a key bound on both sides belongs to layout 1. */
export function activeKeys(keys: readonly [KeyMap, KeyMap], layout: 0 | 1, bothHalves: boolean): KeyMap {
  if (!bothHalves) return keys[0]; // whoever sits alone at the keyboard has all of it, arrows included
  if (layout === 1) return keys[1];
  const taken = new Set<string>();
  for (const a of ACTIONS) for (const c of keys[1][a]) taken.add(c);
  const out = {} as KeyMap;
  for (const a of ACTIONS) {
    out[a] = keys[0][a].filter((c) => !taken.has(c));
    if (!out[a].length) out[a] = DEFAULT_KEYS[0][a].filter((c) => !taken.has(c) && !ACTIONS.some((b) => keys[0][b].includes(c))); // moved onto a key of the other half: the usual one, if it is free
  }
  return out;
}

// ----------------------------------------------------------------------------------------------- the data

export type Quality = 'auto' | 'low' | 'medium' | 'high' | 'ultra';
export type ItemRule = 'normal' | 'none' | 'frantic';
export type Trophy = 'gold' | 'silver' | 'bronze';

export interface Settings {
  master: number; music: number; sfx: number; // volumes 0..1
  quality: Quality;
  shake: number; // camera shake 0..1
  autoAccelerate: boolean;
  steerAssist: boolean;
  flashes: boolean; // full-screen flashes allowed
  outlines: boolean; // bright, colour-blind friendly outlines round the racers
  showTimer: boolean;
  singAlong: boolean; // the words of a sung song at the bottom of the race
  split: 'columns' | 'rows'; // how two players share the screen
  count: '' | 'yes' | 'no'; // whether races may be counted (core/count.ts); empty until somebody has been asked
  keys: [KeyMap, KeyMap];
}

/** What the menus come back to. */
export interface LastChoices {
  menu: string;
  cats: string[]; // per player slot
  cup: CupId; trackId: string;
  /** The shelf with the tracks is turned over to the Backsides. */
  back: boolean;
  cc: CC; laps: number; items: ItemRule; mirror: boolean;
  /** Quick races: laps, or musical boxes. */
  rules: 'laps' | 'boxes';
  /** Time trials: the cat of the next medal, one's own best run, both, or nobody. */
  chase: 'both' | 'next' | 'me' | 'nobody';
}

export interface CupResult { trophy: Trophy | null; stars: number; points: number } // stars 0..3
export interface TrackRecord { time: number | null; timeCat: string; lap: number | null; lapCat: string }

export interface Lifetime {
  races: number; wins: number; podiums: number; cups: number;
  distance: number; seconds: number;
  knocked: number; vaults: number; purrfect: number; wallrun: number; rail: number; airtime: number;
  drifts: number; tricks: number; hits: number; splashes: number; falls: number; zoomies: number;
  topSpeed: number;
  byCat: Record<string, number>; // races per cat: finds the favourite
}

export interface SaveData {
  version: number;
  settings: Settings;
  last: LastChoices;
  cups: Record<string, CupResult>; // key: cupKey()
  records: Record<string, TrackRecord>; // key: recordKey()
  stats: Lifetime;
  unlocks: string[]; // unlock ids in the order they were earned
  seen: string[]; // unlock ids (and other one-off notices) already celebrated
  sardines: Record<string, string[]>; // golden sardines found: names of side routes by track
  crowned: string[]; // cats that have won gold in a grand prix with somebody here
  silly: string[]; // what they bought and is switched on (src/game/pantry.ts)
  chores: Record<string, string[]>; // done while the humans were out: ids of ticked items by track (src/game/chores.ts)
  cats: CatDef[]; // adopted: they live here
  movedOut: CatDef[]; // adopted, and living somewhere else now. Their records and ghosts still have their name on them
  adopted: number; // how many there have been: the next one gets the next number, so nobody inherits anybody's records
  boxed: number; // how many times somebody has tried to put Meowna back into her box. It has never worked
}
/** So many of those who moved out are remembered. */
const REMEMBERED = 12;

export const SAVE_VERSION = 1;

/** A cup's Backsides have trophies of their own. */
export const cupKey = (cup: CupId, cc: CC, back = false): string => `${cup}${back ? '-b' : ''}|${cc}`;
export const recordKey = (trackId: string, cc: CC, mirror = false): string => `${trackId}|${cc}${mirror ? '|m' : ''}`;

const cloneKeys = (k: readonly [KeyMap, KeyMap]): [KeyMap, KeyMap] => {
  const copy = (m: KeyMap): KeyMap => { const o = {} as KeyMap; for (const a of ACTIONS) o[a] = [...m[a]]; return o; };
  return [copy(k[0]), copy(k[1])];
};

export const defaultSettings = (): Settings => ({
  master: 0.8, music: 0.7, sfx: 0.9, quality: 'auto', shake: 1,
  autoAccelerate: false, steerAssist: false, flashes: true, outlines: false, showTimer: true, singAlong: true, split: 'columns', count: '',
  keys: cloneKeys(DEFAULT_KEYS),
});

const emptyStats = (): Lifetime => ({
  races: 0, wins: 0, podiums: 0, cups: 0, distance: 0, seconds: 0,
  knocked: 0, vaults: 0, purrfect: 0, wallrun: 0, rail: 0, airtime: 0, drifts: 0, tricks: 0, hits: 0, splashes: 0,
  falls: 0, zoomies: 0, topSpeed: 0, byCat: {},
});

export const newSave = (): SaveData => ({
  version: SAVE_VERSION,
  settings: defaultSettings(),
  last: { menu: 'gp', cats: ['biscuit', 'domino', 'miso', 'void'], cup: 'saucer', trackId: '', back: false, cc: 50, laps: 3, items: 'normal', mirror: false, rules: 'laps', chase: 'both' },
  cups: {}, records: {}, stats: emptyStats(), unlocks: [], seen: [], sardines: {}, crowned: [], silly: [], chores: {}, cats: [], movedOut: [], adopted: 0, boxed: 0,
});

// --------------------------------------------------------------------------------------- reading old data

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Copies from `raw` whatever has the same shape as `base`; anything missing, broken or unknown keeps its default. */
function adopt<T>(base: T, raw: unknown): T {
  if (Array.isArray(base)) return (Array.isArray(raw) ? raw.filter((x) => typeof x === 'string') : base) as T;
  if (isObj(base)) {
    if (!isObj(raw)) return base;
    const out: Record<string, unknown> = { ...base };
    for (const k of Object.keys(base)) out[k] = adopt((base as Record<string, unknown>)[k], raw[k]);
    return out as T;
  }
  if (typeof base === 'number') return (typeof raw === 'number' && Number.isFinite(raw) ? raw : base) as T;
  return (typeof raw === typeof base ? raw : base) as T;
}

const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const count = (v: unknown, max = Infinity): number => Math.min(max, Math.max(0, num(v) ?? 0));
/** A lap or race time. Nobody finishes before the start. */
const clock = (v: unknown): number | null => { const n = num(v); return n !== null && n > 0 ? n : null; };
/** An action without any key would be a cat that cannot jump: those get their usual keys back. */
const adoptKeys = (base: KeyMap, raw: unknown): KeyMap => {
  const out = adopt(base, raw);
  for (const a of ACTIONS) { out[a] = out[a].filter((c) => c !== ''); if (!out[a].length) out[a] = [...base[a]]; }
  return out;
};
const oneOf = <T>(v: T, list: readonly T[], fallback: T): T => (list.includes(v) ? v : fallback);

/** Turns whatever was found in storage into a valid, current save. Never throws. */
export function reviveSave(raw: unknown): SaveData {
  const base = newSave();
  if (!isObj(raw)) return base;
  const out: SaveData = {
    version: SAVE_VERSION,
    settings: adopt({ ...base.settings, keys: undefined as unknown as [KeyMap, KeyMap] }, raw.settings),
    last: adopt(base.last, raw.last),
    cups: {}, records: {},
    stats: { ...adopt({ ...base.stats, byCat: {} }, raw.stats), byCat: {} },
    unlocks: adopt([] as string[], raw.unlocks), seen: adopt([] as string[], raw.seen), sardines: {}, crowned: adopt([] as string[], raw.crowned), silly: adopt([] as string[], raw.silly), chores: {},
    cats: reviveCats(raw.cats, HOUSEFUL), movedOut: reviveCats(raw.movedOut, REMEMBERED), adopted: Math.floor(count(raw.adopted, 1e8)), boxed: Math.floor(count(raw.boxed, 1e6)),
  };
  out.movedOut = out.movedOut.filter((c) => !out.cats.some((o) => o.id === c.id)); const own = [...out.cats, ...out.movedOut]; for (const c of own) out.adopted = Math.max(out.adopted, Number(c.id.split('-')[1]));
  if (isObj(raw.sardines)) for (const [k, v] of Object.entries(raw.sardines)) { const list = [...new Set(adopt([] as string[], v))]; if (list.length) out.sardines[k] = list; }
  if (isObj(raw.chores)) for (const [k, v] of Object.entries(raw.chores)) { const list = [...new Set(adopt([] as string[], v))]; if (list.length) out.chores[k] = list; }
  const rawKeys = isObj(raw.settings) && Array.isArray(raw.settings.keys) ? raw.settings.keys : [];
  out.settings.keys = [adoptKeys(base.settings.keys[0], rawKeys[0]), adoptKeys(base.settings.keys[1], rawKeys[1])];
  const s = out.settings;
  s.quality = oneOf(s.quality, ['auto', 'low', 'medium', 'high', 'ultra'], 'auto');
  s.split = oneOf(s.split, ['columns', 'rows'], 'columns');
  s.count = oneOf(s.count, ['', 'yes', 'no'], '');
  for (const k of ['master', 'music', 'sfx', 'shake'] as const) s[k] = Math.min(1, Math.max(0, s[k]));
  const l = out.last;
  l.cc = oneOf(l.cc, [50, 100, 150, 200], 100);
  l.items = oneOf(l.items, ['normal', 'none', 'frantic'], 'normal');
  l.rules = oneOf(l.rules, ['laps', 'boxes'], 'laps');
  l.chase = oneOf(l.chase, ['both', 'next', 'me', 'nobody'], 'both');
  l.laps = Math.min(5, Math.max(1, Math.round(l.laps)));
  l.cup = oneOf(l.cup, CUPS, 'saucer');
  l.cats = [0, 1, 2, 3].map((i) => ([...ROSTER, ...out.cats].some((c) => c.id === l.cats[i]) ? l.cats[i] : base.last.cats[i]));
  if (isObj(raw.cups)) for (const [k, v] of Object.entries(raw.cups)) if (isObj(v)) {
    const trophy = v.trophy === 'gold' || v.trophy === 'silver' || v.trophy === 'bronze' ? v.trophy : null;
    out.cups[k] = { trophy, stars: Math.floor(count(v.stars, 3)), points: count(v.points) };
  }
  if (isObj(raw.records)) for (const [k, v] of Object.entries(raw.records)) if (isObj(v)) {
    const time = clock(v.time), lap = clock(v.lap);
    if (time !== null || lap !== null) out.records[k] = { time, timeCat: adopt('', v.timeCat), lap, lapCat: adopt('', v.lapCat) };
  }
  const { stats } = out;
  for (const k of Object.keys(stats) as (keyof Lifetime)[]) if (k !== 'byCat') stats[k] = count(stats[k]);
  if (isObj(raw.stats) && isObj(raw.stats.byCat)) for (const c of [...ROSTER, ...own]) { const n = count(raw.stats.byCat[c.id]); if (n) stats.byCat[c.id] = n; }
  // Up to 1.3.0 these came with the house. Whoever has raced with one of them keeps it, and nobody makes a fuss about it.
  if (!Array.isArray(raw.crowned)) for (const c of ROSTER) if (c.unlock && ONCE_FREE.includes(c.unlock) && (stats.byCat[c.id] || l.cats.includes(c.id))) for (const list of [out.unlocks, out.seen]) if (!list.includes(c.unlock)) list.push(c.unlock);
  return out;
}

// ----------------------------------------------------------------------------------------------- unlocks

export const CUPS: readonly CupId[] = ['saucer', 'alley', 'ninelives', 'catnip', 'sunbeam', 'reddot', 'spotlight', 'moonbeam'];
const RANK: Record<Trophy, number> = { gold: 3, silver: 2, bronze: 1 };
const ALL_CC: readonly CC[] = [50, 100, 150, 200];

/** The best of both sides: whoever has to win four cups may take any four, turned over or not, but no cup counts twice. */
const bestTrophy = (d: SaveData, cup: CupId, from: CC = 50): Trophy | null => {
  let best: Trophy | null = null;
  for (const cc of ALL_CC) for (const back of [false, true]) {
    const t = cc >= from ? d.cups[cupKey(cup, cc, back)]?.trophy : null;
    if (t && (!best || RANK[t] > RANK[best])) best = t;
  }
  return best;
};

/** What Meowna is unlocked by. It has a scene instead of a card (game/unboxing.ts). */
export const BOXED = 'gp-new-shelf';
const ONCE_FREE: readonly string[] = ['gold-sashimi', 'tins-12', 'purrfect-10'];
/** Every unlock: how far along the player is. Earned when have >= need. The cats stand on their screen in this order. */
const UNLOCKS: Record<string, { need: number; have: (d: SaveData) => number }> = {
  'gold-sashimi': { need: 1, have: (d) => (d.crowned.includes('sashimi') ? 1 : 0) },
  'tins-12': { need: 12, have: (d) => Object.values(d.sardines).reduce((n, l) => n + l.length, 0) },
  'purrfect-10': { need: 10, have: (d) => d.stats.purrfect },
  [BOXED]: { need: 1, have: (d) => (['sunbeam', 'reddot', 'spotlight', 'moonbeam'] as const).filter((c) => bestTrophy(d, c)).length },
  'gp-trophy-3': { need: 3, have: (d) => CUPS.filter((c) => bestTrophy(d, c)).length },
  'gp-catnip': { need: 1, have: (d) => (bestTrophy(d, 'catnip') ? 1 : 0) },
  'knock-250': { need: 250, have: (d) => d.stats.knocked },
  'gp-gold-4': { need: 4, have: (d) => CUPS.filter((c) => bestTrophy(d, c) === 'gold').length },
  cc200: { need: 4, have: (d) => CUPS.filter((c) => bestTrophy(d, c, 150) === 'gold').length },
  mirror: { need: 4, have: (d) => CUPS.filter((c) => bestTrophy(d, c, 150)).length },
};
export const UNLOCK_IDS: readonly string[] = Object.keys(UNLOCKS);
/** The cast as it stands in the menus: first everybody who lives here from the start, then those who have to be won. (The roster's own order is for the tests, which pick by number.) */
export const LINEUP: readonly CatDef[] = [...ROSTER].sort((a, b) => (a.unlock ? 1 + UNLOCK_IDS.indexOf(a.unlock) : 0) - (b.unlock ? 1 + UNLOCK_IDS.indexOf(b.unlock) : 0));

/**
 * May this cup be raced? The fronts always. The Backsides once the front has been won with gold at this speed or a faster one. Where somebody has finished
 * the Backsides before (up to 1.3.0 they were open), they stay open. This is about grands prix; one by one every track can be had from the start.
 */
export const cupOpen = (d: SaveData, cup: CupId, cc: CC, back = false): boolean => !back || ALL_CC.some((c) => c >= cc && (d.cups[cupKey(cup, c)]?.trophy === 'gold' || !!d.cups[cupKey(cup, c, true)]));

export function unlockProgress(d: SaveData, id: string): { have: number; need: number } {
  const u = UNLOCKS[id];
  return u ? { have: Math.min(u.need, u.have(d)), need: u.need } : { have: 0, need: 1 };
}

/** Adds everything newly earned to `d.unlocks` and returns just the new ids. */
function collectUnlocks(d: SaveData): string[] {
  const fresh = UNLOCK_IDS.filter((id) => !d.unlocks.includes(id) && UNLOCKS[id].have(d) >= UNLOCKS[id].need);
  if (fresh.length) d.unlocks = [...d.unlocks, ...fresh];
  return fresh;
}

// --------------------------------------------------------------------------------- finishing a race or a cup

export interface FinishedRace {
  mode: RaceMode; trackId: string; cc: CC; laps: number; mirror: boolean;
  results: RacerResult[];
  /** Cat indices (RacerResult.cat) that were local players. Only they earn statistics and records. */
  players: number[];
  /** Distance each player ran, in world units (route length x laps is fine). */
  distance?: number;
  /** The track's normal lap count. Race records only count at that length. Default 3. */
  standardLaps?: number;
}

/** How the player's time compared with the records before this race. */
export interface RecordNews { cat: number; time: boolean; lap: boolean; prevTime: number | null; prevLap: number | null }
export interface RaceOutcome { data: SaveData; unlocks: string[]; records: RecordNews[] }

const SUMMED: readonly (keyof RacerStats & keyof Lifetime)[] = [
  'knocked', 'vaults', 'purrfect', 'wallrun', 'rail', 'airtime', 'drifts', 'tricks', 'hits', 'splashes', 'falls', 'zoomies',
];

export function applyRace(before: SaveData, race: FinishedRace): RaceOutcome {
  const d: SaveData = { ...before, records: { ...before.records }, stats: { ...before.stats, byCat: { ...before.stats.byCat } } };
  const s = d.stats;
  const mine = race.results.filter((r) => race.players.includes(r.cat));
  const versusCats = race.mode === 'gp' || race.mode === 'versus', noRace = race.mode === 'school' || race.mode === 'chores';
  if (mine.length && !noRace) s.races++;
  for (const r of mine) {
    for (const k of SUMMED) s[k] += r.stats[k] || 0; // one NaN would eat a lifetime of broken mugs
    s.topSpeed = Math.max(s.topSpeed, r.stats.topSpeed);
    s.distance += race.distance ?? 0;
    s.seconds += r.dnf ? 0 : r.time;
    if (noRace) continue;
    s.byCat[r.catId] = (s.byCat[r.catId] ?? 0) + 1;
    if (versusCats && !r.dnf && r.place === 1) s.wins++;
    if (versusCats && !r.dnf && r.place <= 3) s.podiums++;
  }

  const records: RecordNews[] = [];
  if (!noRace) {
    const key = recordKey(race.trackId, race.cc, race.mirror);
    const old = before.records[key];
    const now: TrackRecord = old ? { ...old } : { time: null, timeCat: '', lap: null, lapCat: '' };
    // Several people on one sofa may beat the old record in the same race. It belongs to the last one to improve it.
    let byTime: RecordNews | null = null, byLap: RecordNews | null = null;
    for (const r of mine) {
      const lap = r.lapTimes.length ? Math.min(...r.lapTimes) : null;
      const counts = !r.dnf && race.laps === (race.standardLaps ?? 3);
      const news: RecordNews = { cat: r.cat, time: false, lap: false, prevTime: old?.time ?? null, prevLap: old?.lap ?? null };
      if (counts && (now.time === null || r.time < now.time)) { now.time = r.time; now.timeCat = r.catId; byTime = news; }
      if (lap !== null && (now.lap === null || lap < now.lap)) { now.lap = lap; now.lapCat = r.catId; byLap = news; }
      records.push(news);
    }
    if (byTime) byTime.time = true;
    if (byLap) byLap.lap = true;
    if (now.time !== null || now.lap !== null) d.records[key] = now;
  }
  return { data: d, unlocks: collectUnlocks(d), records };
}

export interface FinishedCup {
  cup: CupId; cc: CC; back?: boolean;
  place: number; // best final place among the local players
  points: number; // that player's points
  maxPoints: number; // four wins' worth
  wins: number; races: number;
  /** Whose place that is. */
  cat?: string;
}
export interface CupOutcome { data: SaveData; unlocks: string[]; trophy: Trophy | null; stars: number; improved: boolean; /** The Backsides of this cup were locked at this speed, and are not any more. */ opened: boolean }

export const trophyFor = (place: number): Trophy | null => (place === 1 ? 'gold' : place === 2 ? 'silver' : place === 3 ? 'bronze' : null);

/** One star for winning the cup, two for doing it convincingly, three for winning every race. */
export function cupStars(c: Pick<FinishedCup, 'place' | 'points' | 'maxPoints' | 'wins' | 'races'>): number {
  if (c.place !== 1) return 0;
  if (c.wins >= c.races) return 3;
  return c.points >= c.maxPoints * 0.85 ? 2 : 1;
}

export function applyCup(before: SaveData, c: FinishedCup): CupOutcome {
  const d: SaveData = { ...before, cups: { ...before.cups }, stats: { ...before.stats, cups: before.stats.cups + 1 } };
  const key = cupKey(c.cup, c.cc, c.back);
  const old = before.cups[key];
  const trophy = trophyFor(c.place);
  const stars = cupStars(c);
  const was = old?.trophy ? RANK[old.trophy] : 0;
  const is = trophy ? RANK[trophy] : 0;
  const improved = is > was || stars > (old?.stars ?? 0);
  d.cups[key] = {
    trophy: is >= was ? trophy : old.trophy,
    stars: Math.max(stars, old?.stars ?? 0),
    points: Math.max(c.points, old?.points ?? 0),
  };
  if (c.cat && trophy === 'gold' && !d.crowned.includes(c.cat)) d.crowned = [...d.crowned, c.cat];
  return { data: d, unlocks: collectUnlocks(d), trophy, stars, improved, opened: !c.back && !cupOpen(before, c.cup, c.cc, true) && cupOpen(d, c.cup, c.cc, true) };
}

// ------------------------------------------------------------------------------------------------ the store

const KEY = 'zoomies.save';
const GHOST = 'zoomies.ghost.';
/** The save that lived here before another one moved in. */
const BEFORE = KEY + '.before';

interface Shelf { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }

function memoryShelf(): Shelf {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => { m.set(k, v); }, removeItem: (k) => { m.delete(k); } };
}

const writable = (s: Shelf): boolean => {
  try { s.setItem('zoomies.test', '1'); s.removeItem('zoomies.test'); return true; } catch { return false; }
};

/** localStorage, or null where it is no use: merely touching it can throw. A full one that holds a save still counts, for reading. */
function realShelf(): Shelf | null {
  try {
    const ls = globalThis.localStorage;
    return ls && (writable(ls) || ls.getItem(KEY) !== null) ? ls : null;
  } catch { return null; }
}

// ------------------------------------------------------------------------------------------- moving house

/** A save on its way to another browser or computer, with the ghosts that belong to its records and the day it was packed. */
export interface Luggage { save: SaveData; ghosts: Record<string, string>; packed: string }
/** What a ghost looks like when it is written down (game/ghost.ts), and behind it the layout it ran on. Nobody is on the road for longer than five minutes. */
const GHOSTLY = /^\d+\|[\w-]{1,40}\|\d+(\.\d+)?\|[\w+/=]{96,150000}\|\d+$/;
/** Today, the way it can be sorted: 2026-12-29. */
export const today = (d = new Date()): string => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');

/** Opens what somebody has brought along. If that is no save, or one from a later version, the error says so in words for the player. */
export function unpack(text: string): Luggage {
  let box: unknown = null; try { box = JSON.parse(text); } catch { /* something else entirely */ }
  const raw = isObj(box) ? (isObj(box.save) ? box.save : box) : {}, left = isObj(box) && isObj(box.ghosts) ? box.ghosts : {}, day = isObj(box) ? String(box.packed) : '';
  if (!isObj(raw.settings) || !isObj(raw.stats)) throw new Error('There is no save in that file. Ours are called \u201cZOOMIES save\u201d, with a date.');
  if ((num(raw.version) ?? 0) > SAVE_VERSION) throw new Error('That save comes from a newer version of the game. This one has to catch up first.');
  const save = reviveSave(raw), ghosts: Record<string, string> = {}; for (const k of Object.keys(save.records)) { const g = left[k]; if (typeof g === 'string' && GHOSTLY.test(g)) ghosts[k] = g; }
  return { save, ghosts, packed: /^\d{4}-\d\d-\d\d$/.test(day) ? day : '' };
}

export class SaveStore {
  data: SaveData;
  /** False when nothing survives closing the page; the Options screen says so. */
  readonly persistent: boolean;
  private shelf: Shelf;
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(shelf?: Shelf) {
    const real = shelf ?? realShelf();
    this.persistent = real !== null && writable(real);
    this.shelf = real ?? memoryShelf();
    let text: string | null = null, raw: unknown = null;
    try { text = this.shelf.getItem(KEY); raw = JSON.parse(text ?? 'null'); } catch { /* unreadable: start afresh */ }
    // What this version cannot read, or a later one wrote, is put aside before it gets overwritten.
    if (text && (!isObj(raw) || (num(raw.version) ?? 0) > SAVE_VERSION)) this.put(KEY + '.aside', text);
    try { this.data = reviveSave(raw); } catch (e) { console.warn('This save cannot be read:', e); if (text) this.put(KEY + '.aside', text); this.data = newSave(); } // whatever is in there, the game must open
    // Saves from before an unlock existed still get what they have earned.
    collectUnlocks(this.data); this.household();
    if (typeof globalThis.addEventListener === 'function') globalThis.addEventListener('pagehide', () => { if (this.timer !== null) this.flush(); }); // a forgotten second tab must not write its old news over the save...
    // ...and takes over what the other one has saved
    if (typeof globalThis.addEventListener === 'function') globalThis.addEventListener('storage', (e) => { if (e.key === KEY && e.newValue) try { this.take(reviveSave(JSON.parse(e.newValue))); } catch { /* keep ours */ } });
  }

  /** The news of another tab. Open menus hold on to `settings` and `last`, so those stay the objects they are. */
  private take(news: SaveData): void { const { settings, last } = this.data; this.data = { ...news, settings: Object.assign(settings, news.settings), last: Object.assign(last, news.last) }; this.household(); }

  /** Whoever asks for an adopted cat by its id gets it, also when it has moved out. */
  private household(): void {
    const own = [...this.data.cats, ...this.data.movedOut]; for (const g of guests()) if (!own.some((c) => c.id === g.id)) letOut(g.id); for (const c of own) letIn(c);
  }
  get full(): boolean { return this.data.cats.length >= HOUSEFUL; }
  /** Takes a cat in, or files new papers for one that lives here. Returns its id. */
  keepCat(c: CatDef): string {
    const d = this.data, i = d.cats.findIndex((o) => o.id === c.id), def = i < 0 ? { ...c, id: ownId(++d.adopted) } : c;
    d.cats = i < 0 ? [...d.cats, def] : d.cats.map((o) => (o.id === def.id ? def : o)); this.household(); this.flush(); return def.id;
  }
  /** It has found another home. What it has won here stays won. */
  rehome(id: string): void {
    const d = this.data, c = d.cats.find((o) => o.id === id); if (!c) return; d.cats = d.cats.filter((o) => o !== c);
    const named = (o: CatDef): boolean => Object.values(d.records).some((r) => r.timeCat === o.id || r.lapCat === o.id), out = [c, ...d.movedOut]; while (out.length > REMEMBERED) out.splice(out.findLastIndex((o) => !named(o)), 1);
    d.movedOut = out; const base = newSave().last.cats; d.last.cats = d.last.cats.map((x, i) => (x === id ? base[i] : x)); this.household(); this.flush();
  }

  get settings(): Settings { return this.data.settings; }
  get last(): LastChoices { return this.data.last; }

  /** Call after changing `data`, `settings` or `last` in place. Writes are batched, sliders move fast. */
  touch(): void {
    if (this.timer === null) this.timer = setTimeout(() => this.flush(), 300);
  }

  flush(): void {
    if (this.timer !== null) { clearTimeout(this.timer); this.timer = null; }
    const text = JSON.stringify(this.data);
    if (this.put(KEY, text)) return;
    // The shelf is full, and ghosts take up most of it. They can be raced again; trophies cannot be won twice for the first time.
    for (const k of [BEFORE, ...Object.keys(this.data.records).map((r) => GHOST + r)]) { this.drop(k); if (this.put(KEY, text)) return; }
  }

  /** Everything that is worth taking along, as text for a file. */
  pack(ghosts = true): string {
    const d = this.data, left: Record<string, string> = {}; if (ghosts) for (const k of Object.keys(d.records)) { const g = this.read(GHOST + k); if (g) left[k] = g; }
    return JSON.stringify({ zoomies: 'save', packed: today(), save: d, ghosts: left });
  }
  /** Another save moves in, and the one that lives here goes behind the sofa. How good the picture is stays a matter of this computer, and whether races are counted one of whoever was asked here. */
  bring(box: Luggage): void {
    const old = this.pack(), bare = this.pack(false), { quality, count: may } = this.settings;
    for (const k of Object.keys(this.data.records)) this.drop(GHOST + k); this.drop(BEFORE);
    this.take(box.save); this.settings.quality = quality; this.settings.count = may; collectUnlocks(this.data); this.flush();
    for (const [k, g] of Object.entries(box.ghosts)) this.put(GHOST + k, g);
    this.sofa = old; if (!this.put(BEFORE, old)) this.put(BEFORE, bare);
  }
  /** What is behind the sofa: the save from before the last move. */
  get before(): Luggage | null { const text = this.sofa ?? this.read(BEFORE); try { return text ? unpack(text) : null; } catch { return null; } }
  private sofa: string | null = null; // with all its ghosts as long as the page is open, even if the shelf is too small for two

  /** False when the shelf is full or forbidden. The game goes on regardless. */
  private put(key: string, text: string): boolean { try { this.shelf.setItem(key, text); return true; } catch { return false; } }
  private read(key: string): string | null { try { return this.shelf.getItem(key); } catch { return null; } }
  private drop(key: string): void { try { this.shelf.removeItem(key); } catch { /* nothing to remove */ } }

  finishRace(race: FinishedRace): RaceOutcome {
    const o = applyRace(this.data, race);
    this.data = o.data;
    this.flush();
    return o;
  }

  finishCup(cup: FinishedCup): CupOutcome {
    const o = applyCup(this.data, cup);
    this.data = o.data;
    this.flush();
    return o;
  }

  /** Golden sardines: the side routes of a track whose tin has been found. */
  sardines(trackId: string): readonly string[] { return this.data.sardines[trackId] ?? []; }
  sardineCount(): number { return Object.values(this.data.sardines).reduce((n, l) => n + l.length, 0); }
  /** False if it was known already. */
  foundSardine(trackId: string, route: string): boolean { const l = this.data.sardines[trackId] ?? []; if (l.includes(route)) return false; this.data.sardines = { ...this.data.sardines, [trackId]: [...l, route] }; this.touch(); return true; }

  /** Tins are put away as they are found, whether anybody sees the race through or not. Who has been won that way, and has not heard of it? */
  overdue(): string[] { const fresh = collectUnlocks(this.data); if (fresh.length) this.flush(); return fresh; }

  /** While You Were Out: what is ticked on a track's slip. */
  chores(trackId: string): readonly string[] { return this.data.chores[trackId] ?? []; }
  /** False if it was ticked already. */
  tickChore(trackId: string, id: string): boolean { const l = this.data.chores[trackId] ?? []; if (l.includes(id)) return false; this.data.chores = { ...this.data.chores, [trackId]: [...l, id] }; this.touch(); return true; }

  isUnlocked(id: string | undefined): boolean { return id === undefined || this.data.unlocks.includes(id); }
  catUnlocked(catId: string): boolean { return this.isUnlocked(ROSTER.find((c) => c.id === catId)?.unlock); }
  progress(id: string): { have: number; need: number } { return unlockProgress(this.data, id); }
  /** The engine classes on offer. */
  ccs(): CC[] { return this.isUnlocked('cc200') ? [50, 100, 150, 200] : [50, 100, 150]; }

  cupOpen(cup: CupId, cc: CC, back = false): boolean { return cupOpen(this.data, cup, cc, back); }
  cup(cup: CupId, cc: CC, back = false): CupResult | null { return this.data.cups[cupKey(cup, cc, back)] ?? null; }
  record(trackId: string, cc: CC, mirror = false): TrackRecord | null { return this.data.records[recordKey(trackId, cc, mirror)] ?? null; }

  /** Ghosts are long strings, so each lives under its own key and may be missing if the disk was full. The last field says which layout of the track it ran on; one from another layout is no ghost any more. */
  ghost(trackId: string, cc: CC, mirror = false): string | null {
    try { const g = this.shelf.getItem(GHOST + recordKey(trackId, cc, mirror)); return g && Number(g.split('|')[4] ?? 0) === (infoOf(trackId)?.rev ?? 0) ? g : null; } catch { return null; }
  }
  setGhost(trackId: string, cc: CC, encoded: string, mirror = false): boolean {
    const k = GHOST + recordKey(trackId, cc, mirror), text = `${encoded}|${infoOf(trackId)?.rev ?? 0}`; if (this.put(k, text)) return true; this.drop(BEFORE); return this.put(k, text); // the living go first
  }

  resetKeys(): void { this.data.settings.keys = cloneKeys(DEFAULT_KEYS); this.touch(); }

  /** Forgets trophies, records, statistics and unlocks. Settings stay: nobody wants to rebind their keys as well. So do adopted cats: they live here. */
  eraseProgress(): void {
    for (const k of Object.keys(this.data.records)) this.drop(GHOST + k);
    const { settings, cats, adopted } = this.data; this.data = { ...newSave(), settings, cats, adopted }; this.household();
    this.flush();
  }
}
