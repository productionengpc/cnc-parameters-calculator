use std::path::Path;
use crate::core::advisor::{generate_tool_advice, AdvisorInput};
use crate::core::drilling::{calculate_drilling, DrillingInput};
use crate::core::helpers::{
    calculate_helical, calculate_thread_mill, HelicalInput, ThreadMillInput,
};
use crate::core::inventory::{
    delete_tool_from_directory, load_tools_from_directory, save_tool_to_directory, ToolItem,
};
use crate::core::lathe::{calculate_lathe, LatheInput};
use crate::core::materials::{get_material, get_material_reference, MaterialId};
use crate::core::milling::{calculate_milling, MillingInput};
use crate::core::rotary::{calculate_rotary, RotaryInput};
use crate::core::tapping::{calculate_tapping, TappingInput};

pub struct ApiResponse {
    pub status: u16,
    pub content_type: &'static str,
    pub body: Vec<u8>,
}

impl ApiResponse {
    pub fn json(status: u16, body_str: String) -> Self {
        ApiResponse {
            status,
            content_type: "application/json; charset=utf-8",
            body: body_str.into_bytes(),
        }
    }

    pub fn ok_json<T: serde::Serialize>(val: &T) -> Self {
        match serde_json::to_string(val) {
            Ok(s) => Self::json(200, s),
            Err(e) => Self::error(500, &format!("JSON serialization error: {}", e)),
        }
    }

