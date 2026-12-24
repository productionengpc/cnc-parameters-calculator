# CNC Parameters Calculator

A high-performance, zero-bloat **CNC Machining & Cutting Physics Calculator** written in **pure Rust** (`cnc_parameters_calculator` v3.0.0) for **Milling**, **Drilling & Pecking**, **Rigid Tapping**, **Lathe Turning**, **4th-Axis Rotary**, and **Tool Library Management**.

Runs completely offline with a built-in multi-threaded HTTP server (`std::net::TcpListener`, zero external web framework dependencies), a desktop web app interface, a JSON REST API, and an interactive terminal CLI.

---

## Key Capabilities

| Module | Source | What It Calculates |
|---|---|---|
| **Milling Physics** | `src/core/milling.rs` | Spindle RPM (clamped to machine limits), table feed rate, Radial Chip Thinning Factor (**RCTF**) for $WOC < 50\%$, Feed → RPM back-calculation, specific cutting force ($k_c$), spindle power ($\text{kW}$ / $\text{HP}$) & torque ($\text{N}\cdot\text{m}$ / $\text{ft}\cdot\text{lb}$), cantilever beam tool deflection ($\delta = \frac{F_c L^3}{3 E I}$) with $L/D > 4$ & $\delta > 10\,\mu\text{m}$ warnings, MRR ($\text{cm}^3/\text{min}$ & $\text{in}^3/\text{min}$), theoretical surface scallop height ($R_a$), Taylor tool life ($V T^n = C$), and ready-to-run G-code. |
| **Drilling & Pecking** | `src/core/drilling.rs` | Tool substrate multipliers (HSS, Cobalt, Carbide, Indexable Inserts), point-tip breakout length ($118^\circ$ and $135^\circ$), automatic canned cycle selection (**G81** standard, **G73** chip-break, **G83** deep-hole full retract), progressive pecking schedule ($Q_1$, $Q_{\text{sub}}$, $Q_{\text{min}}$), thrust force, and drilling torque. |
| **Rigid Tapping** | `src/core/tapping.rs` | Complete **Metric** (**M3×0.5** – **M16×2.0**) and **Imperial UNC** (**4-40** – **1/2-13**) tap tables, synchronous feed rate ($V_f = \text{RPM} \times \text{Pitch}$), and recommended pre-drill tap sizes. |
| **Lathe Turning (Tormach 15L Slant-PRO)** | `src/core/lathe.rs` | OD Turning, ID Boring, Facing (with pass counter & cycle time), Parting/Grooving, spindle speed clamping ($75\text{–}3{,}000\text{ RPM}$), and two-line **G76** threading cycle generation. |
| **4th-Axis Rotary** | `src/core/rotary.rs` | Linear feed rate to rotary degrees-per-minute ($\text{deg/min}$) conversion for 4th-axis indexing and simultaneous machining. |
| **Tool Advisor** | `src/core/advisor.rs` | Strategy-based cutting recipes for **Adaptive HSM / Trochoidal**, **Roughing**, **Slotting**, **Finishing**, and **Facing**. |
| **Materials Database** | `src/core/materials.rs` | 10 built-in engineering materials with $k_c$, SFM curves, and machining reference notes: **Aluminum**, **Mild Steel**, **Tool Steel**, **Stainless Steel**, **Brass**, **Delrin**, **Titanium**, **Hardened Steel**, **Wood**, and **Inconel**. |
| **Tool Inventory** | `src/core/inventory.rs` | Persistent JSON tool crib synced directly with the `tools/` directory (ships with sample metric and imperial carbide endmills). |
| **Embedded Web App & CLI** | `src/server/`, `src/cli/` | Multi-threaded stdlib HTTP server + REST API launching in a standalone browser app window (`1380×900`), plus a full interactive terminal CLI (`--cli`). |

---

## Requirements

- **Rust Toolchain:** `rustc` & `cargo` (Rust 2021 edition)
- **Crate Dependencies (`Cargo.toml`):** Only `serde` + `serde_json` (plus `winres` on Windows for app icon embedding)

---

## Quick Start

### Windows 1-Click Launchers
- **Desktop Web App:** Double-click `run_app.bat` (runs `target\release\cnc_parameters_calculator.exe` if built, otherwise builds & launches via `cargo run --release`).
- **Interactive Terminal CLI:** Double-click `run_cli.bat`.

### Running via Cargo

