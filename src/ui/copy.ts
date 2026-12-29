// Everything the narrator says. The cats take this extremely seriously. The narrator does not.
import type { BoostKind, ItemId } from '../core/types.ts';

export const MENU: { id: string; label: string; line: string }[] = [
  { id: 'gp', label: 'Grand Prix', line: 'Four races, one trophy, no humility.' },
  { id: 'versus', label: 'Quick Race', line: 'One track, seven rivals, and still time for a nap afterwards.' },
  { id: 'timetrial', label: 'Time Trial', line: 'You against the clock. The clock has already been knocked off the shelf.' },
  { id: 'chores', label: 'While You Were Out', line: 'Three minutes, a list, and nobody at home.' },
  { id: 'split', label: 'Split Screen', line: 'Two to four players, one sofa. The sofa will not survive.' },
  { id: 'school', label: 'Kitten School', line: 'Learn to run, leap and feel no remorse. There is a certificate.' },
  { id: 'scrapbook', label: 'Scrapbook', line: 'Trophies, records and other evidence.' },
  { id: 'options', label: 'Options', line: 'Knobs and switches. You are allowed to paw at all of them.' },
  { id: 'quit', label: 'Quit', line: 'You will be back. This is where the food is.' },
];

/** The two pages under the logo. */
export const HOMES: { id: 'github' | 'itch'; label: string; line: string }[] = [
  { id: 'github', label: 'GitHub', line: 'Every version there has been, and the yarn it is knitted from.' },
  { id: 'itch', label: 'itch.io', line: 'It is called itch. We know what to do about that.' },
];

