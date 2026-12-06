import assert from 'node:assert/strict';
import { demo } from '../domain/demo.js';
import { run } from '../domain/run.js';
import { mapPoint } from '../domain/ellipse.js';
import { interpolate } from '../domain/interpolate.js';
const input = demo(), data = run(input);
export const verifications = {
  grayscale() { assert.ok(data.image.pixels.length>20000); assert.throws(() => run({...input,image:{...input.image,pixels:[]}})); },
  ellipse() { assert.deepEqual(mapPoint(data.ellipse,0,80),[119,94]); assert.ok(Math.abs(Math.hypot(...mapPoint(data.ellipse,1,0).map((v,i)=>v-[119,94][i]))-90)<1e-8); },
  ticks() { assert.deepEqual(data.ticks.map(mark=>mark.offset),[0,62,108,176]); assert.throws(() => run({...input,ticks:input.ticks.toReversed()})); },
  radial() { assert.equal(data.candidates[0].samples.length,8); assert.ok(data.candidates[0].support>=.875); assert.equal(run(demo([])).result.status,'weak'); },
  peaks() { assert.equal(data.series.length,360); assert.ok(Math.abs(data.candidates[0].angle-12)<=2); },
  ambiguity() { assert.equal(run(demo([12,63])).result.status,'ambiguous'); },
  interpolation() { assert.ok(Math.abs(interpolate(5,data.ticks,1).value-49)<1e-9); assert.equal(interpolate(225,data.ticks,1),null); },
  reading() { assert.equal(data.result.status,'read'); assert.ok(Math.abs(data.result.value-(25+30*48/46))<3); assert.equal(run(demo([220])).result.status,'outside'); },
  overlay() { assert.equal(data.result.angles[0],data.candidates[0].angle); assert.ok(mapPoint(data.ellipse,.83,data.result.angles[0]).every(Number.isFinite)); },
  export() { assert.deepEqual(JSON.parse(JSON.stringify(data.candidates)),data.candidates); assert.deepEqual(run(JSON.parse(JSON.stringify(input))).result,data.result); },
};
