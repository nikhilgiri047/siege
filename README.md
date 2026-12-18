# Siege

![tests](https://img.shields.io/badge/tests-?%20passing-brightgreen)
![runtime deps](https://img.shields.io/badge/runtime%20deps-0-blue)
![network](https://img.shields.io/badge/network-offline-lightgrey)
![license](https://img.shields.io/badge/license-MIT-green)

Adaptive HTTP load tester.

One Node process. Zero runtime dependencies. Zero network calls.

## What it does

Offline-first HTTP load tester with coordinated-omission-corrected percentiles, adaptive knee detection, and latency heatmaps. Zero runtime dependencies.

## Quick start

```bash
npm install  # (no deps)
node src/cli.js serve --port 8050
# open http://127.0.0.1:8050
```

## Key features

- Coordinated-omission-corrected percentiles
- Adaptive knee detection
- Latency heatmaps
- CLI one-shot mode
- Light and dark themes, 360px layout, strict CSP

## Why it matters

## Contributing
See CONTRIBUTING.md.

Most load testers report inflated percentiles because they ignore coordinated omission. Siege corrects for this and detects the knee where latency starts to degrade.

## License

MIT
