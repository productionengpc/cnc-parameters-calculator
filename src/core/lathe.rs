use serde::{Deserialize, Serialize};
use super::materials::{get_material, parse_material_key, MaterialId};
use super::milling::{IN_TO_MM, IN3_TO_CM3, SFM_TO_VC};

pub const TORMACH_LATHE_MIN_RPM: f64 = 75.0;
pub const TORMACH_LATHE_MAX_RPM: f64 = 3000.0;
pub const TORMACH_LATHE_HP_CONT: f64 = 1.5;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum LatheOperation {
    OdTurning,
    IdBoring,
    Facing,
    Parting,
    Threading,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum LatheInsertGrade {
    Carbide,
    Ceramic,
    Cbn,
}

impl LatheInsertGrade {
    pub fn speed_multiplier(&self) -> f64 {
        match self {
            LatheInsertGrade::Carbide => 1.0,
            LatheInsertGrade::Ceramic => 1.8,
            LatheInsertGrade::Cbn => 2.5,
        }
    }

    pub fn elastic_modulus_gpa(&self) -> f64 {
        match self {
            LatheInsertGrade::Carbide => 600.0,
            LatheInsertGrade::Ceramic => 400.0,
            LatheInsertGrade::Cbn => 700.0,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LatheBaseline {
    pub vc_range: (f64, f64),
    pub fr_range: (f64, f64),
    pub ap_range: (f64, f64),
    pub gcode: &'static str,
    pub tip: &'static str,
}

pub fn get_lathe_baseline(mat_key: &str) -> LatheBaseline {
    match mat_key.to_lowercase().as_str() {
        "steel_1018" | "mildsteel" | "1018" => LatheBaseline {
            vc_range: (150.0, 260.0),
            fr_range: (0.12, 0.28),
            ap_range: (0.5, 2.5),
            gcode: "G01 Z-50.0 F0.18",
            tip: "Medium feeds with TiAlN coated carbide inserts ensure effective chip breaking in mild steel.",
        },
        "steel_4140" | "toolsteel" | "4140" => LatheBaseline {
            vc_range: (120.0, 210.0),
            fr_range: (0.10, 0.22),
            ap_range: (0.5, 2.0),
            gcode: "G01 Z-50.0 F0.15",
            tip: "Pre-hardened 4140 requires rigid tool post clamping & depth of cut above the work-hardened skin.",
        },
        "stainless_304" | "stainless" | "304" => LatheBaseline {
            vc_range: (90.0, 160.0),
            fr_range: (0.08, 0.18),
            ap_range: (0.5, 1.8),
            gcode: "G01 Z-50.0 F0.12",
            tip: "Stainless 304 requires sharp positive-rake inserts to prevent work-hardening during turning.",
        },
        "titanium_gr5" | "titanium" | "ti" => LatheBaseline {
            vc_range: (40.0, 85.0),
            fr_range: (0.08, 0.15),
            ap_range: (0.3, 1.2),
            gcode: "G01 Z-50.0 F0.10",
            tip: "Titanium generates intense edge heat — use flood coolant and moderate cutting speeds.",
        },
        "hardenedsteel" | "hardened" | "hrc" => LatheBaseline {
            vc_range: (45.0, 95.0),
            fr_range: (0.05, 0.12),
            ap_range: (0.2, 0.8),
            gcode: "G01 Z-30.0 F0.08",
            tip: "Hardened steel (50+ HRC) requires CBN or ceramic inserts, light DOC, and rigid setup.",
        },
        "inconel" | "superalloy" => LatheBaseline {
            vc_range: (25.0, 55.0),
            fr_range: (0.06, 0.12),
            ap_range: (0.2, 0.8),
            gcode: "G01 Z-25.0 F0.08",
            tip: "Inconel work-hardens rapidly — use low cutting speed, sharp positive-rake carbide, and heavy flood coolant.",
        },
        "brass" | "bronze" => LatheBaseline {
            vc_range: (180.0, 350.0),
            fr_range: (0.10, 0.30),
            ap_range: (0.5, 3.0),
            gcode: "G01 Z-50.0 F0.20",
            tip: "Brass turns rapidly — zero or slightly negative rake prevents tool grabbing.",
        },
        "plastic" | "delrin" | "acetal" => LatheBaseline {
            vc_range: (250.0, 500.0),
            fr_range: (0.15, 0.40),
            ap_range: (1.0, 4.0),
            gcode: "G01 Z-50.0 F0.25",
            tip: "High feed rates & sharp polished tooling prevent plastic from melting on the lathe.",
        },
        "wood" | "mdf" => LatheBaseline {
            vc_range: (300.0, 600.0),
            fr_range: (0.15, 0.45),
            ap_range: (1.0, 5.0),
            gcode: "G01 Z-50.0 F0.30",
            tip: "Use very sharp positive-rake tooling with dust collection; avoid coolant on wood.",
        },
        _ => LatheBaseline {
            // Aluminum default
            vc_range: (200.0, 450.0),
            fr_range: (0.10, 0.35),
            ap_range: (0.5, 3.0),
            gcode: "G01 Z-50.0 F0.20",
            tip: "High cutting speeds with polished carbide inserts produce excellent surface finish in aluminum.",
        },
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LatheInput {
    pub operation: LatheOperation,
    pub material_key: String,
    pub insert_grade: LatheInsertGrade,
    pub work_diameter_mm: f64,
    pub shank_diameter_mm: f64,
    pub tool_overhang_mm: f64,
    pub nose_radius_mm: f64,
    pub ap_doc_mm: f64,
    pub fr_feed_rev_mm: f64,
    pub agg_pct: f64,
    pub user_vc_m_min: Option<f64>,
    pub face_diameter_mm: Option<f64>,
    pub face_stock_mm: Option<f64>,
    pub thread_pitch_mm: Option<f64>,
    #[serde(default)]
    pub min_rpm: Option<f64>,
    #[serde(default)]
    pub max_rpm: Option<f64>,
    #[serde(default)]
    pub spindle_hp: Option<f64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LatheOutput {
    pub rpm: f64,
    pub target_rpm: f64,
    pub is_rpm_clamped: bool,
    pub feed_mmpm: f64,
    pub feed_ipm: f64,
    pub vc_actual_m_min: f64,
    pub sfm_actual: f64,
    pub mrr_cm3_min: f64,
    pub mrr_in3_min: f64,
    pub power_kw: f64,
    pub power_hp: f64,
    pub load_pct: u32,
    pub torque_nm: f64,
    pub torque_ftlb: f64,
    pub cutting_force_n: f64,
    pub cutting_force_lbf: f64,
    pub deflection_um: f64,
    pub deflection_thou: f64,
    pub surface_finish_ra_um: f64,
    pub surface_finish_ra_microin: f64,
    pub ld_ratio: f64,
    pub facing_passes: Option<u32>,
    pub facing_time_sec: Option<f64>,
    pub parting_feed_mm_rev: Option<f64>,
    pub parting_force_n: Option<f64>,
    pub threading_gcode: Option<String>,
    pub coolant: &'static str,
}

pub fn calculate_lathe(input: &LatheInput) -> LatheOutput {
    let mat_id = parse_material_key(&input.material_key).unwrap_or(MaterialId::Alu);
    let mat = get_material(mat_id);
    let baseline = get_lathe_baseline(&input.material_key);
    let agg = input.agg_pct.clamp(0.0, 1.0);
    let grade_mult = input.insert_grade.speed_multiplier();

    let d_mm = input.work_diameter_mm.max(1.0);
    let shank_mm = input.shank_diameter_mm.max(1.0);
    let overhang_mm = input.tool_overhang_mm.max(1.0);
    let nose_r_mm = input.nose_radius_mm.max(0.01);
    let ap_mm = input.ap_doc_mm.max(0.01);
    let fr_mm = input.fr_feed_rev_mm.max(0.001);
    let ld_ratio = overhang_mm / shank_mm;

    let vc_m_min = match input.user_vc_m_min {
        Some(vc) if vc > 0.0 => vc,
        _ => {
            let vc_min = baseline.vc_range.0 * grade_mult;
            let vc_max = baseline.vc_range.1 * grade_mult;
            vc_min + (vc_max - vc_min) * agg
        }
    };

    let min_rpm = input.min_rpm.unwrap_or(TORMACH_LATHE_MIN_RPM).max(1.0);
    let max_rpm = input.max_rpm.unwrap_or(TORMACH_LATHE_MAX_RPM).max(min_rpm);
    let lathe_hp = input.spindle_hp.unwrap_or(TORMACH_LATHE_HP_CONT).max(0.25);

    let target_rpm = (vc_m_min * 1000.0) / (std::f64::consts::PI * d_mm);
    let clamped_rpm = target_rpm
        .max(min_rpm)
        .min(max_rpm)
        .round();
    let is_clamped = target_rpm > max_rpm || target_rpm < min_rpm;

    let vc_actual_m_min = (clamped_rpm * std::f64::consts::PI * d_mm) / 1000.0;
    let sfm_actual = vc_actual_m_min / SFM_TO_VC;

    let feed_mmpm = clamped_rpm * fr_mm;
    let mrr_cm3_min = vc_actual_m_min * 1000.0 * ap_mm * fr_mm / 1000.0;
    let mrr_in3_min = mrr_cm3_min / IN3_TO_CM3;

    let mrr_mm3_sec = (mrr_cm3_min * 1000.0) / 60.0;
    let power_kw = (mrr_mm3_sec * mat.kc) / (1e6 * 0.80);
    let power_hp = power_kw * 1.34102;
    let load_pct = (((power_hp / lathe_hp) * 100.0).round() as u32).min(200);

    let torque_nm = if clamped_rpm > 0.0 { (power_kw * 9548.8) / clamped_rpm } else { 0.0 };
    let torque_ftlb = torque_nm * 0.73756;

    let vc_actual_m_s = (vc_actual_m_min / 60.0).max(0.01);
    let fc_n = (power_kw * 1000.0) / vc_actual_m_s;
    let fc_lbf = fc_n * 0.224809;

    let e_gpa = input.insert_grade.elastic_modulus_gpa();
    let i_m4 = (std::f64::consts::PI * (shank_mm * 0.8 / 1000.0).powi(4)) / 64.0;
    let l_m = overhang_mm / 1000.0;
    let deflection_um = (fc_n * l_m.powi(3)) / (3.0 * e_gpa * 1e9 * i_m4) * 1e6;
    let deflection_thou = deflection_um / 25.4;

    let ra_um = (fr_mm.powi(2) / (32.0 * nose_r_mm)) * 1000.0;
    let ra_microin = ra_um * 39.37;

    // Operation specific outputs
    let mut facing_passes = None;
    let mut facing_time_sec = None;
    let mut parting_feed_mm_rev = None;
    let mut parting_force_n = None;
    let mut threading_gcode = None;

    match input.operation {
        LatheOperation::Facing => {
            let face_dia_mm = input.face_diameter_mm.unwrap_or(d_mm);
            let face_stock_mm = input.face_stock_mm.unwrap_or(ap_mm);
            let passes = (face_stock_mm / ap_mm).ceil().max(1.0) as u32;
            let time_sec = if feed_mmpm > 0.0 {
                ((face_dia_mm / 2.0) * passes as f64 / feed_mmpm) * 60.0
            } else {
                0.0
            };
            facing_passes = Some(passes);
            facing_time_sec = Some(time_sec);
        }
        LatheOperation::Parting => {
            let p_feed = fr_mm * 0.6;
            parting_feed_mm_rev = Some(p_feed);
            parting_force_n = Some(fc_n * 0.7);
        }
        LatheOperation::Threading => {
            let pitch_mm = input.thread_pitch_mm.unwrap_or(1.5);
            let thread_depth_mm = pitch_mm * 0.6134;
            let initial_depth_mm = pitch_mm * 0.25;
            let gcode = format!(
                "; Tormach 15L Slant-PRO G76 Threading Cycle\nG97 S{:.0} M03\nG00 X{:.2} Z5.00\nG76 P010060 Q{:.0} R0.05\nG76 X{:.2} Z-30.00 P{:.0} Q200 F{:.3}",
                clamped_rpm,
                d_mm + 3.0,
                (initial_depth_mm * 1000.0).round(),
                d_mm - 2.0 * thread_depth_mm,
                (thread_depth_mm * 1000.0).round(),
                pitch_mm
            );
            threading_gcode = Some(gcode);
        }
        _ => {}
    }

    LatheOutput {
        rpm: clamped_rpm,
        target_rpm: target_rpm.round(),
        is_rpm_clamped: is_clamped,
        feed_mmpm,
        feed_ipm: feed_mmpm / IN_TO_MM,
        vc_actual_m_min,
        sfm_actual,
        mrr_cm3_min,
        mrr_in3_min,
        power_kw,
        power_hp,
        load_pct,
        torque_nm,
        torque_ftlb,
        cutting_force_n: fc_n,
        cutting_force_lbf: fc_lbf,
        deflection_um,
        deflection_thou,
        surface_finish_ra_um: ra_um,
        surface_finish_ra_microin: ra_microin,
        ld_ratio,
        facing_passes,
        facing_time_sec,
        parting_feed_mm_rev,
        parting_force_n,
        threading_gcode,
        coolant: mat.coolant,
    }
}

