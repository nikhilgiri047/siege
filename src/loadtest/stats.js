export function percentiles(samples, ps = [50, 90, 95, 99, 99.9]) {
  if (!samples.length) return Object.fromEntries(ps.map((p) => ['p' + p, 0]));
  const s = [...samples].sort((a, b) => a - b);
  const out = {};
  for (const p of ps) {
    const idx = (p / 100) * (s.length - 1);
    const lo = Math.floor(idx);
    const hi = Math.ceil(idx);
    const v = lo === hi ? s[lo] : s[lo] + (s[hi] - s[lo]) * (idx - lo);
    out['p' + p] = Math.round(v * 100) / 100;
  }
  return out;
}

export function mean(arr) { return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0; }
export function stddev(arr) {
  if (arr.length < 2) return 0;
  const m = mean(arr);
  const v = arr.reduce((a, b) => a + (b - m) ** 2, 0) / (arr.length - 1);
  return Math.sqrt(v);
}

// Coordinated-omission correction (Gil Tene style, simplified).
// Given per-second buckets of observed latencies and a target RPS, fill in
// synthetic samples for requests that never completed within their slot.
export function coCorrect(buckets, targetRps) {
  const out = [];
  for (const b of buckets) {
    for (const l of b.latencies) out.push(l);
    const expected = Math.max(0, Math.round(targetRps));
    const missing = expected - b.count;
    if (missing > 0 && b.latencies.length) {
      const maxL = Math.max(...b.latencies);
      for (let i = 0; i < missing; i++) out.push(maxL);
    }
  }
  return out;
}

export function histogram(samples, bins = 20) {
  if (!samples.length) return [];
  const min = Math.min(...samples);
  const max = Math.max(...samples);
  const step = (max - min) / bins || 1;
  const h = Array.from({ length: bins }, (_, i) => ({ lo: min + i * step, hi: min + (i + 1) * step, count: 0 }));
  for (const s of samples) {
    const i = Math.min(bins - 1, Math.floor((s - min) / step));
    h[i].count++;
  }
  return h;
}
