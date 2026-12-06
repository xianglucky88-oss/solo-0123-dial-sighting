import { readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

async function check(folder) {
  let total = 0;
  for (const item of await readdir(folder, { withFileTypes: true })) {
    const path = join(folder, item.name);
    if (item.isDirectory()) total += await check(path);
    else if (item.isFile() && item.name.endsWith('.js')) {
      const job = spawnSync(process.execPath, ['--check', path], { stdio: 'inherit' });
      if (job.status !== 0) throw new Error(`源码语法检查未完成：${path}`);
      total += 1;
    }
  }
  return total;
}
const folders = ['domain', 'server', 'web', 'tools'];
const counts = await Promise.all(folders.map(check));
console.log(`已检查 ${counts.reduce((a, b) => a + b, 0)} 个 JavaScript 文件`);
