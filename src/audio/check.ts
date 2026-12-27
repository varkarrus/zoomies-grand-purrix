// Checks a song from the command line, without a browser:
//   node src/audio/check.ts kitchen                    build and render it, print the report
//   node src/audio/check.ts kitchen --read B           every note of section B as text (--read alone: the whole song)
//   node src/audio/check.ts kitchen --wav C:/x.wav     also write a file to listen to: intro, loop, start of the loop again
//   node src/audio/check.ts needle --version chip    another version of a song that has several; without it also a table of all of them
//   node src/audio/check.ts kitchen-b                  the front's song after dark, unless the Backside has one of its own
//   node src/audio/check.ts --list                     all instruments, kits, drums and rooms
//   node src/audio/check.ts --levels                   after changing or adding a sound: which corrections it needs in LEVEL and PIECE_LEVEL
import { existsSync, writeFileSync } from 'node:fs';
import { SR, db, midiHz, scale } from './dsp.ts';
import { KITS, PIECES, PIECE_LEVEL, renderHit, type Kit, type KitName, type Piece } from './drums.ts';
import { SPACES, applyFx, loudness } from './fx.ts';
import { mix, notesReport, readScore, songReport, versionsReport } from './report.ts';
import { afterDark, renderSong, versionOf, type SongDef } from './sequencer.ts';
import { INSTRUMENTS, LEVEL, type Instrument } from './synth.ts';
import { parseNote } from './theory.ts';

const args = process.argv.slice(2), id = args[0], option = (name: string): string | true | undefined => { const i = args.indexOf(name); return i < 0 ? undefined : args[i + 1] === undefined || args[i + 1].startsWith('--') ? true : args[i + 1]; };
const fail = (message: string): never => { console.error(message); process.exit(1); };
/** Mistakes in the music explain themselves; for slips in the code around it the line matters more than the message. */
const explain = (e: Error): string => (e.name === 'Error' ? e.message : e.stack!.split('\n').filter((line) => line && !/node:internal|check\.ts/.test(line)).join('\n').replaceAll(new URL('.', import.meta.url).href, ''));

function list(): void {
  for (const [n, i] of Object.entries(INSTRUMENTS)) console.log(`${n.padEnd(16)}${i.family.padEnd(9)}${`${i.lo}..${i.hi}`.padEnd(10)}${i.about}`);
  console.log(`\nkits\n${Object.entries(KITS).map(([n, k]) => `  ${n.padEnd(12)}${k.about}`).join('\n')}\n\ndrums   ${Object.entries(PIECES).map(([n, t]) => `${n} (${t})`).join(', ')}\n\nrooms   dry ${Object.keys(SPACES).join(' ')}`);
}

/** How loud each drum of a kit is meant to be when hit at 0.8, in LUFS: the balance of a well-behaved drummer. */
const DRUMMER: Record<Piece, number> = {
  kick: -17, snare: -19, rim: -24, clap: -21, snap: -24, hat: -29, ohat: -25, phat: -31, ride: -25, bell: -24, crash: -20, splash: -23, tomL: -18, tomM: -18, tomH: -18.5, shaker: -30, tamb: -27, cow: -25, tri: -28,
  claves: -26, woodH: -26, woodL: -25, congaH: -22, congaL: -21, congaS: -24, bongoH: -23, bongoL: -23, guiro: -27, sleigh: -27, swish: -29, roll: -21,
};
/** Every instrument should reach its effects at -14 LUFS and leave them at -20, so that `vol` means the same for all of them. Prints what is off by more than half a decibel. */
function levels(): void {
  const fine = (v: number): number => Math.round(v * 10) / 10, still = { start: 0, length: 0 }, mean = (x: number[]): number => x.reduce((a, b) => a + b, 0) / x.length;
  let off = 0;
  const say = (text: string): void => { off++; console.log(text); };
  for (const [name, I] of Object.entries(INSTRUMENTS as Record<string, Instrument>)) {
    const lo = parseNote(I.lo)!, hi = parseNote(I.hi)!, notes = [0.3, 0.5, 0.7].map((x) => Math.round(lo + (hi - lo) * x)).map((midi) => I.render({ f: midiHz(midi), midi, dur: 0.45, vel: 0.75, slur: false, seed: 3 }));
    const pre = fine(-14 - mean(notes.map((x) => loudness(x).momentary)));
    const post = fine(-20 - mean(notes.map((x) => { const l = new Float32Array(x.length + 1200); l.set(x); scale(l, db(pre)); const r = l.slice(); if (I.fx) applyFx(l, r, I.fx, [[0, l.length]], still); return loudness(l, r).momentary; })));
    const [a, b] = LEVEL[name] ?? [0, 0];
    if (Math.abs(a - pre) > 0.5 || Math.abs(b - post) > 0.5) say(`LEVEL        ${name}: [${pre}, ${post}],   now [${a}, ${b}]`);
  }
  for (const [kit, K] of Object.entries(KITS as Record<string, Kit>)) for (const piece of Object.keys(PIECES) as Piece[]) {
    const now = mean([3, 7, 11].map((seed) => { const x = renderHit(kit as KitName, piece, 0.8, seed), l = new Float32Array(24000); l.set(x.subarray(0, 24000)); if (K.fx) applyFx(l, l.slice(), K.fx, [[0, 24000]], still); return loudness(l).momentary; }));
    const key = `${kit}.${piece}` in PIECE_LEVEL || K.fx || K.pieces[piece] ? `${kit}.${piece}` : piece, had = PIECE_LEVEL[key] ?? PIECE_LEVEL[piece] ?? 0, wrong = DRUMMER[piece] + (K.level ?? 0) - now; // some kits are meant to be softer
    if (Math.abs(wrong) > 1.3) say(`PIECE_LEVEL  '${key}': ${fine(had + wrong)},   now ${had}`);
  }
  console.log(off ? `${off} to correct` : 'all balanced');
}

