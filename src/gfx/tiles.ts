// Painted tiles as layers of array textures. Changing the texture between two draw calls costs more time than most of the
// triangles they bring, so tiles of one size are stacked: a material that looks into a stack draws walls, floors and roofs in one go.
import * as THREE from 'three';

/** Bytes per stack. Direct3D 11, which browsers on Windows draw with, promises no more than this for one texture. */
const ROOM = 128 * 2 ** 20;
/** With all its smaller copies. */
const bytesOf = (px: number): number => (px * px * 4 * 4) / 3;

export class TileStack {
  readonly id: number;
  /** Width of a tile in pixels. */
  readonly px: number;
  readonly anisotropy: number;
  readonly tiles: THREE.CanvasTexture[] = [];
  readonly uniform: THREE.IUniform<THREE.DataArrayTexture | null> = { value: null };

  constructor(id: number, px: number, anisotropy: number) {
    this.id = id;
    this.px = px;
    this.anisotropy = anisotropy;
  }

  takes(t: THREE.CanvasTexture): boolean {
    return t.image.width === this.px && t.anisotropy === this.anisotropy && (this.tiles.length + 1) * bytesOf(this.px) <= ROOM;
  }
}

/** Where a tile is. */
export interface TilePlace { stack: TileStack; layer: number }

export class TileStacks {
  private stacks: TileStack[] = [];
  private places = new Map<THREE.CanvasTexture, TilePlace>();

  /** Books a layer for a texture. The pixels follow with fill(). */
  place(t: THREE.CanvasTexture): TilePlace {
    let place = this.places.get(t);
    if (!place) {
      let stack = this.stacks.find((s) => s.takes(t));
      if (!stack) this.stacks.push(stack = new TileStack(this.stacks.length, t.image.width, t.anisotropy));
      place = { stack, layer: stack.tiles.length };
      stack.tiles.push(t);
      this.places.set(t, place);
    }
    return place;
  }

  /**
   * Makes the array textures. Each tile goes to the graphics card the usual way and is copied there, size by size, because some
   * have small copies painted by hand. After that it need not stay on the card as a texture of its own.
   */
  fill(gl: THREE.WebGLRenderer): void {
    const c = gl.getContext() as WebGL2RenderingContext, reader = c.createFramebuffer();
    const handle = (t: THREE.Texture) => (gl.properties.get(t) as { __webglTexture: WebGLTexture }).__webglTexture;
    for (const { px, anisotropy, tiles, uniform } of this.stacks) {
      const all = new THREE.DataArrayTexture(null, px, px, tiles.length);
      all.name = `tiles ${px}`;
      all.colorSpace = THREE.SRGBColorSpace;
      all.wrapS = all.wrapT = THREE.RepeatWrapping;
      all.magFilter = THREE.LinearFilter;
      all.minFilter = THREE.LinearMipmapLinearFilter;
      all.generateMipmaps = true; // makes room for the small copies
      all.anisotropy = anisotropy;
      all.source.dataReady = false; // room only, there is no data yet
      all.needsUpdate = true;
      gl.initTexture(all);
      tiles.forEach((tile, layer) => {
        gl.initTexture(tile);
        gl.state.bindFramebuffer(c.READ_FRAMEBUFFER, reader);
        gl.state.bindTexture(c.TEXTURE_2D_ARRAY, handle(all));
        for (let level = 0, size = px; size >= 1; level++, size >>= 1) {
          c.framebufferTexture2D(c.READ_FRAMEBUFFER, c.COLOR_ATTACHMENT0, c.TEXTURE_2D, handle(tile), level);
          c.copyTexSubImage3D(c.TEXTURE_2D_ARRAY, level, 0, 0, layer, 0, 0, size, size);
        }
        tile.dispose();
      });
      uniform.value = all;
    }
    gl.state.unbindTexture();
    gl.state.bindFramebuffer(c.READ_FRAMEBUFFER, null);
    c.deleteFramebuffer(reader);
  }

  dispose(): void {
    for (const s of this.stacks) s.uniform.value?.dispose();
    this.stacks.length = 0;
    this.places.clear();
  }
}
