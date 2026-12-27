// Boards whose words change while the race is on (k.board in src/track/kit.ts): the big screen that shows what Catsune Myew is singing, a departure board, a news ticker.
// Each has one small canvas with nothing but the shapes of the letters on it: red = the large line, green = the small one below. It is painted again only when there is something
// else to say, every few seconds at most; colours, glow and the light that wanders through the line with the voice belong to the shader and cost nothing.
import * as THREE from 'three';
import { singing } from '../audio/karaoke.ts';
import type { BoardData, BoardWords, MotionContext } from '../core/types.ts';
import { createToonMaterial } from './toon.ts';

const HIGH = 256, LONGEST = 2048;
const FACES = '"Bagel Fat One", "Hiragino Maru Gothic ProN", "Yu Gothic UI", "Yu Gothic", Meiryo, "Noto Sans CJK JP", "Noto Sans JP", sans-serif';
const NOTHING: BoardWords = { big: '' }, KANA = /[\u3040-\u30ff\u4e00-\u9fff]/;

/** Can this computer write Japanese? Without a font for it every sign is the same empty box, so two of them look alike. */
let writes: boolean | undefined;
function japanese(): boolean {
  if (writes !== undefined) return writes; const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d', { willReadFrequently: true })!; g.font = `24px ${FACES}`; g.textBaseline = 'top';
  const shape = (s: string): string => { g.clearRect(0, 0, 32, 32); g.fillText(s, 2, 2); return g.getImageData(0, 0, 32, 32).data.join(); }; return (writes = shape('\u3042') !== shape('\u306e'));
}

class Board {
  private canvas = document.createElement('canvas'); private pen: CanvasRenderingContext2D; private tex: THREE.CanvasTexture; private span = new THREE.Vector4(0, 1, 0, 0); private big = '\0'; private small = '';
  readonly mesh: THREE.Mesh; readonly data: BoardData;
  constructor(b: BoardData) {
    this.data = b; const { canvas } = this; canvas.height = HIGH; canvas.width = Math.min(LONGEST, Math.round((HIGH * b.size[0]) / b.size[1])); this.pen = canvas.getContext('2d')!;
    this.tex = new THREE.CanvasTexture(canvas); this.tex.anisotropy = 4;
    const color = (h: string) => ({ value: new THREE.Color(h) });
    const mat = createToonMaterial({ name: 'board', shade: 'glow', emissive: b.glow ?? 0.35, ink: 0.6, uniforms: { uWords: { value: this.tex }, uSpan: { value: this.span }, uFg: color(b.fg), uSmall: color(b.small ?? b.fg), uSung: color(b.sung ?? b.fg), uBack: color(b.bg) },
      fragmentPars: 'uniform sampler2D uWords; uniform vec4 uSpan; uniform vec3 uFg, uSmall, uSung, uBack;',
      surfaceHook: 'vec4 w = texture(uWords, vUvw); albedo = mix(mix(uBack, mix(uFg, uSung, smoothstep(.004, -.004, vUvw.x - mix(uSpan.x, uSpan.y, uSpan.z))), w.r), uSmall, w.g);' });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(b.size[0], b.size[1]), mat); this.mesh.name = 'board'; this.mesh.position.fromArray(b.pos); this.mesh.quaternion.fromArray(b.quat);
  }

  update(t: number, ctx: MotionContext): void {
    const { words, idle } = this.data; let big: string, small: string, sung = 0;
    const now = words === 'song' ? singing() ?? singing(1) : null;
    if (now) { big = KANA.test(now.line.text) && !japanese() ? now.line.romaji : now.line.text; small = now.line.below; sung = now.sung; }
    else { const say = (words === 'song' ? idle?.(t, ctx) : words(t, ctx)) ?? NOTHING; /* a list indexed by the clock has nothing before the start */ big = say.plain && !japanese() ? say.plain : say.big; small = say.small ?? ''; }
    this.span.z = sung; if (big !== this.big || small !== this.small) this.paint((this.big = big), (this.small = small));
  }

  private paint(big: string, small: string): void {
    const { pen: g, canvas: { width: w, height: h } } = this, room = w * 0.95; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const set = (s: string, size: number, y: number, ink: string): number => { g.font = `bold ${size}px ${FACES}`; const wide = g.measureText(s).width, fit = Math.min(1, room / Math.max(1, wide)); if (fit < 1) g.font = `bold ${Math.floor(size * fit)}px ${FACES}`; g.fillStyle = ink; g.fillText(s, w / 2, y); return Math.min(room, wide) / w; };
    const x = set(big, h * (small ? 0.5 : 0.62), h * (small ? 0.37 : 0.52), '#f00'); if (small) set(small, h * 0.25, h * 0.78, '#0f0');
    this.span.x = 0.5 - x / 2; this.span.y = 0.5 + x / 2; this.tex.needsUpdate = true;
  }

  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); this.tex.dispose(); }
}

/** All boards of a track. */
export class Boards {
  private list: Board[];
  constructor(boards: BoardData[], parent: THREE.Object3D, movers: readonly THREE.Object3D[]) { this.list = boards.map((b) => { const x = new Board(b); (b.mover === undefined ? parent : movers[b.mover]).add(x.mesh); return x; }); }
  update(t: number, ctx: MotionContext): void { for (const b of this.list) b.update(t, ctx); }
  dispose(): void { for (const b of this.list) b.dispose(); }
}
