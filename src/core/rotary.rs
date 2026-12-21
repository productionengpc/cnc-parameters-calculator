use serde::{Deserialize, Serialize};
use super::milling::IN_TO_MM;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RotaryInput {
    pub part_diameter_mm: f64,
    pub linear_feed_mmpm: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RotaryOutput {
    pub deg_per_min: f64,
    pub rotary_rpm: f64,
    pub rev_time_sec: f64,
    pub part_diameter_mm: f64,
    pub part_diameter_in: f64,
    pub linear_feed_mmpm: f64,
    pub linear_feed_ipm: f64,
}

pub fn calculate_rotary(input: &RotaryInput) -> RotaryOutput {
    let d_mm = input.part_diameter_mm.max(0.1);
    let feed_mm = input.linear_feed_mmpm.max(0.0);

    let deg_per_min = (feed_mm / (std::f64::consts::PI * d_mm)) * 360.0;
    let rotary_rpm = deg_per_min / 360.0;
    let rev_time_sec = if rotary_rpm > 0.0 { 60.0 / rotary_rpm } else { 0.0 };

    RotaryOutput {
        deg_per_min,
        rotary_rpm,
        rev_time_sec,
        part_diameter_mm: d_mm,
        part_diameter_in: d_mm / IN_TO_MM,
        linear_feed_mmpm: feed_mm,
        linear_feed_ipm: feed_mm / IN_TO_MM,
    }
}

