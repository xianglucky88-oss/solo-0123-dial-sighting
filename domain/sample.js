export function gray(image, x, y) {
  if (x < 0 || y < 0 || x > image.width-1 || y > image.height-1) return null;
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const x1 = Math.min(x0+1,image.width-1), y1 = Math.min(y0+1,image.height-1);
  const pixel = (u,v) => image.pixels[u+v*image.width];
  const mix = (a,b,w) => a*(1-w)+b*w;
  return mix(mix(pixel(x0,y0),pixel(x1,y0),x-x0),mix(pixel(x0,y1),pixel(x1,y1),x-x0),y-y0);
}
