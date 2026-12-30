// Where cats meet for online races of ZOOMIES! Grand Purrix: everything that decides something. The race itself runs in the host's game; here is only the list of open games,
// who sits in which of them, and the handing over of what host and guests have to tell each other. PROTOCOL.md says the same for whoever writes the other end.
//
// Nothing in here knows Cloudflare (index.js does), so tools/lobby.ts can run exactly this in Node. What it needs from outside:
//   a line   one open connection: send(data), close(code), kept() and keep(x) = a note that survives when the memory is wiped, pinged() = when it last said "ping" by itself (ms, or 0)
//   a place  what surrounds a game or the list: now(), wake(ms) = call look() about then, and somewhere to write things down (save, tell, put)
// The memory can be gone between any two messages. Whatever matters is therefore in the notes of the lines and in what the place has written down.
//
// Children play this. Nobody can write anything to anybody: a name is two numbers that stand for our own words, a miaow is one number, an adopted cat is a row of numbers.
// Whatever a client sends is never passed on as it came: every message is made anew from the few fields that are known and checked. Only the race itself goes through as it is,
// and that is bytes, not text.
//
// Whoever plays with strangers stays hidden: in an open game everything goes through here, and nobody learns anybody's internet address. A game with a password is for friends. There host and
// guest connect directly, and for that their browsers have to tell each other where they are (`wire`). That only exists in such a game, it is handed on, and it is never written down.

/** Seats in a game (the host has number 0), cats in a race. */
export const SEATS = 4, CATS = 8;
/** Sizes: letters in a text message, bytes of a truth with its head, bytes of one tick of paws, how many of those at once. */
export const TEXT = 6000, TRUTH = 65536, HEAD = 10, PAWS = 60;
/** Messages a second for each connection, and how many at once after a hiccup of the network. The same for bytes, for the host and for guests. */
export const RATE = 40, BURST = 240, HOST_BYTES = [160_000, 1_000_000], GUEST_BYTES = [8_000, 64_000];
/** A password is a few little pictures (the game shows twelve of the sixteen). Wrong ones: how many may be tried at once, and milliseconds until there is one more try: longer, the more wrong ones a game has seen. Friends who mistype never notice that, and a program that tries them all needs days. */
export const LOCK = 4, PICTURES = 16, TRIES = 10, tryAfter = (all) => (all < 100 ? 3_000 : all < 300 ? 10_000 : 30_000);
/** What two browsers say to each other before they connect directly: letters. */
export const WIRE = 4000;
/** Miaows: different ones, and milliseconds between two of the same person. */
export const MEOWS = 16, MEOW_GAP = 1000;
/** Milliseconds. HELLO: to say who one is. AWAY: without a ping in the waiting room (a hidden tab pings once a minute). SILENT: without a word or a ping in the middle of a race. ASLEEP: nothing but pings from the host in a race, until the guests are told.
 *  LOAD: to build the course; whoever is slower comes in late. IDLE: a waiting room in which nobody does anything. RACE: the longest race. */
export const HELLO = 15_000, AWAY = 150_000, SILENT = 15_000, ASLEEP = 3_000, LOAD = 60_000, IDLE = 20 * 60_000, RACE = 20 * 60_000;
/** The list is told about changes at most this often, and that a game still exists at least this often; whatever it has not heard of for STALE is gone. */
export const PACE = 2_000, FRESH = 5 * 60_000, STALE = 11 * 60_000;
/** Games in the list, people looking at it, and how many may stand in the door of a game who have not said yet who they are. */
export const GAMES = 200, WATCHERS = 1000, DOOR = 8;

/** Why a connection was ended: the code of the close event, which is all the other side gets to know. */
export const BYE = { nonsense: 4001, big: 4002, flood: 4003, gone: 4004, full: 4005, version: 4006, host: 4007, silent: 4008, forgotten: 4009, crowded: 4010, locked: 4011, patience: 4012 };

// ------------------------------------------------------------------------------------------------ what fits

