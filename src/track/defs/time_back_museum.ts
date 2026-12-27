// LONG, LONG AGO, the museum, and what comes through its roof.
import type { TrackKit } from '../kit.ts';
import { clockwall, exhibits, giftShop, hall, skeleton, theFly } from './time_museum.ts';

export const HOLE: [number, number] = [-74, -46];
export function bones(k: TrackKit): void { hall(k, { hole: HOLE, banner: 'MUSEUM OF ALL TIME\nMORNINGS: FREE', window: '#ffe9b0' }); skeleton(k); exhibits(k, true); clockwall(k, true); theFly(k, true); giftShop(k, true); }
