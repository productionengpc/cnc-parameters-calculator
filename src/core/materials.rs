use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum ToolMaterial {
    Carbide,
    Hss,
    Cobalt,
}

impl ToolMaterial {
    pub fn elastic_modulus_gpa(&self) -> f64 {
        match self {
            ToolMaterial::Carbide => 600.0,
            ToolMaterial::Hss => 210.0,
            ToolMaterial::Cobalt => 220.0,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Coating {
    Uncoated,
    Tin,
    Tialn,
    Altin,
    Dlc,
    Naco,
}

impl Coating {
    pub fn speed_multiplier(&self) -> f64 {
        match self {
            Coating::Uncoated => 1.0,
            Coating::Tin => 1.25,
            Coating::Tialn => 1.40,
            Coating::Altin => 1.45,
            Coating::Dlc => 1.50,
            Coating::Naco => 1.40,
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum MaterialId {
    Alu,
    MildSteel,
    ToolSteel,
    Stainless,
    Brass,
    Delrin,
    Titanium,
    HardenedSteel,
    Wood,
    Inconel,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ChipAnchor {
    pub diameter_mm: f64,
    pub min_chip_mm: f64,
    pub max_chip_mm: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MaterialDef {
    pub id: MaterialId,
    pub key: &'static str,
    pub name: &'static str,
    pub sfm_carbide: (f64, f64),
    pub sfm_hss: (f64, f64),
    pub sfm_cobalt: (f64, f64),
    pub chip_carbide: Vec<ChipAnchor>,
    pub chip_hss: Vec<ChipAnchor>,
    pub chip_cobalt: Vec<ChipAnchor>,
    pub kc: f64,
    pub drill_factor: f64,
    pub coolant: &'static str,
    pub max_ramp_angle: f64,
}

#[allow(dead_code)]
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct OperationPreset {
    pub id: &'static str,
    pub name: &'static str,
    pub vc_m_min: Option<f64>,
    pub fz: Option<f64>,
    pub woc_pct: Option<f64>,
    pub doc_ratio: Option<f64>,
    pub agg_pct: Option<f64>,
    pub ref_tag: &'static str,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MaterialReference {
    pub title: &'static str,
    pub rpm_range: &'static str,
    pub feed_range: &'static str,
    pub doc_range: &'static str,
    pub gcode: &'static str,
    pub tip: &'static str,
    pub base_rpm: f64,
    pub base_feed: f64,
    pub base_doc: f64,
    pub base_dia: f64,
    pub base_flutes: u32,
}

pub fn get_material(id: MaterialId) -> MaterialDef {
    match id {
        MaterialId::Alu => MaterialDef {
            id: MaterialId::Alu,
            key: "alu",
            name: "Aluminum (6061-T6 / 7075)",
            sfm_carbide: (600.0, 1400.0),
            sfm_hss: (250.0, 450.0),
            sfm_cobalt: (300.0, 550.0),
            chip_carbide: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.025, max_chip_mm: 0.08 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.05, max_chip_mm: 0.15 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.10, max_chip_mm: 0.25 },
            ],
            chip_hss: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.015, max_chip_mm: 0.05 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.03, max_chip_mm: 0.08 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.05, max_chip_mm: 0.12 },
            ],
            chip_cobalt: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.018, max_chip_mm: 0.06 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.035, max_chip_mm: 0.10 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.06, max_chip_mm: 0.15 },
            ],
            kc: 700.0,
            drill_factor: 1.3,
            coolant: "Flood Coolant or Air Blast / MQL (Prevents Built-Up Edge)",
            max_ramp_angle: 3.5,
        },
        MaterialId::MildSteel => MaterialDef {
            id: MaterialId::MildSteel,
            key: "mildSteel",
            name: "Mild Steel (1018 / A36)",
            sfm_carbide: (350.0, 600.0),
            sfm_hss: (70.0, 110.0),
            sfm_cobalt: (90.0, 140.0),
            chip_carbide: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.015, max_chip_mm: 0.04 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.03, max_chip_mm: 0.08 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.06, max_chip_mm: 0.15 },
            ],
            chip_hss: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.008, max_chip_mm: 0.02 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.015, max_chip_mm: 0.035 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.03, max_chip_mm: 0.06 },
            ],
            chip_cobalt: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.010, max_chip_mm: 0.025 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.020, max_chip_mm: 0.045 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.04, max_chip_mm: 0.08 },
            ],
            kc: 1500.0,
            drill_factor: 1.0,
            coolant: "Flood Coolant or High-Pressure Oil",
            max_ramp_angle: 2.0,
        },
        MaterialId::ToolSteel => MaterialDef {
            id: MaterialId::ToolSteel,
            key: "toolSteel",
            name: "Alloy / Tool Steel (4140 / D2)",
            sfm_carbide: (250.0, 420.0),
            sfm_hss: (50.0, 85.0),
            sfm_cobalt: (60.0, 100.0),
            chip_carbide: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.010, max_chip_mm: 0.03 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.025, max_chip_mm: 0.06 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.05, max_chip_mm: 0.10 },
            ],
            chip_hss: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.005, max_chip_mm: 0.015 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.010, max_chip_mm: 0.025 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.02, max_chip_mm: 0.045 },
            ],
            chip_cobalt: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.007, max_chip_mm: 0.018 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.014, max_chip_mm: 0.030 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.025, max_chip_mm: 0.055 },
            ],
            kc: 2100.0,
            drill_factor: 0.8,
            coolant: "Flood Coolant with EP Additives",
            max_ramp_angle: 1.5,
        },
        MaterialId::Stainless => MaterialDef {
            id: MaterialId::Stainless,
            key: "stainless",
            name: "Stainless Steel (304 / 316)",
            sfm_carbide: (160.0, 320.0),
            sfm_hss: (40.0, 75.0),
            sfm_cobalt: (50.0, 90.0),
            chip_carbide: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.010, max_chip_mm: 0.025 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.020, max_chip_mm: 0.05 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.04, max_chip_mm: 0.09 },
            ],
            chip_hss: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.005, max_chip_mm: 0.012 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.010, max_chip_mm: 0.02 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.018, max_chip_mm: 0.035 },
            ],
            chip_cobalt: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.006, max_chip_mm: 0.015 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.012, max_chip_mm: 0.025 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.022, max_chip_mm: 0.045 },
            ],
            kc: 2200.0,
            drill_factor: 0.7,
            coolant: "High Pressure Flood Coolant (Crucial for Work-Hardening)",
            max_ramp_angle: 1.5,
        },
        MaterialId::Brass => MaterialDef {
            id: MaterialId::Brass,
            key: "brass",
            name: "Brass / Bronze",
            sfm_carbide: (500.0, 850.0),
            sfm_hss: (150.0, 260.0),
            sfm_cobalt: (180.0, 300.0),
            chip_carbide: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.020, max_chip_mm: 0.06 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.04, max_chip_mm: 0.10 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.08, max_chip_mm: 0.18 },
            ],
            chip_hss: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.012, max_chip_mm: 0.03 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.025, max_chip_mm: 0.06 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.05, max_chip_mm: 0.10 },
            ],
            chip_cobalt: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.015, max_chip_mm: 0.035 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.030, max_chip_mm: 0.07 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.06, max_chip_mm: 0.12 },
            ],
            kc: 800.0,
            drill_factor: 1.4,
            coolant: "Dry or Air Blast (Flood if High Speed)",
            max_ramp_angle: 3.0,
        },
        MaterialId::Delrin => MaterialDef {
            id: MaterialId::Delrin,
            key: "delrin",
            name: "Delrin / Acetal / Plastics",
            sfm_carbide: (600.0, 1200.0),
            sfm_hss: (350.0, 600.0),
            sfm_cobalt: (400.0, 700.0),
            chip_carbide: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.030, max_chip_mm: 0.10 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.06, max_chip_mm: 0.18 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.12, max_chip_mm: 0.30 },
            ],
            chip_hss: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.020, max_chip_mm: 0.06 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.04, max_chip_mm: 0.10 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.08, max_chip_mm: 0.18 },
            ],
            chip_cobalt: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.025, max_chip_mm: 0.07 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.05, max_chip_mm: 0.12 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.10, max_chip_mm: 0.22 },
            ],
            kc: 300.0,
            drill_factor: 1.6,
            coolant: "Dry / Compressed Air Blow (Avoid Solvents)",
            max_ramp_angle: 4.0,
        },
        MaterialId::Titanium => MaterialDef {
            id: MaterialId::Titanium,
            key: "titanium",
            name: "Titanium (Ti-6Al-4V)",
            sfm_carbide: (110.0, 220.0),
            sfm_hss: (30.0, 55.0),
            sfm_cobalt: (40.0, 70.0),
            chip_carbide: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.008, max_chip_mm: 0.02 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.015, max_chip_mm: 0.035 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.03, max_chip_mm: 0.06 },
            ],
            chip_hss: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.004, max_chip_mm: 0.010 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.008, max_chip_mm: 0.018 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.015, max_chip_mm: 0.03 },
            ],
            chip_cobalt: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.005, max_chip_mm: 0.012 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.010, max_chip_mm: 0.022 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.018, max_chip_mm: 0.035 },
            ],
            kc: 1800.0,
            drill_factor: 0.6,
            coolant: "High-Volume Flood Coolant (Avoid Air Blast)",
            max_ramp_angle: 1.0,
        },
        MaterialId::HardenedSteel => MaterialDef {
            id: MaterialId::HardenedSteel,
            key: "hardenedSteel",
            name: "Hardened Steel (50+ HRC)",
            sfm_carbide: (120.0, 250.0),
            sfm_hss: (15.0, 30.0),
            sfm_cobalt: (20.0, 40.0),
            chip_carbide: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.005, max_chip_mm: 0.015 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.010, max_chip_mm: 0.03 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.02, max_chip_mm: 0.05 },
            ],
            chip_hss: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.002, max_chip_mm: 0.006 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.004, max_chip_mm: 0.01 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.008, max_chip_mm: 0.02 },
            ],
            chip_cobalt: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.003, max_chip_mm: 0.008 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.005, max_chip_mm: 0.012 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.010, max_chip_mm: 0.025 },
            ],
            kc: 2800.0,
            drill_factor: 0.5,
            coolant: "Air Blast / MQL (Avoid Thermal Shock)",
            max_ramp_angle: 1.0,
        },
        MaterialId::Wood => MaterialDef {
            id: MaterialId::Wood,
            key: "wood",
            name: "Wood / MDF / Plywood",
            sfm_carbide: (800.0, 1600.0),
            sfm_hss: (600.0, 1100.0),
            sfm_cobalt: (700.0, 1300.0),
            chip_carbide: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.05, max_chip_mm: 0.15 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.10, max_chip_mm: 0.25 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.20, max_chip_mm: 0.40 },
            ],
            chip_hss: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.03, max_chip_mm: 0.10 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.06, max_chip_mm: 0.15 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.12, max_chip_mm: 0.25 },
            ],
            chip_cobalt: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.04, max_chip_mm: 0.12 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.08, max_chip_mm: 0.18 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.15, max_chip_mm: 0.30 },
            ],
            kc: 200.0,
            drill_factor: 1.8,
            coolant: "Dry Vacuum Dust Collection",
            max_ramp_angle: 5.0,
        },
        MaterialId::Inconel => MaterialDef {
            id: MaterialId::Inconel,
            key: "inconel",
            name: "Inconel 718 / Superalloys",
            sfm_carbide: (70.0, 150.0),
            sfm_hss: (15.0, 28.0),
            sfm_cobalt: (20.0, 35.0),
            chip_carbide: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.006, max_chip_mm: 0.018 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.012, max_chip_mm: 0.030 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.025, max_chip_mm: 0.050 },
            ],
            chip_hss: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.002, max_chip_mm: 0.006 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.005, max_chip_mm: 0.010 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.008, max_chip_mm: 0.018 },
            ],
            chip_cobalt: vec![
                ChipAnchor { diameter_mm: 3.0, min_chip_mm: 0.003, max_chip_mm: 0.008 },
                ChipAnchor { diameter_mm: 9.0, min_chip_mm: 0.006, max_chip_mm: 0.014 },
                ChipAnchor { diameter_mm: 19.0, min_chip_mm: 0.010, max_chip_mm: 0.022 },
            ],
            kc: 3200.0,
            drill_factor: 0.4,
            coolant: "High Pressure Flood Coolant (70+ bar)",
            max_ramp_angle: 1.0,
        },
    }
}