const whole = (v, max, min = 0) => Number.isInteger(v) && v >= min && v <= max;
const word = (v, like) => typeof v === 'string' && like.test(v);
const row = (v, n, fits) => Array.isArray(v) && v.length === n && v.every(fits);
const VERSION = /^\d{1,3}\.\d{1,3}\.\d{1,3}$/, COURSE = /^[a-z][a-z0-9]{1,15}(-[a-z])?$/, ID = /^[a-z][a-z0-9]{1,11}$/, CCS = [50, 100, 150, 200], ITEMS = ['normal', 'none', 'frantic'];
/** One of our cats is its id. An adopted one is nothing but numbers (looks, talents, voice): its name, its breed and its motto were typed by somebody and stay at home. */
const isCat = (v) => (typeof v === 'string' ? ID.test(v) : Array.isArray(v) && v.length > 0 && v.length <= 48 && v.every((x) => typeof x === 'number' && Math.abs(x) <= 0xffffff));
/** A password, or null for none. */
const isLock = (v) => v === null || row(v, LOCK, (x) => whole(x, PICTURES - 1));
/** How a browser describes itself to another one (SDP): lines of plain letters, and in them exactly one offer, which is to exchange data. No camera, no microphone. */
const isSdp = (v) => word(v, /^v=0[\r\n][\r\n -~]{16,}$/) && v.length <= WIRE && row(v.split(/[\r\n]+/).filter((l) => l.startsWith('m=')), 1, (l) => l.startsWith('m=application '));
const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);

const person = (m) => (row(m.name, 2, (x) => whole(x, 255)) && isCat(m.cat) ? { name: m.name, cat: m.cat } : null);
const plan = (p) => (isObject(p) && word(p.course, COURSE) && (p.cup === null || p.cup === undefined || word(p.cup, ID)) && CCS.includes(p.cc) && whole(p.laps, 9, 1) && typeof p.mirror === 'boolean' && ITEMS.includes(p.items)
	? { course: p.course, cup: p.cup ?? null, cc: p.cc, laps: p.laps, mirror: p.mirror, items: p.items } : null);
/** All that a race is made of. `cats`: who runs, by racer. `seats`: which racer belongs to whom, -1 = sits this one out; everybody else is a bot. `grid`: who starts where. */
function setup(m) {
	const p = plan(m), once = (l) => new Set(l).size === l.length; if (!p || !whole(m.seed, 0xffffffff) || !whole(m.still, 1e6) || !row(m.cats, CATS, isCat)) return null;
	if (!row(m.seats, SEATS, (x) => whole(x, CATS - 1, -1)) || m.seats[0] < 0 || !once(m.seats.filter((x) => x >= 0))) return null;
	const grid = m.grid ?? null; if (grid !== null && !(row(grid, CATS, (x) => whole(x, CATS - 1)) && once(grid))) return null;
	return { ...p, seed: m.seed, still: m.still, cats: m.cats, seats: [...m.seats], grid };
}

// ------------------------------------------------------------------------------------------------ one game

/** One game, from the moment somebody opens it until they leave. Place: now, wake, save(x) = write down (null: forget everything), tell(entry) = to the list (null: take it off). */
export class Game {
	constructor(place, kept, lines) {
		this.place = place; /** What is written down: version, plan, password, state, number of the race, when all that began, and what the list was told last. Null: nobody has opened this game, or it is over. */ this.g = kept ?? null;
		this.all = new Map(); for (const l of lines) { const seat = l.kept(); if (seat) this.all.set(l, this.record(seat)); }
		this.looked = 0; this.asleep = false; this.dirty = false;
	}
	/** Whatever does not matter after a while without messages stands beside the seat: how much somebody may still send, when they last miaowed, when a truth last went to them through here, and whether they have been told that the host sleeps. */
	record(seat) { const now = this.place.now(); return { seat, heard: seat.heard, messages: BURST, bytes: Infinity, at: now, meow: 0, fed: 0, told: false }; }

