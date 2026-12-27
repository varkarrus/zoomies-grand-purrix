import type { TrackDef } from '../../core/types.ts';
import { INFO } from '../infos.ts';
import { TrackKit } from '../kit.ts';
import { cellar } from './second_cellar.ts';
import { country, garden } from './second_garden.ts';
import { hall } from './second_hall.ts';
import { land } from './second_hill.ts';
import { kitchen } from './second_kitchen.ts';
import { life } from './second_life.ts';
import { lodger } from './second_lodger.ts';
import { paints, STYLE } from './second_look.ts';
import { pantry } from './second_pantry.ts';
import { props } from './second_parts.ts';
import { LINE } from './second_plan.ts';
import { meadow } from './second_meadow.ts';
import { mainRoute, roads } from './second_road.ts';
import { ways } from './second_ways.ts';

export const track: TrackDef = {
  info: INFO.second,
  build() {
    const k = new TrackKit(INFO.second, STYLE); paints(k); props(k);
    const r = roads(k); land(k); garden(k); country(k); hall(k); pantry(k); kitchen(k); cellar(k, r.cellar); lodger(k); meadow(k, r);
    k.start(LINE, -90, { width: 10 }); k.main(mainRoute(r)); ways(k, r); life(k, r); k.killBelow(-60);
    return k.finish();
  },
};
