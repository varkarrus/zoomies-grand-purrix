// Catlantis Rising: the beach band after dark, slower and lower (sequencer.ts, afterDark). The monkey in the drum has gone to bed.
// On the last lap a whole city comes up out of the sea, and nobody sleeps through that.
import { afterDark, type SongDef } from '../sequencer.ts';
import day from './catlantis.ts';

const late = afterDark(day, 'catlantis-b', { title: 'Do Not Wake the Monkey' }), MONKEY = new Set(['cuica', 'monkey']);
export default {
  ...late,
  build: () => { const s = late.build(); return { ...s, tracks: s.tracks.map((t) => (MONKEY.has(t.name) ? { ...t, stem: 'final' as const, spec: { ...t.spec, stem: 'final' as const } } : t)) }; },
} satisfies SongDef;
