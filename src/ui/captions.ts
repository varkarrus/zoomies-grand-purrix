// What to write under a picture. Every line says when it fits, and the more particular it is, the sooner it is offered. Whoever writes these has seen the
// picture, knows what has been broken so far, and does not raise their voice.
import { ordinal } from './dom.ts';

/** What there is to know about the cat in the picture at that very moment (Photographer.facts). */
export interface Facts {
  cat: string; id: string; breed: string; size: number; track: string; trackId: string; cup: string; mode: string; player: boolean;
  state: string; stun: string | null; air: number; high: number; upside: boolean; trick: boolean; glide: boolean; drift: boolean; boost: boolean; zoomies: boolean; tuna: boolean; cone: boolean; box: boolean; wet: boolean;
  speed: number; place: number; of: number; lap: number; laps: number; time: number; waiting: boolean; home: boolean; knocked: number; hits: number; vaults: number; tricks: number; splashes: number; falls: number;
  /** How many cats are in the picture, and the one closest to ours. */
  crowd: number; other: string | null; face: string;
}
/** note: handwriting under an instant photo; card: from the holidays; charge: what they are wanted for; headline; finding: what the vet wrote down. */
export type Kind = 'note' | 'card' | 'charge' | 'headline' | 'finding';
/** `more` is the small print: the reward, the first sentence of the article, the treatment. */
export interface Line { text: string; more: string }

/** Words a line can ask for. Anything else is the id of a track, a cat or a face. All of them have to be true. */
const IS: Record<string, (f: Facts) => boolean> = {
  air: (f) => f.air > 0.25, high: (f) => f.high > 5, upside: (f) => f.upside, glide: (f) => f.glide, trick: (f) => f.trick, wall: (f) => f.state === 'wallrun', climb: (f) => f.state === 'climb', ledge: (f) => f.state === 'mantle', rail: (f) => f.state === 'rail',
  ride: (f) => f.state === 'ride', cannon: (f) => f.state === 'launch', stun: (f) => !!f.stun, spin: (f) => f.stun === 'spin' || f.stun === 'launch', squash: (f) => f.stun === 'squash', tangle: (f) => f.stun === 'tangle', bonk: (f) => f.stun === 'bonk' || f.stun === 'splat',
  drift: (f) => f.drift, boost: (f) => f.boost, zoomies: (f) => f.zoomies, tuna: (f) => f.tuna, cone: (f) => f.cone, box: (f) => f.box, wet: (f) => f.wet, still: (f) => f.speed < 2 && !f.waiting && !f.stun,
  waiting: (f) => f.waiting, home: (f) => f.home, first: (f) => f.place === 1 && f.of > 1 && !f.waiting, last: (f) => f.place === f.of && f.of > 1 && !f.waiting, late: (f) => f.laps > 1 && f.laps < 50 && f.lap >= f.laps && !f.home,
  crowd: (f) => f.crowd >= 4, horde: (f) => f.crowd >= 6, other: (f) => !!f.other, knocked: (f) => f.knocked > 1, many: (f) => f.knocked >= 12, tidy: (f) => f.knocked === 0 && f.time > 25, bruised: (f) => f.hits >= 3, bathed: (f) => f.splashes > 0, fallen: (f) => f.falls > 0,
  solo: (f) => f.of === 1, chores: (f) => f.mode === 'chores',
};
type Row = [when: string, text: string | ((f: Facts) => string), more?: string | ((f: Facts) => string)];

