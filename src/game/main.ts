// The front door. With ?race=<track> it goes straight to a race, which is how the screenshots and automated tests drive it.
import { fetched } from '../core/fetched.ts';
import { SaveStore } from '../core/save.ts';
import type { CC } from '../core/types.ts';
import { updates } from '../core/updates.ts';
import { naps } from './blackout.ts';
import { Game, type Shell } from './game.ts';
import { Silence, type Sound } from './sound.ts';

const q = new URLSearchParams(location.search), canvas = document.getElementById('game') as HTMLCanvasElement, root = document.getElementById('ui')!;
const say = (s: string): void => { const e = document.getElementById('boot'); if (e) e.dataset.say = s; };
const NEWS = ['Waking the cats', 'Sharpening the claws', 'Filling the water glass', 'Pushing the water glass off the table', 'Ignoring the humans', 'Stretching, front half first', 'Stretching, back half', 'Sitting on the paperwork'];
/** 0..1. A new line now and then, so that the wait has something to read. */
const progress = (x: number): void => { document.getElementById('boot')?.style.setProperty('--x', x.toFixed(3)); say(`${NEWS[Math.min(NEWS.length - 1, Math.floor(x * NEWS.length))]}\u2026`); };

function works(): boolean { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } }

async function sound(): Promise<Sound> {
  if (q.has('mute')) return new Silence();
  const film = Number(q.get('film') ?? 0); // tools/film.mjs: so many seconds of sound, computed frame by frame together with the pictures
  try { const { AudioEngine } = await fetched(() => import('../audio/audio.ts')); return new AudioEngine(film ? { context: new OfflineAudioContext(2, film * 48000, 48000) } : {}); } catch (e) { console.warn('No sound:', e); return new Silence(); }
}

async function main(): Promise<void> {
  if (!works()) {
    const boot = document.getElementById('boot'); boot?.classList.add('stuck'); if (!naps()) { say('This browser cannot draw 3D pictures (WebGL 2). The cats suggest a newer one, or the switch for hardware acceleration in its settings.'); return; }
    // After a crash a browser keeps the page away from the card for up to two minutes, unless it is the person who loads it again.
    say('The graphics card is still lying down, and the cats are waiting for it. If nothing has happened after two minutes, close the whole browser and open it again.');
    while (!works()) await new Promise((r) => setTimeout(r, 2500)); boot?.classList.remove('stuck');
  }
  const shell = (window as unknown as { zoomies?: Shell }).zoomies ?? null, save = new SaveStore(), game = new Game(canvas, root, save, await sound(), shell);
  Object.assign(window, { __game: game }); game.applySettings(); if (q.has('quality')) game.gfx.setQuality(q.get('quality') as 'high');
  // Escape takes a page out of the whole screen without telling it: what the player wanted was the pause
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) game.pause(true); });
  const track = q.get('race');
  if (track) {
    if (q.has('auto')) game.robots = Number(q.get('auto')) || 0.9; if (q.has('seed')) game.seed = Number(q.get('seed'));
    await game.quickRace({ track, cc: Number(q.get('cc') ?? 150) as CC, laps: Number(q.get('laps') ?? 3), mode: (q.get('mode') ?? 'versus') as 'versus', cats: (q.get('cat') ?? 'biscuit').split(','), mirror: q.has('mirror'), quick: !q.has('fly') });
    if (q.has('t')) { game.session!.skip(Number(q.get('t')) + 3.8); if (q.has('step')) game.frame(1 / 60); /* what the canvas shows until then is the rehearsal */ }
  } else if (q.has('box')) { // the other reward, at once (unboxing.ts); ?box=4 for four players, on the devices they would have
    await game.ui.ready; game.ui.players = ['biscuit', 'domino', 'miso', 'void'].slice(0, Number(q.get('box')) || 1).map((cat, i) => ({ cat, device: i < 2 ? { kind: 'keyboard', layout: (i ? 1 : 0) as 0 | 1 } : { kind: 'gamepad', index: i - 2 } }));
    game.unbox(true); while (!game.crate?.live) await new Promise((r) => setTimeout(r, 20));
  } else { await game.boot(progress); if (naps()) game.ui.toast('Somebody sat on the graphics card. Everything you have won is still here.', 'alert'); }
  document.getElementById('boot')?.classList.add('gone'); setTimeout(() => document.getElementById('boot')?.remove(), 600);
  if (!q.has('step')) game.run(); // with ?step the test drives the frames itself
  (window as unknown as { __ready: boolean }).__ready = true; updates.alive();
}

main().catch((e: unknown) => { console.error(e); say('Something fell off a shelf while loading. Reloading usually helps.'); document.getElementById('boot')?.classList.add('stuck'); updates.failed(); });
