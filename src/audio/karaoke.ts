// What Catsune Myew sings in Homeroom Stretch, and when: for the big screen in the shopping street, a karaoke line, and the song itself, which
// takes its syllables from here so that the screen can never say anything else than she does.
//
// Time is counted in beats from the first bar of the loop, exactly like `music.beat` in audio.ts (the intro has negative beats). So it stays
// right on the last lap, when everything runs faster:
//     const now = singing();     // null while nobody sings, or when another song is on. The same as lineAt(audio.music.beat), for those without `audio`
//     if (now) draw(now.line.text, now.line.below, now.sung);
// `text` is what she sings, `below` what it means. On the Backside, Last Bell, she sings the evening song in English: the same functions answer, and
// its words are in karaoke-b.ts.
import { LOOP_BEATS as EVENING_BEATS, lyrics as evening } from './karaoke-b.ts';

export interface LyricLine {
  at: number; beats: number; // when the first syllable starts and how long until the last one ends, in beats
  japanese: string; romaji: string; english: string;
  text: string; below: string; // what she sings, as one writes it, and the same in the other language: Japanese and English in the morning, English and Japanese in the evening
  mouth: string; // one of a i u e o per note
  steps: Step[]; // the same notes with their times: in both languages she stretches some syllables to four times the length of others
}
/** One syllable: from when to when it is sung (beats from the start of its line), and from where to where it stands in `text` (0..1). */
export interface Step { at: number; end: number; from: number; to: number }
/**
 * One line in the score, from the first beat of bar `bar` of its section. `rhythm` says when she sings: one character per eighth, x a syllable, - it is held, . she is silent. It has to be
 * the rhythm of the notes in songs/homeroom.ts. `japanese` is what is written, and a digit after a sign (never shown) says how many of the syllables it is, where that is not
 * plain: 1 for a kana or a kanji, 0 for small kana, ー, ン and everything that is not a letter. A sign with 0 is painted together with the one before it.
 */
interface Phrase { bar: number; rhythm: string; words: string; japanese: string; romaji: string; english: string }

export const BPM = 174;
/** Sections in the order in which they are played, with their length in bars. I is the intro and comes only once. */
export const FORM: [string, number][] = [['V', 8], ['V2', 8], ['P', 8], ['C', 8], ['C2', 8], ['N', 4], ['D', 8], ['R', 4], ['F', 8], ['F2', 8], ['T', 4]];
const INTRO = 4;

const p = (bar: number, rhythm: string, words: string, japanese: string, romaji: string, english: string): Phrase => ({ bar, rhythm, words, japanese, romaji, english });
const RUN = p(1, 'x-x-x--- x-x-x---', 'ha shi re | ma ni ae', '走2れ！ 間に合え0！', 'Hashire! Maniae!', 'Run! Make it!'), RUN2 = p(3, 'x-x-x--- x-x---..', 'be ru ga | na ru', 'ベルが鳴る', 'Beru ga naru', 'The bell is ringing');
const LEAP = p(1, 'x-x-x--- x-x-x---', 'to n de | to do ke', '飛んで！ 届2け！', 'Tonde! Todoke!', 'Leap! And land it!'), LEAP2 = p(3, 'x-x-x--- xxx---..', 'sa ku ra | no so ra', '桜3の空2', 'Sakura no sora', 'A sky full of cherry blossoms');
const NYA = p(7, 'xxx-xxx- xxx-x-..', 'nya nya nya nya nya nya | nya nya nya nyan', 'にゃにゃにゃー にゃにゃにゃー にゃにゃにゃー にゃん0', 'Nya nya nyaa, nya nya nyaa, nya nya nyaa, nyan', 'Meow meow meow, meow meow meow, meow meow meow, meow');
const NYAA = p(7, 'xxx-xxx- xxx-x---', 'nya nya nya nya nya nya | nya nya nya nya', 'にゃにゃにゃー にゃにゃにゃー にゃにゃにゃー にゃー！', 'Nya nya nyaa, nya nya nyaa, nya nya nyaa, nyaa!', 'Meow meow meow, meow meow meow, meow meow meow, meow!');

