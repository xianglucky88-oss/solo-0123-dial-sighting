import { number, object } from './input.js';
import { radians } from './angles.js';
export function ellipse(input, image) {
  const v = object(input, '椭圆');
  return { x:number(v.x,0,image.width-1,'中心 X'), y:number(v.y,0,image.height-1,'中心 Y'),
    a:number(v.a,8,384,'横半轴'), b:number(v.b,8,384,'纵半轴'), rotation:number(v.rotation,-180,180,'转角') };
}
export function mapPoint(dial, radius, angle) {
  const phi = radians(angle), rotation = radians(dial.rotation);
  const x = Math.cos(phi)*radius*dial.a, y = Math.sin(phi)*radius*dial.b;
  return [dial.x+x*Math.cos(rotation)-y*Math.sin(rotation),dial.y+x*Math.sin(rotation)+y*Math.cos(rotation)];
}
