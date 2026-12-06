import { showMetrics } from './metrics.js';
import { showTable } from './table.js';
import { byId } from './dom.js';
export const label = { read:'读数可用',weak:'径向证据不足',ambiguous:'多个方向竞争',outside:'指针在校准弧外' };
export function review(data) {
  const {result,candidates,ticks} = data;
  const bracket = result.bracket?.map(index => ticks[index].value).join(' 至 ');
  showMetrics(byId('metrics'),[['结果',label[result.status]],['读数',result.value?.toFixed(2) ?? '—'],['校准区间',bracket ?? '—']]);
  showTable(byId('evidence'),['角度','对照分','暗线支撑','采样覆盖'],candidates.slice(0,12).map(p => [`${p.angle}°`,p.score.toFixed(1),`${p.support*100}%`,`${p.coverage*100}%`]));
  byId('inspect').textContent = result.angles?.map(angle => `${angle}°`).join(' / ') ?? label[result.status];
}
