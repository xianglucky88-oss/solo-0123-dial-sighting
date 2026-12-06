import { object, array, number, requireInput } from './input.js';
import { ellipse } from './ellipse.js';
import { raster } from './raster.js';
import { settings } from './settings.js';
import { ticks } from './ticks.js';
import { demo } from './demo.js';
import { observeFrame } from './tracking/frame.js';
import { solveTrack } from './tracking/path.js';

export function example() {
  const first = demo([348]);
  return {
    images: [first.image, demo([357, 80]).image, demo([]).image, demo([13]).image, demo([23]).image],
    frames: [0, 1, 2, 3, 4].map(time => ({ image: time, time, ellipse: first.ellipse })),
    ticks: first.ticks, settings: first.settings, tracking: { speed: 16, gap: 1, margin: 0.09 },
  };
}

export function analyze(value) {
  const input = object(value, '表针序列');
  const images = array(input.images, 1, 16, '灰度图').map(raster);
  const options = settings(input.settings);
  const marks = ticks(input.ticks, options.direction);
  const limits = object(input.tracking, '跟踪条件');
  const config = {
    speed: number(limits.speed, 1, 720, '最大角速度'),
    gap: number(limits.gap, 0, 5, '最大跨帧数', true),
    margin: number(limits.margin, 0, 1, '轨迹歧义差值'),
  };
  const frames = array(input.frames, 2, 16, '采集帧').map(value => {
    const frame = object(value, '采集帧');
    const image = images[number(frame.image, 0, images.length - 1, '图像索引', true)];
    return { time: number(frame.time, 0, 86400, '采集时刻'), image, geometry: ellipse(frame.ellipse, image) };
  });
  requireInput(frames.every((frame, index) => index === 0 || frame.time - frames[index - 1].time >= 0.001), '帧时刻须递增且至少间隔 1 毫秒');
  const observations = frames.map(frame => ({ time: frame.time, ...observeFrame(frame.image, frame.geometry, marks, options) }));
  const { chosen, alternatives, score } = solveTrack(observations, config);
  const rows = observations.map(({ time, candidates, unsupported }, frame) => {
    const candidate = chosen.get(frame), rival = alternatives.get(frame);
    if (!candidate) return { time, candidates, status: candidates.length ? 'motion' : unsupported };
    if (rival && score - rival.score <= config.margin + 1e-12) {
      return { time, candidates, status: 'ambiguous', angles: [candidate.angle, rival.angle] };
    }
    const { angle, value, offset } = candidate;
    return { time, candidates, status: 'read', angle, value, offset };
  });
  return { config, score, rows };
}
