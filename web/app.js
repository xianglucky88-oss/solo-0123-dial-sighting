import { mountAnalysis } from './analysis-panel.js';
import { byId } from './dom.js';
import { fetchDemo,submit } from './api.js';
import { report } from './status.js';
import { exclusive } from './busy.js';
import { readJsonFile } from './import-json.js';
import { downloadJson } from './download.js';
import { readPgm } from './pgm.js';
import { readFields,setFields } from './dial-fields.js';
import { drawDial } from './dial-overlay.js';
import { label,review } from './dial-report.js';
const call = exclusive(byId('workspace'));
const canvas = byId('preview');
let current;
function render() { if (current) drawDial(canvas,current,byId('overlay').checked); }
async function update(input) {
  current = await submit(input);
  setFields(current);
  render();
  review(current);
  report(label[current.result.status]);
}
const demo = () => call(async () => update(await fetchDemo()));
byId('demo').onclick = demo;
byId('load').onchange = event => call(async () => {
  try { await update(await readJsonFile(event.target.files[0])); } finally { event.target.value=''; }
});
byId('pgm').onchange = event => call(async () => {
  try {
    const image = await readPgm(event.target.files[0]);
    const input = readFields(image);
    const ratio = Math.min(image.width/(current?.image.width ?? 240),image.height/(current?.image.height ?? 190));
    input.ellipse = {...input.ellipse,x:(image.width-1)/2,y:(image.height-1)/2,a:Math.max(8,input.ellipse.a*ratio),b:Math.max(8,input.ellipse.b*ratio)};
    await update(input);
  } finally { event.target.value=''; }
});
byId('apply').onclick = () => current && call(() => update(readFields(current.image)));
byId('overlay').onchange = render;
byId('save').onclick = () => {
  if (!current) return;
  const {image,...evidence} = current;
  downloadJson('针表读数.json',{imageSize:[image.width,image.height],...evidence});
};
demo();

mountAnalysis({ hidden: ['images'], fromCurrent: () => current && (() => { const { ticks, settings } = readFields(current.image); return { ticks, settings }; })(), async loadFrames(files, previous) {
    if (files.length < 2 || files.length > 16) throw new Error('请选择 2 至 16 张 PGM');
    const images = [];
    for (const file of files) images.push(await readPgm(file));
    const base = current && readFields(current.image);
    const model = base?.ellipse ?? previous.frames[0].ellipse;
    const initial = base?.image ?? previous.images[previous.frames[0].image];
    const frames = images.map((image, time) => {
      const scale = Math.min(image.width / initial.width, image.height / initial.height);
      const ellipse = { ...model, x: model.x / (initial.width - 1) * (image.width - 1), y: model.y / (initial.height - 1) * (image.height - 1),
        a: Math.max(8, model.a * scale), b: Math.max(8, model.b * scale) };
      return { image: time, time, ellipse };
    });
    return { images, frames, ticks: base?.ticks ?? previous.ticks, settings: base?.settings ?? previous.settings };
  } });
