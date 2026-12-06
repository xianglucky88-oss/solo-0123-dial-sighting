const root = '/api/dial-sighting';
export async function fetchDemo() { return await request('/demo'); }
export async function submit(input) {
  return await request('/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
}
async function request(path, options) {
  const response = await fetch(root + path, options);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || '请求失败');
  return body;
}

export async function fetchAnalysisExample() { return await request('/analysis-example'); }
export async function submitAnalysis(input) {
  return await request('/analysis', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
}
