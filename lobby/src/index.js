// The meeting place for online races of ZOOMIES! Grand Purrix, on Cloudflare. What it decides stands in games.js, and what is said in PROTOCOL.md; this file only plugs the two into their sockets:
//   /1/list        the open games, and every change to them       one object for everybody
//   /1/open        a new game                                      one object for each game
//   /1/join/<id>   a seat in one of them
// The 1 is the version of the protocol: whoever plays an older download still finds what they know when there is a 2.
// Nobody is turned away because of where they come from: the game also runs from a file on somebody's desktop, in an app and in a frame on another website.
import { DurableObject } from 'cloudflare:workers';
import { Game as Games, List as Lists } from './games.js';

/** What a game and the list have in common: connections that stay open while the object sleeps and forgets everything, notes on them, and one alarm clock. */
class Place extends DurableObject {
	#lines = new Map(); #alarm = null; part = null;
	constructor(ctx, env) {
		super(ctx, env); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); // answered by Cloudflare without waking anybody
		ctx.blockConcurrencyWhile(async () => { this.#alarm = await ctx.storage.getAlarm(); this.part = this.make(ctx.getWebSockets().map((ws) => this.line(ws))); });
	}
	line(ws) {
		let l = this.#lines.get(ws); if (!l) this.#lines.set(ws, l = {
			send: (x) => { try { ws.send(x); } catch { /* just gone: webSocketClose will say so */ } },
			close: (code) => { try { ws.serializeAttachment(null); ws.close(code); } catch { /* already */ } }, // without a note it is nobody any more, whatever may still arrive from it
			keep: (x) => ws.serializeAttachment(x), kept: () => ws.deserializeAttachment(), pinged: () => this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() ?? 0,
		}); return l;
	}
	/** Every time costs a written row, and being woken too early costs nothing: look() asks again. */
	wake(at) { if (this.#alarm !== null && this.#alarm <= at) return; this.#alarm = at; this.ctx.storage.setAlarm(at); }

	async fetch(request) { const { 0: client, 1: server } = new WebSocketPair(); this.ctx.acceptWebSocket(server); this.part.open(this.line(server), new URL(request.url).pathname === '/1/open'); return new Response(null, { status: 101, webSocket: client }); }
	async webSocketMessage(ws, data) { this.part.hear(this.line(ws), data); }
	async webSocketClose(ws) { this.part.gone(this.line(ws)); this.#lines.delete(ws); try { ws.close(); } catch { /* already */ } }
	async webSocketError(ws) { this.part.gone(this.line(ws)); this.#lines.delete(ws); }
	async alarm() { this.#alarm = null; this.part.look(); }
}

export class Game extends Place {
	#list = null;
	make(lines) {
		const { kv } = this.ctx.storage; return new Games({
			now: () => Date.now(), wake: (at) => this.wake(at), tell: (entry) => { this.ctx.waitUntil(this.tell(entry)); },
			save: (g) => { if (g) kv.put('game', g); else this.ctx.waitUntil(this.ctx.storage.deleteAll()); }, // the alarm goes with it
		}, kv.get('game'), lines);
	}
	async tell(entry) { try { this.#list ??= this.env.LIST.getByName('list'); if (!await this.#list.tell(this.ctx.id.toString(), entry) && entry) this.part.crowded(); } catch { this.#list = null; if (entry) this.part.unheard(); } }
}

export class List extends Place {
	make(lines) {
		const { kv } = this.ctx.storage; return new Lists({ now: () => Date.now(), wake: (at) => this.wake(at), put: (id, x) => { if (x) kv.put(`game ${id}`, x); else kv.delete(`game ${id}`); } }, [...kv.list({ prefix: 'game ' })].map(([k, x]) => [k.slice(5), x]), lines);
	}
	/** Called by the games. */
	tell(id, entry) { return this.part.tell(id, entry); }
}

const say = (status, text) => new Response(text, { status, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
export default {
	async fetch(request, env) {
		const { pathname: at } = new URL(request.url);
		if (request.headers.get('upgrade')?.toLowerCase() !== 'websocket') return at === '/' ? say(200, 'This is where cats meet for online races of ZOOMIES! Grand Purrix. Everything is fine here. The cats come in through the game.') : say(404, 'There is nothing here. Not even a cat.');
		const ask = new Request(`https://lobby${at}`, { headers: { Upgrade: 'websocket' } }); // made anew, so that the objects never even hear who is asking and from where (friends in a game with a password tell each other themselves: `wire` in games.js)
		if (at === '/1/list') return env.LIST.getByName('list').fetch(ask); if (at === '/1/open') return env.GAMES.get(env.GAMES.newUniqueId()).fetch(ask);
		const id = /^\/1\/join\/([0-9a-f]{64})$/.exec(at)?.[1]; if (id) { let game = null; try { game = env.GAMES.idFromString(id); } catch { /* made up */ } if (game) return env.GAMES.get(game).fetch(ask); }
		return say(404, 'There is nothing here. Not even a cat.');
	},
};
