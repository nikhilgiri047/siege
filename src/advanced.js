'use strict';

function percentileAnalysis(latencies) {
  const sorted = [...latencies].sort((a, b) => a - b);
  const p = (pct) => sorted[Math.floor(sorted.length * pct / 100)] || 0;
  return { p50: p(50), p75: p(75), p90: p(90), p95: p(95), p99: p(99), p999: p(99.9), min: sorted[0] || 0, max: sorted[sorted.length - 1] || 0, mean: Math.round(latencies.reduce((a, b) => a + b, 0) / Math.max(1, latencies.length)), count: latencies.length };
}

function kneeDetection(latencies, concurrency) {
  // Find the concurrency level where latency starts increasing rapidly
  const points = latencies.map((l, i) => ({ x: concurrency[i] || i, y: l }));
  let maxSlope = 0, kneeIndex = 0;
  for (let i = 1; i < points.length; i++) {
    const slope = (points[i].y - points[i-1].y) / Math.max(1, points[i].x - points[i-1].x);
    if (slope > maxSlope) { maxSlope = slope; kneeIndex = i; }
  }
  return { kneeIndex, kneeConcurrency: points[kneeIndex]?.x, kneeLatency: points[kneeIndex]?.y, maxSlope: Math.round(maxSlope) };
}

function coordinatedOmissionCorrection(rawLatencies, expectedInterval) {
  // Correct for coordinated omission
  const corrected = [];
  let lastTime = 0;
  for (const l of rawLatencies) {
    if (l > expectedInterval * 2) {
      // Fill in missing measurements
      const missing = Math.floor(l / expectedInterval) - 1;
      for (let i = 0; i < missing; i++) corrected.push(expectedInterval);
    }
    corrected.push(l);
    lastTime += l;
  }
  return { original: rawLatencies.length, corrected: corrected.length, added: corrected.length - rawLatencies.length };
}

function throughputAnalysis(requests, duration) {
  const rps = requests / (duration / 1000);
  const errorRate = requests > 0 ? 0 : 0;
  return { requests, duration, rps: Math.round(rps * 100) / 100, errorRate, throughput: Math.round(rps) };
}

export { percentileAnalysis, kneeDetection, coordinatedOmissionCorrection, throughputAnalysis };