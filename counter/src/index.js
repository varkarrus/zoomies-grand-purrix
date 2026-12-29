// Counts races of ZOOMIES! Grand Purrix, for those players who said yes to it.
//   POST /       one finished (or abandoned) race: one row in the database. Everything that does not look exactly like a race is thrown away.
//   GET  /       the results, for whoever knows the password
//   GET  /races  all rows as a table for a spreadsheet (same password)
// Nothing in here reads who is asking: no internet address, no browser, no cookie of a player. A row knows the week, not the hour.

import { CATS, TRACKS } from './names.js';

const DAILY = 20000; // rows a day; the free plan can write 100,000, and somebody with too much time should not be able to use them all up
const MANY = 20000; // with more rows than this the page starts with the newest version instead of all of them: the free plan reads 5 million rows a day
const FALL = 3.3; // seconds until somebody who fell is back at full speed (the average of 250 falls), to weigh falls against lost speed
const WORD = /^[a-z0-9][a-z0-9_-]{0,31}$/i;
const MODES = ['gp', 'versus', 'boxes', 'timetrial', 'school', 'battle', 'online'], ENDS = ['done', 'left', 'shut', 'again'], HANDS = ['keys', 'pad', 'touch'], CCS = [50, 100, 150, 200], STEPS = [0, 6, 21, 101];

// name of the column, its type, and what a value has to be like
const whole = (max) => (v) => (Number.isInteger(v) && v >= 0 && v <= max ? v : undefined);
const time = (v) => (v === null ? null : typeof v === 'number' && v >= 0 && v <= 3600 ? Math.round(v * 10) / 10 : undefined);
const oneOf = (list) => (v) => (list.includes(v) ? v : undefined);
const word = (v) => (typeof v === 'string' && WORD.test(v) ? v : undefined);
/** A short list of short lists, each of which has to look like `fits`. Written down as text. */
const listOf = (...fits) => (v) => (Array.isArray(v) && v.length <= 40 && v.every((x) => Array.isArray(x) && x.length === fits.length && x.every((y, i) => fits[i](y) !== undefined)) ? JSON.stringify(v) : undefined);
const COLUMNS = [
	['version', 'TEXT', (v) => (typeof v === 'string' && /^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(v) ? v : undefined)],
	['mode', 'TEXT', oneOf(MODES)], ['track', 'TEXT', word], ['cc', 'INTEGER', oneOf(CCS)], ['laps', 'INTEGER', whole(9)], ['mirror', 'INTEGER', oneOf([0, 1])],
	['humans', 'INTEGER', whole(4)], // players in front of the same screen
	['cat', 'TEXT', word], // 'own' for every adopted cat
	['races', 'INTEGER', oneOf(STEPS)], // how many races this player has run so far: at least 0, 6, 21 or 101
	['hands', 'TEXT', oneOf(HANDS)], ['help', 'INTEGER', whole(3)], // 1 runs by itself, 2 steering help
	['ending', 'TEXT', oneOf(ENDS)], // over the line, went back to the menu, closed the game, started again
	['place', 'INTEGER', whole(8)], ['seconds', 'REAL', time], ['best_lap', 'REAL', time],
	['winner', 'REAL', time], ['robots', 'REAL', time], // the time of whoever won, and the middle one of the robots
	['medal', 'INTEGER', whole(3)], // time trials: 0 none, 1 bronze, 2 silver, 3 gold
	['reached', 'INTEGER', whole(100)], // how much of the race was run, in per cent
	['hits', 'INTEGER', whole(999)], // by items
	// where on the lap in per cent, the side way they were on or had come off, how many seconds ago that was, and why: 0 fell, 1 cut a corner, 2 reached for the way and missed it
	['falls', 'TEXT', listOf(whole(100), (v) => (v === '' ? v : word(v)), (v) => (typeof v === 'number' && v >= 0 && v <= 10 ? v : undefined), oneOf([0, 1, 2]))],
	['ways', 'TEXT', listOf(word, whole(99))], // side ways, and how often each was tried
	// where they lost their speed without falling, in the same words; why: 0 ran into something, 1 a climb that came to nothing, 2 slow ground, 3 something of the course ran into them, 4 anything else; and how many seconds it cost
	['slumps', 'TEXT', listOf(whole(100), (v) => (v === '' ? v : word(v)), (v) => (typeof v === 'number' && v >= 0 && v <= 10 ? v : undefined), oneOf([0, 1, 2, 3, 4]), (v) => (typeof v === 'number' && v >= 0 && v <= 60 ? v : undefined))],
];

