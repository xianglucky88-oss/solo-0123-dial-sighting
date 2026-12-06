import { wrap } from './angles.js';
export function interpolate(angle, marks, direction) {
  const offset = wrap(direction*(angle-marks[0].angle));
  for (let i=1;i<marks.length;i++) {
    const right = marks[i], left = marks[i-1];
    if (offset > right.offset) continue;
    const fraction = (offset-left.offset)/(right.offset-left.offset);
    return { value:left.value+fraction*(right.value-left.value), bracket:[i-1,i],fraction };
  }
  return null;
}