export interface Tip { head: 'Cat fact' | 'Hot tip' | 'Advice' | 'Overheard' | 'Notice'; text: string }
export const TIPS: Tip[] = [
  { head: 'Hot tip', text: 'Keep holding a drift. Blue sparks are good, orange are better, pink are none of your rivals\u2019 business.' },
  { head: 'Hot tip', text: 'Start a drift just before the corner, not in it. The claws need a moment to find the floor.' },
  { head: 'Hot tip', text: 'Press jump right as your paws touch a ledge. A Purrfect vault costs no speed at all.' },
  { head: 'Hot tip', text: 'Start running on the 1 and you fly off the line. Start running on the 3 and you land on your nose.' },
  { head: 'Hot tip', text: 'Fence tops, wires and banisters are faster than the ground. The fence would prefer you did not know this.' },
  { head: 'Hot tip', text: 'Scratchy tan walls can be climbed for as long as you like. Somebody paid good money for that carpet.' },
  { head: 'Hot tip', text: 'Keep holding jump on the way down to glide. Legs out. Dignity optional.' },
  { head: 'Hot tip', text: 'A trick only pays off if you finish it. Landing halfway through one is called gravity.' },
  { head: 'Hot tip', text: 'Flips pay off ramps, trampolines, walls and anything high. On a flat road you are only showing off.' },
  { head: 'Hot tip', text: 'Everything stylish fills your tail, and a full tail means Zoomies. Knocking over a mug counts as stylish.' },
  { head: 'Hot tip', text: 'Run right behind somebody for a slipstream. Personal space is for dogs.' },
  { head: 'Hot tip', text: 'A cardboard box blocks one hit. It is also a box, which is its own reward.' },
  { head: 'Hot tip', text: 'Hold brake while using an item to drop it behind you. Then look innocent.' },
  { head: 'Hot tip', text: 'Every kibble makes you a little faster, up to twenty. After that you only eat for the crunch, which also helps.' },
  { head: 'Hot tip', text: 'Kick off one wall towards the next to climb a chimney. Santa does it the other way round.' },
  { head: 'Hot tip', text: 'The high road is faster if you keep your speed on the way up. If you do not, it still has the better view.' },
  { head: 'Hot tip', text: 'The Zoomies ignore rugs, lawns and other opinions about where you should run.' },
  { head: 'Hot tip', text: 'Wall-runs charge up like drifts. Jump off at the end to cash in.' },
  { head: 'Hot tip', text: 'Leaping off a ramp comes with a free trick. The house always recommends the free trick.' },
  { head: 'Cat fact', text: 'Zoomies are properly called \u201cfrenetic random activity periods\u201d. We checked. Twice. Quickly.' },
  { head: 'Cat fact', text: 'A house cat can reach about 48 km/h, usually at three in the morning.' },
  { head: 'Cat fact', text: 'A cat can jump around six times its own length. Nobody has asked it to.' },
  { head: 'Cat fact', text: 'Cats have 32 muscles in each ear and use none of them to listen to you.' },
  { head: 'Cat fact', text: 'A group of cats is called a clowder. A group of racing cats is called a problem.' },
  { head: 'Cat fact', text: 'Every cat has a unique nose print. So far, no arrests have been made.' },
  { head: 'Cat fact', text: 'Cats sleep up to sixteen hours a day. The rest is lap times.' },
  { head: 'Cat fact', text: 'Cats cannot taste sweetness. They judge your pudding anyway.' },
  { head: 'Cat fact', text: 'Whiskers are about as wide as the cat, so it knows what it fits through. Loaf ignores his.' },
  { head: 'Cat fact', text: 'A cat can land on its feet from surprisingly low down. It can look smug from any height.' },
  { head: 'Cat fact', text: 'In 1963 a cat named F\u00e9licette flew to space and came home. She has declined to comment on Yarnbow Road.' },
  { head: 'Cat fact', text: 'Roughly four in five orange tabbies are male. Biscuit had no idea.' },
  { head: 'Cat fact', text: 'Nearly all calicos are female. Miso says this explains why they are always right.' },
  { head: 'Cat fact', text: 'Cats walk both left legs, then both right legs, like camels. Please do not tell Duchess.' },
  { head: 'Cat fact', text: 'Isaac Newton is often credited with the cat flap. Apparently something kept interrupting him.' },
  { head: 'Cat fact', text: 'The proper word for a hairball is \u201ctrichobezoar\u201d. Do say it at dinner.' },
  { head: 'Cat fact', text: 'Cats spend up to half their waking hours grooming. It is not vanity. It is aerodynamics.' },
  { head: 'Advice', text: 'If you are reading this, somebody else is near your bowl.' },
  { head: 'Advice', text: 'There is no such thing as a wet cat. There is only a cat making plans.' },
  { head: 'Advice', text: 'When in doubt, knock it off the worktop. When not in doubt, also do that.' },
  { head: 'Advice', text: 'If you fall off the track, get up and wash one paw. Nobody saw anything.' },
  { head: 'Advice', text: 'Never run from a cucumber. Run from the cucumber behind it.' },
  { head: 'Advice', text: 'Stretch before every race. And after. And instead.' },
  { head: 'Overheard', text: '\u201cI could have caught the Red Dot. I chose to let it live.\u201d' },
  { head: 'Overheard', text: '\u201cIt was already broken when I pushed it.\u201d' },
  { head: 'Overheard', text: '\u201cI did not lose. I was lapping them, but emotionally.\u201d' },
  { head: 'Overheard', text: '\u201cThe bowl is half empty. I can see the bottom. This is an emergency.\u201d' },
  { head: 'Notice', text: 'The slippers are not part of the track. The Human in them has been informed.' },
  { head: 'Notice', text: 'The dog is asleep. The dog is asleep. The dog is asleep.' },
  { head: 'Notice', text: 'Management accepts no responsibility for mugs.' },
  { head: 'Notice', text: 'All doors on this track are closed. Several cats would like to be on the other side of them.' },
  { head: 'Notice', text: 'The librarian has asked us to ask you to please.' },
];

export const PAUSED: string[] = [
  'The race will wait. It has no choice.', 'Everybody is holding very still.', 'Blink slowly. Stretch. Resume.', 'Time has stopped. Your bowl is still half empty.',
  'You sat on the keyboard, didn\u2019t you.', 'A good moment to wash one paw.', 'The others are pretending not to look.',
];

/** Results headline and remark by finishing place. */
export const PLACED: [head: string, line: string][] = [
  ['Winner!', 'Try to look surprised.'],
  ['Second.', 'So close you could smell the tuna.'],
  ['Third.', 'Podium. Warm spot. Good view.'],
  ['Fourth.', 'The podium was draughty anyway.'],
  ['Fifth.', 'One for every toe on your front paw.'],
  ['Sixth.', 'You were clearly admiring the scenery.'],
  ['Seventh.', 'Two lives to spare.'],
  ['Eighth.', 'Somebody had to hold the door.'],
];

