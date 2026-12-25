// Every painted surface of the game. Textures are drawn on first use and cached by what they show.
import * as THREE from 'three';
import type { Hex, TexName } from '../core/types.ts';
import { TEX_INFO } from './texinfo.ts';
import { Painter, S, type Recipe } from './tex/kit.ts';
import { floors } from './tex/floors.ts';
import { masonry } from './tex/masonry.ts';
import { roofs } from './tex/roofs.ts';
import { walls } from './tex/walls.ts';
import { cloth } from './tex/cloth.ts';
import { nature } from './tex/nature.ts';
import { library } from './tex/books.ts';
import { print } from './tex/paper.ts';
import { weird } from './tex/weird.ts';

export { TEX_INFO } from './texinfo.ts';

/** The painters by source file (the dev sheet browses them). */
export const FAMILIES: Record<string, Partial<Record<TexName, Recipe>>> = { floors, masonry, roofs, walls, cloth, nature, library, print, weird };
const RECIPES: Record<TexName, Recipe> = { ...floors, ...masonry, ...roofs, ...walls, ...cloth, ...nature, ...library, ...print, ...weird };

export interface TexSpec {
  tex: TexName; color: Hex; color2?: Hex; color3?: Hex;
  /** World units per tile. Only decides how large a canvas is worth painting: the pattern is the same at every size. */
  scale?: number;
}

const keyOf = (s: TexSpec): string => `${s.tex} ${s.color} ${s.color2 ?? ''} ${s.color3 ?? ''}`.toLowerCase();

/** Canvas size that stays crisp right in front of the camera: some 80 pixels per world unit. A scale nobody mentioned may well be a big one. */
function sizeFor(s: TexSpec): number {
  const want = (s.scale ?? TEX_INFO[s.tex].scale * 1.5) * 80 * (RECIPES[s.tex].detail ?? 1);
  return 512 * Math.max(1, Math.min(4, Math.round(want / 512)));
}

/** Paints a tile onto a fresh canvas (menus can use these as backgrounds). `px` overrides its size. */
export function paintTexture(spec: TexSpec, px = sizeFor(spec)): HTMLCanvasElement {
  const recipe = RECIPES[spec.tex], sheet = recipe.sheet ?? S, canvas = document.createElement('canvas');
  canvas.width = canvas.height = px;
  const ctx = canvas.getContext('2d', { alpha: false }) as CanvasRenderingContext2D;
  ctx.scale(px / sheet, px / sheet);
  recipe.paint(new Painter(ctx, recipe.reshuffle ? keyOf(spec) : spec.tex, sheet), spec.color, spec.color2, spec.color3);
  return canvas;
}

/**
 * The half-size copies a texture shows in the distance, for `n` strong stripes per tile. Those would crawl long before they are too
 * small to see, so on the way down they fade into their average, which is worked out in light and not in sRGB: yellow and black
 * stripes must turn golden, not brown.
 */
function calm(sheet: HTMLCanvasElement, n: number): HTMLCanvasElement[] {
  const levels = [sheet], level = (px: number): CanvasRenderingContext2D => { const c = document.createElement('canvas'); c.width = c.height = px; levels.push(c); return c.getContext('2d', { alpha: false }) as CanvasRenderingContext2D; };
  let px = sheet.width, g: CanvasRenderingContext2D | null = null;
  while (px > 256) { px >>= 1; g = level(px); g.imageSmoothingQuality = 'high'; g.drawImage(levels[levels.length - 2], 0, 0, px, px); }
  if (!g) return levels;
  const light = Float32Array.from({ length: 256 }, (_, v) => (v / 255) ** 2.2), { data } = g.getImageData(0, 0, px, px);
  let from = new Float32Array(px * px * 3), mean = [0, 0, 0];
  for (let i = 0; i < px * px; i++) for (let k = 0; k < 3; k++) mean[k] += from[3 * i + k] = light[data[4 * i + k]];
  mean = mean.map((v) => v / (px * px));
  for (; px > 1; px >>= 1) {
    const half = px >> 1, to = new Float32Array(half * half * 3), at = level(half), img = at.createImageData(half, half);
    const fade = Math.max(0, Math.min(1, Math.log2((14 * n) / half) / 2.2)); // a stripe of 14 pixels keeps its strength, one of 3 has none left
    for (let y = 0; y < half; y++) for (let x = 0; x < half; x++) {
      const o = y * half + x, i = 3 * (2 * y * px + 2 * x), j = i + 3 * px;
      for (let k = 0; k < 3; k++) { const v = (from[i + k] + from[i + 3 + k] + from[j + k] + from[j + 3 + k]) / 4; to[3 * o + k] = v; img.data[4 * o + k] = 255 * (v + (mean[k] - v) * fade) ** (1 / 2.2) + 0.5; }
      img.data[4 * o + 3] = 255;
    }
    at.putImageData(img, 0, 0); from = to;
  }
  return levels;
}

/** By name and size, least recently asked for first. */
const cache = new Map<string, THREE.CanvasTexture>();
/** Pixels of painted canvas worth keeping for tracks that were left: a rematch starts at once, a long evening does not fill the memory. */
const KEEP = 40 * 2 ** 20;

function forget(): void {
  let room = KEEP;
  for (const [key, t] of [...cache].reverse()) if (t.userData.idle && (room -= t.image.width * t.image.height) < 0) cache.delete(key);
}

export function getTexture(spec: TexSpec): THREE.CanvasTexture {
  const px = sizeFor(spec), key = `${keyOf(spec)} ${px}`;
  let t = cache.get(key);
  if (t) cache.delete(key);
  else {
    const sheet = paintTexture(spec, px), fine = RECIPES[spec.tex].stripes;
    t = new THREE.CanvasTexture(sheet);
    t.name = key; t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = fine ? 3 : 8;
    if (fine) { t.mipmaps = calm(sheet, fine); t.generateMipmaps = false; }
    t.addEventListener('dispose', ({ target }) => { target.userData.idle = true; forget(); });
  }
  t.userData.idle = false; cache.set(key, t);
  return t;
}
