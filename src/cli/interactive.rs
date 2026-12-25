use std::io::{self, Write};
use crate::core::advisor::{generate_tool_advice, AdvisorInput, AdvisorOperation};
use crate::core::drilling::{calculate_drilling, DrillFeedScale, DrillSubstrate, DrillingInput, HoleType};
use crate::core::inventory::load_tools_from_directory;
use crate::core::lathe::{calculate_lathe, LatheInput, LatheInsertGrade, LatheOperation};
use crate::core::materials::{
    get_material, get_material_reference, parse_material_key, Coating, MaterialId, ToolMaterial,
};
use crate::core::milling::{calculate_milling, CalcMode, MillingInput};
use crate::core::tapping::{calculate_tapping, TappingInput};
use std::path::Path;

pub fn run_interactive_cli(tools_dir: &Path) {
    println!();
    println!("  ================================================================");
    println!("  🛠️  CNC Parameters Calculator — Engineering Suite (Rust)");
    println!("  ================================================================");

    loop {
        println!();
        println!("  Select Mode:");
        println!("    [1] CNC Milling Calculator (RPM, Feed, Power, Deflection, G-code)");
        println!("    [2] Drilling & Pecking Engine (Cycles G81/G73/G83, Thrust, Q-pecks)");
        println!("    [3] Rigid Tapping Calculator (Synchronous Feed, Metric & Imperial)");
        println!("    [4] Tormach 15L Lathe Turning (OD, Facing, Parting, Threading)");
        println!("    [5] Tool Advisor (Smart Recipes for HSM, Roughing, Finishing)");
        println!("    [6] Material Reference Guide & Tool #9 Benchmarks");
        println!("    [7] Tool Inventory Manager (JSON tool library)");
        println!("    [0] Exit CLI");
        println!();

        print!("  Enter choice (0-7): ");
        io::stdout().flush().unwrap();

        let mut input = String::new();
        if io::stdin().read_line(&mut input).is_err() {
            break;
        }
        let choice = input.trim();

        match choice {
            "1" => cli_milling(),
            "2" => cli_drilling(),
            "3" => cli_tapping(),
            "4" => cli_lathe(),
            "5" => cli_advisor(),
            "6" => cli_materials(),
            "7" => cli_inventory(tools_dir),
            "0" | "exit" | "q" => {
                println!("  Goodbye!");
                break;
            }
            _ => println!("  Invalid choice. Please select 0 to 7."),
        }
    }
}

fn prompt(msg: &str, default: &str) -> String {
    print!("  {} [default: {}]: ", msg, default);
    io::stdout().flush().unwrap();
    let mut input = String::new();
    io::stdin().read_line(&mut input).unwrap();
    let trimmed = input.trim();
    if trimmed.is_empty() {
        default.to_string()
    } else {
        trimmed.to_string()
    }
}

