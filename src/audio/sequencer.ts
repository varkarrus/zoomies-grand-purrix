/*
================================================================================================================================
  THE SONG LANGUAGE
================================================================================================================================

A song is one file, src/audio/songs/ID.ts, that default-exports `song({ id: 'ID', ... })`. Nothing to register: drop the file in and it
exists. The id is what a track names in TrackInfo.music. Everything is checked when the song is built, and ALL mistakes are reported at
once, each with its section, track and bar. A complete, commented example is songs/title.ts.

    import { song, motif } from '../sequencer.ts';

    export default song({
      id: 'kitchen', title: 'Counter Culture',
      bpm: 126, swing: 0.62, key: 'D minor', space: 'club',
      tracks: {                        // the band
        kit:   { kit: 'brush', vol: 0.9 },
        bass:  { inst: 'uprightBass', vol: 0.85 },
        comp:  { inst: 'piano', vol: 0.45, pan: -0.3, voicing: 'rootless', range: 'C3 C5' },
        tune:  { inst: 'vibraphone', vol: 0.9, stem: 'lead' },
        chase: { inst: 'xylophone', vol: 0.6, stem: 'final' },          // only heard on the last lap
      },
      sections: {
        A: { bars: 4, play: {
          kit:   { ride: 'x.xx x.xx', phat: '. x . x', kick: 'o . o .' },   // one bar each: they repeat until the section is full
          bass:  'D2 F2 A2 C3 | B2 A2 G2 F2 | E2 G2 Bb2 D3 | C#3 A2 E2 C#2',
          comp:  '. *Dm9^ . . | . . *G13^ - | . *Em7b5 . . | *A7b9 . . .',
          tune:  'r:4 A4:8 D5 F5:4. E5:8 | D5:2 r:2 | G4:8t Bb4 D5 F5:2 r:4 | E5:1',
          chase: [motif('D5', 'minor', 'beat'), '.'],                    // two bars, so they are played twice
        } },
        B: { bars: 4, like: 'A', play: { tune: motif('D4', 'minor', 'bar'), comp: null } },   // like A, except for these two
      },
      intro: 'A',
      form: 'A A B A',
    });

--------------------------------------------------------------------------------------------------------------------------------
1. PATTERNS (for instruments)
--------------------------------------------------------------------------------------------------------------------------------
Bars are separated by |   Tokens are separated by spaces. A bar is written in ONE of two ways; the next bar may use the other:

  GRID bars have no colons: the tokens share the bar equally.
      D2 F2 A2 C3              four quarters (in 4/4)
      E5 . G5 . C6 - - -       eighths: two short notes with rests between, then a half note held with -
      In 4/4 a bar may have 1 2 4 8 12 16 24 32 or 48 tokens: 16 = sixteenths, 12 = eighth triplets, 1 = the whole bar.
      [ ] squeezes several tokens into one step:   C5 [D5 E5] F5 [G5 A5 B5]   = quarter, two eighths, quarter, triplet
  TIMED bars give lengths after a colon: 1 2 4 8 16 32 (whole, half, quarter...), dots, t for triplets, + to add up.
      E5:4. G5:8 C6:2          dotted quarter, eighth, half
      E5:8 F5 G5 A5 C6:2       a token without a length has the length of the one before it; the first one must say it
      C5:8t D5 E5 [F5 G5]:4    three triplet eighths, then a group that shares one quarter
      The lengths must add up to exactly one bar, or you get an error that says by how much you are off.

  What a token can be
      C4  F#3  Bb5             a note, ALWAYS with its octave; middle C is C4. Sharps # and flats b.
      C4+E4+G4                 notes together
      *Dm9  *G7/B  *C#maj7     a chord symbol, voiced for you (see 3)
      .  or  r                 rest
      -                        what sounds goes on, also over a bar line:   C5 - - - | - - . .      or      C5:1 | -:2 r:2
      =                        the note or chord before, again
      %                        alone in a bar: the bar before, again

  Expression, directly after the note, in any order, before or after its length:   C5!   A4^:8   F5{scoop,vib}:4.   >G5:2_
      C5!     accent (C5!! more)          C5?     ghost: very soft
      C5^     short, staccato             C5_     long, slurred into the next note
      C5@100  exact velocity 1..127       (without anything: the track's `vel`, 92)
      >C5     slide into this note from the one before        (D5)C5   grace notes just before the beat; several: (D5 Eb5)E5
      C5{...} one or more of these:
          scoop  starts flat and bends up          fall   drops away at the end (brass, sax, guitar)
          doit   flicks upward at the end          vib    wide, obvious vibrato       shake  brassy wobble between two notes
          roll   struck again and again for the whole length: mandolin, marimba, timpani, strings
          trill  alternates with the next note of the key (trill1 / trill2: with the note one / two semitones up)
          gliss  a quick run up the key that lands on the note: harp, piano, glockenspiel
          up     strum this chord the other way round: ukulele and guitar upstrokes         mute   choked at once

--------------------------------------------------------------------------------------------------------------------------------
2. DRUMS
--------------------------------------------------------------------------------------------------------------------------------
A track with `kit` instead of `inst` takes one row per piece. In a row every character is one step; spaces are only for your eyes.
      kick:  'x... x... x... x...',       x hit   X accent   o soft (ghost)   . or - nothing   1..9 exact loudness (7 = x)
      snare: '.... X..o .o.. X...',       f flam  r roll that fills the step
      hat:   'x.x. x.x. x.x. x.[xxx]',    [ ] squeezes several hits into one step
      ride:  'x.xx x.xx | x.xx xxxx',     bars are separated by | and may have as many steps as grid bars have tokens
Rows may have different lengths: each repeats until the section is full. % repeats the bar before.
Every kit knows every piece: kick snare rim clap snap hat ohat phat (hi-hat by foot) ride bell (of the ride) crash splash tomL tomM tomH
shaker tamb cow tri claves woodH woodL congaH congaL congaS (slap) bongoH bongoL guiro sleigh swish (stirred brush) roll.
Two kits at once are two tracks. A kit track in another stem is fine too: finger snaps that belong to the tune go to 'music'.
  Grooves to start from (4/4 unless noted):
      swing     swing 0.64   ride 'x.xx x.xx'   phat '. x . x'   kick 'o o o o'        bossa  kick 'x..x x..x'   hat 'xxxx xxxx'
      waltz     3/4          kick 'x . .'       phat '. x x'                                  rim 'x..x ..x. | ..x. .x..'
      funk      kick 'x..x ..x. .x.. x...'      snare '.... X..o .o.. X..o'            hat 'x.x. x.x. x.x. x.x.'
      house     kick 'x x x x'   clap '. x . x' ohat '.x.x .x.x'                       one drop  rim+kick '. . x .'  hat 'x.xx x.xx'
      break     kick 'x.x. .... ..xx ....'      snare '.... x..o .o.. x..o'            hat 'x.x. x.x. x.x. x.x.'
      tango     kick 'x..x x.x.'                habanera, also as a bass line          jig 6/8   kick 'x..x..'   shaker 'xoxxox'

--------------------------------------------------------------------------------------------------------------------------------
3. CHORD SYMBOLS AND ARPEGGIOS
--------------------------------------------------------------------------------------------------------------------------------
*Dm9 is spread over the track's `range` ('C3 C5' unless you say otherwise) and led smoothly from the chord before.
  voicing: 'close' (default)  'open' (wide)  'rootless' (jazz: the bass has the root)  'shell' (3rd + 7th)  'triad'  'power'
Qualities: (none)=major m dim aug 5 sus2 sus4 6 m6 69 m69 add9 madd9 add11 7 maj7 m7 mmaj7 dim7 m7b5 aug7 7sus4 9 maj9 m9 mmaj9 9sus4 11
m11 13 maj13 m13 7b9 7#9 7#11 7b13 7b5 7#5 7alt 13b9 9#11 maj7#11 maj9#11
A track with `arp: { rate: 16, mode: 'up', octaves: 2 }` breaks every chord into single notes: rate 4 8 '8t' 16 '16t' 32, mode up down
updown random (the same every time). Write long chords for it:  *Am7 | *Fmaj7 | *C *G/B

--------------------------------------------------------------------------------------------------------------------------------
4. THE SONG
--------------------------------------------------------------------------------------------------------------------------------
  bpm      QUARTER notes per minute, whatever the meter (a jig in 6/8 at bpm 180 has 120 dotted quarters)
  meter    '4/4' (default) '3/4' '6/8' '5/4' '7/8'...
  swing    where the off-beat eighth falls: 0.5 straight (default), 0.6 relaxed, 0.667 triplets, up to 0.75. Triplets stay triplets.
  swingOn  16: swing the sixteenths instead (funk, hip hop); try 0.55 to 0.6
  key      'D minor': for {trill}, {gliss} and the report's count of foreign notes; it changes no notes you write. Scales: major minor
           dorian phrygian lydian mixolydian locrian harmonicMinor melodicMinor phrygianDominant doubleHarmonic pentatonic
           minorPentatonic blues wholeTone hirajoshi insen octatonic chromatic
  space    the room around the band: dry room club hall plate cathedral spring dream cosmos (the last two shimmer). reverb: 0..2 = how
           much of it (1)
  echo     { beats: 0.75, feedback: 0.36, tone: 3200 }: what the `echo` sends of the tracks go into
  tracks   the band (see 5)      sections  the parts (see 6)
  form     the loop, repeated without a seam by the game: 'A A B A'. Its last bar must lead into its first.
  intro    played once before the loop      loop: false   for a jingle that plays once and rings out
  backwards  true: the finished record is played backwards, room and all, over the same bars. Tracks with `forwards` are laid over it as written
  rush     how much faster (and higher) the last lap is, if not the usual semitone: 2 ** (5 / 12) is a third faster and a fourth up
  versions ['funk', 'house']: the song exists more than once, over the same bars, and the game may swap or cross-fade the drums, the
           music and the lead of one for those of another at any moment. The first one is what plays until somebody does. Tracks say which
           they belong to: { inst: 'tuba', version: 'house' }, or several: 'funk house'; without `version` they play in all of them.
           Each version needs drums, music and lead, all about as loud as in the others (the report compares them and every mixture).
           'final' goes with the lead if any of its tracks has a version, otherwise it plays over everything. Every version of a layer
           costs as much memory as the layer itself, so keep the loop near 50 seconds.

--------------------------------------------------------------------------------------------------------------------------------
5. TRACKS (everything is optional except inst or kit)
--------------------------------------------------------------------------------------------------------------------------------
  inst / kit   the instrument (see 9) or the drum kit
  stem         'drums' | 'music' | 'lead' | 'final'. Default: kits go to drums, everything else to music. PUT YOUR TUNES IN 'lead'.
               The game mixes the stems as the race goes: usually everybody plays and the lead holds back by 2 or 3 dB; a boost, a place at
               the front or the last lap bring it forward; in the calmest moments 'music' is alone, so it must make sense by itself.
               'final' only sounds on the last lap, on top of everything else, when the whole song also runs a semitone faster and
               higher by itself. Give it something exciting: an extra percussion part, the hook in double time, a high counter-tune.
               The songs around the races ('title', 'menu', 'flyover', 'results') and the jingles are always played whole and need no 'final'.
  vol          0..2, default 0.8. Instruments are pre-balanced: at 1 each is as loud as a soloist should be. Try lead 1, bass 0.8,
               drums 0.9, chords 0.45, pads 0.35, sparkle 0.4. Half = 6 dB quieter.
  pan          -1 left .. 1 right. Bass, kick and tune near the middle, chords and colours to the sides.
  rev, echo    sends 0..1 (rev has a sensible default for every instrument, echo is 0)
  vel          default velocity 1..127     gate       how much of each written length sounds, 0.05..1.5 (default per instrument)
  oct          shift by octaves            transpose  shift by semitones
  swing        instead of the song's       late       milliseconds behind the beat (negative = ahead)
  human        0 = machine, 1 = normal, 2 = tipsy     strum      ms between the notes of a chord (negative = from the top)
  pump         0..1: ducks on every beat, like dance music under its kick
  fx           added to the instrument's own sound: { hp, lp: Hz; low, mid, high: dB; drive, crush, wah, phaser, chorus, ensemble: 0..1;
               tremolo: [Hz, depth]; vibrato: [Hz, cents]; rotary: 0 slow..1 fast; cab: true (guitar loudspeaker) }
  version      in a song with versions (see 4): the one this track belongs to, or several with spaces between them
  inhale       true: every note is played backwards in its own place, swelling up to where it ends. A band that breathes in instead of out
  forwards     true: in a song that is played backwards (see 4) this track is not

--------------------------------------------------------------------------------------------------------------------------------
6. SECTIONS
--------------------------------------------------------------------------------------------------------------------------------
  bars       its length. A pattern may be shorter and then repeats, but only if it fits a whole number of times (so that a miscounted
             pattern is an error, not a surprise). { notes, poly: true } lets odd lengths run across each other on purpose.
  play       track name -> pattern. Tracks you leave out are silent.
  like       start from another section; then `play` replaces whole tracks (all rows of a kit at once), null silences one
  transpose  semitones for every instrument in this section: a key change      bpm, meter, swing   of its own
A pattern is a string, a list of strings (joined with |), or an object when this section needs something special:
  tune: { notes: 'C5 ...', vel: 70, vol: [0, 1], cut: [300, 8000], pan: [-1, 1], oct: 1, transpose: 2, gate: 0.5 }
        vol (times the track's vol), pan and cut (a low-pass, Hz) take a number, or a list of points spread evenly over the section:
        [0, 1] fades in, [1, 0.6, 1] dips in the middle. Drum rows take vel, vol, pan and cut too: kit: { kick: 'x...', vol: [0.2, 1] }

--------------------------------------------------------------------------------------------------------------------------------
7. HELPERS (they all return pattern strings, so they combine with everything)
--------------------------------------------------------------------------------------------------------------------------------
  motif('D5', 'minor', 'half')    THE ZOOMIES MOTIF, short short long: 5 b7 1' - | 5 b7 b3' - | 2' 1' b7 - | 5 (major: 5 6 1' | 5 6 3' |
          2' 1' 6 | 5). 'beat' = the whole hook in one 4/4 bar (racing!), 'half' = in two bars, 'bar' = in four, 'waltz' = four bars of
          3/4 or 6/8. The first argument is the TONIC that the degrees count from, and the tune lies ABOVE it:
          motif('D4', 'minor', 'bar') is A4 C5 D5 - | A4 C5 F5 - | E5 D5 C5 - | A4 - - -
          Every song hides it somewhere: quote it, bend it, slow it down, give it to the bass.
  deg('D4', "1 b3 5 1' - | ...")  scale degrees to notes: degrees of the MAJOR scale, so write b3 b6 b7 for minor. ' = octave up,
          , = octave down. Holds, rests, lengths and expression work as usual.
  harmony(pattern, 'D minor', -2) the same tune two scale steps lower: a second voice in thirds; -5 = sixths, 7 = an octave higher
  shift(pattern, semitones)       chord symbols move too             rep(4, pattern)   four times
  And plain JavaScript: const riff = '...'; [riff, riff, other, riff] is a perfectly good pattern, `${riff} | %` too.

--------------------------------------------------------------------------------------------------------------------------------
8. LENGTH, LOUDNESS, CHECKING
--------------------------------------------------------------------------------------------------------------------------------
A race lasts two to three minutes. A loop of 60 to 110 seconds with real contrast between its sections is ideal: seconds = bars * quarters
per bar * 60 / bpm. You never manage levels: the finished mix is brought to -16 LUFS and limited, all stems together. Only balance the
tracks against each other. Leave room: chords rarely below C3 (mud), bass E1..C3, tune C4..C6, and not everybody all the time; the game's
own sounds live between 1 and 8 kHz, so a wall of cymbals and sparkle tires. A section that comes back is played a little anew each time.

    node src/audio/check.ts ID                      mistakes, warnings, loudness, balance, wrong-note candidates. A few seconds.
    node src/audio/check.ts ID --read B             every note of section B as text, bar by bar (all sections: --read)
    node src/audio/check.ts ID --notes              tracks, ranges and semitone rubs only: at once, because nothing is rendered
    node src/audio/check.ts ID --wav C:/temp/x.wav  a file to listen to: intro, loop, start of the loop again
    node src/audio/check.ts ID --version house      the same for another version of a song that has several
    node tools/shot.mjs "dev/audio.html?song=ID" out.png --size 1600x1500       the same report and a picture: piano roll, drum lanes
                                                    and spectrogram. &section=B zooms in, &solo=bass,comp shows only those, &final adds
                                                    the last-lap stem
  For people: dev/audio.html plays every song (intensity, last lap, muffle) and every instrument, also from the keyboard.

--------------------------------------------------------------------------------------------------------------------------------
9. INSTRUMENTS (range; 1 = one note at a time, ~ = rings on whatever length you write; outside the range they still play, but strain)
--------------------------------------------------------------------------------------------------------------------------------
  BASS
    uprightBass    E1..G3   1 plucked double bass: woody thump, a growl when played hard. Walking lines.
    bowedBass      E1..D3   1 bowed double bass: dark sustained drones.
    fingerBass     E1..G3   1 electric bass, fingers: round, even, long. Fits everywhere.
    slapBass       E1..G3   1 slapped funk bass; accented notes (!) pop.
    synthBass      C1..C4   1 fat analogue bass with a plucky filter.
    acidBass       C1..C4   1 squelchy resonant bass; accents (!) scream, glides (>) slither.
    subBass        C1..C3   1 pure low weight with just enough harmonics for small speakers.
    reeseBass      C1..C3   1 dark, slowly churning detuned bass for breakbeats.
    fmBass         E1..C4   1 eighties rubber bass: short, funny, precise.
    tuba           E1..F3   1 oom to every pah: round, breathy, comically dignified.
  KEYS
    piano          A1..C7     acoustic piano, felt to forte. Chords, stride, melodies.
    feltPiano      A1..C6     a piano with a blanket on it: intimate, sleepy, close.
    tackPiano      C2..C6     out-of-tune saloon piano with drawing pins in the hammers.
    epiano         E2..E6     electric tine piano: mellow when soft, barks when hit.
    wurli          A2..C6     reed electric piano: nasal, soulful, grittier than epiano.
    clav           C2..C6     percussive funk clavinet; add fx wah for the full strut.
    harpsichord    F2..F6     baroque and slightly smug: two bright choirs of plucked strings.
    organ          C2..C6     jazz drawbar organ through a slow spinning speaker; percussive click.
    gospelOrgan    C2..C6     all stops out, speaker spinning fast: joy.
    pipeOrgan      C2..C6     church organ: grand, breathy, a little haunted.
    accordion      F2..E6     musette accordion with three wheezing reeds.
    harmonica      C4..C7     mouth organ: lonesome bends, hand vibrato.
  MALLETS
    vibraphone     F3..F6   ~ cool metal bars with a slow motor. Night-time melodies and chords.
    marimba        C2..C6   ~ warm rosewood: plump lows, dry highs.
    xylophone      F4..C7   ~ bright, bony, comical. Skeletons and scurrying.
    glockenspiel   G4..C8   ~ tiny steel bars: sparkle on top of a tune.
    celesta        C4..C8   ~ soft bells played from a keyboard: sugar plums, snow, secrets.
    musicBox       C4..C8   ~ plucked steel comb: innocent, slightly out of tune, a bit eerie.
    toyPiano       F3..F6     clanky metal rods in a painted wooden box.
    kalimba        F3..E6   ~ thumb piano: soft plinks from a wooden box.
    steelDrum      C3..C6   ~ steel pan: sunny, round, a bloom after every hit.
    tubularBells   C4..G5   ~ long orchestral chimes for big moments.
    churchBell     C3..C5   ~ a cast bell with its sour minor third: towers, midnight.
    rail           G2..D5     a hammer on a railway rail: a clank with a real note in it. Mines, forges, chain gangs.
    ping           C4..C7   ~ a machine that goes ping: a pure tone, held for a moment, then let go into space.
    cowBells       C4..C6   ~ a herd of tuned cowbells: iron, clanky, homely. Each clapper knocks twice.
    saucepans      D3..D6   ~ a row of saucepans hung up by size and played with two wooden spoons.
  PADS
    glassPad       C3..C6     wet fingers on wine glasses: still, cold, beautiful.
    warmPad        C2..C6     soft analogue bed that fills the room without being noticed.
    airPad         C3..C6     breath and a hint of a chord: fog, deep water, the void.
  PLUCKED
    nylonGuitar    E2..E5     classical guitar: warm fingerpicking, bossa chords.
    steelGuitar    E2..E5     steel-string acoustic: strums, folk, sparkle.
    jazzGuitar     E2..E5     fat archtop with the tone rolled off: velvet chords, single lines.
    surfGuitar     E2..E5     twangy spy guitar: tremolo, attitude. Try space: "spring".
    mutedGuitar    E2..E5     palm-muted electric: tick-tock chug for grooves and stealth.
    funkGuitar     E3..E5     thin, clean, quick: sixteenth-note chicken scratch.
    distGuitar     D2..E5     overdriven rock guitar: power chords (5ths) and riffs.
    ukulele        G3..A5     small, sunny, instantly innocent.
    banjo          D3..G5     plunky, bright, quick to stop. Chases and barnyards.
    jawHarp        E2..E3     a steel tongue between the teeth: boing, on whatever single note it was forged on. Low drones, dry humour.
    mandolin       G3..C6     paired steel strings; {roll} gives the shimmering tremolo.
    harp           C2..G6   ~ concert harp: glissandi, dream sequences, gentle arpeggios.
    koto           G2..D6   ~ Japanese zither: sharp plectrum, singing decay. Scoop and fall suit it.
    shamisen       C3..C6     three snappy strings over a cat-friendly drum skin: percussive, buzzing.
    oud            C2..F5     fretless Arabic lute: dark, woody, ornamented. Slides (>) welcome.
    sitar          C3..C6     buzzing bridge, sympathetic shimmer. Trance, tombs, weirdness.
    pizzicato      C2..C6   ~ plucked string section: tiptoes, mischief, comedy.
  WINDS
    flute          C4..C7   1 concert flute: airy, agile, gentle vibrato.
    whistle        C5..C7   1 somebody whistling with their paws in their pockets.
    tinWhistle     D5..D7   1 Irish whistle: quick, bright, good with grace notes.
    recorder       C4..D7   1 school recorder, played well for once.
    ocarina        A4..F6   1 clay ocarina: round, hollow, a little magic.
    boneFlute      G4..D6   1 five holes in the wing of a vulture: hollow, windy, never quite sure of the note.
    panFlute       G3..G6   1 breathy reeds with a soft pop at the start of each note.
    shakuhachi     D4..D6   1 bamboo flute: wind, silence, a note that arrives from below.
    ney            C4..C6   1 Egyptian reed flute: smoky, ancient, breath first and note second.
    clarinet       D3..C6   1 dark and liquid low down, cheeky high up. Klezmer, swing, cartoons.
    sax            A2..E5   1 smoky tenor saxophone: scoops, falls, late nights.
    oboe           A#3..G6  1 nasal and plaintive; also does snake charmers and duduks.
  BRASS
    trumpet        E3..C6   1 open trumpet: fanfares, shouts, bright tunes.
    mutedTrumpet   E3..D6   1 Harmon-muted trumpet: thin, sly, looks over its shoulder. The cat burglar.
    trombone       E2..A4   1 slides (>), falls and wobbles; noble or ridiculous as required.
    horn           A2..F5     French horn: heroic from a distance, soft pads up close.
    brass          C3..C6     three-piece section: stabs, swells, big-band punctuation.
    bigBrass       C2..C4   1 trombones with a tuba an octave below: a building walking. Riffs in single notes.
  STRINGS
    strings        C2..C7     string section: sustained chords, sweeping lines.
    spiccato       C2..C6     short bouncing bows: urgency, chases, clockwork.
    tremoloStrings C2..C7     shivering bows: suspense, midnight, something under the bed.
    violin         G3..E7   1 solo violin or fiddle: lyrical slow, reckless fast.
    cello          C2..E5   1 solo cello: a warm voice telling you something important.
  VOICES
    choir          C3..C6     mixed choir singing "aah": awe, cathedrals, victory.
    choirOoh       C3..C6     the same choir with round lips: "ooh". Soft wonder.
    screamers      F4..C6     a small choir screaming politely: swoops up to the note, holds it properly, runs away downwards.
    meow           A3..C6     a cat singing "meow" on every note. Short notes say "mew", slurred ones slide. Use sparingly, or do
                               not.
    meowChoir      C3..C6     four cats per note, almost in tune: carols on the garden wall.
    cuica          A3..A5   1 the drum that is rubbed until it sounds like a monkey. Short (^) = muted grunt, longer = "hoo", held =
                               a laugh, loud (!) = squeaks; slides (>) welcome. It belongs to the drums: stem: 'drums'.
    baritone       F2..B4   1 Lord Nosfuratu, an operatic baritone who is a cat: "mi-a-ooo" on long notes, "ma" on short ones, legato
                               when slurred (_). Accents growl.
    catsune        A3..A5   1 Catsune Myew, number 09, the singing nekomata: bright, tireless, a little robotic. Give her `words`:
                               { notes: 'A4 B4 D5 -', words: 'ha shi re' }, one romaji syllable per note (bar lines are optional and
                               then counted). nya kyo tsu ppo (stops the note before short), kan (ends in an n), n alone, nyao, mew,
                               and - to stay on a vowel. Vowels land on the beat, consonants before it. She also sings in English:
                               words: english('race you home'), with the words that english.ts has been taught. For a doubled take give a
                               second track the same part, with human: 2 and a pan of its own.
  LEADS
    superSaw       C3..C6     seven saws in formation: neon, speed, hands in the air.
    sawLead        C3..C6   1 singing analogue lead with vibrato; glides well (>).
    squareLead     C3..C7   1 hollow, friendly synth lead: toys, puzzles, daydreams.
    softLead       C3..C7   1 almost a sine: smooth, liquid, hums the tune.
    theremin       C3..C6   1 spooky sliding wail: ghosts, flying saucers, 3 AM.
    etherphone     C3..C6   1 the theremin again, played by somebody who can: sings like cello and soprano at once. Slide (>).
    fmPluck        C3..C7   ~ glassy digital pluck: arpeggios that twinkle and bounce.
    synthPluck     C2..C6     short filtered saw: the workhorse of electronic arpeggios.
    synthBrass     C2..C6     big analogue brass: heroic eighties sunsets.
  CHIP
    chipSquare     C3..C7     square wave: the hero of 1985.
    chipPulse      C3..C7     25% pulse: brighter, for leads and echoes.
    chipThin       C3..C7     12.5% pulse: nasal, for arpeggios.
    chipTri        C2..C6     gritty four-bit triangle: chip basslines (C2..C4) and flutes (C5 up).
  EFFECTS
    scratch        C3..C6   1 a paw on the record: every note is one push and pull. Short ones (^) say wik, eighths say wicka.
    riser          C4..C8     noise that climbs to the written note and stops dead: write one bar, land on the next.
    downer         C4..C8     the opposite: noise that starts at the written note and sinks away over its length.
    windHowl       C3..C6     wind singing the written note through a gap in the window.
    boom           C1..C3   ~ a huge soft sub drop that falls to the written note: the floor disappears.
    drill          C5..C7   1 a dentist's drill down the corridor: spins up to the written note, runs down afterwards. In tune, alas.
    thunder        C1..C4   ~ the note says how near (C1 behind the hills, C4 in the chimney), the length how long it rolls.
  KITS
    brush          jazz trio, brushes: swish, soft taps, dark ride, feathered kick. Play the swish under everything.
    funk           tight and dry: snappy snare, short kick, crisp hats, ghost notes welcome.
    rock           big room: heavy kick, cracking snare, washy cymbals. Chases and finales.
    electro        drum machine: booming kick, snappy clap-snare, ticking hats, laser toms.
    breaks         a dusty sampled breakbeat: crunchy, compressed, best chopped into busy sixteenths.
    toy            cardboard boxes, rice shakers, paper bags and one tin can. Small, dry, adorable.
    kitchen        the cupboard at breakfast: pots, lids, mugs, wooden spoons and a drawer of cutlery.
    taiko          Japanese drums: kick = o-daiko, snare = shime, rim = stick on wood, toms = nagado, clap = wooden clappers, hat =
                   small hand cymbal.
    hands          hand drums of the world: kick = darbuka "dum", snare = "tek", rim = "ka", hat = riq jingles, toms = frame drums,
                   congas and bongos.
    orchestra      concert percussion: kick = grand bass drum, toms = timpani-like, snare = field drum, crash = clashed cymbals,
                   roll.
    chip           console noise channel and triangle thumps from 1985.
    porch          the old west from a rocking chair: kick = boot heel, snare = saddle slap, woodH woodL = hooves, hat = spur, clap = a tail
                   that cracks like a whip, swish = the tail winding up (write it an eighth earlier), cow = anvil.
    rain           weather that can keep time: hat = drop on the sill, ohat = in a puddle, phat = on an umbrella, toms = into buckets,
                   cow = on a dustbin lid, shaker = gust, swish = a taxi through a puddle, crash = thunder.
    logs           the first band in the world, in D flat: kick = hollow trunk, snare = stone on stone, tomL tomM tomH woodL woodH = slit logs
                   on Db3 Ab3 Db4 F4 Ab4, hat ohat = shells, clap = thigh, crash = the cave objects.
    colossus       fifty feet of kitten downtown: kick = a paw, snare = a parked car, hat = every window in the street, toms = water tanks,
                   crash = a tower block, tipped off the edge.
    clinic         a vet's office after hours: kick = the boiler, snare = steel door, hat = dripping tap, ohat = steam, rim = biro,
                   clap = rubber glove, toms = pipes, bell = reception, cow = squeaky mouse, swish = something dragged along the floor,
                   crash = a tray of instruments.
================================================================================================================================
*/
import { SR, Noise, bendBuffer, db, fades, midiHz, peak } from './dsp.ts';
import { SPACES, applyFx, echo, master, reverb, ride, type FxSpec, type SpaceName, type Spans } from './fx.ts';
import { INSTRUMENTS, LEVEL, instrument, type Instrument, type InstrumentName } from './synth.ts';
import { KITS, PIECES, STAGE, renderHit, type Kit, type KitName, type Piece } from './drums.ts';
import { syllable } from './singer.ts';
import { SCALE_NAMES, className, closest, degree, inKey, noteName, parseChord, parseKey, parseNote, pitchClass, voice, type Voicing } from './theory.ts';

