import { radians, distance } from './angles.js';
export function demoFace(width,height,dial,angles) {
  const rotation = radians(dial.rotation);
  const c = Math.cos(rotation), s = Math.sin(rotation);
  return { width,height,pixels:Array.from({length:width*height},(_,i) => {
    const x = i%width-dial.x, y = Math.floor(i/width)-dial.y;
    const u = (x*c+y*s)/dial.a, v = (-x*s+y*c)/dial.b;
    const r = Math.hypot(u,v), angle = Math.atan2(v,u)*180/Math.PI;
    const needle = angles.some(a => distance(a,angle) < 1.5/r);
    if (r < .11 || (r > .13 && r < .88 && needle)) return 30;
    if (r > .96 && r < .985) return 57;
    if (r > .89 && r < .96 && distance(angle,Math.round(angle/15)*15) < 1) return 78;
    return r < .99 ? 212 + Math.round(10*u-8*v) : 157;
  }) };
}
