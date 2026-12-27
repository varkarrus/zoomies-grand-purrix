// Once Upon a Tail: high noon, the ogre, and a cat in boots that are almost as much too big as the tale is.
import { cat, E, G, INK, L, n, P, R, times, type Scene } from '../posterkit.ts';

const SAND = '#f6d28e', DARK = '#dba75c', BOOT = '#e23b2c', OGRE = '#6a3fa8', OGRE2 = '#4a2a80';
const ray = (i: number): string => { const a = i * 0.349, b = a + 0.17; return `M160 58L${n(160 + Math.cos(a) * 260)} ${n(58 + Math.sin(a) * 260)}L${n(160 + Math.cos(b) * 260)} ${n(58 + Math.sin(b) * 260)}Z`; };
const boot = (x: number, tilt: number, side: number): string => G(`translate(${x} 0) scale(${side} 1) rotate(${tilt})`, P('M-13-46Q0-54 16-46L13-19Q36-18 38 0H-13Z', BOOT, 3.2) + P('M-13-46Q-14-20-13 0H-4Q-8-24-5-49Z', '#a81f2a', 0) + P('M-13-46Q0-38 16-46Q0-54-13-46Z', '#7a1f22', 2.6) + P('M-14-2H39V5H-14Z', '#7a4a34', 2.8) + L('M-1-30Q6-22 12-30M2-24Q7-17 12-24', '#ffd23f', 2.6));
const spray = P('M-7-2H7L9 18H-9Z', '#7fe0ff', 2.8) + P('M-8 8H8L9 18H-9Z', '#2fa8e0', 0) + P('M-6-12H12V-6H5V-2H-5V-6H-6Z', '#ff5fa2', 2.6);

/** As he tells it. Feet at y = 0. */
const hero = L('M-9-38-17-46M9-38 17-46', INK, 15) + L('M-9-38-17-46M9-38 17-46', SAND, 9) + boot(-19, -3, -1) + boot(19, -3, 1) + L('M14-54Q38-50 40-66Q42-78 30-80', INK, 8.5) + L('M14-54Q38-50 40-66Q42-78 30-80', SAND, 3.4)
  + P('M-20-38Q-26-72 0-74T20-38Q0-28-20-38Z', SAND, 3.2) + P('M-11-72Q-14-44 0-44T11-72Z', '#fff3d8', 0) + L('M-20-44Q0-36 20-44', INK, 10) + L('M-20-44Q0-36 20-44', '#8a4a2c', 5) + R(-5, -45, 10, 9, '#ffd23f', 2.4, 2) + G('translate(24 -42) rotate(12) scale(.8)', spray)
  + L('M16-64Q34-62 27-48', INK, 13) + L('M16-64Q34-62 27-48', SAND, 7)
  + P('M-34-96Q-36-68 0-66T34-96Q32-116 0-116T-34-96Z', SAND, 3.4) + P('M-34-96Q-36-68 0-66Q-22-74-24-104Z', DARK, 0) + P('M-14-76Q0-90 14-76Q8-68 0-68T-14-76Z', '#fff3d8', 0)
  + E(-13, -92, 9, 8, '#d8ff5a', 2.8) + E(14, -92, 9, 8, '#d8ff5a', 2.8) + E(-11, -91, 2.8, 6, INK, 0) + E(12, -91, 2.8, 6, INK, 0) + P('M-26-104-1-96-4-93Q-14-100-26-95ZM27-104 2-96 5-93Q15-100 27-95Z', SAND, 0) + L('M-25-97-3-92M26-97 4-92', INK, 3.6)
  + P('M-4-85H5L.5-80Z', '#ff7f7f', 2.2) + L('M.5-80Q-5-74-11-77M.5-80Q8-72 16-79', INK, 2.6) + P('M8-77 10-71 13-77Z', '#fff', 1.8) + L('M-10-76-28-69', INK, 5) + L('M-10-76-28-69', '#5fc04a', 2.2) + times(5, (i) => E(-33 + [0, 6, 4, -4, -6][i], -67 + [-6.500, -2, 5, 5, -2][i], 4, 4, '#ffffff', 2)) + E(-33, -67, 3.4, 3.4, '#ffd23f', 0) + L('M24-82 44-84M24-78 42-75', INK, 2)
  + P('M-54-106Q-24-90 0-94T54-106Q46-118 30-116Q28-142 8-137Q0-130-8-137Q-28-142-30-116Q-46-118-54-106Z', '#b8682c', 3.4) + P('M18-139Q29-136 30-116Q46-118 54-106Q34-98 20-97Q26-118 18-139Z', '#8f4a24', 0) + L('M-30-115Q0-102 30-115', '#5a2a24', 6.5) + E(0, -108, 5, 5, '#ffd23f', 2.4)
  + L('M-17-62Q-34-52-48-58T-60-76', INK, 13) + L('M-17-62Q-34-52-48-58T-60-76', SAND, 7) + G('translate(-64 -97) rotate(-12) scale(-1.15 1.15)', spray) + E(-61, -80, 7, 6.5, SAND, 2.8)
  + P('M-28-114-42-140-14-128ZM28-114 42-140 14-128Z', SAND, 3.2) + P('M-28-120-35-133-21-126ZM28-120 35-133 21-126Z', '#ff9f8f', 0);

