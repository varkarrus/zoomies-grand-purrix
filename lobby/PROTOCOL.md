# What the lobby and the game say to each other

Protocol 1. Everything a client needs is in here; `src/games.js` is the same thing in code, and `tools/lobby.ts` has a small client that works (`House`, `packWord`, `readWord`, `packSteps`, `readSteps`, and `evening` for whole races).

There are two kinds of games:

- **Open to everybody.** Everything goes through the lobby, and no player learns the internet address of another.
- **With a password**, for friends. The host and each guest try to connect directly, and the lobby only introduces them. Their computers know each other's address from then on. Who sits where, start, `ready`, `go`, `end` and `left` stay with the lobby, and so does the race of everybody who cannot be reached directly.

So everything in here holds for both kinds, and "A game with a password" is what comes on top.

## Rules for everything

- WebSocket. `LOBBY_URL` is an `https://` address: use `wss://` with the same name. Any origin may connect (`null`, a frame on itch.io, the desktop app). There are three doors:

| Address | For | Then |
|---|---|---|
| `/1/list` | whoever looks for a game | say nothing but `ping` |
| `/1/open` | whoever opens a game (the host) | say `hi` with a `plan` within 15 s |
| `/1/join/<id>` | whoever joins one; `id` comes from the list (64 characters 0-9 a-f) | say `hi` within 15 s |