/** A row for the database, or null if this is not a race. */
export function race(raw) {
	if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
	const row = COLUMNS.map(([name, , fits]) => fits(raw[name] === undefined ? null : raw[name]));
	return row.includes(undefined) ? null : row; // whatever else a later game may send along is not looked at and not kept
}
/** 2027-W03. Weeks start on Monday, and the first one of a year is the one with its first Thursday. */
export function week(now) {
	const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())); d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
	return `${d.getUTCFullYear()}-W${String(Math.ceil(((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7)).padStart(2, '0')}`;
}

let made = null;
const tables = (db) => (made ??= db.batch([
	db.prepare(`CREATE TABLE IF NOT EXISTS races (week TEXT NOT NULL, ${COLUMNS.map(([name, type]) => `${name} ${type}`).join(', ')})`),
	db.prepare('CREATE INDEX IF NOT EXISTS by_version ON races (version)'),
	db.prepare('CREATE TABLE IF NOT EXISTS days (day TEXT PRIMARY KEY, n INTEGER NOT NULL)'),
]).catch((e) => { made = null; throw e; }));

const say = (status, body = null, type = 'text/plain; charset=utf-8', more = {}) => new Response(body, { status, headers: { 'content-type': type, 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'x-content-type-options': 'nosniff', ...more } });

async function count(request, db) {
	if (Number(request.headers.get('content-length') ?? 0) > 5000) return say(413);
	const text = await request.text(); if (text.length > 5000) return say(413);
	let row = null; try { row = race(JSON.parse(text)); } catch { /* not even JSON */ } if (!row) return say(400);
	await tables(db); const now = new Date(), day = now.toISOString().slice(0, 10);
	const today = await db.prepare('INSERT INTO days (day, n) VALUES (?, 1) ON CONFLICT (day) DO UPDATE SET n = n + 1 WHERE n < ? RETURNING n').bind(day, DAILY).first(); if (!today) return say(429);
	await db.prepare(`INSERT INTO races (week, ${COLUMNS.map((c) => c[0]).join(', ')}) VALUES (?${', ?'.repeat(COLUMNS.length)})`).bind(week(now), ...row).run();
	return say(204);
}

// ---------------------------------------------------------------------------------------------------- the results

const safe = (x) => String(x ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const hash = async (text) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, '0')).join('');
/** Comparing takes the same time whether the first letter is wrong or the last. */
const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < Math.min(a.length, b.length); i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

