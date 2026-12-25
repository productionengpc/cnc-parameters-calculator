use serde::{Deserialize, Serialize};
use super::milling::IN_TO_MM;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HelicalInput {
    pub hole_diameter_mm: f64,
    pub tool_diameter_mm: f64,
    pub hole_depth_mm: f64,
    pub pitch_per_rev_mm: f64,
    pub cutting_feed_mmpm: f64,
    pub rpm: f64,
    #[serde(default = "default_true")]
    pub climb_milling: bool,
}

fn default_true() -> bool {
    true
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HelicalOutput {
    pub helix_diameter_mm: f64,
    pub helix_radius_mm: f64,
    pub programmed_feed_mmpm: f64,
    pub programmed_feed_ipm: f64,
    pub feed_reduction_pct: f64,
    pub ramp_angle_deg: f64,
    pub helical_revolutions: u32,
    pub path_length_mm: f64,
    pub cycle_time_sec: f64,
    pub warnings: Vec<String>,
    pub gcode: String,
}

pub fn calculate_helical(input: &HelicalInput) -> HelicalOutput {
    let d_hole = input.hole_diameter_mm.max(0.5);
    let d_tool = input.tool_diameter_mm.max(0.1);
    let depth = input.hole_depth_mm.max(0.1);
    let pitch = input.pitch_per_rev_mm.max(0.05);
    let f_cut = input.cutting_feed_mmpm.max(1.0);
    let rpm = input.rpm.max(100.0);

    let mut warnings = Vec::new();
    let helix_dia = (d_hole - d_tool).max(0.0);
    let helix_rad = helix_dia / 2.0;

    if d_tool >= d_hole {
        warnings.push("Tool diameter must be smaller than the target hole diameter!".to_string());
        return HelicalOutput {
            helix_diameter_mm: 0.0,
            helix_radius_mm: 0.0,
            programmed_feed_mmpm: 0.0,
            programmed_feed_ipm: 0.0,
            feed_reduction_pct: 100.0,
            ramp_angle_deg: 0.0,
            helical_revolutions: 0,
            path_length_mm: 0.0,
            cycle_time_sec: 0.0,
            warnings,
            gcode: "; Invalid geometry: Tool diameter >= Hole diameter".to_string(),
        };
    }

    let ratio = d_tool / d_hole;
    if ratio > 0.75 {
        warnings.push(format!(
            "Tool is {:.0}% of hole diameter — tight chip evacuation! Consider a smaller endmill (<75% of hole diameter).",
            ratio * 100.0
        ));
    } else if ratio < 0.45 {
        warnings.push(format!(
            "Tool is only {:.0}% of hole diameter — leaves an unmachined center core unless pre-drilled or pocketed.",
            ratio * 100.0
        ));
    }

    // Internal circular interpolation center-line feed compensation
    let f_prog = f_cut * (helix_dia / d_hole);
    let feed_reduction_pct = (1.0 - (helix_dia / d_hole)) * 100.0;

    let circumference = std::f64::consts::PI * helix_dia;
    let ramp_angle_deg = (pitch / circumference).atan().to_degrees();

    if ramp_angle_deg > 3.5 {
        warnings.push(format!(
            "Steep helical ramp angle ({:.2}°)! Reduce pitch per revolution to keep ramp angle under 2–3°.",
            ramp_angle_deg
        ));
    }

    let helical_revolutions = (depth / pitch).ceil().max(1.0) as u32;
    let total_z_per_rev = depth / (helical_revolutions as f64);
    let single_rev_len = (circumference * circumference + total_z_per_rev * total_z_per_rev).sqrt();
    // Add 1 flat bottom cleanup circle
    let path_length_mm = single_rev_len * (helical_revolutions as f64) + circumference;
    let cycle_time_sec = if f_prog > 0.0 {
        (path_length_mm / f_prog) * 60.0
    } else {
        0.0
    };

    let arc_cmd = if input.climb_milling { "G03" } else { "G02" };
    let mode_label = if input.climb_milling { "Climb (CCW)" } else { "Conventional (CW)" };
    let gcode = format!(
        "; Helical Bore Interpolation ({} | D_hole={:.2}mm, D_tool={:.2}mm)\n\
         G90 G17 G21\n\
         M03 S{:.0}\n\
         G00 X0.000 Y0.000 Z5.000\n\
         G00 Z1.000\n\
         G01 X{:.3} Y0.000 F{:.0} ; Lead-in to helix radius\n\
         {} X{:.3} Y0.000 I-{:.3} J0.000 Z-{:.3} P{} F{:.0} ; Helical ramp ({:.2} deg)\n\
         {} X{:.3} Y0.000 I-{:.3} J0.000 F{:.0} ; Flat bottom finish pass\n\
         G01 X0.000 Y0.000 ; Return to center\n\
         G00 Z5.000",
        mode_label,
        d_hole,
        d_tool,
        rpm,
        helix_rad,
        f_prog,
        arc_cmd,
        helix_rad,
        helix_rad,
        depth,
        helical_revolutions,
        f_prog,
        ramp_angle_deg,
        arc_cmd,
        helix_rad,
        helix_rad,
        f_prog
    );

    HelicalOutput {
        helix_diameter_mm: helix_dia,
        helix_radius_mm: helix_rad,
        programmed_feed_mmpm: f_prog,
        programmed_feed_ipm: f_prog / IN_TO_MM,
        feed_reduction_pct,
        ramp_angle_deg,
        helical_revolutions,
        path_length_mm,
        cycle_time_sec,
        warnings,
        gcode,
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ThreadMillInput {
    pub major_diameter_mm: f64,
    pub pitch_mm: f64,
    pub tool_diameter_mm: f64,
    pub flutes: u32,
    pub thread_depth_mm: f64,
    pub rpm: f64,
    pub chipload_mm: f64,
    #[serde(default)]
    pub is_external: bool,
    #[serde(default = "default_passes")]
    pub radial_passes: u32,
}

fn default_passes() -> u32 {
    2
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ThreadMillOutput {
    pub minor_diameter_mm: f64,
    pub thread_height_mm: f64,
    pub path_diameter_mm: f64,
    pub path_radius_mm: f64,
    pub linear_feed_mmpm: f64,
    pub programmed_feed_mmpm: f64,
    pub programmed_feed_ipm: f64,
    pub radial_doc_per_pass_mm: f64,
    pub cycle_time_sec: f64,
    pub warnings: Vec<String>,
    pub gcode: String,
}

pub fn calculate_thread_mill(input: &ThreadMillInput) -> ThreadMillOutput {
    let d_major = input.major_diameter_mm.max(1.0);
    let pitch = input.pitch_mm.max(0.2);
    let d_tool = input.tool_diameter_mm.max(0.5);
    let flutes = input.flutes.max(1) as f64;
    let depth = input.thread_depth_mm.max(pitch);
    let rpm = input.rpm.max(100.0);
    let fz = input.chipload_mm.max(0.005);
    let passes = input.radial_passes.max(1);

    let mut warnings = Vec::new();
    // Standard 60-degree ISO metric thread depth
    let thread_height_mm = 0.6134 * pitch;
    let minor_diameter_mm = (d_major - 1.08253 * pitch).max(0.1);

    if !input.is_external && d_tool >= minor_diameter_mm {
        warnings.push(format!(
            "Thread mill diameter ({:.2} mm) must be smaller than the minor/pre-drill diameter ({:.2} mm)!",
            d_tool, minor_diameter_mm
        ));
    }
    if !input.is_external && d_tool > d_major * 0.75 {
        warnings.push("Thread mill exceeds 75% of major diameter — check clearance and chip evacuation.".to_string());
    }

    let linear_feed_mmpm = rpm * flutes * fz;

    let (path_diameter_mm, programmed_feed_mmpm, arc_cmd, dir_note) = if input.is_external {
        let p_dia = d_major + d_tool;
        let f_prog = linear_feed_mmpm * (p_dia / d_major);
        (p_dia, f_prog, "G02", "External RH Climb (Top-Down CW)")
    } else {
        let p_dia = (d_major - d_tool).max(0.01);
        let f_prog = linear_feed_mmpm * (p_dia / d_major);
        (p_dia, f_prog, "G03", "Internal RH Climb (Bottom-Up CCW)")
    };

    let path_radius_mm = path_diameter_mm / 2.0;
    let radial_doc_per_pass_mm = thread_height_mm / (passes as f64);

    let circumference = std::f64::consts::PI * path_diameter_mm;
    let single_pitch_len = (circumference * circumference + pitch * pitch).sqrt();
    let cycle_time_sec = if programmed_feed_mmpm > 0.0 {
        ((single_pitch_len * (passes as f64)) / programmed_feed_mmpm) * 60.0
    } else {
        0.0
    };

    let z_start = if input.is_external { 0.0 } else { -depth };
    let z_end = if input.is_external { -pitch } else { -depth + pitch };

    let gcode = format!(
        "; Thread Milling ({} | M{:.1}x{:.2} | {} radial pass{})\n\
         G90 G17 G21\n\
         M03 S{:.0}\n\
         G00 X0.000 Y0.000 Z5.000\n\
         G00 Z{:.3}\n\
         G01 X{:.3} Y0.000 F{:.0} ; Radial engage to full thread radius\n\
         {} X{:.3} Y0.000 I-{:.3} J0.000 Z{:.3} F{:.0} ; 1-pitch helical thread pass\n\
         G01 X0.000 Y0.000 ; Disengage to center\n\
         G00 Z5.000",
        dir_note,
        d_major,
        pitch,
        passes,
        if passes > 1 { "es" } else { "" },
        rpm,
        z_start,
        path_radius_mm,
        programmed_feed_mmpm,
        arc_cmd,
        path_radius_mm,
        path_radius_mm,
        z_end,
        programmed_feed_mmpm
    );

    ThreadMillOutput {
        minor_diameter_mm,
        thread_height_mm,
        path_diameter_mm,
        path_radius_mm,
        linear_feed_mmpm,
        programmed_feed_mmpm,
        programmed_feed_ipm: programmed_feed_mmpm / IN_TO_MM,
        radial_doc_per_pass_mm,
        cycle_time_sec,
        warnings,
        gcode,
    }
}
