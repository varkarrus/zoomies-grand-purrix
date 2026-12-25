// Input glyphs: little keycaps and pad buttons that always match what the player is holding.
import { PAD_BUTTONS, type Action, type KeyMap } from '../core/save.ts';
import { INK } from './icons.ts';

export type PadBrand = 'xbox' | 'sony' | 'nintendo';
export type NavKey = 'up' | 'down' | 'left' | 'right' | 'ok' | 'back' | 'start' | 'x' | 'y' | 'l' | 'r';
/** What to draw glyphs for. */
export type GlyphDevice = { kind: 'keyboard'; layout: 0 | 1 } | { kind: 'gamepad'; brand: PadBrand } | { kind: 'touch' };

export function padBrand(id: string): PadBrand {
  if (/054c|dualshock|dualsense|playstation|\bps[345]\b/i.test(id) || /^wireless controller/i.test(id)) return 'sony';
  if (/057e|nintendo|joy-?con|switch|pro controller/i.test(id)) return 'nintendo';
  return 'xbox';
}

// ------------------------------------------------------------------------------------------------- keyboard

const NAMES: Record<string, string> = {
  Space: 'Space', ShiftLeft: 'Shift', ShiftRight: 'Shift', ControlLeft: 'Ctrl', ControlRight: 'Ctrl', AltLeft: 'Alt', AltRight: 'Alt', MetaLeft: 'Meta', MetaRight: 'Meta',
  Enter: 'Enter', NumpadEnter: 'Enter', Escape: 'Esc', Backspace: 'Bksp', Tab: 'Tab', CapsLock: 'Caps', Slash: '/', Period: '.', Comma: ',', Semicolon: ';', Quote: "'",
  BracketLeft: '[', BracketRight: ']', Backslash: '\\', IntlBackslash: '\\', Minus: '-', Equal: '=', Backquote: '`', Delete: 'Del', Insert: 'Ins', Home: 'Home', End: 'End',
  PageUp: 'PgUp', PageDown: 'PgDn', NumpadDecimal: 'Num .', NumpadAdd: 'Num +', NumpadSubtract: 'Num -', NumpadMultiply: 'Num *', NumpadDivide: 'Num /',
};
const ARROWS: Record<string, number> = { ArrowUp: 0, ArrowRight: 90, ArrowDown: 180, ArrowLeft: 270 };

/** What is printed on the user's own keyboard (AZERTY, QWERTZ...), where the browser can tell. */
let printed: ReadonlyMap<string, string> | null = null;
export async function learnKeyboard(): Promise<void> {
  try {
    const kb = (navigator as { keyboard?: { getLayoutMap?: () => Promise<ReadonlyMap<string, string>> } }).keyboard;
    printed = (await kb?.getLayoutMap?.()) ?? null;
  } catch { printed = null; }
}

/** Two families of keyboards that differ from the one above, and the keys that give them away. */
const FAMILIES: Record<string, string>[] = [
  { KeyQ: 'a', KeyA: 'q', KeyW: 'z', KeyZ: 'w', Semicolon: 'm', KeyM: ',', Comma: ';', Period: ':', Slash: '!' },
  { KeyY: 'z', KeyZ: 'y', Slash: '-', Semicolon: 'ö', Quote: 'ä', BracketLeft: 'ü', BracketRight: '+' },
];
/** Browsers that will not say what is printed on the keys (Firefox, Safari) let it slip with the first one pressed. True: the hints on screen are wrong. */
export function overhear(e: KeyboardEvent): boolean {
  if (printed || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || !e.code.startsWith('Key')) return false;
  const f = FAMILIES.find((x) => x[e.code] === e.key); if (f) printed = new Map(Object.entries(f)); return !!f;
}