```bash
# 1. Start the embedded server (http://127.0.0.1:8080) & auto-open desktop app window
cargo run --release

# 2. Custom HTTP port
cargo run --release -- --port 9000

# 3. Headless / server-only mode (do not auto-launch browser)
cargo run --release -- --no-browser

# 4. Interactive terminal CLI mode
cargo run --release -- --cli

# 5. Show CLI usage help
cargo run -- --help
```

### Building a Standalone Release Binary

```bash
cargo build --release
# Output: target/release/cnc_parameters_calculator.exe (Windows)
```

### Running Tests

```bash
cargo test
```

Runs the full integration and physics verification suite in `tests/integration_tests.rs`.

---

## REST API Reference

When running in server mode (`http://127.0.0.1:8080` by default), all calculation engines and tool crib operations are exposed over JSON HTTP endpoints:

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/calculate/milling` | Compute milling RPM, feed, RCTF, deflection, power/torque, MRR, $R_a$, tool life & G-code |
| `POST` | `/api/calculate/drilling` | Compute drill RPM, feed, tip breakout, pecking schedule (`G81`/`G73`/`G83`), thrust & torque |
| `POST` | `/api/calculate/tapping` | Compute rigid tapping synchronous feed and pre-drill size (Metric / UNC) |
| `POST` | `/api/calculate/rotary` | Convert linear surface feed to 4th-axis degrees per minute |
| `POST` | `/api/calculate/lathe` | Compute OD/ID turning, facing passes/time, parting, and two-line `G76` threading |
| `POST` | `/api/calculate/advisor` | Generate recommended cutting parameters by strategy (Adaptive HSM, Roughing, Slotting, Finishing, Facing) |
| `GET` | `/api/materials` | List all 10 built-in materials and cutting definitions |
| `GET` | `/api/materials/{key}` | Fetch detailed material definition and machining reference notes |
| `GET` | `/api/tools` | Load all saved tools from `tools/` |
| `POST` | `/api/tools` | Create or update a tool JSON file in `tools/` |
| `DELETE` | `/api/tools/{name}` | Remove a tool from `tools/` |

---

## Project Structure

```text
cnc-parameters-calculator/
├── Cargo.toml                  # Crate manifest (v3.0.0, serde + serde_json + winres)
├── build.rs                    # Windows resource / icon embedding build script
├── run_app.bat                 # Windows launcher for Desktop Web App mode
├── run_cli.bat                 # Windows launcher for Interactive CLI mode
├── SpeedsAndFeedsPro.cs        # Legacy C# Windows tray/app launcher wrapper
├── CHANGELOG.md                # Release history
├── src/
│   ├── lib.rs                  # Library root exporting core, server, and cli
│   ├── main.rs                 # Entry point, CLI flag parser & app-window launcher
│   ├── core/                   # Pure Rust physics & machining engines
│   │   ├── materials.rs        # 10-material database, kc, SFM curves & reference data
│   │   ├── milling.rs          # Milling physics, RCTF, deflection, power, MRR, Ra & G-code
│   │   ├── drilling.rs         # Drilling, tip length, G81/G73/G83 pecking & thrust/torque
│   │   ├── tapping.rs          # Metric & UNC rigid tapping database
│   │   ├── lathe.rs            # Tormach 15L turning, facing, parting & G76 threading
│   │   ├── rotary.rs           # 4th-axis rotary feed rate conversion
│   │   ├── advisor.rs          # Cutting strategy recipe advisor
│   │   └── inventory.rs        # Tool JSON persistence in tools/
│   ├── server/
│   │   ├── http.rs             # Multi-threaded std::net::TcpListener HTTP server
│   │   └── api.rs              # JSON REST API router & handlers
│   └── cli/
│       └── interactive.rs      # Interactive terminal menus & formatted readouts
├── static/                     # Frontend Web UI (index.html, styles.css, app.js, logo.png, app.ico)
├── tools/                      # Saved JSON tool library (sample 6mm, 10mm & 1/4" endmills)
└── tests/
    └── integration_tests.rs    # Automated physics & formula verification tests
```

---

## Safety Disclaimer

Calculated speeds, feeds, pecking cycles, and generated G-code are engineering estimates. Always verify tool clearances, workholding rigidity, machine spindle limits, coolant strategy, and single-block dry runs before cutting metal.

See [CHANGELOG.md](CHANGELOG.md) for version history.
