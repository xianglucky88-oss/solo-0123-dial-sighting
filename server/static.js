import { readFile } from 'node:fs/promises';
import { sendJson } from './response.js';

const types = new Map([['html','text/html'], ['css','text/css'], ['js','text/javascript']]);
const root = new URL('../web/', import.meta.url);
const projection = new Set(['angles.js', 'ellipse.js', 'input.js']);
const modules = new URL('../domain/', import.meta.url);
export async function serveStatic(req, res, path) {
  const shared = path.startsWith('/projection/');
  const file = path === '/' ? 'index.html' : path.slice(shared ? 12 : 1);
  if (shared && !projection.has(file)) return sendJson(res, 404, { error: '资源不存在' });
  if (!/^[a-z0-9-]+\.(html|css|js)$/u.test(file)) return sendJson(res, 404, { error: '资源不存在' });
  let data;
  try { data = await readFile(new URL(file, shared ? modules : root)); }
  catch (error) {
    if (error.code === 'ENOENT') return sendJson(res, 404, { error: '资源不存在' });
    throw error;
  }
  const mime = types.get(file.split('.').at(-1));
  res.writeHead(200, {
    'Content-Type': `${mime}; charset=utf-8`, 'Content-Length': data.length,
    'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache',
    'Content-Security-Policy': "default-src 'self'; object-src 'none'; base-uri 'none'; media-src 'self' blob:; img-src 'self' blob:",
  });
  res.end(req.method === 'HEAD' ? undefined : data);
}
