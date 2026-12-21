use serde::{Deserialize, Serialize};
use super::materials::{get_material, interpolate_chip_range, Coating, MaterialId, ToolMaterial};
use super::milling::{IN_TO_MM, SFM_TO_VC, TORMACH_HP_MAX};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum AdvisorOperation {
    Dynamic,
    Roughing,
    Slotting,
    Finishing,
    Facing,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AdvisorInput {
    pub material: MaterialId,
    pub operation: AdvisorOperation,
    pub tool_material: ToolMaterial,
    pub coating: Coating,
    pub diameter_mm: f64,
    pub flutes: u32,
    pub stickout_mm: f64,
    pub max_rpm: Option<f64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AdvisorOutput {
    pub rec_rpm: f64,
    pub rec_vc_m_min: f64,
    pub rec_sfm: f64,
    pub rec_feed_mmpm: f64,
    pub rec_feed_ipm: f64,
    pub rec_fz_mm: f64,
    pub rec_fz_in: f64,
    pub rec_doc_mm: f64,
    pub rec_doc_in: f64,
    pub rec_doc_ratio: f64,
    pub rec_woc_mm: f64,
    pub rec_woc_in: f64,
    pub rec_woc_pct: u32,
    pub mrr_cm3_min: f64,
    pub power_hp: f64,
    pub load_pct: u32,
    pub deflection_grade: &'static str,
    pub coolant: &'static str,
}

pub fn generate_tool_advice(input: &AdvisorInput) -> AdvisorOutput {
    let mat = get_material(input.material);
    let d_mm = input.diameter_mm.max(1.0);
    let z = input.flutes.max(1) as f64;
    let stickout_mm = input.stickout_mm.max(1.0);
    let max_rpm = input.max_rpm.unwrap_or(10000.0).max(100.0);

    let (woc_ratio, doc_ratio, agg_target) = match input.operation {
        AdvisorOperation::Dynamic => (0.12, 1.50, 0.70),
        AdvisorOperation::Roughing => (0.50, 0.50, 0.55),
        AdvisorOperation::Slotting => (1.00, 0.35, 0.45),
        AdvisorOperation::Finishing => (0.05, 1.00, 0.60),
        AdvisorOperation::Facing => (0.75, 0.08, 0.65),
    };

    let sfm_range = match input.tool_material {
        ToolMaterial::Carbide => mat.sfm_carbide,
        ToolMaterial::Hss => mat.sfm_hss,
        ToolMaterial::Cobalt => mat.sfm_cobalt,
    };
    let coating_mult = input.coating.speed_multiplier();
    let sfm_rec = (sfm_range.0 + (sfm_range.1 - sfm_range.0) * agg_target) * coating_mult;
    let vc_m_min = sfm_rec * SFM_TO_VC;

    let rpm_raw = (vc_m_min * 1000.0) / (std::f64::consts::PI * d_mm);
    let rpm_rec = rpm_raw.min(max_rpm).round();

    let chip_anchors = match input.tool_material {
        ToolMaterial::Carbide => &mat.chip_carbide,
        ToolMaterial::Hss => &mat.chip_hss,
        ToolMaterial::Cobalt => &mat.chip_cobalt,
    };
    let (chip_min, chip_max) = interpolate_chip_range(chip_anchors, d_mm);
    let fz_rec_mm = chip_min + (chip_max - chip_min) * agg_target;

    let ctm: f64 = if woc_ratio < 0.5 {
        let ratio: f64 = 1.0 - 2.0 * woc_ratio;
        let denom: f64 = (1.0f64 - ratio * ratio).max(0.001).sqrt();
        (1.0f64 / denom).min(4.0)
    } else {
        1.0
    };

    let feed_mmpm = rpm_rec * z * fz_rec_mm * ctm;
    let doc_rec_mm = d_mm * doc_ratio;
    let woc_rec_mm = d_mm * woc_ratio;

    let mrr_cm3_min = (woc_rec_mm * doc_rec_mm * feed_mmpm) / 1000.0;
    let power_kw = (mrr_cm3_min * 1000.0 * mat.kc) / (60.0 * 1e6 * 0.85);
    let power_hp = power_kw * 1.34102;
    let load_pct = (((power_hp / TORMACH_HP_MAX) * 100.0).round() as u32).min(200);

    let ld_ratio = stickout_mm / d_mm;
    let deflection_grade = if ld_ratio > 5.0 {
        "Critical (Severe Chatter Risk)"
    } else if ld_ratio > 3.8 {
        "Moderate (Reduce DOC if noisy)"
    } else {
        "Low (Rigid Cut)"
    };

    AdvisorOutput {
        rec_rpm: rpm_rec,
        rec_vc_m_min: vc_m_min,
        rec_sfm: sfm_rec,
        rec_feed_mmpm: feed_mmpm,
        rec_feed_ipm: feed_mmpm / IN_TO_MM,
        rec_fz_mm: fz_rec_mm,
        rec_fz_in: fz_rec_mm / IN_TO_MM,
        rec_doc_mm: doc_rec_mm,
        rec_doc_in: doc_rec_mm / IN_TO_MM,
        rec_doc_ratio: doc_ratio,
        rec_woc_mm: woc_rec_mm,
        rec_woc_in: woc_rec_mm / IN_TO_MM,
        rec_woc_pct: (woc_ratio * 100.0).round() as u32,
        mrr_cm3_min,
        power_hp,
        load_pct,
        deflection_grade,
        coolant: mat.coolant,
    }
}