const CSS = `body{margin:0;background:#ffb52e;color:#2a1f3d;font:16px/1.5 system-ui,sans-serif}main{max-width:62rem;margin:0 auto;padding:1.2rem}h1{font-size:1.7rem;margin:.4rem 0}h2{font-size:1.2rem;margin:0 0 .2rem}section{background:#fff6e3;border:3px solid #2a1f3d;border-radius:14px;padding:1rem 1.1rem;margin:1rem 0;overflow-x:auto}p{margin:.2rem 0 .8rem}table{border-collapse:collapse;width:100%}th,td{text-align:right;padding:.3rem .55rem;border-top:1px solid #ead9b8;white-space:nowrap;font-variant-numeric:tabular-nums}th{border:0;font-size:.85rem;line-height:1.25;white-space:normal;vertical-align:bottom}th:first-child,td:first-child{text-align:left}.few{opacity:.55}form{display:flex;gap:.6rem;flex-wrap:wrap;align-items:end}input,button,select{font:inherit;padding:.5rem .7rem;border:2px solid #2a1f3d;border-radius:9px;background:#fff}button{background:#c8244a;color:#fff;font-weight:700}.lap{display:block;height:2.2rem;width:18rem;border-bottom:2px solid #2a1f3d}.lap path{fill:#c8244a}.lap .slow{fill:#7455e8}a{color:#a81b3c}`;
const page = (title, body, status = 200, more = {}) => say(status, `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><style>${CSS}</style><main><h1>${title}</h1>${body}</main></html>`, 'text/html; charset=utf-8', { 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'", ...more });
const door = (wrong) => page('ZOOMIES! Race counter', `<section><h2>Who is there?</h2><p>${wrong ? 'That was not it. ' : ''}The numbers are for whoever set this up.</p><form method="post" action="/look"><label>Password<br><input name="password" type="password" autocomplete="current-password" required autofocus></label><button>Let me in</button></form></section>`, wrong ? 403 : 200);

const pc = (x) => (x === null || x === undefined ? '' : `${Math.round(x * 100)} %`), dec = (x, n = 1) => (x === null || x === undefined ? '' : Number(x).toFixed(n));
const clock = (s) => (s === null || s === undefined ? '' : `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`);
const table = (heads, rows, few = 10) => (rows.length ? `<table><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr${r.n < few ? ' class="few"' : ''}>${r.cells.map((c) => `<td>${c?.html ?? safe(c)}</td>`).join('')}</tr>`).join('')}</table>` : '<p>Nothing here yet.</p>');

async function results(db, url) {
	await tables(db); const asked = url.searchParams.get('version'), { results: versions } = await db.prepare('SELECT version, COUNT(*) n, MAX(rowid) newest FROM races GROUP BY version ORDER BY newest DESC LIMIT 30').all(), total = versions.reduce((a, v) => a + v.n, 0);
	const version = versions.some((v) => v.version === asked) ? asked : asked === null && total > MANY ? versions[0].version : '', when = version ? 'WHERE version = ?1' : 'WHERE 1', all = (sql) => (version ? db.prepare(sql).bind(version) : db.prepare(sql));
	const RUN = `${when} AND ending = 'done' AND mode IN ('gp', 'versus') AND humans = 1`, part = (i) => `json_extract(x.value, '$[${i}]')`, STRETCHES = [...Array(20).keys()];
	// every fall (what: 5) and every time somebody lost their speed (what: 0 to 4) on its own: which of twenty stretches of the lap, how many seconds it cost, and side: 0 on the road, 1 on a side way, 2 within five seconds after it, 3 reached for it and missed
	const mishap = (list, side, what, cost) => `SELECT races.rowid id, track, ${part(1)} way, MIN(${part(0)} / 5, 19) spot, CASE ${side} WHEN ${part(1)} = '' OR ${part(2)} > 5 THEN 0 WHEN ${part(2)} > 0 THEN 2 ELSE 1 END side, ${what} what, ${cost} cost FROM races, json_each(races.${list}) x ${when}`;
	const ALL = `${mishap('falls', `WHEN ${part(3)} = 2 THEN 3`, 5, FALL)} UNION ALL ${mishap('slumps', '', part(3), part(4))}`;
	const [weeks, tracks, spots, places, ways, trials, robots, cats] = (await db.batch([
		all(`SELECT week, COUNT(*) n FROM races ${when} GROUP BY week ORDER BY week DESC LIMIT 8`),
		all(`SELECT track, COUNT(*) n, AVG(ending IN ('left', 'shut')) gone, AVG(ending = 'again') again, AVG(CASE WHEN ending = 'done' AND mode IN ('gp', 'versus') THEN place END) place, AVG(json_array_length(falls)) falls, AVG(json_array_length(slumps)) slumps, AVG(json_array_length(falls) * ${FALL} + (SELECT TOTAL(${part(4)}) FROM json_each(races.slumps) x)) lost, AVG(hits) hits FROM races ${when} GROUP BY track ORDER BY n < 10, gone DESC, n DESC LIMIT 200`),
		all(`SELECT track, ${STRETCHES.map((i) => `SUM(spot = ${i} AND what = 5) f${i}, SUM(spot = ${i} AND what < 5) s${i}`).join(', ')} FROM (${ALL}) GROUP BY track`),
		all(`WITH t AS (SELECT track, COUNT(*) n FROM races ${when} GROUP BY track) SELECT e.track, spot, side, CASE side WHEN 0 THEN '' ELSE way END road, t.n, COUNT(DISTINCT id) hit, SUM(what = 5) falls, SUM(what = 0) walls, SUM(what = 1) climbs, SUM(what = 2) mud, SUM(what = 3) things, SUM(what = 4) rest, SUM(cost) / t.n lost FROM (${ALL}) e JOIN t ON t.track = e.track GROUP BY e.track, spot, side, road ORDER BY t.n < 10, lost DESC LIMIT 40`),
		all(`WITH e AS (${ALL}), d AS (SELECT track, way, SUM(side = 1 AND what = 5) deck, SUM(side = 2 AND what = 5) after, SUM(side = 1 AND what < 5) slow, SUM(side = 2 AND what < 5) limp, SUM(side = 3) missed, SUM(CASE WHEN side < 3 THEN cost ELSE 0 END) lost FROM e WHERE side > 0 GROUP BY track, way), s AS (SELECT track, way, spot, MAX(n) FROM (SELECT track, way, spot, COUNT(*) n FROM e WHERE side = 2 GROUP BY track, way, spot) GROUP BY track, way),
			w AS (SELECT track, ${part(0)} way, SUM(${part(1)}) tries, COUNT(*) used FROM races, json_each(races.ways) x ${when} GROUP BY track, way)
			SELECT w.*, IFNULL(deck, 0) deck, IFNULL(after, 0) after, IFNULL(slow, 0) slow, IFNULL(limp, 0) limp, IFNULL(missed, 0) missed, IFNULL(lost, 0) lost, spot, COUNT(*) OVER () AS many FROM w LEFT JOIN d ON d.track = w.track AND d.way = w.way LEFT JOIN s ON s.track = w.track AND s.way = w.way ORDER BY tries < 10, IFNULL(lost, 0) / tries DESC, tries DESC LIMIT 60`),
		all(`SELECT track, cc, COUNT(*) n, AVG(medal >= 1) bronze, AVG(medal >= 2) silver, AVG(medal >= 3) gold, MIN(seconds) best, AVG(seconds) mean FROM races ${when} AND mode = 'timetrial' AND ending = 'done' AND help = 0 GROUP BY track, cc ORDER BY n < 10, gold DESC, track, cc LIMIT 200`),
		all(`SELECT cc, races, COUNT(*) n, AVG(place) place, AVG(place = 1) won, AVG(place = 8) last, AVG(seconds - robots) gap FROM races ${RUN} GROUP BY cc, races ORDER BY cc, races LIMIT 40`),
		all(`SELECT cat, COUNT(*) n, AVG(place) place, AVG(place = 1) won, AVG(place <= 3) top FROM races ${RUN} GROUP BY cat ORDER BY n < 30, place LIMIT 80`),
	])).map((r) => r.results);
	const bars = new Map(spots.map((f) => [f.track, STRETCHES.map((i) => [f[`f${i}`], f[`s${i}`]])])), races = new Map(tracks.map((t) => [t.track, t.n])), share = (spot) => `${spot * 5} to ${spot * 5 + 5} %`;
	const lap = (track) => { const s = bars.get(track); if (!s) return ''; const sum = s.map(([a, b]) => a + b), top = Math.max(...sum), high = (n) => Math.round((n / top) * 29), draw = (f) => s.map(([a, b], i) => f(a, b, i * 10)).join(''); return { html: `<svg class="lap" viewBox="0 0 200 30" role="img"><title>Most trouble at ${share(sum.indexOf(top))} of the lap: ${top} times</title><path d="${draw((a, b, x) => (a ? `M${x} 30v${-high(a)}h9V30` : ''))}"/><path class="slow" d="${draw((a, b, x) => (b ? `M${x} ${30 - high(a)}V${30 - high(a + b)}h9V${30 - high(a)}` : ''))}"/></svg>` }; };
	const step = { 0: 'up to 5', 6: '6 to 20', 21: '21 to 100', 101: 'more than 100' }, track = (id) => TRACKS[id] ?? id;
	return page('ZOOMIES! Race counter', `<section><p><strong>${total} race${total === 1 ? '' : 's'}</strong> so far. ${weeks.map((w) => `${safe(w.week)}: ${w.n}`).join(' · ')}</p><form><label>Version<br><select name="version"><option value="">all of them</option>${versions.map((v) => `<option${v.version === version ? ' selected' : ''} value="${safe(v.version)}">${safe(v.version)} (${v.n})</option>`).join('')}</select></label><button>Show</button><a href="/races">All rows for a spreadsheet</a></form><p>Pale rows have too few races. Do not change anything because of those.</p></section>
<section><h2>Tracks</h2><p>The one that most players give up on comes first. The bars show where on the lap things go wrong, from start to finish: red for falls, purple for lost speed.</p>${table(['Track', 'Races', 'Left early', 'Started again', 'Average place', 'Falls per race', 'Lost speed, times per race', 'Seconds lost per race', 'Hit by items', 'Where it goes wrong'], tracks.map((t) => ({ n: t.n, cells: [track(t.track), t.n, pc(t.gone), pc(t.again), dec(t.place), dec(t.falls), dec(t.slumps), dec(t.lost), dec(t.hits), lap(t.track)] })))}</section>
<section><h2>Trouble spots</h2><p>The places that cost the most time, worst first. Every number is about that place: how often somebody fell, ran into something, came down again from a climb, got on to slow ground, was hit by something that belongs to the track, or slowed down for another reason, a bad corner for instance.</p>${table(['Track', 'Where on the lap', 'On', 'Races with trouble there', 'Fell', 'Ran into something', 'Climb failed', 'Slow ground', 'Hit by the track', 'Something else', 'Seconds lost per race'], places.map((p) => ({ n: p.n, cells: [track(p.track), share(p.spot), ['the road', p.road, `just after ${p.road}`, `the jump to ${p.road}`][p.side], pc(p.hit / p.n), ...[p.falls, p.walls, p.climbs, p.mud, p.things, p.rest].map((x) => x || ''), dec(p.lost, 2)] })))}</section>
<section><h2>Shortcuts</h2><p>The most costly one comes first. "Coming off it" means up to five seconds afterwards, and "mostly at" says where on the lap that goes wrong most often.${ways[0]?.many > ways.length ? ` These are the first ${ways.length} of ${ways[0].many}.` : ''}</p>${table(['Track', 'Shortcut', 'Tries', 'Races with it', 'Fell on it', 'Fell coming off it', 'Lost speed on it', 'Lost speed coming off it', 'Mostly at', 'Missed the jump to it', 'Seconds lost per try'], ways.map((w) => ({ n: w.tries, cells: [track(w.track), w.way, w.tries, pc(w.used / races.get(w.track)), pc(w.deck / w.tries), pc(w.after / w.tries), pc(w.slow / w.tries), pc(w.limp / w.tries), w.spot === null ? '' : share(w.spot), w.missed || '', dec(w.lost / w.tries)] })))}</section>
<section><h2>Medals</h2><p>Time trials without any driving help: how many reach at least this medal. Where gold is easiest comes first.</p>${table(['Track', 'cc', 'Runs', 'Bronze', 'Silver', 'Gold', 'Fastest', 'Average'], trials.map((t) => ({ n: t.n, cells: [track(t.track), t.cc, t.n, pc(t.bronze), pc(t.silver), pc(t.gold), clock(t.best), clock(t.mean)] })))}</section>
<section><h2>Robots</h2><p>One player against seven of them. The gap is to the middle robot: below zero means the player was faster.</p>${table(['cc', 'Races run so far', 'Races', 'Average place', 'Won', 'Came last', 'Gap in seconds'], robots.map((r) => ({ n: r.n, cells: [r.cc, step[r.races], r.n, dec(r.place), pc(r.won), pc(r.last), dec(r.gap)] })))}</section>
<section><h2>Cats</h2><p>Best average place first. A cat that only the good players choose looks better than it is.</p>${table(['Cat', 'Races', 'Average place', 'Won', 'In the first three'], cats.map((c) => ({ n: c.n, cells: [c.cat === 'own' ? 'adopted cats' : CATS[c.cat] ?? c.cat, c.n, dec(c.place), pc(c.won), pc(c.top)] })), 30)}</section>`);
}

async function rows(db) {
	await tables(db); const names = ['week', ...COLUMNS.map((c) => c[0])], { results: all } = await db.prepare(`SELECT ${names.join(', ')} FROM races ORDER BY rowid DESC LIMIT 50000`).all();
	return say(200, [names.join(','), ...all.map((r) => names.map((n) => { const v = String(r[n] ?? ''); return /[",]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v; }).join(','))].join('\r\n'), 'text/csv; charset=utf-8', { 'content-disposition': 'attachment; filename="zoomies-races.csv"' });
}

export default {
	async fetch(request, env) {
		const url = new URL(request.url), at = `${request.method} ${url.pathname}`;
		try {
			if (at === 'POST /') return await count(request, env.DB);
			if (request.method !== 'POST' && request.method !== 'GET') return say(405);
			if (!env.PASSWORD) return page('ZOOMIES! Race counter', '<section><h2>Nearly there</h2><p>Races are being counted. To see the results, add a secret called <strong>PASSWORD</strong> under Settings, Variables and Secrets, and load this page again.</p></section>');
			const key = await hash(`zoomies ${env.PASSWORD}`);
			if (at === 'POST /look') { const given = String((await request.formData()).get('password') ?? ''); return same(await hash(`zoomies ${given}`), key) ? say(303, null, 'text/plain', { location: '/', 'set-cookie': `look=${key}; Path=/; Max-Age=31536000; HttpOnly; Secure; SameSite=Strict` }) : door(true); }
			if (at !== 'GET /' && at !== 'GET /races') return say(404);
			if (!same((request.headers.get('cookie') ?? '').match(/(?:^|;\s*)look=([0-9a-f]{64})/)?.[1] ?? '', key)) return at === 'GET /' ? door(false) : say(403);
			return at === 'GET /' ? await results(env.DB, url) : await rows(env.DB);
		} catch { return say(503); }
	},
};
