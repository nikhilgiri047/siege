#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './server.js';
import { runFixed } from './loadtest/engine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const staticRoot = path.resolve(__dirname, '..', 'static');
const args = process.argv.slice(2);
const cmd = args[0];

function getFlag(name, def) {
  const i = args.indexOf(name);
  if (i === -1) return def;
  return args[i + 1];
}

if (cmd === 'serve') {
  const port = parseInt(getFlag('--port', '8050'), 10);
  startServer(port, staticRoot);
} else if (cmd === 'run') {
  const url = getFlag('--url');
  if (!url) { console.error('usage: siege run --url <url> [--vus 10] [--duration 10000]'); process.exit(1); }
  const vus = parseInt(getFlag('--vus', '10'), 10);
  const duration = parseInt(getFlag('--duration', '10000'), 10);
  const method = getFlag('--method', 'GET');
  (async () => {
    const r = await runFixed({ url, vus, duration, method });
    console.log(JSON.stringify({ rps: r.rps, total: r.total, errors: r.errors, errorRate: r.errorRate, latency: r.latency, latencyCorrected: r.latencyCorrected }, null, 2));
  })();
} else {
  console.log('Siege - adaptive HTTP load tester');
  console.log('Commands: serve [--port 8050], run --url <url> [--vus N] [--duration ms] [--method GET]');
}