export type Stem = 'drums' | 'music' | 'lead' | 'final';
export const STEMS: Stem[] = ['drums', 'music', 'lead', 'final'];

type Points = number | number[];
interface Extras { vel?: number; vol?: Points; pan?: Points; cut?: Points }
export interface NotePart extends Extras { notes: string | string[]; oct?: number; transpose?: number; gate?: number; poly?: boolean; words?: string | string[] }
export type DrumPart = Partial<Record<Piece, string | string[]>> & Extras & { poly?: boolean };
export type Part = string | string[] | NotePart | DrumPart;

export interface TrackSpec {
  inst?: InstrumentName; kit?: KitName;
  stem?: Stem;
  vol?: number; pan?: number; rev?: number; echo?: number;
  vel?: number; gate?: number; oct?: number; transpose?: number;
  swing?: number; late?: number; human?: number; strum?: number; pump?: number;
  voicing?: Voicing; range?: string;
  arp?: { rate?: 4 | 8 | '8t' | 16 | '16t' | 32; mode?: 'up' | 'down' | 'updown' | 'random'; octaves?: number };
  fx?: FxSpec;
  version?: string;
  inhale?: boolean; forwards?: boolean;
}
export interface SectionSpec<T extends string = string> { bars: number; like?: string; play?: { [K in T]?: Part | null }; bpm?: number; meter?: string; swing?: number; transpose?: number }
export interface SongSpec<T extends string = string> {
  id: string; title: string;
  bpm: number; meter?: string; swing?: number; swingOn?: 8 | 16; key?: string;
  space?: SpaceName | 'dry'; reverb?: number; // reverb: 0..2, how wet the room is (default 1)
  echo?: { beats?: number; feedback?: number; tone?: number };
  tracks: Record<T, TrackSpec>;
  sections: Record<string, SectionSpec<NoInfer<T>>>;
  intro?: string; form: string;
  loop?: boolean; // false for jingles that play once
  versions?: string[]; rush?: number; backwards?: boolean;
}
export interface SongDef { id: string; title: string; build(): Score }

