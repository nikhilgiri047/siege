# Prior Art and Gap Analysis: Siege

Siege sits next to established tools in this space. This page describes what common
alternatives cover and where Siege adds value.

## Capability comparison

| Capability | Siege | Typical alternative |
| --- | :---: | :---: |
| Coordinated-omission correction | Yes | Rarely |
| Automatic knee detection | Yes | Manual charts |
| Offline with zero dependencies | Yes | Installer or cloud |

## The gap this project closes

Most load testers report inflated percentiles because they ignore coordinated omission. Siege corrects for it, finds the knee where latency starts to degrade, and gives you numbers you can trust — plus a live view of the load curve.

## What is intentionally out of scope

- No hosted service, user accounts, or cloud sync.
- No telemetry: all analysis runs locally on your machine.
- Input formats and languages are limited to those listed in the README.

## Status

This gap analysis is reviewed with each release. Comments and corrections are welcome in
[Discussions](https://github.com/nikhilgiri047/siege/discussions).
