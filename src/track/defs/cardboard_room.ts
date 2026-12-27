// Cardboard Kingdom, beyond the edges of the set: the bedroom it stands in, a hundred times too big, soft with morning haze. It is Christmas, and somebody only wanted the boxes.
import type { V3 } from '../../core/types.ts';
import * as G from '../geo.ts';
import type { TrackKit } from '../kit.ts';
import * as H from '../props/home.ts';
import * as N from '../props/nature.ts';

/** Inside faces of the walls, floor and ceiling. The table top is at y -2; the south wall carries the shelf. */
export const ROOM = { x0: -430, x1: 350, z0: -168, z1: 470, y0: -150, y1: 330 };

const wash = (tint: string, at: V3, o: object = {}) => ({ mat: 'room', tint, at, solid: false, ...o });

/** `night` = the ceiling lamp is off and the moon looks in. */
export function bedroom(k: TrackKit, night = false): void {
  const { x0, x1, z0, z1, y0, y1 } = ROOM, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, h = y1 - y0;
  k.deco(() => {
    k.box(w + 60, h, 30, { mat: 'wallpaper', at: [cx, y0, z0 - 15] }); k.box(w + 60, h, 30, { mat: 'wallpaper', at: [cx, y0, z1 + 15] }); k.box(30, h, d, { mat: 'wallpaper', at: [x0 - 15, y0, cz] }); k.box(30, h, d, { mat: 'wallpaper', at: [x1 + 15, y0, cz] });
    k.box(w + 60, 20, d + 60, wash('#fff3df', [cx, y1, cz])); k.box(w + 60, 20, d + 60, wash('#c99a6a', [cx, y0 - 20, cz]));
    for (const [x, z, a, b] of [[cx, z0 + 2, w, 4], [cx, z1 - 2, w, 4], [x0 + 2, cz, 4, d], [x1 - 2, cz, 4, d]]) { k.box(a, 30, b, wash('#fff8ea', [x, y0, z])); k.box(a, 8, b * 1.6, wash('#fff8ea', [x, y1 - 8, z])); }
    // table legs, seen from nowhere in particular but it would feel wrong without them
    for (const x of [-360, 240]) for (const z of [-150, 330]) k.box(16, 145, 16, { mat: 'wood', at: [x, y0, z] });
  });
  // the window with the morning in it, and a bed that somebody left in a hurry
  H.windowFrame(k, [x1, 20, 40], { w: 17, h: 17, view: night ? 'night' : 'day', rot: -90, scale: 12, solid: false }); H.curtains(k, [x1 - 2, -40, 40], { w: 22, h: 24, rot: -90, scale: 12, cloth: 'stripes', color: '#e98a7a', solid: false });
  k.deco(() => {
    k.box(150, 52, 280, wash('#b9774a', [262, y0, -20])); k.add(G.roundBox(140, 34, 270, 14, 2), wash('#fffaf0', [262, y0 + 46, -20])); k.add(G.roundBox(148, 22, 190, 10, 2), { mat: 'quilt', at: [262, y0 + 66, 24] }); k.add(G.roundBox(100, 26, 56, 12, 2), wash('#ffffff', [262, y0 + 80, -112], { rot: [0, 12, 0] })); k.box(160, 120, 10, wash('#b9774a', [262, y0, -166]));
  });
  // the tree: the reason for all these boxes
  N.pine(k, [150, y0, -108], { scale: 5.2, tiers: 7, solid: false });
  k.deco(() => { for (let i = 0; i < 46; i++) { const u = (i + 0.5) / 46, a = i * 2.4, r = 78 * (1 - u) + 6; k.ball(3.6 + (i % 3) * 1.1, { mat: 'lamp', tint: ['#ff7a6a', '#ffd45a', '#7fd0ff', '#9be27a'][i % 4], at: [150 + Math.cos(a) * r, y0 + 46 + u * 262, -108 + Math.sin(a) * r * 0.62], seg: 8 }); } k.extrude(H.STAR.map(([x, y]): [number, number] => [x * 22, y * 22]), 5, { mat: 'lamp', tint: '#ffe27a', at: [150, y0 + 322, -108], rot: 20 }); });
  // the far side: wardrobe, a suitcase, and a bear that has seen every film made in this room
  k.deco(() => {
    k.box(190, 300, 80, wash('#d9a878', [-262, y0, z1 - 42])); for (const s of [-1, 1]) { k.box(84, 260, 4, wash('#e6bb8c', [-262 + s * 46, y0 + 20, z1 - 84])); k.ball(5, wash('#8a5a34', [-262 + s * 9, y0 + 150, z1 - 89], { seg: 8 })); } k.add(G.roundBox(110, 40, 60, 8, 1), wash('#6f97a8', [-300, y0 + 300, z1 - 46]));
    k.group({ at: [-196, y0 + 300, z1 - 56], rot: 172, scale: 1.25 }, () => { const f = '#c98f5a'; k.ball(26, wash(f, [0, 22, 0], { seg: 14 })); k.ball(20, wash(f, [0, 58, 2], { seg: 14 })); for (const s of [-1, 1]) { k.ball(8, wash(f, [s * 15, 74, 0], { seg: 10 })); k.ball(10, wash(f, [s * 26, 30, 10], { seg: 10 })); k.ball(12, wash(f, [s * 18, 8, 24], { seg: 10 })); k.ball(2.4, wash('#33291f', [s * 7, 62, 20.5], { seg: 8 })); } k.ball(8.5, wash('#f0d3a8', [0, 54, 17], { seg: 10 })); k.ball(3, wash('#33291f', [0, 57, 25], { seg: 8, squash: 0.7 })); });
    // stars that glow in the dark, and once they spelled something; those over the city still do, if you know what to look for
    const star = (x: number, z: number, s: number, a: number): void => { k.extrude(H.STAR.map(([p, q]): [number, number] => [p * s, q * s]), 1, wash('#f3f0b0', [x, y1 - 0.8, z], { rot: [90, a, 0] })); };
    const CAT: [number, number][] = [[-110, 100], [-104, 152], [-78, 128], [-42, 128], [-16, 152], [-10, 100], [-34, 72], [-86, 72]]; CAT.forEach(([x, z], i) => { const [p, q] = CAT[(i + 1) % CAT.length], l = Math.hypot(p - x, q - z); star(x, z, 7, i * 31); k.box(0.7, 0.4, l - 16, wash('#f3f0b0', [(x + p) / 2, y1 - 0.6, (z + q) / 2], { rot: Math.atan2(p - x, q - z) * 57.3 })); }); star(-80, 104, 5, 10); star(-40, 104, 5, 50);
    for (let i = 0; i < 26; i++) star(-300 + ((i * 7919) % 560), -130 + ((i * 6247) % 520), 4 + ((i * 31) % 5), i * 47);
    k.extrude([...Array.from({ length: 9 }, (_, i): [number, number] => { const a = (-90 + i * 22.5) / 57.3; return [Math.cos(a) * 26, Math.sin(a) * 26]; }), ...Array.from({ length: 7 }, (_, i): [number, number] => { const a = (75 - i * 25) / 57.3; return [Math.cos(a) * 20 - 5, Math.sin(a) * 24]; })], 1, wash('#f3f0b0', [70, y1 - 0.8, 150], { rot: [90, 20, 0] }));
    // the lamp that lights the scene
    k.add(G.tube([[-60, y1, 80], [-60, 236, 80]], 1.6, { sides: 6 }), wash('#8a7a6a', [0, 0, 0])); k.lathe([[14, 40], [22, 34], [58, 0], [56, 0], [20, 32]], wash('#f2b95c', [-60, 200, 80], { sides: 22 })); k.ball(15, { mat: night ? 'plastic' : 'lamp', at: [-60, 208, 80], seg: 12 });
  });
  H.pictureFrame(k, [-214, 196, z0 + 1], { w: 10, h: 12, scale: 9, solid: false }); H.pictureFrame(k, [70, 190, z0 + 1], { w: 12, h: 9, scale: 8, solid: false }); H.wallClock(k, [-330, 120, z0 + 1], { r: 2.4, scale: 12, tail: false, solid: false });
}