fn cli_milling() {
    println!("\n  --- [CNC Milling Calculator] ---");
    let mat_str = prompt("Material (alu, mildsteel, toolsteel, stainless, brass, delrin, titanium)", "alu");
    let mat_id = parse_material_key(&mat_str).unwrap_or(MaterialId::Alu);

    let dia_str = prompt("Tool Diameter in mm", "10.0");
    let dia_mm: f64 = dia_str.parse().unwrap_or(10.0);

    let flutes_str = prompt("Number of Flutes", "3");
    let flutes: u32 = flutes_str.parse().unwrap_or(3);

    let stickout_str = prompt("Stickout Length in mm", "30.0");
    let stickout_mm: f64 = stickout_str.parse().unwrap_or(30.0);

    let doc_str = prompt("Axial Depth of Cut (DOC) in mm", "5.0");
    let doc_mm: f64 = doc_str.parse().unwrap_or(5.0);

    let woc_pct_str = prompt("Radial Width of Cut (WOC) in % (e.g. 50)", "50");
    let woc_pct: f64 = woc_pct_str.parse::<f64>().unwrap_or(50.0) / 100.0;

    let fz_str = prompt("Feed per Tooth (fz) in mm/tooth (or 'auto')", "auto");
    let user_chipload_mm: Option<f64> = if fz_str.eq_ignore_ascii_case("auto") {
        None
    } else {
        fz_str.parse::<f64>().ok().filter(|&v| v > 0.0)
    };

    let input = MillingInput {
        material: mat_id,
        tool_material: ToolMaterial::Carbide,
        coating: Coating::Tialn,
        diameter_mm: dia_mm,
        flutes,
        stickout_mm,
        doc_mm,
        woc_pct,
        agg_pct: 0.5,
        calc_mode: CalcMode::VcToRpm,
        user_feed_mmpm: None,
        user_vc_m_min: None,
        user_chipload_mm,
        max_rpm: Some(10000.0),
        cut_distance_mm: Some(500.0),
        passes: Some(1),
        unit_system: None,
        spindle_hp: None,
        max_feed_xy_mmpm: None,
    };

    let out = calculate_milling(&input);

    println!("\n  ================== CALCULATION RESULTS ==================");
    println!("  Spindle Speed      : {:.0} RPM (Cutting Speed: {:.1} m/min | {:.0} SFM)", out.rpm, out.vc_m_min, out.sfm);
    println!("  Table Feed Rate    : {:.0} mm/min ({:.1} IPM)", out.feed_mmpm, out.feed_ipm);
    println!("  Plunge Feed Rate   : {:.0} mm/min ({:.1} IPM)", out.plunge_feed_mmpm, out.plunge_feed_ipm);
    println!("  Chipload per Tooth : {:.4} mm/t (Effective Chip: {:.4} mm)", out.chipload_mm, out.true_chip_thickness_mm);
    println!("  Chip Thinning Mult : {:.2}x", out.chip_thinning_factor);
    println!("  Material Removal   : {:.2} cm³/min ({:.2} in³/min)", out.mrr_cm3_min, out.mrr_in3_min);
    println!("  Spindle Power      : {:.2} HP ({:.2} kW) — Motor Load: {}%", out.power_hp, out.power_kw, out.load_pct);
    println!("  Spindle Torque     : {:.2} N·m ({:.2} ft-lb)", out.torque_nm, out.torque_ftlb);
    println!("  Tool Deflection    : {:.1} μm ({:.2} thou) — L/D Stickout: {:.2}x", out.deflection_um, out.deflection_thou, out.ld_ratio);
    println!("  Surface Roughness  : {:.1} μm Ra ({:.0} μin Ra)", out.surface_finish_ra_um, out.surface_finish_ra_microin);
    println!("  Cycle Time (500mm) : {:.0}m {:.0}s | Tool Life: {:.1} hrs", out.cycle_time_sec / 60.0, out.cycle_time_sec % 60.0, out.tool_life_hours);
    println!("  Coolant            : {}", out.coolant);

    if !out.warnings.is_empty() {
        println!("\n  ⚠️  OPERATIONAL WARNINGS:");
        for w in &out.warnings {
            println!("    • {}", w);
        }
    }

    println!("\n  G-Code Preview:\n{}", out.gcode);
}

fn cli_drilling() {
    println!("\n  --- [Drilling & Pecking Engine] ---");
    let mat_str = prompt("Material (alu, mildsteel, toolsteel, stainless, brass)", "mildsteel");
    let mat_id = parse_material_key(&mat_str).unwrap_or(MaterialId::MildSteel);

    let dia_str = prompt("Drill Diameter in mm", "8.0");
    let dia_mm: f64 = dia_str.parse().unwrap_or(8.0);

    let depth_str = prompt("Hole Depth in mm", "35.0");
    let depth_mm: f64 = depth_str.parse().unwrap_or(35.0);

    let hole_type_str = prompt("Hole Type (through / blind)", "through");
    let hole_type = if hole_type_str.starts_with('t') { HoleType::Through } else { HoleType::Blind };

    let input = DrillingInput {
        material: mat_id,
        substrate: DrillSubstrate::Carbide,
        coating: Coating::Tialn,
        point_angle_deg: 135.0,
        hole_type,
        feed_scale: DrillFeedScale::Normal,
        diameter_mm: dia_mm,
        depth_mm,
        max_rpm: Some(10000.0),
    };

    let out = calculate_drilling(&input);

    println!("\n  ================== DRILLING RESULTS ==================");
    println!("  Spindle Speed      : {:.0} RPM (Vc: {:.1} m/min | {:.0} SFM)", out.rpm, out.vc_m_min, out.sfm);
    println!("  Plunge Feed Rate   : {:.0} mm/min ({:.1} IPM)", out.feed_mmpm, out.feed_ipm);
    println!("  Feed per Revolution: {:.3} mm/rev", out.feed_per_rev_mm);
    println!("  Drill Tip Length   : {:.2} mm (Total Travel: {:.2} mm)", out.tip_length_mm, out.total_travel_mm);
    println!("  Hole L/D Ratio     : {:.2}xD", out.ld_ratio);
    println!("  Recommended Cycle  : {}", out.cycle_code);
    println!("  Pecking Depths     : Q1={:.1}mm, Qsub={:.1}mm, Qmin={:.1}mm", out.q1_peck_mm, out.qsub_peck_mm, out.qmin_peck_mm);
    println!("  Thrust Force       : {:.0} N ({:.1} lbf) | Torque: {:.2} N·m", out.thrust_force_n, out.thrust_force_lbf, out.torque_nm);
    println!("  Estimated Time     : {:.1} sec ({} pecks)", out.total_time_sec, out.num_pecks);

    if !out.warnings.is_empty() {
        println!("\n  ⚠️  DRILL WARNINGS:");
        for w in &out.warnings {
            println!("    • {}", w);
        }
    }
}

