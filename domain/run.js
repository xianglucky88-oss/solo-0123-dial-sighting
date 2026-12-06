import { object } from './input.js';
import { raster } from './raster.js';
import { ellipse } from './ellipse.js';
import { settings } from './settings.js';
import { ticks } from './ticks.js';
import { sweep } from './sweep.js';
import { peaks } from './peaks.js';
import { decide } from './decide.js';
export function run(value) {
  const input = object(value,'表盘扫描');
  const image = raster(input.image);
  const geometry = ellipse(input.ellipse,image);
  const options = settings(input.settings);
  const marks = ticks(input.ticks,options.direction);
  const series = sweep(image,geometry), candidates = peaks(series);
  return { image,ellipse:geometry,ticks:marks,settings:options,series:series.map(({angle,score,support,coverage}) => ({angle,score,support,coverage})),
    candidates, result:decide(candidates,marks,options) };
}
