// The other half of karaoke.ts: what Catsune Myew sings in Last Bell, the Backside of Homeroom Stretch, and when. Ask karaoke.ts, not this file:
// singing() knows which of the two songs is on. A lyric of its own, not a translation. In the morning she runs to school so as not to be late; in the
// evening nobody is late any more and she runs all the same, because at home there is one warm patch of sun on the floor, and it is getting smaller.
//
// `words` are syllables as english.ts has learned them, one per note (its list SAYS says how each of them sounds). `rhythm` says when: one row per bar
// and one character per eighth, x a syllable, - it is held, . she is silent. It has to be the rhythm of the notes in songs/homeroom-b.ts, because the
// screen and her lips follow it: English syllables are so uneven that a line painted at an even pace was up to a second away from her. `english` is what
// goes on the screen, a dot inside a word where the next syllable begins (the dots are not shown); `japanese` goes in small letters below it. The form is
// that of the morning song, bar for bar, so all her stages work for both.
import { english, shapes } from './english.ts';
import type { LyricLine, Step } from './karaoke.ts';

/** One line in the score, from the first beat of bar `bar` of its section. */
interface Phrase { bar: number; rhythm: string; words: string; english: string; japanese: string }

/** Slower than the morning (174): everybody runs, but nobody has to. */
export const BPM = 156;
export const FORM: [string, number][] = [['V', 8], ['V2', 8], ['P', 8], ['C', 8], ['C2', 8], ['N', 4], ['D', 8], ['R', 4], ['F', 8], ['F2', 8], ['T', 4]];
const INTRO = 4;

const p = (bar: number, rhythm: string, words: string, english: string, japanese: string): Phrase => ({ bar, rhythm, words, english, japanese });
const RACE = p(1, 'x-x-x--- x-x-x---', 'race you home | race you home', 'Race you home! Race you home!', '家まで競走！ 家まで競走！');
const NYA = p(7, 'xxx-xxx- xxx-x-..', 'nya nya nya nya nya nya | nya nya nya nya', 'Nya nya nyaa! Nya nya nyaa! Nya nya nyaa, nya!', 'にゃにゃにゃー！ にゃにゃにゃー！ にゃにゃにゃー、にゃ！');
const NYAA = p(7, 'xxx-xxx- xxx-x---', 'nya nya nya nya nya nya | nya nya nya nya', 'Nya nya nyaa! Nya nya nyaa! Nya nya nyaa, nyaa!', 'にゃにゃにゃー！ にゃにゃにゃー！ にゃにゃにゃー、にゃー！');

