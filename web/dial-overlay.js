import { drawRaster } from './raster-view.js';
import { mapPoint } from '/projection/ellipse.js';
export function drawDial(canvas,data,overlay) {
  const {ctx,scale} = drawRaster(canvas,data.image,i => Array(3).fill(data.image.pixels[i]),'#e2e7f0');
  if (!overlay) return;
  const {ellipse,ticks,settings,result} = data;
  ctx.lineWidth=2/scale;
  function stroke(points,color) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.strokeStyle=color;
    ctx.stroke();
  }
  const span = ticks.at(-1).offset;
  const parts = Math.ceil(span/2);
  stroke(Array.from({length:parts+1},(_,i) => mapPoint(ellipse,.94,ticks[0].angle+settings.direction*span*i/parts)),'#2358a4');
  for (const tick of ticks) stroke([mapPoint(ellipse,.89,tick.angle),mapPoint(ellipse,.98,tick.angle)],'#2358a4');
  for (const angle of result.angles ?? []) stroke([[ellipse.x,ellipse.y],mapPoint(ellipse,.83,angle)],result.status==='read'?'#a62927':'#925200');
}
