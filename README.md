# 🦀 Speeds & Feeds AJAY — Rust Edition

A high-performance CNC Machining, Milling, Drilling, Tapping, Lathe Turning & Physics Engine written in **pure Rust**.

---

## 🌟 Key Features

1. **High-Performance Milling Physics Engine (`src/core/milling.rs`)**:
   - Spindle RPM and table feed rate calculations with machine RPM limits.
   - Radial Chip Thinning Factor (RCTF) compensation for light radial stepovers ($WOC < 50\%$).
   - Feed $\to$ RPM back-calculation mode.
   - Specific cutting force ($k_c$), Spindle Power (kW & HP), and Spindle Torque ($N\cdot m$ & $ft\cdot lb$).
   - Cantilever beam tool deflection ($\delta = \frac{F_c \cdot L^3}{3 \cdot E \cdot I}$) with warnings for $L/D > 4$ and deflection $> 10\mu m$.
   - Material Removal Rate (MRR) in $cm^3/min$ and $in^3/min$.
   - Surface finish theoretical scallop height ($R_a$ in $\mu m$ and $\mu in$).
   - Taylor tool life estimation ($V \cdot T^n = C$).
   - Clean, ready-to-run G-code generator.

2. **Dedicated Drilling & Pecking Engine (`src/core/drilling.rs`)**:
   - Substrate multipliers for HSS, Cobalt, Carbide, and Indexable Inserts.
   - Point tip breakout length calculation for $118^\circ$ and $135^\circ$ drill angles.
   - Automated cycle selection: **G81** (standard), **G73** (high-speed chip break), **G83** (deep hole full retract pecking).
   - Progressive pecking schedule ($Q_1$, $Q_{sub}$, $Q_{min}$).
   - Thrust force and drilling torque estimation.

3. **Rigid Tapping Engine (`src/core/tapping.rs`)**:
   - Complete Metric tap database (**M3x0.5** through **M16x2.0**).
   - Complete Imperial UNC tap database (**4-40** through **1/2-13**).
   - Synchronous feed rate ($V_f = RPM \times Pitch$) and pre-drill tap sizes.

4. **Tormach 15L Slant-PRO Lathe Turning (`src/core/lathe.rs`)**:
   - Operations: OD Turning, ID Boring, Facing, Parting/Grooving, and Threading.
   - Spindle speed clamping to machine range ($75 - 3,000$ RPM).
   - Facing cycle time and pass counter.
   - Two-line **G76** threading cycle generator.

5. **Tool Advisor (`src/core/advisor.rs`)**:
   - Automated cutting recipes for Adaptive HSM / Trochoidal, Roughing, Slotting, Finishing, and Facing.

6. **Tool Inventory Manager (`src/core/inventory.rs`)**:
   - JSON tool library management with automatic disk sync in `tools/`.

7. **Embedded Web Server & Desktop GUI (`src/server/`)**:
   - Built-in multi-threaded HTTP server using standard library `std::net::TcpListener` (0 external network dependencies).
   - Full REST API endpoints (`/api/calculate/...`, `/api/materials`, `/api/tools`).
   - Automatically launches in standalone desktop app window mode.

8. **Interactive Terminal CLI (`src/cli/`)**:
   - Interactive terminal menu for running calculations, browsing materials, and managing tools without opening a browser.

---

## 🚀 How to Run

### 1. Run Desktop Web Application (Default)
```bash
cargo run
```
This compiles the Rust binary, starts the embedded server at `http://127.0.0.1:8080`, and automatically launches the dedicated desktop application window.

Custom port:
```bash
cargo run -- --port 9000
```

Headless / Server-only mode (without auto-launching browser):
```bash
cargo run -- --no-browser
```

### 2. Run Interactive Terminal CLI
```bash
cargo run -- --cli
```
Opens the interactive terminal menu to run calculations directly from the command line.

### 3. Run Test Suite
```bash
cargo test
```
Executes all unit tests verifying the physics calculations, formulas, and data models.

---

## 📁 Project Structure

```
speeds_and_feeds_rust/
├── Cargo.toml                  # Cargo configuration & dependencies (serde, serde_json)
├── README.md                   # Complete documentation
├── src/
│   ├── lib.rs                  # Library crate root (exports core, server, cli)
│   ├── main.rs                 # Application entry point & CLI argument parser
│   ├── core/                   # Pure Rust calculation engines
│   │   ├── mod.rs
│   │   ├── materials.rs        # Materials, kc, SFM curves, Tool #9 benchmarks
│   │   ├── milling.rs          # Milling RPM, feed, deflection, power, G-code
│   │   ├── drilling.rs         # Drilling, tip length, pecking schedules (G81/G73/G83)
│   │   ├── tapping.rs          # Metric & Imperial rigid tapping tables
│   │   ├── rotary.rs           # 4th axis degrees per minute conversion
│   │   ├── lathe.rs            # Tormach 15L turning, facing, G76 threading
│   │   ├── advisor.rs          # Tool advisor recipe generator
│   │   └── inventory.rs        # Tool JSON serialization & tools/ folder sync
│   ├── server/                 # Embedded HTTP server & REST API
│   │   ├── mod.rs
│   │   ├── http.rs             # Multi-threaded standard library HTTP server
│   │   └── api.rs              # REST API handlers for JSON requests
│   └── cli/                    # Interactive terminal interface
│       ├── mod.rs
│       └── interactive.rs      # Interactive CLI prompts & ASCII readouts
├── static/                     # Web UI assets (HTML, CSS, JS, icons)
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── logo.png
│   └── app.ico
├── tools/                      # Tool inventory JSON files
│   ├── 10mm_aluminum_3flute.json
│   ├── 1_4in_steel_4flute.json
│   └── 6mm_carbide_2flute.json
└── tests/
    └── integration_tests.rs    # Comprehensive unit tests
```

---

## 🔌 REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/calculate/milling` | Calculate milling speeds, feeds, deflection, power, G-code |
| `POST` | `/api/calculate/drilling` | Calculate drill speeds, feeds, pecking schedule (G81/G73/G83) |
| `POST` | `/api/calculate/tapping` | Calculate synchronous tapping feed & tap drill size |
| `POST` | `/api/calculate/rotary` | Calculate 4th axis degree per minute feed |
| `POST` | `/api/calculate/lathe` | Calculate lathe turning, facing passes, G76 threading |
| `POST` | `/api/calculate/advisor` | Get cutting recipe recommendation |
| `GET` | `/api/materials` | Get list of all materials and cutting parameters |
| `GET` | `/api/tools` | Load all tools from `tools/` directory |
| `POST` | `/api/tools` | Save or update tool in `tools/` directory |
| `DELETE` | `/api/tools/{name}` | Delete tool from `tools/` directory |