export const PHRASES: Record<string, Phrase[]> = {
  I: [
    p(1, 'xxx-xxx- xxx-x---', 'nya nya nya nya nya nya | nya nya nya nya', 'Nya nya nyaa, nya nya nyaa, nya nya nyaa, nyaa!', 'にゃにゃにゃー、にゃにゃにゃー、にゃにゃにゃー、にゃー！'),
    p(3, 'xxx.xxx. x-x---..', 'last bell rings last bell rings | lets go', 'Last bell rings! Last bell rings! Let’s go!', '最後のチャイム！ 行くにゃ！'),
  ],
  V: [
    p(1, 'xxx-xxx- .xx-xxx-', 'clock says one min ute more | it said that be fore', 'Clock says one min·ute more. It said that be·fore.', '時計は「あと一分」 さっきもそう言ってた'),
    p(3, 'x-xxxxx. x-xxx--.', 'bell and the first one out | teach er of course', 'Bell! And the first one out? Teach·er, of course.', 'チャイム！ 一番に飛び出したのは？ もちろん先生'),
    p(5, 'xxx-xxx- .xxx-xx.', 'two tails up down the hill | in my slip pers still', 'Two tails up, down the hill, in my slip·pers still.', 'しっぽを二本立てて坂道を 上ばきのまま'),
    p(7, 'xxx-xxx- .xxx-xx.', 'eve ry house smells of fish | so i made a wish', 'Ev·ery house smells of fish, so I made a wish.', 'どの家も魚のにおい だから願いごとをした'),
  ],
  V2: [
    p(1, 'xxx-xxx- .xxx-xx-', 'home work six pa ges long | but i know a dog', 'Home·work: six pa·ges long, but I know a dog.', '宿題は六ページ でも犬の知り合いがいる'),
    p(3, 'xxx-xxx- .xxx-xx.', 'spell ing first sums for tea | he is good to me', 'Spell·ing first, sums for tea: he is good to me.', '前菜はつづり メインは計算 いいやつだ'),
    p(5, 'xxx-xxx- .xxx-xx.', 'sun gets low shad ows grow | mine is ten feet tall', 'Sun gets low, shad·ows grow, mine is ten feet tall.', '日が傾いて影がのびる わたしのは三メートル'),
    p(7, 'xxx-xxx- .xxx-xx.', 'all that cat head to tail | and no lunch at all', 'All that cat, head to tail, and no lunch at all!', '頭からしっぽまでこんなに猫 なのにお昼はなし'),
  ],
  P: [
    p(1, 'xxx-xxx- x-x-x--.', 'red lights on gate comes down | here we stand', 'Red lights on, gate comes down, here we stand:', '赤いランプ 遮断機が下りて みんな足止め'),
    p(3, 'x-x-x-x- ........', 'ding dong ding dong | .', 'Ding, dong, ding, dong.', 'カン、カン、カン、カン'),
    p(5, 'x-xxx--. x-xxx--.', 'no bo dy move | no bo dy breathe', 'No·bo·dy move. No·bo·dy breathe.', '動かないで 息もしないで'),
    p(7, 'xxx-xxx- x-x-x---', 'nose by nose in a row | read y go', 'Nose by nose, in a row, read·y? Go!', '鼻をそろえて一列に よーい、ドン！'),
  ],
  C: [
    RACE, p(3, 'x-x-x--x x-----..', 'last one ins a | dog', 'Last one in’s a dog!', 'ビリは犬！'),
    p(5, '.xxx-xx. .xxx-xx-', 'theres a patch of sun | saved for num ber one', 'There’s a patch of sun saved for num·ber one.', 'ひだまりがひとつ 一番の子の予約席'), NYA,
  ],
  C2: [
    RACE, p(3, 'x-x-x--- xxx----.', 'first one in | gets the box', 'First one in gets the box!', '一番の子は箱がもらえる！'),
    p(5, 'xxx-xxx- .xxx-xx-', 'keep the cup keep the crown | let a cat lie down', 'Keep the cup, keep the crown, let a cat lie down.', 'カップも王冠もいらない 猫は寝かせておいて'), NYAA,
  ],
  N: [
    p(1, '....xxx- x-----..', 'cant catch me | mew', 'Can’t catch me! Mew!', 'つかまらないよ！ ミュー！'),
    p(3, '....xxx- x--x--..', 'cant catch me | mew mew', 'Can’t catch me! Mew, mew!', 'つかまらないよ！ ミュー、ミュー！'),
  ],
  D: [
    p(1, '..x--x.. ..xxx-x-', 'lis en | can you hear it', 'Lis·ten... can you hear it?', 'ねえ、聞こえる？'),
    p(3, 'x-x-x-x- ........', 'ding dong ding dong | .', 'Ding, dong, ding, dong.', 'キンコンカンコン'),
    p(5, 'xxxxxxx- x-xxx--.', 'we could walk the sky is gold | home works on hold', 'We could walk. The sky is gold. Home·work’s on hold.', '歩いて帰ろうか 空は金色 宿題はあとまわし'),
    p(7, 'xxx-xxx- x--xx---', 'side by side long way round | or you know', 'Side by side, long way round... or, you know...', '並んで、遠まわりして… それとも、ほら…'),
  ],
  R: [
    p(1, 'x--..... x--..... x--.....', 'three | two | one', 'Three! Two! One!', 'スリー！ ツー！ ワン！'),
    p(4, 'xxxxxxx-', 'eve ry bo dy eve ry one', 'Ev·ery·bo·dy, ev·ery·one!', 'みんな、みんなで！'),
  ],
  F: [
    RACE, p(3, 'x-x-x--x x-----..', 'last one ins a | dog', 'Last one in’s a dog!', 'ビリは犬！'),
    p(5, '.xxx-xx. .xxx-xx-', 'theres an inch of sun | room for own ly one', 'There’s an inch of sun, room for on·ly one.', 'ひだまりはあとちょっと すわれるのはひとりだけ'), NYA,
  ],
  F2: [
    RACE, p(3, 'x-x-x--- xxx----.', 'last one in | shuts the door', 'Last one in shuts the door!', 'ビリの子はドアを閉めてね！'),
    p(5, 'xxx-xxx- .xxx-xx-', 'tuck your tail come here you | there is room for two', 'Tuck your tail, come here, you, there is room for two.', 'しっぽをたたんで、ほら、おいで ふたり分あるから'), NYAA,
  ],
  T: [
    p(1, 'x-xx--.. ........', 'num ber one | .', 'Num·ber one!', 'いっちばーん！'),
    p(3, 'x-..x--x x-xxx--.', 'wait whys the | dog in my spot', 'Wait. Why’s the dog in my spot?', '待って。なんで犬がわたしの場所に？'),
  ],
};

/** When each syllable starts and stops, in beats from the first bar of the phrase, and which part of the written line it is. */
function steps(x: Phrase): Step[] {
  const row = x.rhythm.replaceAll(' ', ''), parts = x.english.split(/(?<= )|·/), all = parts.join('').length, out: Step[] = [];
  for (let i = 0; i < row.length; i++) if (row[i] === 'x') { let e = i + 1; while (row[e] === '-') e++; out.push({ at: i / 2, end: e / 2, from: 0, to: 0 }); }
  if (out.length !== parts.length || out.length !== shapes(x.words).length) throw new Error(`karaoke-b: "${x.english}" has ${parts.length} written, ${shapes(x.words).length} sung syllables and a rhythm for ${out.length}`);
  let done = 0; out.forEach((s, i) => { s.from = done / all; done += parts[i].length; s.to = done / all; });
  return out;
}

/** The syllables of a section, bar by bar, for the `words` of the singer's track. */
export const wordsOf = (section: string): string => english(PHRASES[section].map((x) => x.words).join(' | '));

export const lyrics: LyricLine[] = [];
{
  let bar = -INTRO;
  for (const [name, bars] of [['I', INTRO] as [string, number], ...FORM]) {
    for (const x of PHRASES[name]) {
      const list = steps(x), start = list[0].at, text = x.english.replaceAll('·', '');
      lyrics.push({ at: (bar + x.bar - 1) * 4 + start, beats: list[list.length - 1].end - start, japanese: x.japanese, romaji: '', english: text, text, below: x.japanese, mouth: shapes(x.words), steps: list.map((s) => ({ ...s, at: s.at - start, end: s.end - start })) });
    }
    bar += bars;
  }
}
/** Length of the loop in beats: 4 times its bars. */
export const LOOP_BEATS = FORM.reduce((sum, [, bars]) => sum + bars * 4, 0);