	/** Somebody has connected, to open this game or to join it. They say who they are in their first message. */
	open(line, host) {
		if (!host && this.g && !this.host()) this.over(BYE.host); // Cloudflare has started this object anew and its connections are gone: nobody will ever come back here
		if (host ? this.g || this.all.size : !this.g) { if (!this.g && !host) this.place.tell(null); return line.close(BYE.gone); } // not there any more: then it should not be in the list either
		const door = [...this.all].filter(([, c]) => c.seat.n < 0); if (door.length >= DOOR) this.out(door.reduce((a, b) => (b[1].seat.heard < a[1].seat.heard ? b : a))[0], BYE.silent); // the one who has been standing there longest makes room: a friend says at once who they are, so nobody can keep them out by just standing there
		const seat = { n: -1, host, heard: this.place.now() }; line.keep(seat); this.all.set(line, this.record(seat)); this.settle();
	}

	/** A message, as text or as an ArrayBuffer. */
	hear(line, data) {
		const c = this.all.get(line); if (!c) return; // already shown out, and this was still on its way
		const now = this.place.now(), text = typeof data === 'string', size = text ? data.length : data.byteLength, host = c.seat.n === 0;
		c.heard = now; if (now - c.seat.heard > 5000) { c.seat.heard = now; line.keep(c.seat); }
		if (size > (text ? TEXT : host ? TRUTH + HEAD : HEAD + PAWS * 4)) return this.out(line, BYE.big);
		if (!this.afford(c, size, now, c.seat.host ? HOST_BYTES : GUEST_BYTES)) return this.out(line, BYE.flood);
		if (host && this.asleep) { this.asleep = false; this.say({ t: 'asleep', on: false }, (o) => o.told); }
		if (data === 'ping') return line.send('pong');
		if (!(text ? this.words(line, c, data, now) : this.race(c, new Uint8Array(data), now))) return this.out(line, BYE.nonsense);
		if (now - this.looked >= 1000) this.look(); else if (text) this.settle();
	}
	afford(c, size, now, [rate, most]) {
		const s = Math.max(0, now - c.at) / 1000; c.at = now; c.messages = Math.min(BURST, c.messages + s * RATE) - 1; c.bytes = Math.min(most, c.bytes + s * rate) - size; return c.messages >= 0 && c.bytes >= 0;
	}

	/** Bytes: the race. The host's truth goes to everybody who runs, or only to the seats it names (the others are connected directly); a guest's paws go to the host. False: that was neither. What arrives before or after its race is simply dropped: it was on its way when things changed. */
	race(c, b, now) {
		const { n, racer } = c.seat, runs = this.g?.state === 'racing' && racer >= 0 && b[1] === (this.g.race & 255), to = b[0] >> 4; // one bit for each seat, none = everybody
		if (n === 0 && (b[0] & 15) === 1 && !(to & 1) && b.length > HEAD) { if (runs) for (const [l, o] of this.all) if (o.seat.racer >= 0 && o !== c && (!to || (to >> o.seat.n) & 1)) { o.fed = now; l.send(b); } return true; }
		if (n > 0 && b[0] === 2 && b.length >= 8 && b.length % 4 === 0) { if (runs && b.length > 8) { b[2] = racer; this.host()?.[0].send(b); } return true; } // whose paws they are says the server, not the sender; without any paws it only means "still here"
		return false;
	}

