import assert from 'node:assert/strict';
import { analyze, example } from '../domain/analysis.js';
import { demo } from '../domain/demo.js';
import { run } from '../domain/run.js';

const sample = example();
const result = analyze(sample);

export const analysisChecks = {
  'tracking-wrap-and-gap'() {
    assert.deepEqual(result.rows.map(row => row.status), ['read', 'read', 'weak', 'read', 'read']);
    assert.deepEqual(result.rows.filter(row => row.status === 'read').map(row => row.angle), [348, 357, 13, 23]);
    assert.ok(result.rows[3].offset > result.rows[1].offset);
  },
  'tracking-rejects-transient-peak'() {
    const ambiguous = run(demo([357, 80]));
    assert.equal(ambiguous.result.status, 'ambiguous');
    assert.equal(result.rows[1].candidates.length, 2);
    assert.equal(result.rows[1].status, 'read');
  },
  'tracking-persistent-ambiguity'() {
    const images = [[348, 68], [354, 76], [0, 82]].map(angles => demo(angles).image);
    const frames = sample.frames.slice(0, 3);
    const { rows } = analyze({ ...sample, images, frames, tracking: { ...sample.tracking, margin: 0.22 } });
    assert.ok(rows.every(row => row.status === 'ambiguous' && !Object.hasOwn(row, 'value')));
  },
  'tracking-timing-constraints'() {
    const stopped = analyze({ ...sample, tracking: { ...sample.tracking, gap: 0 } });
    assert.ok(stopped.rows.some(row => row.status === 'motion'));
    const frames = [{ ...sample.frames[0], time: 1 }, ...sample.frames.slice(1)];
    assert.throws(() => analyze({ ...sample, frames }), /帧时刻须递增/);
  },
};