fn cli_tapping() {
    println!("\n  --- [Rigid Tapping Calculator] ---");
    let tap_name = prompt("Tap Standard (e.g. M6x1.0, M8x1.25, 1/4-20 UNC)", "M6x1.0");
    let rpm_str = prompt("Tapping Spindle RPM", "500");
    let rpm: f64 = rpm_str.parse().unwrap_or(500.0);

    let input = TappingInput { tap_name, rpm };
    if let Some(out) = calculate_tapping(&input) {
        println!("\n  ================== TAPPING RESULTS ==================");
        println!("  Tap Size           : {}", out.tap_name);
        println!("  Pre-Drill Tap Size : {}", out.tap_drill);
        println!("  Thread Pitch       : {:.3} mm ({:.4} in)", out.pitch_mm, out.pitch_in);
        println!("  Spindle Speed      : {:.0} RPM", out.rpm);
        println!("  Synchronous Feed   : {:.1} mm/min ({:.1} IPM)", out.feed_mmpm, out.feed_ipm);
        println!("  Rec Peck Depth     : {:.2} mm (3x Pitch)", out.peck_depth_mm);
    } else {
        println!("  Unknown tap size.");
    }
}

fn cli_lathe() {
    println!("\n  --- [Tormach 15L Lathe Turning] ---");
    let mat_str = prompt("Material (aluminum, steel_1018, steel_4140, brass)", "aluminum");
    let dia_str = prompt("Workpiece Diameter in mm", "50.0");
    let dia_mm: f64 = dia_str.parse().unwrap_or(50.0);

    let ap_str = prompt("Depth of Cut (ap) in mm", "1.5");
    let ap_mm: f64 = ap_str.parse().unwrap_or(1.5);

    let fr_str = prompt("Feed per Rev (fr) in mm/rev", "0.20");
    let fr_mm: f64 = fr_str.parse().unwrap_or(0.20);

    let input = LatheInput {
        operation: LatheOperation::OdTurning,
        material_key: mat_str,
        insert_grade: LatheInsertGrade::Carbide,
        work_diameter_mm: dia_mm,
        shank_diameter_mm: 16.0,
        tool_overhang_mm: 40.0,
        nose_radius_mm: 0.4,
        ap_doc_mm: ap_mm,
        fr_feed_rev_mm: fr_mm,
        agg_pct: 0.5,
        user_vc_m_min: None,
        face_diameter_mm: None,
        face_stock_mm: None,
        thread_pitch_mm: None,
        min_rpm: None,
        max_rpm: None,
        spindle_hp: None,
    };

    let out = calculate_lathe(&input);

    println!("\n  ================== LATHE RESULTS ==================");
    println!("  Spindle RPM        : {:.0} RPM (Cutting Speed: {:.1} m/min | {:.0} SFM)", out.rpm, out.vc_actual_m_min, out.sfm_actual);
    println!("  Feed Rate          : {:.0} mm/min ({:.1} IPM)", out.feed_mmpm, out.feed_ipm);
    println!("  Material Removal   : {:.2} cm³/min ({:.2} in³/min)", out.mrr_cm3_min, out.mrr_in3_min);
    println!("  Spindle Power      : {:.2} HP ({:.2} kW) — Motor Load: {}%", out.power_hp, out.power_kw, out.load_pct);
    println!("  Cutting Force (Fc) : {:.0} N ({:.1} lbf)", out.cutting_force_n, out.cutting_force_lbf);
    println!("  Tool Deflection    : {:.1} μm ({:.2} thou)", out.deflection_um, out.deflection_thou);
    println!("  Surface Finish     : {:.2} μm Ra ({:.1} μin Ra)", out.surface_finish_ra_um, out.surface_finish_ra_microin);
    println!("  Coolant            : {}", out.coolant);
}

