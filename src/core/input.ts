// Keyboards and gamepads, turned into CatInput. The menus have their own reader (ui/nav.ts); this one only matters while cats are running.
import type { InputDevice } from '../ui/ui.ts';
import { activeKeys, PAD_BUTTONS, type KeyMap, type Settings } from './save.ts';
import { clamp, clamp01 } from './math.ts';
import type { CatInput } from './types.ts';

const DEAD = 0.17, FULL = 0.94;
/** Little stick movements steer a little less than proportionally: a cat on a fence wants precision. */
const curve = (x: number): number => { const a = Math.abs(x); if (a < DEAD) return 0; const k = clamp01((a - DEAD) / (FULL - DEAD)); return Math.sign(x) * k ** 1.35; };

export class InputHub {
  private down = new Set<string>();
  /** Keys that went down since the last frame: a quick tap between two frames still counts for one. */
  private tapped = new Set<string>();
  private pads: (Gamepad | null)[] = [];
  private wasDown = new Map<number, boolean>();
  /** Gamepads whose stick has been seen at rest. Pedals and other odd devices report -1 while they lie there, and would steer for ever. */
  private calm = new Set<number>();
  private any = false;
  /** True while a race is on: game keys must not scroll the page or open the browser's search bar. */
  racing = false;

  constructor() {
    addEventListener('keydown', (e) => {
      if (this.racing && !e.metaKey && !/^F\d+$/.test(e.code) && e.code !== 'Escape') e.preventDefault(); // Ctrl and Alt as well: they lie right below the drift key
      if (e.repeat) return;
      this.down.add(e.code); this.tapped.add(e.code);
      if (e.code !== 'Escape') this.any = true;
    });
    addEventListener('keyup', (e) => { this.down.delete(e.code); if (!e.shiftKey) { this.down.delete('ShiftLeft'); this.down.delete('ShiftRight'); } });
    // Ctrl+W cannot be stopped, but the browser can ask first. (Not in the desktop app, whose window could not be closed then.)
    addEventListener('beforeunload', (e) => { if (this.racing && !('zoomies' in window)) e.preventDefault(); });
    // Keys released while the window is elsewhere never send their keyup.
    addEventListener('blur', () => { this.down.clear(); this.tapped.clear(); });
    addEventListener('pointerdown', () => { this.any = true; });
  }

  /** Once per frame, before any `read`. */
  poll(): void {
    try { this.pads = navigator.getGamepads?.() ?? []; } catch { this.pads = []; } // some frames forbid even asking
    for (const p of this.pads) {
      if (!p) continue;
      if (Math.abs(p.axes[0] ?? 0) < 0.42) this.calm.add(p.index);
      const on = p.buttons.some((b, i) => i !== 9 && b.value > 0.5);
      if (on && !this.wasDown.get(p.index)) this.any = true;
      this.wasDown.set(p.index, on);
    }
  }
  /** Once per frame, after the last `read`. */
  endFrame(): void { this.tapped.clear(); this.any = false; }

  /** Somebody pressed something this frame (skips flyovers). */
  get anyPress(): boolean { return this.any; }

  private key(codes: readonly string[]): boolean { for (const c of codes) if (this.down.has(c) || this.tapped.has(c)) return true; return false; }

  /** Writes what a player wants into `out`. `both` = two people share the keyboard. */
  read(d: InputDevice, s: Settings, both: boolean, out: CatInput): CatInput {
    out.throttle = out.brake = out.steer = 0; out.jump = out.drift = out.item = out.zoomies = out.lookBack = false;
    if (d.kind === 'keyboard') this.readKeys(activeKeys(s.keys, d.layout, both), out);
    else if (d.kind === 'gamepad') this.readPad(this.pads[d.index] ?? null, out);
    if (s.autoAccelerate && out.brake < 0.1) out.throttle = 1;
    return out;
  }

  /** A lone player may use whatever is at hand: both devices are read, the livelier one wins. */
  readSolo(d: InputDevice, s: Settings, out: CatInput): CatInput {
    this.read({ kind: 'keyboard', layout: 0 }, s, false, out);
    const pads = d.kind === 'gamepad' ? [d.index] : this.pads.flatMap((p) => (p ? [p.index] : []));
    for (const i of pads) {
      const p = this.pads[i]; if (!p) continue;
      this.readPad(p, scratch);
      out.throttle = Math.max(out.throttle, scratch.throttle); out.brake = Math.max(out.brake, scratch.brake);
      if (Math.abs(scratch.steer) > Math.abs(out.steer)) out.steer = scratch.steer;
      out.jump ||= scratch.jump; out.drift ||= scratch.drift; out.item ||= scratch.item; out.zoomies ||= scratch.zoomies; out.lookBack ||= scratch.lookBack;
    }
    if (s.autoAccelerate) out.throttle = out.brake < 0.1 ? 1 : 0;
    return out;
  }

  private readKeys(k: KeyMap, out: CatInput): void {
    out.throttle = this.key(k.go) ? 1 : 0; out.brake = this.key(k.brake) ? 1 : 0;
    out.steer = (this.key(k.right) ? 1 : 0) - (this.key(k.left) ? 1 : 0);
    out.jump = this.key(k.jump); out.drift = this.key(k.drift); out.item = this.key(k.item); out.zoomies = this.key(k.zoomies); out.lookBack = this.key(k.look);
  }

  private readPad(p: Gamepad | null, out: CatInput): void {
    out.throttle = out.brake = out.steer = 0; out.jump = out.drift = out.item = out.zoomies = out.lookBack = false;
    if (!p) return;
    const v = (list: readonly number[]): number => { let m = 0; for (const i of list) m = Math.max(m, p.buttons[i]?.value ?? 0); return m; }, on = (list: readonly number[]): boolean => v(list) > 0.4;
    out.throttle = clamp01(v(PAD_BUTTONS.go) * 1.15); out.brake = clamp01(v(PAD_BUTTONS.brake) * 1.15);
    const pad = (p.buttons[15]?.pressed ? 1 : 0) - (p.buttons[14]?.pressed ? 1 : 0);
    out.steer = clamp(pad || (this.calm.has(p.index) ? curve(p.axes[0] ?? 0) : 0), -1, 1);
    out.jump = on(PAD_BUTTONS.jump); out.drift = on(PAD_BUTTONS.drift); out.item = on(PAD_BUTTONS.item); out.zoomies = on(PAD_BUTTONS.zoomies); out.lookBack = on(PAD_BUTTONS.look);
  }

  /** A bump in the hand, 0..1 strong. */
  rumble(d: InputDevice, power: number, seconds: number): void {
    if (d.kind !== 'gamepad' || power <= 0.02) return;
    const act = this.pads[d.index]?.vibrationActuator;
    if (act) void act.playEffect('dual-rumble', { duration: seconds * 1000, strongMagnitude: clamp01(power), weakMagnitude: clamp01(power * 0.8 + 0.1) }).catch(() => undefined);
  }
}

const scratch: CatInput = { throttle: 0, brake: 0, steer: 0, jump: false, drift: false, item: false, zoomies: false, lookBack: false };
