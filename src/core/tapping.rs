use serde::{Deserialize, Serialize};
use super::milling::IN_TO_MM;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TapDef {
    pub name: &'static str,
    pub pitch_mm: f64,
    pub drill_size: &'static str,
    pub is_metric: bool,
}

pub const METRIC_TAPS: &[TapDef] = &[
    TapDef { name: "M3x0.5", pitch_mm: 0.5, drill_size: "2.5 mm", is_metric: true },
    TapDef { name: "M4x0.7", pitch_mm: 0.7, drill_size: "3.3 mm", is_metric: true },
    TapDef { name: "M5x0.8", pitch_mm: 0.8, drill_size: "4.2 mm", is_metric: true },
    TapDef { name: "M6x1.0", pitch_mm: 1.0, drill_size: "5.0 mm", is_metric: true },
    TapDef { name: "M8x1.25", pitch_mm: 1.25, drill_size: "6.8 mm", is_metric: true },
    TapDef { name: "M10x1.5", pitch_mm: 1.5, drill_size: "8.5 mm", is_metric: true },
    TapDef { name: "M12x1.75", pitch_mm: 1.75, drill_size: "10.2 mm", is_metric: true },
    TapDef { name: "M16x2.0", pitch_mm: 2.0, drill_size: "14.0 mm", is_metric: true },
];

pub const IMPERIAL_TAPS: &[TapDef] = &[
    TapDef { name: "4-40 UNC", pitch_mm: 0.025 * IN_TO_MM, drill_size: "#43 (0.089\")", is_metric: false },
    TapDef { name: "6-32 UNC", pitch_mm: 0.03125 * IN_TO_MM, drill_size: "#36 (0.1065\")", is_metric: false },
    TapDef { name: "8-32 UNC", pitch_mm: 0.03125 * IN_TO_MM, drill_size: "#29 (0.136\")", is_metric: false },
    TapDef { name: "10-24 UNC", pitch_mm: 0.04167 * IN_TO_MM, drill_size: "#25 (0.1495\")", is_metric: false },
    TapDef { name: "1/4-20 UNC", pitch_mm: 0.050 * IN_TO_MM, drill_size: "#7 (0.201\")", is_metric: false },
    TapDef { name: "5/16-18 UNC", pitch_mm: 0.05556 * IN_TO_MM, drill_size: "F (0.257\")", is_metric: false },
    TapDef { name: "3/8-16 UNC", pitch_mm: 0.0625 * IN_TO_MM, drill_size: "5/16\" (0.3125\")", is_metric: false },
    TapDef { name: "1/2-13 UNC", pitch_mm: 0.07692 * IN_TO_MM, drill_size: "27/64\" (0.4219\")", is_metric: false },
];

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TappingInput {
    pub tap_name: String,
    pub rpm: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TappingOutput {
    pub tap_name: String,
    pub rpm: f64,
    pub pitch_mm: f64,
    pub pitch_in: f64,
    pub feed_mmpm: f64,
    pub feed_ipm: f64,
    pub tap_drill: &'static str,
    pub peck_depth_mm: f64,
    pub peck_depth_in: f64,
}

pub fn calculate_tapping(input: &TappingInput) -> Option<TappingOutput> {
    let tap = METRIC_TAPS
        .iter()
        .chain(IMPERIAL_TAPS.iter())
        .find(|t| t.name.eq_ignore_ascii_case(&input.tap_name))
        .or_else(|| METRIC_TAPS.first())?;

    let rpm = input.rpm.max(10.0);
    let feed_mmpm = rpm * tap.pitch_mm;
    let peck_depth_mm = tap.pitch_mm * 3.0;

    Some(TappingOutput {
        tap_name: tap.name.to_string(),
        rpm,
        pitch_mm: tap.pitch_mm,
        pitch_in: tap.pitch_mm / IN_TO_MM,
        feed_mmpm,
        feed_ipm: feed_mmpm / IN_TO_MM,
        tap_drill: tap.drill_size,
        peck_depth_mm,
        peck_depth_in: peck_depth_mm / IN_TO_MM,
    })
}

