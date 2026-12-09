(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  function setStatus(t, cls) { const e = $('#status'); e.textContent = t; e.className = 'status' + (cls ? ' ' + cls : ''); }
  function num(v) { return v == null ? '—' : (typeof v === 'number' ? v.toFixed(v > 100 ? 0 : 2) : v); }

  async function runFixed() {
    const url = $('#url').value.trim();
    if (!url) return;
    let headers = {};
    try { headers = JSON.parse($('#headers').value || '{}'); } catch {}
    const body = $('#body').value;
    const payload = {
      url, method: $('#method').value,
      headers, body: body || undefined,
      vus: parseInt($('#vus').value, 10),
      duration: parseInt($('#duration').value, 10) * 1000,
      timeout: parseInt($('#timeout').value, 10),
    };
    setStatus('running', 'busy');
    $('#progress').textContent = 'running…';
    const t0 = performance.now();
    try {
      const res = await fetch('/api/run', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      renderResult(data);
      setStatus('ready');
      $('#progress').textContent = `done in ${(performance.now() - t0).toFixed(0)}ms`;
    } catch (e) { setStatus('error'); $('#progress').textContent = 'error: ' + e.message; }
  }

  async function runRamp() {
    const url = $('#url').value.trim();
    if (!url) return;
    let headers = {};
    try { headers = JSON.parse($('#headers').value || '{}'); } catch {}
    const payload = {
      url, method: $('#method').value, headers,
      body: $('#body').value || undefined,
      stageDuration: 4000,
      maxVus: parseInt($('#vus').value, 10) * 5,
      step: Math.max(5, Math.round(parseInt($('#vus').value, 10) / 2)),
      timeout: parseInt($('#timeout').value, 10),
    };
    setStatus('running', 'busy');
    $('#progress').textContent = 'ramping…';
    try {
      const res = await fetch('/api/ramp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      renderRamp(data);
      setStatus('ready');
      $('#progress').textContent = 'ramp done';
    } catch (e) { setStatus('error'); $('#progress').textContent = 'error: ' + e.message; }
  }

  function renderResult(data) {
    const showCO = $('#coCorrect').checked;
    const lat = showCO ? data.latencyCorrected : data.latency;
    $('#sRps').textContent = num(data.rps);
    $('#sTotal').textContent = data.total;
    $('#sErrors').textContent = data.errors;
    $('#sErrRate').textContent = (data.errorRate * 100).toFixed(2) + '%';
    $('#sP50').textContent = num(lat.p50);
    $('#sP95').textContent = num(lat.p95);
    $('#sP99').textContent = num(lat.p99);
    $('#sP999').textContent = num(lat.p999 || lat['p99.9']);
    drawHistogram(data.histogram);
    drawHeatmap(data.buckets);
    renderBuckets(data.buckets);
  }

  function drawHistogram(hist) {
    const c = $('#histCanvas'); const ctx = c.getContext('2d');
    const w = c.width, h = c.height;
    ctx.clearRect(0, 0, w, h);
    if (!hist || !hist.length) return;
    const max = Math.max(...hist.map((b) => b.count), 1);
    const bw = w / hist.length;
    hist.forEach((b, i) => {
      const bh = (b.count / max) * (h - 30);
      const grad = ctx.createLinearGradient(0, h - bh, 0, h);
      grad.addColorStop(0, '#ffca28');
      grad.addColorStop(1, '#ff5722');
      ctx.fillStyle = grad;
      ctx.fillRect(i * bw + 1, h - bh, bw - 2, bh);
    });
    // labels
    ctx.fillStyle = '#b08a80'; ctx.font = '10px monospace';
    ctx.fillText(hist[0].lo.toFixed(0), 4, h - 4);
    ctx.fillText(hist[hist.length - 1].hi.toFixed(0), w - 40, h - 4);
  }

  function drawHeatmap(buckets) {
    const c = $('#heatCanvas'); const ctx = c.getContext('2d');
    const w = c.width, h = c.height;
    ctx.clearRect(0, 0, w, h);
    if (!buckets || !buckets.length) return;
    const rows = 20;
    const cols = buckets.length;
    const cw = w / cols;
    const ch = h / rows;
    // find max count per cell
    let maxCount = 1;
    const cells = [];
    for (const b of buckets) {
      const latencies = b.latencies || [];
      // we don't have raw per-bucket samples in summary; use p99/avg to approximate distribution
      // Reconstruct approximate: bucket has count and p99/avg; create a simple column gradient by count intensity
      cells.push(b);
    }
    // Draw each time column: vertical gradient from bottom (low latency) to top (high), intensity by count
    buckets.forEach((b, ci) => {
      const x = ci * cw;
      const intensity = Math.min(1, b.count / (Math.max(1, ...buckets.map((x) => x.count))));
      // column background intensity
      const g = ctx.createLinearGradient(x, h, x, 0);
      g.addColorStop(0, `rgba(255,87,34,${0.05 + intensity * 0.15})`);
      g.addColorStop(1, `rgba(255,23,68,${0.05 + intensity * 0.1})`);
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, cw - 1, h);
      // p99 marker
      if (b.p99) {
        const maxY = Math.max(...buckets.map((x) => x.p99 || 1));
        const y = h - (b.p99 / maxY) * (h - 10);
        ctx.fillStyle = '#ffca28';
        ctx.fillRect(x, y, Math.max(1, cw - 1), 2);
      }
      // error indicator
      if (b.errors > 0) {
        ctx.fillStyle = 'rgba(255,23,68,0.6)';
        ctx.fillRect(x, 0, Math.max(1, cw - 1), 4);
      }
    });
  }

  function renderBuckets(buckets) {
    const el = $('#buckets');
    el.innerHTML = buckets.map((b) => `<div class="bucket"><div>t=${b.sec}s</div><div>n=${b.count}</div><div>p99=${num(b.p99)}</div><div>e=${b.errors}</div></div>`).join('');
  }

  function renderRamp(data) {
    $('#rampSection').hidden = false;
    const knee = data.knee;
    $('#kneeInfo').textContent = knee
      ? `Knee detected at ${knee.vus} VUs (${knee.rps.toFixed(1)} RPS) — reason: ${knee.reason}, p99 ${knee.p99.toFixed(1)}ms`
      : 'No knee detected within tested range';
    const c = $('#rampCanvas'); const ctx = c.getContext('2d');
    const w = c.width, h = c.height;
    ctx.clearRect(0, 0, w, h);
    if (!data.stages || !data.stages.length) return;
    const stages = data.stages;
    const maxVus = Math.max(...stages.map((s) => s.vus));
    const maxP99 = Math.max(...stages.map((s) => s.p99), 1);
    const maxRps = Math.max(...stages.map((s) => s.rps), 1);
    // axes
    ctx.strokeStyle = 'rgba(255,120,60,0.2)'; ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) { const y = (h / 5) * i; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    // p99 line
    ctx.strokeStyle = '#ffca28'; ctx.lineWidth = 2; ctx.beginPath();
    stages.forEach((s, i) => {
      const x = (s.vus / maxVus) * (w - 40) + 20;
      const y = h - (s.p99 / maxP99) * (h - 20) - 10;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    // rps line
    ctx.strokeStyle = '#ff5722'; ctx.lineWidth = 2; ctx.beginPath();
    stages.forEach((s, i) => {
      const x = (s.vus / maxVus) * (w - 40) + 20;
      const y = h - (s.rps / maxRps) * (h - 20) - 10;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    // knee marker
    if (knee) {
      const ks = stages.find((s) => s.vus === knee.vus);
      if (ks) {
        const x = (ks.vus / maxVus) * (w - 40) + 20;
        const y = h - (ks.p99 / maxP99) * (h - 20) - 10;
        ctx.fillStyle = '#ff1744'; ctx.shadowColor = '#ff1744'; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
      }
    }
    // legend
    ctx.fillStyle = '#ffca28'; ctx.font = '11px monospace'; ctx.fillText('p99 (ms)', 8, 14);
    ctx.fillStyle = '#ff5722'; ctx.fillText('RPS', 8, 28);
  }

  $('#runFixed').addEventListener('click', runFixed);
  $('#runRamp').addEventListener('click', runRamp);
  setStatus('ready');
})();
