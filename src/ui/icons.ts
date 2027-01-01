// Every little picture in the interface, drawn by hand as SVG in one inked style: thick violet outline, flat colour, one
// darker shape for shade, one light shape for shine. All art here is ours; nothing is loaded.
import type { CupId, ItemId } from '../core/types.ts';
import type { Trophy } from '../core/save.ts';

export const INK = '#2a1f3d';
const O = `stroke="${INK}" stroke-linejoin="round" stroke-linecap="round"`;
const r1 = (v: number): string => String(Math.round(v * 10) / 10);

const svg = (vb: string, body: string, cls = ''): string => `<svg class="ico ${cls}" viewBox="${vb}" overflow="visible">${body}</svg>`;

/** Spiky outline: bursts, fur, serrated leaves. */
function burst(cx: number, cy: number, spikes: number, outer: number, inner: number, turn = 0, wobble = 0): string {
  let d = '';
  for (let i = 0; i < spikes * 2; i++) {
    const a = turn + (i / (spikes * 2)) * Math.PI * 2;
    const r = (i % 2 ? inner : outer) * (1 + wobble * Math.sin(i * 12.9898 + 4.1) * 0.5);
    d += `${i ? 'L' : 'M'}${r1(cx + Math.cos(a) * r)} ${r1(cy + Math.sin(a) * r)}`;
  }
  return d + 'Z';
}

/** A serrated catnip leaf growing from (x, y) in direction `deg` (0 = up). */
function leaf(x: number, y: number, deg: number, len: number, wid: number, fill = '#6fd84e', shade = '#36a844', w = 5): string {
  const teeth = 5, L: string[] = [], R: string[] = [];
  const half = (t: number): number => Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, t * 0.94), 0.8)), 0.8) * wid * 0.5;
  for (let i = 0; i < teeth; i++) {
    const a = half(i / teeth), b = half((i + 0.86) / teeth), ya = -(i / teeth) * len, yb = -((i + 0.86) / teeth) * len;
    const out = i === teeth - 1 ? 0.8 : 1.1;
    L.push(`${r1(-a * 0.84)} ${r1(ya)}`, `${r1(-b * out)} ${r1(yb + len * 0.05)}`);
    R.push(`${r1(a * 0.84)} ${r1(ya)}`, `${r1(b * out)} ${r1(yb + len * 0.05)}`);
  }
  const tip = `L0 ${r1(-len)}`, right = [...R].reverse().join('L');
  const d = `M0 0L${L.join('L')}${tip}L${right}Z`;
  let veins = `M0-2V${r1(-len * 0.82)}`;
  for (const t of [0.24, 0.46, 0.68]) { const h = half(t) * 0.58; veins += `M0 ${r1(-t * len)}L${r1(-h)} ${r1(-t * len - h * 0.75)}M0 ${r1(-t * len)}L${r1(h)} ${r1(-t * len - h * 0.75)}`; }
  return `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="${d}" fill="${INK}" ${O} stroke-width="${w * 2}"/><path d="${d}" fill="${fill}"/><path d="M0 0${tip}L${right}Z" fill="${shade}"/><path d="${veins}" fill="none" stroke="#d9ff9e" stroke-width="${r1(w * 0.52)}" stroke-linecap="round"/></g>`;
}

const pawBody = (fill: string, w = 0): string => {
  const s = w ? `${O} stroke-width="${w}"` : '';
  return `<g fill="${fill}" ${s}><path d="M50 46C66 46 80 62 80 76C80 88 70 91 62 88C54 85 46 85 38 88C30 91 20 88 20 76C20 62 34 46 50 46Z"/><ellipse cx="16" cy="47" rx="10" ry="13" transform="rotate(-24 16 47)"/><ellipse cx="37" cy="26" rx="10.5" ry="14.5" transform="rotate(-8 37 26)"/><ellipse cx="63" cy="26" rx="10.5" ry="14.5" transform="rotate(8 63 26)"/><ellipse cx="84" cy="47" rx="10" ry="13" transform="rotate(24 84 47)"/></g>`;
};

/** The bare print, drawn in the colour of its group, 100 units wide around the origin. */
export const pawPrint = `<g transform="translate(-50 -52)">${pawBody('inherit')}</g>`;

// ------------------------------------------------------------------------------------------------- items

const feather = (deg: number, c: string, d: string, len = 50): string =>
  `<g transform="translate(52 47) rotate(${deg})"><path d="M0 0C-13-8-15-26-10-${len - 12}C-7-${len - 3}-2-${len + 3} 2-${len + 5}C9-${len - 3} 14-${len - 18} 12-24C11-12 6-4 0 0Z" fill="${c}" ${O} stroke-width="5"/>
  <path d="M1-2C6-6 11-14 12-26C13-${len - 18} 9-${len - 4} 2-${len + 5}C4-${len - 10} 4-20 1-2Z" fill="${d}"/><path d="M0 0Q-1-24 1-${len - 6}M-12-24L-3-16M10-30L2-22" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/></g>`;

/** One piece of kibble, the way it lies on the track. */
const fishCracker = `<path d="M-36 0C-27-24 6-28 21-7L38-22C44-9 44 9 38 22L21 7C6 28-27 24-36 0Z" fill="#f0ad55" ${O} stroke-width="7"/><path d="M-33 4C-20 21 8 22 21 5L37 19C39 14 40 9 40 4C30 8 25 0 21 0C6 15-20 13-33 4Z" fill="#cf7c35"/>
  <circle cx="-19" cy="-3" r="4.200" fill="${INK}"/><path d="M-4-10Q2-2-4 7M9-8Q13-1 9 5" fill="none" stroke="#a85a26" stroke-width="4.500" stroke-linecap="round"/><path d="M-24-11Q-14-18-3-18" stroke="#ffe0a8" stroke-width="5" stroke-linecap="round" fill="none"/>`;