export function keyName(code: string): string {
  const own = printed?.get(code); // letters and signs; Space, Enter and the like are not in there
  if (own && own.trim().length === 1) return own.toUpperCase().length === 1 ? own.toUpperCase() : own;
  if (code in NAMES) return NAMES[code];
  return code.replace(/^Key|^Digit|^Arrow/, '').replace(/^Numpad/, 'Num ');
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function keyCap(code: string): string {
  if (code in ARROWS) return `<b class="key sq"><svg viewBox="0 0 24 24" style="transform:rotate(${ARROWS[code]}deg)"><path d="M12 4L21 15H15V21H9V15H3Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></b>`;
  const n = keyName(code), side = code.endsWith('Right') && /Shift|Control|Alt/.test(code) ? '<i>R</i>' : code.endsWith('Left') && /Shift|Control|Alt/.test(code) ? '<i>L</i>' : '';
  return `<b class="key${n.length === 1 ? ' sq' : code === 'Space' ? ' wide' : ''}">${side}${esc(n)}</b>`;
}

// -------------------------------------------------------------------------------------------------- gamepad

const pad = (body: string, w = 24, cls = ''): string => `<svg class="padbtn ${cls}" viewBox="0 0 ${w} 24" style="width:${w / 24}em">${body}</svg>`;
const O = `stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"`;
const face = (fill: string, deep: string, inner: string): string =>
  pad(`<circle cx="12" cy="12.8" r="10.2" fill="${deep}" ${O} stroke-width="2.4"/><circle cx="12" cy="11.4" r="9" fill="${fill}"/><path d="M5.6 8.2Q8 4.600 12 4.400" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.700" stroke-linecap="round"/>${inner}`);
const letter = (t: string, c = '#fff'): string => `<text x="12" y="16.2" text-anchor="middle" font-family="'Bagel Fat One'" font-size="13" fill="${c}" stroke="${INK}" stroke-width="2.800" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
const shape = (d: string, c: string): string => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="2.300" stroke-linejoin="round" stroke-linecap="round"/>`;

const FACE: Record<PadBrand, [string, string, string, string]> = {
  xbox: [face('#5fd35a', '#2f9e44', letter('A')), face('#ff5b5b', '#c9264a', letter('B')), face('#4aa8ff', '#2a6fd1', letter('X')), face('#ffce3a', '#e8971a', letter('Y'))],
  sony: [
    face('#5a5078', '#3a2d5a', shape('M8 7.600L16 15.400M16 7.600L8 15.400', '#9cc7ff')), face('#5a5078', '#3a2d5a', shape('M12 7a4.500 4.500 0 1 1 0 9a4.500 4.500 0 1 1 0-9Z', '#ff8a96')),
    face('#5a5078', '#3a2d5a', shape('M7.800 7.400H16.200V15.600H7.800Z', '#ffa6dd')), face('#5a5078', '#3a2d5a', shape('M12 6.400L17 15H7Z', '#7ff0c0')),
  ],
  nintendo: [face('#5a5078', '#3a2d5a', letter('B')), face('#5a5078', '#3a2d5a', letter('A')), face('#5a5078', '#3a2d5a', letter('Y')), face('#5a5078', '#3a2d5a', letter('X'))],
};
/** What is printed on buttons 4 to 7. */
export const SHOULDER: Record<PadBrand, [string, string, string, string]> = { xbox: ['LB', 'RB', 'LT', 'RT'], sony: ['L1', 'R1', 'L2', 'R2'], nintendo: ['L', 'R', 'ZL', 'ZR'] };

const shoulder = (t: string, left: boolean, trigger: boolean): string => pad(
  `<path d="${trigger ? (left ? 'M4 21V11Q4 2 14 2H26Q30 2 30 6V21Z' : 'M30 21V11Q30 2 20 2H8Q4 2 4 6V21Z') : (left ? 'M3 20V13Q3 6 12 6H28Q31 6 31 9V20Z' : 'M31 20V13Q31 6 22 6H6Q3 6 3 9V20Z')}" fill="#e6def7" ${O} stroke-width="2.400"/>
   <text x="17" y="${trigger ? 17 : 17.4}" text-anchor="middle" font-family="'Bagel Fat One'" font-size="10.500" fill="${INK}">${t}</text>`, 34);

const stick = (dir: 'all' | 'lr' | 'press'): string => pad(
  `<circle cx="12" cy="12.500" r="${dir === 'press' ? 9.500 : 7}" fill="#e6def7" ${O} stroke-width="2.400"/><circle cx="12" cy="11.500" r="${dir === 'press' ? 5.500 : 4}" fill="#b9a9e0"/>
   ${dir === 'press' ? `<path d="M12 5V11M9 8.500L12 12L15 8.500" fill="none" ${O} stroke-width="2.200"/>` : `<path d="M3.200 9.500L.4 12.500L3.200 15.500ZM20.800 9.500L23.600 12.500L20.800 15.500Z" fill="${INK}" ${O} stroke-width="1"/>`}${dir === 'all' ? `<path d="M9 3.200L12 .4L15 3.200ZM9 21.800L12 24.400L15 21.800Z" fill="${INK}" ${O} stroke-width="1"/>` : ''}`);
const dpad = (dir: 0 | 1 | 2 | 3 | -1): string => pad(
  `<path d="M8.500 2H15.500V8.500H22V15.500H15.500V22H8.500V15.500H2V8.500H8.500Z" fill="#e6def7" ${O} stroke-width="2.400"/>${dir < 0 ? '' : `<path d="M9.800 3.400H14.200V9.500H9.800Z" fill="#ff4565" transform="rotate(${dir * 90} 12 12)"/>`}`);
const menu = (brand: PadBrand): string => pad(`<rect x="2" y="5" width="20" height="14" rx="7" fill="#e6def7" ${O} stroke-width="2.400"/>${brand === 'nintendo' ? `<path d="M8 12H16M12 8V16" ${O} stroke-width="2.600"/>` : `<path d="M8 9.500H16M8 12H16M8 14.500H16" ${O} stroke-width="1.700"/>`}`);

export function padGlyph(button: number, brand: PadBrand): string {
  if (button < 4) return FACE[brand][button];
  if (button < 8) return shoulder(SHOULDER[brand][button - 4], button % 2 === 0, button > 5);
  if (button === 9 || button === 8) return menu(brand);
  if (button === 10 || button === 11) return stick('press');
  return dpad(([0, 2, 3, 1] as const)[button - 12] ?? -1);
}

/** The same signs as on the on-screen buttons. */
const TOUCH: Record<Action | 'steer' | 'pause', string> = {
  jump: 'M12 5.500L17.500 12H14.400V18H9.600V12H6.500Z', brake: 'M12 17.500L6 9H18Z', pause: 'M8 7H11V17H8ZM13 7H16V17H13Z',
  drift: 'M9 6.500C7 10.500 6.400 14 7 17.500C9.600 14.500 10.400 10.500 9 6.500ZM13 6.500C11 10.500 10.400 14 11 17.500C13.600 14.500 14.400 10.500 13 6.500ZM17 6.500C15 10.500 14.400 14 15 17.500C17.600 14.500 18.400 10.500 17 6.500Z',
  item: 'M7.200 10L7.700 5.800L10.300 7.800H13.700L16.300 5.800L16.800 10C18.200 15 15.600 18 12 18S5.800 15 7.200 10Z', zoomies: 'M4.500 12Q12 4 19.500 12Q12 20 4.500 12ZM12 8.200Q10.200 12 12 15.800Q13.800 12 12 8.200Z',
  go: 'M12 11.500C14.500 11.500 16.700 14 16.700 16C16.700 18 14.800 18.200 13.500 17.700C12.500 17.400 11.500 17.400 10.500 17.700C9.200 18.200 7.300 18 7.300 16C7.300 14 9.500 11.500 12 11.500ZM7 9.500A1.500 1.900 0 1 1 7 9.600ZM10.200 7.600A1.500 1.900 0 1 1 10.200 7.700ZM13.800 7.600A1.500 1.900 0 1 0 13.800 7.700ZM17 9.500A1.500 1.900 0 1 0 17 9.600Z',
  left: 'M15 6V18L6 12Z', right: 'M9 6V18L18 12Z', steer: 'M9 7V17L3.500 12ZM15 7V17L20.500 12Z', look: 'M5 11L10 6V9H13C17 9 19 11.500 19 16V17.500C17.500 14.500 16 13 13 13H10V16Z',
};
const touch = (d: string): string => pad(`<circle cx="12" cy="12" r="10.500" fill="#fff6e4" ${O} stroke-width="2.400"/><path d="${d}" fill="${INK}" fill-rule="evenodd"/>`);

// ------------------------------------------------------------------------------------------------- by meaning

/** The button for something a cat does. */
export function actionGlyph(a: Action | 'steer' | 'pause', dev: GlyphDevice, keys: KeyMap): string {
  if (dev.kind === 'gamepad') return a === 'steer' || a === 'left' || a === 'right' ? stick('lr') : padGlyph(PAD_BUTTONS[a][0], dev.brand);
  if (dev.kind === 'touch') return touch(TOUCH[a]);
  if (a === 'pause') return keyCap('Escape');
  if (a === 'steer') return keyCap(keys.left[0] ?? '') + keyCap(keys.right[0] ?? '');
  return keyCap(keys[a][0] ?? '');
}

const NAV_KEYS: Record<NavKey, [string, string]> = {
  up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
  ok: ['Space', 'Enter'], back: ['Escape', 'Backspace'], start: ['KeyP', 'KeyP'], x: ['KeyX', 'KeyX'], y: ['KeyC', 'KeyC'], l: ['KeyQ', 'PageUp'], r: ['KeyE', 'PageDown'],
};
const NAV_PAD: Record<NavKey, number> = { up: 12, down: 13, left: 14, right: 15, ok: 0, back: 1, start: 9, x: 2, y: 3, l: 4, r: 5 };

/** The button that does something in a menu. `half` asks for one side of the keyboard in split screen. */
export function navGlyph(k: NavKey | 'move', dev: GlyphDevice, half = false): string {
  if (k === 'move') return dev.kind === 'gamepad' ? dpad(-1) : dev.kind === 'touch' ? '' : half && dev.layout === 0 ? keyCap('KeyA') + keyCap('KeyD') : keyCap('ArrowLeft') + keyCap('ArrowRight');
  if (dev.kind === 'touch') return '';
  if (dev.kind === 'gamepad') return padGlyph(NAV_PAD[k], dev.brand);
  // Alone at the keyboard, Enter and Escape are what everybody tries first.
  if (!half) return keyCap(k === 'ok' ? 'Enter' : k === 'back' ? 'Escape' : k === 'l' ? 'KeyQ' : k === 'r' ? 'KeyE' : NAV_KEYS[k][1]);
  return keyCap(NAV_KEYS[k][dev.layout]);
}
