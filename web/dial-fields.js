import { byId } from './dom.js';
const geometry = ['x','y','a','b','rotation'];
const settings = ['direction','minimum','rival'];
function setGroup(values,keys) { for (const key of keys) byId(key).value = values[key]; }
function readGroup(keys) { return Object.fromEntries(keys.map(key => [key,byId(key).valueAsNumber])); }
export function setFields(input) {
  setGroup(input.ellipse,geometry);
  setGroup(input.settings,settings);
  byId('ticks').value = input.ticks.map(tick => `${tick.angle} ${tick.value}`).join('\n');
}
export function readFields(image) {
  const ticks = byId('ticks').value.trim().split(/\r?\n/u).filter(line => line.trim()).map(line => {
    const values = line.trim().split(/\s+/u);
    if (values.length !== 2) throw new Error('每行刻度需填写角度和数值');
    return { angle:Number(values[0]), value:Number(values[1]) };
  });
  return { image,ticks,ellipse:readGroup(geometry),settings:readGroup(settings) };
}