const ITEM_ART: Record<ItemId, string> = {
  kibble: `<g ${O} stroke-width="7">
      <g transform="translate(26 77) rotate(16) scale(.88)"><path d="M-6-17Q0-20 6-17V-6H17Q20 0 17 6H6V17Q0 20-6 17V6H-17Q-20 0-17-6H-6Z" fill="#e8a04c"/><path d="M-3-12V-3H-12" fill="none" stroke="#ffe0a8" stroke-width="4" stroke-linecap="round"/></g>
      <g transform="translate(69 78) rotate(-10)"><path d="M0-9C6-19 21-14 19-2C17 8 6 13 0 17C-6 13-17 8-19-2C-21-14-6-19 0-9Z" fill="#c97434"/><path d="M-12-3Q-13-9-8-10" fill="none" stroke="#f3a874" stroke-width="4" stroke-linecap="round"/></g></g>
    <g transform="translate(48 33) rotate(-6)">${fishCracker}</g>`,

  catnip: `<path d="M50 96Q47 82 50 70" ${O} stroke-width="13" fill="none"/>${leaf(47, 77, -58, 44, 32)}${leaf(53, 77, 58, 44, 32)}${leaf(50, 76, 0, 66, 42)}<path d="M50 95Q47 82 50 70" stroke="#36a844" stroke-width="5" stroke-linecap="round" fill="none"/>
    <g fill="#c58bff" ${O} stroke-width="4"><circle cx="83" cy="22" r="7"/><circle cx="17" cy="27" r="5.5"/></g>`,

  catnip3: `${leaf(40, 78, -42, 52, 34)}${leaf(60, 78, 42, 52, 34)}${leaf(50, 76, 0, 62, 38)}
    <path d="M38 76L62 76 66 94Q50 101 34 94Z" fill="#36a844" ${O} stroke-width="5.5"/><path d="M34 78Q50 86 66 78L67 87Q50 95 33 87Z" fill="#ff4565" ${O} stroke-width="5"/>`,

  hairball: `<path d="M12 90Q30 97 46 90M66 93Q78 95 88 88" ${O} stroke-width="5" fill="none" opacity=".55"/>
    <path d="M22 22Q10 15 7 25M80 20Q92 10 95 22M88 62Q99 64 96 74" ${O} stroke-width="4.5" fill="none"/>
    <path d="${burst(50, 50, 17, 41, 31, 0.2, 0.16)}" fill="#a5765a" ${O} stroke-width="6"/>
    <path d="M24 62C34 82 66 84 78 60C80 74 66 84 50 84C36 84 24 76 24 62Z" fill="#75493f"/>
    <g fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"><path d="M30 42Q42 28 60 32"/><path d="M27 56Q44 38 72 47"/><path d="M34 68Q50 52 74 62"/><path d="M52 74Q60 66 68 71"/></g>
    <path d="M36 33Q42 27 49 26" fill="none" stroke="#e2b593" stroke-width="5" stroke-linecap="round"/>`,

  yarn: `<path d="M40 82Q58 98 70 86T94 92" fill="none" ${O} stroke-width="14"/><path d="M40 82Q58 98 70 86T94 92" fill="none" stroke="#ff4f8b" stroke-width="5.500" stroke-linecap="round"/>
    <circle cx="47" cy="46" r="37" fill="#ff4f8b" ${O} stroke-width="6.5"/>
    <path d="M80 34A37 37 0 0 1 17 67C44 76 72 62 80 34Z" fill="#c92468"/>
    <g fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"><path d="M14 38Q36 8 66 16"/><path d="M12 50Q36 20 76 25"/><path d="M27 74Q22 46 40 25M39 80Q32 52 52 27M52 81Q46 56 65 31"/></g>
    <path d="M22 31Q27 23 35 19" stroke="#ffc2da" stroke-width="5.5" stroke-linecap="round" fill="none"/>`,

  cucumber: `<g transform="rotate(-38 50 50)"><rect x="0" y="31" width="100" height="38" rx="19" fill="#35a94a" ${O} stroke-width="6.5"/>
    <path d="M10 60Q50 72 88 60Q82 66 74 66H22Q14 66 10 60Z" fill="#1f7a3d"/><g fill="none" stroke="#8fe36b" stroke-width="4.4" stroke-linecap="round"><path d="M14 45H44M54 45H70"/><path d="M20 56H34M44 56H66"/></g>
    <ellipse cx="85" cy="50" rx="10.5" ry="16" fill="#d9f7a6" ${O} stroke-width="5"/><g fill="#6fbf4a"><ellipse cx="85" cy="43" rx="2" ry="3.4"/><ellipse cx="85" cy="57" rx="2" ry="3.4"/><ellipse cx="89" cy="50" rx="1.8" ry="3"/><ellipse cx="81" cy="50" rx="1.8" ry="3"/></g>
    <path d="M16 38Q24 35 34 36" stroke="#d3ffb0" stroke-width="4.5" stroke-linecap="round" fill="none"/></g>`,

  box: `<g ${O} stroke-width="5.5"><path d="M34 34L88 38 95 20 42 15Z" fill="#b57f45"/><path d="M10 47L34 34 88 38 68 54Z" fill="#3b2a4d"/>
      <path d="M30 46L31 21 45 33Q53 30 60 34L75 24 73 48 66 56 30 52Z" fill="#4a3a6b"/></g>
    <g fill="#ffe14d"><ellipse cx="43" cy="42" rx="5.5" ry="6"/><ellipse cx="62" cy="43" rx="5.5" ry="6"/></g><g fill="${INK}"><ellipse cx="43.5" cy="42" rx="1.8" ry="5"/><ellipse cx="61.5" cy="43" rx="1.8" ry="5"/></g>
    <g ${O} stroke-width="5.5"><path d="M10 47L68 54 67 93 13 82Z" fill="#dba764"/><path d="M68 54L88 38 86 74 67 93Z" fill="#a8703a"/><path d="M10 47L68 54 63 68 3 60Z" fill="#eec185"/><path d="M88 38L68 54 80 66 99 48Z" fill="#c48d50"/></g>
    <path d="M33 68L45 69.5 44 87 32.500 84.600Z" fill="#fff0cf" opacity=".85"/><path d="M18 57L30 58.500" stroke="#fff0cf" stroke-width="4" stroke-linecap="round"/>`,

  feather: `<path d="M8 94L52 47" ${O} stroke-width="13"/><path d="M8 94L52 47" stroke="#c98a4b" stroke-width="5" stroke-linecap="round"/>
    ${feather(-26, '#28c3c9', '#13929f', 46)}${feather(66, '#ffd23f', '#f09a1a', 42)}${feather(20, '#ff5f9e', '#d22f78', 54)}
    <circle cx="51" cy="49" r="9.5" fill="#ffc42e" ${O} stroke-width="5"/><path d="M47 51.500H55" stroke="${INK}" stroke-width="3.400" stroke-linecap="round"/><path d="M47 45Q49 43 51 43" stroke="#fff3b8" stroke-width="3" stroke-linecap="round" fill="none"/>`,

  hiss: `<path d="${burst(50, 50, 13, 50, 35, 0.12, 0.12)}" fill="#ffd23f" ${O} stroke-width="5.5"/>
    <path d="M6 34L30 30Q50 21 70 30L94 34 82 51Q84 78 66 87Q50 94 34 87Q16 78 18 51Z" fill="#5a4796" ${O} stroke-width="6"/>
    <path d="M13 37L28 35 22 46ZM87 37L72 35 78 46Z" fill="#ff8fa3"/>
    <path d="M27 42L43 48Q36 53 29 49ZM73 42L57 48Q64 53 71 49Z" fill="#dcff5a" ${O} stroke-width="4"/>
    <path d="M31 62Q50 48 69 62Q71 82 50 85Q29 82 31 62Z" fill="#c41f4a" ${O} stroke-width="5"/><path d="M40 77Q50 66 60 77Q56 83 50 83Q44 83 40 77Z" fill="#ff8fa3"/>
    <path d="M35 60L42 57 40.500 70ZM65 60L58 57 59.500 70Z" fill="#fff" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/><path d="M46 54H54L50 58Z" fill="#ff8fa3"/>`,

  tuna: `<path d="M50 2L54 11 63 13 55 18 56 28 50 21 41 25 45 16 38 9 47 10Z" fill="#fff6c8" ${O} stroke-width="4" transform="translate(-34 6) scale(.8)"/>
    <g transform="rotate(28 78 34)"><ellipse cx="74" cy="32" rx="27" ry="11" fill="#fff0a6" ${O} stroke-width="5.500"/><ellipse cx="74" cy="32" rx="17" ry="5.500" fill="#ffc42e"/></g>
    <path d="M10 48V76Q10 93 47 93T84 76V48Z" fill="#ffc42e" ${O} stroke-width="6"/><path d="M66 90Q84 86 84 76V48L66 60Z" fill="#e58a12"/>
    <path d="M10 58Q12 70 47 70T84 58V77Q80 87 47 87T10 77Z" fill="#ff4565" ${O} stroke-width="4.500"/>
    <path d="M30 78Q42 68 55 78L63 72V84L55 79Q42 89 30 78Z" fill="#fff6e4"/><circle cx="37" cy="77" r="2" fill="${INK}"/>
    <ellipse cx="47" cy="48" rx="37" ry="14" fill="#fff0a6" ${O} stroke-width="6"/><ellipse cx="47" cy="49" rx="28" ry="8.500" fill="#ff9b85" stroke="${INK}" stroke-width="3.500"/><path d="M28 49Q38 44 47 49T66 48" fill="none" stroke="#d9604e" stroke-width="3.500" stroke-linecap="round"/>`,

  cone: `<path d="M8 26L34 80Q50 90 66 80L92 26Z" fill="#a9dcf5" ${O} stroke-width="6"/><path d="M72 30L58 83Q63 82 66 80L92 26Z" fill="#6fb2df"/>
    <ellipse cx="50" cy="27" rx="42" ry="17" fill="#e9f8ff" ${O} stroke-width="6"/><ellipse cx="50" cy="29" rx="33" ry="11" fill="#5f9fd0"/>
    <path d="M27 37L25 6 40 17Q50 13 60 17L75 6 73 37Q50 47 27 37Z" fill="#ff9a2b" ${O} stroke-width="5.500"/><path d="M30 13L38 19 31 24ZM70 13L62 19 69 24Z" fill="#ff8fa3"/>
    <path d="M46 16V22M54 16V22M50 15V23" stroke="#c9500f" stroke-width="3" stroke-linecap="round"/>
    <g fill="#fff" stroke="${INK}" stroke-width="3"><ellipse cx="40" cy="29" rx="6" ry="6.500"/><ellipse cx="60" cy="29" rx="6" ry="6.500"/></g><circle cx="41" cy="31" r="3.200" fill="${INK}"/><circle cx="59" cy="31" r="3.200" fill="${INK}"/><path d="M32 22L42 20M68 22L58 20" stroke="${INK}" stroke-width="3.200" stroke-linecap="round"/>
    <path d="M42 72Q50 76 58 72L57 79Q50 83 43 79Z" fill="#ff4565" ${O} stroke-width="3.500"/><path d="M19 42L29 64" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,

  reddot: `<path d="${burst(50, 50, 12, 50, 36, 0.13)}" fill="#ffc9d0" ${O} stroke-width="5.500"/>
    <circle cx="50" cy="50" r="30" fill="#ff7a8a"/><circle cx="50" cy="50" r="22" fill="#ff1f3f" ${O} stroke-width="5.500"/><path d="M69 42A21 21 0 0 1 36 65A24 24 0 0 0 69 42Z" fill="#c4002f"/><ellipse cx="43" cy="42" rx="6" ry="4.500" fill="#fff" transform="rotate(-32 43 42)"/>`,

  roomba: `<path d="M1 52H9M-2 64H7M3 76H11" ${O} stroke-width="5"/><path d="M27 84L17 95M35 88L30 99M20 78L8 86" ${O} stroke-width="4.500"/>
    <path d="M13 44V66Q17 90 56 90T99 66V44Z" fill="#8f84b8" ${O} stroke-width="6"/><path d="M74 62Q88 58 96 47V65Q92 82 70 87Z" fill="#5a4c86"/>
    <ellipse cx="56" cy="42" rx="43" ry="22" fill="#f6f2ff" ${O} stroke-width="6"/><path d="M17 48Q30 61 56 61T95 48Q90 63 56 63T17 48Z" fill="#c3b8e6"/>
    <ellipse cx="56" cy="39" rx="21" ry="10.500" fill="#6de36b" ${O} stroke-width="4.500"/><path d="M45 38Q49 33 56 32.500" stroke="#e5ffd6" stroke-width="4" stroke-linecap="round" fill="none"/>
    <path d="M30 67L51 72Q50 81 41 80Q31 78 30 67ZM82 67L61 72Q62 81 71 80Q81 78 82 67Z" fill="#ffe14d" stroke="${INK}" stroke-width="4.500" stroke-linejoin="round"/><path d="M42 73V78M70 73V78" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
};

