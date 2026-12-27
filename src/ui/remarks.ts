// What is printed on the adoption papers, and what the narrator has to say about everything one can do to a cat. The remarks
// share the footer with the buttons, so none of them is longer than a breath (46 characters or so).
import { fair, spent, TALENT, TALENTS, type CoatId, type Dial, type MARKS, type Talent } from '../cats/adopted.ts';
import type { CatDef, CatStats } from '../core/types.ts';
import type { Feel } from './ui.ts';

/** Title, the small print below it, what the narrator says when the page is opened. */
export const PAGES = [
  ['Name', 'The cat will not answer to it. We need one anyway.', 'Type one, or let us think of one.'],
  ['Coat', 'One size. Cannot be returned. Comes off on the furniture.', 'Pick a coat, then paint it.'],
  ['Face', 'For identification, and for looking at.', 'Look it in the eyes. Then choose them.'],
  ['Body', 'Please measure the cat. Please do not tell it the result.', 'Five steps each. The cat has views on them.'],
  ['Marks', 'Tick all that apply. The cat will deny everything.', 'This is how you tell it from the others.'],
  ['Wearing', 'Found with the following item. It was not the cat\u2019s idea.', 'It will get used to it. It will not.'],
  ['Voice', 'Recorded on the spot. The neighbours have confirmed it.', 'Press the buttons. Go on.'],
  ['Talents', 'Fifteen paw prints, as for every other cat. Spend them wisely.', 'Nobody is better than anybody here.'],
  ['Sign', 'Please read all of it carefully. The cat has not.', 'One paw, on the dotted line.'],
] as const;

export const ON_DIAL: Record<Dial, readonly [string, Feel | null][]> = {
  size: [['Fits in a shoe. Has tried.', 'offended'], ['Fits in most boxes.', 'bored'], ['One cat, as ordered.', 'pleased'], ['Fits in no box. Sits in it anyway.', 'pleased'], ['Needs two chairs and a postcode.', 'smug']],
  chonk: [['Passes under doors.', 'smug'], ['Has a waist. Would like it noticed.', 'pleased'], ['As issued.', 'bored'], ['It is mostly fur. It is not mostly fur.', 'offended'], ['The stairs know first.', 'smug']],
  legs: [['Nobody has ever seen them bend.', 'offended'], ['Low to the ground. High in spirit.', 'offended'], ['They reach the floor. That is all we ask.', 'bored'], ['Can see into the sink.', 'pleased'], ['Arrives in instalments.', 'startled']],
  head: [['Fits through railings. Will prove it.', 'bored'], ['Small head. Large opinions.', 'offended'], ['Round, as heads should be.', 'pleased'], ['Room in there for a second thought.', 'pleased'], ['The rest of the cat is a stand.', 'startled']],
  ears: [['Hears what it wants to.', 'offended'], ['Compact. Still heard the fridge.', 'bored'], ['Two. We counted.', 'bored'], ['Heard you think about tuna.', 'pleased'], ['Receives three radio stations.', 'startled']],
  earFold: [['At attention.', 'pleased'], ['At ease.', 'bored'], ['Listening to about half of this.', 'bored'], ['Folded, for storage.', 'bored'], ['Closed for the day.', 'offended']],
  snout: [['There was a glass door.', 'offended'], ['Snores. You will get used to it.', 'bored'], ['A classic. Damp at the front.', 'bored'], ['Always first at the bowl.', 'pleased'], ['Looks down it at everybody.', 'smug']],
  tail: [['Somebody started one and stopped.', 'sad'], ['Short. Do not mention it.', 'offended'], ['One tail, one end.', 'bored'], ['Long enough to reach the butter.', 'pleased'], ['Comes round the corner a little later.', 'startled']],
  tailFluff: [['Mostly for pointing.', 'offended'], ['Neat.', 'bored'], ['A perfectly good tail.', 'bored'], ['Dusts the shelves. Also empties them.', 'pleased'], ['Has its own opinions.', 'startled']],
  fluff: [['Soft as a peach. Cold as one, too.', 'startled'], ['Comes off on black clothes only.', 'bored'], ['Comes off on clothes.', 'bored'], ['Comes off on the neighbours.', 'pleased'], ['There is a cat in there somewhere.', 'smug']],
  temper: [['Do not wake it for this.', null], ['It has been a long nap.', null], ['Awake. Nobody is pleased about it.', null], ['You did something. Think.', null], ['It is not angry. This is the face.', null]],
  pitch: [['More felt than heard.', 'says'], ['Could read the news.', 'says'], ['A sensible meow.', 'says'], ['Carries through two walls.', 'says'], ['Dogs have asked it to stop.', 'says']],
  formant: [['There is a much larger cat in there.', 'says'], ['Speaks from the chest.', 'says'], ['Sounds the way it looks.', 'says'], ['Speaks from the whiskers.', 'says'], ['A very small cat in a very small tin.', 'says']],
  rasp: [['Clear as a bell.', 'says'], ['Slightly hoarse. It was a long night.', 'says'], ['Has seen things.', 'says'], ['Has shouted at most of them.', 'says'], ['Gargles gravel. On purpose.', 'says']],
};