export const PHRASES: Record<string, Phrase[]> = {
  I: [
    p(1, 'xxx-xxx- xxx-x---', 'nya nya nya nya nya nya | nya nya nya nya', 'にゃにゃにゃー にゃにゃにゃー にゃにゃにゃー にゃー', 'Nya nya nyaa, nya nya nyaa, nya nya nyaa, nyaa', 'Meow meow meow, meow meow meow, meow meow meow, meow'),
    p(3, 'xxx.xxx. x-x---..', 'chi ko ku chi ko ku | da nya', '遅刻2、遅刻2だにゃー！', 'Chikoku, chikoku da nyaa!', 'I’m late, I’m late, meow!'),
  ],
  V: [
    p(1, 'xxx-xxx- xx-x-xx.', 'o ha yo ha chi ji | ni ju kyu fu n', 'おはよう0 八2時二十九分2', 'Ohayō! Hachi-ji nijūkyū-fun', 'Good morning! It’s 8:29'),
    p(3, '.xxxxx-. x-xx--..', 'ma ta chi ko ku | do shi yo', 'また遅刻2 どう0しよう0', 'Mata chikoku, dō shiyō', 'Late again, what do I do?'),
    p(5, 'xxxx-xx- .xxx-x-.', 'ku chi ni to su to | ku wa e te', '口2にトースト くわえて', 'Kuchi ni tōsuto kuwaete', 'With toast in my mouth'),
    p(7, 'x-xxxxx- xxxx-x-.', 'shi ppo ga fu ta tsu | ka ze ni na ru', 'しっぽがふたつ 風2になる', 'Shippo ga futatsu, kaze ni naru', 'Two tails turn into wind'),
  ],
  V2: [
    p(1, 'xxx-xxxx xxx-x-x.', 'ka do de bu tsu ka ru | so re wa ko i', '角2でぶつかる それは恋2？', 'Kado de butsukaru, sore wa koi?', 'We bump at the corner. Is it love?'),
    p(3, 'x-x-xxx- xxxx-x..', 'i e ta da no | a sa go ha n', 'いえ、ただの朝2ごはん', 'Ie, tada no asagohan', 'No, just breakfast'),
    p(5, 'xxxxxx-. .xxx--.. .xxx-x-.', 'shu ku da i wa ne | i nu ga | ta be cha tta', '宿2題2はね 犬2が食べちゃった', 'Shukudai wa ne, inu ga tabechatta', 'About my homework: the dog ate it'),
    p(8, 'xxxx-x-.', 'ho n to da yo', 'ほんとだよ', 'Honto da yo', 'It’s true!'),
  ],
  P: [
    p(1, 'x-xx-xx- x-xx--..', 'fu mi ki ri no | o to ga', '踏2切2の音2が', 'Fumikiri no oto ga', 'The level crossing goes'),
    p(3, 'x-x-x-x- ........', 'kan kan kan kan | .', 'カンカンカンカン', 'Kan kan kan kan', 'Ding ding ding ding'),
    p(5, 'xxx-xx-. xxx-xx-.', 'a to su ko shi | a to su ko shi', 'あと少2し あと少2し', 'Ato sukoshi, ato sukoshi', 'A little more, a little more'),
    p(7, 'xxxx-xx- x-x-x---', 'mo n ga shi ma ru | ma e ni', '門2が閉まる前2に', 'Mon ga shimaru mae ni', 'Before the gate closes'),
  ],
  C: [RUN, RUN2, p(5, '.xxx-xx. .xxx-xx-', 'a to i ppu n | ma da i ke ru', 'あと一分2 まだいける', 'Ato ippun, mada ikeru', 'One minute left, I can make it'), NYA],
  C2: [LEAP, LEAP2, p(5, 'xxx-xxx- .xxx-xx-', 'ma da ma ni a u | ma ni a u nya', 'まだ間に合う 間に合うにゃ', 'Mada maniau, maniau nya', 'Still in time, still in time, meow'), NYAA],
  N: [
    p(1, '....xxx- x-----..', 'go go go | mew', 'ゴーゴーゴー！ ミュー！', 'Go, go, go! Mew!', 'Go, go, go! Mew!'),
    p(3, '....xxx- x--x--..', 'go go go | mew mew', 'ゴーゴーゴー！ ミュー、ミュー！', 'Go, go, go! Mew, mew!', 'Go, go, go! Mew, mew!'),
  ],
  D: [
    p(1, '..x--x.. ..xxx-x-', 'ne e | ki ko e ru', 'ねえ、聞こえる？', 'Nee, kikoeru?', 'Hey, can you hear it?'),
    p(3, 'x-x-x-x- ........', 'kin kon kan kon | .', 'キンコンカンコン', 'Kin kon kan kon', 'Ding dong, ding dong'),
    p(5, 'xxxxxxx- x-xxx--.', 'i so ga na ku te mo | i no ni ne', '急2がなくても いい0のにね', 'Isoganakute mo ii no ni ne', 'We wouldn’t have to hurry, you know'),
    p(7, 'xxx-.xxx xxxxxx--', 'de mo ne ha shi ru | no ga da i su ki', 'でもね、走2るのが大2好き', 'Demo ne, hashiru no ga daisuki', 'But you see, I love to run'),
  ],
  R: [
    p(1, 'xx--.... x--..... x--.....', 'su ri | tsu | wan', 'スリー！ ツー！ ワン！', 'Three! Two! One!', 'Three! Two! One!'),
    p(4, 'xxxxxxx-', 'nya nya nya nya nya nya nya', 'にゃにゃにゃにゃにゃにゃにゃー！', 'Nya nya nya nya nya nya nyaa!', 'Meow meow meow meow meow meow meow!'),
  ],
  F: [RUN, RUN2, p(5, '.xxx-x-. .xxx-xx-', 'a to ju byo - | ma da i ke ru', 'あと十秒 まだいける', 'Ato jūbyō, mada ikeru', 'Ten seconds left, I can make it'), NYA],
  F2: [LEAP, LEAP2, p(5, 'xxx-xxx- .xxx-xx-', 'o ha yo mi n na | ma ni a tta nya', 'おはよう0みんな 間に合ったにゃ', 'Ohayō minna! Maniatta nya!', 'Good morning, everyone! I made it, meow!'), NYAA],
  T: [
    p(1, 'x--x.... ........', 'se fu | .', 'セーフ！', 'Sēfu!', 'Safe!'),
    p(3, 'x-..x-x- xxx-x--.', 'e kyo wa | ni chi yo bi', 'え？ 今日0は日2曜日？', 'E? Kyō wa nichiyōbi?', 'Huh? Today is Sunday?'),
  ],
};

