// The name of the track, over the opening shots: cup badge, big letters, a strip of paper with the tagline, and who may skip.
import type { TrackInfo } from '../core/types.ts';
import { el, pic } from '../ui/dom.ts';
import { cupEmblem } from '../ui/icons.ts';
import { big, glyph, tape } from '../ui/kit.ts';
import type { UI } from '../ui/ui.ts';

const CSS = `
.titlecard{position:absolute;left:3.4rem;bottom:calc(5.2vh + 1.6rem);display:flex;align-items:center;gap:1.4rem;rotate:-2.5deg;transform-origin:0 100%;pointer-events:none;animation:card-in .5s .25s cubic-bezier(.2,1.35,.4,1) both}
.titlecard .pic{width:11rem;height:11rem;margin:-2rem 0;filter:drop-shadow(.2rem .4rem 0 rgba(30,18,46,.35))}
.titlecard .d{font-size:7rem;color:#fff}
.titlecard .event{margin:0 0 .3rem 1rem;font-weight:900;font-size:2rem;color:#fff6e4;paint-order:stroke fill;-webkit-text-stroke:.5rem #2a1f3d;stroke-linejoin:round}
.titlecard .d.long{font-size:5.3rem}
.titlecard .tape{font-size:1.8rem;margin:1.1rem 0 0 1rem}
.titlecard.gone{animation:card-out .28s ease-in both}
.titleskip{position:absolute;right:2.6rem;bottom:calc(5.2vh + 1rem);display:flex;align-items:center;gap:.8rem;font-weight:800;font-size:1.6rem;color:#fff;text-shadow:0 .15rem .5rem rgba(30,18,46,.75);opacity:.92;animation:card-dim .4s 1s both}
.titleskip .gl{display:inline-flex;height:2.6rem}.titleskip .gl svg{height:2.6rem;width:auto}
.titleskip.gone{opacity:0;transition:opacity .15s;animation:none}
.bars{position:absolute;left:0;right:0;height:5.2vh;background:#1d1430;transition:transform .35s ease-in}
.bars.t{top:0}.bars.b{bottom:0}.bars.t.gone{transform:translateY(-101%)}.bars.b.gone{transform:translateY(101%)}
@keyframes card-in{from{transform:translate(-60%,2rem) rotate(-7deg);opacity:0}to{transform:none;opacity:1}}
@keyframes card-out{to{transform:translate(-70%,1rem);opacity:0}}
@keyframes card-dim{from{opacity:0}}`;

export class TitleCard {
  private parts: HTMLElement[]; private style = el('style', null, CSS); private left = false;
  constructor(ui: UI, info: TrackInfo, event?: string) {
    this.parts = [
      el('div.bars.t'), el('div.bars.b'),
      el('div.titlecard', null, pic(cupEmblem(info.cup)), el('div', null, event ? el('div.event', null, event) : null, big(info.name, info.name.length > 17 ? '.long' : ''), el('div', null, tape(info.tagline, 14)))),
      el('div.titleskip', null, glyph(ui, 'ok'), 'Skip'),
    ];
    document.head.appendChild(this.style); for (const p of this.parts) ui.root.insertBefore(p, ui.root.children[0] ?? null);
  }
  leave(): void { if (this.left) return; this.left = true; for (const p of this.parts) p.classList.add('gone'); setTimeout(() => this.dispose(), 420); }
  dispose(): void { this.left = true; for (const p of this.parts) p.remove(); this.style.remove(); }
}
