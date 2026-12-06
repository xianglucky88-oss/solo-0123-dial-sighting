import { inspectRay } from './evidence.js';
export function sweep(image, ellipse) {
  return Array.from({length:360},(_,angle) => inspectRay(image,ellipse,angle));
}
