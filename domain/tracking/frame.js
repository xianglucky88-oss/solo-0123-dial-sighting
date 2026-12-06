import { wrap } from '../angles.js';
import { sweep } from '../sweep.js';
import { peaks } from '../peaks.js';
import { interpolate } from '../interpolate.js';

export function observeFrame(image, geometry, marks, settings) {
  const peaksFound = peaks(sweep(image, geometry));
  const supported = peaksFound.filter(peak => peak.score >= settings.minimum && peak.support >= 0.625 && peak.coverage >= 0.75);
  const candidates = [];
  for (const peak of supported) {
    const estimate = interpolate(peak.angle, marks, settings.direction);
    if (!estimate) continue;
    candidates.push({ angle: peak.angle, strength: peak.score, support: peak.support,
      evidence: peak.score / 255 * peak.coverage, offset: wrap(settings.direction * (peak.angle - marks[0].angle)), ...estimate });
    if (candidates.length === 8) break;
  }
  return { candidates, unsupported: supported.length ? 'outside' : 'weak' };
}
