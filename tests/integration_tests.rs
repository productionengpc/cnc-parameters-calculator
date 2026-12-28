use cnc_parameters_calculator::core::advisor::{generate_tool_advice, AdvisorInput, AdvisorOperation};
use cnc_parameters_calculator::core::drilling::{
    calculate_drilling, DrillFeedScale, DrillSubstrate, DrillingInput, HoleType,
};
use cnc_parameters_calculator::core::helpers::{
    calculate_helical, calculate_thread_mill, HelicalInput, ThreadMillInput,
};
use cnc_parameters_calculator::core::inventory::{
    sanitize_tool_filename, ToolItem,
};
use cnc_parameters_calculator::core::lathe::{
    calculate_lathe, LatheInput, LatheInsertGrade, LatheOperation,
};
use cnc_parameters_calculator::core::materials::{
    get_material, get_material_reference, parse_material_key, Coating, MaterialId, ToolMaterial,
};
use cnc_parameters_calculator::core::milling::{
    calculate_milling, CalcMode, MillingInput,
};
use cnc_parameters_calculator::core::rotary::{calculate_rotary, RotaryInput};
use cnc_parameters_calculator::core::tapping::{calculate_tapping, TappingInput};

#[test]
fn test_milling_aluminum_calculation() {
    let input = MillingInput {
        material: MaterialId::Alu,
        tool_material: ToolMaterial::Carbide,
        coating: Coating::Dlc,
        diameter_mm: 10.0,
        flutes: 3,
        stickout_mm: 30.0,
        doc_mm: 5.0,
        woc_pct: 0.50,
        agg_pct: 0.50,
        calc_mode: CalcMode::VcToRpm,
        user_feed_mmpm: None,
        user_vc_m_min: None,
        user_chipload_mm: None,
        max_rpm: Some(10000.0),
        cut_distance_mm: Some(500.0),
        passes: Some(1),
        unit_system: None,
        spindle_hp: None,
        max_feed_xy_mmpm: None,
    };

    let out = calculate_milling(&input);

    assert!(out.rpm > 1000.0 && out.rpm <= 10000.0, "RPM out of expected range: {}", out.rpm);
    assert!(out.feed_mmpm > 100.0, "Feed rate should be positive: {}", out.feed_mmpm);
    assert!(out.chipload_mm > 0.02 && out.chipload_mm < 0.2, "Chipload out of range: {}", out.chipload_mm);
    assert!(out.mrr_cm3_min > 0.0, "MRR should be positive: {}", out.mrr_cm3_min);
    assert!(out.power_hp > 0.0, "Power HP should be positive: {}", out.power_hp);
    assert!(out.deflection_um > 0.0, "Deflection should be positive: {}", out.deflection_um);
    assert!(out.gcode.contains("G01"), "G-code must contain feed moves");
    assert!(out.gcode.contains("M03"), "G-code must start spindle");
}

#[test]
fn test_chip_thinning_factor() {
    // Low radial engagement (10% WOC) should trigger chip thinning > 1.0
    let input_thin = MillingInput {
        material: MaterialId::Alu,
        tool_material: ToolMaterial::Carbide,
        coating: Coating::Uncoated,
        diameter_mm: 10.0,
        flutes: 3,
        stickout_mm: 25.0,
        doc_mm: 2.0,
        woc_pct: 0.10,
        agg_pct: 0.50,
        calc_mode: CalcMode::VcToRpm,
        user_feed_mmpm: None,
        user_vc_m_min: None,
        user_chipload_mm: None,
        max_rpm: Some(10000.0),
        cut_distance_mm: None,
        passes: None,
        unit_system: None,
        spindle_hp: None,
        max_feed_xy_mmpm: None,
    };
    let out_thin = calculate_milling(&input_thin);
    assert!(out_thin.chip_thinning_factor > 1.5, "Chip thinning factor should be > 1.5 for 10% WOC: {}", out_thin.chip_thinning_factor);

    // Full slotting (100% WOC) should have factor = 1.0
    let mut input_full = input_thin.clone();
    input_full.woc_pct = 1.0;
    let out_full = calculate_milling(&input_full);
    assert_eq!(out_full.chip_thinning_factor, 1.0, "Slotting should have CTM = 1.0");
}

#[test]
fn test_feed_to_rpm_mode() {
    let input = MillingInput {
        material: MaterialId::MildSteel,
        tool_material: ToolMaterial::Carbide,
        coating: Coating::Tialn,
        diameter_mm: 10.0,
        flutes: 4,
        stickout_mm: 30.0,
        doc_mm: 2.0,
        woc_pct: 0.50,
        agg_pct: 0.50,
        calc_mode: CalcMode::FeedToRpm,
        user_feed_mmpm: Some(1200.0),
        user_vc_m_min: None,
        user_chipload_mm: Some(0.05),
        max_rpm: Some(10000.0),
        cut_distance_mm: None,
        passes: None,
        unit_system: None,
        spindle_hp: None,
        max_feed_xy_mmpm: None,
    };

    let out = calculate_milling(&input);
    // Expected RPM = Feed / (Z * chipload) = 1200 / (4 * 0.05) = 6000 RPM
    assert_eq!(out.rpm, 6000.0, "Back-calculated RPM should equal 6000: {}", out.rpm);
    assert_eq!(out.feed_mmpm, 1200.0);
}

