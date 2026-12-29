// Where pictures go: into a file, onto the clipboard and from there into a chat, or, on a phone, straight to somebody.
import type { Shell } from '../game/game.ts';

const shell = (window as unknown as { zoomies?: Shell }).zoomies;
/** The downloaded program, not a browser. */
export const program = !!shell;

/** "Biscuit, Breakfast Dash.png": something one can find again, and that every system accepts. */
export const fileName = (cat: string, track: string, ext: 'png' | 'jpg' = 'png'): string => `${`${cat}, ${track}`.replace(/:/g, '.').replace(/[\\/*?"<>|]/g, '').replace(/[. ]+$/, '')}.${ext}`;

/** Published on claude.ai the game sits in a frame that may not download anything by itself, but can ask the page around it to. */
type Frame = { use?(what: 'downloads'): Promise<{ save(file: { filename: string; data: Blob }): Promise<unknown> } | null> };

/** Saves a picture and tells what became of it. The desktop app has a folder of its own, a browser downloads. */
export async function save(blob: Blob, name: string): Promise<string> {
  if (shell?.picture) { await shell.picture(name, await blob.arrayBuffer()); return 'Saved. It is in Pictures, in the folder Zoomies.'; }
  await hand(blob, name); return 'Saved. It is with your other downloads now.';
}
/** Hands over any file. A browser puts it with the other downloads, the program asks for a place. */
export async function hand(blob: Blob, name: string): Promise<void> {
  const frame = (window as unknown as { claude?: Frame }).claude;
  if (frame?.use) { const out = await frame.use('downloads'); if (!out) throw new Error('No way out of this frame'); await out.save({ filename: name, data: blob }); return; }
  const a = document.createElement('a'), url = URL.createObjectURL(blob); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 30000);
}
/** Asks for a file. Null if none was chosen. Works only in answer to a key or a click. */
export const choose = (ending: string): Promise<File | null> => new Promise((ok) => {
  const i = document.createElement('input'), done = (): void => { i.remove(); ok(i.files?.[0] ?? null); }; i.type = 'file'; i.hidden = true;
  if (!matchMedia('(pointer: coarse)').matches) i.accept = ending; // telephones grey out what they do not know
  i.onchange = i.oncancel = done; document.body.append(i); i.click();
});

/** Old browsers, and pages that did not come over a safe connection, have no clipboard for pictures. */
export const canCopy = isSecureContext && typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write;
/** Clipboards take PNG and nothing else. Has to be called right from a click or a key; the picture itself may arrive later. */
export const copy = (png: Promise<Blob>): Promise<void> => navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]);

/** Phones have a sheet with everybody one knows on it. */
export const canSend = (): boolean => { try { return !!navigator.canShare?.({ files: [new File([], 'a.png', { type: 'image/png' })] }); } catch { return false; } };
export const send = (blob: Blob, name: string): Promise<void> => navigator.share({ files: [new File([blob], name, { type: blob.type })] });

export const blobOf = (c: HTMLCanvasElement, type: 'image/png' | 'image/jpeg' = 'image/png', quality?: number): Promise<Blob> => new Promise((ok, no) => { c.toBlob((b) => (b ? ok(b) : no(new Error('no picture'))), type, quality); });
/** A smaller copy, `long` pixels on its longer side at most, and without holes: that makes the file smaller, too. */
export function shrink(c: CanvasImageSource, w: number, h: number, long: number): HTMLCanvasElement {
  const k = Math.min(1, long / Math.max(w, h)), out = document.createElement('canvas'); out.width = Math.round(w * k); out.height = Math.round(h * k); const x = out.getContext('2d', { alpha: false })!; x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, out.width, out.height); return out;
}
/** The file somebody gets. Without the last bit of the paper grain it is an eighth smaller, and nobody has ever seen that bit. */
export function pngOf(c: HTMLCanvasElement, long = Infinity): Promise<Blob> {
  const flat = shrink(c, c.width, c.height, long), x = flat.getContext('2d')!, d = x.getImageData(0, 0, flat.width, flat.height), all = new Uint32Array(d.data.buffer);
  for (let i = 0; i < all.length; i++) all[i] = (all[i] & 0xfefefefe) | ((all[i] >>> 7) & 0x01010101); x.putImageData(d, 0, 0); return blobOf(flat).finally(() => { flat.width = 0; });
}
