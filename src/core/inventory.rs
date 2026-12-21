use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::Path;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ToolItem {
    #[serde(default)]
    pub id: Option<String>,
    pub name: String,
    pub diameter: f64,
    pub flutes: u32,
    #[serde(rename = "fluteLength", default)]
    pub flute_length: Option<f64>,
    #[serde(rename = "overallLength", default)]
    pub overall_length: Option<f64>,
    #[serde(default)]
    pub stickout: Option<f64>,
    #[serde(rename = "toolType", default)]
    pub tool_type: Option<String>,
    #[serde(rename = "cornerRadius", default)]
    pub corner_radius: Option<f64>,
    #[serde(rename = "toolMaterial", default)]
    pub tool_material: Option<String>,
    #[serde(default)]
    pub coating: Option<String>,
    #[serde(default)]
    pub unit: Option<String>,
    #[serde(rename = "toolNumber", default)]
    pub tool_number: Option<u32>,
}

pub fn sanitize_tool_filename(name: &str) -> String {
    let sanitized: String = name
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() || c == '_' || c == '-' { c } else { '_' })
        .collect();
    format!("{}.json", sanitized.to_lowercase())
}

pub fn load_tools_from_directory<P: AsRef<Path>>(dir: P) -> HashMap<String, ToolItem> {
    let mut map = HashMap::new();
    if let Ok(entries) = fs::read_dir(dir) {
        for entry in entries.flatten() {
            let path = entry.path();
            if path.extension().map_or(false, |ext| ext == "json") {
                if let Ok(content) = fs::read_to_string(&path) {
                    if let Ok(tool) = serde_json::from_str::<ToolItem>(&content) {
                        map.insert(tool.name.clone(), tool);
                    }
                }
            }
        }
    }
    map
}

pub fn save_tool_to_directory<P: AsRef<Path>>(dir: P, tool: &ToolItem) -> Result<String, String> {
    let filename = sanitize_tool_filename(&tool.name);
    let path = dir.as_ref().join(&filename);
    let json_str = serde_json::to_string_pretty(tool).map_err(|e| e.to_string())?;
    fs::write(&path, json_str).map_err(|e| e.to_string())?;
    Ok(filename)
}

pub fn delete_tool_from_directory<P: AsRef<Path>>(dir: P, tool_name: &str) -> Result<(), String> {
    let filename = sanitize_tool_filename(tool_name);
    let path = dir.as_ref().join(&filename);
    if path.exists() {
        fs::remove_file(&path).map_err(|e| e.to_string())?;
    }
    Ok(())
}