export const itemIcon = (id: ItemId): string => svg('0 0 100 100', ITEM_ART[id], `it-${id}`);
/** For counting: a single one stays legible at the size of a digit. */
export const oneKibble = svg('0 0 100 100', `<g transform="translate(49 51) rotate(-14) scale(1.16)">${fishCracker}</g>`);
export const ITEM_IDS = Object.keys(ITEM_ART) as ItemId[];
export const ITEM_NAMES: Record<ItemId, string> = {
  kibble: 'Kibble', catnip: 'Catnip', catnip3: 'Triple Catnip', hairball: 'Hairball', yarn: 'Yarn Ball', cucumber: 'Cucumber', box: 'Cardboard Box',
  feather: 'Feather Wand', hiss: 'Hiss', tuna: 'Golden Tuna', cone: 'Cone of Shame', reddot: 'The Red Dot', roomba: 'Roomba',
};

// ------------------------------------------------------------------------------------------------- cup emblems

type RacingCup = Exclude<CupId, 'school'>;
const EMBLEMS: Record<CupId, string> = {
  saucer: `<g fill="#fff" ${O} stroke-width="5.500"><path d="M58 4Q46 21 58 28Q70 21 58 4Z"/><path d="M84 16Q74 29 83 35Q93 31 84 16Z" transform="rotate(20 84 26)"/><path d="M32 18Q24 30 33 36Q42 32 32 18Z" transform="rotate(-22 32 28)"/></g>
    <path d="M32 92Q60 106 88 92L82 105Q60 114 38 105Z" fill="#2f7fd1" ${O} stroke-width="6"/>
    <path d="M3 66Q14 101 60 101T117 66Z" fill="#4aa8f0" ${O} stroke-width="6.500"/><path d="M74 100Q108 94 116 68L98 76Q90 92 74 100Z" fill="#2f7fd1"/>
    <ellipse cx="60" cy="65" rx="57" ry="25" fill="#e6f5ff" ${O} stroke-width="6.500"/>
    <path d="M13 58L23 59M12 73L23 70M29 83L36 76M48 88L51 81M72 88L69 81M91 83L84 76M108 73L97 70M107 58L97 59" stroke="#4aa8f0" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="60" cy="63" rx="41" ry="16" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M22 68Q36 77 60 77T98 68Q90 60 74 70T22 68Z" fill="#cfe4f7"/>
    <path d="M44 60Q46 50 52 54Q56 43 62 53Q70 47 74 60" fill="#fff" ${O} stroke-width="5"/><path d="M47 62Q60 67 71 62" fill="none" stroke="#fff" stroke-width="6"/>`,

  alley: `<g transform="translate(77 56) rotate(20)"><g ${O} fill="none"><path d="M0 10V-30M-15-3Q0-13 15-3M-13-16Q0-26 13-16" stroke-width="13"/><path d="M0-62Q17-50 15-36Q10-27 0-27T-15-36Q-17-50 0-62Z" stroke-width="13" fill="${INK}"/></g>
      <path d="M0 10V-30M-15-3Q0-13 15-3M-13-16Q0-26 13-16" fill="none" stroke="#fff6e4" stroke-width="5.500" stroke-linecap="round"/><path d="M0-62Q17-50 15-36Q10-27 0-27T-15-36Q-17-50 0-62Z" fill="#fff6e4"/><path d="M-6-46L0-40M0-46L-6-40" stroke="${INK}" stroke-width="3.500" stroke-linecap="round"/><path d="M4-31L11-34" stroke="${INK}" stroke-width="3.200" stroke-linecap="round"/></g>
    <path d="M16 52L25 108Q58 119 91 108L98 52Q58 66 16 52Z" fill="#8fa7c9" ${O} stroke-width="6.500"/><path d="M74 61L72 113Q84 112 91 108L98 52Q88 58 74 61Z" fill="#5f749f"/>
    <path d="M31 64L36 107M52 67L54 111M71 65L69 110" stroke="${INK}" stroke-width="4.500" stroke-linecap="round" fill="none"/>
    <path d="M22 74L30 80 24 88" stroke="#e6effc" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <g transform="rotate(-24 30 40)"><path d="M-4 46Q-2 24 36 22T78 46Q76 56 37 56T-4 46Z" fill="#b9cbe6" ${O} stroke-width="6.500"/><path d="M50 54Q76 54 78 46Q76 33 58 26Q70 42 50 54Z" fill="#7f95be"/><path d="M27 20Q29 8 38 8T48 20" fill="none" ${O} stroke-width="7"/><path d="M9 40Q16 32 27 30" stroke="#f2f8ff" stroke-width="5.500" stroke-linecap="round" fill="none"/></g>`,

  ninelives: `<path d="M64 5A54 54 0 1 0 115 76A44 44 0 1 1 64 5Z" fill="#ffe27a" ${O} stroke-width="7"/>
    <path d="M115 76A44 44 0 0 1 98 84Q70 108 38 100Q28 98 20 90A54 54 0 0 0 115 76Z" fill="#f5b13d"/>
    <g fill="#f5c24e"><circle cx="21" cy="58" r="6.500"/><circle cx="36" cy="86" r="5"/><circle cx="30" cy="36" r="4"/></g><path d="M14 44Q19 26 34 17" stroke="#fffbd6" stroke-width="6" stroke-linecap="round" fill="none"/>
    <g fill="none" stroke-linecap="round" transform="translate(6 -1) rotate(6 86 44)"><g stroke="${INK}" stroke-width="11.500"><path d="M66 24V45M76 24V45M86 24V45M96 24V45M59 40L103 29"/><path d="M70 57V75M80 57V75M90 57V75M100 57V75"/></g>
      <g stroke="#fff6e4" stroke-width="4.800"><path d="M66 24V45M76 24V45M86 24V45M96 24V45"/><path d="M70 57V75M80 57V75M90 57V75M100 57V75"/></g><path d="M59 40L103 29" stroke="#ff5f8f" stroke-width="5.200"/></g>`,

  catnip: `<circle cx="60" cy="58" r="54" fill="#7a3fe0" ${O} stroke-width="7"/><path d="M60 58m0 0a7 7 0 0 1 12 4a13 13 0 0 1-25 3a20 20 0 0 1 37-13a27 27 0 0 1-50 20a34 34 0 0 1 61-32a42 42 0 0 1-76 40" fill="none" stroke="#d9a3ff" stroke-width="7" stroke-linecap="round"/>
    <path d="M60 119Q57 104 60 92" ${O} stroke-width="16" fill="none"/>${leaf(55, 99, -60, 50, 38, '#8cf05c', '#3cc052', 6)}${leaf(65, 99, 60, 50, 38, '#8cf05c', '#3cc052', 6)}${leaf(60, 97, 0, 82, 54, '#8cf05c', '#3cc052', 6)}<path d="M60 118Q57 104 60 92" stroke="#3cc052" stroke-width="6" stroke-linecap="round" fill="none"/>`,

  // the warm spot on the floor, which is where everybody is
  sunbeam: `<g ${O} stroke-width="6" fill="#ffd23f">${Array.from({ length: 10 }, (_, i) => `<path d="M53 14L60 -3 67 14Z" transform="rotate(${i * 36} 60 60)"/>`).join('')}</g>
    <path d="M24 44L20 12 46 24ZM96 44L100 12 74 24Z" fill="#ff9a2b" ${O} stroke-width="6.500"/><path d="M28 32L27 21 37 26ZM92 32L93 21 83 26Z" fill="#ffd9a0"/>
    <circle cx="60" cy="62" r="42" fill="#ffb52e" ${O} stroke-width="6.500"/><path d="M96 82A42 42 0 0 1 30 92Q74 96 96 82Z" fill="#ee8a14"/><path d="M27 50Q32 32 48 27" fill="none" stroke="#fff3c0" stroke-width="6" stroke-linecap="round"/>
    <path d="M54 22V34M66 22V34M60 20V37" stroke="#d9641a" stroke-width="5" stroke-linecap="round"/><path d="M32 62Q40 71 49 62M71 62Q80 71 88 62" fill="none" ${O} stroke-width="6"/><path d="M54 72H66L60 79Z" fill="#ff5f6f" ${O} stroke-width="4"/><path d="M47 83Q54 91 60 83Q66 91 73 83" fill="none" ${O} stroke-width="5"/>`,

  reddot: `<path d="${burst(47, 45, 12, 47, 34, 0.13)}" fill="#ffd3d8" ${O} stroke-width="6"/><circle cx="47" cy="45" r="25" fill="#ff1f3f" ${O} stroke-width="6.500"/><path d="M63 32A21 21 0 0 1 32 59A24 24 0 0 0 63 32Z" fill="#b8002c"/><ellipse cx="39" cy="36" rx="6.500" ry="4.500" fill="#fff" transform="rotate(-32 39 36)"/>
    <path d="M124 124L122 94Q113 73 94 66Q82 48 68 58Q56 58 58 72Q48 78 55 88Q58 101 73 99L92 124Z" fill="#fff6e4" ${O} stroke-width="6.500"/><path d="M124 124L122 94Q114 78 102 71Q112 92 108 124Z" fill="#dccbb0"/>
    <path d="M66 74L73 81M77 65L83 74M61 87L69 89" ${O} stroke-width="5"/><path d="M57 69L50 63M67 58L63 50M55 86L46 86" ${O} stroke-width="5"/>`,

  spotlight: `<path d="M34 46L4 116Q58 126 104 112L66 34Z" fill="#fff2a8" ${O} stroke-width="6"/><ellipse cx="54" cy="107" rx="49" ry="10" fill="#fffbe0" stroke="${INK}" stroke-width="5"/>
    <path d="M54 62L60 77 76 78 64 88 68 104 54 95 40 104 44 88 32 78 48 77Z" fill="#ff5fc4" ${O} stroke-width="5.500"/><path d="M56 68L60 77 76 78 64 88 68 104 60 98Q66 82 56 68Z" fill="#c22f98"/>
    <path d="M70 2V14M84 2V12" ${O} stroke-width="7"/><g transform="rotate(26 66 30)"><path d="M46 10H88Q98 10 98 20V34Q98 44 88 44H46Z" fill="#8a5fd6" ${O} stroke-width="6.500"/><path d="M54 36H96Q96 44 88 44H54Z" fill="#5a3a9c"/><path d="M62 18H86M62 26H86" stroke="${INK}" stroke-width="4.500" stroke-linecap="round"/><path d="M48 4H34L30 27 34 50H48Z" fill="#b48cf0" ${O} stroke-width="6.500"/></g>`,

  moonbeam: `<circle cx="60" cy="56" r="53" fill="#c8f3ee" ${O} stroke-width="6.500"/><path d="M112 66A53 53 0 0 1 14 82Q80 98 112 66Z" fill="#7fc9cf"/><g fill="#93d8da"><circle cx="30" cy="42" r="9"/><circle cx="52" cy="22" r="6"/><circle cx="95" cy="40" r="7"/><circle cx="24" cy="66" r="5"/></g><path d="M15 38Q24 17 44 10" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
    <path d="M2 104Q30 90 60 96T118 100V120H2Z" fill="#1c6f86" ${O} stroke-width="6"/>
    <path d="M44 98Q38 74 50 62Q44 56 44 46L42 28 54 36Q61 34 68 36L80 28 78 46Q78 57 72 62Q82 74 78 98Z" fill="#3a2f6e" ${O} stroke-width="6.500"/><path d="M78 96Q102 98 98 78Q96 68 88 72" fill="none" ${O} stroke-width="13"/><path d="M78 96Q102 98 98 78Q96 68 88 72" fill="none" stroke="#3a2f6e" stroke-width="5" stroke-linecap="round"/>
    <path d="M50 47Q54 42 58 47Q54 51 50 47ZM64 47Q68 42 72 47Q68 51 64 47Z" fill="#ffe27a"/><path d="M52 72Q50 82 53 92" fill="none" stroke="#6a5bb0" stroke-width="5" stroke-linecap="round"/>`,

  school: `<path d="M8 44L60 20 112 44 60 68Z" fill="#4a3a86" ${O} stroke-width="6.500"/><path d="M28 56V82Q60 102 92 82V56L60 70Z" fill="#6a55f5" ${O} stroke-width="6.500"/><path d="M104 48V80" ${O} stroke-width="6"/><circle cx="104" cy="86" r="8" fill="#ffd23f" ${O} stroke-width="5"/><path d="M24 42L58 28" stroke="#8d7cc8" stroke-width="5" stroke-linecap="round"/>`,
};
export const cupEmblem = (cup: CupId): string => svg('0 0 120 120', EMBLEMS[cup], `cup-${cup}`);

