<div align="center">

![ZOOMIES! Grand Purrix](docs/pictures/logo.png)

**A kart racer where nobody drives a kart. You are the kart, and you are a cat.**

New in 1.3, *There and Cat Again*: sixteen new tracks, four new cats, and every track has another side.

### [▶ Play it in your browser][play] · [⬇ Download for Windows][windows] · [🎬 Watch the trailer][trailer] · [🐾 itch.io page][itch]

[![The trailer. Click to watch it with sound](docs/pictures/trailer.webp)][trailer]

*Click for the whole trailer, with music*

</div>

Accelerate, drift, boost and throw things at your friends, and also: leap onto the worktop, run along the wall, kick off it,
climb the curtains, trot along the washing line, glide off the roof spread-eagled, and knock every mug in the house onto the floor.

| ![A street in cartoon colours with a singer on the big screen](docs/pictures/homeroom.jpg) | ![Rooftops in the rain, all grey except for one red neon sign](docs/pictures/noir.jpg) | ![A small planet, and above it a larger one with an eye](docs/pictures/mewton.jpg) |
|:---:|:---:|:---:|
| **Homeroom Stretch**<br>The bell goes at 8:30. It is 8:29. | **Raining Cats**<br>It was raining. It was always raining. | **Planet Mewton**<br>What goes up must come down. Which way is down? |
| ![Cats and laundry above a sunny street](docs/pictures/washday.jpg) | ![A neon alley in the rain](docs/pictures/alley.jpg) | ![An escalator leading into the mouth of a tiled cat](docs/pictures/subway.jpg) |
| **Washday Heights**<br>Everything is a tightrope if you believe. | **Nine-Volt Alley**<br>Neon, rain, steam and noodles. | **Mind the Cat**<br>Stand clear of the closing doors. |
| ![A pier that ends in a giant bubble wand](docs/pictures/catlantis.jpg) | ![A manor at night with the face of a cat](docs/pictures/manors.jpg) | ![A slide of raspberry sauce between ice lollies](docs/pictures/ice.jpg) |
| **Catlantis**<br>Cats hate water. Bubbles are a loophole. | **Bad Manors**<br>The Lord will see you now. | **Purrmafrost**<br>Best served cold. |
| ![A cat in a slice of toast running over a bridge, and the cars reach up to its toes](docs/pictures/kaiju.jpg) | ![A bedroom at night full of eyes](docs/pictures/threeam.jpg) | ![A world of cardboard and crayon](docs/pictures/cardboard.jpg) |
| **Fifty-Foot Kittens**<br>Nobody calls them tiny now. | **3:00 AM**<br>You heard something. We all heard something. | **Cardboard Kingdom**<br>Some assembly required. No refunds. |

## Playing

| Where | How |
|---|---|
| Any browser | [Play it here][play], nothing to install. Chrome and Edge start faster than Firefox |
| Windows 10 or 11 | [Download the zip][windows] (162 MB), extract all of it, start `ZOOMIES.exe`. Smoothest, starts quickest, works offline, and keeps itself up to date. Windows may warn you about an unknown publisher, because this is a homemade game without a paid signature: "More info", then "Run anyway" |
| Anything else, offline | [Download `zoomies.html`][onefile] (10 MB) and open it in a browser: the whole game is that one file |

Everything is saved on your computer (in the browser, or with the desktop app). To take it from one to the other, or to another computer, there is *Your save* under Options: it puts everything into a file and takes it back out of one. F11 is full screen.

The desktop app asks GitHub for a newer version when it starts, and puts it on the next time (or at once, if you like). It never installs anything, and there is a switch for it under Options. Version 1.1.0 and older cannot do this yet: download the zip once more.

The game sends nothing about you or your races anywhere, unless you say yes to it. After your first race it may ask whether it may count your races, so that the tracks can be balanced: which shortcuts are traps, which medals nobody reaches. There is no name in it and nothing that says whose race it was, and you can change your mind under Options. [What exactly is counted](counter/README.md).

| | Keyboard | Second player, same keyboard | Gamepad |
|---|---|---|---|
| Run / brake | W S or the arrows | up / down | right / left trigger |
| Steer | A D or the arrows | left / right | left stick |
| Jump, trick, vault, glide | Space | / | A |
| Claw-drift | Left Shift or K | ' or Right Shift | X or right bumper |
| Use item | E or L | Enter | B or left bumper |
| The Zoomies | Q or J | . | Y |
| Look back | C | , | press the right stick, or d-pad down |
| Pause | Esc | | Start |