const syllables = (x: Phrase): string[] => x.words.match(/[a-z]+/g)!;
/** Signs that are no syllable of their own. */
const SILENT = /[^\u3041-\u30ff\u4e00-\u9fff]|[ゃゅょっャュョッー・ン]/;
/** When each syllable starts and stops, in beats from the first bar of the phrase, and which part of the written line it is. */
function steps(x: Phrase): Step[] {
  const row = x.rhythm.replaceAll(' ', ''), signs = x.japanese.match(/\D\d?/g)!, out: Step[] = [];
  signs.forEach((s, i) => {
    const n = s[1] ? Number(s[1]) : SILENT.test(s) ? 0 : 1;
    for (let k = 0; k < n; k++) out.push({ at: 0, end: 0, from: (i + k / n) / signs.length, to: (i + (k + 1) / n) / signs.length });
    if (!n) out[out.length - 1].to = (i + 1) / signs.length;
  });
  let sung = 0; for (let i = 0; i < row.length; i++) if (row[i] === 'x') { let e = i + 1; while (row[e] === '-') e++; const s = out[sung++]; if (s) { s.at = i / 2; s.end = e / 2; } }
  if (out.length !== sung || syllables(x).length !== sung) throw new Error(`karaoke: "${x.japanese}" has ${out.length} written, ${syllables(x).length} sung syllables and a rhythm for ${sung}`);
  return out;
}

/** The syllables of a section, bar by bar, for the `words` of the singer's track. */
export const wordsOf = (section: string): string => PHRASES[section].map((x) => x.words).join(' | ');

