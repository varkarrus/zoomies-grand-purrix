// The portrait of Meowna. Every other head comes out of the cat generator in portrait.ts. Hers cannot, and everybody is too polite to say why.
import type { CatDef } from '../core/types.ts';
import { mix, type HeadOptions } from './portrait.ts';

const INK = '#2a1f3d';
const HAIR = 'M100 40C66 38 44 60 41 94C39 122 34 146 29 172Q36 178 42 172L45 180Q54 184 58 175L64 178Q71 168 70 150H130Q129 168 136 178L142 175Q146 184 155 180L158 172Q164 178 171 172C166 146 161 122 159 94C156 60 134 38 100 40Z';
const FACE = 'M100 54C128 54 145 74 146 102C147 128 128 154 100 154C72 154 53 128 54 102C55 74 72 54 100 54Z';
const EARS = ['M52 74Q38 44 34 14Q36 8 42 11Q66 28 78 50Z', 'M148 74Q162 44 166 14Q164 8 158 11Q134 28 122 50Z'], INNER = ['M55 62Q46 42 42 24Q58 36 69 50Z', 'M145 62Q154 42 158 24Q142 36 131 50Z'];
const FRINGE = 'M100 44C68 42 47 64 47 104C47 124 44 134 40 146C62 134 64 104 72 86C80 72 92 62 101 52C109 62 121 72 129 86C137 104 138 134 160 146C156 134 153 124 153 104C153 64 132 42 100 44Z';

/** Locks of wool in rows. */
function wool(): string {
  let d = '';
  for (let row = 0; row < 3; row++) for (let i = -4; i <= 4; i++) { const x = 100 + (i + (row & 1) / 2) * 21, y = 160 + row * 17 + Math.abs(i) * 3; d += `M${x - 11} ${y}Q${x - 9} ${y + 13} ${x + (i < 0 ? -3 : 3)} ${y + 23}Q${x + 10} ${y + 12} ${x + 11} ${y}`; }
  return d;
}