fn cli_advisor() {
    println!("\n  --- [Tool Advisor] ---");
    let mat_str = prompt("Material (alu, mildsteel, toolsteel, stainless)", "alu");
    let mat_id = parse_material_key(&mat_str).unwrap_or(MaterialId::Alu);

    let op_str = prompt("Operation (dynamic, roughing, slotting, finishing, facing)", "dynamic");
    let op = match op_str.to_lowercase().as_str() {
        "roughing" => AdvisorOperation::Roughing,
        "slotting" => AdvisorOperation::Slotting,
        "finishing" => AdvisorOperation::Finishing,
        "facing" => AdvisorOperation::Facing,
        _ => AdvisorOperation::Dynamic,
    };

    let dia_str = prompt("Tool Diameter in mm", "10.0");
    let dia_mm: f64 = dia_str.parse().unwrap_or(10.0);

    let input = AdvisorInput {
        material: mat_id,
        operation: op,
        tool_material: ToolMaterial::Carbide,
        coating: Coating::Dlc,
        diameter_mm: dia_mm,
        flutes: 3,
        stickout_mm: 30.0,
        max_rpm: Some(10000.0),
    };

    let out = generate_tool_advice(&input);

    println!("\n  ================== ADVISOR RECOMMENDATION ==================");
    println!("  Recommended Speed  : {:.0} RPM (Vc: {:.1} m/min | {:.0} SFM)", out.rec_rpm, out.rec_vc_m_min, out.rec_sfm);
    println!("  Recommended Feed   : {:.0} mm/min ({:.1} IPM)", out.rec_feed_mmpm, out.rec_feed_ipm);
    println!("  Chipload (fz)      : {:.4} mm/tooth", out.rec_fz_mm);
    println!("  Axial DOC          : {:.2} mm ({:.2}x Diameter)", out.rec_doc_mm, out.rec_doc_ratio);
    println!("  Radial WOC         : {:.2} mm ({}% Tool Engagement)", out.rec_woc_mm, out.rec_woc_pct);
    println!("  MRR & Power        : {:.2} cm³/min | {:.2} HP ({}% load)", out.mrr_cm3_min, out.power_hp, out.load_pct);
    println!("  Deflection Risk    : {}", out.deflection_grade);
    println!("  Coolant Strategy   : {}", out.coolant);
}

fn cli_materials() {
    println!("\n  --- [Material Database & Tool #9 Benchmarks] ---");
    let list = [
        MaterialId::Alu, MaterialId::MildSteel, MaterialId::ToolSteel,
        MaterialId::Stainless, MaterialId::Brass, MaterialId::Delrin,
        MaterialId::Titanium, MaterialId::HardenedSteel, MaterialId::Wood,
        MaterialId::Inconel,
    ];
    for id in list {
        let mat = get_material(id);
        let reference = get_material_reference(id);
        println!("\n  • {}", mat.name);
        println!("    Kc (Specific Cutting Force): {:.0} N/mm² | Max Ramp: {:.1}°", mat.kc, mat.max_ramp_angle);
        println!("    Carbide SFM: {:.0}–{:.0} | HSS SFM: {:.0}–{:.0}", mat.sfm_carbide.0, mat.sfm_carbide.1, mat.sfm_hss.0, mat.sfm_hss.1);
        println!("    Tool #9 Benchmark: {}", reference.rpm_range);
        println!("    Coolant: {}", mat.coolant);
        println!("    Shop Tip: {}", reference.tip);
    }
}

fn cli_inventory(tools_dir: &Path) {
    println!("\n  --- [Tool Inventory] ---");
    let tools = load_tools_from_directory(tools_dir);
    if tools.is_empty() {
        println!("  No tools found in directory: {:?}", tools_dir);
    } else {
        println!("  Found {} tools in inventory:", tools.len());
        for (name, tool) in tools {
            println!(
                "  • \"{}\" | D={:.2}mm, Z={}, FluteLen={:?}mm, Stickout={:?}mm, Coating={:?}",
                name, tool.diameter, tool.flutes, tool.flute_length, tool.stickout, tool.coating
            );
        }
    }
}
