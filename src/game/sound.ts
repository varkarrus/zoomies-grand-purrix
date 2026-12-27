// What the game expects from the audio engine, and a mute stand-in for browsers without Web Audio and for automated runs.
import type { SfxName } from '../audio/sfx.ts';
import type { CatVoice, FootSound, TrackInfo } from '../core/types.ts';

interface Point { x: number; y: number; z: number }
export type Mood = 'meow' | 'chirp' | 'trill' | 'hiss' | 'yowl' | 'angry' | 'happy' | 'sad' | 'purr' | 'mrrp';
export interface CatNoise { pos: Point; speed01: number; drift: number; tier: number; wall: number; glide: number; boost: number; local: boolean; voice: CatVoice }

export interface Sound {
  unlock(): Promise<void>;
  setVolumes(v: { master: number; music: number; sfx: number }): void;
  setSpace(ambience: TrackInfo['ambience'] | 'menu' | 'dawn'): void;
  setListeners(l: { pos: Point; right: Point }[]): void;
  sfx(name: SfxName, o?: { pos?: Point; vol?: number; rate?: number }): void;
  voice(cat: CatVoice, mood: Mood, o?: { pos?: Point; vol?: number }): void;
  /** Renders the voices of these cats ahead of time. */
  prepareVoices(cats: CatVoice[]): void;
  footstep(foot: FootSound, o: { pos: Point; vol: number; rate: number }): void;
  cat(i: number): { set(o: CatNoise): void; stop(): void };
  music: {
    prepare(id: string): Promise<void>;
    play(id: string, o?: { fade?: number }): void;
    finalLap(): void;
    intensity(x: number): void;
    muffle(x: number): void;
    duck(to: number, seconds: number): void;
    /** What a trigger zone called 'music:...' or 'fader:...' wants from the band (docs/TRACK_GUIDE.md). */
    cue(name: string, x?: number): void;
    stop(fade?: number): void;
    /** Beats since the first bar of the loop; null when nothing is playing. */
    readonly beat?: number | null;
  };
}

const quiet = { set: () => undefined, stop: () => undefined };
export class Silence implements Sound {
  music = { prepare: async () => undefined, play: () => undefined, finalLap: () => undefined, intensity: () => undefined, muffle: () => undefined, duck: () => undefined, cue: () => undefined, stop: () => undefined };
  async unlock(): Promise<void> {}
  setVolumes(): void {}
  setSpace(): void {}
  setListeners(): void {}
  sfx(): void {}
  voice(): void {}
  prepareVoices(): void {}
  footstep(): void {}
  cat(): typeof quiet { return quiet; }
}
