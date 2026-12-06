import { InputError } from '../domain/input.js';

export function sendJson(res, status, payload) {
  if (res.destroyed) return;
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(JSON.stringify(payload));
}

export function sendError(res, error) {
  const status = error instanceof InputError ? 422 : error.status ?? 500;
  if (status === 500) console.error(error);
  sendJson(res, status, { error: status === 500 ? '处理失败' : error.message });
}