export interface CupLook { name: string; main: string; deep: string; light: string; accent: string; motto: string }
export const CUP_LOOK: Record<CupId, CupLook> = {
  saucer: { name: 'Saucer Cup', main: '#ffc42e', deep: '#ee8a14', light: '#fff0b8', accent: '#3f9ef0', motto: 'Learn to be a cat.' },
  alley: { name: 'Alley Cup', main: '#ff4a7d', deep: '#b8175c', light: '#ffc9da', accent: '#28dccb', motto: 'Up is a direction.' },
  ninelives: { name: 'Nine Lives Cup', main: '#6c5cf2', deep: '#3a2ba8', light: '#d3ccff', accent: '#ffe27a', motto: 'Legends and lateness.' },
  catnip: { name: 'Catnip Cup', main: '#41cf69', deep: '#118a55', light: '#d2fbc6', accent: '#b85cff', motto: 'Do not adjust your television.' },
  sunbeam: { name: 'Sunbeam Cup', main: '#ff8f33', deep: '#d4521c', light: '#ffe2bf', accent: '#3fb6e8', motto: 'Follow the warm spot.' },
  reddot: { name: 'Red Dot Cup', main: '#ee3340', deep: '#a3102c', light: '#ffd0d2', accent: '#ffe27a', motto: 'You will not catch it.' },
  spotlight: { name: 'Spotlight Cup', main: '#c35cec', deep: '#7a22ad', light: '#f3d6ff', accent: '#ffe27a', motto: 'Everybody is looking. Good.' },
  moonbeam: { name: 'Moonbeam Cup', main: '#27b3c4', deep: '#0f6683', light: '#ccf4f3', accent: '#ff8fa3', motto: 'Not a bedtime story.' },
  school: { name: 'Kitten School', main: '#38b6ff', deep: '#1f73c9', light: '#cdeeff', accent: '#ffd23f', motto: 'Learn to run, leap and feel no remorse.' },
};
export const RACING_CUPS: readonly RacingCup[] = ['saucer', 'alley', 'ninelives', 'catnip', 'sunbeam', 'reddot', 'spotlight', 'moonbeam'];
/** Each half of the game ends with one of these, and then everybody goes home by seven (ending.ts). */
export const lastOfAll = (cup: CupId): boolean => cup === 'catnip' || cup === 'moonbeam';
/** 'Saucer Cup', or on its other side 'Saucer Backside'. */
export const cupName = (cup: CupId, back = false): string => (back ? CUP_LOOK[cup].name.replace('Cup', 'Backside') : CUP_LOOK[cup].name);

