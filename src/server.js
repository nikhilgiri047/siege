import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { runFixed, runRamp } from './loadtest/engine.js';

const MIME = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8' };

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(body) });
  res.end(body);
}

async function readBody(req) { const c=[]; for await (const x of req) c.push(x); return Buffer.concat(c).toString('utf8'); }

function serveStatic(req, res, root) {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  const filePath = path.resolve(root, '.' + urlPath);
  if (!filePath.startsWith(root)) { res.writeHead(403); res.end(); return; }
  fs.stat(filePath, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); res.end('not found'); return; }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Content-Length': st.size });
    fs.createReadStream(filePath).pipe(res);
  });
}

function createServer(staticRoot, port) {
  const server = http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const url = req.url.split('?')[0];
    if (url === '/health') { sendJson(res, 200, { status: 'ok', version: '1.0.0' }); return; }
    if (url === '/api/run' && req.method === 'POST') {
      let body; try { body = JSON.parse(await readBody(req)); } catch { sendJson(res, 400, { error: 'invalid JSON' }); return; }
      try {
        const result = await runFixed(body, null);
        sendJson(res, 200, result);
      } catch (e) { sendJson(res, 500, { error: String(e) }); }
      return;
    }
    if (url === '/api/ramp' && req.method === 'POST') {
      let body; try { body = JSON.parse(await readBody(req)); } catch { sendJson(res, 400, { error: 'invalid JSON' }); return; }
      try {
        const result = await runRamp(body, null);
        sendJson(res, 200, result);
      } catch (e) { sendJson(res, 500, { error: String(e) }); }
      return;
    }
    if (req.method === 'GET') { serveStatic(req, res, staticRoot); return; }
    res.writeHead(405); res.end();
  });
  server.timeout = 300000;
  return server;
}

export function startServer(port, staticRoot) {
  const server = createServer(staticRoot, port);
  server.listen(port, '127.0.0.1', () => process.stderr.write(`Siege listening on http://127.0.0.1:${port}\n`));
  return server;
}
