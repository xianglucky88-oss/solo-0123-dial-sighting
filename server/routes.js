import { serveStatic } from './static.js';
import { sendJson, sendError } from './response.js';
import { readJson } from './body.js';
import { demo } from '../domain/demo.js';
import { run } from '../domain/run.js';

const prefix = '/api/dial-sighting';
export async function dispatch(req, res) {
  try {
    const path = new URL(req.url, 'http://localhost').pathname;
    if (req.method === 'GET' && path === `${prefix}/demo`) return sendJson(res, 200, demo());
    if (req.method === 'POST' && path === `${prefix}/run`) {
      return sendJson(res, 200, run(await readJson(req)));
    }
    if (req.method === 'GET' || req.method === 'HEAD') return await serveStatic(req, res, path);
    return sendJson(res, 404, { error: '未找到此操作' });
  } catch (error) {
    return sendError(res, error);
  }
}