	/** Text: everything else. False: nonsense, and whoever talks nonsense is shown out. */
	words(line, c, data, now) {
		let m; try { m = JSON.parse(data); } catch { return false; } if (!isObject(m)) return false; const { seat } = c, g = this.g, boss = seat.n === 0;
		if (seat.n < 0) { if (m.t !== 'hi') return false; return this.arrive(line, c, m, now); }
		switch (m.t) {
			case 'me': { const p = person(m); if (!p) return false; Object.assign(seat, p); line.keep(seat); this.touch(); this.room(); return true; } // another cat, another name
			case 'meow': { if (!whole(m.n, MEOWS - 1)) return false; if (now - c.meow >= MEOW_GAP) { c.meow = now; g.touched = now; this.say({ t: 'meow', seat: seat.n, n: m.n }); } return true; }
			case 'ready': if (!whole(m.race, 1e6)) return false; if (g.state !== 'waiting' && m.race === g.race && seat.racer >= 0 && !seat.ready) { seat.ready = true; line.keep(seat); this.room(); this.set(); } return true;
			case 'wire': { // two friends want to connect directly: only in a game with a password, for in an open one nobody may ever learn an address
				const { to, n, kind } = m, sdp = m.sdp ?? null; if (!g.lock || !whole(to, SEATS - 1) || boss === (to === 0) || !whole(n, 1e6) || !(kind === 'lost' ? sdp === null : (kind === 'offer' || kind === 'answer') && isSdp(sdp))) return false;
				this.say({ t: 'wire', from: seat.n, n, kind, sdp }, (o) => o.seat.n === to); return true; // nobody there: they have just left
			}
			case 'plan': { const p = boss && plan(m); if (!p) return false; g.plan = p; this.touch(); this.room(); return true; }
			case 'start': {
				const s = boss && setup(m); if (!s) return false; if (g.state !== 'waiting') return true; const { seed, still, cats, seats, grid, ...p } = s, here = new Map(this.seated().map(([l, o]) => [o.seat.n, [l, o]]));
				for (let n = 0; n < SEATS; n++) { if (!here.has(n)) seats[n] = -1; else { const [l, o] = here.get(n); o.seat.racer = seats[n]; o.seat.ready = false; o.fed = 0; l.keep(o.seat); } } // somebody may have left while the host was pressing the button: that cat gets a bot in every house
				g.plan = p; g.state = 'loading'; g.at = now; g.race++; this.asleep = false; this.touch(); this.say({ t: 'start', race: g.race, ...p, seed, still, cats, seats, grid }, (o) => o.seat.racer >= 0); this.room(); return true;
			}
			case 'end': {
				if (!boss || !whole(m.race, 1e6) || !Array.isArray(m.order) || m.order.length > CATS || !m.order.every((x) => whole(x, CATS - 1)) || new Set(m.order).size < m.order.length) return false; if (g.state === 'waiting' || m.race !== g.race) return true;
				this.say({ t: 'end', race: g.race, order: m.order }, (o) => o.seat.racer >= 0); for (const [l, o] of this.seated()) { o.seat.racer = -1; o.seat.ready = false; l.keep(o.seat); }
				g.state = 'waiting'; g.at = now; this.touch(); this.room(); return true;
			}
		}
		return false;
	}

	/** The first message: whoever opens a game brings the plan and, if it is only for friends, a password. Whoever joins needs the same version and that password. */
	arrive(line, c, m, now) {
		const { host } = c.seat, who = person(m), p = host ? plan(m.plan) : true, lock = (host ? m.lock : m.key) ?? null; if (!who || !p || !word(m.v, VERSION) || !isLock(lock)) return false;
		if (host) this.g = { v: m.v, plan: p, lock, state: 'waiting', race: 0, at: now, touched: now, told: '', toldAt: 0 }; else { const no = this.refuse(m.v, lock, now); if (no) { this.out(line, no); return true; } }
		c.seat = { ...who, n: host ? 0 : this.free(), host, racer: -1, ready: false, heard: now }; line.keep(c.seat); this.touch(); this.room(); return true;
	}
	/** Why somebody may not come in; 0 = they may. In this order, so that nobody without the password learns more than what is in the list anyway. */
	refuse(v, key, now) {
		const { g } = this, h = g && this.host(); if (!h) return BYE.gone; if (v !== g.v) return BYE.version;
		if (g.lock) {
			const [l, { seat }] = h, wrong = Math.max(0, (seat.wrong ?? 0) - Math.max(0, now - (seat.tried ?? 0)) / tryAfter(seat.all ?? 0)); if (wrong > TRIES - 1) return BYE.patience; // without looking at the key, or whoever tries all of them would find the right one after all
			if (!key?.every((x, i) => x === g.lock[i])) { if (key) { seat.wrong = wrong + 1; seat.all = (seat.all ?? 0) + 1; seat.tried = now; l.keep(seat); } return BYE.locked; } // counted on the host's connection: that outlives the memory and costs no written row
		}
		return this.free() < 0 ? BYE.full : 0;
	}

