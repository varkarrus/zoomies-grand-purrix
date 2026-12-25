// Conventions shared by all props. 1 metre = 10 units (outdoor tracks pass scale 0.4); a prop stands on y = 0 and faces +Z.
import type { Hex, MatSpec, SurfSpec, SurfType } from '../../core/types.ts';
import type { Rot, TrackKit } from '../kit.ts';

export interface PropOpts { rot?: Rot; scale?: number; tint?: Hex | number; solid?: boolean; seed?: number }

/** Declares a shared material the first time it is needed and returns its name. Prefix names with "p-". */
export function m(k: TrackKit, name: string, spec: MatSpec & { surf?: SurfType | SurfSpec }): string { return k.hasMat(name) ? name : k.mat(name, spec); }
