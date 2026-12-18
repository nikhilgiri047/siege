# Siege

Adaptive HTTP load tester. Built for frontend and QA engineers who need accurate percentiles without inflated numbers.

![tests](https://img.shields.io/badge/tests-4%20passing-brightgreen)
![runtime deps](https://img.shields.io/badge/runtime%20deps-0-blue)
![network](https://img.shields.io/badge/network-offline-lightgrey)
![license](https://img.shields.io/badge/license-MIT-green)

Adaptive HTTP load tester. Built for frontend and QA engineers who need accurate percentiles without inflated numbers.

## Quick start

```bash
npm install  # (no deps)
node src/cli.js serve --port 8050
# open http://127.0.0.1:8050
```

Expected: a local server starts on port 8050 with load testing controls.

## Why it exists

Most load testers report inflated percentiles because they ignore coordinated omission. Siege corrects for this and detects the knee where latency starts to degrade — giving you accurate numbers you can trust.

## Who it's for

- Frontend engineers testing page load performance
- QA engineers running regression load tests
- Teams who need accurate percentile data before shipping
- Anyone who needs adaptive knee detection in load testing

## Key features

- Coordinated-omission-corrected percentiles
- Adaptive knee detection
- Latency heatmaps
- CLI one-shot mode
- Light and dark themes, 360px layout, strict CSP

## Badges

![tests](https://img.shields.io/badge/tests-4%20passing-brightgreen)
![runtime deps](https://img.shields.io/badge/runtime%20deps-0-blue)
![network](https://img.shields.io/badge/network-offline-lightgrey)
![license](https://img.shields.io/badge/license-MIT-green)

## Documentation

- `docs/` — load testing guide, knee detection method

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Security

See [SECURITY.md](SECURITY.md).


## Star History

[![Star History Chart](https://api.star-history.com/svg?repos=nikhilgiri047/siege&type=Date)](https://star-history.com/#nikhilgiri047/siege&Date)

## License

MIT