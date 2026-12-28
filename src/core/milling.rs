use serde::{Deserialize, Serialize};
use super::materials::{
    interpolate_chip_range, MaterialId, ToolMaterial, Coating, get_material,
};

pub const IN_TO_MM: f64 = 25.4;
pub const SFM_TO_VC: f64 = 0.3048; // m/min per SFM
pub const IN3_TO_CM3: f64 = 16.387064;
pub const TORMACH_HP_MAX: f64 = 3.0; // HP
pub const MAX_FEED_XY_IPM: f64 = 300.0;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum CalcMode {
    VcToRpm,
    FeedToRpm,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum UnitSystem {
    Metric,
    Imperial,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MillingInput {
    pub material: MaterialId,
    pub tool_material: ToolMaterial,
    pub coating: Coating,
    pub diameter_mm: f64,
    pub flutes: u32,
    pub stickout_mm: f64,
    pub doc_mm: f64,
    pub woc_pct: f64,
    pub agg_pct: f64,
    pub calc_mode: CalcMode,
    pub user_feed_mmpm: Option<f64>,
    pub user_vc_m_min: Option<f64>,
    pub user_chipload_mm: Option<f64>,
    pub max_rpm: Option<f64>,
    pub cut_distance_mm: Option<f64>,
    pub passes: Option<u32>,
    pub unit_system: Option<UnitSystem>,
    #[serde(default)]
    pub spindle_hp: Option<f64>,
    #[serde(default)]
    pub max_feed_xy_mmpm: Option<f64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MillingOutput {
    pub rpm: f64,
    pub raw_rpm: f64,
    pub rpm_clamped: bool,
    pub feed_mmpm: f64,
    pub feed_ipm: f64,
    pub plunge_feed_mmpm: f64,
    pub plunge_feed_ipm: f64,
    pub chipload_mm: f64,
    pub chipload_in: f64,
    pub true_chip_thickness_mm: f64,
    pub true_chip_thickness_in: f64,
    pub chip_thinning_factor: f64,
    pub vc_m_min: f64,
    pub sfm: f64,
    pub mrr_cm3_min: f64,
    pub mrr_in3_min: f64,
    pub power_kw: f64,
    pub power_hp: f64,
    pub load_pct: u32,
    pub torque_nm: f64,
    pub torque_ftlb: f64,
    pub cutting_force_n: f64,
    pub deflection_um: f64,
    pub deflection_thou: f64,
    pub ld_ratio: f64,
    pub surface_finish_ra_um: f64,
    pub surface_finish_ra_microin: f64,
    pub cycle_time_sec: f64,
    pub tool_life_hours: f64,
    pub warnings: Vec<String>,
    pub gcode: String,
    pub coolant: &'static str,
    pub max_ramp_angle: f64,
}

pub fn calculate_milling(input: &MillingInput) -> MillingOutput {
    let mat = get_material(input.material);
    let coating_mult = input.coating.speed_multiplier();
    let agg_pct = input.agg_pct.clamp(0.0, 1.0);
    let woc_pct = input.woc_pct.clamp(0.01, 1.0);
    let d_mm = if input.diameter_mm <= 0.0 { 6.0 } else { input.diameter_mm };
    let stickout_mm = if input.stickout_mm <= 0.0 { 25.0 } else { input.stickout_mm };
    let doc_mm = if input.doc_mm <= 0.0 { d_mm * 0.5 } else { input.doc_mm };
    let woc_mm = d_mm * woc_pct;
    let z = if input.flutes == 0 { 1 } else { input.flutes } as f64;
    let max_rpm = input.max_rpm.unwrap_or(10000.0).max(100.0);
    let ld_ratio = stickout_mm / d_mm;

    // Chipload calculation
    let chip_anchors = match input.tool_material {
        ToolMaterial::Carbide => &mat.chip_carbide,
        ToolMaterial::Hss => &mat.chip_hss,
        ToolMaterial::Cobalt => &mat.chip_cobalt,
    };
    let (chip_min, chip_max) = interpolate_chip_range(chip_anchors, d_mm);
    let chipload_mm = match input.user_chipload_mm {
        Some(val) if val > 0.0 => val,
        _ => chip_min + (chip_max - chip_min) * agg_pct,
    };

    // Radial chip thinning factor (RCTF)
    let ctm = if woc_pct < 0.5 {
        let ratio = 1.0 - 2.0 * woc_pct;
        let denom = (1.0 - ratio * ratio).max(0.001).sqrt();
        (1.0 / denom).min(4.0)
    } else {
        1.0
    };
    let true_chip_thickness_mm = chipload_mm * (woc_mm / d_mm).min(1.0).sqrt();

    let (rpm, raw_rpm, rpm_clamped, feed_actual_mmpm, vc_m_min, sfm) = match input.calc_mode {
        CalcMode::FeedToRpm => {
            let user_feed_mmpm = input.user_feed_mmpm.unwrap_or(1000.0).max(1.0);
            let back_calc_rpm = if chipload_mm > 0.0 && z > 0.0 {
                user_feed_mmpm / (z * chipload_mm)
            } else {
                1000.0
            };
            let clamped = back_calc_rpm > max_rpm;
            let final_rpm = back_calc_rpm.min(max_rpm);
            let vc_m = (final_rpm * std::f64::consts::PI * d_mm) / 1000.0;
            let sfm_val = vc_m / SFM_TO_VC;
            (final_rpm, back_calc_rpm, clamped, user_feed_mmpm, vc_m, sfm_val)
        }
        CalcMode::VcToRpm => {
            let sfm_range = match input.tool_material {
                ToolMaterial::Carbide => mat.sfm_carbide,
                ToolMaterial::Hss => mat.sfm_hss,
                ToolMaterial::Cobalt => mat.sfm_cobalt,
            };
            let (sfm_final, vc_m) = match input.user_vc_m_min {
                Some(vc) if vc > 0.0 => (vc / SFM_TO_VC, vc),
                _ => {
                    let sfm_rec = (sfm_range.0 + (sfm_range.1 - sfm_range.0) * agg_pct) * coating_mult;
                    (sfm_rec, sfm_rec * SFM_TO_VC)
                }
            };
            let raw_calc_rpm = (vc_m * 1000.0) / (std::f64::consts::PI * d_mm);
            let clamped = raw_calc_rpm > max_rpm;
            let final_rpm = raw_calc_rpm.min(max_rpm);
            let feed_nom = final_rpm * z * chipload_mm;
            let feed_act = feed_nom * ctm;
            (final_rpm, raw_calc_rpm, clamped, feed_act, vc_m, sfm_final)
        }
    };

    let plunge_feed_mmpm = feed_actual_mmpm * 0.3;
    let mrr_mm3 = woc_mm * doc_mm * feed_actual_mmpm;
    let mrr_cm3_min = mrr_mm3 / 1000.0;
    let mrr_in3_min = mrr_cm3_min / IN3_TO_CM3;

    // Power & Torque (85% machine efficiency)
    let machine_hp = input.spindle_hp.unwrap_or(TORMACH_HP_MAX).max(0.25);
    let power_kw = (mrr_mm3 * mat.kc) / (60.0 * 1e6 * 0.85);
    let power_hp = power_kw * 1.34102;
    let load_pct = (((power_hp / machine_hp) * 100.0).round() as u32).min(200);
    let torque_nm = if rpm > 0.0 { (power_kw * 9548.8) / rpm } else { 0.0 };
    let torque_ftlb = torque_nm * 0.73756;

    // Cutting Force & Tool Deflection (Cantilever Beam δ = Fc * L³ / (3 * E * I))
    let vc_m_s = ((rpm * std::f64::consts::PI * d_mm) / (1000.0 * 60.0)).max(0.01);
    let fc_n = (power_kw * 1000.0) / vc_m_s;
    let e_gpa = input.tool_material.elastic_modulus_gpa();
    let d_eff_m = (d_mm * 0.8) / 1000.0;
    let i_m4 = (std::f64::consts::PI * d_eff_m.powi(4)) / 64.0;
    let l_m = stickout_mm / 1000.0;
    let deflection_m = (fc_n * l_m.powi(3)) / (3.0 * e_gpa * 1e9 * i_m4);
    let deflection_um = deflection_m * 1e6;
    let deflection_thou = deflection_um / 25.4;

    // Surface finish estimate (approx corner radius ~ 10% diameter)
    let approx_cr_mm = d_mm * 0.1;
    let surface_finish_ra_um = ((chipload_mm.powi(2) / (32.0 * approx_cr_mm)) * 1000.0).max(0.01);
    let surface_finish_ra_microin = surface_finish_ra_um * 39.37;

    // Cycle time
    let dist_mm = input.cut_distance_mm.unwrap_or(500.0);
    let passes = input.passes.unwrap_or(1) as f64;
    let total_cut_mm = dist_mm * passes;
    let cycle_time_sec = if feed_actual_mmpm > 0.0 {
        (total_cut_mm / feed_actual_mmpm) * 60.0
    } else {
        0.0
    };

    // Taylor tool life
    let c_const = match input.tool_material {
        ToolMaterial::Carbide => 500.0,
        _ => 150.0,
    };
    let n_const = match input.tool_material {
        ToolMaterial::Carbide => 0.25,
        _ => 0.125,
    };
    let tool_life_min = ((c_const / vc_m_min.max(1.0)).powf(1.0 / n_const)).max(10.0);
    let tool_life_hours = tool_life_min / 60.0;

    // Warnings
    let mut warnings = Vec::new();
    let max_feed_xy_mmpm = input
        .max_feed_xy_mmpm
        .unwrap_or(MAX_FEED_XY_IPM * IN_TO_MM)
        .max(100.0);
    if rpm_clamped {
        warnings.push(format!(
            "Calculated RPM ({:.0}) exceeds machine maximum limit ({:.0} RPM) — capped at {:.0} RPM.",
            raw_rpm, max_rpm, max_rpm
        ));
    }
    if feed_actual_mmpm > max_feed_xy_mmpm {
        warnings.push(format!(
            "Programmed feed rate ({:.0} mm/min) exceeds machine max X/Y limit ({:.0} mm/min). Reduce chipload or aggressiveness.",
            feed_actual_mmpm, max_feed_xy_mmpm
        ));
    }
    if deflection_um > 20.0 {
        warnings.push(format!(
            "High tool deflection predicted ({:.1} μm)! Severe chatter & tool breakage risk — reduce stickout length (L/D) or depth of cut.",
            deflection_um
        ));
    } else if deflection_um > 10.0 {
        warnings.push(format!(
            "Moderate tool deflection predicted ({:.1} μm) — may cause wall taper or surface finish chatter.",
            deflection_um
        ));
    }
    if ld_ratio > 4.0 {
        warnings.push(format!(
            "High stickout L/D ratio ({:.2}xD)! Rigidity drops by L³ factor. Keep stickout under 4.0x if possible.",
            ld_ratio
        ));
    }
    if load_pct > 100 {
        warnings.push(format!(
            "Spindle motor overload expected ({}% of {:.1} HP peak)! Reduce DOC or feed rate to prevent spindle stall.",
            load_pct, machine_hp
        ));
    }
    if ctm > 1.6 {
        warnings.push(format!(
            "Light radial engagement ({:.0}%) active — chip thinning compensation factor is {:.2}x.",
            woc_pct * 100.0, ctm
        ));
    }

    // G-code generator
    let unit_header = match input.unit_system.unwrap_or(UnitSystem::Metric) {
        UnitSystem::Metric => "G21 ; Metric Units (mm)",
        UnitSystem::Imperial => "G20 ; Imperial Units (inches)",
    };
    let gcode = format!(
        "%\n{}\nG90 G94 G17 ; Absolute, Feed/Min, XY Plane\nG54 ; Work Coordinate System\nM03 S{:.0} ; Start Spindle Clockwise\nM08 ; Coolant ON\nG00 Z5.0 ; Rapid to Clearance Height\nG00 X0.0 Y0.0 ; Rapid to Start Position\nG01 Z-{:.2} F{:.0} ; Plunge Cut\nG01 X50.0 Y0.0 F{:.0} ; Linear Cutting Feed\nG00 Z5.0 ; Retract\nM09 ; Coolant OFF\nM05 ; Spindle Stop\nG28 G91 Z0.0 ; Return to Machine Home\nM30 ; Program End\n%",
        unit_header, rpm, doc_mm, plunge_feed_mmpm, feed_actual_mmpm
    );

    MillingOutput {
        rpm: rpm.round(),
        raw_rpm: raw_rpm.round(),
        rpm_clamped,
        feed_mmpm: feed_actual_mmpm,
        feed_ipm: feed_actual_mmpm / IN_TO_MM,
        plunge_feed_mmpm,
        plunge_feed_ipm: plunge_feed_mmpm / IN_TO_MM,
        chipload_mm,
        chipload_in: chipload_mm / IN_TO_MM,
        true_chip_thickness_mm,
        true_chip_thickness_in: true_chip_thickness_mm / IN_TO_MM,
        chip_thinning_factor: ctm,
        vc_m_min,
        sfm,
        mrr_cm3_min,
        mrr_in3_min,
        power_kw,
        power_hp,
        load_pct,
        torque_nm,
        torque_ftlb,
        cutting_force_n: fc_n,
        deflection_um,
        deflection_thou,
        ld_ratio,
        surface_finish_ra_um,
        surface_finish_ra_microin,
        cycle_time_sec,
        tool_life_hours,
        warnings,
        gcode,
        coolant: mat.coolant,
        max_ramp_angle: mat.max_ramp_angle,
    }
}

