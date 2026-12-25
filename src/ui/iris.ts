// The cut between scenes: the picture shrinks into the silhouette of a cat's head, two eyes blink in the dark, and it opens again.
// Drawn on a canvas so that it costs nothing when idle and never touches the page's layout.
import type { Hex } from '../core/types.ts';

const INK = '#2a1f3d', NIGHT = '#1c1330';
const CLOSE = 0.26, OPEN = 0.34;

/** Head with ears, about one unit in radius. Everything within 0.7 of the centre is inside. */
function head(c: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  c.beginPath();
  c.moveTo(x - r * 0.5, y - r * 0.82);
  c.quadraticCurveTo(x, y - r * 0.98, x + r * 0.5, y - r * 0.82);
  c.lineTo(x + r * 0.9, y - r * 1.42);
  c.quadraticCurveTo(x + r * 1.03, y - r * 1.5, x + r * 1.06, y - r * 1.32);
  c.lineTo(x + r * 1.1, y - r * 0.1);
  c.bezierCurveTo(x + r * 1.14, y + r * 0.75, x + r * 0.62, y + r, x, y + r);
  c.bezierCurveTo(x - r * 0.62, y + r, x - r * 1.14, y + r * 0.75, x - r * 1.1, y - r * 0.1);
  c.lineTo(x - r * 1.06, y - r * 1.32);
  c.quadraticCurveTo(x - r * 1.03, y - r * 1.5, x - r * 0.9, y - r * 1.42);
  c.closePath();
}

function eyes(c: CanvasRenderingContext2D, x: number, y: number, s: number, open: number, color: Hex): void {
  for (const side of [-1, 1]) {
    c.save();
    c.translate(x + side * s * 1.05, y);
    c.rotate(side * 0.12);
    c.scale(1, Math.max(0.06, open));
    c.fillStyle = color;
    c.beginPath(); c.moveTo(-s * 0.72, 0); c.quadraticCurveTo(0, -s * 1.1, s * 0.72, 0); c.quadraticCurveTo(0, s * 0.95, -s * 0.72, 0); c.fill();
    c.fillStyle = NIGHT;
    c.beginPath(); c.ellipse(0, -s * 0.02, s * 0.13, s * 0.44, 0, 0, 7); c.fill();
    c.restore();
  }
}

const frame = (): Promise<number> => new Promise((r) => requestAnimationFrame(r));

export class Iris {
  readonly canvas: HTMLCanvasElement;
  /** Closing or closed: input would land on something nobody can see. */
  busy = false;
  private ctx: CanvasRenderingContext2D;
  private queue: Promise<void> = Promise.resolve();

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'iris';
    this.ctx = this.canvas.getContext('2d') as CanvasRenderingContext2D;
  }

  private draw(r: number, at: [number, number], ring: Hex, look: number): void {
    const { canvas, ctx: c } = this, w = canvas.width, h = canvas.height, x = w * at[0], y = h * at[1];
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = NIGHT; c.fillRect(0, 0, w, h);
    if (r > 0.5) {
      const line = Math.min(h * 0.05, r * 0.16);
      c.lineJoin = 'round';
      head(c, x, y, r); c.strokeStyle = INK; c.lineWidth = line * 2.7; c.stroke();
      c.strokeStyle = ring; c.lineWidth = line * 1.9; c.stroke();
      c.strokeStyle = INK; c.lineWidth = line * 0.6; c.stroke();
      c.globalCompositeOperation = 'destination-out';
      c.fill();
    } else if (look > 0) eyes(c, w / 2, h / 2, h * 0.055, look, '#ffd23f');
  }

  /** Covers the screen, runs `cb` (and waits for it), uncovers. Calls made meanwhile wait their turn. */
  run(cb: () => void | Promise<void>, ring: Hex, at: [number, number] = [0.5, 0.5]): Promise<void> {
    const job = this.queue.then(() => this.cycle(cb, ring, at));
    this.queue = job.catch(() => undefined);
    return job;
  }

  private async cycle(cb: () => void | Promise<void>, ring: Hex, at: [number, number]): Promise<void> {
    const { canvas } = this, dpr = Math.min(1.5, devicePixelRatio || 1);
    canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr);
    const { width: w, height: h } = canvas;
    const full = Math.hypot(w * Math.max(at[0], 1 - at[0]), h * Math.max(at[1], 1 - at[1])) / 0.7;
    this.busy = true;
    canvas.style.display = 'block';
    // Long frames must not swallow the animation, so time advances by at most a twelfth of a second per frame. (Less, and a slow computer waits for ages.)
    const play = async (seconds: number, f: (k: number) => void): Promise<void> => {
      let last = performance.now();
      for (let t = 0; t < seconds;) { f(t / seconds); const now = await frame(); t += Math.min(1 / 12, Math.max(0.001, (now - last) / 1000)); last = now; }
    };
    try {
      await play(CLOSE, (k) => this.draw(full * (1 - k) ** 1.7, at, ring, 0));
      this.draw(0, at, ring, 1);
      await frame();
      await cb();
      await play(0.13, (k) => this.draw(0, at, ring, Math.abs(k * 2 - 1)));
      this.busy = false; // whoever is quick may already press something while it opens
      await play(OPEN, (k) => this.draw(full * k ** 2.2 + 1, at, ring, 0));
    } finally {
      canvas.style.display = 'none';
      this.busy = false;
    }
  }
}