- Text messages are JSON objects with a kind in `t`. Binary messages are the race. In the browser: `ws.binaryType = 'arraybuffer'`.
- **Everybody sends the text `ping` every 25 s, always,** also in the list. **Whoever runs in a race sends it every 5 s, from `start` to `end`,** whichever way the race goes: if it goes directly, that is all the server hears. Cloudflare answers `pong` without waking the server.
- Browsers slow down the timers of a hidden tab: to one a second, and after five minutes to one a minute ([Chrome](https://developer.chrome.com/blog/timer-throttling-in-chrome-88); not while the page makes a sound or has a data channel open). The pings have to go on, or this person is shown out.
- **No words of anybody's own.** The server builds every message anew from the fields below. Fields it does not know are dropped. A field below that has the wrong form ends the connection (4001). The only text that goes from one player to another is the `sdp` of a `wire`: it is for the other browser and never for a screen.
- The server only checks forms: a track called `abc` passes. So a client checks every id, number and combination against its own tables before it uses it, never shows an id it does not know, and leaves the game if something is off.

### Forms

| Name | What it is |
|---|---|
| `version` | `"1.3.6"`: three numbers of up to three digits |
| `name` | `[a, b]`, whole numbers 0 to 255: places in our two lists of words |
| `cat` | `"bilbo"`: `^[a-z][a-z0-9]{1,11}$`, one of our cats. Or an adopted one: a list of 1 to 48 numbers, each between -16777215 and 16777215, and nothing else. What they mean is up to the game |
| `plan` | `{ course, cup, cc, laps, mirror, items }`. `course`: `^[a-z][a-z0-9]{1,15}(-[a-z])?$`. `cup`: like the id of a cat, or `null`. `cc`: 50, 100, 150, 200. `laps`: 1 to 9. `mirror`: true or false. `items`: `"normal"`, `"none"`, `"frantic"` |
| `lock` | `[a, b, c, d]`, whole numbers 0 to 15: a password of four little pictures. `null` or missing: none |
| `sdp` | how a browser describes itself to another one: 20 to 4000 characters, only printable ASCII and line ends, begins with `v=0`, and has exactly one line that begins with `m=`, which begins with `m=application ` |
| `seat` | 0 to 3. The host has 0 |
| `racer` | 0 to 7, the place of a cat in `cats`. -1: does not run in this race |
| `race` | number of the race in this game, from 1 on. The server counts |

### Limits

| | Host | Guest |
|---|---|---|
| A text message | 6000 characters | the same |
| A binary message | 65,546 bytes | 250 bytes |
| Messages | 40 a second, 240 at once after a hiccup | the same |
| Bytes | 160,000 a second, 1,000,000 at once | 8,000 a second, 64,000 at once |

At most 4 people in a game, 200 games in the list, 1000 people looking at it. At most 8 people may stand in the door of a game, connected but without a `hi`: when another one comes, whoever has stood there longest has to go (4008).

### Why a connection ended

The `code` of the close event. There is no text with it.

| Code | |
|---|---|
| 4001 | Nonsense: not one of these messages, or not in this form |
| 4002 | A message was too big |
| 4003 | Too many messages or bytes |
| 4004 | This game is over |
| 4005 | All seats are taken |
| 4006 | The game has another version (the list says which: `v`) |
| 4007 | The host has left: back to the list |
| 4008 | Nothing was heard from you for too long |
| 4009 | Forgotten: 20 minutes in the waiting room in which nobody did anything, a race of more than 20 minutes, or one for which the host was not `ready` after 3 |
| 4010 | Too many games, or too many people looking at the list |
| 4011 | The password is wrong or missing |
| 4012 | Too many wrong passwords for this game lately. Yours has not even been looked at: try again in a few seconds |
| 1006 | No connection: no internet, an `id` that never existed, a new version of the server, or the free plan is used up for today (until 00:00 UTC). If `/1/list` cannot be opened either, say that the cats are asleep |

To leave, close the connection. There is no message for it.

## The list

| From the server | Fields | When |
|---|---|---|
| `games` | `games`: list of `game` | once, right after connecting |
| `game` | `game` | one is new or has changed (up to 2 s later) |
| `gone` | `id` | one is over |

`game` = `{ id, v: version, name, ...plan, locked: true or false, people: 1 to 4, racing: true or false }`. `name` is the host's. `locked`: it has a password. Free seats: 4 - `people`. While `racing` one can join and runs in the next race. A click may be too late: be ready for 4004 and 4005 and take the next one.

*Quick race* (a suggestion): take a game with your own version, not `locked`, not racing, with a free seat, best the one with the most people. Otherwise open one, and keep the list open while you are alone in it: if there is another lonely one with a smaller `id`, close yours and join it. Then two people who press the button at the same moment still find each other.

## In a game: text

| To the server | Who | Fields | |
|---|---|---|---|
| `hi` | everybody, first and once | `v`: version, `name`, `cat`; the host also `plan`: a `plan`, and `lock`; a guest `key`: a `lock` | a `key` for an open game does not matter |
| `me` | everybody, any time | `name`, `cat` | another cat for the next race |
| `meow` | everybody, any time | `n`: 0 to 15 | one a second for each person, the others are dropped |
| `wire` | host to guest or guest to host, any time, **only with a password** | `to`: a seat (from a guest always 0), `n`: 0 to 1000000, `kind`: `offer`, `answer`, `lost`, and `sdp`, for `lost` `null` | to a seat where nobody sits: dropped, they may just have left. In an open game or from guest to guest: 4001 |
| `plan` | host, any time | the fields of a `plan`, right in the message | shown to everybody; for the next race. Send it when the player has decided, not while they are leafing through the tracks |
| `start` | host, while `state` is `waiting` | the fields of a `plan`, and `seed`: 0 to 4294967295, `still`: 0 to 1000000 (the game sends 0, see below), `cats`: 8 x `cat`, `seats`: 4 x `racer`, all different, the host's not -1, `grid`: the 8 start places (each 0 to 7 once, by racer) or `null` | otherwise ignored |
| `ready` | everybody who runs | `race` | the track is built, the race can begin |
| `end` | host | `race`, `order`: up to 8 different racers, first to last | the race is over. An empty `order`: called off |

| From the server | To | Fields | |
|---|---|---|---|
| `room` | everybody | `you`: your seat, `state`: `waiting`, `loading`, `racing`, `race`: the last one that was started, `plan`, `locked`: true or false, `seats`: 4 x `null` or `{ name, cat, racer, ready }`; for the host alone also `lock` (`null` in an open game) | after every change, always complete: just draw what it says |
| `start` | who runs | everything the host sent, and `race` | |
| `go` | who runs | `race` | everybody is ready. Now, in every house |
| `left` | everybody | `race`, `seat`, `racer` | somebody who runs has left. The host gives the cat to a bot: `sim.autopilot(racer)` |
| `asleep` | guests whose truths came through the server until just now | `on` | true: nothing but `ping` from the host for 3 s. false: they are back (so does any truth). Whoever changes over to a direct line may hear it once by mistake: while truths arrive, ignore it |
| `end` | who runs | `race`, `order` | then `room` with `waiting`; whoever has joined meanwhile is in the next one |
| `meow` | everybody, the sender too | `seat`, `n` | |
| `wire` | the one it is for | `from`: a seat, `n`, `kind`, `sdp` | |

### How a race goes

1. The host decides who runs where and sends `start`. For every seat that is taken: a racer. For the other cats: bots.
2. **Everybody, the host too, builds the race from the `start` that comes back,** not from what they sent. If somebody left at the last moment, their seat says -1 there, and their cat is a bot in every house from the beginning. `players` of the `RaceConfig` = all of `seats` that are not -1.
3. Is it the same course over there? The game asks that with the first complete truth: the host's `countStill(sim)` stands in it, and a guest whose own count is different leaves the race (`This is another course over there`). `still` in `start` is 0 and nobody looks at it, because the host's race does not exist yet when the button is pressed.
4. `ready`. When all have said it, or after 60 s if at least the host has, everybody gets `go`. Whoever is slower says `ready` later: they have been getting every truth all along, so they hear them one after the other and are in the race. (Or the host leaves them out until `room` says that they are `ready`, and then begins a new row of truths, see below.)
5. After `go` the race runs (below). What comes before `go` or after `end` is dropped by the server.
6. When the last person is home, the host lets the race run on for half a second, truths and all, and then sends `end`. (Over a direct line the last truth might come later than `end` otherwise.) Guests show the result when `end` is there: `order`, whatever their own race says.
7. The next race: `start` again, with the same people and whoever has joined.

## In a race: bytes

All numbers little-endian. The race number is `race & 255`.

**The truth, host to all who run** (the server passes it on as it is; send it once):

| Byte | |
|---|---|
| 0 | 1, and in a game where some are connected directly: for which seats it is, 32 for seat 1, 64 for seat 2, 128 for seat 3, added up. Without any of them: for everybody who runs. 16, the host's own seat, is nonsense |
| 1 | race number |
| 2 to 9 | for racers 0 to 7 how many ticks early their paws were (`Word.early`), signed, -126 to 126; 127 = nothing to say |
| 10 to the end | `Word.truth`, up to 65,536 bytes |

The first one has about 20 kB, the others 3 kB, now and then up to 13 kB. Every 6 ticks (`TELL`), 20 a second. They have to be heard completely and in order. WebSocket sees to that.

**A row of truths** begins with a complete one, and each of the others only says what has changed since the one before. Whoever has missed one, or comes in later, needs a new row (a new `Telling`). There can only be one row for everybody: two would be 40 messages a second, which is all the server takes from a connection, and three would end it after twelve seconds.

**Paws, guest to host:**

| Byte | |
|---|---|
| 0 | 2 |
| 1 | race number |
| 2 | 0; for the host the server writes the racer here, so nobody can move somebody else's cat |
| 3 | 0 |
| 4 to 7 | `Steps.tick`, unsigned |
| 8 to the end | `Steps.paws`, 4 bytes each, newest first: 0 to 60 of them |

- WebSocket loses nothing. So send each tick once: only those since your last message (`packSteps(race, guest.steps(), ticks since then)`), not 30 again and again.
- **Send every 6 ticks, 20 messages a second.** Every 4 ticks costs a third more of the free plan and gave nearly the same corrections in the test (7 instead of 8 cm for other people half of the time). Every 2 ticks is more than the server allows.
- `early` has to be about the oldest *new* tick of a message: with 6 ticks in it, that one has to be there in time as well. A `Host.take` that looks at the newest one is 5 ticks too optimistic, and then paws are always a little late.
- Without paws (8 bytes) it means "still here", and the host does not get it. With a `ping` every 5 s nobody needs that.

### When it gets quiet

What the server does:

| Nothing from | For | Then |
|---|---|---|
| the host in a race, but for pings | 3 s | the guests who got their truths through the server hear `asleep` |
| the host in a race, not even a `ping` | 15 s | the game is over: 4007 for the guests, 4008 for the host |
| a guest in a race, not even a `ping` | 15 s | 4008, the others get `left`, a bot takes over |
| anybody, otherwise | 150 s without a `ping` | 4008; the host: the game is over |

So a host whose computer is on but whose race stands still keeps the game open, for up to 20 minutes. After 15 s or so, offer the guests a way out.

What a guest should do who hears no truth: go on as if nothing had happened, and **stop running once their own race is 240 ticks (2 s) past the last truth**, with a friendly "Waiting for the host". (Every truth runs all that time again, and `Guest` remembers its own paws for 1024 ticks only.) The pings go on. When truths come again, everything goes on by itself. In the test, one guest heard nothing for 3 s and the other one was not heard for as long: the same result in every house.

What a host must do: never stop. In a hidden tab the race has to go on without frames.

Truths are not thrown away for somebody whose line is too slow. A guest whose truths stay more than about 3 s behind should leave by themselves.

## A game with a password

### The password

- Ask for the pictures **before** connecting: `hi` has to come within 15 s, and they are in it.
- The host says them once, in `hi`, and they stay as long as the game is open. The server writes them down for that long, never puts them into the list, and gives them back to the host alone (in `room`), who shows them to their friends. Best let the game draw them: people like to take four times the same fish.
- The server looks at things in this order: is the game over (4004), another version (4006), too many wrong passwords lately (4012), the password (4011), is there a seat (4005). So whoever does not know it learns no more than what is in the list anyway.
- Wrong ones are counted for the game as a whole, because the server does not know who is asking: ten at once, then one every 3 s. After a hundred wrong ones in the same game it is one every 10 s, after three hundred one every 30 s. As long as there are too many, the right one gets 4012 as well. Do not try again and again by yourself: let the player press the button.
- Twelve pictures make 20,736 passwords. A program that tries them all finds the right one within three hours in about 3 of 100 games, and needs three and a half days to be as good as sure of half of them. Enough for an evening among friends; it is not a bank.
- **Tell the players,** where the password is chosen and where it is typed in. Suggestion: "Friends connect directly, so your computers learn each other's internet address. Share the password only with people you know."

### How two browsers are introduced

1. The host begins, as soon as `room` shows a new guest: then the line is there long before the race. They make an `RTCPeerConnection` with the server `stun:stun.cloudflare.com:3478` ([free](https://developers.cloudflare.com/realtime/turn/faq/), it only tells a computer how it looks from outside), and two data channels, the same ones in both houses (`negotiated: true`, `id` 1 and 2): `truth` (complete and in order, as they are by themselves) and `paws` (`ordered: false, maxRetransmits: 0`).
2. `createOffer`, `setLocalDescription`, wait until all candidates are found, but not more than about 2 s, and send all of `localDescription.sdp` as `offer`, with a new `n`. There is no message for single candidates.
3. The guest gives it to `setRemoteDescription`, makes an answer in the same way, and sends it as `answer` with the same `n`. The host drops an answer whose `n` is not the one of the last offer to this seat.
4. Both channels are open: the line is there. Still not after 15 s, or something was thrown: close it and leave everything to the server. Some routers let nobody through. One or two more tries do no harm.
5. `lost`, with the `n` of the line: it did not work, or it is broken. Whoever hears it closes their end as well.

An `sdp` comes from somebody else's computer and has their address in it: give it to `RTCPeerConnection` and to nobody else, do not show it, do not keep it, and catch what is thrown. In Edge 159 it had 700 characters, and the line was open after a second. A computer with many networks writes more: beyond 4000 leave out lines with `a=candidate:`, first those with `tcp`, then those with `typ host`.

### The race from house to house

- **The same bytes as through the server.** But nobody checks them on the way: whoever reads them looks at size, kind and race number first. The host knows who is at the other end of a line, and takes the racer from there and not from byte 2.
- Truths go through `truth`, with 1 in byte 0. Paws go through `paws`, where things get lost: **every 2 ticks, and each time the last 30** (`REPEAT`).
- Everything else goes through the lobby as always, and so does `ping`, every 5 s. The connection to the lobby is the seat: whoever loses it is out of the game, even if the line still stands.
- The two ways know nothing of each other. A truth may be there before `go`: keep it, from `start` on. And `end` may overtake the last truths: that is why the host waits for half a second.

**Both ways in the same race.** The host sends every truth down each line, and once through the server for all who have none, with their seats in byte 0. If everybody has a line, the server gets none.

**Changing over in the middle.** Whoever changes over may have missed something. So the host begins a new row of truths, for everybody, whichever way they get it. A guest who gets a complete truth forgets the row before (a new `Hearing`), and drops whatever still arrives from it.

**When a line breaks,** the browser says so much too late: in Edge `disconnected` came 6 s after the last message, and `failed` after 16. So both sides watch for themselves. A guest who has heard nothing on the line for about a second sends their paws through the server again, the first time the last 30 ticks, and says `lost`. The host changes over when they hear that, when paws of this guest come through the server, or when none have come on the line for about a second.

**When a line opens during a race,** the simplest is to keep it for the next one. If you do use it at once: paws that come through the server in the first second were still on their way, and do not mean that the line is broken.

In the test, one guest goes directly from the start and the other one from second 6 on, then one line breaks after 12 s and the other one after 18, and after 24 one of them is back: the same result in every house.

## What it costs

Cloudflare's free plan, read on December 30, 2026 ([pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/), [limits](https://developers.cloudflare.com/durable-objects/platform/limits/)): 100,000 requests a day, twenty incoming WebSocket messages count as one, outgoing ones nothing. Also 13,000 GB-s of running time and 100,000 written rows a day. All of it starts again at 00:00 UTC.

With 20 messages a second from everybody, one person costs one request a second. The usual three laps take about 2 minutes 20 seconds until the last person is home, and connecting, waiting and the list add about 20 requests.

| People in the race | Requests for a race | Races a day |
|---|---|---|
| 2 | 315 | 320 |
| 3 | 455 | 220 |
| 4 | 600 | 165 |
| 2 to 4, all guests connected directly | 45 | 2200 |

Measured with the test server, three laps and three people: 187 requests a minute through the server, 124 when mostly one of the two guests was connected directly, 9.5 when both were. The table is calculated from that. In a direct race most requests are the server waking up every 10 to 15 s to see whether everybody is still there. Each time costs a written row as well, about 30 for a race, so the rows would be enough for 3000 of these races a day. Running time does not matter: objects that could sleep are not billed for it, and even if the whole race were, it would be enough for 700 races. The list is one object for everybody and only hears from a game when something changes.

## An adopted cat

For the lobby it is a row of numbers and nothing else. What they mean is the business of the game (`src/net/papers.ts` over there): looks, talents and voice. The name, breed and motto that somebody typed for it never travel, and the other houses give it a name from our own lists.

## For whoever changes something here

- A new message, or another form of an old one, needs a new number in the address (`/2/...`), and the old one has to go on working for as long as there are people with an older download.
- The truth is bytes to the server, and there are words in it (names of states, of items). It cannot tell them from words that a changed game has put there. So `Hearing` must only take words that it knows itself.
- An open game must never carry an address. `wire` is the only message with one in it, and `games.js` only takes it if the game has a password.