export const ON_COAT: Record<CoatId, [string, Feel | null]> = {
  solid: ['One colour. No further questions.', 'pleased'], tabby: ['The original pattern. Still undefeated.', 'pleased'], tuxedo: ['Overdressed for everything, always.', 'smug'], bicolor: ['Was dipped. Did not enjoy it.', 'offended'],
  calico: ['Three colours. One of them is in charge.', 'smug'], tortie: ['Somebody shook the box.', 'bored'], points: ['Toasted at the edges.', 'pleased'], spotted: ['Every spot has been counted. By the cat.', 'pleased'],
  rosettes: ['Wild. Indoors, mostly.', 'smug'], hairless: ['Warm. Suede. Slightly offended.', 'offended'], chimera: ['Could not decide. Did not have to.', 'startled'], cosmic: ['The shelter has some questions.', 'startled'],
  gold: ['Please do not bite it to check.', 'smug'], cardboard: ['Keep away from rain.', 'startled'],
};

export const ON_MARK: Record<(typeof MARKS)[number][0], [string, Feel | null]> = {
  tornear: ['You should see the other hedge.', 'smug'], scar: ['A different story every time.', 'smug'], lashes: ['Flutters them at the fridge.', 'pleased'], liner: ['Born like this. Obviously.', 'smug'], smile: ['Knows something. Will not say.', 'pleased'],
  sock: ['Stepped in the milk once. Kept it.', 'smug'], locket: ['Comes with its own napkin.', 'pleased'], tip: ['Dipped. Into what, nobody asked.', 'pleased'],
  cowlick: ['Licked flat every day. Never works.', 'bored'], lynx: ['For better reception.', 'pleased'], kink: ['A door was involved.', 'offended'], biped: ['Has thumbs. Nobody has said anything.', 'smug'], googly: ['We are so sorry.', 'startled'],
};
export const OFF_MARK = 'Gone. We will not speak of it.';
/** The arrow keys have moved on and nobody had pressed OK. */
export const TRIED = 'It was only trying that on.';

export const ON_CLOTHES: Record<string, [string, Feel | null]> = {
  none: ['Nothing. Dignified.', 'pleased'], bandana: ['Ready for a very small robbery.', 'smug'], bowtie: ['There is no occasion. That is fine.', 'smug'], bell: ['The birds say thank you.', 'offended'], scarf: ['Knitted by somebody who loves it.', 'pleased'],
  sweater: ['It has forgotten how to walk.', 'offended'], pearls: ['Was told that they are real.', 'smug'], moon: ['Only answers at night now.', 'bored'], goggles: ['Against wind, and crumbs.', 'pleased'], headband: ['Takes this extremely seriously.', 'smug'],
  propeller: ['It does not help. Do not tell the cat.', 'startled'], monocle: ['Reads the small print. Then bites it.', 'smug'], eyepatch: ['It still has both. Do not ask.', 'smug'], luckybib: ['Luck, or soup.', 'bored'], toast: ['Buttered side unknown.', 'offended'],
  tape: ['Handle with care.', 'offended'], ring: ['Has its own gravity now.', 'startled'],
};

/** What is written on the little label that came with it: condition, owner. */
export const LABEL: Record<string, readonly [string, string]> = {
  none: ['as found', 'nobody. It was made clear'], bandana: ['slightly dusty', 'a smaller cowboy'], bowtie: ['pressed', 'a waiter. He is still looking'], bell: ['works. Regrettably', 'the birds. They chipped in'], scarf: ['chewed at one end', 'somebody\'s aunt'],
  sweater: ['one sleeve too many', 'the same aunt'], pearls: ['one is missing', 'the cat knows where it is'], moon: ['waxing', 'the night. On loan'], goggles: ['a fly on the left glass', 'a pilot, formerly'], headband: ['damp', 'a gym. Nobody was seen in it'],
  propeller: ['spins', 'a child, who understood'], monocle: ['half a pair of glasses', 'an uncle'], eyepatch: ['fits either eye', 'the sea'], luckybib: ['soup, three kinds', 'a restaurant'], toast: ['medium brown', 'breakfast'],
  tape: ['still sticky', 'the post office'], ring: ['in orbit', 'Saturn. Please return'],
};

