import { demoFace } from './demo-face.js';
export function demo(angles = [12]) {
  const ellipse = { x:119,y:94,a:90,b:64,rotation:-23 };
  const image = demoFace(240,190,ellipse,angles);
  return { image,ellipse,ticks:[{angle:280,value:0},{angle:342,value:25},{angle:28,value:73},{angle:96,value:100}],
    settings:{ direction:1,minimum:35,rival:0.82 } };
}