/** Musical boxes, by place. The last one standing is the only one who has nowhere to sit. */
export const BOXED: [head: string, line: string][] = [
  ['Winner!', 'Seven boxes, and none of them for you.'],
  ['Second.', 'So close to not having a box.'],
  ['Third.', 'It is a very good box.'],
  ['Fourth.', 'It fitted. You sat.'],
  ['Fifth.', 'You were not caught. You were invited.'],
  ['Sixth.', 'Warm, dark, and a little too small. Perfect.'],
  ['Seventh.', 'The others are still running about. In this weather.'],
  ['Eighth.', 'First to get a box. Nobody can take that from you.'],
];

/** The same with several people on the sofa. {n} = the best of them. */
export const SOFA: { won: [string, string]; best: [string, string] } = {
  won: ['{n} wins!', 'The rest of the sofa was only letting {n} practise.'],
  best: ['{n} is top cat.', 'Of this sofa, at least.'],
};
/** When somebody on the same sofa did it. {p} = P1 to P4; "by" is for the victim, "to" for the culprit. */
export const SOFA_HIT: { by: string[]; to: string[] } = {
  by: ['{p} DID THAT', 'RUDE, {p}', 'THAT WAS {p}', 'NOTED, {p}'],
  to: ['GOTCHA, {p}', 'SO SORRY, {p}', 'OOPS, {p}', 'NOTHING PERSONAL, {p}'],
};

export const TRIAL = {
  record: ['New record!', 'The clock has filed a complaint.'],
  close: ['So close.', 'Blame the corner. Everyone does.'],
  slower: ['Finished.', 'A lovely run. Relaxed, even.'],
} as const;
export const SCHOOL = {
  head: 'Class dismissed.', line: 'You are now qualified to do whatever you like, as before.',
  deed: 'has learned to run, leap and feel no remorse, and may be let loose on other people\u2019s furniture.',
} as const;

/** Between the races of a cup: early on, half way, one to go, all done. */
export const STANDINGS = ['Nobody is worried yet.', 'The bowl is half full.', 'One to go. Everybody is pretending not to care.', 'That was all of them. Deep breath.'] as const;

/** Which race of a cup it is. The last one says so, and the last one of the last cup says it twice. */
export const raceOf = (race: number, races: number, veryLast = false): string => (race < races ? `Race ${race} of ${races}` : veryLast ? 'The very last race' : 'The last race');

/** Podium speeches. {n} = the cat, {c} = the cup. */
export const PODIUM: [head: string, line: string][] = [
  ['{n} wins the {c}!', 'In a short statement, {n} said: \u201cObviously.\u201d'],
  ['Silver for {n}.', '{n} did not want the big one. It would not have fitted in the box.'],
  ['Bronze for {n}.', '{n} feels that it brings out the eyes.'],
  ['{n} comes fourth.', '{n} is now washing one paw, as if none of this had happened.'],
  ['{n} comes fifth.', 'Officially fifth. Spiritually, asleep on the trophy.'],
  ['{n} comes sixth.', '{n} would like everyone to know that it was a nice day out.'],
  ['{n} comes seventh.', 'There were seven winners today. {n} was the seventh.'],
  ['{n} comes last.', 'There is nothing left to lose. Most of it is under the sofa.'],
];

export const STAMPS: { when: (s: { knocked: number; purrfect: number; hits: number; falls: number; place: number }) => boolean; text: string }[] = [
  { when: (s) => s.knocked >= 25, text: 'Repeat offender' },
  { when: (s) => s.purrfect >= 6, text: 'Suspiciously graceful' },
  { when: (s) => s.falls >= 4, text: 'Gravity wins' },
  { when: (s) => s.hits >= 6, text: 'Cat magnet' },
  { when: (s) => s.knocked === 0, text: 'Not a real cat' },
  { when: (s) => s.place === 1, text: 'No remorse' },
  { when: () => true, text: 'Case closed' },
];

