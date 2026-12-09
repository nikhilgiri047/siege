# Siege — Adaptive HTTP Load Tester

Offline-first HTTP load tester with coordinated-omission-corrected percentiles,
adaptive knee detection, and latency heatmaps. Zero runtime dependencies.

## Run

```bash
npm install  # (no deps)
node src/cli.js serve --port 8050
# open http://127.0.0.1:8050
```

CLI one-shot:
```bash
node src/cli.js run --url http://localhost:3000/health --vus 20 --duration 10000
```

## Tests
```bash
npm test
```

## World-first capability
Adaptive knee detection combined with coordinated-omission-corrected latency
percentiles and a time×latency heatmap, all computed locally with no cloud.
EOF
echo written