	/** Everybody has built the course, or it has taken too long: the race begins. Never without the host. */
	set() {
		const g = this.g, now = this.place.now(); if (g?.state !== 'loading') return; const run = this.seated().filter(([, o]) => o.seat.racer >= 0); if (now >= g.at + LOAD ? !this.host()?.[1].seat.ready : !run.every(([, o]) => o.seat.ready)) return;
		g.state = 'racing'; g.at = now; this.dirty = true; this.say({ t: 'go', race: g.race }, (o) => o.seat.racer >= 0); this.room();
	}

	/** A connection is gone. If the memory was wiped in the meantime nobody here knows it any more, but its note still says who that was. */
	gone(line) {
		const seat = this.all.get(line)?.seat ?? line.kept(); if (!seat) return; this.all.delete(line); const { n, racer } = seat; if (n === 0) { if (this.g) this.over(BYE.host); return; }
		if (n > 0 && this.g && !this.seated().some(([, c]) => c.seat.n === n)) { this.touch(); if (racer >= 0) this.say({ t: 'left', race: this.g.race, seat: n, racer }); this.room(); this.set(); } this.settle(); // the host gives that cat a bot
	}
	out(line, code) { line.close(code); this.gone(line); }
	/** No host, no game. */
	over(code) { for (const l of this.all.keys()) l.close(code); this.all.clear(); this.g = null; this.place.tell(null); this.place.save(null); }
	/** The list has no room for another game. */
	crowded() { if (this.g) this.over(BYE.crowded); }
	/** The list has not heard what it was told: once more in ten seconds. */
	unheard() { if (this.g) { this.g.told = ''; this.g.toldAt = this.place.now() + 10_000 - PACE; this.dirty = true; this.settle(); } }

	seated() { return [...this.all].filter(([, c]) => c.seat.n >= 0); }
	host() { for (const e of this.all) if (e[1].seat.n === 0) return e; return null; }
	free() { const taken = this.seated().map(([, c]) => c.seat.n); for (let n = 1; n < SEATS; n++) if (!taken.includes(n)) return n; return -1; }
	touch() { this.g.touched = this.place.now(); this.dirty = true; }
	say(m, to = () => true) { const x = JSON.stringify(m); for (const [l, c] of this.seated()) if (to(c)) l.send(x); }
	/** Who is here and what is going on, to everybody, after every change: so nobody has to remember anything. */
	room() {
		const g = this.g, seats = Array(SEATS).fill(null); for (const [, { seat: s }] of this.seated()) seats[s.n] = { name: s.name, cat: s.cat, racer: s.racer, ready: s.ready };
		for (const [l, c] of this.seated()) l.send(JSON.stringify({ t: 'room', you: c.seat.n, state: g.state, race: g.race, plan: g.plan, locked: !!g.lock, lock: c.seat.n === 0 ? g.lock : undefined, seats })); // the pictures are only for the host, who shows them to their friends
	}
	entry() { const g = this.g; return { v: g.v, name: this.host()?.[1].seat.name ?? [0, 0], ...g.plan, locked: !!g.lock, people: this.seated().length, racing: g.state !== 'waiting' }; }

