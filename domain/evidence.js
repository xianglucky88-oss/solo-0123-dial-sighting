import { gray } from './sample.js';
import { mapPoint } from './ellipse.js';
const radii = [0.27,0.35,0.43,0.51,0.59,0.67,0.75,0.83];
export function inspectRay(image, ellipse, angle) {
  const samples = [];
  for (const radius of radii) {
    const side = Math.max(6, 150/(Math.min(ellipse.a,ellipse.b)*radius));
    const [center,before,after] = [angle,angle-side,angle+side].map(a => gray(image,...mapPoint(ellipse,radius,a)));
    const contrast = [center,before,after].includes(null) ? null : Math.min(before,after)-center;
    samples.push({radius,contrast});
  }
  const valid = samples.filter(sample => sample.contrast !== null);
  const support = samples.filter(sample => sample.contrast >= 12).length / samples.length;
  const score = samples.reduce((sum,sample) => sum+Math.max(0,sample.contrast ?? 0),0) / samples.length;
  return { angle,score,support,coverage:valid.length/samples.length,samples };
}
