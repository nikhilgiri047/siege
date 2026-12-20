# siege

> **Most load testers show you the number. Siege shows you the honest number.**

Offline adaptive HTTP load tester: coordinated-omission-corrected percentiles, knee detection, and latency heatmaps. Zero dependencies. Runs entirely offline.

**Who it's for:** front-end engineers testing page load performance, QA engineers running regression load tests, and teams who need accurate percentile data before shipping.

<p align="center">
  <a href="https://github.com/nikhilgiri047/siege/actions/workflows/ci.yml"><img src="https://github.com/nikhilgiri047/siege/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://github.com/nikhilgiri047/siege/releases"><img src="https://img.shields.io/github/v/release/nikhilgiri047/siege?color=7c3aed&label=release" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e.svg" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runtime-Node.js%2018%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <img src="https://img.shields.io/badge/dependencies-zero-0ea5e9" alt="Zero dependencies" />
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" alt="Siege dashboard: latency heatmap, knee detection, and percentile charts" width="100%" />
</p>

### The 3 corrections

Run siege on your HTTP endpoint and receive:

- **Coordinated-omission correction** — honest percentiles accounting for measurement bias
- **Knee detection** — find where latency starts to degrade
- **Latency heatmaps** — visualize latency over time

### What you'll get

Load test your endpoint and receive:

- **Coordinated-omission-corrected percentiles** — p50 through p999, accounting for measurement bias
- **Adaptive knee detection** — automatic concurrency limit where latency degrades
- **Latency heatmaps** — visualize latency distribution over time
- **CLI one-shot mode** — run with virtual users and duration
- **Local dashboard** — live load controls and real-time charts
- **Light and dark themes** and 360px layout
- **Strict CSP** — no network calls, no telemetry
- **Zero runtime dependencies**

## Contents

- [Why siege?](#why-siege)
- [Key features](#key-features)
- [Quick start](#quick-start)
- [Example output](#example-output)
- [The 3 corrections](#the-3-corrections)
- [How it works](#how-it-works)
- [API](#api)
- [Dashboard](#dashboard)
- [Limitations](#limitations)
- [Documentation](#documentation)
- [FAQ](#faq)
- [Getting help](#getting-help)
- [Contributing](#contributing)
- [License](#license)
- [Roadmap](#roadmap)

## Why siege?

Most load testers report inflated percentiles because they ignore coordinated omission. Siege corrects for it, finds the knee where latency starts to degrade, and gives you numbers you can trust — plus a live view of the load curve.

| | Siege | Typical alternative |
| --- | :---: | :---: |
| Coordinated-omission correction | Yes | Rarely |
| Automatic knee detection | Yes | Manual charts |
| Offline with zero dependencies | Yes | Installer or cloud |
| Latency heatmap over time | Yes | Text summary only |

## Key features

- Coordinated-omission-corrected percentiles (p50-p999)
- Adaptive knee detection for concurrency limits
- Latency heatmaps over time
- CLI one-shot mode: run --url with virtual users and duration
- Local dashboard with live load controls
- Light and dark themes, 360px layout, strict CSP

## Quick start

**Requirements:** Node.js 18+. Zero runtime dependencies.

1. Install:

   ```bash
   npm install
   ```

2. Run a load test:

   ```bash
   node src/cli.js run --url http://127.0.0.1:8000 --vus 20 --duration 5000
   ```

3. Start the dashboard:

   ```bash
   node src/cli.js serve --port 8050
   ```

   A local server starts on port 8050 with load testing controls and a latency heatmap.

## Example output

```
Siege v1.0.0
Target: http://127.0.0.1:8000
Virtual users: 20
Duration: 5s

Results:
  Requests: 12,450
  Throughput: 2,490 req/s
  Error rate: 0.2%

Percentiles (coordinated-omission corrected):
  p50:  2.1 ms
  p95:  8.4 ms
  p99:  15.2 ms
  p999: 34.1 ms

Knee detection:
  Knee at: 15 concurrent users
  Latency at knee: 8.4 ms
  Recommendation: limit concurrency to 15
```

## The 3 corrections

**Coordinated-omission correction** — honest percentiles accounting for measurement bias. Most tools report inflated percentiles because they ignore coordinated omission. Siege corrects for it.

**Knee detection** — find where latency starts to degrade. Adaptive detection finds the concurrency limit where latency starts to climb.

**Latency heatmaps** — visualize latency distribution over time. See latency patterns across the load test duration.

## How it works

The analysis is deterministic and explainable. Core building blocks:

- Coordinated-omission correction (Gil Tene)
- Knee detection on latency vs load
- Percentile estimation from histograms
- Latency heatmap generation

Every result is computed locally. No cloud calls, no telemetry, no hidden heuristics.

## API

```js
import { runLoadTest, getPercentiles, detectKnee, getHeatmap } from 'siege';

const result = runLoadTest({ url: 'http://localhost:8000', vus: 20, duration: 5000 });
console.log(result.requests, result.throughput, result.errorRate);

const percentiles = getPercentiles(result.latencies);
console.log(percentiles.p50, percentiles.p95, percentiles.p99, percentiles.p999);

const knee = detectKnee(result.latencies, result.concurrency);
console.log(knee.concurrency, knee.latency);

const heatmap = getHeatmap(result.latencies);
console.log(heatmap.buckets, heatmap.maxLatency);
```

Advanced helpers are available on the same instance: `getHistogram, getCorrectedPercentiles, getLoadCurve, getErrorRate`.

## Dashboard

The local dashboard (`ui/dashboard.html`) shows load testing controls and a latency heatmap. It supports light and dark themes. It runs fully offline: no CDNs, no network calls.

## Limitations

- Input must be an HTTP endpoint.
- Coordinated-omission correction assumes constant request rate; variable rates are not modeled.
- Knee detection uses heuristic thresholds; custom thresholds are not supported.
- The dashboard shows sample data; run your own load test to see real numbers.

## Documentation

- [PRIOR_ART.md](PRIOR_ART.md) — prior art and where this project adds value
- [SECURITY.md](SECURITY.md) — how to report a vulnerability
- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup and pull request rules
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards

## FAQ

**Does it run in a browser?** The dashboard is plain HTML/CSS/JS and works offline. The siege engine runs on Node.js.

**Can I use it in CI?** Yes. Call the API functions in a Node script and fail the build on percentiles above threshold.

**Does it send data anywhere?** No. All computation runs on your machine.

**Why not just use k6?** k6 requires an installer or cloud. Siege runs with zero dependencies and corrects for coordinated omission.

## Getting help

- Open an [issue](https://github.com/nikhilgiri047/siege/issues) for bugs or feature requests.
- Start a [discussion](https://github.com/nikhilgiri047/siege/discussions) for questions.
- See [SECURITY.md](SECURITY.md) to report a vulnerability privately.

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, run the test suite, and keep changes focused.

```bash
npm install
npm test
```

## License

MIT &copy; [nikhilgiri047](https://github.com/nikhilgiri047/siege). See [LICENSE](LICENSE). This project is free to use, modify, and distribute.

## Roadmap

- [ ] GitHub Action for CI load testing
- [ ] More load patterns (ramp, spike, soak)
- [ ] VS Code extension with inline results
- [ ] More percentile algorithms (HDR, t-digest)

## Star this repo

If siege helps you test your HTTP endpoints, please star the repo. It helps others discover the project.

## Star history

<p align="center">
  <a href="https://star-history.com/#nikhilgiri047/siege&Date"><img src="https://api.star-history.com/svg?repos=nikhilgiri047/siege&type=Date" alt="Star history chart" width="600" /></a>
</p>