	/** When somebody counts as gone if nothing more is heard from them. A race that goes directly from house to house is as quiet as a waiting room here: then the pings have to be enough. */
	until(l, { seat, heard }) { const { state, at } = this.g, runs = state === 'racing' && seat.racer >= 0; return Math.max(heard, seat.heard, l.pinged(), runs ? at : 0) + (runs ? SILENT : AWAY); }
	/** What time brings: who has gone quiet, who has never said a word, what has been forgotten. Called about once a second while a race goes through here, otherwise when the place wakes us. */
	look() {
		const now = this.looked = this.place.now();
		for (const [l, c] of [...this.all]) if (c.seat.n < 0 && now >= c.seat.heard + HELLO) this.out(l, BYE.silent); if (!this.g) return this.settle();
		if (!this.host()) return this.over(BYE.host); // everything was started anew, and the connections did not survive that
		if (now >= (this.g.state === 'waiting' ? this.g.touched + IDLE : this.g.at + (this.g.state === 'racing' ? RACE : LOAD * 3))) return this.over(BYE.forgotten);
		this.set(); for (const [l, c] of this.seated()) if (now >= this.until(l, c)) { this.out(l, BYE.silent); if (!this.g) return; }
		if (this.g.state === 'racing' && !this.asleep) { const [, h] = this.host(), last = Math.max(h.heard, h.seat.heard, this.g.at); if (now - last >= ASLEEP) { this.asleep = true; this.say({ t: 'asleep', on: true }, (o) => (o.told = o.fed > last - 1000)); } } // a ping does not count here: it only says that the computer is still on. And only to those whose truths came through here until just now: about the others the server knows nothing
		this.settle();
	}
	/** After everything that has happened: tell the list, write down what has changed, and ask to be woken for whatever ends by itself. */
	settle() {
		const g = this.g, now = this.place.now(); let next = Infinity; for (const c of this.all.values()) if (c.seat.n < 0) next = Math.min(next, c.seat.heard + HELLO);
		if (g) {
			const e = this.entry(), text = JSON.stringify(e); if (now >= g.toldAt + (text === g.told ? FRESH : PACE)) { g.told = text; g.toldAt = now; this.dirty = true; this.place.tell(e); }
			next = Math.min(next, g.toldAt + (text === g.told ? FRESH : PACE), g.state === 'waiting' ? g.touched + IDLE : g.state === 'loading' ? (now < g.at + LOAD ? g.at + LOAD : now + SILENT) : Infinity, ...this.seated().map(([l, c]) => this.until(l, c)));
			if (this.dirty) this.place.save(g);
		}
		this.dirty = false; if (next < Infinity) this.place.wake(Math.max(next, now + 1000));
	}
}

// ------------------------------------------------------------------------------------------------ the list

/** All open games, for everybody who looks for one. Place: now, wake, put(id, x) = write down one game (null: forget it). `kept`: all that was written down, as [id, x]. */
export class List {
	constructor(place, kept, lines) { this.place = place; this.games = new Map(kept); this.all = new Set(); for (const l of lines) if (l.kept()) this.all.add(l); }

	open(line) { if (this.all.size >= WATCHERS) return line.close(BYE.crowded); line.keep({ heard: this.place.now() }); this.all.add(line); line.send(JSON.stringify({ t: 'games', games: [...this.games].map(([id, x]) => ({ id, ...x.entry })) })); }
	/** Whoever looks at the list has nothing to say but "ping". */
	hear(line, data) { if (!this.all.has(line)) return; if (data === 'ping') return line.send('pong'); this.all.delete(line); line.close(BYE.nonsense); }
	gone(line) { this.all.delete(line); }

	/** A game says how it is (null: over). False: there are too many. */
	tell(id, entry) {
		const old = this.games.get(id), now = this.place.now(); if (!entry) { if (old) this.drop(id); return true; } if (!old && this.games.size >= GAMES) { this.look(); if (this.games.size >= GAMES) return false; }
		const x = { entry, until: now + STALE }; this.games.set(id, x); this.place.put(id, x); if (JSON.stringify(old?.entry) !== JSON.stringify(entry)) this.say({ t: 'game', game: { id, ...entry } }); this.place.wake(x.until); return true;
	}
	drop(id) { this.games.delete(id); this.place.put(id, null); this.say({ t: 'gone', id }); }
	say(m) { const x = JSON.stringify(m), now = this.place.now(); for (const l of [...this.all]) if (now - Math.max(l.kept()?.heard ?? 0, l.pinged()) >= AWAY) { this.all.delete(l); l.close(BYE.silent); } else l.send(x); }
	/** Games that have not been heard of for too long: their object has broken down without saying goodbye. */
	look() { const now = this.place.now(); let next = Infinity; for (const [id, x] of [...this.games]) if (now >= x.until) this.drop(id); else next = Math.min(next, x.until); if (next < Infinity) this.place.wake(next); }
}