pub fn parse_material_key(s: &str) -> Option<MaterialId> {
    match s.to_lowercase().as_str() {
        "alu" | "aluminum" => Some(MaterialId::Alu),
        "mildsteel" | "mild_steel" | "steel_1018" | "1018" => Some(MaterialId::MildSteel),
        "toolsteel" | "tool_steel" | "steel_4140" | "4140" => Some(MaterialId::ToolSteel),
        "stainless" | "stainless_304" | "304" => Some(MaterialId::Stainless),
        "brass" | "bronze" => Some(MaterialId::Brass),
        "delrin" | "acetal" | "plastic" => Some(MaterialId::Delrin),
        "titanium" | "titanium_gr5" | "ti" => Some(MaterialId::Titanium),
        "hardenedsteel" | "hardened_steel" => Some(MaterialId::HardenedSteel),
        "wood" | "mdf" => Some(MaterialId::Wood),
        "inconel" | "superalloys" => Some(MaterialId::Inconel),
        _ => None,
    }
}

pub fn interpolate_chip_range(anchors: &[ChipAnchor], diameter_mm: f64) -> (f64, f64) {
    if anchors.is_empty() {
        return (0.01, 0.05);
    }
    if diameter_mm <= anchors[0].diameter_mm {
        return (anchors[0].min_chip_mm, anchors[0].max_chip_mm);
    }
    let last = anchors.len() - 1;
    if diameter_mm >= anchors[last].diameter_mm {
        return (anchors[last].min_chip_mm, anchors[last].max_chip_mm);
    }
    for i in 0..last {
        let (d0, min0, max0) = (anchors[i].diameter_mm, anchors[i].min_chip_mm, anchors[i].max_chip_mm);
        let (d1, min1, max1) = (anchors[i + 1].diameter_mm, anchors[i + 1].min_chip_mm, anchors[i + 1].max_chip_mm);
        if diameter_mm >= d0 && diameter_mm <= d1 {
            let t = (diameter_mm - d0) / (d1 - d0);
            return (min0 + t * (min1 - min0), max0 + t * (max1 - max0));
        }
    }
    (anchors[0].min_chip_mm, anchors[0].max_chip_mm)
}