export const lyrics: LyricLine[] = [];
{
  let bar = -INTRO;
  for (const [name, bars] of [['I', INTRO] as [string, number], ...FORM]) {
    for (const x of PHRASES[name]) {
      const list = steps(x), start = list[0].at, text = x.japanese.replace(/\d/g, '');
      lyrics.push({
        at: (bar + x.bar - 1) * 4 + start, beats: list[list.length - 1].end - start, japanese: text, romaji: x.romaji, english: x.english, text, below: x.english,
        mouth: syllables(x).map((s) => /[aiueo]/.exec(s)?.[0] ?? 'u').join(''), // a lone n is sung with the lips nearly closed
        steps: list.map((s) => ({ ...s, at: s.at - start, end: s.end - start })),
      });
    }
    bar += bars;
  }
}
/** Length of the loop in beats: 4 times its bars. */
export const LOOP_BEATS = FORM.reduce((sum, [, bars]) => sum + bars * 4, 0);

/** Which syllable of a line it is, some beats after the line began: the last one that has started. */
const stepAt = (steps: Step[], x: number): Step => { let i = 0; while (i + 1 < steps.length && x >= steps[i + 1].at) i++; return steps[i]; };
/** How much of the written line has been sung, 0..1. */
function progress(line: LyricLine, beat: number): number {
  const x = beat - line.at, s = stepAt(line.steps, x); return s.from + (s.to - s.from) * Math.min(1, Math.max(0, (x - s.at) / (s.end - s.at)));
}

/**
 * The line that is sung at a moment of the song's clock (`audio.music.beat`), or null between the lines. `song`: 'homeroom' or 'homeroom-b'. `sung` 0..1 is how far she has come,
 * `next` is the line after this one. `early`: show a line that many beats before it starts, as a karaoke machine does.
 */
export function lineAt(beat: number | null, early = 0, song = 'homeroom'): { line: LyricLine; sung: number; next: LyricLine } | null {
  if (beat === null) return null;
  const [list, loop] = song === 'homeroom-b' ? [evening, EVENING_BEATS] : [lyrics, LOOP_BEATS];
  for (let i = list.length - 1; i >= 0; i--) {
    const line = list[i];
    if (beat < line.at - early) continue;
    if (beat > line.at + line.beats) break;
    return { line, sung: progress(line, beat), next: list[i + 1] ?? list.find((x) => x.at >= 0)! };
  }
  // just before the loop starts over, its first line is already due
  const first = list.find((x) => x.at >= 0)!;
  return early > 0 && beat > loop + first.at - early ? { line: first, sung: 0, next: list[list.indexOf(first) + 1] } : null;
}

/** The clock of the stage: audio.ts puts the hands on it. Without sound (tests, simulations) it stands still. */
export const stage: { beat: () => number | null; /** Which of her songs it is. */ song: () => string; /** The same for whatever song is on, for those who only want to dance. */ pulse: () => number | null } = { beat: () => null, song: () => 'homeroom', pulse: () => null };
/** What Catsune Myew sings right now, for anybody who wants to write it on something. */
export const singing = (early = 0): ReturnType<typeof lineAt> => lineAt(stage.beat(), early, stage.song());

/** How far each vowel opens a mouth, and how much it draws it out to the sides. */
const MOUTH: Record<string, [number, number]> = { a: [1, 0.5], i: [0.38, 1], u: [0.30, 0], e: [0.62, 0.8], o: [0.74, 0.1] };
/** What the singer's mouth does at this moment, for whoever moves her lips: 0..1 open and wide. False = nobody sings. */
export function lips(out: { open: number; wide: number }): boolean {
  const beat = stage.beat(); out.open = out.wide = 0; if (beat === null) return false;
  const list = stage.song() === 'homeroom-b' ? evening : lyrics; let line: LyricLine | null = null; for (let i = list.length - 1; i >= 0; i--) if (beat >= list[i].at) { if (beat <= list[i].at + list[i].beats) line = list[i]; break; } if (!line) return false;
  const step = stepAt(line.steps, beat - line.at); if (beat - line.at > step.end) return false; // a rest inside the line
  const k = (beat - line.at - step.at) / (step.end - step.at), shape = MOUTH[line.mouth[line.steps.indexOf(step)]]; if (!shape) return false;
  out.open = shape[0] * Math.min(1, 6 * k, 2.6 * (1 - k) + 0.25); out.wide = shape[1]; return true; // each syllable opens quickly and closes on the consonant of the next
}
