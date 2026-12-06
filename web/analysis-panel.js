import { byId } from './dom.js';
import { fetchAnalysisExample, submitAnalysis } from './api.js';
import { download, downloadJson } from './download.js';
import { present } from './analysis-view.js';

function showTable(table, { headings, rows }) {
  table.replaceChildren();
  const header = table.createTHead().insertRow();
  for (const title of headings) {
    const cell = document.createElement('th');
    cell.scope = 'col';
    cell.textContent = title;
    header.append(cell);
  }
  const body = table.createTBody();
  for (const row of rows) {
    const line = body.insertRow();
    for (const value of row) line.insertCell().textContent = value ?? '—';
  }
}

function mediaFile(view) {
  if (view.svg) return { tag: 'img', bytes: view.svg, mime: 'image/svg+xml', name: '分析图表.svg' };
  if (view.audio) {
    const bytes = Uint8Array.from(atob(view.audio), character => character.charCodeAt(0));
    return { tag: 'audio', bytes, mime: 'audio/wav', name: '拼接成品.wav' };
  }
  return null;
}

export function mountAnalysis({ hidden, fromCurrent, loadFrames }) {
  const panel = byId('analysis-panel'), editor = byId('analysis-input');
  const status = byId('analysis-status'), source = byId('analysis-source');
  const run = byId('analysis-run'), save = byId('analysis-export'), media = byId('analysis-media');
  const preview = byId('analysis-preview'), table = byId('analysis-results');
  const evidence = byId('analysis-evidence');
  let assets = {}, result, file, url;

  function clearResult() {
    result = null;
    save.disabled = evidence.disabled = true;
    media.hidden = true;
    preview.replaceChildren();
    table.replaceChildren();
    if (url) URL.revokeObjectURL(url);
    url = null;
  }

  async function operate(action) {
    if (panel.inert) return;
    panel.inert = true;
    panel.setAttribute('aria-busy', 'true');
    status.textContent = '处理中…';
    try { await action(); }
    catch (error) { status.textContent = error.message || '无法完成分析'; }
    finally {
      panel.inert = false;
      panel.removeAttribute('aria-busy');
    }
  }

  function input() {
    const value = JSON.parse(editor.value);
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('分析参数须为 JSON 对象');
    return { ...assets, ...value };
  }

  function load(value, message) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('分析 JSON 须包含一个对象');
    assets = {};
    const parameters = { ...value };
    for (const key of hidden) {
      if (!Object.hasOwn(parameters, key)) continue;
      assets[key] = parameters[key];
      delete parameters[key];
    }
    const loaded = Object.keys(assets).map(key => `${key}${Array.isArray(assets[key]) ? `（${assets[key].length}）` : ''}`);
    source.textContent = loaded.length ? `已载入素材 ${loaded.join('、')}` : '';
    editor.value = JSON.stringify(parameters, null, 2);
    run.disabled = false;
    clearResult();
    status.textContent = message;
  }

  byId('analysis-example').onclick = () => operate(async () => load(await fetchAnalysisExample(), '分析例已载入'));
  byId('analysis-current').onclick = () => operate(async () => {
    const changed = fromCurrent();
    if (!changed) throw new Error('请先在上方载入数据');
    load({ ...(editor.value.trim() ? input() : await fetchAnalysisExample()), ...changed }, '已带入当前数据，请核对参数');
  });
  byId('analysis-import').onchange = event => operate(async () => {
    try {
      const selected = event.target.files[0];
      if (!selected || selected.size > 10 * 1024 * 1024) throw new Error('请选择不超过 10 MiB 的 JSON');
      load(JSON.parse(await selected.text()), '分析数据已载入');
    } finally { event.target.value = ''; }
  });
  if (loadFrames) byId('analysis-frames').onchange = event => operate(async () => {
    try {
      const base = editor.value.trim() ? input() : await fetchAnalysisExample();
      const changed = await loadFrames([...event.target.files], base);
      load({ ...base, ...changed }, '序列已载入，请核对采集时刻与各帧标定');
    } finally { event.target.value = ''; }
  });
  editor.oninput = () => {
    clearResult();
    run.disabled = !editor.value.trim();
    status.textContent = '参数已编辑';
  };
  run.onclick = () => operate(async () => {
    clearResult();
    const request = input();
    const response = await submitAnalysis(request);
    const view = present(response);
    showTable(table, view);
    file = mediaFile(view);
    if (file) {
      const element = document.createElement(file.tag);
      url = URL.createObjectURL(new Blob([file.bytes], { type: file.mime }));
      element.src = url;
      if (file.tag === 'audio') element.controls = true;
      else element.alt = file.name;
      preview.append(element);
      media.hidden = false;
      media.textContent = `下载${file.tag === 'audio' ? '成品 WAV' : '图表 SVG'}`;
    }
    result = { request, response };
    save.disabled = evidence.disabled = false;
    status.textContent = view.summary;
  });
  save.onclick = () => result && downloadJson('分析输入.json', result.request);
  evidence.onclick = () => result && downloadJson('分析结果.json', result.response);
  media.onclick = () => result && file && download(file.name, file.bytes, file.mime);
}
