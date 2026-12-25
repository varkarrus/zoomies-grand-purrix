// The smallest possible toolbox for building DOM by hand.

export type Child = Node | string | number | null | undefined | false | Child[];
type Props = Record<string, unknown> | null;

/**
 * el('div.row.big', { style: '--x: 1', onclick: fn }, 'text', otherNode). `html` sets trusted markup (our own SVG strings),
 * functions become listeners, `data-*`/`aria-*`/`style` become attributes, everything else a property.
 */
export function el<T extends HTMLElement = HTMLElement>(spec: string, props?: Props, ...kids: Child[]): T {
  const [tag, ...cls] = spec.split('.');
  const e = document.createElement(tag || 'div') as T;
  if (cls.length) e.className = cls.join(' ');
  if (props) for (const k in props) {
    const v = props[k];
    if (v === undefined || v === null || v === false) continue;
    if (k === 'html') e.innerHTML = String(v);
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v as EventListener);
    else if (k === 'style' || k.includes('-') || k === 'role') e.setAttribute(k, String(v));
    else (e as unknown as Record<string, unknown>)[k] = v;
  }
  add(e, kids);
  return e;
}

export function add(parent: Node, kids: Child): void {
  if (Array.isArray(kids)) for (const k of kids) add(parent, k);
  else if (kids instanceof Node) parent.appendChild(kids);
  else if (kids !== null && kids !== undefined && kids !== false) parent.appendChild(document.createTextNode(String(kids)));
}

/** Our own SVG markup as an element, wrapped in a span so it can be sized and moved like any other box. */
export const pic = (markup: string, cls = 'pic'): HTMLElement => el(`span.${cls.replace(/ /g, '.')}`, { html: markup, 'aria-hidden': 'true' });

const SPRING = 'cubic-bezier(.2, 1.7, .4, 1)', SNAP = 'cubic-bezier(.15, .9, .3, 1)';
const start = (transform: string, easing: string): Keyframe => ({ offset: 0, transform, easing });
const MOVES = {
  shake: [300, { offset: 0.15, translate: '-.7rem 0' }, { offset: 0.35, translate: '.6rem 0' }, { offset: 0.55, translate: '-.4rem 0' }, { offset: 0.75, translate: '.25rem 0' }],
  bat: [180, { offset: 0.35, transform: 'translateX(5.5rem) scale(1.04) rotate(3deg)', easing: SNAP }],
  swat: [200, start('translateX(-3rem) rotate(-7deg)', SNAP), { offset: 0.45, transform: 'translateX(6rem) rotate(5deg)', easing: SNAP }],
  say: [160, { offset: 0, opacity: 0, transform: 'translateX(-1.4rem)', easing: SNAP }],
  up: [340, start('scale(1.5) rotate(-7deg)', SPRING), { offset: 0.6, transform: 'scale(.95)', easing: SPRING }],
  down: [280, start('scale(.72) rotate(6deg)', SNAP)],
  land: [300, start('scale(1.3) rotate(-7deg)', SPRING)],
  bump: [220, start('scale(1.32) rotate(-5deg)', SPRING)],
  bristle: [300, start('scale(1.35) rotate(-4deg)', SPRING)],
} satisfies Record<string, [number, ...Keyframe[]]>;

/** Little movements that can start over at any moment. (Restarting a CSS animation would make the browser lay out the page first.) */
export function replay(e: Element, move: keyof typeof MOVES): void {
  const [ms, ...frames] = MOVES[move];
  e.animate(frames as Keyframe[], ms as number);
}

/** Text that is only written when it changed. */
export class TextSlot {
  readonly host: Element;
  private node: Text;
  private last = '';
  constructor(host: Element) { this.host = host; this.node = document.createTextNode(''); host.appendChild(this.node); }
  set(s: string): boolean {
    if (s === this.last) return false;
    this.last = s;
    this.node.nodeValue = s;
    return true;
  }
}

/** 83.456 -> "1:23.456" (or fewer decimals). */
export function clock(t: number | null | undefined, decimals = 3): string {
  if (t === null || t === undefined || !Number.isFinite(t)) return decimals ? '-:--.' + '-'.repeat(decimals) : '-:--';
  const unit = 10 ** decimals;
  const total = Math.max(0, Math.floor(t * unit + 1e-6));
  const m = Math.floor(total / (60 * unit)), s = Math.floor(total / unit) % 60;
  return `${m}:${String(s).padStart(2, '0')}${decimals ? '.' + String(total % unit).padStart(decimals, '0') : ''}`;
}

const SUFFIX = ['th', 'st', 'nd', 'rd'];
export const suffix = (n: number): string => (n % 100 > 10 && n % 100 < 14 ? 'th' : SUFFIX[n % 10] ?? 'th');
export const ordinal = (n: number): string => n + suffix(n);

/** 12345 -> "12,345" */
export const thousands = (n: number): string => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
