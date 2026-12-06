import { interpolate } from './interpolate.js';
export function decide(candidates, marks, settings) {
  const strong = candidates.filter(p => p.score >= settings.minimum && p.support >= 0.625 && p.coverage >= 0.75);
  const [best, rival] = strong;
  if (!best) return { status:'weak' };
  if (rival && rival.score >= best.score*settings.rival) return {status:'ambiguous', angles:[best.angle,rival.angle]};
  const estimate = interpolate(best.angle,marks,settings.direction);
  if (!estimate) return { status:'outside',angles:[best.angle] };
  return {status:'read', angles:[best.angle],...estimate};
}