// ------------------------------------------------------------------------------------------------- compiled songs

export interface PlayedNote { t: number; dur: number; midi: number; vel: number; slur: boolean; from?: number; tech: string[]; gate: number; auto?: boolean; word?: string }
export interface PlayedHit { t: number; piece: Piece; vel: number }
interface Automation { t0: number; t1: number; vol?: number[]; pan?: number[]; cut?: number[] }
export interface CompiledTrack { name: string; spec: TrackSpec; stem: Stem; notes: PlayedNote[]; hits: PlayedHit[]; autos: Automation[] }
export interface Score {
  id: string; title: string; bpm: number;
  introSec: number; loopSec: number; loop: boolean;
  bars: { t: number; beats: number; label: string; section?: string }[]; // beats: quarters in the bar
  tracks: CompiledTrack[];
  space: SpaceName | 'dry'; reverb: number; echo: { time: number; feedback: number; tone: number };
  key?: { tonic: number; steps: number[]; name: string };
  warnings: string[];
  swing?: number; swingOn?: 8 | 16;
  versions?: string[]; split?: Stem[]; rush?: number; backwards?: boolean; // split: see splitOf, once versionOf has been here
}

/** Declares a song. The work (and every check) happens in `build()`. */
export function song<T extends string>(spec: SongSpec<T>): SongDef {
  return { id: spec.id, title: spec.title, build: () => compile(spec as unknown as SongSpec) };
}

// ------------------------------------------------------------------------------------------------ pattern parser

interface Tok { kind: 'note' | 'rest' | 'hold' | 'again' | 'group'; midi?: number[]; chord?: string; mods: Mods; len?: number; kids?: Tok[]; src: string }
interface Mods { accent: number; ghost: boolean; short: boolean; long: boolean; vel?: number; tech: string[]; glide: boolean; grace: number[] }
interface Ev { at: number; len: number; midi: number[]; mods: Mods; hold?: boolean; vel?: number }

const TECH = ['scoop', 'fall', 'doit', 'vib', 'shake', 'roll', 'trill', 'trill1', 'trill2', 'gliss', 'mute', 'up'];
const STEP_BEATS = [4, 3, 2, 1.5, 1, 0.75, 0.5, 1 / 3, 0.25, 1 / 6, 0.125, 1 / 12]; // what one step of a grid bar may last, in quarters
const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-4;
const noMods = (): Mods => ({ accent: 0, ghost: false, short: false, long: false, tech: [], glide: false, grace: [] });

class PatternError extends Error {}
const bad = (msg: string): never => { throw new PatternError(msg); };

function parseLen(s: string): number {
  let sum = 0;
  for (const part of s.split('+')) {
    const m = /^(\d+)(t?)(\.*)$/.exec(part);
    if (!m || ![1, 2, 4, 8, 16, 32, 64].includes(Number(m[1])) || m[3].length > 2) return bad(`":${s}" is not a length. Use 1 2 4 8 16 32, with t for triplets, . for dotted, + to add: 4  8.  8t  4+16`);
    sum += (4 / Number(m[1])) * (m[2] ? 2 / 3 : 1) * (m[3].length === 1 ? 1.5 : m[3].length === 2 ? 1.75 : 1);
  }
  return sum;
}

