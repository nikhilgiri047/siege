<div align="center">
  <img src="docs/banner.svg" alt="Siege banner" width="100%" />
</div>

<p align="center">
  <a href="https://github.com/nikhilgiri047/siege/actions/workflows/ci.yml"><img src="https://github.com/nikhilgiri047/siege/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://github.com/nikhilgiri047/siege/releases"><img src="https://img.shields.io/github/v/release/nikhilgiri047/siege?color=7c3aed&label=release" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-22c55e.svg" alt="MIT license" /></a>
  <img src="https://img.shields.io/badge/runtime-Node.js%2018%2B-339933?logo=node.js&logoColor=white" alt="Node.js 18+" />
  <a href="https://github.com/nikhilgiri047/siege/stargazers"><img src="https://img.shields.io/github/stars/nikhilgiri047/siege?style=social" alt="GitHub stars" /></a>
</p>

<h3 align="center">Adaptive HTTP load testing with honest percentiles and automatic knee detection.</h3>

<p align="center">Offline adaptive HTTP load tester: coordinated-omission-corrected percentiles, knee detection, and latency heatmaps.</p>

<p align="center">
  <a href="#quick-start"><strong>Quick start</strong></a> &middot;
  <a href="#key-features"><strong>Features</strong></a> &middot;
  <a href="#how-it-works"><strong>How it works</strong></a> &middot;
  <a href="https://github.com/nikhilgiri047/siege/discussions"><strong>Discussions</strong></a>
</p>

<p align="center">
  <img src="docs/screenshots/overview.png" alt="Siege dashboard" width="100%" />
</p>

## Why Siege?

Most load testers report inflated percentiles because they ignore coordinated omission. Siege corrects for it, finds the knee where latency starts to degrade, and gives you numbers you can trust — plus a live view of the load curve.

| | Siege | Typical alternative |
| --- | :---: | :---: |
| Coordinated-omission correction | Yes | Rarely |
| Automatic knee detection | Yes | Manual charts |
| Offline with zero dependencies | Yes | Installer or cloud |

## Who it's for

- Front-end engineers testing page load performance
- QA engineers running regression load tests
- Teams who need accurate percentile data before shipping

## Key features

- Coordinated-omission-corrected percentiles (p50-p999)
- Adaptive knee detection for concurrency limits
- Latency heatmaps over time
- CLI one-shot mode: run --url with virtual users and duration
- Local dashboard with live load controls
- Light and dark themes, 360px layout, strict CSP

## Quick start

**Requirements:** Node.js 18+. Zero runtime dependencies.

```bash
npm install
node src/cli.js serve --port 8050
# open http://127.0.0.1:8050
```

A local server starts with load testing controls and a latency heatmap.

## Usage

```bash
node src/cli.js run --url http://127.0.0.1:8000 --vus 20 --duration 5000
npm test
```

## How it works

The analysis is deterministic and explainable. Core building blocks:

- Coordinated-omission correction (Gil Tene)
- Knee detection on latency vs load
- Percentile estimation from histograms

Every result is computed locally. No cloud calls, no telemetry, no hidden heuristics.

## Documentation

- [PRIOR_ART.md](PRIOR_ART.md) — prior art and where this project adds value
- [SECURITY.md](SECURITY.md) — how to report a vulnerability
- [CONTRIBUTING.md](CONTRIBUTING.md) — development setup and pull request rules
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, run the test suite, and keep changes focused.

## License

MIT &copy; [nikhilgiri047](https://github.com/nikhilgiri047/siege). See [LICENSE](LICENSE).