export const ON_TALENT: Record<Talent, [label: string, color: string, more: string, less: string]> = {
  speed: ['Speed', '#ff4565', 'Faster. Direction not included.', 'It was in no hurry anyway.'], accel: ['Zip', '#ff9a2b', 'From asleep to gone in one second.', 'It will leave when it leaves.'],
  handling: ['Corners', '#38b6ff', 'Turns on a saucer.', 'Goes where the floor goes.'], leap: ['Leap', '#41cf69', 'The top shelf is no longer safe.', 'Takes the stairs, like everybody.'], weight: ['Chonk', '#b07cff', 'Harder to move. Harder to lift.', 'Mind the draught.'],
};
export const NONE_LEFT = 'None left. Take one back somewhere first.', TOO_LITTLE = 'It needs at least one. It has its pride.', TOO_MUCH = 'That is as good as cats get.';
/** Paw prints that nobody has spent go where there are fewest. Better said before the signature than after it. */
export function leftOver(s: CatStats): string {
  const n = TALENT - spent(s), got = fair(s), to = TALENTS.filter((k) => got[k] > s[k]).map((k) => ON_TALENT[k][0]); if (n <= 0) return '';
  return `${n === 0.5 ? 'Half a paw print' : n === 1 ? 'One paw print' : `${Math.floor(n)}${n % 1 ? '\u00bd' : ''} paw prints`} left. ${to.length < 3 ? `We will put ${n > 1 ? 'them' : 'it'} in ${to.join(' and ')}.` : 'The cat will spend them.'}`;
}
/** The shelter's verdict on a set of talents. */
export function verdict(s: CatStats): string {
  const best = Math.max(s.speed, s.accel, s.handling, s.leap, s.weight), worst = Math.min(s.speed, s.accel, s.handling, s.leap, s.weight);
  if (best - worst <= 0.5) return 'Good at everything. Interested in nothing.';
  return best === s.speed ? 'Fast in a straight line. Straight lines are rare.' : best === s.handling ? 'Corners well. Answers back while doing so.' : best === s.leap ? 'Can reach the top shelf. Has.' : best === s.accel ? 'Quick off the mark, and off the table.' : 'Cannot be moved. Others can.';
}

const NATURAL = ['Suits it.', 'It was this colour all along.', 'Matches the sofa. For now.', 'Very sensible.', 'The hoover will know.'], IMPOSSIBLE = ['Nobody will lose this one in the garden.', 'The other cats will talk.', 'The vet will have to sit down.', 'It came like this. We will say.'];
const EYES = ['It can see your sandwich.', 'All the better to judge you.', 'Do not look for too long.', 'It saw that.'], NOSES = ['Cold. Wet. In your ear at five.', 'Boop at your own risk.', 'A very good nose.'], CLOTH = ['Goes with the fur. Everything does.', 'It would have picked something else.', 'Machine washable. The cat is not.', 'Very fetching. It will not fetch.'];
/** A colour has been chosen; `i` is its place in the palette. */
export const onPaint = (kind: 'fur' | 'eyes' | 'nose' | 'cloth', i: number): string => { const l = kind === 'fur' ? (i < 14 ? NATURAL : IMPOSSIBLE) : kind === 'eyes' ? EYES : kind === 'nose' ? NOSES : CLOTH; return l[i % l.length]; };

export const ON_NAME = ['It will not answer to that either.', 'Noted. Ignored, but noted.', 'Somebody has to shout this in the garden.', 'Good name. Wasted on a cat.', 'It looked up. Coincidence.', 'The vet will spell it wrong.'];
export const ON_BREED = ['Says who. Says the form.', 'Close enough.', 'It has no papers. It has these.', 'Mostly, anyway.'];
export const ON_LINE = ['Printed on every certificate.', 'We could not prove otherwise.', 'The cat asked for a different one.', 'All of it true.'];
export const ON_SURPRISE = ['We found this one behind the others.', 'Nobody ordered it. It came anyway.', 'It was in the wrong box.', 'This one picked itself.', 'Do not ask where we got it.'];
/** One page filled in by the shelter: name, coat, face ... in the order of the pages. */
export const ON_PAGE = ['We have called it something.', 'Somebody else\u2019s coat. It fits.', 'A new face. Same look on it.', 'The numbers are a guess. So is the cat.', 'It says it did not do it.', 'It was lying on top of the pile.', 'It has been practising.', 'These were left over.'];