const LINES: Record<Kind, Row[]> = {
  // the pen knows letters, digits and . , : ' - ? only
  note: [
    ['', 'Taken by accident. So was the ham.'], ['', (f) => `${f.cat}, hard at work.`], ['', 'This was the good side.'], ['', 'One of many.'], ['', 'Do not show this to the vet.'], ['', (f) => `${f.track.replace(/!$/, '')}. We were asked to leave.`], ['', 'The other one was blurry.'], ['', 'Exhibit A.'],
    ['air', 'The floor was not invited.'], ['air', 'Landing: undecided.'], ['air', 'Saw a bird do it once.'], ['air', 'Gravity was on its break.'], ['upside', 'This way up.'], ['upside', 'Always lands on the feet. Soon.'], ['upside air', 'The ceiling was closer.'], ['high air', 'Down turned out to be further.'],
    ['glide', 'Cat, unfolded.'], ['trick', 'On purpose. All of it.'], ['trick', 'Rehearsed on the sofa.'], ['stun', 'Seconds after: watch this.'], ['stun', 'It came from the left. Both times.'], ['stun other', (f) => `${f.other} calls it an accident.`], ['squash', 'Resting. Briefly. Flat.'],
    ['tangle', 'The yarn won.'], ['bonk', 'The wall has been spoken to.'], ['spin', 'Fine. Which one is up?'], ['wall', 'The shortest way is the wallpaper.'], ['wall', 'Floors are for furniture.'], ['climb', 'The curtains had it coming.'], ['ledge', 'The back legs will follow.'],
    ['rail', 'Do not say anything now.'], ['rail', 'Four feet, one wire, no problem.'], ['ride', 'Has a driver now.'], ['cannon', 'The sign said: do not enter.'], ['drift', 'Took the corner. Kept it.'], ['boost', 'Somebody opened a tin.'], ['zoomies', 'It was quiet. Then it was not.'], ['zoomies', 'It just happens in the evening.'],
    ['tuna', 'There is tuna. Stand back.'], ['cone', 'Reception is excellent now.'], ['box', 'The box was the present.'], ['wet', 'We do not talk about the water.'], ['first', 'The others are behind me. Good.'], ['last', 'First, counted from the back.'], ['last', 'Last, but looking marvellous.'],
    ['horde', 'This many cats. One doorway.'], ['crowd', 'Class photo. Nobody looked.'], ['other', (f) => `${f.cat} and ${f.other}. Friends, probably.`], ['other', (f) => `${f.other} asked not to be in this.`], ['many', 'There used to be a vase here.'], ['knocked', (f) => `${f.knocked} things. All of them loose.`],
    ['tidy', 'Nothing broken. Something is wrong.'], ['home', 'Done. Dinner.'], ['waiting', 'Ready. Since this morning.'], ['late', 'Last lap. Nobody had mentioned laps.'], ['still', 'Thinking about it.'], ['fallen', 'The edge moved.'],
    ['kitchen', 'Breakfast was on the table.'], ['garden', 'The dog is still asleep.'], ['washday', 'The washing was nearly dry.'], ['harbor', 'Somebody said fish.'], ['alley', 'Open all night. So are we.'], ['library', 'No running, it says.'], ['subway', 'The 8:15 was late. We were not.'], ['scaffold', 'The view is free.'],
    ['dojo', 'Nobody heard us come in.'], ['tomb', 'A portrait of the family.'], ['aquarium', 'The fish have been told.'], ['catmas', 'It was open when we got here.'], ['cardboard', 'Best house we ever sat on.'], ['purrspective', 'The stairs go both ways.'], ['threeam', 'You were asleep.'], ['yarnbow', 'It is all one thread.'], ['school', 'First day. Already late.'],
    ['biscuit', 'One brain cell. Look at it go.'], ['domino', 'Dressed for it.'], ['miso', 'Right again.'], ['void', 'There is a cat in this picture.'], ['duchess', 'One does not run.'], ['bjorn', 'The sofa used to be bigger.'], ['noodle', 'Please close the window.'], ['sesame', 'Had something to say about it.'],
    ['loaf', 'In motion. Technically.'], ['bean', 'The legs are fine, thank you.'], ['saffron', 'Part leopard. It was mentioned.'], ['patches', 'Saw everything. With one.'], ['lucky', 'Waving. Always waving.'], ['boxcar', 'This side up. More or less.'], ['schrody', 'Was here. Or was not.'], ['nebula', 'Billions of stars. One is hungry.'],
    ['pleased', 'Happy. Check the butter.'], ['offended', 'No comment.'], ['blink', 'The other thirty were worse.'], ['you', 'It has been looking at you since.'],
  ],
  card: [
    ['', 'Wish you were here. Somebody has to pay for this.'], ['', 'Weather fine. Floor avoided.'], ['', 'The food is excellent. It was not ours.'], ['', 'Lovely place. We have sat on all of it.'], ['', 'Do not water the plants. There are none now.'], ['', 'Staying longer. Nobody can reach us.'],
    ['knocked', (f) => `The room had ${f.knocked} ornaments. Had.`], ['wet', 'The pool was a surprise.'], ['air', 'The view from up here is mostly down.'], ['crowd', 'We all came. Nobody had booked.'], ['first', 'Arrived early. Took the good chair.'], ['last', 'No hurry. Took the pretty way.'], ['box', 'Our room is small. It is perfect.'],
    ['other', (f) => `Met ${f.other}. We are not speaking.`], ['home', 'Did the whole tour in one go. Three times.'],
    ['kitchen', 'Breakfast included. We included ourselves.'], ['garden', 'So many flowers. Fewer since Monday.'], ['washday', 'Fifth floor. View of the socks.'], ['harbor', 'They say it is the sea air. It is the fish.'], ['alley', 'The noodles are better at night.'], ['library', 'Very quiet here. It was, anyway.'], ['subway', 'We missed the train. It missed us, too.'],
    ['scaffold', 'Forty storeys, no hard hat, no regrets.'], ['dojo', 'Every room has three doors. We used the roof.'], ['tomb', 'Lovely people. Very still.'], ['aquarium', 'Dinner and a show. Behind glass, sadly.'], ['catmas', 'They keep a tree indoors. For us.'], ['cardboard', 'We are staying in a box. Heaven.'],
    ['purrspective', 'Reception is on the ceiling.'], ['threeam', 'Nothing is open. We opened it.'], ['yarnbow', 'No railings. Very good yarn.'], ['school', 'They teach things here. We sat on them.'],
  ],
  charge: [
    ['', 'Looking at it until it fell', '3 sardines'], ['', 'Being on the table. Again', 'the table back'], ['', 'Singing at four in the morning', 'one night of sleep'], ['', 'Leaving by the wrong window', '5 sardines'], ['', 'Impersonating a cushion', 'the good chair'], ['', 'Refusing to come down. Refusing to say why', 'one ladder'],
    ['knocked', (f) => `Pushing ${f.knocked} things off ${f.knocked} other things`, 'one mug, unbroken'], ['many', 'A grand tour of the mantelpiece', 'glue, any amount'], ['tidy', 'Acting far too innocent', '2 sardines, nervously'], ['first', 'Overtaking without signalling', '8 sardines'], ['last', 'Loitering at great speed', 'half a sardine'],
    ['air', 'Leaving the ground without permission', '9 sardines, thrown high'], ['wall', 'Running on private wallpaper', 'one roll, floral'], ['rail', 'Walking the fence on both sides of the law', '6 sardines'], ['climb', 'Climbing curtains with intent', 'new curtains'], ['drift', 'Skid marks. Four sets of four', 'a mop'],
    ['zoomies', 'Disturbing the peace, then the lamp', 'the peace'], ['boost', 'Twice the speed of a reasonable cat', '10 sardines, moving'], ['tuna', 'Handling stolen tuna. Mostly by mouth', 'the empty tin'], ['box', 'Hiding in plain cardboard', 'the box'], ['cone', 'Escaping from the vet. Kept the hat', 'the hat'], ['wet', 'Swimming. Denies it', 'one towel'],
    ['crowd', 'Leading an organised pile of cats', 'one sardine per cat'], ['other', (f) => `Conspiring with ${f.other}`, 'two for the price of one'], ['bonk', 'Resisting a wall', 'an apology, to the wall'], ['bruised', 'Being in the way of everything', 'bandages'], ['upside', 'Wrong use of a ceiling', 'whoever has the longer arms'],
    ['kitchen', 'Breakfast, first degree', 'toast'], ['garden', 'Waking the dog. Blaming the dog', 'a quiet afternoon'], ['washday', 'Abduction of a sock', 'the other sock'], ['harbor', 'One whole fish. The big one', 'the bones'], ['alley', 'Noodles, unpaid', '2 portions, extra hot'], ['library', 'Purring above the permitted volume', 'your late fees'],
    ['subway', 'Travelling without a ticket or a train', 'a window seat'], ['scaffold', 'Working at height. Not working', 'a hard hat'], ['dojo', 'Being heard. Once', 'silence'], ['tomb', 'Claiming to be the landlord', '1 pyramid, used'], ['aquarium', 'Staring at the exhibits. They noticed', '4 sardines, alive'],
    ['catmas', 'Opening the presents. Keeping the paper', 'whatever was in them'], ['cardboard', 'Structural chewing', 'tape'], ['purrspective', 'Breaking the law of gravity', 'the pieces'], ['threeam', 'That noise', 'nothing. Come home'], ['yarnbow', 'Unravelling a public road', '700 metres of yarn'], ['school', 'Eating the homework', 'a new pencil'],
  ],
  headline: [
    ['', 'Cat does thing', 'Experts agree that it was a thing. More on pages 2, 3 and 9.'], ['', 'It was like that when I got here', (f) => `${f.cat} breaks a silence, and a vase.`], ['', 'Local cat has no comment', 'The cat was asked. The cat left.'], ['', 'Witnesses saw everything, say little', 'Most of them were looking at the fish.'],
    ['knocked', (f) => `${f.knocked} objects reach floor`, 'Gravity helped, says the defence.'], ['many', 'Nation asked to move its mugs', 'Edges of tables are no longer considered safe.'], ['tidy', 'Nothing broken, police baffled', 'Detectives describe the tidy room as suspicious.'],
    ['first', (f) => `${f.cat} leads, looks back, leads`, 'The others are being very brave about it.'], ['last', (f) => `${f.cat} not in a hurry after all`, (f) => `${ordinal(f.place)} place described as a decision.`], ['air', 'Cat leaves floor', 'The floor had not been told.'], ['air', 'What goes up is a cat', 'What comes down is still being discussed.'], ['high', 'View from above confirmed', 'It is mostly roofs, says the only witness.'],
    ['upside', 'Ceiling is floor, claims cat', 'Readers are asked to turn the paper round and see for themselves.'], ['stun', 'Cat meets object', 'Both are said to be shaken.'], ['squash', 'Cat briefly two-dimensional', 'Friends say it suits the wallpaper.'], ['tangle', 'Yarn wins by two loops', 'A rematch has been announced by nobody.'], ['wall', 'Wallpaper: is it a road?', 'The answer is yes, and it is quicker.'],
    ['climb', 'Curtains: the way up', 'Way down not yet discovered.'], ['rail', 'Fence sitter makes progress', 'Neither side of the fence has commented.'], ['drift', 'Sideways is the new forwards', 'Corners across the region are said to be nervous.'], ['boost', 'Fast cat gets faster', 'Nobody had opened a tin. Nobody had even been in the kitchen.'],
    ['zoomies', 'No reason given', 'A complete list of the reasons does not appear in this issue.'], ['tuna', 'Tuna found, lost, eaten', 'The three events took place within one second.'], ['box', 'Box occupied', 'The box had been meant for something else.'], ['cone', 'Hat of the season revealed', 'Critics call it roomy.'], ['wet', 'Cat gets bath, demands inquiry', 'The water denies any wrongdoing.'],
    ['horde', 'Cats agree on doorway', 'All of them chose the same second.'], ['crowd', (f) => `Traffic: ${f.crowd} cats, no lanes`, 'Drivers are advised to be a cat.'], ['other', (f) => `${f.other} denies everything`, (f) => `${f.cat} has been denying it for longer.`], ['home', 'Race ends, dinner begins', 'The order was the other way round last year.'], ['waiting', 'Cats queue, cause unknown', 'Each says it was there first.'],
    ['kitchen', 'Toast pops, nation runs', 'Breakfast is expected to be late.'], ['garden', 'Sleeping dog still lying', 'He could not be reached for comment. Several cats tried.'], ['washday', 'Fresh laundry less fresh', 'Owners report hairs of at least eight colours.'], ['harbor', 'Fish prices fall, so do fish', 'Gulls are helping with the investigation.'], ['alley', 'Lights on, everybody out', 'The noodle shop has seen nothing and would like it to stop.'],
    ['library', 'Library loudest since 1902', 'The librarian said a word that is not in the building.'], ['subway', 'Trains on time, cats earlier', 'Passengers were asked to stand clear, and did.'], ['scaffold', 'Tower finished, except all of it', 'Work resumes when somebody comes down.'], ['dojo', 'Castle helpless against fluff', 'The walls are four metres thick. The doors were open.'],
    ['tomb', 'Ancient curse is mostly hair', 'Archaeologists recommend a lint roller.'], ['aquarium', 'Shark felt watched', 'It had a point.'], ['catmas', 'Tree down, spirits up', 'The angel was found under the sofa and is doing well.'], ['cardboard', 'Kingdom built by noon, sat on by one', 'The architect calls it a compliment.'],
    ['purrspective', 'Stairs lead nowhere, twice', 'Visitors are advised to follow a cat.'], ['threeam', 'You were right, there was a noise', 'It was nothing. It was eight cats.'], ['yarnbow', 'Space is mostly string', 'Scientists tugged at it. They regret that now.'], ['school', 'Class passes, wall does not', 'Homework has been eaten in all subjects.'],
    ['nebula', 'New stars seen on sofa', 'Astronomers ask readers not to vacuum.'], ['schrody', 'Cat both innocent and guilty', 'The box remains closed.'], ['void', 'Darkness has eyes, wants dinner', 'Anyone switching on a light is asked to apologise.'],
  ],
  finding: [
    ['', 'Says nothing is wrong. Says it loudly.', 'Agreed with everything.'], ['', 'Weighed itself. Disputes the result.', 'New scales.'], ['', 'Sat in the sink for twenty minutes.', 'Used the other sink.'], ['', 'Came by itself. Left by the window.', 'Close the window.'], ['', 'Nine lives. Four on file.', 'Keep the receipts.'],
    ['air', 'Feet do not touch the floor.', 'Wait.'], ['upside', 'Wrong way up. Has not noticed.', 'Turned the card round.'], ['spin', 'Sees two of everybody. Likes neither.', 'Ten minutes in a dark box.'], ['squash', 'Thinner than last time.', 'Will rise again by itself.'], ['tangle', 'Is wearing a pullover. It was a ball this morning.', 'Scissors. Patience.'], ['bonk', 'Ran into a wall. Blames the wall.', 'Wall sent home.'],
    ['wet', 'Damp. Furious.', 'One towel. Long gloves.'], ['cone', 'Refused the cone. Now refuses to return it.', 'Let it win.'], ['box', 'Cannot be examined. Is in a box.', 'Examined the box. The box is healthy.'], ['tuna', 'Smells of tuna. Feels wonderful.', 'None needed.'], ['zoomies', 'Acute Zoomies. Highly contagious.', 'Clear the hallway.'], ['drift', 'Cannot take a corner like other people.', 'Rounder corners.'],
    ['knocked', (f) => `Tidies shelves. ${f.knocked} items so far.`, 'Lower shelves.'], ['first', 'Unbearable since the race.', 'There is no treatment.'], ['last', 'Comes in last. Eats first.', 'Praise, one spoonful daily.'], ['crowd', 'Brought friends.', 'Bigger waiting room.'], ['wall', 'Paw prints at two metres.', 'Taller ladder.'], ['climb', 'Curtain fibres under every claw.', 'Blinds.'], ['bruised', (f) => `Hit ${f.hits} times. By the same thing.`, 'Look left. Look right.'],
    ['pleased', 'Purrs during the examination. Suspicious.', 'Counted the thermometers.'], ['offended', 'Would not say ah.', 'Apologised.'], ['blink', 'Eyes: two. Rarely at once.', 'Try again on Thursday.'], ['you', 'Stares. Does not blink. Neither do we.', 'We blinked.'],
    ['biscuit', 'Brain cell located. In good health.', 'Do not startle it.'], ['domino', 'Refused the gown. Already dressed.', 'Let it through.'], ['miso', 'Diagnosed itself. Was right.', 'Paid the cat.'], ['void', 'Carrier appears to be empty.', 'Switched on the light.'], ['duchess', 'Fur: perfect. We were asked to write that down.', 'Wrote it down.'], ['bjorn', 'Does not fit on the scales. Or the table.', 'Examined on the floor.'],
    ['noodle', 'Cold. Always cold.', 'One pullover, small.'], ['sesame', 'Described every symptom. Twice.', 'Listened.'], ['loaf', 'Has not moved since Tuesday.', 'Walk round it.'], ['bean', 'Short legs. We were told not to mention it.', 'Did not mention it.'], ['saffron', 'Part leopard, according to the patient.', 'Nodded.'], ['patches', 'Eyes: one. Missed nothing.', 'Saluted.'],
    ['lucky', 'Left paw keeps moving.', 'Waved back.'], ['boxcar', 'The patient is a box.', 'Fresh tape.'], ['schrody', 'May or may not be in the carrier.', 'Looked. Should not have.'], ['nebula', 'Stars visible under the fur.', 'One telescope.'],
  ],
};
/** How many there are, for whoever counts. */
export const LINE_COUNT = Object.values(LINES).reduce((n, l) => n + l.length, 0);

/** Fitting lines, the most telling ones first, in a slightly different order every time. Lines in `used` had their turn and wait at the back. */
export function lines(kind: Kind, f: Facts, used: ReadonlySet<string>, count = 14): Line[] {
  const say = (t: Row[1] | undefined): string => (typeof t === 'function' ? t(f) : t ?? ''), all: { l: Line; k: number }[] = [];
  for (const [when, text, more] of LINES[kind]) {
    const need = when ? when.split(' ') : []; if (!need.every((w) => IS[w]?.(f) ?? (w === f.trackId || w === f.id || w === f.face))) continue; const l = { text: say(text), more: say(more) };
    all.push({ l, k: need.reduce((s, w) => s + (w in IS ? 1.5 : 1), 0) + Math.random() * 1.9 - (used.has(l.text) ? 4 : 0) });
  }
  return all.sort((a, b) => b.k - a.k).slice(0, count).map((x) => x.l);
}