pub fn get_material_reference(id: MaterialId) -> MaterialReference {
    match id {
        MaterialId::Alu => MaterialReference {
            title: "Aluminum Cutting Parameters (Tool #9 Benchmark)",
            rpm_range: "1,950 – 3,000 RPM (Tool #9)",
            feed_range: "300 – 840 mm/min (Tool #9)",
            doc_range: "1.0 – 4.0 mm",
            gcode: "G01 X50 Y20 F840",
            tip: "Tool #9 Shop Benchmark: 89.3 m/min (3,000 RPM) for Cutting; 65.5 m/min (2,200 RPM) for Contouring; 58.1 m/min (1,950 RPM) for Slotting.",
            base_rpm: 3000.0,
            base_feed: 840.0,
            base_doc: 2.0,
            base_dia: 9.48,
            base_flutes: 4,
        },
        MaterialId::MildSteel => MaterialReference {
            title: "Steel Cutting Parameters (Tool #9 Benchmark)",
            rpm_range: "1,300 – 4,000 RPM (Tool #9)",
            feed_range: "200 – 360 mm/min (Tool #9)",
            doc_range: "0.5 – 2.0 mm",
            gcode: "G01 X40 Y40 F300",
            tip: "Tool #9 Shop Benchmark: 68.5 m/min (2,300 RPM) for Slotting; 38.7 m/min (1,300 RPM) for Contouring; 119.1 m/min (4,000 RPM) for Boring.",
            base_rpm: 2300.0,
            base_feed: 200.0,
            base_doc: 1.0,
            base_dia: 9.48,
            base_flutes: 4,
        },
        MaterialId::ToolSteel => MaterialReference {
            title: "Alloy / Tool Steel Parameters",
            rpm_range: "1,800 – 3,500 RPM",
            feed_range: "250 – 500 mm/min",
            doc_range: "0.5 – 1.8 mm",
            gcode: "G01 X35 Y35 F350",
            tip: "Rigid setup required. High-performance TiAlN/AlTiN coated carbide tools prolong edge life.",
            base_rpm: 2600.0,
            base_feed: 350.0,
            base_doc: 1.0,
            base_dia: 10.0,
            base_flutes: 4,
        },
        MaterialId::Stainless => MaterialReference {
            title: "Stainless Steel Machining",
            rpm_range: "1,500 – 3,000 RPM",
            feed_range: "200 – 400 mm/min",
            doc_range: "0.5 – 1.5 mm",
            gcode: "G01 X30 Y30 F300",
            tip: "Stainless steel is harder to machine due to its toughness. Sharp carbide tools are recommended.",
            base_rpm: 2250.0,
            base_feed: 300.0,
            base_doc: 1.0,
            base_dia: 10.0,
            base_flutes: 4,
        },
        MaterialId::Titanium => MaterialReference {
            title: "Titanium Machining Parameters",
            rpm_range: "1,000 – 2,500 RPM",
            feed_range: "150 – 300 mm/min",
            doc_range: "0.5 – 1.0 mm",
            gcode: "G01 X25 Y25 F220",
            tip: "Titanium has low thermal conductivity. Proper cooling is essential to avoid excessive heat.",
            base_rpm: 1750.0,
            base_feed: 220.0,
            base_doc: 0.8,
            base_dia: 10.0,
            base_flutes: 4,
        },
        MaterialId::Delrin => MaterialReference {
            title: "Plastic Machining Parameters",
            rpm_range: "10,000 – 18,000 RPM",
            feed_range: "1,000 – 2,000 mm/min",
            doc_range: "1.5 – 4.0 mm",
            gcode: "G01 X60 Y30 F1500",
            tip: "Plastics can be machined using higher spindle speeds. Care must be taken to avoid melting.",
            base_rpm: 10000.0,
            base_feed: 1500.0,
            base_doc: 2.5,
            base_dia: 10.0,
            base_flutes: 2,
        },
        MaterialId::Brass => MaterialReference {
            title: "Brass & Bronze Parameters",
            rpm_range: "6,000 – 10,000 RPM",
            feed_range: "600 – 1,200 mm/min",
            doc_range: "1.0 – 3.0 mm",
            gcode: "G01 X45 Y25 F800",
            tip: "Free-machining brass cuts easily. Zero or negative rake tools prevent tool grabbing.",
            base_rpm: 8000.0,
            base_feed: 800.0,
            base_doc: 2.0,
            base_dia: 10.0,
            base_flutes: 3,
        },
        MaterialId::Wood => MaterialReference {
            title: "Wood / MDF / Plywood",
            rpm_range: "12,000 – 18,000 RPM",
            feed_range: "1,500 – 3,500 mm/min",
            doc_range: "3.0 – 8.0 mm",
            gcode: "G01 X80 Y50 F2500",
            tip: "Use high chip load and vacuum dust extraction to prevent chip re-cutting and burning.",
            base_rpm: 10000.0,
            base_feed: 2500.0,
            base_doc: 4.0,
            base_dia: 10.0,
            base_flutes: 2,
        },
        MaterialId::Inconel => MaterialReference {
            title: "Inconel & Superalloys",
            rpm_range: "600 – 1,500 RPM",
            feed_range: "80 – 200 mm/min",
            doc_range: "0.3 – 0.8 mm",
            gcode: "G01 X15 Y15 F120",
            tip: "Extremely tough work-hardening alloy. High pressure coolant and heavy rigid machinery required.",
            base_rpm: 1000.0,
            base_feed: 120.0,
            base_doc: 0.5,
            base_dia: 10.0,
            base_flutes: 4,
        },
        MaterialId::HardenedSteel => MaterialReference {
            title: "Hardened Steel (50+ HRC)",
            rpm_range: "1,200 – 2,800 RPM",
            feed_range: "100 – 300 mm/min",
            doc_range: "0.2 – 0.6 mm",
            gcode: "G01 X20 Y20 F180",
            tip: "Air blast / MQL recommended. High hardness requires micro-grained carbide or CBN tooling.",
            base_rpm: 2000.0,
            base_feed: 180.0,
            base_doc: 0.4,
            base_dia: 10.0,
            base_flutes: 4,
        },
    }
}
