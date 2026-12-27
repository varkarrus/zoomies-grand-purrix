// Purrmafrost: the Naptilus comes up through the ice, forty years under water, and somebody has built a mountain of ice cream next to it.
import { cat, cloud, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

const HULL = '#ffcf2e', HULL2 = '#e8942a', NAVY = '#26345c';
const cone = (x: number, y: number, c: string): string => G(`translate(${x} ${y})`, P('M-6 0H6L0 17Z', '#f0b050', 2.4) + P('M-8 1Q-10-13 0-13T8 1Q4 5 0 1Q-4 5-8 1Z', c, 2.6));
/** A penguin who has just been served. `extra`: what else he wears. Feet at y = 0. */
const penguin = (x: number, y: number, s: number, scoop: string, extra = ''): string => G(`translate(${x} ${y}) scale(${s})`, P('M-6 0H-17L-9-6ZM6 0H17L9-6Z', '#ff9a1f', 2.6) + P('M-15-4Q-20-46 0-47T15-4Q0 3-15-4Z', NAVY, 3) + P('M-10-6Q-13-28 0-28T10-6Q0-1-10-6Z', '#fff', 0) + P('M-14-28-25-14-13-12Z', NAVY, 2.8) + (scoop ? cone(20, -34, scoop) : '') + P('M12-28 24-24 21-16 13-17Z', NAVY, 2.8)
  + E(-3, -36, 5, 6, '#fff', 2.2) + E(8, -36, 4.6, 6, '#fff', 2.2) + E(-1, -38, 2.2, 2.8, INK, 0) + E(9.500, -38, 2.2, 2.8, INK, 0) + P('M0-31 13-31 5-25Z', '#ff9a1f', 2.4) + extra);
const scoop = (x: number, y: number, r: number, c: string, d: string, l: string): string => P(`M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}q-${r * 0.17} ${r * 0.24}-${r * 0.33} 0t-${r * 0.33} 0-${r * 0.34} 0-${r * 0.33} 0-${r * 0.33} 0-${r * 0.34} 0Z`, c, 3.4) + P(`M${x + r * 0.2} ${y - r * 0.93}A${r} ${r} 0 0 1 ${x + r - 1.5} ${y}q-${r * 0.17} ${r * 0.21}-${r * 0.31} 0Q${x + r * 0.7} ${y - r * 0.6} ${x + r * 0.2} ${y - r * 0.93}Z`, d, 0) + L(`M${x - r * 0.74} ${y - r * 0.28}Q${x - r * 0.62} ${y - r * 0.68} ${x - r * 0.28} ${y - r * 0.78}`, l, 4);

/** Two ears, two eyes, a nose, and the way in. The middle of the hull is at 0,0. */
const sub = P('M10-60Q70-56 120-34V80H10Z', HULL, 3.6) + P('M10 34H120V80H10Z', HULL2, 0) + E(80, -16, 10, 12, '#8fe8ff', 3.2) + P('M-20-56-14-80H18L24-56Z', HULL2, 3.4) + L('M4-80V-93H-8', INK, 12) + L('M4-80V-93H-8', HULL2, 6) + E(-9, -93, 5, 6, '#8fe8ff', 2.8)
  + P('M-54-34-52-86-14-60ZM16-62 50-88 54-36Z', HULL, 3.6) + P('M-47-46-46-72-26-59ZM30-62 44-73 47-50Z', '#ff8fb0', 0)
  + E(0, 0, 63, 64, HULL, 3.8) + P('M20-60A63 64 0 0 1 20 60Q46 40 48 0T20-60Z', HULL2, 0) + times(5, (i) => E(Math.round(Math.cos(3.5 + i * 0.42) * 55), Math.round(Math.sin(3.5 + i * 0.42) * 56), 2, 2, HULL2, 0))
  + E(-25, -20, 17, 18, '#fffdf4', 3.2) + E(18, -20, 17, 18, '#fffdf4', 3.2) + E(-32, -17, 8, 10, NAVY, 0) + E(11, -17, 8, 10, NAVY, 0) + E(-35, -21, 3, 3.4, '#fff', 0) + E(8, -21, 3, 3.4, '#fff', 0) + P('M-43-22Q-42-40-25-40T-7-22Q-24-31-43-22ZM0-22Q1-40 18-40T36-22Q19-31 0-22Z', HULL2, 3) + P('M-13 0H5L-4 9Z', '#ff6f9a', 3)
  + P('M-46 8Q-24 22-4 13Q18 22 40 8Q44 54-2 56T-46 8Z', '#8a1f4a', 3.6) + P('M-32 16-26 28-20 18ZM14 18 20 28 27 15Z', '#fff', 2.6) + L('M46-2 74-8M47 4 76 6', INK, 2.4);

export default {
  strip: 31,
  draw: () => R(-4, -4, 328, 190, '#ff7fb4', 0) + P('M-4 34Q80 22 170 36T324 30V150H-4Z', '#ffa3c4', 0) + P('M-4 76Q90 62 180 78T324 72V150H-4Z', '#ffd0d0', 0) + cloud(140, 26, 0.7, '#fff0f0', 0) + cloud(18, 22, 0.5, '#fff0f0', 0)
    + P('M-6 140V112Q20 100 40 112L140 122L330 104V150H-6Z', '#a8e4fa', 3)
    // sundae hill
    + scoop(38, 126, 40, '#8ff0c0', '#4fcf9c', '#e0fff0') + times(4, (i) => E(16 + i * 13, 106 + (i % 2) * 9, 2.4, 2.4, '#6b3a34', 0)) + scoop(104, 128, 38, '#ff8fc0', '#ea5c9c', '#ffd8ea') + G('rotate(20 96 40)', R(92, 14, 13, 50, '#f0b050', 3)) + scoop(70, 88, 42, '#fff4cc', '#f4d08a', '#ffffff')
    + P('M34 68Q40 45 70 45T107 70Q104 84 98 74Q92 62 86 76Q82 92 76 78Q70 66 62 76Q56 88 50 74Q42 64 40 72Q36 78 34 68Z', '#c8203f', 3) + L('M46 62Q52 52 64 51', '#ff8a96', 3.4) + E(70, 34, 13, 13, '#ff3348', 3.2) + L('M71 22Q74 8 88 8', INK, 3.4) + E(65, 29, 3.6, 3, '#ffc0c4', 0)
    + P('M-6 190V134Q60 120 140 134T326 128V190Z', '#e8faff', 3)
    + G('translate(234 98)', sub)
    // the tongue is the road
    + P('M228 118Q232 142 208 142Q170 146 140 122Q124 108 112 84Q104 66 116 64Q124 64 130 78Q146 112 178 114Q200 114 206 112Z', '#ff5f8c', 3.6) + L('M122 74Q138 116 180 124Q206 126 216 120', '#d83a70', 3)
    + G('rotate(7 162 122)', cat(162, 125, 1.02))
    // where it came up
    + [[150, 146, 34, -9], [186, 156, 34, 5], [296, 140, 42, 12], [256, 154, 44, -6], [222, 162, 34, 4]].map(([x, y, w, k]) => P(`M${x - w * 0.6} 190L${x + k - 7} ${y + 5}L${x + k + 7} ${y}L${x + w * 0.6} 190Z`, '#f4fdff', 3.2) + P(`M${x + 2} 190L${x + k + 7} ${y + 2}L${x + w * 0.6 - 1} 190Z`, '#6cc8f4', 0)).join('')
    + penguin(24, 174, 0.98, '#8ff0c0') + penguin(70, 177, 1.02, '#ff8fc0', P('M-11-41H16L14-32H7L4-37 0-32H-8Z', '#ff4f86', 2.4) + L('M-5-38-7-35M10-38 8-35', '#fff', 2)) + penguin(116, 175, 0.96, '#fff4cc'),
} satisfies Scene;
