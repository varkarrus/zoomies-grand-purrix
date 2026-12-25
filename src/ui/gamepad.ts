// The gamepad as the manual shows it: which button does what, with a line to each. It has paws, of course.
import { PAD_BUTTONS, type Action } from '../core/save.ts';
import { padGlyph, SHOULDER, type PadBrand } from './glyphs.ts';
import { INK, pawPrint } from './icons.ts';

/** What is written next to a button. Short, or it runs off the page. */
const SAYS: Record<Exclude<Action, 'left' | 'right'> | 'pause', string[]> = {
  go: ['Run'], brake: ['Brake'], jump: ['Jump, trick,', 'vault'], drift: ['Claw-drift'], item: ['Use item'], zoomies: ['The Zoomies'], look: ['Look back'], pause: ['Pause'],
};
const deedOf = (button: number): string[] => { for (const a in PAD_BUTTONS) if (PAD_BUTTONS[a as keyof typeof PAD_BUTTONS].includes(button)) return SAYS[a as keyof typeof SAYS]; return []; };

const both = (half: string): string => half + `<g transform="matrix(-1 0 0 1 600 0)">${half}</g>`;
const put = (glyph: string, x: number, y: number, size: number): string => glyph.replace(/ style="[^"]*"/, '').replace('<svg ', `<svg x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}" `);
const stick = (x: number, y: number): string => `<circle cx="${x}" cy="${y}" r="21" fill="#4a3a70" stroke="${INK}" stroke-width="5"/><circle cx="${x}" cy="${y - 3}" r="13" fill="#e6def7" stroke="${INK}" stroke-width="4"/><path d="M${x - 5} ${y - 7}Q${x} ${y - 11} ${x + 5} ${y - 7}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;

/** A label, its line, and the little pad the line ends on. */
function note(lines: string[], x: number, y: number, anchor: 'start' | 'middle' | 'end', line: string, tipX: number, tipY: number): string {
  return `<path d="${line}" fill="none" stroke="${INK}" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${tipX}" cy="${tipY}" r="4.600" fill="#ff4565" stroke="${INK}" stroke-width="3"/>`
    + lines.map((t, i) => `<text x="${x}" y="${y + i * 21}" text-anchor="${anchor}">${t}</text>`).join('');
}

export function padDiagram(brand: PadBrand): string {
  // Two of the three makers put the left stick on top, the third the cross. Both steer.
  const cross = (x: number, y: number): string => put(padGlyph(16, brand), x, y, 48), upper = brand === 'sony' ? cross : stick, lower = brand === 'sony' ? stick : cross;
  const shoulder = (b: number, x: number, y: number): string => `<text x="${x}" y="${y}" text-anchor="middle" font-family="'Bagel Fat One'" font-size="16">${SHOULDER[brand][b - 4]}</text>`;
  return `<svg viewBox="28 2 574 326"><g stroke="${INK}" stroke-width="5.500" stroke-linejoin="round" stroke-linecap="round">
    ${both(`<path d="M180 84V58Q180 34 204 34H216Q230 34 230 48V84Z" fill="#b9a9e0"/><path d="M162 112Q162 73 192 73H238Q248 73 248 83V112Z" fill="#e6def7"/>`)}
    ${both(`<path d="M250 108L257 74Q259 70 263 73L288 104Z" fill="#8f7bff"/><path d="M262 97L265 86L275 98Z" fill="#ff9ec2" stroke="none"/>`)}
    <path d="M222 100C204 95 189 102 179 118C158 153 143 210 147 246C150 271 178 277 194 257C206 242 216 224 234 218H366C384 224 394 242 406 257C422 277 450 271 453 246C457 210 442 153 421 118C411 102 396 95 378 100Z" fill="#8f7bff"/>
    <path d="M152 216C148 228 146 238 147 246C150 271 178 277 194 257C200 249 205 241 211 234C194 236 170 230 152 216Z" fill="#fff6e4"/><path d="M448 216C452 228 454 238 453 246C450 271 422 277 406 257C400 249 395 241 389 234C406 236 430 230 448 216Z" fill="#fff6e4"/>
    <path d="M163 250L160 262M178 252L179 264M437 250L440 262M422 252L421 264" fill="none" stroke-width="4"/>
    <path d="M190 122Q200 108 222 110" fill="none" stroke="#c9bdff" stroke-width="6"/>
    <rect x="316" y="140" width="22" height="13" rx="6.500" fill="#e6def7" stroke-width="4"/><rect x="262" y="140" width="22" height="13" rx="6.500" fill="#b9a9e0" stroke-width="4"/></g>
    <g fill="${INK}" transform="translate(300 146) scale(.24)">${pawPrint}</g>
    ${upper(216, 144)}${lower(258, 190)}${stick(338, 190)}
    ${[0, 1, 2, 3].map((b) => put(padGlyph(b, brand), 384 + [0, 20, -20, 0][b], 144 + [20, 0, 0, -20][b], 27)).join('')}
    <g fill="${INK}">${shoulder(6, 205, 61)}${shoulder(7, 395, 61)}${shoulder(4, 207, 93)}${shoulder(5, 393, 93)}</g>
    <g fill="${INK}" font-family="Nunito, sans-serif" font-weight="900" font-size="20">
      ${note(deedOf(6), 130, 53, 'end', 'M138 46H186', 188, 46)}${note(deedOf(4), 130, 97, 'end', 'M138 90H176', 178, 90)}
      ${note(['Steer'], 130, 151, 'end', 'M138 144H198', 200, 144)}${note(['Steer, too'], 130, 199, 'end', 'M138 192H240', 242, 191)}
      ${note(deedOf(7), 468, 53, 'start', 'M460 46H414', 412, 46)}${note(deedOf(5), 468, 97, 'start', 'M460 90H424', 422, 90)}
      ${note(deedOf(3), 468, 137, 'start', 'M460 130H438L396 124', 394, 124)}${note(deedOf(1), 468, 175, 'start', 'M460 168H436L414 150', 413, 149)}${note(deedOf(0), 468, 213, 'start', 'M460 206H424L394 172', 392, 170)}
      ${note(deedOf(2), 354, 316, 'start', 'M364 296V154', 364, 152)}${note(deedOf(11), 342, 316, 'end', 'M330 296V196', 330, 194)}
      ${note(deedOf(9), 300, 24, 'middle', 'M300 34V112L324 144', 326, 146)}
    </g></svg>`;
}