const STAR = (r: number, q: number, k: number): string => P(times(k, (i) => { const a = (i / k) * 6.2832 - 1.5708, b = a + 3.1416 / k; return `${i ? 'L' : 'M'}${n(Math.cos(a) * r)} ${n(Math.sin(a) * r)}L${n(Math.cos(b) * q)} ${n(Math.sin(b) * q)}`; }) + 'Z', k > 5 ? '#eef4ff' : '#ffd23f', 3);
/** One boot of an ogre from behind, with a spur like a mill wheel. The heel stands on y = 0. */
const heel = P('M-58-190H56L54-112H-56Z', '#2f7fd8', 4) + L('M-22-190-20-116M20-190 20-116', '#1f5cae', 6) + P('M-42-22H46V-8H-42Z', '#2f1c54', 3.4) + P('M-54-140Q-30-134 0-116 30-134 54-140L44-70Q36-50 42-20H-40Q-34-50-42-70Z', OGRE, 4) + P('M22-128Q40-138 54-140L44-70Q36-50 42-20H20Q14-50 22-70Z', OGRE2, 0)
  + L('M-48-130Q-28-124 0-107 28-124 48-130', '#ffb52e', 4.4) + G('translate(-2 -84)', STAR(15, 6.5, 5)) + P('M-31-20H32L27 4H-28Z', '#4a2a2c', 3.4) + P('M-39-52Q0-40 39-52L38-39Q0-26-37-39Z', '#ff8a2b', 3.2) + G('translate(0 -24)', STAR(20, 11, 8) + E(0, 0, 4, 4, INK, 0));
/** His hand, which has not drawn yet either. */
const finger = (d: string): string => L(d, INK, 14) + L(d, '#8fd84a', 8), hand = L('M262-30Q262 0 246 15', INK, 34) + L('M262-30Q262 0 246 15', '#8fd84a', 28) + L('M244-8 280-8', INK, 17) + L('M242-9 282-9', '#c23a5e', 11) + finger('M232 18Q218 26 221 42') + finger('M238 24Q231 36 235 50') + finger('M247 25Q244 38 249 50') + finger('M255 20Q262 30 260 42') + times(4, (i) => P(`M${[217, 231, 245, 256][i]} ${[42, 50, 50, 42][i]}h8l-4 9Z`, '#fffbe0', 2.4)) + L('M209 34Q206 42 209 50M271 32Q275 40 272 48', '#ffffff', 3);

export default {
  strip: 22,
  draw: () => R(-4, -4, 328, 190, '#ff7b2e', 0) + P(times(18, ray), '#ff9a34', 0) + E(160, 58, 66, 66, '#ffc23a', 0) + E(160, 58, 52, 52, '#fff3a0', 0)
    // mesas, the mill, and the king's railroad
    + P('M40 124V98L74 94 78 84H98L102 100 114 104 120 124ZM206 124 212 106 222 102 226 90H254L258 104 284 108V124Z', '#e2502e') + P('M90 85H98L102 100 114 104 120 124H98ZM244 91H254L258 104 284 108V124H246Z', '#b23434', 0)
    + P('M-6 120Q160 112 326 120V190H-6Z', '#ffd056') + P('M128 118H192L262 190H58Z', '#ffe693', 0) + P('M-6 176Q30 146 96 158L110 190H-6ZM326 172Q280 148 236 160L222 190H326Z', '#d98a3a', 0)
    // tumbleweed, as cats know it
    + L('M80 143Q140 128 200 142T224 150', '#1f9fa8', 2.6) + E(228, 142, 16, 16, '#2fd0c8', 3) + L('M215 136Q228 130 242 138M213 144Q228 140 243 146M222 128Q214 142 224 156M232 127Q226 142 236 156', '#15808c', 2.4) + L('M206 160H222M210 165H230', '#c9762c', 2.8)
    + E(160, 169, 58, 6.5, '#d98a3a', 0) + G('translate(160 166)', hero) + cat(97, 154, 0.9)
    + G('translate(19 168) rotate(3)', heel) + G('translate(303 168) scale(-1 1) rotate(3)', heel) + G('translate(24 4)', hand),
} satisfies Scene;
