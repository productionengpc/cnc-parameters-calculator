# Changelog

All notable changes to **CNC Parameters Calculator** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed
- Renamed project, Rust crate, UI header, and repository to **CNC Parameters Calculator** (`cnc-parameters-calculator`).

## [3.0.0] - 2026-12-21

### Added
- **Milling Physics Engine (`src/core/milling.rs`)**: Spindle RPM/feed calculation, Radial Chip Thinning Factor (RCTF), Feed-to-RPM back-calculation, specific cutting force ($k_c$), power/torque, cantilever beam deflection, MRR, surface finish scallop height ($R_a$), Taylor tool life, and G-code generation.
- **Drilling & Pecking Engine (`src/core/drilling.rs`)**: Substrate multipliers, point tip breakout length, automated G81/G73/G83 cycle selection, progressive pecking schedules, thrust force, and torque.
- **Rigid Tapping Engine (`src/core/tapping.rs`)**: Metric (M3–M16) and Imperial UNC (4-40 to 1/2-13) tap databases with synchronous feed and tap drill sizing.
- **Lathe Turning Engine (`src/core/lathe.rs`)**: Tormach 15L Slant-PRO OD turning, ID boring, facing, parting/grooving, and G76 threading cycles.
- **4th Axis Rotary Engine (`src/core/rotary.rs`)**: Degrees-per-minute feed rate conversion.
- **Tool Advisor & Inventory (`src/core/advisor.rs`, `src/core/inventory.rs`)**: Cutting recipe recommendations and JSON tool library persistence in `tools/`.
- **Embedded HTTP Server & Web UI (`src/server/`, `static/`)**: Multi-threaded `std::net::TcpListener` REST API and standalone desktop launcher.
- **Interactive Terminal CLI (`src/cli/`)**: Terminal interface for running calculations and managing tools.
- **Integration Tests (`tests/integration_tests.rs`)**: Automated verification suite for physics formulas and data models.
- **Version Control Setup**: Added `.gitattributes` for consistent line endings and `CHANGELOG.md` for release tracking.