#[test]
fn test_drilling_peck_cycles() {
    // Deep hole: 8mm dia, 50mm depth => L/D = 6.25xD => G83 full retract
    let input_deep = DrillingInput {
        material: MaterialId::MildSteel,
        substrate: DrillSubstrate::Carbide,
        coating: Coating::Tialn,
        point_angle_deg: 135.0,
        hole_type: HoleType::Through,
        feed_scale: DrillFeedScale::Normal,
        diameter_mm: 8.0,
        depth_mm: 50.0,
        max_rpm: Some(10000.0),
    };
    let out_deep = calculate_drilling(&input_deep);
    assert!(out_deep.cycle_code.contains("G83"), "Expected G83 deep hole pecking: {}", out_deep.cycle_code);
    assert!(out_deep.thrust_force_n > 0.0, "Thrust force must be positive: {}", out_deep.thrust_force_n);

    // Shallow hole: 10mm dia, 15mm depth => L/D = 1.5xD => G81 single pass
    let mut input_shallow = input_deep.clone();
    input_shallow.diameter_mm = 10.0;
    input_shallow.depth_mm = 15.0;
    let out_shallow = calculate_drilling(&input_shallow);
    assert!(out_shallow.cycle_code.contains("G81"), "Expected G81 standard drilling: {}", out_shallow.cycle_code);
}

#[test]
fn test_rigid_tapping() {
    let input = TappingInput {
        tap_name: "M6x1.0".to_string(),
        rpm: 600.0,
    };
    let out = calculate_tapping(&input).expect("M6x1.0 tap must exist");
    // Feed = RPM * pitch = 600 * 1.0 = 600 mm/min
    assert_eq!(out.feed_mmpm, 600.0);
    assert_eq!(out.tap_drill, "5.0 mm");
    assert_eq!(out.peck_depth_mm, 3.0);

    let imperial_input = TappingInput {
        tap_name: "1/4-20 UNC".to_string(),
        rpm: 500.0,
    };
    let out_imp = calculate_tapping(&imperial_input).expect("1/4-20 UNC tap must exist");
    assert!(out_imp.feed_mmpm > 0.0);
    assert!(out_imp.tap_drill.contains("#7"));
}

#[test]
fn test_rotary_4th_axis() {
    let input = RotaryInput {
        part_diameter_mm: 50.0,
        linear_feed_mmpm: 500.0,
    };
    let out = calculate_rotary(&input);
    // deg/min = (500 / (π * 50)) * 360 = 1145.9
    assert!((out.deg_per_min - 1145.9).abs() < 1.0, "Expected ~1146 deg/min: {}", out.deg_per_min);
    assert!(out.rotary_rpm > 0.0);
    assert!(out.rev_time_sec > 0.0);
}

#[test]
fn test_lathe_tormach_limits() {
    // Test large diameter causing low target RPM => clamped to 75 RPM min
    let input_large = LatheInput {
        operation: LatheOperation::OdTurning,
        material_key: "titanium".to_string(),
        insert_grade: LatheInsertGrade::Carbide,
        work_diameter_mm: 500.0,
        shank_diameter_mm: 16.0,
        tool_overhang_mm: 35.0,
        nose_radius_mm: 0.4,
        ap_doc_mm: 1.0,
        fr_feed_rev_mm: 0.15,
        agg_pct: 0.50,
        user_vc_m_min: Some(20.0), // very low Vc on large dia
        face_diameter_mm: None,
        face_stock_mm: None,
        thread_pitch_mm: None,
        min_rpm: None,
        max_rpm: None,
        spindle_hp: None,
    };
    let out_large = calculate_lathe(&input_large);
    assert_eq!(out_large.rpm, 75.0, "RPM should be clamped to 75 RPM minimum");
    assert!(out_large.is_rpm_clamped);

    // Test Threading G-code
    let mut input_threading = input_large.clone();
    input_threading.operation = LatheOperation::Threading;
    input_threading.work_diameter_mm = 30.0;
    input_threading.thread_pitch_mm = Some(1.5);
    input_threading.user_vc_m_min = Some(100.0);
    let out_threading = calculate_lathe(&input_threading);
    assert!(out_threading.threading_gcode.is_some());
    let gcode = out_threading.threading_gcode.unwrap();
    assert!(gcode.contains("G76"), "Must contain G76 cycle");
}

#[test]
fn test_tool_advisor() {
    let input = AdvisorInput {
        material: MaterialId::Alu,
        operation: AdvisorOperation::Dynamic,
        tool_material: ToolMaterial::Carbide,
        coating: Coating::Dlc,
        diameter_mm: 12.0,
        flutes: 3,
        stickout_mm: 35.0,
        max_rpm: Some(10000.0),
    };
    let out = generate_tool_advice(&input);
    assert_eq!(out.rec_woc_pct, 12, "Dynamic adaptive milling should recommend 12% WOC");
    assert_eq!(out.rec_doc_ratio, 1.5, "Dynamic milling should recommend 1.5x D DOC");
    assert!(out.rec_rpm > 1000.0);
}