// ------------------------------------------------------------------------------------------- trophies and medals

export const METAL: Record<Trophy, { main: string; deep: string; light: string }> = {
  gold: { main: '#ffcf33', deep: '#ee9416', light: '#fff6bd' },
  silver: { main: '#dbe4f7', deep: '#98a6cf', light: '#ffffff' },
  bronze: { main: '#ec9a5c', deep: '#b55f30', light: '#ffdcb8' },
};

/** A cup with ears, and tails for handles. `null` = the empty space where one should be. */
export function trophy(kind: Trophy | null, cup?: CupId): string {
  const bowl = 'M28 26L31 2 47 16Q60 12 73 16L89 2 92 26Q92 66 68 76L68 92H52L52 76Q28 66 28 26Z';
  if (!kind) return svg('0 0 120 130', `<g fill="${INK}" opacity=".28"><path d="${bowl}"/><path d="M34 92H86L92 122H28Z"/><path d="M28 34Q8 28 8 48T32 66M92 34Q112 28 112 48T88 66" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/></g>`, 'trophy none');
  const m = METAL[kind], c = cup ? CUP_LOOK[cup] : null;
  return svg('0 0 120 130', `
    <g fill="none" stroke-linecap="round"><path d="M30 38Q6 26 8 48Q10 64 34 62M8 30Q2 18 12 12" ${O} stroke-width="17"/><path d="M90 38Q114 26 112 48Q110 64 86 62M112 30Q118 18 108 12" ${O} stroke-width="17"/>
      <path d="M30 38Q6 26 8 48Q10 64 34 62" stroke="${m.main}" stroke-width="7.500"/><path d="M90 38Q114 26 112 48Q110 64 86 62" stroke="${m.deep}" stroke-width="7.500"/><path d="M8 34Q2 20 12 12" stroke="${m.light}" stroke-width="7.500"/><path d="M112 34Q118 20 108 12" stroke="${m.main}" stroke-width="7.500"/></g>
    <path d="${bowl}" fill="${m.main}" ${O} stroke-width="7"/><path d="M73 16L89 2 92 26Q92 66 68 76L68 92H60V76Q80 58 73 16Z" fill="${m.deep}"/><path d="M34 10L42 17 35 22Z" fill="${m.deep}"/><path d="M86 10L78 17 85 22Z" fill="${m.main}"/>
    <path d="M37 30Q38 50 46 60" fill="none" stroke="${m.light}" stroke-width="6.500" stroke-linecap="round"/>
    <g fill="${INK}"><ellipse cx="51" cy="37" rx="3.600" ry="5"/><ellipse cx="69" cy="37" rx="3.600" ry="5"/><path d="M56 45H64L60 50Z"/></g><path d="M52 54Q56 58 60 53Q64 58 68 54" fill="none" stroke="${INK}" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M44 90H76L80 104H40Z" fill="${m.deep}" ${O} stroke-width="6"/><path d="M32 102H88L93 126H27Z" fill="${c ? c.main : '#4a3a86'}" ${O} stroke-width="6.500"/><path d="M70 104H86L90 124H72Z" fill="${c ? c.deep : '#33265f'}"/>
    <path d="M42 111H64" stroke="${c ? c.light : '#8d7cc8'}" stroke-width="5" stroke-linecap="round"/>`, `trophy ${kind}`);
}

