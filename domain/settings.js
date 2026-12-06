import { number, object } from './input.js';
export function settings(value) {
  const v = object(value,'识别设置');
  return { direction:number(v.direction,-1,1,'展开方向',true), minimum:number(v.minimum,8,190,'最低回波'),
    rival:number(v.rival,0.5,0.99,'竞争峰比例') };
}