#[test]
fn test_material_parsing() {
    assert_eq!(parse_material_key("alu"), Some(MaterialId::Alu));
    assert_eq!(parse_material_key("mildsteel"), Some(MaterialId::MildSteel));
    assert_eq!(parse_material_key("304"), Some(MaterialId::Stainless));
    assert_eq!(parse_material_key("ti"), Some(MaterialId::Titanium));

    let reference = get_material_reference(MaterialId::Alu);
    assert!(reference.title.contains("Tool #9"));
    let def = get_material(MaterialId::Alu);
    assert_eq!(def.kc, 700.0);
}

#[test]
fn test_tool_inventory_serialization() {
    let tool = ToolItem {
        id: Some("tool_test".to_string()),
        name: "Test 8mm 3-Flute Carbide".to_string(),
        diameter: 8.0,
        flutes: 3,
        flute_length: Some(22.0),
        overall_length: Some(60.0),
        stickout: Some(28.0),
        tool_type: Some("flat".to_string()),
        corner_radius: Some(0.0),
        tool_material: Some("carbide".to_string()),
        coating: Some("dlc".to_string()),
        unit: Some("metric".to_string()),
        tool_number: Some(1),
    };

    let filename = sanitize_tool_filename(&tool.name);
    assert_eq!(filename, "test_8mm_3-flute_carbide.json");

    let serialized = serde_json::to_string(&tool).expect("Must serialize tool");
    let deserialized: ToolItem = serde_json::from_str(&serialized).expect("Must deserialize tool");
    assert_eq!(deserialized.name, tool.name);
    assert_eq!(deserialized.diameter, 8.0);
}

#[test]
fn test_lathe_hard_materials_do_not_fallback_to_aluminum() {
    use cnc_parameters_calculator::core::lathe::get_lathe_baseline;
    let alu = get_lathe_baseline("alu");
    let stainless = get_lathe_baseline("stainless");
    let titanium = get_lathe_baseline("titanium");
    let hardened = get_lathe_baseline("hardenedSteel");
    let inconel = get_lathe_baseline("inconel");

    assert!(stainless.vc_range.1 < alu.vc_range.0, "Stainless must be slower than aluminum");
    assert!(titanium.vc_range.1 < stainless.vc_range.0, "Titanium must be slower than stainless");
    assert!(hardened.vc_range.1 < alu.vc_range.0, "Hardened steel must not fall back to aluminum");
    assert!(inconel.vc_range.1 < titanium.vc_range.1, "Inconel must not fall back to aluminum");
}

#[test]
fn test_helical_bore_interpolation() {
    let input = HelicalInput {
        hole_diameter_mm: 16.0,
        tool_diameter_mm: 10.0,
        hole_depth_mm: 12.0,
        pitch_per_rev_mm: 0.8,
        cutting_feed_mmpm: 1000.0,
        rpm: 5000.0,
        climb_milling: true,
    };
    let out = calculate_helical(&input);
    // Helix diameter = 16 - 10 = 6mm; programmed feed = 1000 * (6/16) = 375 mm/min
    assert!((out.helix_diameter_mm - 6.0).abs() < 1e-6);
    assert!((out.programmed_feed_mmpm - 375.0).abs() < 1e-3);
    assert!(out.ramp_angle_deg > 0.0 && out.ramp_angle_deg < 5.0);
    assert_eq!(out.helical_revolutions, 15);
    assert!(out.gcode.contains("G03"));
}

#[test]
fn test_thread_milling_internal_and_external() {
    let internal = ThreadMillInput {
        major_diameter_mm: 12.0,
        pitch_mm: 1.75,
        tool_diameter_mm: 8.0,
        flutes: 3,
        thread_depth_mm: 15.0,
        rpm: 4000.0,
        chipload_mm: 0.04,
        is_external: false,
        radial_passes: 2,
    };
    let out_int = calculate_thread_mill(&internal);
    // Internal path dia = 12 - 8 = 4mm; linear feed = 480 mm/min; programmed feed = 480 * (4/12) = 160 mm/min
    assert!((out_int.path_diameter_mm - 4.0).abs() < 1e-6);
    assert!((out_int.programmed_feed_mmpm - 160.0).abs() < 1e-3);
    assert!(out_int.gcode.contains("G03"));

    let mut external = internal.clone();
    external.is_external = true;
    let out_ext = calculate_thread_mill(&external);
    // External path dia = 12 + 8 = 20mm; programmed feed = 480 * (20/12) = 800 mm/min
    assert!((out_ext.path_diameter_mm - 20.0).abs() < 1e-6);
    assert!((out_ext.programmed_feed_mmpm - 800.0).abs() < 1e-3);
    assert!(out_ext.gcode.contains("G02"));
}
