import { distance } from './angles.js';
export function peaks(sweep) {
  const local = sweep.filter((entry,i) => entry.score > sweep[(i+359)%360].score && entry.score >= sweep[(i+1)%360].score);
  const candidates = [];
  for (const peak of local.sort((a,b) => b.score-a.score || b.support-a.support || a.angle-b.angle)) {
    if (candidates.every(other => distance(other.angle,peak.angle) >= 11)) candidates.push(peak);
  }
  return candidates;
}