    pub fn error(status: u16, msg: &str) -> Self {
        let err_json = format!(r#"{{"error": "{}"}}"#, msg.replace('"', "\\\""));
        Self::json(status, err_json)
    }
}

pub fn handle_api(
    method: &str,
    path: &str,
    body: &[u8],
    tools_dir: &Path,
) -> ApiResponse {
    match (method, path) {
        ("POST", "/api/calculate/milling") => {
            match serde_json::from_slice::<MillingInput>(body) {
                Ok(input) => {
                    let out = calculate_milling(&input);
                    ApiResponse::ok_json(&out)
                }
                Err(e) => ApiResponse::error(400, &format!("Invalid milling input: {}", e)),
            }
        }
        ("POST", "/api/calculate/drilling") => {
            match serde_json::from_slice::<DrillingInput>(body) {
                Ok(input) => {
                    let out = calculate_drilling(&input);
                    ApiResponse::ok_json(&out)
                }
                Err(e) => ApiResponse::error(400, &format!("Invalid drilling input: {}", e)),
            }
        }
        ("POST", "/api/calculate/tapping") => {
            match serde_json::from_slice::<TappingInput>(body) {
                Ok(input) => match calculate_tapping(&input) {
                    Some(out) => ApiResponse::ok_json(&out),
                    None => ApiResponse::error(404, "Tap standard or size not found"),
                },
                Err(e) => ApiResponse::error(400, &format!("Invalid tapping input: {}", e)),
            }
        }
        ("POST", "/api/calculate/rotary") => {
            match serde_json::from_slice::<RotaryInput>(body) {
                Ok(input) => {
                    let out = calculate_rotary(&input);
                    ApiResponse::ok_json(&out)
                }
                Err(e) => ApiResponse::error(400, &format!("Invalid rotary input: {}", e)),
            }
        }
        ("POST", "/api/calculate/lathe") => {
            match serde_json::from_slice::<LatheInput>(body) {
                Ok(input) => {
                    let out = calculate_lathe(&input);
                    ApiResponse::ok_json(&out)
                }
                Err(e) => ApiResponse::error(400, &format!("Invalid lathe input: {}", e)),
            }
        }
        ("POST", "/api/calculate/advisor") => {
            match serde_json::from_slice::<AdvisorInput>(body) {
                Ok(input) => {
                    let out = generate_tool_advice(&input);
                    ApiResponse::ok_json(&out)
                }
                Err(e) => ApiResponse::error(400, &format!("Invalid advisor input: {}", e)),
            }
        }
        ("POST", "/api/calculate/helical") => {
            match serde_json::from_slice::<HelicalInput>(body) {
                Ok(input) => {
                    let out = calculate_helical(&input);
                    ApiResponse::ok_json(&out)
                }
                Err(e) => ApiResponse::error(400, &format!("Invalid helical input: {}", e)),
            }
        }
        ("POST", "/api/calculate/thread_mill") => {
            match serde_json::from_slice::<ThreadMillInput>(body) {
                Ok(input) => {
                    let out = calculate_thread_mill(&input);
                    ApiResponse::ok_json(&out)
                }
                Err(e) => ApiResponse::error(400, &format!("Invalid thread mill input: {}", e)),
            }
        }
        ("GET", "/api/materials") => {
            let materials = vec![
                get_material(MaterialId::Alu),
                get_material(MaterialId::MildSteel),
                get_material(MaterialId::ToolSteel),
                get_material(MaterialId::Stainless),
                get_material(MaterialId::Brass),
                get_material(MaterialId::Delrin),
                get_material(MaterialId::Titanium),
                get_material(MaterialId::HardenedSteel),
                get_material(MaterialId::Wood),
                get_material(MaterialId::Inconel),
            ];
            ApiResponse::ok_json(&materials)
        }
        ("GET", path) if path.starts_with("/api/materials/") => {
            let key = &path["/api/materials/".len()..];
            match crate::core::materials::parse_material_key(key) {
                Some(id) => {
                    let def = get_material(id);
                    let reference = get_material_reference(id);
                    #[derive(serde::Serialize)]
                    struct MatDetails {
                        def: crate::core::materials::MaterialDef,
                        reference: crate::core::materials::MaterialReference,
                    }
                    ApiResponse::ok_json(&MatDetails { def, reference })
                }
                None => ApiResponse::error(404, "Material not found"),
            }
        }
        ("GET", "/api/tools") => {
            let tools = load_tools_from_directory(tools_dir);
            ApiResponse::ok_json(&tools)
        }
        ("POST", "/api/tools") => {
            match serde_json::from_slice::<ToolItem>(body) {
                Ok(tool) => match save_tool_to_directory(tools_dir, &tool) {
                    Ok(filename) => {
                        #[derive(serde::Serialize)]
                        struct SavedResp {
                            success: bool,
                            filename: String,
                            tool: ToolItem,
                        }
                        ApiResponse::ok_json(&SavedResp {
                            success: true,
                            filename,
                            tool,
                        })
                    }
                    Err(e) => ApiResponse::error(500, &format!("Could not save tool: {}", e)),
                },
                Err(e) => ApiResponse::error(400, &format!("Invalid tool JSON: {}", e)),
            }
        }
        ("DELETE", path) if path.starts_with("/api/tools/") => {
            let tool_name = &path["/api/tools/".len()..];
            let decoded_name = urlencoding_decode(tool_name);
            match delete_tool_from_directory(tools_dir, &decoded_name) {
                Ok(_) => {
                    let json = format!(r#"{{"success": true, "deleted": "{}"}}"#, decoded_name);
                    ApiResponse::json(200, json)
                }
                Err(e) => ApiResponse::error(500, &format!("Could not delete tool: {}", e)),
            }
        }
        _ => ApiResponse::error(404, "API endpoint not found"),
    }
}

fn urlencoding_decode(s: &str) -> String {
    let mut result = String::new();
    let mut chars = s.chars();
    while let Some(c) = chars.next() {
        if c == '%' {
            let hex: String = chars.by_ref().take(2).collect();
            if hex.len() == 2 {
                if let Ok(byte) = u8::from_str_radix(&hex, 16) {
                    result.push(byte as char);
                    continue;
                }
            }
            result.push('%');
            result.push_str(&hex);
        } else if c == '+' {
            result.push(' ');
        } else {
            result.push(c);
        }
    }
    result
}

