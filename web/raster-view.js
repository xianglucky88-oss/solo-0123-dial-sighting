import { prepare } from './canvas.js';
export function drawRaster(canvas, image, sample, background) {
  const ctx = prepare(canvas, background);
  const scale = Math.min((canvas.width - 20) / image.width, (canvas.height - 20) / image.height);
  const left = (canvas.width - scale * image.width) / 2;
  const top = (canvas.height - scale * image.height) / 2;
  const source = document.createElement('canvas');
  source.width = image.width;
  source.height = image.height;
  const raw = source.getContext('2d');
  const frame = raw.createImageData(image.width, image.height);
  for (let i = 0; i < image.width * image.height; i++) {
    const [r, g, b] = sample(i);
    frame.data.set([r, g, b, 255], i * 4);
  }
  raw.putImageData(frame, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.translate(left, top);
  ctx.scale(scale, scale);
  ctx.drawImage(source, 0, 0);
  return { ctx, left, top, scale };
}
