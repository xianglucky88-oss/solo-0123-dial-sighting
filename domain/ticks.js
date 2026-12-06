import { array, object, number, requireInput } from './input.js';
import { wrap } from './angles.js';
export function ticks(input, direction) {
  requireInput(direction === 1 || direction === -1, '刻度方向须为 1 或 -1');
  const marks = array(input,2,24,'刻度').map(item => {
    const tick = object(item,'刻度点');
    return { angle:wrap(number(tick.angle,-360,360,'刻度角')), value:number(tick.value,-1e6,1e6,'刻度值') };
  });
  const sense = Math.sign(marks[1].value - marks[0].value);
  return marks.map((mark,i) => {
    const offset = wrap(direction*(mark.angle-marks[0].angle));
    if (i > 0) {
      const previous = marks[i-1];
      requireInput(offset > wrap(direction*(previous.angle-marks[0].angle)), '刻度角须沿指定方向依次展开');
      requireInput(sense && Math.sign(mark.value-previous.value) === sense, '刻度值须严格单调');
    }
    return {...mark, offset};
  });
}
