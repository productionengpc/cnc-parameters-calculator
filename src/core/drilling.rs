use serde::{Deserialize, Serialize};
use super::materials::{get_material, Coating, MaterialId};
use super::milling::{IN_TO_MM, SFM_TO_VC};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum DrillSubstrate {
    Hss,
    Cobalt,
    Carbide,
    Insert,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum HoleType {
    Blind,
    Through,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum DrillFeedScale {
    Conservative,
    Normal,
    Aggressive,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DrillingInput {
    pub material: MaterialId,
    pub substrate: DrillSubstrate,
    pub coating: Coating,
    pub point_angle_deg: f64,
    pub hole_type: HoleType,
    pub feed_scale: DrillFeedScale,
    pub diameter_mm: f64,
    pub depth_mm: f64,
    pub max_rpm: Option<f64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct DrillingOutput {
    pub rpm: f64,
    pub raw_rpm: f64,
    pub rpm_clamped: bool,
    pub feed_mmpm: f64,
    pub feed_ipm: f64,
    pub feed_per_rev_mm: f64,
    pub feed_per_rev_in: f64,
    pub vc_m_min: f64,
    pub sfm: f64,
    pub tip_length_mm: f64,
    pub tip_length_in: f64,
    pub total_travel_mm: f64,
    pub total_travel_in: f64,
    pub q1_peck_mm: f64,
    pub qsub_peck_mm: f64,
    pub qmin_peck_mm: f64,
    pub cycle_code: &'static str,
    pub thrust_force_n: f64,
    pub thrust_force_lbf: f64,
    pub torque_nm: f64,
    pub total_time_sec: f64,
    pub num_pecks: u32,
    pub ld_ratio: f64,
    pub warnings: Vec<String>,
}

pub fn calculate_drilling(input: &DrillingInput) -> DrillingOutput {
    let mat = get_material(input.material);
    let d_mm = if input.diameter_mm <= 0.0 { 8.0 } else { input.diameter_mm };
    let h_mm = if input.depth_mm <= 0.0 { 35.0 } else { input.depth_mm };
    let ld_ratio = h_mm / d_mm;

    let sub_mult = match input.substrate {
        DrillSubstrate::Hss => 1.0,
        DrillSubstrate::Cobalt => 1.25,
        DrillSubstrate::Carbide => 2.4,
        DrillSubstrate::Insert => 3.0,
    };
    let coating_mult = input.coating.speed_multiplier();

    let sfm_range = match input.substrate {
        DrillSubstrate::Carbide | DrillSubstrate::Insert => mat.sfm_carbide,
        DrillSubstrate::Cobalt => mat.sfm_cobalt,
        DrillSubstrate::Hss => mat.sfm_hss,
    };

    let sfm_rec = sfm_range.0 * 1.1 * sub_mult * coating_mult;
    let vc_m_min = sfm_rec * SFM_TO_VC;
    let max_rpm = input.max_rpm.unwrap_or(10000.0).max(100.0);
    let raw_rpm = (vc_m_min * 1000.0) / (std::f64::consts::PI * d_mm);
    let rpm_clamped = raw_rpm > max_rpm;
    let rpm_rec = raw_rpm.min(max_rpm).round();

    let scale_factor = match input.feed_scale {
        DrillFeedScale::Conservative => 0.8,
        DrillFeedScale::Normal => 1.0,
        DrillFeedScale::Aggressive => 1.2,
    };

    let mut f_rev_mm = 0.02 * d_mm.powf(0.65) * mat.drill_factor * scale_factor;
    if input.substrate == DrillSubstrate::Carbide {
        f_rev_mm *= 1.3;
    }

    let feed_mmpm = rpm_rec * f_rev_mm;

    // Drill point tip length: L_tip = (D / 2) / tan(angle / 2)
    let angle_deg = if input.point_angle_deg <= 0.0 { 135.0 } else { input.point_angle_deg };
    let angle_rad = (angle_deg / 2.0) * (std::f64::consts::PI / 180.0);
    let tip_len_mm = (d_mm / 2.0) / angle_rad.tan();

    let total_travel_mm = match input.hole_type {
        HoleType::Through => h_mm + tip_len_mm + 1.0,
        HoleType::Blind => h_mm,
    };

    let (q1_mm, qsub_mm, qmin_mm) = if ld_ratio < 3.0 {
        (h_mm, h_mm, (0.3 * d_mm).max(0.5))
    } else {
        (
            (1.5 * d_mm).min(0.5 * h_mm),
            (0.8 * d_mm).min(0.33 * h_mm),
            (0.3 * d_mm).max(0.5),
        )
    };

    let cycle_code = if ld_ratio > 5.0 {
        "G83 (Deep Hole Full Retract Pecking)"
    } else if ld_ratio > 3.0 {
        "G73 (High-Speed Chip Break Pecking)"
    } else {
        "G81 (Standard Drilling — Single Pass)"
    };

    let thrust_force_n = 0.55 * mat.kc * d_mm * f_rev_mm;
    let drill_torque_nm = (thrust_force_n * d_mm) / 4000.0;

    let num_pecks = if ld_ratio > 3.0 && qsub_mm > 0.0 {
        (h_mm / qsub_mm).ceil() as u32
    } else {
        1
    };
    let dwell_sec_per_peck = 0.2;
    let cut_time_min = if feed_mmpm > 0.0 { total_travel_mm / feed_mmpm } else { 0.0 };
    let total_time_sec = cut_time_min * 60.0 + (num_pecks as f64 * dwell_sec_per_peck);

    let mut warnings = Vec::new();
    if rpm_clamped {
        warnings.push(format!(
            "Spindle RPM capped at machine maximum limit ({:.0} RPM).",
            max_rpm
        ));
    }
    if ld_ratio > 6.0 {
        warnings.push(format!(
            "Deep hole ratio ({:.1}xD) — use Peck Drilling G83 with MQL or Flood Coolant to prevent chip packing!",
            ld_ratio
        ));
    }
    if input.hole_type == HoleType::Through {
        warnings.push(format!(
            "Through hole tip breakout distance is {:.2} mm — ensure tool clears bottom Z work offset.",
            tip_len_mm
        ));
    }

    DrillingOutput {
        rpm: rpm_rec,
        raw_rpm: raw_rpm.round(),
        rpm_clamped,
        feed_mmpm,
        feed_ipm: feed_mmpm / IN_TO_MM,
        feed_per_rev_mm: f_rev_mm,
        feed_per_rev_in: f_rev_mm / IN_TO_MM,
        vc_m_min,
        sfm: sfm_rec,
        tip_length_mm: tip_len_mm,
        tip_length_in: tip_len_mm / IN_TO_MM,
        total_travel_mm,
        total_travel_in: total_travel_mm / IN_TO_MM,
        q1_peck_mm: q1_mm,
        qsub_peck_mm: qsub_mm,
        qmin_peck_mm: qmin_mm,
        cycle_code,
        thrust_force_n,
        thrust_force_lbf: thrust_force_n * 0.2248,
        torque_nm: drill_torque_nm,
        total_time_sec,
        num_pecks,
        ld_ratio,
        warnings,
    }
}

