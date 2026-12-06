import { node } from './dom.js';
export function showMetrics(host, items) {
  const blocks = items.map(([label, value]) => {
    const block = node('div');
    block.append(node('dt', label), node('dd', value));
    return block;
  });
  host.replaceChildren(...blocks);
}