/** 16-bit stereo. */
function wav([l, r]: [Float32Array, Float32Array]): Buffer {
  const b = Buffer.alloc(44 + l.length * 4);
  b.write('RIFF', 0); b.writeUInt32LE(b.length - 8, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(l.length * 4, 40);
  for (let i = 0; i < l.length; i++) { b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, l[i])) * 32767), 44 + i * 4); b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, r[i])) * 32767), 46 + i * 4); }
  return b;
}

async function check(): Promise<void> {
  const at = (name: string): URL => new URL(`./songs/${name}.ts`, import.meta.url), late = !existsSync(at(id)) && id.endsWith('-b'), name = late ? id.slice(0, -2) : id; // a Backside without a song plays the front's after dark
  if (!existsSync(at(name))) fail(`There is no src/audio/songs/${name}.ts`);
  const read = ((await import(at(name).href)) as { default?: SongDef }).default;
  if (!read?.build) return fail(`songs/${name}.ts must default-export song({ ... })`);
  if (read.id !== name) fail(`songs/${name}.ts calls itself "${read.id}": the id must be the file name`);
  const def = late ? afterDark(read, id) : read, whole = def.build(), version = option('--version'), score = versionOf(whole, typeof version === 'string' ? version : undefined);
  if (option('--read')) { const section = option('--read'); console.log(readScore(score, section === true ? undefined : section)); return; }
  if (option('--notes')) { console.log(`"${score.title}" (${score.id})  ${Math.round(score.bpm * 10) / 10} bpm  loop ${Math.round(score.loopSec * 10) / 10} s  key ${score.key?.name ?? '-'}  form ${score.bars.filter((b) => b.section).map((b) => b.section).join(' ')}\n\n${notesReport(score)}`); return; }
  const t = performance.now(), done = renderSong(score);
  console.log(`${songReport(score, done)}\n\nrendered in ${Math.round(performance.now() - t)} ms on one thread (the game uses several)`);
  if (whole.versions && !version) console.log(`\n${versionsReport(whole)}`);
  const out = option('--wav');
  if (typeof out === 'string') {
    const [l, r] = mix(done), again = done.loopEnd > 0 ? Math.round(15 * SR) : 0, join = (x: Float32Array): Float32Array => { const y = new Float32Array(x.length + again); y.set(x); y.set(x.subarray(Math.round(done.loopStart * SR), Math.round(done.loopStart * SR) + again), x.length); return y; };
    writeFileSync(out, wav([join(l), join(r)]));
    console.log(`wrote ${out}`);
  }
}

if (args.includes('--list')) list();
else if (args.includes('--levels')) levels();
else if (!id || id.startsWith('--')) fail('Which song? node src/audio/check.ts ID [--read [SECTION] | --notes] [--wav FILE]   or: --list');
else await check().catch((e: Error) => fail(explain(e)));
