// Keeps the downloaded game up to date. What changes is the game itself (zoomies.html, one file), never the program around it: nothing gets installed.
// This file, main.cjs and preload.cjs are that program. They only change with a fresh download, so whatever goes wrong here has to end with a game that opens.
//   page()       the file to open now: the newest one that is whole and works, or the one that came with the program
//   alive()      the page says that it runs: this version may stay
//   failed()     the page says that it does not: true if there is another one to open instead
//   left()       the window was closed before the page could say anything, and that was not the page's fault
//   check(true)  asks for a newer version and fetches it for the next start. Never throws, never makes anybody wait. true = somebody pressed the button
//   state()      all of it for the options
const { createHash } = require('node:crypto');
const { mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

/** What a game may expect of the program around it (preload.cjs). Raise it only when the game cannot do without something new: older programs then point to the download page instead. */
const SHELL = 1;
const NUMBER = /^\d{1,5}\.\d{1,5}\.\d{1,5}$/, SHA = /^[0-9a-f]{64}$/, TRIES = 2, LIMIT = 100e6;
const newer = (a, b) => { const [x, y] = [a, b].map((v) => v.split('.').map(Number)); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
const sum = (bytes) => createHash('sha256').update(bytes).digest('hex');

function updates({ dir, builtin, version, home, fetch }) {
  const file = join(dir, 'state.json'), at = (v) => join(dir, `zoomies-${v}.html`), entry = (e) => (e && NUMBER.test(e.version) && SHA.test(e.sha256) ? { version: e.version, sha256: e.sha256 } : null);
  let raw = {}; try { raw = JSON.parse(readFileSync(file, 'utf8')) ?? {}; } catch { /* the first start, or nobody can read it any more */ }
  // use: what to open. before: what worked before that. tries: how often it was opened without a word since. bad: what never said a word
  const S = { use: entry(raw.use), before: entry(raw.before), tries: Number(raw.tries) || 0, bad: Array.isArray(raw.bad) ? raw.bad.filter((v) => typeof v === 'string').slice(-20) : [], auto: raw.auto !== false };
  let now = version, status = S.auto ? 'newest' : 'off', offered = null, busy = null;

  const keep = () => { try { mkdirSync(dir, { recursive: true }); writeFileSync(`${file}.new`, JSON.stringify(S)); renameSync(`${file}.new`, file); return true; } catch { return false; } };
  const whole = (e) => { try { return sum(readFileSync(at(e.version))) === e.sha256; } catch { return false; } }; // a power cut can leave a file full of nothing
  const good = (e) => !!e && newer(e.version, version) && !S.bad.includes(e.version) && whole(e);
  const drop = () => { S.bad.push(S.use.version); S.use = null; S.tries = 0; };
  const mine = () => !!S.use && S.use.version === now, waiting = () => (S.use && newer(S.use.version, now) ? S.use.version : null);

  async function look(asked) {
    if (asked) S.bad = []; else if (!S.auto) return 'off';
    let u, bytes;
    try { const r = await fetch(`${home}/latest/download/update.json`, { cache: 'no-store', signal: AbortSignal.timeout(30e3) }); if (!r.ok) return 'offline'; u = await r.json(); } catch { return 'offline'; }
    if (!u || !NUMBER.test(u.version)) return 'offline';
    if (!newer(u.version, waiting() ?? now) || S.bad.includes(u.version)) return waiting() ? 'ready' : 'newest';
    if ((u.shell ?? 1) > SHELL) { offered = u.version; return 'program'; }
    if (!(u.size > 0 && u.size < LIMIT) || !SHA.test(u.sha256)) return 'damaged';
    // the address is always ours: the little file cannot send anybody anywhere else
    try { const r = await fetch(`${home}/download/v${u.version}/zoomies.html`, { cache: 'no-store', signal: AbortSignal.timeout(15 * 60e3) }); if (!r.ok) return 'offline'; bytes = Buffer.from(await r.arrayBuffer()); } catch { return 'offline'; }
    if (bytes.length !== u.size || sum(bytes) !== u.sha256) return 'damaged';
    const was = { ...S }; try { mkdirSync(dir, { recursive: true }); writeFileSync(`${at(u.version)}.part`, bytes); renameSync(`${at(u.version)}.part`, at(u.version)); } catch { return 'damaged'; }
    if (mine()) S.before = S.use; S.use = { version: u.version, sha256: u.sha256 }; S.tries = 0; if (!keep()) { Object.assign(S, was); return 'damaged'; }
    return 'ready';
  }

  return {
    page() {
      if (S.use && S.tries >= TRIES) drop();
      if (!good(S.use)) { S.use = good(S.before) ? S.before : null; S.before = null; S.tries = 0; }
      now = S.use ? S.use.version : version; if (S.use) S.tries++; keep(); if (status === 'ready') status = 'newest'; return S.use ? at(now) : builtin;
    },
    alive() {
      if (mine() && S.tries) { S.tries = 0; keep(); }
      const stay = [S.use, S.before].filter(Boolean).map((e) => `zoomies-${e.version}.html`); try { for (const f of readdirSync(dir)) if (/^zoomies-.*\.(html|part)$/.test(f) && !stay.includes(f)) rmSync(join(dir, f), { force: true }); } catch { /* nothing there yet */ }
    },
    failed() { if (!mine()) return false; drop(); keep(); return true; },
    left() { if (mine() && S.tries) { S.tries--; keep(); } },
    check: (asked = false) => (busy ??= (async () => { status = 'looking'; try { status = await look(asked); } catch { status = 'offline'; } busy = null; return status; })()),
    auto(on) { S.auto = !!on; keep(); if (!busy) status = waiting() ? 'ready' : on ? 'newest' : 'off'; },
    state: () => ({ version: now, status, next: status === 'program' ? offered : waiting(), auto: S.auto, pages: home }),
  };
}

module.exports = { SHELL, updates };