All of it can be changed under Options. Up to four players share one screen (two on the keyboard, the others with gamepads), and on a phone or tablet there are buttons on the screen.

Start with **Kitten School** if you like: one short lap, one move at a time. If you only remember one thing: press jump *again* just as your paws touch a ledge.

## What is in it

- Eight cups with four tracks each, and every track has a Backside: the same place at another hour, by another way. Press C (gamepad: Y) where you choose a cup, and the whole shelf turns over. One by one all the Backsides are open from the start; as a grand prix they want gold on the front first. 50 / 100 / 150 cc and more to unlock, eight cats a race, twenty cats, twelve of them at home and eight to be won (one of those says she is a cat)
- Grand Prix, quick races, time trials with ghosts, medals and a cat to chase who arrives exactly when the next medal is due, While You Were Out (three minutes, a list and nobody at home), and split screen for up to four
- Adoption papers: a form in nine pages for the cat that is asleep on your keyboard right now. Coat, eyes, ears, chonk, voice, talents, a paw print on the dotted line, and it races with the others. Up to four of them
- Musical boxes, for quick races: every so often a cardboard box comes down on whoever is last. The box is lovely. They are out
- Television replays of every race
- A camera, in the pause menu and in the replays: the world holds still, you walk about in it. Eleven films, wanted posters, postcards, a newspaper, and an album in the scrapbook
- A golden sardine on every side route, most of them where no cat should be. They buy silly things
- No asset files. Every mesh, texture, animation, sound and song is made by the code in this folder, so the whole game is a few megabytes. Not ours, with thanks: [three.js](https://threejs.org) hands the triangles to the graphics card, and the lettering is Bagel Fat One and Nunito (their licences travel with every build, in `licences.txt`)

## Building it yourself

Node 24 or newer.

```
npm install
npx vite                                  the game at http://localhost:5199, for working on it
npx tsc --noEmit                          type check
node tools/build.mjs                      dist/zoomies.html and dist/web/
node tools/build.mjs --desktop            and the desktop app; --platform darwin|linux --arch arm64|x64 for other machines
node tools/build.mjs --desktop --zip      and, on Windows, the zip to give away
```

`docs/ARCHITECTURE.md` explains how it is put together and lists the test tools, `docs/TRACK_GUIDE.md` how to build a track, and `docs/DESIGN.md` what it is all for.

The trailers are filmed in the game by the game: `node tools/film.mjs tools/trailer2.mjs dist/trailer.mp4` shoots the newer one again (it needs ffmpeg and about half an hour), `tools/trailer.mjs` is the storyboard of the first.

Every push to `main` puts the current game online (`.github/workflows/publish.yml`). A new version number in `package.json` also makes a new release with the downloads, and every downloaded game fetches it from there by itself.

## Make it yours

Forks are welcome: add a track, a cat, or a worse idea than ours. `docs/TRACK_GUIDE.md` is a good place to start.

From version 1.3.4 on, the game is under the [PolyForm Noncommercial License](LICENSE). You may play it, share it, take it apart, change it and pass on what you made of it, for any purpose that is not commercial. Making money with it is reserved for varkarrus. Version 1.3.3 and everything before it came out under the MIT licence, and those versions stay under it.

Videos and streams are always welcome, monetized or not, and so are the songs in videos of your own, whatever those are about. No need to ask; the exact words are at the end of the [license](LICENSE).

If you send something in for this repository, a pull request for example, it stays yours, and you allow varkarrus to use it, change it and pass it on under any terms, commercial ones included.

To put your own version online, allow workflows in your fork's **Actions** tab, choose **GitHub Actions** as the source under **Settings > Pages**, and push something. A desktop app that your fork has built looks for newer versions in your fork; for one that you build at home, change `repository` in `package.json`.

three.js (MIT) and the two typefaces (SIL Open Font License) belong to other people and keep their own licences.

[itch]: https://dopefish1111.itch.io/zoomies-grand-purrix
[play]: https://varkarrus.github.io/zoomies-grand-purrix/
[trailer]: https://varkarrus.github.io/zoomies-grand-purrix/trailer/
[windows]: ../../releases/latest/download/ZOOMIES-Grand-Purrix-Windows.zip
[onefile]: ../../releases/latest/download/zoomies.html
