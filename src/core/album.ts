// The photographs somebody took, kept by the browser itself (IndexedDB): small enough to stay, large enough to look at. There is room for 48; the oldest
// make room for new ones, except those that have been pinned to the page.
export interface Photo { id: number; at: number; cat: string; /** What it was called then: cats of one's own get new names, and some move out. */ name?: string; track: string; /** What is written on it. */ words: string; film: string; frame: string; pinned: boolean; w: number; h: number; thumb: Blob }
export const ROOM = 48;

const done = <T>(r: IDBRequest<T>): Promise<T> => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });

export class Album {
  private db: IDBDatabase;
  private constructor(db: IDBDatabase) { this.db = db; }

  private static one: Promise<Album | null> | null = null;
  /** Null: this browser does not keep anything (private windows, mostly). */
  static open(): Promise<Album | null> {
    return (Album.one ??= new Promise((ok) => {
      try {
        const r = indexedDB.open('zoomies-photographs', 1); r.onerror = r.onblocked = () => ok(null); r.onsuccess = () => ok(new Album(r.result));
        r.onupgradeneeded = () => { r.result.createObjectStore('photos', { keyPath: 'id', autoIncrement: true }); r.result.createObjectStore('prints'); }; // the list is read all at once, the large ones only when somebody looks
      } catch { ok(null); }
    }));
  }

  private do<T>(mode: IDBTransactionMode, f: (photos: IDBObjectStore, prints: IDBObjectStore) => Promise<T> | T): Promise<T> {
    const t = this.db.transaction(['photos', 'prints'], mode), out = f(t.objectStore('photos'), t.objectStore('prints'));
    return new Promise((ok, no) => { t.oncomplete = () => ok(out); t.onabort = t.onerror = () => no(t.error); Promise.resolve(out).catch(no); });
  }

  /** Newest first. */
  async all(): Promise<Photo[]> { return ((await this.do('readonly', (p) => done(p.getAll()))) as Photo[]).reverse(); }
  count(): Promise<number> { return this.do('readonly', (p) => done(p.count())); }
  print(id: number): Promise<Blob | undefined> { return this.do('readonly', (_p, b) => done(b.get(id))); }

  /** False: every place is taken by something that has been pinned. */
  async add(photo: Omit<Photo, 'id' | 'pinned'>, print: Blob): Promise<boolean> {
    const all = await this.all(), over = all.length + 1 - ROOM, old = over > 0 ? all.filter((p) => !p.pinned).slice(-over) : []; if (old.length < over) return false;
    await this.do('readwrite', async (p, b) => { for (const o of old) { p.delete(o.id); b.delete(o.id); } const id = await done(p.add({ ...photo, pinned: false })); b.add(print, id); }); return true;
  }
  pin(photo: Photo, on: boolean): Promise<unknown> { photo.pinned = on; return this.do('readwrite', (p) => done(p.put(photo))); }
  drop(id: number): Promise<unknown> { return this.do('readwrite', (p, b) => { p.delete(id); b.delete(id); }); }
}
