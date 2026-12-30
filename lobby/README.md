# The lobby

This is where cats meet for online races. It keeps the list of open games, and during a race it hands over what the players' games have to tell each other. The race itself runs on the computer of whoever opened the game, so this can stay very small.

A game can be open to everybody, or have a password of four little pictures. In a game with a password, friends connect directly, and the lobby only introduces them to each other. Where a router does not allow that, the race goes through the lobby like any other.

**What goes through it:** two numbers for a name (the game turns them into words like the ones on its own lists), which cat, which track and settings, what everybody's paws are doing, where all the cats are, and miaows. An adopted cat is only a row of numbers for its looks. The name, breed and motto that somebody typed for it never leave their computer.

**What does not:** nobody can write anything to anybody, and there is no chat.

**Internet addresses:** in a game that is open to everybody, no player learns the address of another. In a game with a password they do: computers that are connected directly know each other's address, so the password should only go to people you know. To introduce two friends, the lobby hands a short message from one computer to the other, and the address is in it. It never writes an address down: it never looks at the address of whoever is asking, and it switches off the logs in which Cloudflare would keep it.

**What it writes down:** while a game is open, its version, track and settings, the two numbers of its host, and its password if it has one. When the game is over, it deletes all of that.

## Setting it up

This part is for whoever puts the game online. The lobby runs on Cloudflare's free plan, next to the race counter. The game does not know about it until step 3, and until then it has no online races and sends nothing.

1. You already have an account at Cloudflare if you have set up the race counter. If not, make a free one at [cloudflare.com](https://dash.cloudflare.com/sign-up).
2. Press this button, connect GitHub when it asks, and press **Create and deploy**. There is nothing to fill in this time.

   [![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/varkarrus/zoomies-grand-purrix/tree/main/lobby)

   The page that opens should already show the name `zoomies-lobby`. If it shows a list of your repositories instead, do not choose one, or Cloudflare builds the whole game and not the lobby. Press the button again: now that GitHub is connected, the right page comes up.

   Cloudflare shows you an address like `https://zoomies-lobby.your-name.workers.dev`. Open it: it should say that everything is fine. It also puts a copy of this folder into your GitHub account, as a small repository of its own. The lobby runs from that copy, so leave it there.
3. In the GitHub repository of the game, under **Settings > Secrets and variables > Actions > Variables**, add a variable called `LOBBY_URL` with this address. From the next version on, the game has online races.

To stop online races, delete the variable and bring out a new version. To stop at once, delete the program in Cloudflare: everything else in the game goes on as before.

**If it is ever too popular:** the free plan is enough for roughly 165 races a day with four people in each, or 320 with two. A race in which friends are connected directly needs only about a tenth of that. After that nobody can play online until midnight UTC, and it never costs anything.

## For those who look inside

- `src/games.js` decides everything: who gets a seat, who is told what, who is shown out. It knows nothing about Cloudflare.
- `src/index.js` connects it to Cloudflare: one small object for the list, one for each game. They sleep while nobody says anything.
- `PROTOCOL.md` has every message, for whoever writes the other end.
- `node tools/lobby.ts` (in the game's repository) runs these same two files on your own computer, races whole races through them, and throws every kind of nonsense at them.
- The copy in your GitHub account does not follow this folder by itself. When something changes in here, put the new `src` folder over there, and Cloudflare does the rest. Games that are running at that moment end.
- Somebody with bad intentions and a lot of time could use up the free plan for a day. Then online races pause until midnight UTC, and nothing else happens.