const FOUND = ['asleep on a keyboard', 'folded in with the laundry', 'on top of the fridge', 'in a box meant for something else', 'under the good blanket', 'halfway up a curtain', 'in the sink, by choice'];
const REASON = ['eye contact', 'it sat down', 'it was already here', 'nobody was asked', 'mice (none were seen)', 'it chose a lap', 'the cat insisted'];
const BEFORE = ['the neighbours', 'also the neighbours', 'would rather not say', 'a garden centre', 'somebody called Kevin', 'left blank by the cat'];

/** What the shelter has written down about cat number `n`: where it was found, why it is here, where it lived before. */
export const history = (n: number): readonly [string, string, string] => [FOUND[(n * 3 + 4) % FOUND.length], REASON[(n * 5 + 2) % REASON.length], BEFORE[(n * 5 + 1) % BEFORE.length]];

const CLAUSES = ['The good chair is mine. So is the other chair.', 'Doors are to be opened. Then closed. Then opened.', 'Dinner was at five. I remember it well.', 'Whatever was on the table was in the way.', 'I race when I feel like it. I feel like it.', 'The hoover lives somewhere else.', 'Nobody moves while I am on the lap.', 'Three in the morning is a perfectly good time.', 'The new basket is for the box it came in.', 'I have not been fed. I have never been fed.', 'Clean laundry belongs to whoever is on it.', 'What happened to the plant was the plant\u2019s idea.'];
/** Four things the cat insists on; every cat has its own. */
export const clauses = (n: number): string[] => [0, 5, 10, 15].map((i) => CLAUSES[(n * 7 + 3 + i) % CLAUSES.length]);

/** What the scales, the tape measure and the vet say. */
export function measure(c: CatDef): [what: string, value: string][] {
  const l = c.look, kg = 4.4 * l.size ** 3 * (l.chonk / 1.04) ** 1.9 * (0.86 + 0.15 * l.legs), wide = l.size * l.chonk;
  return [
    ['Weight', `${kg.toFixed(1)} kg${kg < 2.6 ? ', with dinner' : kg < 4 ? ', on tiptoe' : kg < 6 ? '. The cat disagrees' : kg < 9 ? '. The scales disagree' : '. The scales have resigned'}`],
    ['Length, asleep', `${Math.round(44 * l.size + 27 * l.tail * l.size)} cm. On your bed: ${l.size > 1.1 ? 'all of it' : l.size > 0.95 ? '2 metres' : 'diagonally'}`],
    ['Fits through', wide < 0.92 ? 'the gap you did not know about' : wide < 1.15 ? 'the cat flap' : wide < 1.4 ? 'the cat flap, with a run-up' : wide < 1.6 ? 'most doors' : 'the garage'],
    ['Hair on the sofa', l.fluff < 0.06 ? 'none. Moisturiser' : l.fluff < 0.24 ? 'some' : l.fluff < 0.5 ? 'yes' : l.fluff < 0.85 ? 'enough for another cat' : 'which sofa'],
  ];
}

/** How the voice looks in writing: for a deep one, a middle one and a high one. */
export const SOUNDS: Record<string, [string, string, string]> = {
  mrrp: ['Mrowp.', 'Mrrp?', 'Mip?'], meow: ['Mrooouw.', 'Meow.', 'Mew.'], yowl: ['Aaoouuuw.', 'Mraaaow.', 'Miiiiiw.'], hiss: ['Hhhhhh.', 'Khhhh.', 'Tssss.'], chirp: ['Ek. Ek. Ek.', 'Ek-ek-ek-ek.', 'Ikikikik.'],
  purr: ['Brrrrrrrr.', 'Prrrrrr.', 'Rrrrr.'], happy: ['Mrau.', 'Mrrau!', 'Miau!'], angry: ['Grrrow.', 'Mrrrow.', 'Nyeh.'], trill: ['Brrrow?', 'Brrrip?', 'Prrip?'], sad: ['Mrooo.', 'Mew...', 'Eee.'],
};
/** The sound board: when does one hear that? */
export const BOARD: readonly [when: string, mood: string][] = [['Good morning', 'mrrp'], ['The bowl is empty', 'yowl'], ['A bird', 'chirp'], ['Another cat', 'hiss'], ['A warm lap', 'purr'], ['A closed door', 'meow']];
