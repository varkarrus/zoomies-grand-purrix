# The race counter

Players who say yes to it send one line after every race, and this small program writes the lines down. It shows which tracks are too hard, which corner everybody runs into, which shortcuts drop everybody, which medals nobody reaches, how strong the robots are and which cat is too good.

**What is in a line:** the version of the game, the mode, the track and its settings, the cat (every adopted one is just `own`), roughly how many races the player has run (up to 5, 20, 100, or more), keys, gamepad or touch, which driving help is on, how the race ended, place, times, medal, hits by items, which shortcuts were taken, and where on the lap somebody fell or lost their speed (a wall, a climb that failed, slow ground), and how many seconds that cost.

**What is not:** no name, no number for the player or the browser, nothing that connects two lines, and no time more exact than the week. The program never reads the internet address of whoever is asking, and it switches off the logs in which Cloudflare would keep it.

## Setting it up

This part is for whoever puts the game online. The counter runs on Cloudflare's free plan. The game does not know about it until step 3, and until then nobody is asked anything.

1. Make a free account at [cloudflare.com](https://dash.cloudflare.com/sign-up).
2. Press this button, connect GitHub when it asks, think of a password for the page with your results, and press **Create and deploy**:

   [![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/varkarrus/zoomies-grand-purrix/tree/main/counter)

   The page that opens should already show the name `zoomies-counter`. If it shows a list of your repositories instead, do not choose one, or Cloudflare builds the whole game and not the counter. Press the button again: now that GitHub is connected, the right page comes up.

   Cloudflare makes the database and shows you an address like `https://zoomies-counter.your-name.workers.dev`. That is where the results are. It also puts a copy of this folder into your GitHub account, as a small repository of its own. The counter runs from that copy, so leave it there.
3. In the GitHub repository of the game, under **Settings > Secrets and variables > Actions > Variables**, add a variable called `COUNT_URL` with this address. From the next version on, the game asks its players.

To stop counting, delete the variable and bring out a new version. To stop at once, delete the program in Cloudflare: the game does not mind when nobody answers.

If the page says that a password is missing, add a secret called `PASSWORD` in Cloudflare under **Settings > Variables and Secrets**.

## For those who look inside

- `src/index.js` is all of it. A line that does not look exactly like a race is thrown away, and after 20,000 lines a day it stops until tomorrow. Nobody has to prove that a line comes from a real race: good enough for balancing, not for a list of records.
- `src/names.js` holds the names of tracks and cats for the results. `node tools/names.ts` writes it. New tracks are counted without it, they just appear under their short name.
- The copy in your GitHub account does not follow this folder by itself. When something changes in here, put the new `src` folder over there, and Cloudflare does the rest.
- The other half is in the game: `src/core/count.ts` (the line), `src/game/trace.ts` (shortcuts, falls and lost speed) and `Counting` in `src/ui/options.ts` (the question).