export const UNLOCK_TEXT: Record<string, { head: string; line: string; cat?: string }> = {
  'gold-sashimi': { head: 'Ceviche joins the race', line: 'Sashimi knew exactly where to find her.', cat: 'ceviche' },
  'tins-12': { head: 'Captain Patches joins the race', line: 'He would like to discuss the sardines.', cat: 'patches' },
  'purrfect-10': { head: 'Saffron joins the race', line: 'Ten Purrfect vaults. She has notes.', cat: 'saffron' },
  'gp-trophy-3': { head: 'Lucky joins the race', line: 'The wave was meant for you. It always was.', cat: 'lucky' },
  'gp-catnip': { head: 'Boxcar joins the race', line: 'Some assembly was required.', cat: 'boxcar' },
  'knock-250': { head: 'Schr\u00f6dinger joins the race', line: '250 things knocked over. The box was one of them.', cat: 'schrody' },
  'gp-gold-4': { head: 'Nebula joins the race', line: 'Four golds can be seen from space. She came to look.', cat: 'nebula' },
  'gp-new-shelf': { head: 'Meowna joins the race', line: 'She let herself out.', cat: 'meowna' }, // with a scene of her own (game/unboxing.ts), and a line that depends on how it went (ui/unboxing.ts)
  cc200: { head: '200cc', line: 'A new speed. The upholstery has been notified.' },
  mirror: { head: 'Mirror mode', line: 'Everything you know is now on the other side.' },
};

// ---------------------------------------------------------------------------------------------- in the race

/** Little shouts at the edge of the action. */
export const CALLOUT = {
  purrfect: ['PURRFECT!'],
  trick: ['NICE LANDING', 'ON ALL FOURS', 'STUCK IT', 'FANCY PAWS', 'TA-DAA'],
  flat: ['FOR WHAT?', 'UNNECESSARY', 'NOBODY ASKED', 'SHOW-OFF'],
  flop: ['OOF', 'NOT THE PLAN', 'MEANT TO DO THAT', 'GRAVITY 1, YOU 0'],
  wall: ['WALL CAT', 'WHAT FLOOR?', 'SIDEWAYS IS FINE', 'WALLPAPER LOVER'],
  kick: ['BOING', 'WALL KICK', 'PING-PONG CAT'],
  rail: ['BALANCED', 'TIGHTROPE TOM', 'FENCE FRIEND', 'SMOOTH RAILING'],
  climb: ['CURTAIN CLIMBER', 'UP IS A DIRECTION'],
  air: ['LIQUID CAT', 'FLYING SQUIRREL', 'AIR MAIL', 'STILL FALLING'],
  drift: ['', 'NICE DRIFT', 'BIG DRIFT', 'MEGA DRIFT'],
  slip: ['SLIPSTREAM', 'TAILGATER'],
  start: ['FLYING START', 'PERFECT WIGGLE'],
  blocked: ['BOXED IT', 'RETURN TO SENDER', 'GOOD BOX'],
  hit: ['HEY!', 'RUDE.', 'UNACCEPTABLE', 'FUR EVERYWHERE'],
  splash: ['WET. WET. WET.', 'HOW DARE IT', 'UNPLANNED BATH'],
  fall: ['EIGHT LIVES LEFT', 'WHOOPS', 'NOBODY SAW THAT'],
  cut: ['SOMEBODY SAW THAT', 'NICE TRY', 'THE ROAD GOES ROUND'],
  revenge: ['GOTCHA', 'SO SORRY', 'WAS THAT YOU?'],
} as const;
export type CalloutKind = keyof typeof CALLOUT;

export const BOOST_CALLOUT: Partial<Record<BoostKind, CalloutKind>> = { slipstream: 'slip', start: 'start' };
export const KNOCK_MILESTONES: Record<number, string> = { 5: 'MENACE', 10: 'PUBLIC MENACE', 20: 'NATURAL DISASTER', 35: 'INSURANCE CLAIM', 50: 'LEGEND OF THE SHELF' };

export const ITEM_LINES: Record<ItemId, string> = {
  kibble: 'Three extra kibble and a small burst of speed. Chewing is optional.', catnip: 'One burst of speed.', catnip3: 'Three bursts of speed. Pace yourself. Or do not.', hairball: 'Bounces straight ahead. Hold brake to leave it behind.',
  yarn: 'Rolls after the cat in front and ties it up.', cucumber: 'Leave it on the ground. Wait. Cherish the moment.', box: 'Wear it. Blocks one hit.', feather: 'One enormous leap, over things best left unleapt.',
  hiss: 'Shoves everybody away and pops anything thrown at you.', tuna: 'Invincible, fast, and smelling of fish.', cone: 'All cats ahead must wear it. They know what they did.', reddot: 'Hunts the leader. Everyone near it has to pounce.',
  roomba: 'Ride the robot vacuum. It is fast, and it knows the way.',
};
