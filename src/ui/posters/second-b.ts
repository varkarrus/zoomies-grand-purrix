// Midnight Snack: on tiptoe with a candle and the largest cheese. The cheese is listening, and so is the whole house.
import { cat, E, G, INK, L, P, R, times, type Scene } from '../posterkit.ts';

const door = (x: number, y: number, r: number): string => E(x, y, r, r, '#8a5a3c', 3.4) + E(x, y, r - 7, r - 7, '#0c1f22', 3);
/** Somebody in the dark who should be asleep. */
const eyes = (x: number, y: number, s: number, c = '#ffe45c'): string => G(`translate(${x} ${y}) scale(${s})`, E(-5, 0, 3.8, 4.4, c, 0) + E(5, 0, 3.8, 4.4, c, 0) + E(-6, 0.5, 1.5, 3.2, INK, 0) + E(4, 0.5, 1.5, 3.2, INK, 0));

const cheese = E(0, 0, 47, 47, '#e8a02c', 3.4) + E(-3, -2, 39, 39, '#ffd23f', 0) + E(-20, -10, 8, 9.5, '#8a4a1c', 2.8) + E(7, -12, 8, 9.5, '#8a4a1c', 2.8) + E(-21.5, -12, 2.8, 3.6, '#fff6d0', 0) + E(5.5, -14, 2.8, 3.6, '#fff6d0', 0) + E(-7, 10, 3.6, 4.4, '#8a4a1c', 2.6)
  + E(19, 13, 5.5, 5, '#e8a02c', 0) + E(-22, 19, 4.5, 4, '#e8a02c', 0) + E(6, -31, 4, 3, '#e8a02c', 0);

/** The owner of the house: nightshirt, nightcap, and no shame at all. Toes at y = 0. */
const owner = P('M-14-24-18-5-28 0H-8L-2-22ZM10-24 14-6 5 0H26L25-24Z', '#d79a58', 3)
  + P('M-14-72Q-34-46-29-20Q-14-12 2-18Q18-12 30-20Q36-50 14-72Z', '#dff0ff', 3.2) + L('M-15-58Q-23-40-21-20M-2-60V-22M12-58Q21-40 21-20', '#7fb0e0', 3)
  + P('M-25-82-40-111-14-106H14L38-114 25-82Q28-60 0-60T-25-82Z', '#d79a58', 3.2) + P('M-25-95Q0-114 26-95Q30-122 52-119Q46-140 14-131Q-20-126-25-95Z', '#e8384f', 3.2) + P('M-27-90Q0-108 27-90L26-99Q0-117-27-99Z', '#fff6e4', 2.8) + E(53, -114, 7, 7, '#fff6e4', 2.8)
  + E(-15, -81, 5.6, 6.6, '#fffbe8', 2.4) + E(5, -81, 5.6, 6.6, '#fffbe8', 2.4) + E(-17, -81, 2.4, 4.2, INK, 0) + E(3, -81, 2.4, 4.2, INK, 0) + P('M-8-75H-2L-5-72Z', '#ff8a9c', 1.6) + P('M-17-70Q-5-66 8-70Q5-61-5-61T-17-70Z', '#fff6e4', 2.4) + L('M-9-68V-62M-1-68V-62', INK, 1.6);

export default {
  strip: 28,
  draw: () => R(-4, -4, 328, 190, '#143a3a', 0) + E(84, 74, 176, 150, '#1d5145', 0) + E(84, 74, 126, 112, '#2f7049', 0) + E(84, 74, 82, 76, '#8fa648', 0) + E(84, 74, 46, 46, '#f4d765', 0)
    + L('M-4 22Q160-14 324 22M-4 146H324', '#0f2c2e', 3) + door(22, 84, 35) + eyes(18, 84, 1.7, '#bff5ff') + door(286, 92, 40) + eyes(272, 82, 1.1) + eyes(298, 92, 1.4, '#a8ff8a') + eyes(278, 108, 0.9, '#ffb0c4')
    // the floorboard that always creaks
    + P('M-4 142H324V186H-4Z', '#5c3a34') + P('M-4 143H206L262 186H-4Z', '#a8683c', 0) + P('M12 143H150L176 186H-4V152Z', '#dc9a4c', 0) + L('M-4 142H324M-4 160H324', INK, 3) + times(6, (i) => L(`M${30 + i * 56} ${i % 2 ? 143 : 161}l${(i - 2) * 3} 16`, INK, 2.4))
    + G('translate(212 84) rotate(10)', cheese) + G('translate(158 158)', owner)
    + L('M184 108Q206 126 226 118', INK, 12) + L('M184 108Q206 126 226 118', '#dff0ff', 6) + E(227, 117, 5, 5, '#d79a58', 2.6)
    + L('M136 104Q116 112 99 100', INK, 12) + L('M136 104Q116 112 99 100', '#dff0ff', 6) + P('M76 96H104L100 103H80Z', '#c9d3e6', 2.8) + R(84, 74, 12, 22, '#fffbe8', 2.8, 2) + P('M90 72Q78 62 90 42Q102 62 90 72Z', '#ff9a2b', 2.8) + P('M90 70Q85 63 90 54Q95 63 90 70Z', '#fff6b0', 0) + E(98, 100, 5, 5, '#d79a58', 2.6)
    + L('M118 168 110 175M134 170V178M150 168 158 175', '#fff6e4', 3) + cat(238, 168, 1.05, '#ff9a2b', 'scale(-1 1)'),
} satisfies Scene;