export const MEDALS = ['gold', 'silver', 'bronze'] as const;
/** The race clock adds up ticks, so 1:28.50 is a hair more than 88.5. It counts all the same. */
export const ON_THE_DOT = 1e-6;
/** Which medal a time is worth, given the times for gold, silver and bronze. */
export const medalFor = (time: number | null | undefined, goal: readonly number[]): Trophy | null => MEDALS[goal.findIndex((g) => time != null && time <= g + ON_THE_DOT)] ?? null;

export function medal(kind: Trophy | null): string {
  if (!kind) return svg('0 0 100 110', `<circle cx="50" cy="66" r="34" fill="none" stroke="${INK}" stroke-width="7" stroke-dasharray="9 11" stroke-linecap="round" opacity=".4"/>`, 'medal none');
  const m = METAL[kind];
  return svg('0 0 100 110', `<path d="M26 2L44 2 60 40 42 44ZM74 2L56 2 40 40 58 44Z" fill="#ff4565" ${O} stroke-width="6"/><path d="M74 2L56 2 48 21 57 42Z" fill="#c42050"/>
    <path d="${burst(50, 68, 14, 40, 35)}" fill="${m.main}" ${O} stroke-width="6.500"/><path d="M82 56A34 34 0 0 1 28 94A40 40 0 0 0 82 56Z" fill="${m.deep}"/><circle cx="50" cy="68" r="24" fill="${m.light}" stroke="${m.deep}" stroke-width="4"/>
    <g transform="translate(33 50) scale(.34)">${pawBody(m.deep)}</g>`, `medal ${kind}`);
}

