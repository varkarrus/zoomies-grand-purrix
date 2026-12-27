// Reduce, Reuse, Reverse: it is collection day, the city is folded flat, and somebody in the crate does not want to go.
import { cat, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

const KRAFT = '#dba468', LIGHT = '#f0c48c', SIDE = '#b07a42', CRATE = '#2f7fe0', DEEP = '#1c55b0', GREEN = '#4fcf74';
const win = (x: number, y: number): string => R(x, y, 9, 9, '#fff3d0', 2.2) + L(`M${x + 4.5} ${y}v9M${x} ${y + 4.5}h9`, INK, 1.8);
/** A house without its insides: a sheet on the pile, a little askew. */
const sheet = (x: number, y: number, w: number, c: string, tilt: number): string => G(`translate(${x} ${y}) rotate(${tilt})`, R(0, 0, w, 9, c, 2.8) + times(Math.floor(w / 9) - 1, (i) => L(`M${7 + i * 9} 7l4-5`, SIDE, 1.6)));
/** One of the three arrows, and they go the other way round. */
const ARROW = P('M30 38H-6V47L-26 31-6 15V24H15L10 15 23 7 37 30Q38 38 30 38Z', '#ffffff', 3.6);

export default {
  strip: 30,
  draw: () => R(-4, -4, 328, 190, '#ffcf52', 0) + P('M216-4 330 60V190H-6V120L120-4Z', '#ffe08a', 0) + P('M250-4 330 34V190H60L190-4Z', '#ffefb4', 0)
    // what the sky was painted on
    + G('rotate(5 250 80)', R(196, 34, 100, 96, '#8fd3f5') + times(6, (i) => L(`M200 ${46 + i * 15}H292`, '#b8e6fa', 2)) + L('M214 66C202 66 204 52 216 54C218 44 232 46 232 54C242 52 242 66 234 66Z', '#ffffff', 4) + R(190, 28, 22, 12, '#fff3c0', 2.4))
    + R(-4, 146, 328, 44, '#c9764a', 0) + L('M-4 146H324', INK, 3) + L('M-4 164H150M190 172H324', '#a95a38', 2.4)
    // the city, for the time being
    + sheet(196, 158, 112, KRAFT, 0) + sheet(204, 148, 100, LIGHT, -1.500) + sheet(194, 139, 108, KRAFT, 1) + sheet(208, 129, 92, LIGHT, -1)
    + G('translate(206 122) rotate(-2)', P('M0 6 12-16H88L100 4 96 8H4Z', KRAFT) + P('M30-12h11l-2 8h-11ZM54-12h11l1 8h-11Z', '#fff3d0', 2.2))
    + L('M250 104V166M246 104V166', '#ff4565', 2.8) + P('M248 106C232 92 230 108 248 106C266 108 264 92 248 106Z', '#ff4565', 2.6)
    + cat(262, 107, 0.9, '#ff8a2b', 'scale(-1 1)')
    // the crate: a tower, a sun, and the terror of the kingdom
    + G('rotate(-9 60 80)', P('M26 110V36H36V44H46V36H56V44H66V36H76V110Z', KRAFT) + P('M66 38H76V110H66Z', SIDE, 0) + L('M26 110V36H36V44H46V36H56V44H66V36H76V110', INK, 3) + win(35, 56) + win(52, 56) + L('M51 36V12', INK, 3) + P('M51 12 31 18 51 25Z', '#ff4565', 2.6))
    + G('rotate(10 172 80)', L('M172 110V66', INK, 7) + L('M172 110V66', LIGHT, 2.600) + L('M172 34V26M152 54H144M192 54H200M158 40 152 34M186 40 192 34M158 68 152 74M186 68 192 74', '#ff8a2b', 5) + E(172, 54, 15, 15, '#ffb52e', 3) + L('M166 52v2M178 52v2M167 60Q172 56 177 60', INK, 2.400))
    + P('M90 110C84 84 88 62 104 46L94 36 110 36 112 24 124 34 138 28 136 40 142 48C124 62 118 82 128 110Z', GREEN) + P('M112 110C104 84 112 62 128 48L142 48C124 62 118 82 128 110Z', '#2fa35a', 0) + L('M90 110C84 84 88 62 104 46M142 48C124 62 118 82 128 110M96 78l14 3M92 94l15 1', INK, 2.800)
    + G('translate(118 44) rotate(6)', P('M-18 12-20-8-4-16 22-14 30-8Q38-4 34 8L20 18H-6Z', GREEN) + P('M34 8 20 18H-6L-18 12-6 8Z', '#2fa35a', 0) + L('M-18 12-20-8-4-16 22-14 30-8Q38-4 34 8L20 18H-6Z', INK, 3) + P('M-18-6-30-16-14-18-12-30 0-15Z', GREEN, 2.8) + E(5, -5, 8, 8.500, '#fff', 2.600) + E(7, -2, 3.600, 4, INK, 0) + L('M-5-17 9-12', INK, 3) + E(29, -2, 1.800, 1.800, INK, 0) + L('M12 11Q20 5 30 8', INK, 2.600) + P('M4 7C-1 14 0 18 4 18S9 14 4 7Z', '#8fdcff', 2.200))
    + P('M8 94H186L174 184H22Z', CRATE) + P('M164 100H185L174 184H158Z', DEEP, 0) + R(2, 88, 190, 15, '#5aa2f5', 3, 4) + L('M8 94H186L174 184H22Z', INK, 0)
    + E(101, 90, 8, 6, GREEN, 2.600) + E(136, 90, 8, 6, GREEN, 2.600)
    + G('translate(94 142) scale(.68)', times(3, (i) => G(`rotate(${i * 120})`, ARROW)) + P('M-9 9-10-8-4-3H4L10-8 9 9Q0 14-9 9Z', '#ffffff', 0)),
} satisfies Scene;
