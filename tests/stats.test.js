import test from 'node:test';
import assert from 'node:assert/strict';
import { percentiles, coCorrect, histogram } from '../src/loadtest/stats.js';

test('percentiles empty', () => {
  const p = percentiles([]);
  assert.equal(p.p50, 0);
});

test('percentiles basic', () => {
  const p = percentiles([1,2,3,4,5,6,7,8,9,10]);
  assert.ok(p.p50 >= 5 && p.p50 <= 6);
  assert.ok(p.p99 >= 9);
});

test('coCorrect fills missing', () => {
  const buckets = [{ sec:0, count:5, latencies:[10,10,10,10,10], errors:0 }];
  const out = coCorrect(buckets, 10);
  assert.equal(out.length, 10);
});

test('histogram bins', () => {
  const h = histogram([1,2,3,4,5], 5);
  assert.equal(h.length, 5);
  const total = h.reduce((a,b)=>a+b.count,0);
  assert.equal(total, 5);
});