// ------------------------------------------------------------------------------------------- small signs and symbols

const star = 'M50 6L62 36 95 38 70 59 79 92 50 73 21 92 30 59 5 38 38 36Z';
/** A cat's head where other people draw a dot. */
const knot = (x: number, y: number): string => `<path transform="translate(${x} ${y})" d="M-15 -19L-5 -12H5L15 -19L16 1A16 15 0 0 1 -16 1Z" fill="currentColor" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>`;
const SIGNS = {
  paw: pawBody('currentColor'),
  pawInk: `<g stroke="${INK}" stroke-width="22" stroke-linejoin="round">${pawBody(INK)}</g>${pawBody('#ffd23f')}`,
  star: `<path d="${star}" fill="currentColor"/>`,
  starInk: `<path d="${star}" fill="#ffd23f" ${O} stroke-width="9"/><path d="M50 73L79 92 70 59 95 38 78 37Q76 62 50 73Z" fill="#ee9416"/><path d="${star}" fill="none" ${O} stroke-width="9"/>`,
  starEmpty: `<path d="${star}" fill="#2a1f3d" fill-opacity=".22" stroke="${INK}" stroke-opacity=".45" stroke-width="7" stroke-linejoin="round"/>`,
  lock: `<path d="M30 48V32Q30 10 50 10T70 32V48" fill="none" ${O} stroke-width="22"/><path d="M30 48V32Q30 10 50 10T70 32V48" fill="none" stroke="#dbe4f7" stroke-width="9"/><path d="M16 44H84L80 92H20Z" fill="#ffc42e" ${O} stroke-width="8"/><path d="M64 46H82L78 90H62Z" fill="#ee9416"/><path d="M50 56a8 8 0 0 1 4 15l3 12H43l3-12a8 8 0 0 1 4-15Z" fill="${INK}"/>`,
  mug: `<path d="M66 34Q92 28 90 50T64 70" fill="none" ${O} stroke-width="20"/><path d="M66 34Q92 28 90 50T64 70" fill="none" stroke="#e6f5ff" stroke-width="8"/><path d="M12 22H70L66 80Q64 90 54 90H28Q18 90 16 80Z" fill="#e6f5ff" ${O} stroke-width="8"/><path d="M54 24H68L64 80Q62 88 54 88H46Q56 60 54 24Z" fill="#a9c9ea"/><path d="M22 40L62 40" stroke="#ff4565" stroke-width="9"/><path d="M12 22H70" ${O} stroke-width="8"/>`,
  clock: `<path d="M18 22L6 34M82 22L94 34" ${O} stroke-width="13"/><circle cx="50" cy="54" r="38" fill="#fff6e4" ${O} stroke-width="9"/><path d="M50 92A38 38 0 0 0 86 44A40 40 0 0 1 22 78A38 38 0 0 0 50 92Z" fill="#e8d5b8"/><path d="M50 32V56L65 64" fill="none" ${O} stroke-width="9"/>`,
  flag: `<path d="M20 96V8" ${O} stroke-width="11"/><path d="M22 10Q42 0 58 10T92 10V56Q74 66 58 56T22 56Z" fill="#fff6e4" ${O} stroke-width="7"/><path d="M22 10Q30 6 38 5V28H22ZM56 9Q66 14 76 15V38Q66 38 56 32ZM38 28Q48 28 56 32V56Q46 50 38 50ZM76 38Q84 37 92 33V56Q84 60 76 61Z" fill="${INK}"/>`,
  heart: `<path d="M50 90C16 66 4 46 10 28C17 8 42 8 50 28C58 8 83 8 90 28C96 46 84 66 50 90Z" fill="#ff4565" ${O} stroke-width="8"/><path d="M22 32Q25 22 35 21" stroke="#ffc2cb" stroke-width="7" stroke-linecap="round" fill="none"/>`,
  crown: `<path d="M8 78L4 26 30 48 50 12 70 48 96 26 92 78Q50 92 8 78Z" fill="#ffcf33" ${O} stroke-width="8"/><path d="M70 48L96 26 92 78Q78 84 62 85Q74 68 70 48Z" fill="#ee9416"/><circle cx="50" cy="66" r="7" fill="#ff4565" stroke="${INK}" stroke-width="4"/>`,
  tick: `<path d="M12 54L38 80 88 22" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>`,
  cross: `<path d="M20 20L80 80M80 20L20 80" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round"/>`,
  right: `<path d="M30 14L74 50 30 86Z" fill="currentColor" stroke="currentColor" stroke-width="12" stroke-linejoin="round"/>`,
  left: `<path d="M70 14L26 50 70 86Z" fill="currentColor" stroke="currentColor" stroke-width="12" stroke-linejoin="round"/>`,
  up: `<path d="M14 70L50 26 86 70Z" fill="currentColor" stroke="currentColor" stroke-width="12" stroke-linejoin="round"/>`,
  down: `<path d="M14 30L50 74 86 30Z" fill="currentColor" stroke="currentColor" stroke-width="12" stroke-linejoin="round"/>`,
  mirror: `<path d="M50 6V94" stroke="currentColor" stroke-width="9" stroke-dasharray="13 14" stroke-linecap="round"/><path d="M36 24V78L6 78Z" fill="currentColor" stroke="currentColor" stroke-width="8" stroke-linejoin="round"/><path d="M64 24V78L94 78Z" fill="none" stroke="currentColor" stroke-width="8" stroke-linejoin="round"/>`,
  fish: `<path d="M8 50C24 22 54 22 70 46L92 28Q88 50 92 72L70 54C54 78 24 78 8 50Z" fill="currentColor"/><circle cx="27" cy="46" r="5" fill="${INK}"/>`,
  bone: `<path d="M22 50H78M34 32L42 68M50 30L56 70M66 34L70 66" stroke="currentColor" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M4 50Q10 30 24 34V66Q10 70 4 50ZM78 50L96 34V66Z" fill="currentColor"/>`,
  camera: `<path d="M8 30H28L36 16H64L72 30H92V84H8ZM50 35A21 21 0 1 0 50 77A21 21 0 1 0 50 35Z" fill="currentColor" fill-rule="evenodd" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/><circle cx="50" cy="56" r="8" fill="currentColor"/>`,
  whole: `<path d="M12 36V12H36M64 12H88V36M88 64V88H64M36 88H12V64" fill="none" stroke="currentColor" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>`,
  // A door with a cat flap: the only exit that matters.
  door: `<path d="M20 92V10H80V92ZM36 86V64Q36 50 50 50T64 64V86Z" fill="currentColor" fill-rule="evenodd" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/><path d="M43 86V68M57 86V68" stroke="currentColor" stroke-width="5"/>`,
  cycle: `<path d="M77 31A35 35 0 1 0 85 56" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round"/><path d="M90 8V44H54Z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>`,
  eye: `<path d="M4 50Q50 0 96 50Q50 100 4 50Z" fill="#dff36a" ${O} stroke-width="8"/><path d="M50 26Q60 50 50 74Q40 50 50 26Z" fill="${INK}"/>`,
  alert: `<path d="M50 6Q58 6 97 82Q98 92 88 92H12Q2 92 3 82Q42 6 50 6Z" fill="#ffd23f" ${O} stroke-width="9"/><path d="M50 34V60" ${O} stroke-width="12"/><circle cx="50" cy="77" r="6.500" fill="${INK}"/>`,
  turn: `<path d="M22 86V48Q22 22 48 22T74 48V62" fill="none" stroke="currentColor" stroke-width="17" stroke-linecap="round"/><path d="M50 58L74 90 98 58Z" fill="currentColor" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/>`,
  note: `<path d="M34 78V18L82 8V66" fill="none" stroke="currentColor" stroke-width="12" stroke-linejoin="round"/><ellipse cx="24" cy="80" rx="16" ry="12" fill="currentColor"/><ellipse cx="72" cy="68" rx="16" ry="12" fill="currentColor"/>`,
  // The pages under the logo: where the yarn divides, and where it itches.
  github: `<path d="M27 34V72M27 64C27 46 74 60 74 36" fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round"/>${knot(27, 23)}${knot(27, 80)}${knot(74, 26)}`,
  itch: `<path d="M18 10Q10 50 28 92Q42 48 18 10ZM47 4Q38 50 57 98Q73 48 47 4ZM76 8Q68 46 84 90Q99 46 76 8Z" fill="currentColor"/>`,
  speaker: `<path d="M8 36H28L54 12V88L28 64H8Z" fill="currentColor" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/><path d="M68 34Q80 50 68 66M80 20Q102 50 80 80" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/>`,
  tape: `<path d="M4 34L10 40 4 46 10 52 4 58 10 64 4 70H96L90 64 96 58 90 52 96 46 90 40 96 34Z" fill="#fff1b0" opacity=".85"/>`,
} as const;
export type SignName = keyof typeof SIGNS;
/** A golden sardine tin, or the ring one has left on the shelf. */
export const sardineTin = (found: boolean): string => svg('0 0 100 100', found ? `
  <path d="M6 50V68Q6 88 28 88H72Q94 88 94 68V50Z" fill="#e8941a" ${O} stroke-width="7"/><path d="M7 60Q8 74 28 74H72Q92 74 93 60V70Q92 84 72 84H28Q8 84 7 70Z" fill="#f0384f"/>
  <rect x="6" y="32" width="88" height="38" rx="19" fill="#ffd34d" ${O} stroke-width="7"/><rect x="16" y="40" width="68" height="22" rx="11" fill="#7a4414"/>
  <g fill="#fff0b0" ${O} stroke-width="4"><path d="M22 51Q34 42 54 48L68 40V60L54 54Q34 60 22 51Z"/></g><circle cx="32" cy="50" r="2.600" fill="${INK}"/>
  <path d="M12 38Q2 14 24 12T38 26" fill="none" ${O} stroke-width="16"/><path d="M12 38Q2 14 24 12T38 26" fill="none" stroke="#ffe79a" stroke-width="7" stroke-linecap="round"/>` : `
  <rect x="9" y="36" width="82" height="46" rx="21" fill="${INK}" fill-opacity=".1" stroke="${INK}" stroke-opacity=".34" stroke-width="6" stroke-dasharray="13 10"/>`, 'tin');

