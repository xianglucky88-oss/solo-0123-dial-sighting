import { object, number, array, requireInput } from './input.js';
export function raster(input) {
  const image = object(input, '灰度图');
  const width = number(image.width, 8, 384, '图像宽度', true);
  const height = number(image.height, 8, 384, '图像高度', true);
  const data = array(image.pixels, width * height, width * height, '像素');
  requireInput(data.every(v => Number.isInteger(v) && v >= 0 && v <= 255), '像素须为 0 至 255 的整数');
  return { width, height, pixels: data };
}
