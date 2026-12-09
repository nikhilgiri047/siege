import http from 'node:http';
import https from 'node:https';
import { URL } from 'node:url';
import { percentiles, mean, stddev, coCorrect, histogram } from './stats.js';

function requestOnce(target, options) {
  return new Promise((resolve) => {
    const start = performance.now();
    const u = new URL(target);
    const mod = u.protocol === 'https:' ? https : http;
    const reqOpts = {
      method: options.method || 'GET',
      hostname: u.hostname,
      port: u.port || (u.protocol === 'https:' ? 443 : 80),
      path: u.pathname + u.search,
      headers: options.headers || {},
      timeout: options.timeout || 30000,
    };
    const req = mod.request(reqOpts, (res) => {
      let bytes = 0;
      res.on('data', (c) => { bytes += c.length; });
      res.on('end', () => {
        resolve({ status: res.statusCode, latency: performance.now() - start, bytes, error: null });
      });
    });
    req.on('error', (e) => resolve({ status: 0, latency: performance.now() - start, bytes: 0, error: e.code || e.message }));
    req.on('timeout', () => { req.destroy(); resolve({ status: 0, latency: performance.now() - start, bytes: 0, error: 'TIMEOUT' }); });
    if (options.body) req.write(options.body);
    req.end();
  });
}

// Fixed load: `vus` virtual users, run for `duration` ms.
export async function runFixed(opts, onProgress) {
  const { url, method = 'GET', headers = {}, body, duration = 10000, vus = 10, timeout = 30000 } = opts;
  const start = Date.now();
  const endAt = start + duration;
  const buckets = []; // per-second
  const samples = [];
  const statusCounts = {};
  let total = 0, errors = 0, bytes = 0;
  let peakConcurrency = 0;

  function bucketFor(t) {
    const sec = Math.floor((t - start) / 1000);
    while (buckets.length <= sec) buckets.push({ sec, count: 0, latencies: [], errors: 0 });
    return buckets[sec];
  }

  const workers = [];
  for (let v = 0; v < vus; v++) {
    workers.push((async () => {
      while (Date.now() < endAt) {
        const r = await requestOnce(url, { method, headers, body, timeout });
        const now = Date.now();
        if (now >= endAt) break;
        total++;
        if (r.error || r.status >= 400) errors++;
        statusCounts[r.status || 0] = (statusCounts[r.status || 0] || 0) + 1;
        bytes += r.bytes;
        samples.push(r.latency);
        const b = bucketFor(now);
        b.count++;
        b.latencies.push(r.latency);
        if (r.error || r.status >= 400) b.errors++;
      }
    })());
  }

  // progress ticker
  const ticker = setInterval(() => {
    const elapsed = Date.now() - start;
    const pct = Math.min(100, (elapsed / duration) * 100);
    if (onProgress) onProgress({ elapsed, pct, total, rps: total / (elapsed / 1000 || 1) });
  }, 500);

  await Promise.all(workers);
  clearInterval(ticker);

  const elapsed = Date.now() - start;
  const targetRps = (total / (elapsed / 1000)) || 1;
  const corrected = coCorrect(buckets, targetRps);
  const p = percentiles(samples);
  const pc = percentiles(corrected);

  return {
    mode: 'fixed',
    url, method, vus, duration: elapsed,
    total, errors, errorRate: total ? errors / total : 0,
    rps: total / (elapsed / 1000),
    bytes,
    latency: p,
    latencyCorrected: pc,
    statusCounts,
    buckets: buckets.map((b) => ({ sec: b.sec, count: b.count, errors: b.errors, p99: b.latencies.length ? percentiles(b.latencies).p99 : 0, avg: b.latencies.length ? mean(b.latencies) : 0 })),
    histogram: histogram(samples, 24),
    samples: samples.slice(0, 200000),
  };
}

// Ramp: increase VUs in stages to find knee.
export async function runRamp(opts, onProgress) {
  const { url, method = 'GET', headers = {}, body, stageDuration = 5000, maxVus = 100, step = 10, timeout = 30000, thresholdMs = null } = opts;
  const stages = [];
  let vus = step;
  let baselineP99 = null;
  let knee = null;
  while (vus <= maxVus) {
    if (onProgress) onProgress({ stage: vus, maxVus });
    const r = await runFixed({ url, method, headers, body, duration: stageDuration, vus, timeout }, null);
    const p99 = r.latency.p99;
    if (baselineP99 === null) baselineP99 = p99;
    const threshold = thresholdMs || baselineP99 * 2;
    const isKnee = p99 > threshold || r.errorRate > 0.01;
    stages.push({ vus, rps: r.rps, p50: r.latency.p50, p95: r.latency.p95, p99, errorRate: r.errorRate, total: r.total, knee: isKnee });
    if (isKnee && knee === null) knee = { vus, rps: r.rps, p99, reason: p99 > threshold ? 'latency' : 'errors' };
    if (isKnee) break;
    vus += step;
  }
  return { mode: 'ramp', url, method, stages, knee, baselineP99 };
}