export function meowna(def: CatDef, o: HeadOptions): string {
  const { coat: C, eyes: E, nose } = def.look, mood = o.mood ?? 'neutral', line = o.small ? 1.35 : 1, w = 7 * line, hair = C.second, skin = C.third!, id = `mw${Math.round(Math.random() * 1e9)}`;
  const body = 'M66 150C40 156 26 176 22 214H178C174 176 160 156 134 150Z', all = `${EARS.join('')}${HAIR}${o.bust ? body : ''}`;
  const foot = 184, side = 156, box = o.close ? `${100 - side / 2} ${foot - side} ${side} ${side}` : '0 0 200 200', edge = o.cut === true ? '#fff6e4' : o.cut;
  const wrap = (s: string): string => `<svg class="cat-head" viewBox="${box}" overflow="visible"><g transform="translate(100 118) rotate(${o.small ? 1 : 3}) translate(-100 -118)">${edge ? `<path d="${all}" fill="${edge}" stroke="${edge}" stroke-width="${w * 2 + 12}" stroke-linejoin="round"/>` : ''}<path d="${all}" fill="${INK}" stroke="${INK}" stroke-width="${w * 2}" stroke-linejoin="round"/>${s}</g></svg>`;
  if (o.dark) return wrap(`<path d="${body}" fill="${o.bust ? '#46386b' : 'none'}"/>${[...EARS, HAIR].map((d) => `<path d="${d}" fill="#54457d"/>`).join('')}`);
  const thick = (n: number): string => `stroke="${INK}" stroke-width="${n * line}" stroke-linecap="round" stroke-linejoin="round"`, shine = mix(hair, C.belly ?? '#ffffff', 0.42), dim = mix(hair, '#2a1a6a', 0.3);
  // Heavy lids and a look out of the corner of the eye: she has a secret, and she thinks it is one.
  const eye = (s: 1 | -1): string => {
    const x = 100 + s * 21, y = 104;
    if (mood === 'dizzy') return `<path d="M${x - 8} ${y - 8}L${x + 8} ${y + 8}M${x + 8} ${y - 8}L${x - 8} ${y + 8}" ${thick(6)}/>`;
    if (mood === 'happy') return `<path d="M${x - 13} ${y + 4}Q${x} ${y - 15} ${x + 13} ${y + 4}" fill="none" ${thick(6)}/>`;
    const lid = mood === 'sad' ? 2 : mood === 'angry' ? 5 : 8, almond = `M-14 3Q-6-13 4-12Q13-11 15-1Q8 12-2 12Q-10 11-14 3Z`;
    return `<g transform="translate(${x} ${y}) scale(${s} 1)"><path d="${almond}" fill="#fff" ${thick(6)}/><clipPath id="${id}${s}"><path d="${almond}"/></clipPath><g clip-path="url(#${id}${s})"><circle cx="${s * 4}" cy="${mood === 'sad' ? 3 : 1}" r="9" fill="${E.left}"/><circle cx="${s * 4}" cy="${mood === 'sad' ? 3 : 1}" r="4.600" fill="#1c1230"/><circle cx="${s * 4 - 3.5 * s}" cy="-1" r="2.600" fill="#fff"/><path d="M-18-18H20V${lid - 11}Q2 ${lid - 14}-18 ${lid - 6}Z" fill="${mix(skin, hair, 0.35)}"/><path d="M-18 ${lid - 6}Q2 ${lid - 14} 20 ${lid - 11}" fill="none" ${thick(4)}/></g></g>`;
  };
  const brow = mood === 'dizzy' ? '' : mood === 'sad' ? 'M69 87Q78 78 90 80M131 87Q122 78 110 80' : mood === 'angry' ? 'M66 80L90 89M134 80L110 89' : 'M66 88Q76 79 90 84M134 80Q124 70 110 80';
  const mouth = mood === 'happy' ? `<path d="M84 131Q100 137 116 131Q115 148 100 149Q85 148 84 131Z" fill="#a8193f" ${thick(4.4)}/><path d="M91 143Q100 137 109 143Q100 149 91 143Z" fill="#ff7f9c"/>`
    : `<path d="${mood === 'sad' ? 'M88 141Q100 131 112 141' : mood === 'dizzy' ? 'M84 137L90 132L96 139L103 132L110 139L116 133' : 'M100 127V132Q92 139 85 132M100 132Q112 142 124 127M121 124L127 129'}" fill="none" ${thick(4.4)}/>`;
  return wrap(`<path d="${EARS.join('')}" fill="${C.belly}"/><path d="${INNER.join('')}" fill="#d9703c"/><path d="${HAIR}" fill="${dim}"/>
    ${o.bust ? `<path d="${body}" fill="${C.base}"/><clipPath id="${id}b"><path d="${body}"/></clipPath><g clip-path="url(#${id}b)"><path d="${wool()}" fill="${C.belly}" stroke="${mix(C.base, '#8a78b0', 0.5)}" stroke-width="3" stroke-linejoin="round"/></g><path d="M29 172C34 146 39 122 41 94L60 110Q66 140 64 178L58 175Q54 184 45 180L42 172Q36 178 29 172ZM171 172C166 146 161 122 159 94L140 110Q134 140 136 178L142 175Q146 184 155 180L158 172Q164 178 171 172Z" fill="${hair}" ${thick(5)}/>` : ''}
    <path d="${FACE}" fill="${mix(skin, '#7a4fc0', 0.22)}" ${thick(5)}/><clipPath id="${id}f"><path d="${FACE}"/></clipPath><g clip-path="url(#${id}f)"><ellipse cx="95" cy="94" rx="47" ry="54" fill="${skin}"/><ellipse cx="98" cy="76" rx="20" ry="24" fill="${mix(skin, '#ffffff', 0.6)}"/><g fill="#ff8f9d" opacity=".5"><ellipse cx="68" cy="126" rx="11" ry="7"/><ellipse cx="132" cy="126" rx="11" ry="7"/></g></g>
    ${eye(-1)}${eye(1)}<path d="${brow}" fill="none" stroke="${mix(hair, INK, 0.7)}" stroke-width="${5.5 * line}" stroke-linecap="round"/>${mouth}<path d="M94 121Q100 117 106 121Q105 127 100 128Q95 127 94 121Z" fill="${nose}" ${thick(3.4)}/>
    <path d="${FRINGE}" fill="${hair}" ${thick(5)}/>${o.small ? '' : `<path d="M60 84Q68 64 86 54M55 104Q56 88 62 76M140 84Q132 64 114 54M145 104Q144 88 138 76M37 160Q42 142 45 122M163 160Q158 142 155 122" fill="none" stroke="${shine}" stroke-width="4.500" stroke-linecap="round"/>`}`);
}
