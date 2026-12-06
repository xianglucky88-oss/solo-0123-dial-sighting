import { createServer } from 'node:http';
import { dispatch } from './routes.js';

const port = Number(process.env.PORT ?? 4123);
const host = process.env.HOST ?? '127.0.0.1';
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT 必须为 1–65535 的整数');
const server = createServer({ requestTimeout: 15000, headersTimeout: 10000 }, dispatch);
server.listen(port, host, () => console.log(`刻度影读台 · http://${host}:${port}`));
