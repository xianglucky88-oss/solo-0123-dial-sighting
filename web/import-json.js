export async function readJsonFile(file) {
  if (!file) throw new Error('请选择 JSON 文件');
  if (file.size > 7 * 1024 * 1024) throw new Error('JSON 文件超过 7 MiB');
  try { return JSON.parse(await file.text()); }
  catch { throw new Error('导入的文件不是有效 JSON'); }
}