function toNote(s: string): number {
  const n = parseNote(s);
  if (n !== undefined) return n;
  if (/^[A-G][#b]?$/.test(s)) return bad(`"${s}" has no octave. Write ${s}4 (middle C is C4), or *${s} for a chord`);
  if (/^[a-g][#b]?\d?$/.test(s)) return bad(`"${s}": note names are capital letters, such as ${s[0].toUpperCase()}${s.slice(1) || '4'}`);
  if (s.includes(',')) return bad(`"${s}": no commas, tokens are separated by spaces`);
  if (/^([A-G][#b]?\d){2,}$/.test(s)) return bad(`"${s}": notes that sound together are joined with +, such as ${s.match(/[A-G][#b]?\d/g)!.join('+')}`);
  if (/^[A-G]/.test(s) && typeof parseChord(s) !== 'string') return bad(`"${s}" is not a note. Chord symbols start with a star: *${s}`);
  if (/^[A-G]..?\d$/.test(s)) return bad(`"${s}" is not a note. Accidentals are a single # or b`);
  return bad(`"${s}" is not a note, a chord (*Dm7), a rest (.), a hold (-), = or %`);
}

/** Splits one bar into tokens, respecting [groups] and (grace notes). */
function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < src.length) {
    if (/\s/.test(src[i])) { i++; continue; }
    const from = i;
    if (src[i] === '[') {
      let depth = 0, j = i;
      for (; j < src.length; j++) { if (src[j] === '[') depth++; else if (src[j] === ']' && --depth === 0) break; }
      if (j >= src.length) bad(`a [ is never closed in "${src.trim()}"`);
      const kids = tokenize(src.slice(i + 1, j));
      if (!kids.length) bad('an empty [ ]');
      if (kids.some((k) => k.len !== undefined)) bad('lengths (:8) are not allowed inside [ ]: the group shares its time equally');
      i = j + 1;
      let len: number | undefined;
      const m = /^:([^\s\]]+)/.exec(src.slice(i));
      if (m) { len = parseLen(m[1]); i += m[0].length; }
      else if (i < src.length && !/\s/.test(src[i])) bad(`put a space after ] in "${src.trim()}"`);
      out.push({ kind: 'group', kids, mods: noMods(), len, src: src.slice(from, i) });
      continue;
    }
    if (src[i] === ']') bad(`a ] without a [ in "${src.trim()}"`);
    const mods = noMods();
    if (src[i] === '(') {
      const j = src.indexOf(')', i);
      if (j < 0) bad(`a ( is never closed in "${src.trim()}"`);
      mods.grace = src.slice(i + 1, j).trim().split(/\s+/).map(toNote);
      i = j + 1;
      if (i >= src.length || /\s/.test(src[i])) bad('grace notes must touch the note they lead to: (D5)E5');
    }
    let j = i, brace = 0;
    while (j < src.length && (brace || !/[\s[\]]/.test(src[j]))) { if (src[j] === '{') brace++; if (src[j] === '}') brace--; j++; }
    let word = src.slice(i, j);
    i = j;
    const tok: Tok = { kind: 'note', mods, src: src.slice(from, i) };
    const colon = word.indexOf(':');
    if (colon >= 0) { const m = /^([^!?^_~@{]*)(.*)$/.exec(word.slice(colon + 1))!; tok.len = parseLen(m[1]); word = word.slice(0, colon) + m[2]; } // C5!:4 and C5:4! mean the same
    if (word.startsWith('>')) { mods.glide = true; word = word.slice(1); }
    const m = /^([^!?^_~@{]*)(.*)$/.exec(word)!;
    let rest = m[2];
    while (rest) {
      const k = /^(!+|\?|\^|_|~|@(\d+(?:\.\d+)?)|\{([^}]*)\})/.exec(rest);
      if (!k) { bad(`cannot read "${rest}" in "${tok.src}"`); break; }
      if (k[1][0] === '!') mods.accent += k[1].length;
      else if (k[1] === '?') mods.ghost = true;
      else if (k[1] === '^') mods.short = true;
      else if (k[1] === '_' || k[1] === '~') mods.long = true;
      else if (k[2] !== undefined) { const v = Number(k[2]); if (!Number.isInteger(v) || v < 1 || v > 127) bad(`"@${k[2]}": velocity is a whole number from 1 to 127`); mods.vel = v; }
      else for (const t of k[3].split(',').map((x) => x.trim())) { if (!TECH.includes(t)) bad(`{${t}} is unknown. Did you mean {${closest(t, TECH)}}? Known: ${TECH.join(' ')}`); mods.tech.push(t); }
      rest = rest.slice(k[0].length);
    }
    const body = m[1];
    if (body === '.' || body === 'r' || body === 'R') tok.kind = 'rest';
    else if (body === '-') tok.kind = 'hold';
    else if (body === '=') tok.kind = 'again';
    else if (body.startsWith('*')) { const c = parseChord(body.slice(1)); if (typeof c === 'string') bad(c); tok.chord = body.slice(1); }
    else if (body === 'x' || body === 'X') bad('"x" is a drum hit; this track plays an instrument, so write notes');
    else if (body === '') bad(`cannot read "${tok.src}"`);
    else tok.midi = body.split('+').map(toNote);
    if ((tok.kind === 'rest' || tok.kind === 'hold') && (m[2] || mods.glide || mods.grace.length)) bad(`"${tok.src}": a rest or hold cannot carry expression`);
    out.push(tok);
  }
  return out;
}

const pct = (n: number): string => String(Math.round(n * 100) / 100);

/** Lays the tokens of one bar out in time. */
function layBar(toks: Tok[], beats: number, src: string): { tok: Tok; at: number; len: number }[] {
  const out: { tok: Tok; at: number; len: number }[] = [];
  const place = (list: Tok[], at: number, step: number): void => list.forEach((t, i) => { if (t.kind === 'group') place(t.kids!, at + i * step, step / t.kids!.length); else out.push({ tok: t, at: at + i * step, len: step }); });
  if (toks.some((t) => t.len !== undefined)) {
    let at = 0, len = toks[0].len;
    if (len === undefined) bad(`the first token of a timed bar needs a length, e.g. "${toks[0].src}:4", in "${src}"`);
    for (const t of toks) {
      len = t.len ?? len!;
      if (t.kind === 'group') place(t.kids!, at, len / t.kids!.length); else out.push({ tok: t, at, len });
      at += len;
    }
    if (!near(at, beats)) bad(`the lengths add up to ${pct(at)} beats but the bar has ${pct(beats)} (${at < beats ? pct(beats - at) + ' missing' : pct(at - beats) + ' too many'}): "${src}"`);
    return out;
  }
  const step = beats / toks.length;
  if (toks.length > 1 && !STEP_BEATS.some((s) => near(s, step))) {
    const ok = STEP_BEATS.map((s) => beats / s).filter((n) => near(n, Math.round(n)) && n >= 1).map(Math.round);
    bad(`${toks.length} tokens do not divide a ${pct(beats)}-beat bar evenly. Use ${[...new Set([1, ...ok])].sort((a, b) => a - b).join(', ')} tokens, [groups] for triplets, or lengths like E5:8. You wrote: "${src}"`);
  }
  place(toks, 0, step);
  return out;
}

const splitBars = (text: string | string[]): string[] => {
  const all = (Array.isArray(text) ? text.join(' | ') : text).split('|').map((s) => s.trim());
  while (all.length && all[0] === '') all.shift();
  while (all.length && all[all.length - 1] === '') all.pop();
  return all;
};

/** A whole pattern to events in beats from its start. */
function parsePattern(text: string | string[], beats: number, where: string, errors: string[], voiceChord: (sym: string) => number[]): { bars: number; events: Ev[] } {
  const bars = splitBars(text), events: Ev[] = [];
  let last: Ev | undefined, open = false, prev: ReturnType<typeof layBar> = [];
  bars.forEach((src, b) => {
    try {
      let laid: ReturnType<typeof layBar>;
      if (src === '%') { if (!b) bad('% repeats the previous bar, but this is the first one'); laid = prev; }
      else if (src === '') { laid = []; bad('empty bar: write . for a silent one'); }
      else laid = layBar(tokenize(src), beats, src);
      prev = laid;
      for (const { tok, at, len } of laid) {
        const t = b * beats + at;
        if (tok.kind === 'rest') { open = false; continue; }
        if (tok.kind === 'hold') {
          if (!open || !last) bad(b === 0 && at === 0 ? '- at the very start has nothing to hold' : `- after a rest has nothing to hold: "${src}"`);
          last!.len += len; continue;
        }
        if (tok.kind === 'again' && !last) bad('= repeats the previous note, but there is none yet');
        const midi = tok.kind === 'again' ? last!.midi : tok.chord !== undefined ? voiceChord(tok.chord) : tok.midi!;
        last = { at: t, len, midi, mods: tok.mods }; open = true;
        events.push(last);
      }
    } catch (e) {
      if (!(e instanceof PatternError)) throw e;
      errors.push(`${where}, bar ${b + 1}: ${e.message}`);
    }
  });
  return { bars: bars.length, events };
}

/** Deals the syllables of a singer's `words` out to the notes, one each. With bar lines in the words every bar is counted by itself. */
function spell(text: string | string[], events: Ev[], total: number, beats: number, where: string, errors: string[]): Map<Ev, string> {
  const bars = splitBars(text), out = new Map<Ev, string>();
  if (bars.length > 1 && bars.length !== total) errors.push(`${where}: the words have ${bars.length} bars, but the notes have ${total}`);
  bars.forEach((bar, b) => {
    const list = bar.split(/\s+/).filter((w) => w && w !== '.'), notes = bars.length > 1 ? events.filter((e) => Math.floor(e.at / beats + 1e-6) === b) : events;
    if (list.length !== notes.length) errors.push(`${where}, bar ${b + 1}: ${list.length} syllables for ${notes.length} notes: "${bar}"`);
    list.forEach((w, i) => { if (w !== '-' && !syllable(w)) errors.push(`${where}, bar ${b + 1}: nobody can sing "${w}". Write romaji syllables such as ka shi tsu nya kyo n ppo kan, or - to stay on a vowel (en: is English, and SAYS in english.ts has to know the word)`); if (notes[i]) out.set(notes[i], w); });
  });
  return out;
}

/** One row of a drum part. */
function parseRow(text: string | string[], beats: number, where: string, errors: string[]): { bars: number; hits: { at: number; len: number; vel: number; kind: string }[] } {
  const bars = splitBars(text), hits: { at: number; len: number; vel: number; kind: string }[] = [];
  type Cell = string | Cell[];
  let prev: { at: number; len: number; vel: number; kind: string }[] = [];
  const read = (s: string): Cell[] => {
    const stack: Cell[][] = [[]];
    for (const c of s.replace(/\s+/g, '')) {
      if (c === '[') stack.push([]);
      else if (c === ']') { const g = stack.pop()!; if (!stack.length || !g.length) bad(`unbalanced [ ] in "${s}"`); stack[stack.length - 1].push(g); }
      else if (/[xXo.\-1-9fr]/.test(c)) stack[stack.length - 1].push(c);
      else bad(`"${c}" is not a drum step. Use x X o . - 1..9 f r [ ]: "${s}"${/[A-G]\d/.test(s) ? ' (are these notes? A kit track takes rows of hits)' : ''}`);
    }
    if (stack.length !== 1) bad(`unbalanced [ ] in "${s}"`);
    return stack[0];
  };
  bars.forEach((src, b) => {
    try {
      let bar: typeof prev = [];
      if (src === '%') { if (!b) bad('% repeats the previous bar, but this is the first one'); bar = prev; }
      else {
        const cells = read(src), step = beats / cells.length;
        if (!cells.length) bad('empty bar: write . for a silent one');
        if (cells.length > 1 && !STEP_BEATS.some((s) => near(s, step))) {
          const ok = STEP_BEATS.map((s) => beats / s).filter((n) => near(n, Math.round(n)) && n >= 1).map(Math.round);
          bad(`${cells.length} steps do not divide a ${pct(beats)}-beat bar evenly (use ${[...new Set([1, ...ok])].sort((x, y) => x - y).join(', ')}): "${src}"`);
        }
        const put = (list: Cell[], at: number, st: number): void => list.forEach((c, i) => {
          if (Array.isArray(c)) put(c, at + i * st, st / c.length);
          else if (c !== '.' && c !== '-') bar.push({ at: at + i * st, len: st, vel: c === 'X' ? 1.28 : c === 'o' ? 0.42 : /[1-9]/.test(c) ? Number(c) / 7 : 1, kind: c });
        });
        put(cells, 0, step);
      }
      prev = bar;
      for (const h of bar) hits.push({ ...h, at: h.at + b * beats });
    } catch (e) {
      if (!(e instanceof PatternError)) throw e;
      errors.push(`${where}, bar ${b + 1}: ${e.message}`);
    }
  });
  return { bars: bars.length, hits };
}

// ------------------------------------------------------------------------------------------------------ compiler

/** Moves off-beats later. Triplets and anything else that is not on the straight grid stay where they are. */
function swingTo(p: number, s: number, unit: number): number {
  const q = p / unit, k = Math.floor(q + 1e-6), f = q - k;
  if (f < 1e-4 || (near(f * 3, Math.round(f * 3)) || near(f * 6, Math.round(f * 6)) && !near(f, 0.5))) return p;
  return (k + (f < 0.5 ? f * 2 * s : s + (f - 0.5) * 2 * (1 - s))) * unit;
}

const TRACK_KEYS = ['inst', 'kit', 'stem', 'vol', 'pan', 'rev', 'echo', 'vel', 'gate', 'oct', 'transpose', 'swing', 'late', 'human', 'strum', 'pump', 'voicing', 'range', 'arp', 'fx', 'version', 'inhale', 'forwards'];
const FX_KEYS = ['body', 'hp', 'lp', 'low', 'mid', 'high', 'drive', 'cab', 'crush', 'wah', 'phaser', 'chorus', 'ensemble', 'vibrato', 'tremolo', 'rotary'];
const EXTRA_KEYS = ['vel', 'vol', 'pan', 'cut', 'poly'];
const SONG_KEYS = ['id', 'title', 'bpm', 'meter', 'swing', 'swingOn', 'key', 'space', 'reverb', 'echo', 'tracks', 'sections', 'intro', 'form', 'loop', 'versions', 'rush', 'backwards'];
const SECTION_KEYS = ['bars', 'like', 'play', 'bpm', 'meter', 'swing', 'transpose'];
const hash = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

const namesOf = (s: string | undefined): string[] => (s ?? '').trim().split(/[\s,]+/).filter(Boolean);

/** Which stems of a song exist once for each version. */
export const splitOf = (score: Score): Stem[] => score.split ?? STEMS.filter((s) => score.tracks.some((t) => t.stem === s && t.spec.version));
/** One version of a song (the first, unless you name another): an ordinary score that only has the tracks playing in it. Songs without versions come back as they are. */
export function versionOf(score: Score, name = score.versions?.[0]): Score {
  const all = score.versions;
  if (!all) return score;
  if (!name || !all.includes(name)) throw new Error(`song "${score.id}" has no version "${name}". It has: ${all.join(' ')}`);
  const split = splitOf(score); // a stem that is the same everywhere is only rendered with the first version
  return { ...score, split, tracks: score.tracks.filter((t) => (t.spec.version ? namesOf(t.spec.version).includes(name) : name === all[0] || split.includes(t.stem))) };
}

/** What the band brings to a Backside instead of its daytime instruments, where the notes fit. */
const EVENING: Partial<Record<InstrumentName, InstrumentName>> = {
  trumpet: 'mutedTrumpet', piano: 'feltPiano', tackPiano: 'feltPiano', glockenspiel: 'musicBox', celesta: 'musicBox', toyPiano: 'musicBox', xylophone: 'marimba', ukulele: 'nylonGuitar', steelGuitar: 'nylonGuitar',
  organ: 'pipeOrgan', gospelOrgan: 'organ', calliope: 'coldCalliope', flute: 'ney', violin: 'cello', squareLead: 'softLead', warmPad: 'airPad', choir: 'choirOoh', brass: 'horn', harpsichord: 'oud',
};
/** How late it has got: `tempo` as a share of the daytime's, semitones `down`, and the tracks that keep their instruments and their treble ('all': nobody closes the lid). */
export interface Late { title?: string; tempo?: number; down?: number; awake?: string[] | 'all' }
/** The same song when it has got late: slower, a minor third down, with the treble turned off and the lid closed. That is how a Backside sounds that has no song of its own; how to write one is in arrange.ts. */
export function afterDark(day: SongDef, id: string, o: Late = {}): SongDef {
  const title = o.title ?? `${day.title} (Backside)`, k = 1 / (o.tempo ?? 0.88), down = -(o.down ?? 3), open = o.awake === 'all', build = (): Score => {
    const s = day.build(), tracks = s.tracks.map((t): CompiledTrack => {
      const name = t.spec.inst, had = name && (INSTRUMENTS[name] as Instrument), low = had?.family === 'bass' ? parseNote(had.lo)! - 2 : 0, awake = o.awake === 'all' || !!o.awake?.includes(t.name); // what a bass cannot reach any more it plays an octave higher
      const move = (m: number): number => (m + down < low ? m + down + 12 : m + down), notes = t.notes.map((n) => ({ ...n, t: n.t * k, dur: n.dur * k, midi: move(n.midi), ...(n.from !== undefined && { from: move(n.from) }) }));
      const other = awake ? undefined : name && EVENING[name], I = other && (INSTRUMENTS[other] as Instrument), fits = I && (!I.mono || had!.mono) && notes.every((n) => n.midi >= parseNote(I.lo)! && n.midi <= parseNote(I.hi)!);
      const fx: FxSpec = { ...t.spec.fx, high: (t.spec.fx?.high ?? 0) - (t.spec.kit ? 5 : 6), mid: (t.spec.fx?.mid ?? 0) - 1.5 };
      return { ...t, spec: awake ? t.spec : { ...t.spec, ...(fits && { inst: other }), fx }, notes, hits: t.hits.map((h) => ({ ...h, t: h.t * k })), autos: t.autos.map((a) => ({ ...a, t0: a.t0 * k, t1: a.t1 * k })) };
    });
    const tonic = s.key && (s.key.tonic + down + 12) % 12;
    return { ...s, id, title, bpm: s.bpm / k, introSec: s.introSec * k, loopSec: s.loopSec * k, bars: s.bars.map((b) => ({ ...b, t: b.t * k })), tracks, reverb: Math.min(2, s.reverb * (open ? 1 : 1.4)), echo: { ...s.echo, time: s.echo.time * k, tone: s.echo.tone * (open ? 1 : 0.7) },
      ...(s.key && { key: { ...s.key, tonic: ((tonic! % 12) + 12) % 12, name: down === 0 ? s.key.name : `${s.key.name}, ${down === -3 ? 'a minor third down' : `${Math.abs(down)} semitones ${down < 0 ? 'down' : 'up'}`}` } }) };
  };
  return { id, title, build };
}

export function compile(spec: SongSpec): Score {
  const errors: string[] = [], warnings: string[] = [], name = `song "${spec.id}"`;
  const check = (ok: boolean, msg: string): void => { if (!ok) errors.push(msg); };
  const range = (v: number | undefined, lo: number, hi: number, what: string): void => check(v === undefined || (typeof v === 'number' && v >= lo && v <= hi), `${what} is ${typeof v === 'string' ? `"${v}"` : v}, but must be a number from ${lo} to ${hi}`);
  const points = (p: Points | undefined, lo: number, hi: number, what: string): void => { for (const v of p === undefined ? [] : Array.isArray(p) ? p : [p]) range(v, lo, hi, what); };
  const options = (o: object, known: string[], where: string): void => { for (const k of Object.keys(o)) check(known.includes(k), `${where}unknown option "${k}". Did you mean "${closest(k, known)}"? Known: ${known.join(' ')}`); };
  /** Quarters in a bar. */
  const beatsOf = (meter: string, where = ''): number => { const m = /^(\d+)\/(2|4|8|16)$/.exec(meter); check(!!m && Number(m[1]) > 0, `${where}meter "${meter}" should look like 4/4, 3/4 or 6/8`); return m && Number(m[1]) > 0 ? (Number(m[1]) * 4) / Number(m[2]) : 4; };

  options(spec, SONG_KEYS, '');
  const songBeats = beatsOf(spec.meter ?? '4/4');
  check(spec.swingOn === undefined || spec.swingOn === 8 || spec.swingOn === 16, 'swingOn must be 8 or 16');
  range(spec.echo?.beats, 0.05, 4, 'echo: beats'); range(spec.echo?.feedback, 0, 0.85, 'echo: feedback'); range(spec.echo?.tone, 200, 16000, 'echo: tone');
  range(spec.bpm, 30, 300, 'bpm'); range(spec.swing, 0.5, 0.75, 'swing (0.5 = straight, 0.667 = triplets)'); range(spec.reverb, 0, 2, 'reverb');
  const key = spec.key ? parseKey(spec.key) : undefined;
  check(!spec.key || !!key, `key "${spec.key}" should look like "D minor". Scales: ${SCALE_NAMES.join(' ')}`);
  check(spec.space === undefined || spec.space === 'dry' || spec.space in SPACES, `space "${spec.space}" is unknown. Known: dry ${Object.keys(SPACES).join(' ')}`);

  const tracks = new Map<string, CompiledTrack>();
  for (const [tn, t] of Object.entries(spec.tracks)) {
    const where = `track "${tn}"`;
    for (const k of Object.keys(t)) check(TRACK_KEYS.includes(k), `${where}: unknown option "${k}". Did you mean "${closest(k, TRACK_KEYS)}"?`);
    for (const k of Object.keys(t.fx ?? {})) check(FX_KEYS.includes(k), `${where}: unknown effect "${k}". Known: ${FX_KEYS.join(' ')}`);
    check((t.inst === undefined) !== (t.kit === undefined), `${where} needs either inst or kit`);
    if (t.inst !== undefined) check(!!instrument(t.inst), `${where}: there is no instrument "${t.inst}". Did you mean "${closest(t.inst, Object.keys(INSTRUMENTS))}"? All: ${Object.keys(INSTRUMENTS).join(' ')}`);
    if (t.kit !== undefined) check(t.kit in KITS, `${where}: there is no kit "${t.kit}". Known: ${Object.keys(KITS).join(' ')}`);
    check(t.stem === undefined || STEMS.includes(t.stem), `${where}: stem "${t.stem}" must be one of ${STEMS.join(' ')}`);
    range(t.vol, 0, 2, `${where}: vol`); range(t.pan, -1, 1, `${where}: pan`); range(t.rev, 0, 1, `${where}: rev`); range(t.echo, 0, 1, `${where}: echo`);
    range(t.vel, 1, 127, `${where}: vel`); range(t.gate, 0.05, 1.5, `${where}: gate`); range(t.swing, 0.5, 0.75, `${where}: swing`); range(t.oct, -4, 4, `${where}: oct`); range(t.transpose, -24, 24, `${where}: transpose`); range(t.late, -80, 80, `${where}: late`); range(t.human, 0, 3, `${where}: human`); range(t.strum, -200, 200, `${where}: strum`); range(t.pump, 0, 1, `${where}: pump`);
    if (t.range !== undefined) { const p = t.range.trim().split(/\s+/).map(parseNote); check(p.length === 2 && p.every((x) => x !== undefined) && p[1]! - p[0]! >= 11, `${where}: range should be two notes at least an octave apart, such as 'C3 C5'`); }
    check(t.voicing === undefined || ['close', 'open', 'rootless', 'shell', 'triad', 'power'].includes(t.voicing), `${where}: voicing "${t.voicing}" is unknown`);
    if (t.arp) { check(t.arp.rate === undefined || [4, 8, '8t', 16, '16t', 32].includes(t.arp.rate), `${where}: arp rate must be 4, 8, '8t', 16, '16t' or 32`); check(t.arp.mode === undefined || ['up', 'down', 'updown', 'random'].includes(t.arp.mode), `${where}: arp mode must be up, down, updown or random`); }
    for (const v of namesOf(t.version)) check(!!spec.versions?.includes(v), `${where}: version "${v}" is not one of the song's versions: ${spec.versions?.join(' ') ?? 'it has none'}`);
    tracks.set(tn, { name: tn, spec: t, stem: t.stem ?? (t.kit !== undefined ? 'drums' : 'music'), notes: [], hits: [], autos: [] });
  }

  range(spec.rush, 1, 1.5, 'rush');
  for (const v of spec.versions ?? []) {
    check(/^\w+$/.test(v) && v !== 'next', `version "${v}" should be one word, and not "next"`);
    for (const s of ['drums', 'music', 'lead']) check([...tracks.values()].some((t) => t.stem === s && namesOf(t.spec.version).includes(v)), `version "${v}" has no track of its own in the stem "${s}"`);
  }

  // which sections, in which order
  const names = namesOf;
  const order = [...names(spec.intro).map((s) => ({ s, intro: true })), ...names(spec.form).map((s) => ({ s, intro: false }))];
  check(names(spec.form).length > 0, `form is empty: list the sections of the loop, e.g. form: 'A A B A'`);
  for (const s of new Set(order.map((o) => o.s))) check(s in spec.sections, `form or intro mentions section "${s}", which does not exist. Sections: ${Object.keys(spec.sections).join(' ')}`);
  for (const s of Object.keys(spec.sections)) if (!order.some((o) => o.s === s) && !Object.values(spec.sections).some((x) => x.like === s)) warnings.push(`section "${s}" is never played`);

  const resolve = (s: string, seen: string[] = []): Record<string, Part | null | undefined> => {
    const sec = spec.sections[s];
    if (!sec) return {};
    if (sec.like !== undefined) {
      if (!(sec.like in spec.sections)) { errors.push(`section "${s}": like "${sec.like}" does not exist`); return { ...sec.play }; }
      if (seen.includes(sec.like)) { errors.push(`section "${s}": like goes round in circles`); return { ...sec.play }; }
      return { ...resolve(sec.like, [...seen, s]), ...sec.play };
    }
    return { ...sec.play };
  };

  // every section is parsed once per appearance, so chords are voiced from whatever came before
  const bars: Score['bars'] = [], lastVoicing = new Map<string, number[]>(), reported = new Set<string>(), outOfRange = new Map<string, Set<string>>();
  let now = 0, introSec = 0, barNo = 1, wasIntro = true;
  for (const { s, intro } of order) {
    const sec = spec.sections[s];
    if (!sec) continue;
    if (wasIntro && !intro) { introSec = now; wasIntro = false; barNo = 1; }
    const n = sec.bars, spb = 60 / (sec.bpm ?? spec.bpm), first = !reported.has(s), errs: string[] = [], where0 = `section "${s}"`, barBeats = sec.meter === undefined ? songBeats : beatsOf(sec.meter, `${where0}: `);
    if (first) { options(sec, SECTION_KEYS, `${where0}: `); range(sec.swing, 0.5, 0.75, `${where0}: swing`); range(sec.transpose, -24, 24, `${where0}: transpose`); }
    if (!(Number.isInteger(n) && n > 0 && n <= 64)) { if (first) errors.push(`${where0}: bars must be a whole number from 1 to 64`); reported.add(s); continue; }
    range(sec.bpm, 30, 300, `${where0}: bpm`);
    for (let b = 0; b < n; b++) bars.push({ t: now + b * barBeats * spb, beats: barBeats, label: (intro ? 'i' : '') + barNo++, section: b === 0 ? s : undefined });
    const plays = resolve(s);
    for (const [tn, part] of Object.entries(plays)) {
      const tr = tracks.get(tn), where = `${where0}, "${tn}"`;
      if (!tr) { errs.push(`${where0} plays "${tn}", but there is no such track. Did you mean "${closest(tn, [...tracks.keys()])}"?`); continue; }
      if (part === null || part === undefined) continue;
      if (typeof part !== 'string' && typeof part !== 'object') { errs.push(`${where} is ${String(part)}: a part is a pattern in quotes, a list of them, or { ... }`); continue; }
      const obj = (typeof part === 'string' || Array.isArray(part) ? { notes: part } : part) as NotePart & DrumPart;
      const t = tr.spec, swing = t.swing ?? sec.swing ?? spec.swing ?? 0.5, unit = spec.swingOn === 16 ? 0.5 : 1;
      const time = (beat: number): number => now + (swing > 0.5 ? swingTo(beat, swing, unit) : beat) * spb;
      const baseVel = (obj.vel ?? t.vel ?? 92) / 127;
      range(obj.vel, 1, 127, `${where}: vel`); points(obj.vol, 0, 4, `${where}: vol`); points(obj.pan, -1, 1, `${where}: pan`); points(obj.cut, 40, 20000, `${where}: cut`);
      const fill = (len: number, what: string): number => { // how often a pattern repeats
        if (len === 0) { errs.push(`${what} is empty: leave the track out, or use null, to silence it`); return 0; }
        if (n % len === 0) return n / len;
        if (obj.poly) return Math.ceil(n / len);
        errs.push(`${what} has ${len} bars, which does not fit into ${n} bars a whole number of times (${len > n ? 'too long' : `${n - len * Math.floor(n / len)} left over`}). Miscounted? If you meant it, use { ..., poly: true }`);
        return 0;
      };
      const end = n * barBeats;
      const list = (p: Points | undefined): number[] | undefined => (p === undefined ? undefined : Array.isArray(p) ? p : [p]);
      if (obj.vol !== undefined || obj.pan !== undefined || obj.cut !== undefined) tr.autos.push({ t0: now, t1: now + end * spb, vol: list(obj.vol), pan: list(obj.pan), cut: list(obj.cut) });

      if (t.kit !== undefined) {
        if ('notes' in obj) { errs.push(`${where} is a drum kit: give it rows, e.g. { kick: 'x...', snare: '..x.' }`); continue; }
        for (const [piece, row] of Object.entries(obj)) {
          if (EXTRA_KEYS.includes(piece)) continue;
          if (!(piece in PIECES)) { errs.push(`${where}: there is no drum called "${piece}". Did you mean "${closest(piece, Object.keys(PIECES))}"? Known: ${Object.keys(PIECES).join(' ')}`); continue; }
          const { bars: len, hits } = parseRow(row as string | string[], barBeats, `${where}, ${piece}`, errs), times = fill(len, `${where}, ${piece}`);
          for (let k = 0; k < times; k++) for (const h of hits) {
            const at = h.at + k * len * barBeats;
            if (at >= end - 1e-6) continue;
            const v = Math.min(1, baseVel * h.vel);
            if (h.kind === 'f') tr.hits.push({ t: Math.max(0, time(at) - 0.028), piece: piece as Piece, vel: v * 0.4 });
            if (h.kind === 'r') { const c = Math.max(3, Math.round((h.len * spb) * 15)); for (let q = 0; q < c; q++) tr.hits.push({ t: time(at) + (q * h.len * spb) / c, piece: piece as Piece, vel: v * (0.45 + (0.5 * q) / c) }); continue; }
            tr.hits.push({ t: time(at), piece: piece as Piece, vel: v });
          }
        }
        continue;
      }
      const I = instrument(t.inst!);
      if (!I) continue;
      if (!('notes' in obj)) { errs.push(`${where} plays an instrument: give it notes, not drum rows`); continue; }
      for (const k of Object.keys(obj)) if (!['notes', 'words', 'oct', 'transpose', 'gate', ...EXTRA_KEYS].includes(k)) errs.push(`${where}: unknown option "${k}"`);
      const [lo, hi] = (t.range ?? 'C3 C5').trim().split(/\s+/).map((x) => parseNote(x) ?? 60);
      const chordOf = (sym: string): number[] => { const v = voice(parseChord(sym) as Exclude<ReturnType<typeof parseChord>, string>, t.voicing ?? 'close', lo, hi, lastVoicing.get(tn)); lastVoicing.set(tn, v); return v; };
      const { bars: len, events } = parsePattern(obj.notes, barBeats, where, errs, chordOf), times = fill(len, where), words = obj.words === undefined ? undefined : spell(obj.words, events, len, barBeats, where, errs);
      const move = 12 * ((t.oct ?? 0) + (obj.oct ?? 0)) + (t.transpose ?? 0) + (obj.transpose ?? 0) + (sec.transpose ?? 0);
      const gate = obj.gate ?? t.gate ?? I.gate ?? 0.92, nlo = parseNote(I.lo)!, nhi = parseNote(I.hi)!;
      const rnd = new Noise(hash(spec.id + tn + s));
      for (let k = 0; k < times; k++) {
        let prev: PlayedNote | undefined, slurNext = false;
        for (const e of events) {
          const at = e.at + k * len * barBeats;
          if (at >= end - 1e-6) continue;
          const t0 = time(at), t1 = time(Math.min(end + (obj.poly ? 0 : 99), at + e.len)), m = e.mods, dur = t1 - t0;
          const vel = Math.min(1, Math.max(0.05, m.vel !== undefined ? m.vel / 127 : baseVel * (m.ghost ? 0.45 : 1) * (1 + 0.24 * m.accent)));
          const g = m.short ? Math.min(gate, 0.42) : m.long ? 1.04 : gate;
          const midi = e.midi.map((x) => x + move);
          for (const x of midi) if (x < nlo - 7 || x > nhi + 7) { const key2 = `${tn} (${t.inst}, ${I.lo}..${I.hi})`; if (!outOfRange.has(key2)) outOfRange.set(key2, new Set()); outOfRange.get(key2)!.add(noteName(x)); }
          const add = (x: number, when: number, d: number, v: number, extra: Partial<PlayedNote> = {}): PlayedNote => { const q: PlayedNote = { t: when, dur: Math.max(0.03, d), midi: x, vel: v, slur: false, tech: [], gate: g, ...extra }; tr.notes.push(q); return q; };
          const step = (x: number, d: number): number => { let q = x; do q += d; while (key && !inKey(q, key)); return q; };
          if (t.arp && midi.length > 1) {
            const rate = String(t.arp.rate ?? 16), stepB = (4 / parseInt(rate, 10)) * (rate.endsWith('t') ? 2 / 3 : 1), oct = t.arp.octaves ?? 1, mode = t.arp.mode ?? 'up';
            let seq: number[] = [];
            for (let o = 0; o < oct; o++) seq.push(...midi.map((x) => x + 12 * o));
            if (mode === 'down') seq.reverse();
            if (mode === 'updown') seq = [...seq, ...seq.slice(1, -1).reverse()];
            const count = Math.round(e.len / stepB);
            for (let q = 0; q < count; q++) {
              const b0 = at + q * stepB;
              if (b0 >= end - 1e-6) break;
              const x = mode === 'random' ? seq[Math.floor(Math.abs(rnd.next()) * seq.length) % seq.length] : seq[q % seq.length];
              add(x, time(b0), (time(b0 + stepB) - time(b0)) * g, vel * (near(b0 % 1, 0) ? 1.08 : 0.94), { auto: true });
            }
            prev = undefined; slurNext = false; continue;
          }
          if (m.grace.length) m.grace.forEach((x, i) => add(x + move, Math.max(0, t0 - 0.062 * (m.grace.length - i)), 0.07, vel * 0.72));
          if (m.tech.includes('gliss')) {
            const run: number[] = []; let x = midi[midi.length - 1];
            for (let i = 0; i < 7; i++) { x = key ? step(x, -1) : x - 1; run.unshift(x); }
            run.forEach((y, i) => { const w = t0 - 0.045 * (run.length - i); if (w >= 0) add(y, w, 0.12, vel * (0.4 + 0.06 * i), { auto: true }); });
          }
          const trill = m.tech.find((x) => x.startsWith('trill'));
          if (m.tech.includes('roll') || trill) {
            const c = Math.max(2, Math.round(dur * (trill ? 13 : 14)));
            for (let q = 0; q < c; q++) for (const x of midi) {
              const up = trill && q & 1 ? (trill === 'trill1' ? 1 : trill === 'trill2' ? 2 : step(x, 1) - x) : 0;
              add(x + up, t0 + (q * dur) / c, (dur / c) * 0.95, vel * (0.74 + 0.22 * Math.sin((Math.PI * q) / c) + (q ? 0 : 0.1)), { slur: !!trill && q > 0, auto: q > 0 });
            }
            prev = undefined; slurNext = false; continue;
          }
          const strum = ((t.strum ?? I.strum ?? 0) / 1000) * (midi.length > 1 ? 1 : 0), sorted = [...midi].sort((a, b) => a - b);
          if (strum < 0 !== m.tech.includes('up')) sorted.reverse();
          for (let i = 0; i < sorted.length; i++) {
            const when = t0 + i * Math.min(Math.abs(strum), (dur * 0.4) / sorted.length), from = m.glide && prev ? prev.midi : undefined;
            const q = add(sorted[i], when, m.tech.includes('mute') ? 0.05 : (t1 - when) * g, vel * (sorted.length > 1 && i < sorted.length - 1 ? 0.94 : 1), { slur: slurNext || from !== undefined, from, tech: m.tech.filter((x) => x !== 'gliss' && x !== 'mute' && x !== 'up'), ...(words && { word: words.get(e) }) });
            if (i === sorted.length - 1) prev = q;
          }
          slurNext = m.long;
        }
      }
    }
    if (first) errors.push(...errs);
    reported.add(s);
    now += n * barBeats * spb;
  }
  for (const [k, v] of outOfRange) warnings.push(`${k} plays far outside its range: ${[...v].slice(0, 8).join(' ')}`);
  for (const t of tracks.values()) if (!t.notes.length && !t.hits.length) warnings.push(`track "${t.name}" never plays`);
  if (errors.length) throw new Error(`${name} has ${errors.length} problem${errors.length > 1 ? 's' : ''}:\n  - ${[...new Set(errors)].join('\n  - ')}`);
  const loopSec = now - introSec, loop = spec.loop !== false;
  if (loop) {
    if (![...tracks.values()].some((t) => t.stem === 'lead')) warnings.push(`no track has stem: 'lead', so the game cannot bring the tune in and out`);
    if (![...tracks.values()].some((t) => t.stem === 'drums')) warnings.push(`no track is in the 'drums' stem`);
    if (loopSec < 40) warnings.push(`the loop is only ${loopSec.toFixed(0)} s long: players will hear it many times`);
    if (loopSec > 170) warnings.push(`the loop is ${loopSec.toFixed(0)} s long: longer than most races`);
  }
  for (const t of tracks.values()) { t.notes.sort((a, b) => a.t - b.t || a.midi - b.midi); t.hits.sort((a, b) => a.t - b.t); }
  return {
    id: spec.id, title: spec.title, bpm: spec.bpm, introSec, loopSec, loop, bars, tracks: [...tracks.values()], key, warnings,
    ...(spec.versions && { versions: spec.versions }), ...(spec.rush && { rush: spec.rush }), ...(spec.backwards && { backwards: true }), ...(spec.swing && { swing: spec.swing }), ...(spec.swingOn && { swingOn: spec.swingOn }),
    space: spec.space ?? 'room', reverb: spec.reverb ?? 1, echo: { time: ((spec.echo?.beats ?? 0.75) * 60) / spec.bpm, feedback: spec.echo?.feedback ?? 0.36, tone: spec.echo?.tone ?? 3200 },
  };
}

// ------------------------------------------------------------------------------------------------------ renderer

export interface RenderedSong {
  id: string; title: string;
  stems: Partial<Record<Stem, [Float32Array, Float32Array]>>;
  /** Seconds. Play from 0; at `loopEnd` jump back to `loopStart` (both 0 for songs that play once). */
  loopStart: number; loopEnd: number;
  /** Where the first bar of the loop is, and how long one pass takes: musical position = (time - bodyStart) mod loopSec. */
  bodyStart: number; loopSec: number;
  bpm: number;
  /** For songs with versions: what they are called, and which stems exist once for each. */
  versions?: string[]; split?: Stem[]; rush?: number;
  root?: number; // of its key: 0 = C, 11 = B
  /** For songs that change their tempo on the way: [seconds, beats] since the first bar of the loop, for every bar line from the intro to the end of the loop (see gridOf). */
  grid?: [number, number][];
}
export interface RenderOptions {
  tempo?: number; // speed factor (the final lap plays at about 1.1)
  transpose?: number; // semitones
  only?: string[]; // just these tracks (for listening to parts of a mix)
  part?: [number, number]; // [k, n]: the k-th of n equal shares of a stem's tracks, for workers that divide the labour; the shares add up to the stem
  raw?: boolean; // skip mastering
}

type Pair = [Float32Array, Float32Array];

/** How a song is laid out in its buffers, in samples: intro, one pass of the loop, then the tail (see `renderStem`). */
function layout(score: Score, k: number): { I: number; L: number; T: number; N: number } {
  const BLOCK = 64, t60 = score.space === 'dry' ? 0 : SPACES[score.space].t60; // blocks of the limiter: both ends of the loop sit on a block edge
  const I = Math.round((score.introSec * k * SR) / BLOCK) * BLOCK, L = Math.round((score.loopSec * k * SR) / BLOCK) * BLOCK;
  const T = Math.round((Math.min(score.loop ? score.loopSec * k : 9, Math.max(2.2, t60 * 0.85 + 1)) * SR) / BLOCK) * BLOCK;
  return { I, L, T, N: I + L + T };
}

/** The stems a song has. */
export const stemsOf = (score: Score, o: RenderOptions = {}): Stem[] =>
  STEMS.filter((s) => score.tracks.some((t) => t.stem === s && (t.notes.length > 0 || t.hits.length > 0) && (!o.only || o.only.includes(t.name))));

/**
 * Renders one stem in small steps, yielding progress 0..1 after each. Stems do not know about each other, so several workers can share a song.
 *
 * The buffer holds intro + loop + tail. What still rings when the loop ends has to be heard over its beginning, so the first seconds of the
 * loop are added to the tail, and the game loops from [intro + tail] to the very end of the buffer: the seam then lies in the middle of
 * ordinary music where both sides are identical.
 */
export function* renderStem(score: Score, stem: Stem, o: RenderOptions = {}): Generator<number, Pair> {
  if (score.backwards) return yield* backwards(score, stem, o);
  const k = 1 / (o.tempo ?? 1), up = o.transpose ?? 0, { I, L, T, N } = layout(score, k), end = (I + L) / SR, beat = (60 / score.bpm) * k;
  const space = score.space === 'dry' ? undefined : SPACES[score.space], clock = { start: I, length: score.loop ? L : 0 };
  const mine = share(score.tracks.filter((t) => t.stem === stem && (t.notes.length || t.hits.length) && (!o.only || o.only.includes(t.name))), o.part);
  const make = (): Float32Array => new Float32Array(N), wantsEcho = mine.some((t) => t.spec.echo);
  const l = make(), r = make(), ol = make(), or = make(), rl = space ? make() : null, rr = space ? make() : null, el = wantsEcho ? make() : null, er = wantsEcho ? make() : null;
  const steps = mine.length + 2;
  let done = 0;
  for (const t of mine) {
    const inst = t.spec.inst !== undefined ? instrument(t.spec.inst) : undefined, kit: Kit | undefined = t.spec.kit !== undefined ? KITS[t.spec.kit] : undefined;
    const vol = (inst ? db(LEVEL[t.spec.inst!]?.[1] ?? 0) : 1) * (t.spec.vol ?? 0.8), rev = rl ? (t.spec.rev ?? inst?.rev ?? kit?.rev ?? 0.1) : 0, ec = t.spec.echo ?? 0, pump = t.spec.pump ?? 0;
    // an instrument that stands in one place is worked on in mono and placed at the end
    let mono = !kit && !inst?.spread;
    const at = mono ? (t.spec.pan ?? 0) : 0, left = Math.cos(((at + 1) * Math.PI) / 4) * Math.SQRT2, right = Math.sin(((at + 1) * Math.PI) / 4) * Math.SQRT2;
    const spans = kit ? drawHits(t, l, r, k, I, score.id) : yield* drawNotes(t, l, r, k, up, I, score.id, mono, () => done / steps);
    const autoCut = automation(t, 'cut', k, end), autoVol = automation(t, 'vol', k, end), autoPan = automation(t, 'pan', k, end);
    for (const fx of [inst?.fx ?? kit?.fx, t.spec.fx, autoCut && { lp: autoCut }]) if (fx) { mono = applyFx(l, r, fx, spans, clock, mono); yield done / steps; }
    const moving = !!autoVol || !!autoPan || pump > 0;
    for (const [a, b] of spans) {
      if (mono) r.set(l.subarray(a, b), a);
      let gl = vol * left, gr = vol * right, fresh = true;
      for (let i = a; i < b; i += 32) {
        const e = Math.min(b, i + 32);
        let dl = 0, dr = 0;
        if (moving) {
          const time = i / SR;
          let g = vol, pl = left, pr = right;
          if (autoVol) g *= autoVol(time);
          if (autoPan) { const p = Math.min(1, Math.max(-1, autoPan(time))); pl = Math.cos(((p + 1) * Math.PI) / 4) * Math.SQRT2; pr = Math.sin(((p + 1) * Math.PI) / 4) * Math.SQRT2; }
          if (pump) { const x = (((i - I) / SR / beat) % 1 + 1) % 1; g *= 1 - pump * Math.exp(-x * 5.5) * Math.min(1, x * 40 + 0.2); }
          // glide to the new value within a few milliseconds: a jump between sections must not click
          if (fresh) { gl = g * pl; gr = g * pr; fresh = false; } else { dl = ((g * pl - gl) * 0.25) / 32; dr = ((g * pr - gr) * 0.25) / 32; }
        }
        for (let j = i; j < e; j++) { gl += dl; gr += dr; l[j] *= gl; r[j] *= gr; }
      }
      mixIn(ol, l, a, b, 1); mixIn(or, r, a, b, 1);
      if (rev) { mixIn(rl!, l, a, b, rev); mixIn(rr!, r, a, b, rev); }
      if (ec) { mixIn(el!, l, a, b, ec); mixIn(er!, r, a, b, ec); }
      l.fill(0, a, b); r.fill(0, a, b);
    }
    yield ++done / steps;
  }
  if (el) {
    const wl = l, wr = r; // both are silent again by now
    echo(el, er!, wl, wr, { ...score.echo, time: score.echo.time * k, wet: 1 });
    mixIn(ol, wl, 0, N, 1); mixIn(or, wr, 0, N, 1);
    if (rl) { mixIn(rl, wl, 0, N, 0.18); mixIn(rr!, wr, 0, N, 0.18); }
  }
  yield ++done / steps;
  if (space) reverb(rl!, rr!, ol, or, space, score.reverb);
  const fade = Math.min(T, Math.round(0.4 * SR)); // the tail must be silent where the buffer ends
  for (let i = 0; i < fade; i++) { const g = i / fade; ol[N - 1 - i] *= g; or[N - 1 - i] *= g; }
  if (score.loop) for (let i = 0; i < T; i++) { ol[I + L + i] += ol[I + i]; or[I + L + i] += or[I + i]; }
  return [ol, or];
}

/** The same record turned the other way: what is heard `x` after the first bar is what was to be heard `x` before it. Tracks that go `forwards` are laid on top. */
function* backwards(score: Score, stem: Stem, o: RenderOptions): Generator<number, Pair> {
  const { I, L, T, N } = layout(score, 1 / (o.tempo ?? 1)), some = (on: boolean): Score => ({ ...score, backwards: false, tracks: score.tracks.filter((t) => t.stem === stem && !!t.spec.forwards === on) });
  const out = yield* renderStem(some(false), stem, o), ends = Math.min(I, SR);
  for (const x of out) {
    const loop = x.slice(I + T, N); // one pass, with everything that rings over from the one before
    for (let i = 0; i < N; i++) x[i] = loop[(((I - i - T) % L) + L) % L];
    for (let i = 0; i < ends; i++) x[i] *= (i / ends) ** 2; // somebody lets go of the record
  }
  const on = some(true); if (on.tracks.length) { const more = yield* renderStem(on, stem, o); mixIn(out[0], more[0], 0, N, 1); mixIn(out[1], more[1], 0, N, 1); }
  return out;
}

/** Deals tracks out to `n` workers so that they finish at about the same time, and returns what falls to number `k`. */
function share(tracks: CompiledTrack[], [k, n]: [number, number] = [0, 1]): CompiledTrack[] {
  const work = (t: CompiledTrack): number => 12 + t.hits.length * 0.05 + t.notes.reduce((s, x) => s + x.dur + 0.5, 0), hands = Array.from({ length: n }, () => ({ load: 0, tracks: [] as CompiledTrack[] }));
  for (const t of [...tracks].sort((a, b) => work(b) - work(a))) { const h = hands.reduce((a, b) => (b.load < a.load ? b : a)); h.load += work(t); h.tracks.push(t); }
  return hands[k].tracks;
}

function mixIn(out: Float32Array, x: Float32Array, a: number, b: number, g: number): void {
  if (g === 1) for (let i = a; i < b; i++) out[i] += x[i]; else for (let i = a; i < b; i++) out[i] += x[i] * g;
}

/**
 * The bar lines of a song, if it changes its tempo (see `grid` of a RenderedSong). Somebody who nods along keeps to about the pace of the song: a bar in double time has half as
 * many beats for them, and one in 6/8 two instead of three if that comes closer.
 */
export function gridOf(score: Score, k = 1): RenderedSong['grid'] {
  if (score.backwards) return undefined; // none of those does
  const { bars, introSec, loopSec, bpm } = score, end = introSec + loopSec, far = (n: number, sec: number): number => Math.abs(Math.log((n * 60) / sec / bpm));
  const nods = bars.map((b, i) => { const sec = (bars[i + 1]?.t ?? end) - b.t; return [b.beats, b.beats / 2, (b.beats * 2) / 3].filter((n, j) => !j || Number.isInteger(n)).reduce((best, n) => (far(n, sec) < far(best, sec) - 1e-3 ? n : best)); });
  let beat = -bars.reduce((sum, b, i) => sum + (b.t < introSec - 1e-6 ? nods[i] : 0), 0);
  const out = bars.map((b, i): [number, number] => { const at = beat; beat += nods[i]; return [(b.t - introSec) * k, at]; }); out.push([loopSec * k, beat]);
  return out.some(([t, b], i) => i > 0 && Math.abs(t - out[i - 1][0] - ((b - out[i - 1][1]) * 60 * k) / bpm) > 1e-3) ? out : undefined;
}

/** Brings rendered stems to their final loudness together. */
export function finish(score: Score, stems: RenderedSong['stems'], o: RenderOptions = {}): RenderedSong {
  const { I, L, T, N } = layout(score, 1 / (o.tempo ?? 1)), main = STEMS.filter((s) => s !== 'final' && stems[s]).map((s) => stems[s]!);
  if (main.length && !o.raw) {
    const seam = score.loop ? { a: I + T, b: N } : undefined, { gain } = master(main, -16, -1.8, seam);
    if (stems.final) ride(stems.final, main, Math.min(gain, db(-6) / Math.max(1e-6, ...stems.final.map(peak))), -0.6, seam);
  }
  const grid = gridOf(score, 1 / (o.tempo ?? 1)), more = { ...(grid && { grid }), ...(score.versions && { versions: score.versions, split: splitOf(score) }), ...(score.rush && { rush: score.rush }), ...(score.key && { root: score.key.tonic }) };
  return { ...more, id: score.id, title: score.title, stems, loopStart: score.loop ? (I + T) / SR : 0, loopEnd: score.loop ? N / SR : 0, bodyStart: I / SR, loopSec: L / SR, bpm: score.bpm * (o.tempo ?? 1) };
}

/** Renders a whole song in small steps, yielding progress 0..1, for a thread that must not stall. */
export function* renderSteps(score: Score, o: RenderOptions = {}): Generator<number, RenderedSong> {
  const list = stemsOf(score, o), stems: RenderedSong['stems'] = {};
  for (let i = 0; i < list.length; i++) {
    const g = renderStem(score, list[i], o);
    let r = g.next();
    while (!r.done) { yield (i + r.value) / (list.length + 0.3); r = g.next(); }
    stems[list[i]] = r.value;
  }
  return finish(score, stems, o);
}

/** Renders a whole song in one go. */
export function renderSong(score: Score, o: RenderOptions = {}): RenderedSong {
  const g = renderSteps(score, o);
  for (;;) { const r = g.next(); if (r.done) return r.value; }
}

/** The curve of one automated value over the song. What the last section ends on also holds for the tail that rings over the loop point. */
function automation(t: CompiledTrack, what: 'vol' | 'pan' | 'cut', k: number, end: number): ((time: number) => number) | undefined {
  const list = t.autos.filter((a) => a[what] !== undefined);
  if (!list.length) return undefined;
  const rest = what === 'vol' ? 1 : what === 'pan' ? 0 : 18000;
  return (time) => {
    for (const a of list) {
      const x = (time - a.t0 * k) / ((a.t1 - a.t0) * k);
      if (x < -0.0001 || (x > 1.0001 && time < end - 0.001)) continue;
      if (x > 1.0001 && a.t1 < end / k - 0.001) continue;
      const v = a[what]!, y = Math.min(0.99999, Math.max(0, x)) * (v.length - 1), i = Math.floor(y), f = y - i, p = v[i], q = v[Math.min(v.length - 1, i + 1)];
      return what === 'cut' ? p * (q / p) ** f : p + (q - p) * f;
    }
    return rest;
  };
}

const PAD = 2400; // effects ring on a little after the last note
function merge(list: Spans, N: number): Spans {
  const s = list.map(([a, b]): [number, number] => [Math.max(0, a), Math.min(N, b + PAD)]).sort((a, b) => a[0] - b[0]), out: Spans = [];
  for (const [a, b] of s) { const p = out[out.length - 1]; if (p && a <= p[1] + 9600) p[1] = Math.max(p[1], b); else out.push([a, b]); }
  return out;
}

function drawHits(t: CompiledTrack, l: Float32Array, r: Float32Array, k: number, loopAt: number, id: string): Spans {
  const kit = t.spec.kit!, K: Kit = KITS[kit], rnd = new Noise(hash(id + t.name)), h = t.spec.human ?? 1, cache = new Map<string, Float32Array>(), spans: Spans = [], width = 0.85;
  const open: { end: number; from: number; buf: Float32Array; g: [number, number] }[] = [];
  let n = 0;
  for (const x of t.hits) {
    const jit = (rnd.next() + rnd.next()) * 0.5 * K.human[0] * h, v = Math.min(1, Math.max(0.03, x.vel * (1 + rnd.next() * K.human[1] * h)));
    const q = Math.max(1, Math.round(v * 12)), rr = n++ % 3, key = `${x.piece}${q}/${rr}`;
    let b = cache.get(key);
    if (!b) { b = renderHit(kit, x.piece, q / 12, hash(x.piece) % 1000 + rr * 101); cache.set(key, b); }
    const at = place(x.t * k, (jit + (t.spec.late ?? 0)) / 1000, loopAt), p = Math.min(1, Math.max(-1, (STAGE[x.piece] ?? 0) * width + (t.spec.pan ?? 0))), g = (v * 12) / q;
    const gl = Math.cos(((p + 1) * Math.PI) / 4) * Math.SQRT2 * g, gr = Math.sin(((p + 1) * Math.PI) / 4) * Math.SQRT2 * g;
    // a closed or pedalled hi-hat chokes the open one
    if (x.piece === 'hat' || x.piece === 'phat') { for (const y of open) if (y.end > at) { const f = 900; for (let i = Math.max(0, at - y.from) /* the closed one may come a hair early */; i < y.buf.length; i++) { const d = Math.min(1, (i - (at - y.from)) / f), j = y.from + i; if (j < l.length) { l[j] -= y.buf[i] * y.g[0] * d; r[j] -= y.buf[i] * y.g[1] * d; } } } open.length = 0; }
    const e = Math.min(b.length, l.length - at);
    for (let i = 0; i < e; i++) { l[at + i] += b[i] * gl; r[at + i] += b[i] * gr; }
    if (x.piece === 'ohat') open.push({ end: at + b.length, from: at, buf: b, g: [gl, gr] });
    spans.push([at, at + e]);
  }
  return merge(spans, l.length);
}

/** Sample position of an event. The first downbeat of the loop is never early: it would fall off the edge. */
function place(t: number, offset: number, loopAt: number): number {
  const at = Math.round(t * SR), moved = Math.round((t + offset) * SR);
  return at >= loopAt ? Math.max(loopAt, moved) : Math.max(0, moved);
}

function* drawNotes(t: CompiledTrack, l: Float32Array, r: Float32Array, k: number, up: number, loopAt: number, id: string, mono: boolean, progress: () => number): Generator<number, Spans> {
  if (instrument(t.spec.inst!)!.line) return yield* drawLine(t, l, r, k, up, loopAt, id, mono, progress);
  const name = t.spec.inst!, inst: Instrument = instrument(name)!, seed = hash(id + t.name), rnd = new Noise(seed), human = t.spec.human ?? 1, [hms, hv] = inst.human ?? [4, 0.05];
  const cache = new Map<string, Float32Array>(), spans: Spans = [], pre = db(LEVEL[name]?.[0] ?? 0), basePan = t.spec.pan ?? 0, spread = inst.spread ?? 0;
  const center = ((parseNote(inst.lo) ?? 48) + (parseNote(inst.hi) ?? 72)) / 2;
  let chordT = -1, chordJit = 0, spent = 0;
  for (let i = 0; i < t.notes.length; i++) {
    const n = t.notes[i], midi = n.midi + up;
    if (Math.abs(n.t - chordT) > 0.06) { chordJit = ((rnd.next() + rnd.next()) * 0.5 * hms * human) / 1000; chordT = n.t; } // hands move together
    const v = Math.min(1, Math.max(0.04, n.vel * (1 + rnd.next() * hv * human)));
    const at = place(n.t * k, chordJit + (n.slur ? 0 : rnd.next() * 0.0006 * human) + (t.spec.late ?? 0) / 1000, loopAt);
    const q = Math.max(1, Math.round(v * 14)), dur = Math.max(0.03, Math.round(n.dur * k * 100) / 100), plain = !n.tech.length && n.from === undefined;
    const key = plain ? `${midi}/${dur}/${q}/${n.slur ? 1 : 0}/${i % 3}` : '';
    let b = plain ? cache.get(key) : undefined;
    if (!b) {
      b = inst.render({ f: midiHz(midi), midi, dur: n.tech.includes('fall') ? dur + 0.12 : dur, vel: q / 14, slur: n.slur, seed: (seed % 9973) + midi * 7 + (i % 3) * 1009 + q });
      if (!plain) b = articulate(b, n, dur);
      if (t.spec.inhale) { b = b.slice(0, Math.round((dur + 0.03) * SR)).reverse(); fades(b, 0.02, 0.012); }
      if (plain) cache.set(key, b);
      spent += b.length;
    }
    let e = Math.min(b.length, l.length - at);
    // one voice at a time: the next note ends this one
    let cut = Infinity;
    if (inst.mono) {
      let j = i + 1;
      while (j < t.notes.length && t.notes[j].t <= n.t + 0.01) j++;
      if (j < t.notes.length) cut = Math.round((t.notes[j].t - n.t) * k * SR + (t.notes[j].slur ? 0.035 : 0.01) * SR);
    }
    const FADE = 480;
    if (cut < e) e = Math.min(e, cut + FADE);
    const p = Math.min(1, Math.max(-1, basePan + (spread * (midi - center)) / 30)), g = (pre * (v * 14)) / q;
    const stop = Math.max(0, Math.min(e, cut));
    for (const x of mono ? [l] : [l, r]) {
      const h = mono ? g : (x === l ? Math.cos(((p + 1) * Math.PI) / 4) : Math.sin(((p + 1) * Math.PI) / 4)) * Math.SQRT2 * g;
      for (let j = 0; j < stop; j++) x[at + j] += b[j] * h;
      for (let j = stop; j < e; j++) x[at + j] += b[j] * h * (1 - (j - stop) / FADE);
    }
    spans.push([at, at + e]);
    if (spent > SR * 4) { spent = 0; yield progress(); }
  }
  return merge(spans, l.length);
}

/** A track that is sung: whole phrases instead of single notes. */
function* drawLine(t: CompiledTrack, l: Float32Array, r: Float32Array, k: number, up: number, loopAt: number, id: string, mono: boolean, progress: () => number): Generator<number, Spans> {
  const inst: Instrument = instrument(t.spec.inst!)!, spans: Spans = [], pre = db(LEVEL[t.spec.inst!]?.[0] ?? 0), late = (t.spec.late ?? 0) / 1000;
  // what begins with the loop must not begin before it: there it would fall off the edge
  const notes = t.notes.map((n) => ({ ...n, t: n.t * k + (Math.abs(n.t * k - loopAt / SR) < 0.001 ? 0 : late), dur: n.dur * k, midi: n.midi + up, from: n.from === undefined ? undefined : n.from + up }));
  for (const { at, x } of inst.line!(notes, hash(id + t.name) % 99991, t.spec.human ?? 1)) {
    const a = Math.round(at * SR), e = Math.min(x.length, l.length - a);
    for (const side of mono ? [l] : [l, r]) for (let i = 0; i < e; i++) side[a + i] += x[i] * pre;
    spans.push([a, a + e]);
    yield progress();
  }
  return merge(spans, l.length);
}

/** Bends a finished note: slides, scoops, falls, wide vibrato. */
function articulate(b: Float32Array, n: PlayedNote, dur: number): Float32Array {
  const has = (x: string): boolean => n.tech.includes(x), from = n.from !== undefined ? n.from - n.midi : 0;
  if (!from && !['scoop', 'fall', 'doit', 'vib', 'shake'].some(has)) return b;
  const glide = Math.min(0.09, dur * 0.5), end = Math.min(0.34, dur * 0.55), e0 = dur - end;
  const ease = (x: number): number => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const semi = (t: number): number => {
    let s = from ? from * (1 - ease(t / glide)) : 0;
    if (has('scoop')) s -= 1.8 * (1 - ease(t / 0.13));
    if (has('fall') && t > e0) s -= 8 * ((t - e0) / end) ** 1.7;
    if (has('doit') && t > e0) s += 6 * ((t - e0) / end) ** 1.7;
    if (has('vib')) s += 0.42 * ease((t - 0.08) / 0.25) * Math.sin(2 * Math.PI * 5.6 * t);
    if (has('shake')) s += 0.75 * ease((t - 0.05) / 0.12) * (0.5 + 0.5 * Math.sin(2 * Math.PI * 7.2 * t));
    return s;
  };
  const x = bendBuffer(b, (t) => 2 ** (semi(t) / 12), Math.round(b.length * 1.3));
  if (has('fall') || has('doit')) for (let i = Math.round(e0 * SR); i < x.length; i++) x[i] *= Math.max(0, 1 - (i / SR - e0) / (end * 1.05)) ** 0.8;
  fades(x, 0, 0.006);
  return x;
}

// ------------------------------------------------------------------------------------------------------- helpers

/** Repeats a pattern. */
export const rep = (times: number, pattern: string | string[]): string => new Array<string>(times).fill(splitBars(pattern).join(' | ')).join(' | ');

const NOTES = /(?<![*A-Za-z\d#/])([A-G][#b]?-?\d)(?!\d)/g; // every note of a pattern, but nothing inside a chord symbol

/** Transposes a pattern by semitones, chord symbols included. */
export function shift(pattern: string | string[], semitones: number): string {
  const root = (s: string): string => className(pitchClass(s)! + semitones);
  return splitBars(pattern).join(' | ')
    .replace(/\*([A-G][#b]?)([^\s:|\]!?^_~@{/]*)(?:\/([A-G][#b]?))?/g, (_, r: string, quality: string, bass?: string) => `*${root(r)}${quality}${bass ? '/' + root(bass) : ''}`)
    .replace(NOTES, (n) => noteName(parseNote(n)! + semitones));
}

/** The same tune so many scale steps higher or lower: harmony('A4 C5 D5', 'D minor', -2) sings along a third below. */
export function harmony(pattern: string | string[], keyName: string, steps: number): string {
  const key = parseKey(keyName);
  if (!key) throw new Error(`harmony: key "${keyName}" should look like "D minor". Scales: ${SCALE_NAMES.join(' ')}`);
  const move = (midi: number): number => {
    let base = midi, off = 0;
    while (!inKey(base, key)) { base--; off++; } // a note between the steps stays between the steps
    for (let k = 0; k < Math.abs(steps); k++) do base += Math.sign(steps); while (!inKey(base, key));
    return base + off;
  };
  return splitBars(pattern).join(' | ').replace(NOTES, (n) => noteName(move(parseNote(n)!)));
}

/** Scale degrees (of the major scale) above a tonic to notes: deg('D4', "1 b3 5 1' -"). */
export function deg(tonic: string, pattern: string | string[]): string {
  const t = parseNote(tonic), text = splitBars(pattern).join(' | ');
  if (t === undefined) throw new Error(`deg: "${tonic}" is not a note with an octave, such as D4`);
  const wrong = /(?<![\w@:+.{])([#b]?[089]\d*'*,*)(?=$|[\s\]!?^_~@{:+)])/.exec(text);
  if (wrong) throw new Error(`deg: "${wrong[1]}" is not a scale degree. Use 1 to 7, with ' for an octave up (8 is 1', 9 is 2') and , for an octave down, in "${text}"`);
  return text.replace(/(?<![\w@:+.{])([#b]?[1-7]'*,*)(?=$|[\s\]!?^_~@{:+)])/g, (m) => noteName(degree(t, m)!));
}

const HOOK = {
  major: { beat: "5 6 1' - 5 6 3' - 2' 1' 6 - 5 - - -", half: "5 6 1' - 5 6 3' - | 2' 1' 6 - 5 - - -", bar: "5 6 1' - | 5 6 3' - | 2' 1' 6 - | 5 - - -", waltz: "5:8 6:8 1':2 | 5:8 6:8 3':2 | 2':8 1':8 6:2 | 5:2." },
  minor: { beat: "5 b7 1' - 5 b7 b3' - 2' 1' b7 - 5 - - -", half: "5 b7 1' - 5 b7 b3' - | 2' 1' b7 - 5 - - -", bar: "5 b7 1' - | 5 b7 b3' - | 2' 1' b7 - | 5 - - -", waltz: "5:8 b7:8 1':2 | 5:8 b7:8 b3':2 | 2':8 1':8 b7:2 | 5:2." },
};
/** The Zoomies motif as a pattern: the hook hidden in every song of the game. */
export function motif(tonic: string, mode: 'major' | 'minor' = 'major', pace: 'beat' | 'half' | 'bar' | 'waltz' = 'half'): string {
  const p = HOOK[mode]?.[pace];
  if (!p) throw new Error(`motif: write motif('D5', 'major' or 'minor', 'beat', 'half', 'bar' or 'waltz'), not motif('${tonic}', '${mode}', '${pace}')`);
  return deg(tonic, p);
}
