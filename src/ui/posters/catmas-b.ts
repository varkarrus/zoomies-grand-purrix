// Boxing Day: snow light, a tree that has had enough, and the real present, which is the box.
import { cat, E, G, INK, L, P, R, star4, times, type Scene } from '../posterkit.ts';

const KRAFT = '#e3a962', FRONT = '#d1924a', SIDE = '#a96c34', TREE = '#2f9a5c', RED = '#e23b48';
/** An open box seen from the front: what is in it is drawn between its back and its front. */
const box = (x: number, y: number, w: number, h: number, who: string): string => P(`M${x} ${y}L${x + w * 0.1} ${y - 11}H${x + w * 0.9}L${x + w} ${y}Z`, '#7a4a26') + who + R(x, y, w, h, FRONT) + R(x + w * 0.8, y + 1, w * 0.2 - 1, h - 2, SIDE, 0) + R(x + w * 0.42, y + 1.500, w * 0.13, h * 0.34, '#f3cf94', 0) + L(`M${x} ${y}h${w}v${h}h${-w}Z`, INK, 3) + P(`M${x} ${y}h${w * 0.46}l-7 13h${-w * 0.46 - 6}ZM${x + w} ${y}h${-w * 0.46}l7 13h${w * 0.46 + 6}Z`, KRAFT);
const peep = (x: number, y: number, c: string): string => P(`M${x - 14} ${y + 6}L${x - 15} ${y - 17}L${x - 6} ${y - 11}H${x + 6}L${x + 15} ${y - 17}L${x + 14} ${y + 6}Z`, c) + E(x - 6, y - 3, 3.4, 3.8, '#fff', 0) + E(x + 6, y - 3, 3.4, 3.8, '#fff', 0) + E(x - 7, y - 3, 1.6, 2.4, INK, 0) + E(x + 5, y - 3, 1.6, 2.4, INK, 0);

export default {
  strip: 26,
  draw: () => R(-4, -4, 328, 190, '#bfe3f0', 0) + times(9, (i) => R(8 + i * 38, -4, 16, 140, '#d3eef6', 0))
    // noon, and it has snowed
    + R(16, 8, 92, 78, '#fffaf0') + R(23, 15, 78, 64, '#8fc6ea') + P('M23 64Q46 50 66 60T101 54V79H23Z', '#ffffff', 0) + times(12, (i) => E(29 + (i * 29) % 70, 20 + (i * 17) % 40, 1.7, 1.7, '#fff', 0)) + L('M62 15V79M23 44H101', INK, 6) + L('M62 15V79M23 44H101', '#fffaf0', 2.4) + P('M10 86H114V94H10Z', '#fffaf0')
    + R(-4, 134, 328, 56, '#e8a878', 0) + L('M-4 134H324', INK, 3) + P('M96 134H190L150 190H20Z', '#ffd9a8', 0)
    // it was standing yesterday
    + G('translate(334 152) rotate(-52) scale(.94)', R(-10, -20, 20, 30, '#8a5530') + P('M0-226 28-172H17L44-128H28L62-70H34L70-14H-70L-34-70H-62L-28-128H-44L-17-172H-28Z', TREE) + P('M0-226 28-172H17L44-128H28L62-70H34L70-14H26Q46-100 0-226Z', '#1f7a4a', 0) + L('M-22-170Q0-154 20-174M-34-126Q0-104 36-130M-48-70Q0-44 50-72', '#ffe08a', 3)
      + times(8, (i) => E([-14, 12, -28, 4, 30, -40, 6, 44][i], [-163, -164, -118, -108, -120, -62, -48, -64][i], 6, 6, [RED, '#4aa8ff', '#ffd23f'][i % 3], 2.4)) + times(2, (i) => E(-15 + i * 19, -90, 7, 7, '#eaff7a', 2.4) + L(`M${-19 + i * 19}-94l8 8m0-8l-8 8`, INK, 2.2)) + P('M0-240 5-228 18-227 8-219 11-206 0-213-11-206-8-219-18-227-5-228Z', '#ffd23f', 3))
    // steps, if you are a cat; seats, if you are a cat
    + box(250, 92, 48, 34, peep(274, 90, '#8b9bb4')) + box(232, 128, 84, 54, peep(260, 126, '#fff3e0') + peep(290, 126, '#6a5aa0'))
    + box(180, 134, 44, 44, L('M202 134Q196 118 206 108T200 92', INK, 11) + L('M202 134Q196 118 206 108T200 92', '#ff9a2b', 5.500))
    // His Roundness, with the paper crown out of a cracker
    + box(58, 124, 104, 54, P('M60 128C40 96 62 76 78 74L76 46 96 60H124L144 46 142 74C158 76 180 96 160 128Z', '#f3f0fa') + P('M124 60 144 46 142 74C158 76 180 96 160 128H138C156 100 146 78 124 60Z', '#cfcbe6', 0) + L('M60 128C40 96 62 76 78 74L76 46 96 60H124L144 46 142 74C158 76 180 96 160 128', INK, 3) + P('M82 62 81 54 90 60ZM138 62 139 54 130 60Z', '#ff9ab4', 0)
      + P('M88 60 84 34 98 46 110 28 122 46 136 34 132 60Q110 54 88 60Z', RED) + L('M91 55Q110 50 129 55', '#ffd23f', 3) + L('M86 80Q93 87 100 80M120 80Q127 87 134 80', INK, 3.6) + P('M106 86H114L110 91Z', '#ff8fa8', 2) + L('M110 91V94M100 94Q106 100 110 94Q114 100 120 94', INK, 2.6) + L('M80 90 64 87M80 95 65 97M140 90 156 87M140 95 155 97', INK, 2) + E(82, 92, 6, 4, '#ffc0cf', 0) + E(138, 92, 6, 4, '#ffc0cf', 0))
    + E(76, 126, 12, 7, '#f3f0fa') + E(144, 126, 12, 7, '#f3f0fa')
    // the present that came in it
    + G('translate(26 176)', R(-16, -34, 32, 30, '#6a5af5', 3, 5) + R(-11, -29, 22, 13, '#bff5e8', 2.4, 3) + L('M-6-23h2M4-23h2M-4-18.500q4-2 8 0', INK, 2.600) + E(-9, -1, 5.500, 5.500, INK, 0) + E(9, -1, 5.500, 5.500, INK, 0) + L('M0-34V-43', INK, 3) + P('M0-43C-14-54-16-36 0-43C16-36 14-54 0-43Z', RED, 2.4))
    + star4(134, 14, 4, '#ffffff') + star4(196, 62, 4, '#ffffff') + G('translate(226 38) rotate(20)', cat(0, 0, 0.86, '#ff9a2b', 'scale(-1 1)')),
} satisfies Scene;