export const sign = (name: SignName, cls = ''): string => svg('0 0 100 100', SIGNS[name], `sg-${name} ${cls}`);

/** What 200cc does to the furniture. */
export const armchair = svg('0 0 100 100', `<g ${O} stroke-width="4.500"><path d="M22 88V96M78 88V96" stroke-width="9"/><path d="M20 62V24Q20 8 36 8H64Q80 8 80 24V62Z" fill="#ff6f91"/><path d="M66 10H64Q80 8 80 24V62H70V22Q70 13 62 10Z" fill="#d92350" stroke="none"/>
  <path d="M41 14Q30 30 34 53Q45 36 41 14ZM54 13Q44 32 47 56Q58 37 54 13ZM67 16Q58 33 61 54Q71 37 67 16Z" fill="#fff6e4" stroke-width="3.500"/>
  <path d="M18 90V66H82V90Z" fill="#d92350"/><path d="M24 58Q24 52 30 52H70Q76 52 76 58V70H24Z" fill="#ff8fa9"/><path d="M4 50Q4 40 14 40T25 50V90H8Q4 90 4 86ZM96 50Q96 40 86 40T75 50V90H92Q96 90 96 86Z" fill="#ff6f91"/>
  <path d="M8 62Q14 68 9 80Q4 72 8 62ZM17 60Q22 68 17 81Q12 72 17 60Z" fill="#fff6e4" stroke-width="3"/><path d="M58 70Q55 63 62 63Q65 57 70 62Q77 61 75 68Q79 74 71 74Q67 79 63 74Q57 76 58 70Z" fill="#fff6e4" stroke-width="3.500"/><path d="M28 24V20Q28 15 34 14" fill="none" stroke="#ffc2d0" stroke-width="3"/></g>`);

/** Five paws, `value` of them filled (halves allowed): the stat bars. */
export function pawMeter(value: number, color: string): string {
  let s = '';
  for (let i = 0; i < 5; i++) {
    const f = Math.max(0, Math.min(1, value - i)), x = i * 104;
    s += `<g transform="translate(${x} 0)">${pawBody(INK, 20)}${pawBody(f > 0.99 ? color : '#6b5b86')}${f > 0 && f < 1 ? `<clipPath id="hp"><rect x="-10" y="0" width="60" height="110"/></clipPath><g clip-path="url(#hp)">${pawBody(color)}</g>` : ''}</g>`;
  }
  return svg('-8 0 532 100', s, 'pawmeter');
}

/** 0-3 stars in a row. */
export const stars = (count: number, earnedOnly = false): string => `<span class="stars">${[0, 1, 2].filter((i) => !earnedOnly || i < count).map((i) => sign(i < count ? 'starInk' : 'starEmpty')).join('')}</span>`;
