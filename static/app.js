// CNC Milling Speeds & Feeds Pro Engine (v2.9 - Feed→RPM Mode, mm/min Default, Drill Tab)

const MATERIALS = {
  alu: {
    name: 'Aluminum (6061-T6 / 7075)',
    sfmCarbide: [600, 1400], sfmHSS: [250, 450], sfmCobalt: [300, 550],
    chipCarbide: [[3, 0.025, 0.08], [9, 0.05, 0.15], [19, 0.10, 0.25]],
    chipHSS:     [[3, 0.015, 0.05], [9, 0.03, 0.08], [19, 0.05, 0.12]],
    chipCobalt:  [[3, 0.018, 0.06], [9, 0.035, 0.10], [19, 0.06, 0.15]],
    Kc: 700,
    drillFactor: 1.3,
    coolant: 'Flood Coolant or Air Blast / MQL (Prevents Built-Up Edge)',
    maxRampAngle: 3.5
  },
  mildSteel: {
    name: 'Mild Steel (1018 / A36)',
    sfmCarbide: [350, 600], sfmHSS: [70, 110], sfmCobalt: [90, 140],
    chipCarbide: [[3, 0.015, 0.04], [9, 0.03, 0.08], [19, 0.06, 0.15]],
    chipHSS:     [[3, 0.008, 0.02], [9, 0.015, 0.035], [19, 0.03, 0.06]],
    chipCobalt:  [[3, 0.010, 0.025], [9, 0.020, 0.045], [19, 0.04, 0.08]],
    Kc: 1500,
    drillFactor: 1.0,
    coolant: 'Flood Coolant or High-Pressure Oil',
    maxRampAngle: 2.0
  },
  toolSteel: {
    name: 'Alloy / Tool Steel (4140 / D2)',
    sfmCarbide: [250, 420], sfmHSS: [50, 85], sfmCobalt: [60, 100],
    chipCarbide: [[3, 0.010, 0.03], [9, 0.025, 0.06], [19, 0.05, 0.10]],
    chipHSS:     [[3, 0.005, 0.015], [9, 0.010, 0.025], [19, 0.02, 0.045]],
    chipCobalt:  [[3, 0.007, 0.018], [9, 0.014, 0.030], [19, 0.025, 0.055]],
    Kc: 2100,
    drillFactor: 0.8,
    coolant: 'Flood Coolant with EP Additives',
    maxRampAngle: 1.5
  },
  stainless: {
    name: 'Stainless Steel (304 / 316)',
    sfmCarbide: [160, 320], sfmHSS: [40, 75], sfmCobalt: [50, 90],
    chipCarbide: [[3, 0.010, 0.025], [9, 0.020, 0.05], [19, 0.04, 0.09]],
    chipHSS:     [[3, 0.005, 0.012], [9, 0.010, 0.02], [19, 0.018, 0.035]],
    chipCobalt:  [[3, 0.006, 0.015], [9, 0.012, 0.025], [19, 0.022, 0.045]],
    Kc: 2200,
    drillFactor: 0.7,
    coolant: 'High Pressure Flood Coolant (Crucial for Work-Hardening)',
    maxRampAngle: 1.5
  },
  brass: {
    name: 'Brass / Bronze',
    sfmCarbide: [500, 850], sfmHSS: [150, 260], sfmCobalt: [180, 300],
    chipCarbide: [[3, 0.020, 0.06], [9, 0.04, 0.10], [19, 0.08, 0.18]],
    chipHSS:     [[3, 0.012, 0.03], [9, 0.025, 0.06], [19, 0.05, 0.10]],
    chipCobalt:  [[3, 0.015, 0.035], [9, 0.030, 0.07], [19, 0.06, 0.12]],
    Kc: 800,
    drillFactor: 1.4,
    coolant: 'Dry or Air Blast (Flood if High Speed)',
    maxRampAngle: 3.0
  },
  delrin: {
    name: 'Delrin / Acetal / Plastics',
    sfmCarbide: [600, 1200], sfmHSS: [350, 600], sfmCobalt: [400, 700],
    chipCarbide: [[3, 0.030, 0.10], [9, 0.06, 0.18], [19, 0.12, 0.30]],
    chipHSS:     [[3, 0.020, 0.06], [9, 0.04, 0.10], [19, 0.08, 0.18]],
    chipCobalt:  [[3, 0.025, 0.07], [9, 0.05, 0.12], [19, 0.10, 0.22]],
    Kc: 300,
    drillFactor: 1.6,
    coolant: 'Dry / Compressed Air Blow (Avoid Solvents)',
    maxRampAngle: 4.0
  },
  titanium: {
    name: 'Titanium (Ti-6Al-4V)',
    sfmCarbide: [110, 220], sfmHSS: [30, 55], sfmCobalt: [40, 70],
    chipCarbide: [[3, 0.008, 0.02], [9, 0.015, 0.035], [19, 0.03, 0.06]],
    chipHSS:     [[3, 0.004, 0.010], [9, 0.008, 0.018], [19, 0.015, 0.03]],
    chipCobalt:  [[3, 0.005, 0.012], [9, 0.010, 0.022], [19, 0.018, 0.035]],
    Kc: 1800,
    drillFactor: 0.6,
    coolant: 'High-Volume Flood Coolant (Avoid Air Blast)',
    maxRampAngle: 1.0
  },
  hardenedSteel: {
    name: 'Hardened Steel (50+ HRC)',
    sfmCarbide: [120, 250], sfmHSS: [15, 30], sfmCobalt: [20, 40],
    chipCarbide: [[3, 0.005, 0.015], [9, 0.010, 0.03], [19, 0.02, 0.05]],
    chipHSS:     [[3, 0.002, 0.006], [9, 0.004, 0.01], [19, 0.008, 0.02]],
    chipCobalt:  [[3, 0.003, 0.008], [9, 0.005, 0.012], [19, 0.010, 0.025]],
    Kc: 2800,
    drillFactor: 0.5,
    coolant: 'Air Blast / MQL (Avoid Thermal Shock)',
    maxRampAngle: 1.0
  },
  wood: {
    name: 'Wood / MDF / Plywood',
    sfmCarbide: [800, 1600], sfmHSS: [600, 1100], sfmCobalt: [700, 1300],
    chipCarbide: [[3, 0.05, 0.15], [9, 0.10, 0.25], [19, 0.20, 0.40]],
    chipHSS:     [[3, 0.03, 0.10], [9, 0.06, 0.15], [19, 0.12, 0.25]],
    chipCobalt:  [[3, 0.04, 0.12], [9, 0.08, 0.18], [19, 0.15, 0.30]],
    Kc: 200,
    drillFactor: 1.8,
    coolant: 'Dry Vacuum Dust Collection',
    maxRampAngle: 5.0
  },
  inconel: {
    name: 'Inconel 718 / Superalloys',
    sfmCarbide: [70, 150], sfmHSS: [15, 28], sfmCobalt: [20, 35],
    chipCarbide: [[3, 0.006, 0.018], [9, 0.012, 0.030], [19, 0.025, 0.050]],
    chipHSS:     [[3, 0.002, 0.006], [9, 0.005, 0.010], [19, 0.008, 0.018]],
    chipCobalt:  [[3, 0.003, 0.008], [9, 0.006, 0.014], [19, 0.010, 0.022]],
    Kc: 3200,
    drillFactor: 0.4,
    coolant: 'High Pressure Flood Coolant (70+ bar)',
    maxRampAngle: 1.0
  }
};

const MATERIAL_REFERENCE = {
  alu: {
    title: "Aluminum Cutting Parameters (Tool #9 Benchmark)",
    rpmRange: "1,950 – 3,000 RPM (Tool #9)",
    feedRange: "300 – 840 mm/min (Tool #9)",
    docRange: "1.0 – 4.0 mm",
    gcode: "G01 X50 Y20 F840",
    tip: "Tool #9 Shop Benchmark: 89.3 m/min (3,000 RPM) for Cutting; 65.5 m/min (2,200 RPM) for Contouring; 58.1 m/min (1,950 RPM) for Slotting.",
    baseRpm: 3000, baseFeed: 840, baseDoc: 2.0, baseDia: 9.48, baseFlutes: 4
  },
  mildSteel: {
    title: "Steel Cutting Parameters (Tool #9 Benchmark)",
    rpmRange: "1,300 – 4,000 RPM (Tool #9)",
    feedRange: "200 – 360 mm/min (Tool #9)",
    docRange: "0.5 – 2.0 mm",
    gcode: "G01 X40 Y40 F300",
    tip: "Tool #9 Shop Benchmark: 68.5 m/min (2,300 RPM) for Slotting; 38.7 m/min (1,300 RPM) for Contouring; 119.1 m/min (4,000 RPM) for Boring.",
    baseRpm: 2300, baseFeed: 200, baseDoc: 1.0, baseDia: 9.48, baseFlutes: 4
  },
  toolSteel: {
    title: "Alloy / Tool Steel Parameters",
    rpmRange: "1,800 – 3,500 RPM",
    feedRange: "250 – 500 mm/min",
    docRange: "0.5 – 1.8 mm",
    gcode: "G01 X35 Y35 F350",
    tip: "Rigid setup required. High-performance TiAlN/AlTiN coated carbide tools prolong edge life.",
    baseRpm: 2600, baseFeed: 350, baseDoc: 1.0, baseDia: 10, baseFlutes: 4
  },
  stainless: {
    title: "Stainless Steel Machining",
    rpmRange: "1,500 – 3,000 RPM",
    feedRange: "200 – 400 mm/min",
    docRange: "0.5 – 1.5 mm",
    gcode: "G01 X30 Y30 F300",
    tip: "Stainless steel is harder to machine due to its toughness. Sharp carbide tools are recommended.",
    baseRpm: 2250, baseFeed: 300, baseDoc: 1.0, baseDia: 10, baseFlutes: 4
  },
  titanium: {
    title: "Titanium Machining Parameters",
    rpmRange: "1,000 – 2,500 RPM",
    feedRange: "150 – 300 mm/min",
    docRange: "0.5 – 1.0 mm",
    gcode: "G01 X25 Y25 F220",
    tip: "Titanium has low thermal conductivity. Proper cooling is essential to avoid excessive heat.",
    baseRpm: 1750, baseFeed: 220, baseDoc: 0.8, baseDia: 10, baseFlutes: 4
  },
  delrin: {
    title: "Plastic Machining Parameters",
    rpmRange: "10,000 – 18,000 RPM",
    feedRange: "1,000 – 2,000 mm/min",
    docRange: "1.5 – 4.0 mm",
    gcode: "G01 X60 Y30 F1500",
    tip: "Plastics can be machined using higher spindle speeds. Care must be taken to avoid melting.",
    baseRpm: 10000, baseFeed: 1500, baseDoc: 2.5, baseDia: 10, baseFlutes: 2
  },
  brass: {
    title: "Brass & Bronze Parameters",
    rpmRange: "6,000 – 10,000 RPM",
    feedRange: "600 – 1,200 mm/min",
    docRange: "1.0 – 3.0 mm",
    gcode: "G01 X45 Y25 F800",
    tip: "Free-machining brass cuts easily. Zero or negative rake tools prevent tool grabbing.",
    baseRpm: 8000, baseFeed: 800, baseDoc: 2.0, baseDia: 10, baseFlutes: 3
  },
  wood: {
    title: "Wood / MDF / Plywood",
    rpmRange: "12,000 – 18,000 RPM",
    feedRange: "1,500 – 3,500 mm/min",
    docRange: "3.0 – 8.0 mm",
    gcode: "G01 X80 Y50 F2500",
    tip: "Use high chip load and vacuum dust extraction to prevent chip re-cutting and burning.",
    baseRpm: 10000, baseFeed: 2500, baseDoc: 4.0, baseDia: 10, baseFlutes: 2
  },
  inconel: {
    title: "Inconel & Superalloys",
    rpmRange: "600 – 1,500 RPM",
    feedRange: "80 – 200 mm/min",
    docRange: "0.3 – 0.8 mm",
    gcode: "G01 X15 Y15 F120",
    tip: "Extremely tough work-hardening alloy. High pressure coolant and heavy rigid machinery required.",
    baseRpm: 1000, baseFeed: 120, baseDoc: 0.5, baseDia: 10, baseFlutes: 4
  },
  hardenedSteel: {
    title: "Hardened Steel (50+ HRC)",
    rpmRange: "1,200 – 2,800 RPM",
    feedRange: "100 – 300 mm/min",
    docRange: "0.2 – 0.6 mm",
    gcode: "G01 X20 Y20 F180",
    tip: "Air blast / MQL recommended. High hardness requires micro-grained carbide or CBN tooling.",
    baseRpm: 2000, baseFeed: 180, baseDoc: 0.4, baseDia: 10, baseFlutes: 4
  }
};


const COATING_MULT = { uncoated: 1.0, tin: 1.25, tialn: 1.40, altin: 1.45, dlc: 1.50, naco: 1.40 };
const E_MODULUS = { carbide: 600, hss: 210, cobalt: 220 };

const METRIC_TAPS = {
  'M3x0.5': { pitch: 0.5, drill: '2.5 mm' },
  'M4x0.7': { pitch: 0.7, drill: '3.3 mm' },
  'M5x0.8': { pitch: 0.8, drill: '4.2 mm' },
  'M6x1.0': { pitch: 1.0, drill: '5.0 mm' },
  'M8x1.25': { pitch: 1.25, drill: '6.8 mm' },
  'M10x1.5': { pitch: 1.5, drill: '8.5 mm' },
  'M12x1.75': { pitch: 1.75, drill: '10.2 mm' },
  'M16x2.0': { pitch: 2.0, drill: '14.0 mm' }
};

const IMPERIAL_TAPS = {
  '4-40 UNC': { pitchIn: 0.025, drill: '#43 (0.089")' },
  '6-32 UNC': { pitchIn: 0.03125, drill: '#36 (0.1065")' },
  '8-32 UNC': { pitchIn: 0.03125, drill: '#29 (0.136")' },
  '10-24 UNC': { pitchIn: 0.04167, drill: '#25 (0.1495")' },
  '1/4-20 UNC': { pitchIn: 0.050, drill: '#7 (0.201")' },
  '5/16-18 UNC': { pitchIn: 0.05556, drill: 'F (0.257")' },
  '3/8-16 UNC': { pitchIn: 0.0625, drill: '5/16" (0.3125")' },
  '1/2-13 UNC': { pitchIn: 0.07692, drill: '27/64" (0.4219")' }
};

const DEFAULT_TOOLS = {
  "Tool #9: 9.48mm 4-Flute Carbide Endmill (Reference Tool)": {
    name: "Tool #9: 9.48mm 4-Flute Carbide Endmill (Reference Tool)",
    toolNumber: 9,
    diameter: 9.48, flutes: 4, fluteLength: 28.26, overallLength: 61.999, stickout: 33.9,
    toolType: "flat", cornerRadius: 0, toolMaterial: "carbide", coating: "uncoated", unit: "metric"
  },
  "6mm 2-Flute Carbide Endmill": {
    name: "6mm 2-Flute Carbide Endmill",
    diameter: 6, flutes: 2, fluteLength: 18, overallLength: 50, stickout: 25,
    toolType: "flat", cornerRadius: 0, toolMaterial: "carbide", coating: "tialn", unit: "metric"
  },
  "10mm 3-Flute Aluminum Endmill": {
    name: "10mm 3-Flute Aluminum Endmill",
    diameter: 10, flutes: 3, fluteLength: 25, overallLength: 75, stickout: 35,
    toolType: "flat", cornerRadius: 0.5, toolMaterial: "carbide", coating: "dlc", unit: "metric"
  },
  "1/4 Inch 4-Flute Steel Endmill": {
    name: "1/4 Inch 4-Flute Steel Endmill",
    diameter: 0.25, flutes: 4, fluteLength: 0.75, overallLength: 2.5, stickout: 1.25,
    toolType: "flat", cornerRadius: 0, toolMaterial: "carbide", coating: "altin", unit: "imperial"
  }
};

const MILL_MACHINE_PROFILES = {
  tormach_1100mx: { name: 'Tormach 1100MX', maxRpm: 10000, hp: 3.0,  maxFeedXY_mm: 7620,  maxFeedZ_mm: 5842 },
  tormach_770m:   { name: 'Tormach 770M',   maxRpm: 10000, hp: 1.5,  maxFeedXY_mm: 3429,  maxFeedZ_mm: 2794 },
  haas_mini:      { name: 'Haas Mini Mill', maxRpm: 6000,  hp: 7.5,  maxFeedXY_mm: 15240, maxFeedZ_mm: 15240 },
  desktop_router: { name: 'Desktop Router', maxRpm: 24000, hp: 1.5,  maxFeedXY_mm: 5000,  maxFeedZ_mm: 2500 },
  vmc_15hp:       { name: 'Industrial VMC', maxRpm: 12000, hp: 15.0, maxFeedXY_mm: 15000, maxFeedZ_mm: 12000 }
};

const LATHE_MACHINE_PROFILES = {
  tormach_15l: { name: 'Tormach 15L Slant-PRO Lathe', specs: '75–3,000 RPM · 1.5 HP cont. / 3.0 HP peak · 8" 3-jaw chuck', minRpm: 75, maxRpm: 3000, hp: 1.5 },
  haas_tl1:    { name: 'Haas TL-1 Toolroom Lathe',    specs: '60–1,800 RPM · 7.5 HP · 16" swing',                            minRpm: 60, maxRpm: 1800, hp: 7.5 },
  bench_lathe: { name: 'Mini Bench Lathe',            specs: '100–2,500 RPM · 0.75 HP · 3–4" chuck',                         minRpm: 100, maxRpm: 2500, hp: 0.75 }
};

function getActiveMillMachine() {
  const key = el('machineProfileSelect') ? el('machineProfileSelect').value : 'tormach_1100mx';
  if (key === 'custom') {
    return {
      name: 'Custom Machine',
      maxRpm: Math.max(parseInt(el('custMachineMaxRpm')?.value) || 10000, 100),
      hp: Math.max(parseFloat(el('custMachineHp')?.value) || 3.0, 0.25),
      maxFeedXY_mm: Math.max(parseFloat(el('custMachineFeedXY')?.value) || 7620, 100),
      maxFeedZ_mm: Math.max(parseFloat(el('custMachineFeedZ')?.value) || 5842, 100)
    };
  }
  return MILL_MACHINE_PROFILES[key] || MILL_MACHINE_PROFILES.tormach_1100mx;
}

function getActiveLatheMachine() {
  const key = el('latheMachineProfileSelect') ? el('latheMachineProfileSelect').value : 'tormach_15l';
  if (key === 'custom_lathe') {
    const minRpm = Math.max(parseInt(el('custLatheMinRpm')?.value) || 75, 10);
    const maxRpm = Math.max(parseInt(el('custLatheMaxRpm')?.value) || 3000, minRpm);
    const hp = Math.max(parseFloat(el('custLatheHp')?.value) || 1.5, 0.25);
    return {
      name: 'Custom CNC Lathe',
      specs: `${fmt(minRpm)}–${fmt(maxRpm)} RPM · ${hp.toFixed(2)} HP`,
      minRpm, maxRpm, hp
    };
  }
  return LATHE_MACHINE_PROFILES[key] || LATHE_MACHINE_PROFILES.tormach_15l;
}

function updateMachinePlateUI() {
  const m = getActiveMillMachine();
  if (el('plateMaxRpm')) el('plateMaxRpm').textContent = fmt(m.maxRpm);
  if (el('plateSpindleHp')) el('plateSpindleHp').textContent = m.hp.toFixed(1);
  if (el('plateFeedXY')) {
    el('plateFeedXY').textContent = unit === 'metric'
      ? `${fmt(m.maxFeedXY_mm)} mm/min`
      : `${fmt(Math.round(m.maxFeedXY_mm / IN_TO_MM))} IPM`;
  }
  if (el('plateFeedZ')) {
    el('plateFeedZ').textContent = unit === 'metric'
      ? `${fmt(m.maxFeedZ_mm)} mm/min`
      : `${fmt(Math.round(m.maxFeedZ_mm / IN_TO_MM))} IPM`;
  }
  if (el('millingLoadLabel')) {
    el('millingLoadLabel').textContent = `Estimated Spindle Motor Load (${m.hp.toFixed(1)} HP Peak):`;
  }
}

function getMaxRpm() {
  const machineMax = getActiveMillMachine().maxRpm;
  const isCustom = el('toggleMaxRpmLimit') && el('toggleMaxRpmLimit').checked;
  if (isCustom) {
    const val = parseInt(el('customMaxRpmInput').value);
    return isNaN(val) || val <= 0 ? 5000 : val;
  }
  return machineMax;
}
const MAX_FEED_XY_IN = 300;   // IPM

const MAX_FEED_Z_IN  = 230;   // IPM
const TORMACH_HP_MAX = 3.0;   // HP
const IN_TO_MM = 25.4;
const SFM_TO_VC = 0.3048;     // m/min per SFM
const IN3_TO_CM3 = 16.387064;

// STATE VARIABLES:
let unit = 'metric';          // 'metric' | 'imperial'
let chipMode = 'auto';        // 'auto' | 'manual'
let vcMode = 'auto';          // 'auto' | 'manual'
let calcMode = 'vc_to_rpm';   // 'vc_to_rpm' | 'feed_to_rpm'
let is4thAxisActive = false;  // 4th axis starts OFF by default
let toolMat = 'carbide';
let userSetDoc = false;
let lastCalculatedFeed = 0;
let lastCalculatedRpm = 3000;
let currentTheme = localStorage.getItem('cnc_theme') || 'dark';
let experienceMode = localStorage.getItem('cnc_exp_mode') || 'pro';
let isTool9VcLocked = false;   // Lock Surface Speed (Vc) to Tool #9 reference

const el = id => document.getElementById(id);

// ==================== TOAST NOTIFICATION SYSTEM ====================
function showToast(message, type = 'success') {
  const container = el('toastContainer');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  let icon = '✅';
  if (type === 'warn') icon = '⚠️';
  else if (type === 'info') icon = 'ℹ️';
  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('toast-out');
    setTimeout(() => toast.remove(), 260);
  }, 2400);
}

// ==================== COPY TO CLIPBOARD HELPER ====================
function copyToClipboard(text, btnElement, label = 'Copied!') {
  if (!text) return;
  navigator.clipboard.writeText(text).then(() => {
    showToast(`Copied "${text}" to clipboard!`, 'success');
    if (btnElement) {
      const origHtml = btnElement.innerHTML;
      btnElement.classList.add('copied');
      btnElement.innerHTML = `✅ ${label}`;
      setTimeout(() => {
        btnElement.classList.remove('copied');
        btnElement.innerHTML = origHtml;
      }, 1800);
    }
  }).catch(err => {
    showToast('Failed to copy to clipboard', 'warn');
  });
}

// Initialize Dropdowns
function populateDropdowns() {
  const matSel = el('material');
  const advMatSel = el('advMaterial');
  const tapMatSel = el('tapMaterial');
  const drillMatSel = el('drillMaterial');
  const latheMatSel = el('latheMaterial');

  if (matSel) matSel.innerHTML = '';
  if (advMatSel) advMatSel.innerHTML = '';
  if (tapMatSel) tapMatSel.innerHTML = '';
  if (drillMatSel) drillMatSel.innerHTML = '';
  if (latheMatSel) latheMatSel.innerHTML = '';

  Object.entries(MATERIALS).forEach(([key, m]) => {
    if (matSel) { const opt1 = document.createElement('option'); opt1.value = key; opt1.textContent = m.name; matSel.appendChild(opt1); }
    if (advMatSel) { const opt2 = document.createElement('option'); opt2.value = key; opt2.textContent = m.name; advMatSel.appendChild(opt2); }
    if (tapMatSel) { const opt3 = document.createElement('option'); opt3.value = key; opt3.textContent = m.name; tapMatSel.appendChild(opt3); }
    if (drillMatSel) { const opt4 = document.createElement('option'); opt4.value = key; opt4.textContent = m.name; drillMatSel.appendChild(opt4); }
    if (latheMatSel) { const opt5 = document.createElement('option'); opt5.value = key; opt5.textContent = m.name; latheMatSel.appendChild(opt5); }
  });

  if (matSel) {
    populateOperations(matSel.value || 'alu');
  }
  populateTaps();
}

function populateTaps() {
  if (!el('tapStandard') || !el('tapSelect')) return;
  const tapStd = el('tapStandard').value;
  const tapSel = el('tapSelect');
  tapSel.innerHTML = '';

  if (tapStd === 'metric') {
    Object.keys(METRIC_TAPS).forEach(t => {
      const opt = document.createElement('option'); opt.value = t; opt.textContent = t; tapSel.appendChild(opt);
    });
  } else {
    Object.keys(IMPERIAL_TAPS).forEach(t => {
      const opt = document.createElement('option'); opt.value = t; opt.textContent = t; tapSel.appendChild(opt);
    });
  }
  calcTapping();
}

if (el('tapStandard')) el('tapStandard').addEventListener('change', populateTaps);
[el('tapSelect'), el('tapRpm'), el('tapDepth'), el('tapMaterial')].forEach(i => {
  if (i) i.addEventListener('input', calcTapping);
});

// Tab Navigation
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    
    btn.classList.add('active');
    const targetTab = el(btn.dataset.tab);
    if (targetTab) targetTab.classList.add('active');

    // Update Header Warning UI to reflect the active tab's warnings only
    updateHeaderWarningUI();
  });
});

// 4th Axis Rotary Toggle (Starts OFF)
const toggle4thBtn = el('toggle4thAxis');
const rotarySec = el('rotarySection');
const rotStatusText = el('rotaryStatusText');

toggle4thBtn.addEventListener('click', () => {
  is4thAxisActive = !is4thAxisActive;
  toggle4thBtn.classList.toggle('active', is4thAxisActive);
  rotarySec.classList.toggle('collapsed', !is4thAxisActive);
  rotStatusText.textContent = is4thAxisActive ? 'ON' : 'OFF';
});

// Unit Switching (Metric / Imperial)
el('unitMetric').addEventListener('click', () => setUnit('metric'));
el('unitImperial').addEventListener('click', () => setUnit('imperial'));

function setUnit(newUnit) {
  if (newUnit === unit) return;
  const factor = newUnit === 'metric' ? IN_TO_MM : 1 / IN_TO_MM;

  const diameterIn = el('diameter'), docIn = el('doc'), docRangeIn = el('docRange');
  const stickoutIn = el('stickout'), chiploadIn = el('chipload');
  const partDiaIn = el('partDia'), rotFeedIn = el('rotFeed');
  const advDiaIn = el('advDia'), advStickoutIn = el('advStickout'), advCornerRadIn = el('advCornerRad');
  const cutDistanceIn = el('cutDistance');
  const invDia = el('invDia'), invFluteLen = el('invFluteLength'), invOal = el('invOal'), invStickout = el('invStickout');
  const drillDiaIn = el('drillDia'), holeDepthIn = el('holeDepth');

  diameterIn.value = round(parseFloat(diameterIn.value) * factor, newUnit === 'metric' ? 1 : 3);
  docIn.value = round(parseFloat(docIn.value) * factor, newUnit === 'metric' ? 2 : 4);
  stickoutIn.value = round(parseFloat(stickoutIn.value) * factor, newUnit === 'metric' ? 1 : 3);
  chiploadIn.value = round(parseFloat(chiploadIn.value) * factor, newUnit === 'metric' ? 4 : 5);
  partDiaIn.value = round(parseFloat(partDiaIn.value) * factor, newUnit === 'metric' ? 1 : 3);
  rotFeedIn.value = round(parseFloat(rotFeedIn.value) * factor, newUnit === 'metric' ? 0 : 1);
  cutDistanceIn.value = round(parseFloat(cutDistanceIn.value) * factor, newUnit === 'metric' ? 0 : 1);

  invDia.value = round(parseFloat(invDia.value) * factor, newUnit === 'metric' ? 1 : 3);
  invFluteLen.value = round(parseFloat(invFluteLen.value) * factor, newUnit === 'metric' ? 0 : 1);
  invOal.value = round(parseFloat(invOal.value) * factor, newUnit === 'metric' ? 0 : 1);
  invStickout.value = round(parseFloat(invStickout.value) * factor, newUnit === 'metric' ? 0 : 1);

  advDiaIn.value = round(parseFloat(advDiaIn.value) * factor, newUnit === 'metric' ? 1 : 3);
  advStickoutIn.value = round(parseFloat(advStickoutIn.value) * factor, newUnit === 'metric' ? 1 : 3);
  advCornerRadIn.value = round(parseFloat(advCornerRadIn.value) * factor, newUnit === 'metric' ? 1 : 3);

  const manualFeedInEl = el('manualFeedInput');
  if (manualFeedInEl) {
    manualFeedInEl.value = round(parseFloat(manualFeedInEl.value) * factor, newUnit === 'metric' ? 1 : 3);
    el('manualFeedUnitTag').textContent = newUnit === 'metric' ? 'mm/min' : 'IPM';
    el('manualFeedRange').max   = newUnit === 'metric' ? 10000 : 400;
    el('manualFeedRange').value = manualFeedInEl.value;
  }

  if (drillDiaIn) drillDiaIn.value = round(parseFloat(drillDiaIn.value) * factor, newUnit === 'metric' ? 1 : 3);
  if (holeDepthIn) holeDepthIn.value = round(parseFloat(holeDepthIn.value) * factor, newUnit === 'metric' ? 1 : 3);

  // Lathe inputs unit conversion
  const latheWorkDia = el('latheWorkDia'), latheShankDia = el('latheShankDia'), latheToolOverhang = el('latheToolOverhang');
  const latheApNum = el('latheApNum'), latheApRange = el('latheApRange'), latheFrNum = el('latheFrNum'), latheFrRange = el('latheFrRange');
  if (latheWorkDia) latheWorkDia.value = round(parseFloat(latheWorkDia.value) * factor, newUnit === 'metric' ? 1 : 3);
  if (latheShankDia) latheShankDia.value = round(parseFloat(latheShankDia.value) * factor, newUnit === 'metric' ? 1 : 3);
  if (latheToolOverhang) latheToolOverhang.value = round(parseFloat(latheToolOverhang.value) * factor, newUnit === 'metric' ? 1 : 3);
  if (latheApNum) {
    latheApNum.value = round(parseFloat(latheApNum.value) * factor, newUnit === 'metric' ? 2 : 4);
    latheApRange.max = newUnit === 'metric' ? 10 : 0.4;
    latheApRange.value = latheApNum.value;
  }
  if (latheFrNum) {
    latheFrNum.value = round(parseFloat(latheFrNum.value) * factor, newUnit === 'metric' ? 3 : 4);
    latheFrRange.max = newUnit === 'metric' ? 1.0 : 0.04;
    latheFrRange.value = latheFrNum.value;
  }

  if (newUnit === 'imperial') {
    el('vcUnitSelect').value = 'sfm';
    if (el('latheVcUnitSelect')) el('latheVcUnitSelect').value = 'sfm';
  } else {
    el('vcUnitSelect').value = 'm_min';
    if (el('latheVcUnitSelect')) el('latheVcUnitSelect').value = 'm_min';
  }

  diameterIn.step = newUnit === 'metric' ? '0.1' : '0.01';
  docIn.step = newUnit === 'metric' ? '0.1' : '0.01';
  docRangeIn.max = newUnit === 'metric' ? 50 : 2;
  docRangeIn.value = docIn.value;
  docRangeIn.step = newUnit === 'metric' ? '0.1' : '0.01';
  
  stickoutIn.step = newUnit === 'metric' ? '1' : '0.05';
  chiploadIn.step = newUnit === 'metric' ? '0.001' : '0.0001';

  if (el('wocAbsUnitOpt')) el('wocAbsUnitOpt').textContent = newUnit === 'metric' ? 'mm' : 'in';
  if (el('wocUnitMode') && el('wocUnitMode').value === 'abs') {
    const currentWocVal = parseFloat(wocNum.value) || 0;
    wocNum.value = round(currentWocVal * factor, newUnit === 'metric' ? 2 : 4);
    wocNum.step = newUnit === 'metric' ? "0.01" : "0.001";
    wocNum.min = newUnit === 'metric' ? "0.01" : "0.001";
    wocNum.max = round(parseFloat(diameterIn.value), newUnit === 'metric' ? 2 : 3);
  }

  unit = newUnit;

  el('unitMetric').classList.toggle('active', unit === 'metric');
  el('unitImperial').classList.toggle('active', unit === 'imperial');


  el('diaUnitTag').textContent = unit === 'metric' ? 'mm' : 'in';
  el('stickoutUnitTag').textContent = unit === 'metric' ? 'mm' : 'in';
  el('docUnitTag').textContent = unit === 'metric' ? 'mm' : 'in';
  el('partDiaUnitTag').textContent = unit === 'metric' ? 'mm' : 'in';
  
  document.querySelectorAll('.advUnitTag, .tapUnitTag, .distUnitTag, .invUnitTag, .drillUnitTag, .latheUnitTag, .helperUnitTag').forEach(lbl => {
    lbl.textContent = unit === 'metric' ? 'mm' : 'in';
  });
  document.querySelectorAll('.helperFeedUnitTag').forEach(lbl => {
    lbl.textContent = unit === 'metric' ? 'mm/min' : 'IPM';
  });
  if (el('latheNrUnitTag')) el('latheNrUnitTag').textContent = unit === 'metric' ? 'mm' : 'in';
  if (el('latheFrUnitTag')) el('latheFrUnitTag').textContent = unit === 'metric' ? 'mm/rev' : 'in/rev';
  if (el('latheFeedUnitLabel')) el('latheFeedUnitLabel').textContent = unit === 'metric' ? 'mm/min' : 'IPM';

  // Convert Helical & Thread Mill inputs when toggling units
  ['helicalHoleDia', 'helicalToolDia', 'helicalDepth', 'helicalPitch', 'tmMajorDia', 'tmPitch', 'tmToolDia', 'tmDepth'].forEach(id => {
    if (el(id)) el(id).value = round(parseFloat(el(id).value) * factor, unit === 'metric' ? 2 : 4);
  });
  if (el('helicalFeed')) el('helicalFeed').value = round(parseFloat(el('helicalFeed').value) * factor, unit === 'metric' ? 0 : 1);
  if (el('tmChipload')) el('tmChipload').value = round(parseFloat(el('tmChipload').value) * factor, unit === 'metric' ? 4 : 5);

  updateMachinePlateUI();
  el('feedUnitLabel').textContent = unit === 'metric' ? 'mm/min' : 'IPM';
  el('chipUnitTag').textContent = unit === 'metric' ? 'mm/tooth' : 'in/tooth';

  updateVcInputUnitLimits();
  calc();
  calcDrilling();
  calcLathe();
  calcHelical();
  calcThreadMill();
}

// Tool Material Radios
document.querySelectorAll('#toolMatRadios button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#toolMatRadios button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    toolMat = btn.dataset.toolmat;
    calc();
  });
});

// Chipload Mode Radios
function setChipMode(mode) {
  chipMode = mode === 'manual' ? 'manual' : 'auto';
  document.querySelectorAll('#chipModeRadios button').forEach(b => {
    b.classList.toggle('active', b.dataset.chipmode === chipMode);
  });
  if (el('chipload')) {
    el('chipload').disabled = false;
  }
}

document.querySelectorAll('#chipModeRadios button').forEach(btn => {
  btn.addEventListener('click', () => {
    setChipMode(btn.dataset.chipmode);
    if (chipMode === 'manual' && el('chipload')) {
      el('chipload').focus();
    }
    calc();
  });
});

// CUTTING SPEED MODE & UNIT SELECTORS
document.querySelectorAll('#vcModeRadios button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#vcModeRadios button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    vcMode = btn.dataset.vcmode;
    el('vcRange').disabled = (vcMode === 'auto');
    el('vcNum').disabled = (vcMode === 'auto');
    calc();
  });
});

el('vcUnitSelect').addEventListener('change', () => {
  updateVcInputUnitLimits();
  const activeOp = el('opBasis') ? el('opBasis').value : 'custom';
  if (activeOp && activeOp !== 'custom') {
    applyOperationBasis(activeOp);
  } else {
    calc();
  }
});

function updateVcInputUnitLimits() {
  const vcUnit = el('vcUnitSelect') ? el('vcUnitSelect').value : 'm_min';
  const vcRange = el('vcRange'), vcNum = el('vcNum'), vcTag = el('vcUnitTag');

  if (vcUnit === 'mm_min') {
    if (vcRange) { vcRange.min = 10000; vcRange.max = 1500000; vcRange.step = 5000; }
    if (vcNum) { vcNum.min = 1000; vcNum.max = 3000000; vcNum.step = 1000; }
    if (vcTag) vcTag.textContent = 'mm/min';
  } else if (vcUnit === 'm_min') {
    if (vcRange) { vcRange.min = 5; vcRange.max = 1500; vcRange.step = 1; }
    if (vcNum) { vcNum.min = 1; vcNum.max = 2500; vcNum.step = 0.5; }
    if (vcTag) vcTag.textContent = 'm/min';
  } else {
    if (vcRange) { vcRange.min = 15; vcRange.max = 5000; vcRange.step = 5; }
    if (vcNum) { vcNum.min = 10; vcNum.max = 6000; vcNum.step = 1; }
    if (vcTag) vcTag.textContent = 'SFM';
  }
}

// ==================== TOOL #9 REFERENCE CONSTANTS & OPERATIONS BY MATERIAL ====================
// Standard shop reference: Tool #9 (Solid Carbide 4-Flute End Mill, D = 9.48mm)
const TOOL9_BENCHMARKS = {
  toolNumber: 9,
  diameter: 9.48,
  flutes: 4,
  toolMaterial: 'carbide'
};

const MATERIAL_OPERATIONS = {
  alu: [
    { id: 'facing', name: 'Facing', vc_m_min: 388.0, fz: 0.0400, wocPct: 70, docRatio: 0.25, aggPct: 60, refTag: 'Facing Ref' },
    { id: 'contouring', name: 'Contouring', vc_m_min: 65.52, fz: 0.0600, wocPct: 25, docRatio: 1.0, aggPct: 60, refTag: 'Tool #9 Ref' },
    { id: 'slotting', name: 'Slotting (100% WOC)', vc_m_min: 58.08, fz: 0.0385, wocPct: 100, docRatio: 0.5, aggPct: 50, refTag: 'Tool #9 Ref' },
    { id: 'cutting', name: 'Cutting (General Milling)', vc_m_min: 89.35, fz: 0.0700, wocPct: 50, docRatio: 0.75, aggPct: 65, refTag: 'Tool #9 Ref' },
    { id: 'boring', name: 'Boring', vc_m_min: 119.13, fz: 0.0250, wocPct: 10, docRatio: 1.0, aggPct: 60, refTag: 'Tool #9 Ref' },
    { id: 'boring_pilot', name: 'Boring (Pilot Hole)', vc_m_min: 89.35, fz: 0.0300, wocPct: 20, docRatio: 1.0, aggPct: 60, refTag: 'Tool #9 Ref' },
    { id: 'custom', name: '⚙️ Custom / Manual Sliders', vc_m_min: null, fz: null, wocPct: null, docRatio: null, aggPct: null }
  ],
  mildSteel: [
    { id: 'facing', name: 'Facing', vc_m_min: 388.0, fz: 0.0267, wocPct: 70, docRatio: 0.2, aggPct: 55, refTag: 'Facing Ref' },
    { id: 'contouring', name: 'Contouring', vc_m_min: 38.72, fz: 0.0692, wocPct: 25, docRatio: 1.0, aggPct: 60, refTag: 'Tool #9 Ref' },
    { id: 'slotting', name: 'Slotting (100% WOC)', vc_m_min: 68.50, fz: 0.0217, wocPct: 100, docRatio: 0.5, aggPct: 50, refTag: 'Tool #9 Ref' },
    { id: 'cutting', name: 'Cutting (General Milling)', vc_m_min: 55.00, fz: 0.0350, wocPct: 50, docRatio: 0.75, aggPct: 55, refTag: 'Tool #9 Ref' },
    { id: 'boring', name: 'Boring', vc_m_min: 119.13, fz: 0.0200, wocPct: 10, docRatio: 1.0, aggPct: 50, refTag: 'Tool #9 Ref' },
    { id: 'boring_pilot', name: 'Boring (6.8 Pilot Hole)', vc_m_min: 89.35, fz: 0.0250, wocPct: 20, docRatio: 1.0, aggPct: 55, refTag: 'Tool #9 Ref' },
    { id: 'custom', name: '⚙️ Custom / Manual Sliders', vc_m_min: null, fz: null, wocPct: null, docRatio: null, aggPct: null }
  ],
  toolSteel: [
    { id: 'facing', name: 'Facing', vc_m_min: 150.0, fz: 0.0250, wocPct: 65, docRatio: 0.2, aggPct: 50, refTag: 'Tool #9 Scaled' },
    { id: 'contouring', name: 'Contouring', vc_m_min: 27.10, fz: 0.0480, wocPct: 25, docRatio: 0.8, aggPct: 50, refTag: 'Tool #9 Scaled' },
    { id: 'slotting', name: 'Slotting (100% WOC)', vc_m_min: 47.95, fz: 0.0160, wocPct: 100, docRatio: 0.4, aggPct: 45, refTag: 'Tool #9 Scaled' },
    { id: 'cutting', name: 'Cutting (General Milling)', vc_m_min: 38.50, fz: 0.0250, wocPct: 50, docRatio: 0.6, aggPct: 50, refTag: 'Tool #9 Scaled' },
    { id: 'boring', name: 'Boring', vc_m_min: 83.39, fz: 0.0150, wocPct: 10, docRatio: 0.8, aggPct: 45, refTag: 'Tool #9 Scaled' },
    { id: 'boring_pilot', name: 'Boring (Pilot Hole)', vc_m_min: 62.55, fz: 0.0180, wocPct: 20, docRatio: 0.8, aggPct: 45, refTag: 'Tool #9 Scaled' },
    { id: 'custom', name: '⚙️ Custom / Manual Sliders', vc_m_min: null, fz: null, wocPct: null, docRatio: null, aggPct: null }
  ],
  stainless: [
    { id: 'facing', name: 'Facing', vc_m_min: 110.0, fz: 0.0220, wocPct: 65, docRatio: 0.2, aggPct: 45, refTag: 'Tool #9 Scaled' },
    { id: 'contouring', name: 'Contouring', vc_m_min: 21.30, fz: 0.0380, wocPct: 25, docRatio: 0.75, aggPct: 50, refTag: 'Tool #9 Scaled' },
    { id: 'slotting', name: 'Slotting (100% WOC)', vc_m_min: 37.68, fz: 0.0140, wocPct: 100, docRatio: 0.35, aggPct: 45, refTag: 'Tool #9 Scaled' },
    { id: 'cutting', name: 'Cutting (General Milling)', vc_m_min: 30.25, fz: 0.0220, wocPct: 50, docRatio: 0.5, aggPct: 45, refTag: 'Tool #9 Scaled' },
    { id: 'boring', name: 'Boring', vc_m_min: 65.52, fz: 0.0120, wocPct: 10, docRatio: 0.75, aggPct: 45, refTag: 'Tool #9 Scaled' },
    { id: 'boring_pilot', name: 'Boring (Pilot Hole)', vc_m_min: 49.14, fz: 0.0150, wocPct: 20, docRatio: 0.75, aggPct: 45, refTag: 'Tool #9 Scaled' },
    { id: 'custom', name: '⚙️ Custom / Manual Sliders', vc_m_min: null, fz: null, wocPct: null, docRatio: null, aggPct: null }
  ],
  brass: [
    { id: 'facing', name: 'Facing', vc_m_min: 260.0, fz: 0.0600, wocPct: 70, docRatio: 0.3, aggPct: 65, refTag: 'Tool #9 Scaled' },
    { id: 'contouring', name: 'Contouring', vc_m_min: 77.44, fz: 0.0700, wocPct: 25, docRatio: 1.0, aggPct: 60, refTag: 'Tool #9 Scaled' },
    { id: 'slotting', name: 'Slotting (100% WOC)', vc_m_min: 116.45, fz: 0.0450, wocPct: 100, docRatio: 0.5, aggPct: 55, refTag: 'Tool #9 Scaled' },
    { id: 'cutting', name: 'Cutting (General Milling)', vc_m_min: 111.69, fz: 0.0750, wocPct: 50, docRatio: 0.75, aggPct: 60, refTag: 'Tool #9 Scaled' },
    { id: 'boring', name: 'Boring', vc_m_min: 166.78, fz: 0.0350, wocPct: 10, docRatio: 1.0, aggPct: 60, refTag: 'Tool #9 Scaled' },
    { id: 'boring_pilot', name: 'Boring (Pilot Hole)', vc_m_min: 125.09, fz: 0.0400, wocPct: 20, docRatio: 1.0, aggPct: 60, refTag: 'Tool #9 Scaled' },
    { id: 'custom', name: '⚙️ Custom / Manual Sliders', vc_m_min: null, fz: null, wocPct: null, docRatio: null, aggPct: null }
  ],
  delrin: [
    { id: 'facing', name: 'Facing', vc_m_min: 350.0, fz: 0.1000, wocPct: 70, docRatio: 0.5, aggPct: 70, refTag: 'Tool #9 Scaled' },
    { id: 'contouring', name: 'Contouring', vc_m_min: 163.80, fz: 0.1000, wocPct: 25, docRatio: 1.25, aggPct: 70, refTag: 'Tool #9 Scaled' },
    { id: 'slotting', name: 'Slotting (100% WOC)', vc_m_min: 145.20, fz: 0.0800, wocPct: 100, docRatio: 0.75, aggPct: 65, refTag: 'Tool #9 Scaled' },
    { id: 'cutting', name: 'Cutting (General Milling)', vc_m_min: 196.57, fz: 0.1200, wocPct: 50, docRatio: 1.0, aggPct: 70, refTag: 'Tool #9 Scaled' },
    { id: 'boring', name: 'Boring', vc_m_min: 238.26, fz: 0.0600, wocPct: 10, docRatio: 1.25, aggPct: 70, refTag: 'Tool #9 Scaled' },
    { id: 'boring_pilot', name: 'Boring (Pilot Hole)', vc_m_min: 178.70, fz: 0.0700, wocPct: 20, docRatio: 1.25, aggPct: 70, refTag: 'Tool #9 Scaled' },
    { id: 'custom', name: '⚙️ Custom / Manual Sliders', vc_m_min: null, fz: null, wocPct: null, docRatio: null, aggPct: null }
  ],
  titanium: [
    { id: 'facing', name: 'Facing', vc_m_min: 65.0, fz: 0.0200, wocPct: 65, docRatio: 0.2, aggPct: 45, refTag: 'Tool #9 Scaled' },
    { id: 'contouring', name: 'Contouring', vc_m_min: 15.49, fz: 0.0300, wocPct: 25, docRatio: 0.75, aggPct: 45, refTag: 'Tool #9 Scaled' },
    { id: 'slotting', name: 'Slotting (100% WOC)', vc_m_min: 27.40, fz: 0.0120, wocPct: 100, docRatio: 0.3, aggPct: 40, refTag: 'Tool #9 Scaled' },
    { id: 'cutting', name: 'Cutting (General Milling)', vc_m_min: 22.00, fz: 0.0180, wocPct: 50, docRatio: 0.5, aggPct: 45, refTag: 'Tool #9 Scaled' },
    { id: 'boring', name: 'Boring', vc_m_min: 47.65, fz: 0.0100, wocPct: 10, docRatio: 0.75, aggPct: 40, refTag: 'Tool #9 Scaled' },
    { id: 'boring_pilot', name: 'Boring (Pilot Hole)', vc_m_min: 35.74, fz: 0.0130, wocPct: 20, docRatio: 0.75, aggPct: 40, refTag: 'Tool #9 Scaled' },
    { id: 'custom', name: '⚙️ Custom / Manual Sliders', vc_m_min: null, fz: null, wocPct: null, docRatio: null, aggPct: null }
  ],
  hardenedSteel: [
    { id: 'facing', name: 'Facing', vc_m_min: 50.0, fz: 0.0120, wocPct: 60, docRatio: 0.15, aggPct: 35, refTag: 'Tool #9 Scaled' },
    { id: 'contouring', name: 'Contouring', vc_m_min: 13.55, fz: 0.0180, wocPct: 20, docRatio: 0.5, aggPct: 40, refTag: 'Tool #9 Scaled' },
    { id: 'slotting', name: 'Slotting (100% WOC)', vc_m_min: 23.98, fz: 0.0090, wocPct: 100, docRatio: 0.25, aggPct: 35, refTag: 'Tool #9 Scaled' },
    { id: 'cutting', name: 'Cutting (General Milling)', vc_m_min: 19.25, fz: 0.0140, wocPct: 50, docRatio: 0.35, aggPct: 35, refTag: 'Tool #9 Scaled' },
    { id: 'boring', name: 'Boring', vc_m_min: 41.70, fz: 0.0080, wocPct: 10, docRatio: 0.5, aggPct: 35, refTag: 'Tool #9 Scaled' },
    { id: 'boring_pilot', name: 'Boring (Pilot Hole)', vc_m_min: 31.27, fz: 0.0100, wocPct: 15, docRatio: 0.5, aggPct: 35, refTag: 'Tool #9 Scaled' },
    { id: 'custom', name: '⚙️ Custom / Manual Sliders', vc_m_min: null, fz: null, wocPct: null, docRatio: null, aggPct: null }
  ],
  wood: [
    { id: 'facing', name: 'Facing / Surfacing', vc_m_min: 450.0, fz: 0.1500, wocPct: 70, docRatio: 0.5, aggPct: 75, refTag: 'Tool #9 Scaled' },
    { id: 'contouring', name: 'Contouring', vc_m_min: 229.32, fz: 0.1400, wocPct: 25, docRatio: 1.0, aggPct: 70, refTag: 'Tool #9 Scaled' },
    { id: 'slotting', name: 'Slotting (100% WOC)', vc_m_min: 203.28, fz: 0.1200, wocPct: 100, docRatio: 0.75, aggPct: 65, refTag: 'Tool #9 Scaled' },
    { id: 'cutting', name: 'Cutting (General Milling)', vc_m_min: 280.00, fz: 0.1800, wocPct: 50, docRatio: 1.0, aggPct: 75, refTag: 'Tool #9 Scaled' },
    { id: 'boring', name: 'Boring', vc_m_min: 320.00, fz: 0.1000, wocPct: 10, docRatio: 1.0, aggPct: 70, refTag: 'Tool #9 Scaled' },
    { id: 'boring_pilot', name: 'Boring (Pilot Hole)', vc_m_min: 260.00, fz: 0.1200, wocPct: 20, docRatio: 1.0, aggPct: 70, refTag: 'Tool #9 Scaled' },
    { id: 'custom', name: '⚙️ Custom / Manual Sliders', vc_m_min: null, fz: null, wocPct: null, docRatio: null, aggPct: null }
  ],
  inconel: [
    { id: 'facing', name: 'Facing', vc_m_min: 35.0, fz: 0.0120, wocPct: 60, docRatio: 0.15, aggPct: 35, refTag: 'Tool #9 Scaled' },
    { id: 'contouring', name: 'Contouring', vc_m_min: 9.68, fz: 0.0180, wocPct: 20, docRatio: 0.4, aggPct: 35, refTag: 'Tool #9 Scaled' },
    { id: 'slotting', name: 'Slotting (100% WOC)', vc_m_min: 17.13, fz: 0.0080, wocPct: 100, docRatio: 0.2, aggPct: 30, refTag: 'Tool #9 Scaled' },
    { id: 'cutting', name: 'Cutting (General Milling)', vc_m_min: 13.75, fz: 0.0120, wocPct: 50, docRatio: 0.3, aggPct: 30, refTag: 'Tool #9 Scaled' },
    { id: 'boring', name: 'Boring', vc_m_min: 29.78, fz: 0.0080, wocPct: 10, docRatio: 0.4, aggPct: 30, refTag: 'Tool #9 Scaled' },
    { id: 'boring_pilot', name: 'Boring (Pilot Hole)', vc_m_min: 22.34, fz: 0.0100, wocPct: 15, docRatio: 0.4, aggPct: 30, refTag: 'Tool #9 Scaled' },
    { id: 'custom', name: '⚙️ Custom / Manual Sliders', vc_m_min: null, fz: null, wocPct: null, docRatio: null, aggPct: null }
  ]
};

function populateOperations(materialKey, targetOpId = null) {
  const opSel = el('opBasis');
  if (!opSel) return;

  const ops = MATERIAL_OPERATIONS[materialKey] || MATERIAL_OPERATIONS.alu;
  const prevVal = targetOpId || opSel.value;
  opSel.innerHTML = '';

  ops.forEach(op => {
    const opt = document.createElement('option');
    opt.value = op.id;
    if (op.id === 'custom') {
      opt.textContent = op.name;
    } else {
      const sfmVal = Math.round(op.vc_m_min / SFM_TO_VC);
      opt.textContent = `${op.name} — (${op.vc_m_min} m/min | ${sfmVal} SFM)`;
    }
    opSel.appendChild(opt);
  });

  const hasPrev = Array.from(opSel.options).some(o => o.value === prevVal);
  if (hasPrev && prevVal !== 'custom') {
    opSel.value = prevVal;
  } else {
    opSel.value = ops[0].id;
  }

  applyOperationBasis(opSel.value);
}

function applyOperationBasis(presetKey) {
  const matKey = el('material') ? el('material').value : 'alu';
  const ops = MATERIAL_OPERATIONS[matKey] || MATERIAL_OPERATIONS.alu;
  const op = ops.find(o => o.id === presetKey) || ops.find(o => o.id === 'custom') || ops[0];
  const badge = el('opBasisBadge');
  const opSel = el('opBasis');

  if (opSel && opSel.value !== op.id) {
    opSel.value = op.id;
  }

  if (!op || op.id === 'custom') {
    if (badge) badge.style.display = 'none';
    return;
  }

  if (badge) {
    const sfmVal = Math.round(op.vc_m_min / SFM_TO_VC);
    badge.innerHTML = `⭐ <b>${op.refTag}:</b> ${op.vc_m_min} m/min (${sfmVal} SFM) · f<sub>z</sub>: ${op.fz} mm`;
    badge.style.display = 'inline-block';
    badge.style.background = 'rgba(217, 154, 61, 0.15)';
    badge.style.color = 'var(--brass)';
    badge.style.borderColor = 'rgba(217, 154, 61, 0.4)';
  }

  // 1. APPLY SURFACE SPEED (Vc)
  if (op.vc_m_min !== null) {
    const vcUnit = el('vcUnitSelect') ? el('vcUnitSelect').value : 'mm_min';
    let targetVcVal;
    if (vcUnit === 'mm_min') {
      targetVcVal = Math.round(op.vc_m_min * 1000);
    } else if (vcUnit === 'm_min') {
      targetVcVal = round(op.vc_m_min, 1);
    } else {
      targetVcVal = Math.round(op.vc_m_min / SFM_TO_VC);
    }

    // Switch to manual Vc mode so that calc() respects and computes RPM from this exact Vc
    vcMode = 'manual';
    document.querySelectorAll('#vcModeRadios button').forEach(b => {
      b.classList.toggle('active', b.dataset.vcmode === 'manual');
    });

    if (el('vcRange')) {
      el('vcRange').disabled = false;
      el('vcRange').value = targetVcVal;
    }
    if (el('vcNum')) {
      el('vcNum').disabled = false;
      el('vcNum').value = targetVcVal;
    }
    if (el('vcDispVal')) {
      const unitLabel = vcUnit === 'mm_min' ? 'mm/min' : vcUnit === 'm_min' ? 'm/min' : 'SFM';
      el('vcDispVal').textContent = `${targetVcVal.toLocaleString()} ${unitLabel} (${op.refTag})`;
    }
  }

  // 2. APPLY CHIPLOAD (fz)
  if (op.fz !== null && el('chipload')) {
    const fzVal = unit === 'metric' ? op.fz : op.fz / IN_TO_MM;
    setChipMode('manual');
    el('chipload').value = fzVal.toFixed(unit === 'metric' ? 4 : 5);
  }

  // 3. APPLY WOC %
  const Din = parseFloat(el('diameter').value) || (unit === 'metric' ? 6 : 0.25);
  const D_mm = unit === 'metric' ? Din : Din * IN_TO_MM;

  if (op.wocPct !== null) {
    updateWocInputDisplay(op.wocPct / 100);
  }

  // 4. APPLY DOC based on ratio of Tool Diameter
  if (op.docRatio !== null) {
    const targetDoc = unit === 'metric' ? D_mm * op.docRatio : Din * op.docRatio;
    docNum.value = round(targetDoc, unit === 'metric' ? 1 : 3);
    docSlider.value = docNum.value;
    userSetDoc = true;
  }

  // 5. APPLY Aggressiveness %
  if (op.aggPct !== null) {
    aggNum.value = op.aggPct;
    aggSlider.value = op.aggPct;
  }

  calc();
}

function resetOperationBasisToCustom() {
  const opSel = el('opBasis');
  const badge = el('opBasisBadge');
  if (opSel && opSel.value !== 'custom') {
    opSel.value = 'custom';
    if (badge) badge.style.display = 'none';
  }
}

if (el('opBasis')) {
  el('opBasis').addEventListener('change', (e) => {
    applyOperationBasis(e.target.value);
  });
}

// ==================== TOOL #9 SURFACE SPEED LOCK CONTROLLER ====================
function setTool9VcLock(locked, showToastNotice = true) {
  isTool9VcLocked = !!locked;
  const cb = el('lockTool9Vc');
  const btnToggle = el('btnToggleLockTool9');
  const bar = el('lockTool9Bar');
  const lockIcon = el('lockStatusIcon');
  const lockText = el('lockStatusText');

  if (cb) cb.checked = isTool9VcLocked;

  if (btnToggle) {
    btnToggle.classList.toggle('locked', isTool9VcLocked);
    if (lockIcon) lockIcon.textContent = isTool9VcLocked ? '🔒' : '🔓';
    if (lockText) lockText.textContent = isTool9VcLocked ? 'Locked' : 'Unlocked';
  }

  if (bar) {
    bar.classList.toggle('active-locked', isTool9VcLocked);
  }

  const activeOp = el('opBasis') ? el('opBasis').value : 'cutting';
  if (isTool9VcLocked) {
    applyOperationBasis(activeOp);
    if (el('vcRange')) el('vcRange').disabled = true;
    if (el('vcNum')) el('vcNum').disabled = true;
    if (showToastNotice) showToast('Surface speed (Vc) locked to shop benchmark!', 'info');
  } else {
    if (el('vcRange') && calcMode !== 'feed_to_rpm') el('vcRange').disabled = false;
    if (el('vcNum') && calcMode !== 'feed_to_rpm') el('vcNum').disabled = false;
    if (showToastNotice) showToast('Surface speed (Vc) unlocked for custom manual input.', 'info');
  }

  calc();
}

if (el('lockTool9Vc')) {
  el('lockTool9Vc').addEventListener('change', (e) => {
    setTool9VcLock(e.target.checked);
  });
}

if (el('btnToggleLockTool9')) {
  el('btnToggleLockTool9').addEventListener('click', () => {
    setTool9VcLock(!isTool9VcLocked);
  });
}

// CUSTOM MAX RPM LIMIT TOGGLE
if (el('toggleMaxRpmLimit')) {
  el('toggleMaxRpmLimit').addEventListener('change', (e) => {
    const isChecked = e.target.checked;
    if (el('maxRpmInputWrap')) el('maxRpmInputWrap').style.display = isChecked ? 'flex' : 'none';
    if (el('maxRpmHint')) el('maxRpmHint').style.display = isChecked ? 'block' : 'none';
    calc();
  });
}

if (el('customMaxRpmInput')) {
  el('customMaxRpmInput').addEventListener('input', () => {
    calc();
  });
}

// CUTTING SPEED DUAL INPUT SYNC

const vcSlider = el('vcRange'), vcNumInput = el('vcNum');
vcSlider.addEventListener('input', () => { vcNumInput.value = vcSlider.value; calc(); });
vcNumInput.addEventListener('input', () => { vcSlider.value = vcNumInput.value; calc(); });

// Dual Input Controls
const aggSlider = el('aggressiveness'), aggNum = el('aggNum');
aggSlider.addEventListener('input', () => { resetOperationBasisToCustom(); aggNum.value = aggSlider.value; calc(); });
aggNum.addEventListener('input', () => { resetOperationBasisToCustom(); aggSlider.value = Math.max(0, Math.min(100, parseInt(aggNum.value) || 0)); calc(); });

const wocSlider = el('woc'), wocNum = el('wocNum'), wocUnitSel = el('wocUnitMode');

function getWocPct() {
  const Din = parseFloat(el('diameter').value) || (unit === 'metric' ? 6 : 0.25);
  const D_mm = unit === 'metric' ? Din : Din * IN_TO_MM;
  const isAbs = wocUnitSel && wocUnitSel.value === 'abs';

  if (isAbs) {
    const wocVal = parseFloat(wocNum.value) || 0.1;
    const woc_mm = unit === 'metric' ? wocVal : wocVal * IN_TO_MM;
    return Math.min(Math.max(woc_mm / D_mm, 0.01), 1.0);
  } else {
    return Math.min(Math.max((parseFloat(wocNum.value) || 50) / 100, 0.01), 1.0);
  }
}

function updateWocInputDisplay(wocPct) {
  const Din = parseFloat(el('diameter').value) || (unit === 'metric' ? 6 : 0.25);
  const isAbs = wocUnitSel && wocUnitSel.value === 'abs';

  if (isAbs) {
    const wocAbs = Din * wocPct;
    wocNum.value = round(wocAbs, unit === 'metric' ? 2 : 4);
    wocNum.step = unit === 'metric' ? "0.01" : "0.001";
    wocNum.min = unit === 'metric' ? "0.01" : "0.001";
    wocNum.max = round(Din, unit === 'metric' ? 2 : 3);
  } else {
    wocNum.value = Math.round(wocPct * 100);
    wocNum.step = "1";
    wocNum.min = "1";
    wocNum.max = "100";
  }
  wocSlider.value = Math.round(wocPct * 100);
}

if (wocUnitSel) {
  wocUnitSel.addEventListener('change', () => {
    const pct = parseFloat(wocSlider.value) / 100;
    updateWocInputDisplay(pct);
    calc();
  });
}

wocSlider.addEventListener('input', () => {
  resetOperationBasisToCustom();
  const pct = parseFloat(wocSlider.value) / 100;
  updateWocInputDisplay(pct);
  calc();
});

wocNum.addEventListener('input', () => {
  resetOperationBasisToCustom();
  const pct = getWocPct();
  wocSlider.value = Math.round(pct * 100);
  calc();
});


const docSlider = el('docRange'), docNum = el('doc');
docSlider.addEventListener('input', () => { resetOperationBasisToCustom(); docNum.value = docSlider.value; userSetDoc = true; calc(); });
docNum.addEventListener('input', () => { resetOperationBasisToCustom(); docSlider.value = docNum.value; userSetDoc = true; calc(); });

[
  el('material'), el('coating'), el('flutes'),
  el('stickout'), el('partDia'), el('rotFeed'),
  el('cutDistance'), el('cutPasses')
].forEach(input => input.addEventListener('input', calc));

if (el('chipload')) {
  el('chipload').addEventListener('input', () => {
    if (chipMode !== 'manual') {
      setChipMode('manual');
    }
    resetOperationBasisToCustom();
    calc();
  });
}

if (el('diameter')) {
  el('diameter').addEventListener('input', () => {
    const activeOp = el('opBasis') ? el('opBasis').value : 'custom';
    if (activeOp && activeOp !== 'custom') {
      applyOperationBasis(activeOp);
    } else {
      calc();
    }
  });
}

// Event Listeners for Dedicated Drill Calculator Tab
[
  el('drillMaterial'), el('drillTypeMat'), el('drillCoating'),
  el('drillDia'), el('drillAngle'), el('holeDepth'),
  el('holeType'), el('drillFeedScale')
].forEach(input => {
  if (input) input.addEventListener('input', calcDrilling);
});

el('syncFeed').addEventListener('click', () => {
  el('rotFeed').value = round(lastCalculatedFeed, unit === 'metric' ? 0 : 1);
  calc();
});


// ==================== CALCULATION MODE TOGGLE (Vc→RPM / Feed→RPM) ====================
document.querySelectorAll('.calc-mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.calc-mode-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    calcMode = btn.dataset.calcmode;

    const isVcMode = calcMode === 'vc_to_rpm';
    // Show/hide the relevant sections
    el('feedOverrideRow').style.display = isVcMode ? 'none' : 'block';
    // In Feed→RPM mode, lock Vc controls; unlock in Vc→RPM mode
    el('vcRange').disabled = !isVcMode;
    el('vcNum').disabled   = !isVcMode;
    el('vcUnitSelect').disabled = !isVcMode;
    document.querySelectorAll('#vcModeRadios button').forEach(b => b.disabled = !isVcMode);
    if (el('vcLockedBadge')) el('vcLockedBadge').style.display = isVcMode ? 'none' : 'inline-block';
    if (el('vcControlsSection')) el('vcControlsSection').classList.toggle('vc-locked', !isVcMode);

    // Update unit label on feed input
    el('manualFeedUnitTag').textContent = unit === 'metric' ? 'mm/min' : 'IPM';
    el('manualFeedDispVal').textContent = '';
    calc();
  });
});

// Manual Feed Dual-Input sync
const manualFeedSlider = el('manualFeedRange');
const manualFeedInput  = el('manualFeedInput');
manualFeedSlider.addEventListener('input', () => { manualFeedInput.value = manualFeedSlider.value; calc(); });
manualFeedInput.addEventListener('input',  () => { manualFeedSlider.value = Math.min(parseFloat(manualFeedInput.value) || 0, 10000); calc(); });

function interpRange(anchors, D) {
  if (D <= anchors[0][0]) return { min: anchors[0][1], max: anchors[0][2] };
  const last = anchors[anchors.length - 1];
  if (D >= last[0]) return { min: last[1], max: last[2] };
  for (let i = 0; i < anchors.length - 1; i++) {
    const [d0, mn0, mx0] = anchors[i];
    const [d1, mn1, mx1] = anchors[i + 1];
    if (D >= d0 && D <= d1) {
      const t = (D - d0) / (d1 - d0);
      return { min: mn0 + (mn1 - mn0) * t, max: mx0 + (mx1 - mx0) * t };
    }
  }
  return { min: last[1], max: last[2] };
}

function round(n, d = 0) { return Math.round(n * Math.pow(10, d)) / Math.pow(10, d); }
function fmt(n, d = 0) { return n.toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d }); }

// ==================== MAIN MILLING CALCULATOR LOGIC ====================
function calc() {
  const mat = MATERIALS[el('material').value];
  const coatingMult = COATING_MULT[el('coating').value] || 1.0;
  const aggPct = parseInt(aggNum.value) / 100;
  const wocPct = getWocPct();

  const Din = parseFloat(el('diameter').value) || (unit === 'metric' ? 6 : 0.25);
  const D_mm = unit === 'metric' ? Din : Din * IN_TO_MM;

  const stickoutDisp = parseFloat(el('stickout').value) || (unit === 'metric' ? 25 : 1);
  const stickout_mm = unit === 'metric' ? stickoutDisp : stickoutDisp * IN_TO_MM;
  const ldRatio = stickout_mm / D_mm;
  el('ldRatioHint').innerHTML = `L/D Stickout: <b style="color:${ldRatio > 4 ? '#d96336' : 'var(--brass)'}">${ldRatio.toFixed(2)}x</b>`;

  if (!userSetDoc) {
    const defaultDocDisp = unit === 'metric' ? D_mm * 0.5 : Din * 0.5;
    docNum.value = round(defaultDocDisp, unit === 'metric' ? 1 : 3);
    docSlider.value = docNum.value;
  }
  const docDisp = parseFloat(docNum.value) || 0.1;
  const doc_mm = unit === 'metric' ? docDisp : docDisp * IN_TO_MM;
  const woc_mm = D_mm * wocPct;

  el('wocDispVal').textContent = `${(woc_mm / (unit === 'metric' ? 1 : IN_TO_MM)).toFixed(unit === 'metric' ? 2 : 3)} ${unit === 'metric' ? 'mm' : 'in'} (${Math.round(wocPct * 100)}%)`;
  el('docDispVal').textContent = `${docDisp.toFixed(unit === 'metric' ? 2 : 3)} ${unit === 'metric' ? 'mm' : 'in'}`;
  el('aggValTag').textContent = `${Math.round(aggPct * 100)}% (${aggPct < 0.34 ? 'Light' : aggPct > 0.67 ? 'Heavy' : 'Medium'})`;

  const Z = parseInt(el('flutes').value) || 1;

  // ==================== CALC MODE: Feed → RPM ====================
  if (calcMode === 'feed_to_rpm') {
    // READ chipload (auto or manual) first
    let chipAnchorsF = toolMat === 'carbide' ? mat.chipCarbide : toolMat === 'hss' ? mat.chipHSS : mat.chipCobalt;
    const chipRangeF = interpRange(chipAnchorsF, D_mm);
    let chipload_mm_F;
    const chipInF = el('chipload');
    if (chipMode === 'auto') {
      chipload_mm_F = chipRangeF.min + (chipRangeF.max - chipRangeF.min) * aggPct;
      chipInF.value = (unit === 'metric' ? chipload_mm_F : chipload_mm_F / IN_TO_MM).toFixed(unit === 'metric' ? 4 : 5);
    } else {
      const chipDispF = parseFloat(chipInF.value) || chipRangeF.min;
      chipload_mm_F = unit === 'metric' ? chipDispF : chipDispF * IN_TO_MM;
    }

    // READ the user's manual feed
    const userFeedDisp = parseFloat(manualFeedInput.value) || (unit === 'metric' ? 1000 : 40);
    const userFeed_mm  = unit === 'metric' ? userFeedDisp : userFeedDisp * IN_TO_MM;
    el('manualFeedDispVal').textContent = `${userFeedDisp.toFixed(unit === 'metric' ? 0 : 1)} ${unit === 'metric' ? 'mm/min' : 'IPM'}`;

    // BACK-CALCULATE RPM: RPM = Feed / (Z × fz)
    const maxRpmLimit = getMaxRpm();
    const rpmBackCalc = chipload_mm_F > 0 && Z > 0 ? userFeed_mm / (Z * chipload_mm_F) : 0;
    const rpmBCcapped = Math.min(rpmBackCalc, maxRpmLimit);
    const rpmBCclamped = rpmBackCalc > maxRpmLimit;

    // Derive Vc from back-calc RPM
    const vc_mm_bc = rpmBCcapped * Math.PI * D_mm;
    const vc_m_bc  = vc_mm_bc / 1000;
    const sfm_bc   = vc_m_bc / SFM_TO_VC;

    // Update Vc display (greyed out since locked)
    el('vcDispVal').textContent = `${vc_mm_bc.toFixed(0)} mm/min (derived)`;

    // === Now run remainder of physics with back-calc RPM ===
    const chipAnchors2 = chipAnchorsF;
    const chipRange_mm2 = chipRangeF;
    const chipRangeMinDisp2 = unit === 'metric' ? chipRange_mm2.min : chipRange_mm2.min / IN_TO_MM;
    const chipRangeMaxDisp2 = unit === 'metric' ? chipRange_mm2.max : chipRange_mm2.max / IN_TO_MM;
    el('chipRangeHint').innerHTML = `Typical range: <b>${chipRangeMinDisp2.toFixed(unit === 'metric' ? 3 : 4)}–${chipRangeMaxDisp2.toFixed(unit === 'metric' ? 3 : 4)} ${unit === 'metric' ? 'mm' : 'in'}/tooth</b>`;

    let ctmF = 1.0;
    if (wocPct < 0.5) {
      const ratioF = 1 - 2 * wocPct;
      ctmF = Math.min(1 / Math.sqrt(Math.max(1 - ratioF * ratioF, 0.001)), 4.0);
    }
    const trueChipThick_mm_F = chipload_mm_F * Math.sqrt(Math.min(woc_mm / D_mm, 1.0));

    // In Feed→RPM mode the feed is fixed by user; display it directly
    const feedActual_mm_F = userFeed_mm;
    const plungeFeed_mm_F = feedActual_mm_F * 0.3;

    const mrr_mm3_F  = woc_mm * doc_mm * feedActual_mm_F;
    const mrr_cm3_F  = mrr_mm3_F / 1000.0;
    const mrr_in3_F  = mrr_cm3_F / IN3_TO_CM3;
    const millMachine_F = getActiveMillMachine();
    const power_kW_F = (mrr_mm3_F * mat.Kc) / (60.0 * 1e6 * 0.85);
    const power_HP_F = power_kW_F * 1.34102;
    const loadPct_F  = Math.min(Math.round((power_HP_F / millMachine_F.hp) * 100), 200);
    const torque_Nm_F  = rpmBCcapped > 0 ? (power_kW_F * 9548.8) / rpmBCcapped : 0;
    const torque_ftlb_F = torque_Nm_F * 0.73756;

    const Vc_m_s_F = Math.max((rpmBCcapped * Math.PI * D_mm) / (1000 * 60), 0.01);
    const Fc_N_F = (power_kW_F * 1000) / Vc_m_s_F;
    const E_GPa_F = E_MODULUS[toolMat] || 600;
    const I_m4_F = (Math.PI * Math.pow((D_mm * 0.8 / 1000), 4)) / 64.0;
    const L_m_F  = stickout_mm / 1000.0;
    const deflection_um_F = (Fc_N_F * Math.pow(L_m_F, 3)) / (3 * E_GPa_F * 1e9 * I_m4_F) * 1e6;
    const deflection_in_F = deflection_um_F / 25400;

    const approxCR_F = D_mm * 0.1;
    const ra_um_F = (Math.pow(chipload_mm_F, 2) / (32 * approxCR_F)) * 1000;
    const ra_uin_F = ra_um_F * 39.37;

    // Cycle time
    const distDispF = parseFloat(el('cutDistance').value) || (unit === 'metric' ? 500 : 20);
    const passesF   = parseInt(el('cutPasses').value) || 1;
    const dist_mm_F = unit === 'metric' ? distDispF : distDispF * IN_TO_MM;
    const cycleSecF = feedActual_mm_F > 0 ? (dist_mm_F * passesF / feedActual_mm_F) * 60 : 0;
    el('outCycleTime').textContent = `${Math.floor(cycleSecF/60)}m ${Math.round(cycleSecF%60)}s`;

    const toolLifeF = Math.pow((toolMat==='carbide' ? 500 : 150) / Math.max(vc_m_bc, 1), 1/(toolMat==='carbide'?0.25:0.125)) / 60;
    el('outToolLife').textContent = `${toolLifeF.toFixed(1)} hours`;

    // RENDER DRO
    if (rpmBCclamped) {
      el('outRPM').innerHTML = `<span style="color:#e04a3a;">${fmt(rpmBCcapped)}</span><span>RPM</span>`;
      el('rpmWarnTag').style.display = 'inline-block';
      el('rpmRawHint').style.display = 'block';
      el('rpmRawHint').textContent = `⚠️ Back-calculated ${fmt(rpmBackCalc)} RPM exceeds ${fmt(maxRpmLimit)} RPM Max`;
    } else {
      el('outRPM').innerHTML = `${fmt(rpmBCcapped)}<span>RPM</span>`;
      el('rpmWarnTag').style.display = 'none';
      el('rpmRawHint').style.display = 'none';
    }

    let feedDispF, chipDispF, chipUnitLblF, speedDispStrF, mrrDispF, mrrUnitLblF;
    let plungeDispF, plungeUnitLblF, torqueDispF, torqueUnitLblF, deflDispF, deflUnitLblF, raDispF, raUnitLblF;

    if (unit === 'metric') {
      feedDispF = feedActual_mm_F; chipDispF = chipload_mm_F; chipUnitLblF = 'mm/t';
      speedDispStrF = `${vc_mm_bc.toFixed(0)} mm/min (${vc_m_bc.toFixed(1)} m/min, ${sfm_bc.toFixed(0)} SFM)`;
      mrrDispF = mrr_cm3_F; mrrUnitLblF = 'cm³/min';
      plungeDispF = plungeFeed_mm_F; plungeUnitLblF = 'mm/min';
      torqueDispF = torque_Nm_F; torqueUnitLblF = 'N·m';
      deflDispF = deflection_um_F; deflUnitLblF = 'μm';
      raDispF = ra_um_F; raUnitLblF = 'μm Ra';
    } else {
      feedDispF = feedActual_mm_F / IN_TO_MM; chipDispF = chipload_mm_F / IN_TO_MM; chipUnitLblF = 'in/t';
      speedDispStrF = `${sfm_bc.toFixed(0)} SFM`;
      mrrDispF = mrr_in3_F; mrrUnitLblF = 'in³/min';
      plungeDispF = plungeFeed_mm_F / IN_TO_MM; plungeUnitLblF = 'IPM';
      torqueDispF = torque_ftlb_F; torqueUnitLblF = 'ft-lb';
      deflDispF = deflection_in_F * 1000; deflUnitLblF = 'thou';
      raDispF = ra_uin_F; raUnitLblF = 'μin Ra';
    }

    lastCalculatedFeed = feedDispF;
    lastCalculatedRpm = Math.round(rpmBCcapped);
    el('outFeed').innerHTML = `${fmt(feedDispF, feedDispF < 10 ? 2 : 1)}<span id="feedUnitLabel">${unit === 'metric' ? 'mm/min' : 'IPM'}</span>`;
    el('outChip').textContent = `${chipDispF.toFixed(4)} ${chipUnitLblF}`;
    el('outChipThin').textContent = `${(unit === 'metric' ? trueChipThick_mm_F : trueChipThick_mm_F / IN_TO_MM).toFixed(4)} ${unit === 'metric' ? 'mm' : 'in'}`;
    el('outSFM').textContent = speedDispStrF;
    el('outMRR').textContent = `${mrrDispF.toFixed(2)} ${mrrUnitLblF}`;
    el('outPlungeFeed').textContent = `${fmt(plungeDispF, 1)} ${plungeUnitLblF}`;
    el('outRampAngle').textContent = `${mat.maxRampAngle}° max`;
    el('outPower').textContent = `${power_HP_F.toFixed(2)} HP (${power_kW_F.toFixed(2)} kW)`;
    el('outTorque').textContent = `${torqueDispF.toFixed(2)} ${torqueUnitLblF}`;
    el('outDeflection').textContent = `${deflDispF.toFixed(1)} ${deflUnitLblF}`;
    el('outDeflection').style.color = deflection_um_F > 20 ? '#e04a3a' : deflection_um_F > 10 ? '#d99a3d' : 'var(--text-dim)';
    el('outSurfaceFinish').textContent = `${raDispF.toFixed(1)} ${raUnitLblF}`;
    el('outCoolant').textContent = mat.coolant;

    el('spindleLoadPct').textContent = `${loadPct_F}%`;
    const lf = el('spindleLoadFill');
    lf.style.width = `${Math.min(loadPct_F, 100)}%`;
    lf.style.background = loadPct_F > 100 ? '#e04a3a' : loadPct_F > 70 ? 'var(--brass)' : 'var(--green)';

    let wF = [];
    const feedXYlimitDisp_F = unit === 'metric' ? millMachine_F.maxFeedXY_mm : millMachine_F.maxFeedXY_mm / IN_TO_MM;
    const feedUnitStr_F = unit === 'metric' ? 'mm/min' : 'IPM';

    if (rpmBCclamped) wF.push(`Calculated RPM (${fmt(rpmBackCalc)}) exceeds machine maximum limit (${fmt(maxRpmLimit)} RPM) — capped at ${fmt(maxRpmLimit)} RPM. Reduce feed rate or increase flute count.`);
    if (feedDispF > feedXYlimitDisp_F) wF.push(`Programmed feed rate (${fmt(feedDispF, 1)} ${feedUnitStr_F}) exceeds machine max X/Y limit (${fmt(feedXYlimitDisp_F)} ${feedUnitStr_F}). Reduce feed rate.`);
    if (deflection_um_F > 20) wF.push(`High tool deflection predicted (${deflection_um_F.toFixed(1)} μm)! Severe chatter & tool breakage risk — reduce stickout length (L/D) or depth of cut.`);
    else if (deflection_um_F > 10) wF.push(`Moderate tool deflection predicted (${deflection_um_F.toFixed(1)} μm) — may cause wall taper or surface finish chatter.`);
    if (ldRatio > 4.0) wF.push(`High stickout L/D ratio (${ldRatio.toFixed(2)}xD)! Rigidity drops by L³ factor. Keep stickout under 4.0x if possible.`);
    if (loadPct_F > 100) wF.push(`Spindle motor overload expected (${loadPct_F}% of ${millMachine_F.hp.toFixed(1)} HP peak)! Reduce DOC or feed rate to prevent spindle stall.`);
    if (ctmF > 1.6) wF.push(`Light radial engagement (${Math.round(wocPct * 100)}%) active — chip thinning compensation factor is ${ctmF.toFixed(2)}x.`);

    updateWarningsSystem(wF, 'milling');

    el('vcRangeHint').innerHTML = `🔒 <b>Feed→RPM Mode Active:</b> V<sub>c</sub> is derived automatically (${vc_mm_bc.toFixed(0)} mm/min | ${sfm_bc.toFixed(0)} SFM) from your Feed Rate (${userFeedDisp} ${unit === 'metric' ? 'mm/min' : 'IPM'}) &amp; Chipload. Switch to "Vc &rarr; RPM" mode above to adjust V<sub>c</sub> directly.`;
    drawToolCanvas(wocPct, deflection_um_F);
    if (is4thAxisActive) calcRotary();
    return; // skip the rest of calc()
  }

  // CUTTING SPEED (Vc) IN M/MIN, MM/MIN, AND SFM
  let sfmRange = toolMat === 'carbide' ? mat.sfmCarbide : toolMat === 'hss' ? mat.sfmHSS : mat.sfmCobalt;
  const sfmMinCoated = Math.round(sfmRange[0] * coatingMult);
  const sfmMaxCoated = Math.round(sfmRange[1] * coatingMult);
  const vcMinCoated_m = Math.round(sfmMinCoated * SFM_TO_VC);
  const vcMaxCoated_m = Math.round(sfmMaxCoated * SFM_TO_VC);
  const vcMinCoated_mm = vcMinCoated_m * 1000;
  const vcMaxCoated_mm = vcMaxCoated_m * 1000;

  el('vcRangeHint').innerHTML = `Material Baseline: <b>${vcMinCoated_m}–${vcMaxCoated_m} m/min</b> (${sfmMinCoated}–${sfmMaxCoated} SFM | ${vcMinCoated_mm.toLocaleString()} mm/min)`;

  const vcUnit = el('vcUnitSelect') ? el('vcUnitSelect').value : 'm_min';
  let vc_m_per_min, sfmFinal, vc_mm_per_min;

  if (isTool9VcLocked) {
    const matKey = el('material') ? el('material').value : 'alu';
    const ops = MATERIAL_OPERATIONS[matKey] || MATERIAL_OPERATIONS.alu;
    const activeOpId = el('opBasis') ? el('opBasis').value : ops[0].id;
    const op = ops.find(o => o.id === activeOpId) || ops[0];

    if (op && op.vc_m_min !== null) {
      vc_m_per_min = op.vc_m_min;
      vc_mm_per_min = vc_m_per_min * 1000;
      sfmFinal = vc_m_per_min / SFM_TO_VC;

      let activeDispVal;
      if (vcUnit === 'mm_min') activeDispVal = Math.round(vc_mm_per_min);
      else if (vcUnit === 'm_min') activeDispVal = round(vc_m_per_min, 1);
      else activeDispVal = Math.round(sfmFinal);

      if (el('vcNum')) {
        el('vcNum').value = activeDispVal;
        el('vcNum').disabled = true;
      }
      if (el('vcRange')) {
        el('vcRange').value = activeDispVal;
        el('vcRange').disabled = true;
      }
      const labelUnitStr = vcUnit === 'mm_min' ? 'mm/min' : vcUnit === 'm_min' ? 'm/min' : 'SFM';
      el('vcDispVal').textContent = `${activeDispVal.toLocaleString()} ${labelUnitStr} (🔒 Tool #9 Locked)`;
      el('vcRangeHint').innerHTML = `🔒 <b>Locked to Tool #9 Reference:</b> ${op.vc_m_min} m/min (${Math.round(sfmFinal)} SFM) for ${op.name}. Spindle speed dynamically scales as <b>${fmt(Math.round(vc_mm_per_min / (Math.PI * D_mm)))} RPM</b> for D=${D_mm.toFixed(1)}mm.`;
    }
  } else if (vcMode === 'auto') {
    sfmFinal = (sfmRange[0] + (sfmRange[1] - sfmRange[0]) * aggPct) * coatingMult;
    vc_m_per_min = sfmFinal * SFM_TO_VC;
    vc_mm_per_min = vc_m_per_min * 1000;

    let activeDispVal;
    if (vcUnit === 'mm_min') activeDispVal = Math.round(vc_mm_per_min);
    else if (vcUnit === 'm_min') activeDispVal = round(vc_m_per_min, 1);
    else activeDispVal = Math.round(sfmFinal);

    el('vcNum').value = activeDispVal;
    el('vcRange').value = activeDispVal;
    el('vcDispVal').textContent = `${activeDispVal.toLocaleString()} ${vcUnit === 'mm_min' ? 'mm/min' : vcUnit === 'm_min' ? 'm/min' : 'SFM'}`;
  } else {
    // MANUAL CUTTING SPEED ENTRY
    const userVcVal = parseFloat(el('vcNum').value) || (vcUnit === 'mm_min' ? 200000 : vcUnit === 'm_min' ? 200 : 650);

    if (vcUnit === 'mm_min') {
      vc_mm_per_min = userVcVal;
      vc_m_per_min = userVcVal / 1000;
      sfmFinal = vc_m_per_min / SFM_TO_VC;
    } else if (vcUnit === 'm_min') {
      vc_m_per_min = userVcVal;
      vc_mm_per_min = userVcVal * 1000;
      sfmFinal = userVcVal / SFM_TO_VC;
    } else {
      sfmFinal = userVcVal;
      vc_m_per_min = userVcVal * SFM_TO_VC;
      vc_mm_per_min = vc_m_per_min * 1000;
    }

    const labelUnitStr = vcUnit === 'mm_min' ? 'mm/min' : vcUnit === 'm_min' ? 'm/min' : 'SFM';
    el('vcDispVal').textContent = `${Math.round(userVcVal).toLocaleString()} ${labelUnitStr}`;
  }

  // Calculate Spindle RPM
  const maxRpmLimit = getMaxRpm();
  const rpmRaw = (vc_mm_per_min) / (Math.PI * D_mm);
  const rpmCapped = Math.min(rpmRaw, maxRpmLimit);
  const rpmClamped = rpmRaw > maxRpmLimit;

  let chipAnchors = toolMat === 'carbide' ? mat.chipCarbide : toolMat === 'hss' ? mat.chipHSS : mat.chipCobalt;
  const chipRange_mm = interpRange(chipAnchors, D_mm);
  const chipRangeMinDisp = unit === 'metric' ? chipRange_mm.min : chipRange_mm.min / IN_TO_MM;
  const chipRangeMaxDisp = unit === 'metric' ? chipRange_mm.max : chipRange_mm.max / IN_TO_MM;
  
  el('chipRangeHint').innerHTML = `Typical range: <b>${chipRangeMinDisp.toFixed(unit === 'metric' ? 3 : 4)}–${chipRangeMaxDisp.toFixed(unit === 'metric' ? 3 : 4)} ${unit === 'metric' ? 'mm' : 'in'}/tooth</b>`;

  let chipload_mm;
  const chipIn = el('chipload');
  if (chipMode === 'auto') {
    chipload_mm = chipRange_mm.min + (chipRange_mm.max - chipRange_mm.min) * aggPct;
    chipIn.value = (unit === 'metric' ? chipload_mm : chipload_mm / IN_TO_MM).toFixed(unit === 'metric' ? 4 : 5);
  } else {
    const chipDisp = parseFloat(chipIn.value) || chipRangeMinDisp;
    chipload_mm = unit === 'metric' ? chipDisp : chipDisp * IN_TO_MM;
  }

  let ctm = 1.0;
  if (wocPct < 0.5) {
    const ratio = 1 - 2 * wocPct;
    const denom = Math.sqrt(Math.max(1 - ratio * ratio, 0.001));
    ctm = Math.min(1 / denom, 4.0);
  }
  const trueChipThick_mm = chipload_mm * Math.sqrt(Math.min(woc_mm / D_mm, 1.0));

  const feedNominal_mmpm = rpmCapped * Z * chipload_mm;
  const feedActual_mmpm = feedNominal_mmpm * ctm;
  const plungeFeed_mmpm = feedActual_mmpm * 0.3;

  const mrr_mm3 = woc_mm * doc_mm * feedActual_mmpm;
  const mrr_cm3 = mrr_mm3 / 1000.0;
  const mrr_in3 = mrr_cm3 / IN3_TO_CM3;

  const millMachine = getActiveMillMachine();
  const power_kW = (mrr_mm3 * mat.Kc) / (60.0 * 1e6 * 0.85);
  const power_HP = power_kW * 1.34102;
  const loadPct = Math.min(Math.round((power_HP / millMachine.hp) * 100), 200);

  const torque_Nm = rpmCapped > 0 ? (power_kW * 9548.8) / rpmCapped : 0;
  const torque_ftlb = torque_Nm * 0.73756;

  const Vc_m_s = Math.max((rpmCapped * Math.PI * D_mm) / (1000 * 60), 0.01);
  const Fc_N = (power_kW * 1000) / Vc_m_s;
  
  const E_GPa = E_MODULUS[toolMat] || 600;
  const E_Pa = E_GPa * 1e9;
  const Deff_m = (D_mm * 0.8) / 1000.0;
  const I_m4 = (Math.PI * Math.pow(Deff_m, 4)) / 64.0;
  const L_m = stickout_mm / 1000.0;
  const deflection_m = (Fc_N * Math.pow(L_m, 3)) / (3 * E_Pa * I_m4);
  const deflection_um = deflection_m * 1e6;
  const deflection_in = deflection_um / 25.4 / 1000;

  const approxCornerRad_mm = D_mm * 0.1;
  const surfaceFinish_Ra_um = (Math.pow(chipload_mm, 2) / (32 * approxCornerRad_mm)) * 1000;
  const surfaceFinish_Ra_microin = surfaceFinish_Ra_um * 39.37;

  const actualVc_m = (rpmCapped * Math.PI * D_mm) / 1000;
  const actualVc_mm = actualVc_m * 1000;

  // CYCLE TIME & TAYLOR TOOL LIFE ESTIMATOR
  const distDisp = parseFloat(el('cutDistance').value) || (unit === 'metric' ? 500 : 20);
  const passes = parseInt(el('cutPasses').value) || 1;
  const dist_mm = unit === 'metric' ? distDisp : distDisp * IN_TO_MM;
  
  const totalCutMm = dist_mm * passes;
  const cycleSec = feedActual_mmpm > 0 ? (totalCutMm / feedActual_mmpm) * 60 : 0;
  const minPart = Math.floor(cycleSec / 60);
  const secPart = Math.round(cycleSec % 60);
  el('outCycleTime').textContent = `${minPart}m ${secPart}s`;

  const C_const = toolMat === 'carbide' ? 500 : 150;
  const n_const = toolMat === 'carbide' ? 0.25 : 0.125;
  const toolLifeMin = Math.max(Math.pow(C_const / Math.max(actualVc_m, 1), 1 / n_const), 10);
  const toolLifeHours = toolLifeMin / 60.0;
  el('outToolLife').textContent = `${toolLifeHours.toFixed(1)} hours`;

  // Render DRO Readouts
  if (rpmClamped) {
    el('outRPM').innerHTML = `<span style="color:#e04a3a;">${fmt(rpmCapped)}</span><span>RPM</span>`;
    el('rpmWarnTag').style.display = 'inline-block';
    el('rpmRawHint').style.display = 'block';
    el('rpmRawHint').textContent = `⚠️ Raw Vc requires ${fmt(rpmRaw)} RPM (Capped at ${fmt(maxRpmLimit)} RPM Max)`;
  } else {
    el('outRPM').innerHTML = `${fmt(rpmCapped)}<span>RPM</span>`;
    el('rpmWarnTag').style.display = 'none';
    el('rpmRawHint').style.display = 'none';
  }

  let feedDisp, chipDisp, chipUnitLbl, speedDispStr, mrrDisp, mrrUnitLbl, feedXYlimitDisp;
  let plungeDisp, plungeUnitLbl, torqueDisp, torqueUnitLbl, deflDisp, deflUnitLbl, raDisp, raUnitLbl;

  if (unit === 'metric') {
    feedDisp = feedActual_mmpm; chipDisp = chipload_mm; chipUnitLbl = 'mm/t';
    speedDispStr = `${fmt(actualVc_mm)} mm/min (${fmt(actualVc_m)} m/min)`; 
    mrrDisp = mrr_cm3; mrrUnitLbl = 'cm³/min';
    plungeDisp = plungeFeed_mmpm; plungeUnitLbl = 'mm/min'; torqueDisp = torque_Nm; torqueUnitLbl = 'N·m';
    deflDisp = deflection_um; deflUnitLbl = 'μm'; raDisp = surfaceFinish_Ra_um; raUnitLbl = 'μm Ra';
    feedXYlimitDisp = millMachine.maxFeedXY_mm;
  } else {
    feedDisp = feedActual_mmpm / IN_TO_MM; chipDisp = chipload_mm / IN_TO_MM; chipUnitLbl = 'in/t';
    speedDispStr = `${fmt(actualVc_m / SFM_TO_VC)} SFM`; 
    mrrDisp = mrr_in3; mrrUnitLbl = 'in³/min';
    plungeDisp = plungeFeed_mmpm / IN_TO_MM; plungeUnitLbl = 'IPM'; torqueDisp = torque_ftlb; torqueUnitLbl = 'ft-lb';
    deflDisp = deflection_in * 1000; deflUnitLbl = 'thou'; raDisp = surfaceFinish_Ra_microin; raUnitLbl = 'μin Ra';
    feedXYlimitDisp = millMachine.maxFeedXY_mm / IN_TO_MM;
  }

  lastCalculatedFeed = feedDisp;
  lastCalculatedRpm = Math.round(rpmCapped);

  el('outFeed').innerHTML = `${fmt(feedDisp, feedDisp < 10 ? 2 : 1)}<span id="feedUnitLabel">${unit === 'metric' ? 'mm/min' : 'IPM'}</span>`;
  el('outChip').textContent = `${chipDisp.toFixed(4)} ${chipUnitLbl}`;
  el('outChipThin').textContent = `${(unit === 'metric' ? trueChipThick_mm : trueChipThick_mm / IN_TO_MM).toFixed(4)} ${unit === 'metric' ? 'mm' : 'in'}`;
  el('outSFM').textContent = speedDispStr;
  el('outMRR').textContent = `${mrrDisp.toFixed(2)} ${mrrUnitLbl}`;

  el('outPlungeFeed').textContent = `${fmt(plungeDisp, 1)} ${plungeUnitLbl}`;
  el('outRampAngle').textContent = `${mat.maxRampAngle}° max`;

  el('outPower').textContent = `${power_HP.toFixed(2)} HP (${power_kW.toFixed(2)} kW)`;
  el('outTorque').textContent = `${torqueDisp.toFixed(2)} ${torqueUnitLbl}`;
  el('outDeflection').textContent = `${deflDisp.toFixed(1)} ${deflUnitLbl}`;
  el('outDeflection').style.color = deflection_um > 20 ? '#e04a3a' : deflection_um > 10 ? '#d99a3d' : 'var(--text-dim)';

  el('outSurfaceFinish').textContent = `${raDisp.toFixed(1)} ${raUnitLbl}`;
  el('outCoolant').textContent = mat.coolant;

  // Motor Load Bar
  el('spindleLoadPct').textContent = `${loadPct}%`;
  const loadFill = el('spindleLoadFill');
  loadFill.style.width = `${Math.min(loadPct, 100)}%`;
  if (loadPct > 100) loadFill.style.background = '#e04a3a';
  else if (loadPct > 70) loadFill.style.background = 'var(--brass)';
  else loadFill.style.background = 'var(--green)';

  // Warnings
  let warnings = [];
  const feedUnitStr = unit === 'metric' ? 'mm/min' : 'IPM';

  if (rpmClamped) warnings.push(`Calculated RPM (${fmt(rpmRaw)}) exceeds machine maximum limit (${fmt(maxRpmLimit)} RPM) — capped at ${fmt(maxRpmLimit)} RPM.`);
  if (feedDisp > feedXYlimitDisp) warnings.push(`Programmed feed rate (${fmt(feedDisp, 1)} ${feedUnitStr}) exceeds machine max X/Y limit (${fmt(feedXYlimitDisp)} ${feedUnitStr}). Reduce chipload or aggressiveness.`);
  if (deflection_um > 20) warnings.push(`High tool deflection predicted (${deflection_um.toFixed(1)} μm)! Severe chatter & tool breakage risk — reduce stickout length (L/D) or depth of cut.`);
  else if (deflection_um > 10) warnings.push(`Moderate tool deflection predicted (${deflection_um.toFixed(1)} μm) — may cause wall taper or surface finish chatter.`);
  if (ldRatio > 4.0) warnings.push(`High stickout L/D ratio (${ldRatio.toFixed(2)}xD)! Rigidity drops by L³ factor. Keep stickout under 4.0x if possible.`);
  if (loadPct > 100) warnings.push(`Spindle motor overload expected (${loadPct}% of ${millMachine.hp.toFixed(1)} HP peak)! Reduce DOC or feed rate to prevent spindle stall.`);
  if (ctm > 1.6) warnings.push(`Light radial engagement (${Math.round(wocPct * 100)}%) active — chip thinning compensation factor is ${ctm.toFixed(2)}x.`);

  updateWarningsSystem(warnings, 'milling');

  // UPDATE READY-TO-USE MILLING G-CODE BLOCK
  updateMillingGcode(rpmCapped, feedDisp, plungeDisp, docDisp);

  drawToolCanvas(wocPct, deflection_um);
  if (is4thAxisActive) calcRotary();
  saveSessionState();
}

function updateMillingGcode(rpm, feed, plungeFeed, doc) {
  const block = el('millingGcodeBlock');
  if (!block) return;
  const rpmVal = Math.round(rpm || 1000);
  const feedVal = Math.round(feed || 100);
  const plungeVal = Math.round(plungeFeed || 50);
  const docVal = parseFloat(doc || 1.0).toFixed(2);
  const unitCode = unit === 'metric' ? 'G21 ; Metric Units (mm)' : 'G20 ; Imperial Units (inches)';

  block.textContent = 
`%
${unitCode}
G90 G94 G17 ; Absolute, Feed/Min, XY Plane
G54 ; Work Coordinate System
M03 S${rpmVal} ; Start Spindle Clockwise
M08 ; Coolant ON
G00 Z5.0 ; Rapid to Clearance Height
G00 X0.0 Y0.0 ; Rapid to Start Position
G01 Z-${docVal} F${plungeVal} ; Plunge Cut
G01 X50.0 Y0.0 F${feedVal} ; Linear Cutting Feed
G00 Z5.0 ; Retract
M09 ; Coolant OFF
M05 ; Spindle Stop
G28 G91 Z0.0 ; Return to Machine Home
M30 ; Program End
%`;
}

// ==================== DEDICATED DRILL SPEEDS, FEEDS & PECKING ENGINE ====================
function calcDrilling() {
  const matKey = el('drillMaterial').value;
  const mat = MATERIALS[matKey];
  const drillSub = el('drillTypeMat').value;
  const coating = el('drillCoating').value;
  const pointAngle = parseFloat(el('drillAngle').value) || 135;
  const holeType = el('holeType').value;
  const feedScale = el('drillFeedScale').value;

  const diaDisp = parseFloat(el('drillDia').value) || (unit === 'metric' ? 8 : 0.3125);
  const depthDisp = parseFloat(el('holeDepth').value) || (unit === 'metric' ? 35 : 1.375);

  const D_mm = unit === 'metric' ? diaDisp : diaDisp * IN_TO_MM;
  const H_mm = unit === 'metric' ? depthDisp : depthDisp * IN_TO_MM;

  const ldRatio = H_mm / D_mm;
  el('drillLdHint').innerHTML = `Hole Depth Ratio: <b>${ldRatio.toFixed(2)}xD</b> (${ldRatio > 5 ? 'Deep Hole / Pecking Essential' : 'Standard Hole'})`;

  // Substrate & Coating multipliers for drilling
  let subMult = 1.0;
  if (drillSub === 'cobalt') subMult = 1.25;
  else if (drillSub === 'carbide') subMult = 2.4;
  else if (drillSub === 'insert') subMult = 3.0;

  const coatingMult = COATING_MULT[coating] || 1.0;
  let sfmRange = drillSub === 'carbide' || drillSub === 'insert' ? mat.sfmCarbide : drillSub === 'cobalt' ? mat.sfmCobalt : mat.sfmHSS;
  const sfmRec = sfmRange[0] * 1.1 * subMult * coatingMult;
  const vc_m_min = sfmRec * SFM_TO_VC;
  const vc_mm_min = vc_m_min * 1000;

  // Calculate Spindle RPM
  const maxRpmLimit = getMaxRpm();
  const rpmRaw = (vc_mm_min) / (Math.PI * D_mm);
  const rpmRec = Math.min(Math.round(rpmRaw), maxRpmLimit);

  // Empirical feed per rev formula (f_rev)
  let scaleFactor = 1.0;
  if (feedScale === 'conservative') scaleFactor = 0.8;
  else if (feedScale === 'aggressive') scaleFactor = 1.2;

  let f_rev_mm = 0.02 * Math.pow(D_mm, 0.65) * (mat.drillFactor || 1.0) * scaleFactor;
  if (drillSub === 'carbide') f_rev_mm *= 1.3;

  // Calculate Plunge Feed Rate
  const feedMmpm = rpmRec * f_rev_mm;

  // Drill Point Tip Length Calculation
  // L_tip = (D / 2) / tan(angle / 2)
  const angleRad = (pointAngle / 2) * (Math.PI / 180);
  const tipLen_mm = (D_mm / 2) / Math.tan(angleRad);

  const totalTravel_mm = holeType === 'through' ? (H_mm + tipLen_mm + 1.0) : H_mm;

  // Pecking Strategy Depths (Q1, Qsub, Qmin)
  let q1_mm = Math.min(1.5 * D_mm, 0.5 * H_mm);
  let qsub_mm = Math.min(0.8 * D_mm, 0.33 * H_mm);
  let qmin_mm = Math.max(0.3 * D_mm, 0.5);

  if (ldRatio < 3.0) {
    // Shallow hole: Q1 can be larger
    q1_mm = H_mm;
    qsub_mm = H_mm;
  }

  // Recommended G-Code Cycle
  let cycleCode = 'G81 (Standard Drilling — Single Pass)';
  if (ldRatio > 5.0) {
    cycleCode = 'G83 (Deep Hole Full Retract Pecking)';
  } else if (ldRatio > 3.0) {
    cycleCode = 'G73 (High-Speed Chip Break Pecking)';
  }

  // Thrust Force & Torque Estimate
  const Kc = mat.Kc || 1500;
  const thrustForce_N = 0.55 * Kc * D_mm * f_rev_mm;
  const drillTorque_Nm = (thrustForce_N * D_mm) / 4000.0;

  // Drill Time per Hole
  const numPecks = ldRatio > 3.0 ? Math.ceil(H_mm / qsub_mm) : 1;
  const dwellSecPerPeck = 0.2;
  const cutTimeMin = totalTravel_mm / feedMmpm;
  const totalTimeSec = cutTimeMin * 60 + (numPecks * dwellSecPerPeck);

  // Render Drill Outputs
  const recFeedDisp = unit === 'metric' ? feedMmpm : feedMmpm / IN_TO_MM;
  const fRevDisp = unit === 'metric' ? f_rev_mm : f_rev_mm / IN_TO_MM;
  const tipLenDisp = unit === 'metric' ? tipLen_mm : tipLen_mm / IN_TO_MM;
  const q1Disp = unit === 'metric' ? q1_mm : q1_mm / IN_TO_MM;
  const qsubDisp = unit === 'metric' ? qsub_mm : qsub_mm / IN_TO_MM;
  const qminDisp = unit === 'metric' ? qmin_mm : qmin_mm / IN_TO_MM;
  const totalTravelDisp = unit === 'metric' ? totalTravel_mm : totalTravel_mm / IN_TO_MM;

  if (rpmRec >= maxRpmLimit && rpmRaw > maxRpmLimit) {
    el('outDrillRPM').innerHTML = `<span style="color:#e04a3a;">${fmt(rpmRec)}</span><span>RPM</span>`;
    el('drillRpmWarnTag').style.display = 'inline-block';
    el('drillRpmRawHint').style.display = 'block';
    el('drillRpmRawHint').textContent = `⚠️ Raw Vc requires ${fmt(rpmRaw)} RPM (Capped at ${fmt(maxRpmLimit)} RPM Max)`;
  } else {
    el('outDrillRPM').innerHTML = `${fmt(rpmRec)}<span>RPM</span>`;
    el('drillRpmWarnTag').style.display = 'none';
    el('drillRpmRawHint').style.display = 'none';
  }
  el('outDrillFeed').innerHTML = `${fmt(recFeedDisp, 1)}<span id="drillFeedUnitLbl">${unit === 'metric' ? 'mm/min' : 'IPM'}</span>`;

  if (unit === 'metric') {
    el('outDrillVc').textContent = `${fmt(vc_mm_min)} mm/min (${fmt(vc_m_min)} m/min)`;
  } else {
    el('outDrillVc').textContent = `${fmt(sfmRec)} SFM`;
  }

  el('outDrillFrev').textContent = `${fRevDisp.toFixed(unit === 'metric' ? 3 : 4)} ${unit === 'metric' ? 'mm/rev' : 'in/rev'}`;
  el('outDrillTipLen').textContent = `${tipLenDisp.toFixed(unit === 'metric' ? 2 : 3)} ${unit === 'metric' ? 'mm' : 'in'}`;

  el('outDrillQ1').textContent = `${q1Disp.toFixed(unit === 'metric' ? 1 : 3)} ${unit === 'metric' ? 'mm' : 'in'}`;
  el('outDrillQsub').textContent = `${qsubDisp.toFixed(unit === 'metric' ? 1 : 3)} ${unit === 'metric' ? 'mm' : 'in'}`;
  el('outDrillQmin').textContent = `${qminDisp.toFixed(unit === 'metric' ? 1 : 3)} ${unit === 'metric' ? 'mm' : 'in'}`;

  el('outDrillCycleCode').textContent = cycleCode;
  el('outDrillTotalTravel').textContent = `${totalTravelDisp.toFixed(unit === 'metric' ? 1 : 3)} ${unit === 'metric' ? 'mm' : 'in'}`;
  el('outDrillThrust').textContent = `${fmt(thrustForce_N)} N (${(thrustForce_N * 0.2248).toFixed(1)} lbf)`;

  const minPart = Math.floor(totalTimeSec / 60);
  const secPart = Math.round(totalTimeSec % 60);
  el('outDrillTime').textContent = `${minPart > 0 ? minPart + 'm ' : ''}${secPart}s (${numPecks} peck${numPecks > 1 ? 's' : ''})`;

  // Drill Warnings
  let warnings = [];
  if (rpmRec >= maxRpmLimit) warnings.push(`Spindle RPM capped at machine maximum ${fmt(maxRpmLimit)} RPM.`);

  if (ldRatio > 6.0) warnings.push(`Deep hole ratio (${ldRatio.toFixed(1)}xD) — use Peck Drilling G83 with MQL or Flood Coolant to prevent chip packing and drill breakage!`);
  if (holeType === 'through') warnings.push(`Through hole tip breakout distance is ${tipLenDisp.toFixed(2)} ${unit === 'metric' ? 'mm' : 'in'} — ensure tool clears bottom Z work offset.`);

  updateWarningsSystem(warnings, 'drilling');
}

// 4th Axis Rotary Calculation
function calcRotary() {
  const partDiaDisp = parseFloat(el('partDia').value) || (unit === 'metric' ? 50 : 2);
  const rotFeedDisp = parseFloat(el('rotFeed').value) || (unit === 'metric' ? 500 : 20);

  const partDia_mm = unit === 'metric' ? partDiaDisp : partDiaDisp * IN_TO_MM;
  const rotFeed_mm = unit === 'metric' ? rotFeedDisp : rotFeedDisp * IN_TO_MM;

  el('partDiaVal').textContent = `${partDiaDisp.toFixed(unit === 'metric' ? 1 : 3)} ${unit === 'metric' ? 'mm' : 'in'}`;
  el('rotFeedVal').textContent = `${rotFeedDisp.toFixed(unit === 'metric' ? 0 : 1)} ${unit === 'metric' ? 'mm/min' : 'IPM'}`;

  const degPerMin = (rotFeed_mm / (Math.PI * partDia_mm)) * 360;
  const rotRPM = degPerMin / 360;
  const revTimeSec = rotRPM > 0 ? 60 / rotRPM : 0;

  el('outDegMin').innerHTML = `${fmt(degPerMin, 1)}<span>deg/min</span>`;
  el('outRotRPM').textContent = `${rotRPM.toFixed(2)} RPM`;
  el('outRevTime').textContent = `${revTimeSec.toFixed(1)} sec`;
}

// DRILLING & RIGID TAPPING ENGINE
function calcTapping() {
  const std = el('tapStandard').value;
  const tapName = el('tapSelect').value;
  const rpm = parseFloat(el('tapRpm').value) || 500;

  let pitch_mm, drillStr;

  if (std === 'metric') {
    const tapObj = METRIC_TAPS[tapName] || METRIC_TAPS['M6x1.0'];
    pitch_mm = tapObj.pitch; drillStr = tapObj.drill;
  } else {
    const tapObj = IMPERIAL_TAPS[tapName] || IMPERIAL_TAPS['1/4-20 UNC'];
    pitch_mm = tapObj.pitchIn * IN_TO_MM; drillStr = tapObj.drill;
  }

  const feed_mmpm = rpm * pitch_mm;
  const feedDisp = unit === 'metric' ? feed_mmpm : feed_mmpm / IN_TO_MM;
  const pitchDisp = unit === 'metric' ? pitch_mm : pitch_mm / IN_TO_MM;

  el('outTapFeed').innerHTML = `${fmt(feedDisp, 1)}<span id="tapFeedUnit">${unit === 'metric' ? 'mm/min' : 'IPM'}</span>`;
  el('outTapDrill').textContent = drillStr;
  el('outTapPitch').textContent = `${pitchDisp.toFixed(unit === 'metric' ? 2 : 4)} ${unit === 'metric' ? 'mm' : 'in'}`;
  
  const peckDepth_mm = pitch_mm * 3.0;
  el('outPeckDepth').textContent = `${(unit === 'metric' ? peckDepth_mm : peckDepth_mm / IN_TO_MM).toFixed(unit === 'metric' ? 1 : 3)} ${unit === 'metric' ? 'mm' : 'in'}`;
}

// CANVAS VISUALIZER
function drawToolCanvas(wocPct, deflection_um) {
  const canvas = el('toolCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  ctx.strokeStyle = '#1d2228'; ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = 0; y < h; y += 20) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

  const stockY = 30;
  ctx.fillStyle = '#262d36'; ctx.fillRect(40, stockY, w - 80, h - 50);

  const toolR = 36, toolX = 140, toolY = stockY + 20;
  const engageW = toolR * 2 * wocPct;
  ctx.fillStyle = '#111417'; ctx.fillRect(toolX - toolR, stockY, engageW, h - 50);

  ctx.strokeStyle = '#606770'; ctx.lineWidth = 1.5;
  ctx.strokeRect(40, stockY, w - 80, h - 50);

  ctx.save();
  ctx.beginPath(); ctx.arc(toolX, toolY, toolR, 0, 2 * Math.PI);
  ctx.fillStyle = 'rgba(214, 158, 54, 0.25)'; ctx.fill();
  ctx.strokeStyle = '#d69e36'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#d69e36'; ctx.beginPath(); ctx.arc(toolX, toolY, 4, 0, 2 * Math.PI); ctx.fill();
  ctx.restore();

  const badge = el('canvasStatusBadge');
  if (deflection_um > 20) { badge.textContent = 'Severe Deflection'; badge.className = 'badge-status danger'; }
  else if (deflection_um > 10) { badge.textContent = 'Moderate Chatter Risk'; badge.className = 'badge-status warn'; }
  else { badge.textContent = 'Rigid Cut'; badge.className = 'badge-status ok'; }

  ctx.fillStyle = '#969da6'; ctx.font = '11px "Barlow Condensed", sans-serif';
  ctx.fillText(`Radial Engagement: ${Math.round(wocPct * 100)}% WOC`, 260, 45);
  ctx.fillText(`Deflection: ${deflection_um.toFixed(1)} μm`, 260, 65);
}

// ==================== TOOL INVENTORY & INDIVIDUAL JSON ENGINE ====================
function getToolInventory() {
  const saved = localStorage.getItem('cnc_individual_tools_db');
  if (saved) {
    try { return JSON.parse(saved); } catch(e) {}
  }
  return { ...DEFAULT_TOOLS };
}

function saveToolInventory(db, syncToolObj = null) {
  localStorage.setItem('cnc_individual_tools_db', JSON.stringify(db));
  renderInventoryList();
  populateInventoryDropdown();
  if (syncToolObj && window.location.protocol.startsWith('http')) {
    fetch('/api/tools', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(syncToolObj)
    }).catch(e => console.warn('Rust API tool save:', e));
  }
}

function populateInventoryDropdown() {
  const db = getToolInventory();
  const sel = el('presetSelect');
  sel.innerHTML = '<option value="">-- Select Tool from Inventory --</option>';

  Object.keys(db).forEach(name => {
    const opt = document.createElement('option');
    opt.value = name; opt.textContent = name;
    sel.appendChild(opt);
  });
}

function renderInventoryList() {
  const db = getToolInventory();
  const listEl = el('inventoryList');
  if (!listEl) return;
  listEl.innerHTML = '';

  const keys = Object.keys(db);
  if (keys.length === 0) {
    listEl.innerHTML = '<div class="hint">No tools in inventory. Fill out the form on the left or import a tool .json file!</div>';
    return;
  }

  keys.forEach(name => {
    const t = db[name];
    const card = document.createElement('div');
    card.className = 'inv-item-card';

    const diaUnit = t.unit === 'imperial' ? 'in' : 'mm';
    card.innerHTML = `
      <div class="inv-item-info">
        <div class="title">${t.name}</div>
        <div class="sub">
          D=${t.diameter}${diaUnit} | Z=${t.flutes} flutes | Stickout L=${t.stickout}${diaUnit} | Lc=${t.fluteLength || '—'}${diaUnit} | OAL=${t.overallLength || '—'}${diaUnit} | ${t.toolMaterial.toUpperCase()} (${t.coating.toUpperCase()})
        </div>
      </div>
      <div class="inv-item-actions">
        <button class="preset-btn btn-load-tool" data-tool="${name}">⚡ Load</button>
        <button class="preset-btn btn-action-dup btn-dup-tool" data-tool="${name}" title="Duplicate tool to edit & save new JSON">📋 Duplicate</button>
        <button class="preset-btn btn-action-export btn-export-tool" data-tool="${name}">📤 JSON</button>
        <button class="preset-btn btn-action-danger btn-del-tool" data-tool="${name}">🗑️ Delete</button>
      </div>
    `;
    listEl.appendChild(card);
  });

  document.querySelectorAll('.btn-load-tool').forEach(b => {
    b.addEventListener('click', () => loadToolIntoCalculator(db[b.dataset.tool]));
  });

  document.querySelectorAll('.btn-dup-tool').forEach(b => {
    b.addEventListener('click', () => duplicateTool(db[b.dataset.tool]));
  });

  document.querySelectorAll('.btn-export-tool').forEach(b => {
    b.addEventListener('click', () => exportIndividualToolJson(db[b.dataset.tool]));
  });

  document.querySelectorAll('.btn-del-tool').forEach(b => {
    b.addEventListener('click', () => deleteToolFromInventory(b.dataset.tool));
  });
}

// DUPLICATE & EDIT TOOL FEATURE
function duplicateTool(t) {
  if (!t) return;
  const newName = prompt('Enter a new name for the duplicated tool:', t.name + ' (Copy)');
  if (!newName) return;

  const duplicatedObj = {
    ...t,
    id: 'tool_' + Date.now(),
    name: newName
  };

  el('invName').value = duplicatedObj.name;
  el('invDia').value = duplicatedObj.diameter;
  el('invFlutes').value = duplicatedObj.flutes;
  el('invFluteLength').value = duplicatedObj.fluteLength || 18;
  el('invOal').value = duplicatedObj.overallLength || 50;
  el('invStickout').value = duplicatedObj.stickout;
  el('invToolType').value = duplicatedObj.toolType || 'flat';
  el('invCornerRad').value = duplicatedObj.cornerRadius || 0;
  el('invToolMat').value = duplicatedObj.toolMaterial || 'carbide';
  el('invCoating').value = duplicatedObj.coating || 'tialn';

  const db = getToolInventory();
  db[newName] = duplicatedObj;
  saveToolInventory(db);
  exportIndividualToolJson(duplicatedObj);

  // Switch to Inventory Tab
  const invTabBtn = document.querySelector('.tab-btn[data-tab="tabInventory"]');
  if (invTabBtn) invTabBtn.click();
  alert(`Tool duplicated as "${newName}" and exported as individual JSON file!`);
}

// ==================== FILE SYSTEM ACCESS API (tools/ folder sync) ====================
let toolsDirHandle = null;

async function requestToolsFolder() {
  if (!window.showDirectoryPicker) {
    alert('Your browser does not support the File System Access API.\nUse Chrome or Edge to enable folder sync.');
    return false;
  }
  try {
    toolsDirHandle = await window.showDirectoryPicker({
      id: 'cnc-tools-folder',
      mode: 'readwrite'
    });
    el('folderConnectedBadge').style.display = 'inline-flex';
    el('btnConnectFolder').textContent = '✅ Folder Connected';
    el('btnConnectFolder').classList.add('folder-ok');
    return true;
  } catch (e) {
    if (e.name !== 'AbortError') alert('Could not connect folder: ' + e.message);
    return false;
  }
}

async function deleteFileFromDisk(toolName) {
  if (!toolsDirHandle) return;
  const safeName = toolName.replace(/[^a-z0-9_\-\.\s]/gi, '_').replace(/\s+/g, '_').toLowerCase() + '.json';
  try {
    await toolsDirHandle.removeEntry(safeName);
    console.log('Deleted from disk:', safeName);
  } catch (e) {
    // File might not exist on disk — that's OK
    console.warn('Could not delete from disk (may not exist):', safeName, e.message);
  }
}

// DELETE TOOL FEATURE
async function deleteToolFromInventory(toolName) {
  if (!toolName) return;
  if (!confirm(`Delete tool "${toolName}" from inventory?\n${toolsDirHandle ? 'The JSON file will also be deleted from the tools/ folder.' : 'Connect the tools/ folder to also delete the JSON file from disk.'}`)) return;

  const db = getToolInventory();
  delete db[toolName];
  saveToolInventory(db);

  if (window.location.protocol.startsWith('http')) {
    fetch('/api/tools/' + encodeURIComponent(toolName), { method: 'DELETE' })
      .catch(e => console.warn('Rust API tool delete:', e));
  }

  // If no folder connected yet, offer to connect now
  if (!toolsDirHandle) {
    const wantConnect = confirm(`Connect your tools/ folder now to also delete "${toolName}.json" from disk?`);
    if (wantConnect) {
      const ok = await requestToolsFolder();
      if (ok) await deleteFileFromDisk(toolName);
    }
  } else {
    await deleteFileFromDisk(toolName);
  }

  renderInventoryList();
  populateInventoryDropdown();
}

// INDIVIDUAL TOOL JSON EXPORTER ({tool_name}.json)
function exportIndividualToolJson(toolObj) {
  if (!toolObj) return;
  const fileName = (toolObj.name || 'tool').toLowerCase().replace(/[^a-z0-9]/g, '_') + '.json';
  const jsonStr = JSON.stringify(toolObj, null, 2);

  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = fileName;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// INDIVIDUAL TOOL JSON IMPORTER
function importToolJsonFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const toolObj = JSON.parse(e.target.result);
      if (!toolObj.name || !toolObj.diameter) {
        alert('Invalid tool JSON file format. Must include "name" and "diameter".');
        return;
      }
      const db = getToolInventory();
      db[toolObj.name] = toolObj;
      saveToolInventory(db);
      alert(`Successfully imported tool: "${toolObj.name}" into inventory!`);
    } catch(err) {
      alert('Failed to parse JSON file: ' + err.message);
    }
  };
  reader.readAsText(file);
}

// Form Handlers: Create / Save Tool
el('btnSaveInventoryTool').addEventListener('click', () => {
  const name = el('invName').value.trim() || 'New Tool';
  const toolObj = {
    id: 'tool_' + Date.now(),
    name: name,
    diameter: parseFloat(el('invDia').value) || 6,
    flutes: parseInt(el('invFlutes').value) || 2,
    fluteLength: parseFloat(el('invFluteLength').value) || 18,
    overallLength: parseFloat(el('invOal').value) || 50,
    stickout: parseFloat(el('invStickout').value) || 25,
    toolType: el('invToolType').value,
    cornerRadius: parseFloat(el('invCornerRad').value) || 0,
    toolMaterial: el('invToolMat').value,
    coating: el('invCoating').value,
    unit: unit
  };

  const db = getToolInventory();
  db[name] = toolObj;
  saveToolInventory(db, toolObj);
  exportIndividualToolJson(toolObj);
});

el('btnLoadInventoryToCalc').addEventListener('click', () => {
  const name = el('invName').value.trim();
  const db = getToolInventory();
  const toolObj = db[name] || {
    name: name,
    diameter: parseFloat(el('invDia').value) || 6,
    flutes: parseInt(el('invFlutes').value) || 2,
    stickout: parseFloat(el('invStickout').value) || 25,
    toolMaterial: el('invToolMat').value,
    coating: el('invCoating').value,
    unit: unit
  };

  loadToolIntoCalculator(toolObj);
});

function loadToolIntoCalculator(t) {
  if (!t) return;
  if (t.unit && t.unit !== unit) setUnit(t.unit);

  el('diameter').value = t.diameter;
  el('flutes').value = t.flutes;
  el('stickout').value = t.stickout;
  el('coating').value = t.coating || 'tialn';

  document.querySelectorAll('#toolMatRadios button').forEach(b => {
    b.classList.toggle('active', b.dataset.toolmat === t.toolMaterial);
  });
  toolMat = t.toolMaterial || 'carbide';

  calc();
  const calcTabBtn = document.querySelector('.tab-btn[data-tab="tabCalculator"]');
  if (calcTabBtn) calcTabBtn.click();
}

// Quick Toolbar Handlers
el('presetSelect').addEventListener('change', (e) => {
  const name = e.target.value;
  if (!name) return;
  const db = getToolInventory();
  loadToolIntoCalculator(db[name]);
});

el('btnDuplicateToolQuick').addEventListener('click', () => {
  const name = el('presetSelect').value;
  const db = getToolInventory();
  if (name && db[name]) {
    duplicateTool(db[name]);
  } else {
    const activeTool = {
      name: `Tool_${el('diameter').value}${unit === 'metric' ? 'mm' : 'in'}_${el('flutes').value}F`,
      diameter: parseFloat(el('diameter').value),
      flutes: parseInt(el('flutes').value),
      stickout: parseFloat(el('stickout').value),
      toolMaterial: toolMat,
      coating: el('coating').value,
      unit: unit
    };
    duplicateTool(activeTool);
  }
});

el('btnExportToolJson').addEventListener('click', () => {
  const name = el('presetSelect').value;
  const db = getToolInventory();
  if (name && db[name]) {
    exportIndividualToolJson(db[name]);
  } else {
    const toolObj = {
      name: `Tool_${el('diameter').value}${unit === 'metric' ? 'mm' : 'in'}_${el('flutes').value}F`,
      diameter: parseFloat(el('diameter').value),
      flutes: parseInt(el('flutes').value),
      stickout: parseFloat(el('stickout').value),
      toolMaterial: toolMat,
      coating: el('coating').value,
      unit: unit
    };
    exportIndividualToolJson(toolObj);
  }
});

el('btnDeletePreset').addEventListener('click', () => {
  const name = el('presetSelect').value;
  if (!name) { alert('Select a tool from inventory to delete.'); return; }
  deleteToolFromInventory(name);
});

// File Import Inputs
el('fileToolJson').addEventListener('change', (e) => {
  if (e.target.files && e.target.files[0]) importToolJsonFile(e.target.files[0]);
});

// Connect tools/ Folder Button (File System Access API)
el('btnConnectFolder').addEventListener('click', () => requestToolsFolder());

// ==================== INTERACTIVE WARNING SYSTEM & MODAL ====================
const warningsRegistry = {
  milling: [],
  drilling: [],
  tapping: []
};

function getActiveCategory() {
  const activeBtn = document.querySelector('.tab-btn.active');
  if (!activeBtn) return 'milling';
  const tabId = activeBtn.dataset.tab;
  if (tabId === 'tabDrilling') return 'drilling';
  if (tabId === 'tabTapping') return 'tapping';
  if (tabId === 'tabInventory') return 'inventory';
  if (tabId === 'tabAdvisor') return 'advisor';
  return 'milling';
}

function updateHeaderWarningUI() {
  const activeCat = getActiveCategory();
  const activeWarnings = warningsRegistry[activeCat] || [];

  const headerBtn = el('headerWarningBtn');
  const headerText = el('headerWarningText');
  const count = activeWarnings.length;

  const catNames = {
    milling: 'Milling',
    drilling: 'Drill',
    tapping: 'Tapping',
    inventory: 'Inventory',
    advisor: 'Advisor'
  };
  const catLabel = catNames[activeCat] || 'Calculator';

  if (headerBtn && headerText) {
    if (count > 0) {
      headerBtn.classList.remove('disabled');
      headerBtn.classList.add('active');
      headerBtn.removeAttribute('disabled');
      headerText.textContent = `${count} Warning${count > 1 ? 's' : ''}`;
      headerBtn.title = `${count} active safety warnings on ${catLabel} page! Click to view details.`;
    } else {
      headerBtn.classList.add('disabled');
      headerBtn.classList.remove('active');
      headerBtn.setAttribute('disabled', 'true');
      headerText.textContent = `0 Warnings`;
      headerBtn.title = `No safety warnings active on ${catLabel} page`;
    }
  }
}

function updateWarningsSystem(warningsList, category = 'milling') {
  warningsRegistry[category] = warningsList || [];

  const containerId = category === 'drilling' ? 'drillWarnings' : category === 'tapping' ? 'tapWarnings' : 'warnings';
  const warnBox = el(containerId);
  if (warnBox) {
    warnBox.innerHTML = warningsRegistry[category].map(w => `<div class="notice warn"><span>⚠️</span> <div>${w}</div></div>`).join('');
  }

  updateHeaderWarningUI();
}

function openWarningsModal() {
  const activeCat = getActiveCategory();
  const activeWarnings = warningsRegistry[activeCat] || [];

  if (activeWarnings.length === 0) return;
  const modal = el('warningsModal');
  const list = el('modalWarningsList');
  const title = el('modalWarningTitle');
  if (!modal || !list) return;

  const catNames = { milling: 'Milling', drilling: 'Drilling & Pecking', tapping: 'Rigid Tapping' };
  const catLabel = catNames[activeCat] || 'Calculator';

  title.textContent = `${catLabel} Safety Warnings (${activeWarnings.length})`;
  list.innerHTML = activeWarnings.map(w => `
    <div class="notice warn">
      <span style="font-size:18px;">⚠️</span>
      <div>${w}</div>
    </div>
  `).join('');

  modal.style.display = 'flex';
}

function closeWarningsModal() {
  const modal = el('warningsModal');
  if (modal) modal.style.display = 'none';
}

if (el('headerWarningBtn')) el('headerWarningBtn').addEventListener('click', openWarningsModal);
if (el('droWarningBanner')) el('droWarningBanner').addEventListener('click', openWarningsModal);
if (el('btnCloseWarningModal')) el('btnCloseWarningModal').addEventListener('click', closeWarningsModal);
if (el('btnDismissWarningModal')) el('btnDismissWarningModal').addEventListener('click', closeWarningsModal);
if (el('warningsModal')) {
  el('warningsModal').addEventListener('click', (e) => {
    if (e.target.id === 'warningsModal') closeWarningsModal();
  });
}

// ==================== MATERIAL REFERENCE GUIDE ENGINE ====================
function updateMaterialReferenceUI() {
  const matKey = el('material') ? el('material').value : 'alu';
  const ref = MATERIAL_REFERENCE[matKey] || MATERIAL_REFERENCE.alu;

  if (el('matRefTitle')) el('matRefTitle').textContent = ref.title;
  if (el('matRefRpm')) el('matRefRpm').textContent = ref.rpmRange;
  if (el('matRefFeed')) el('matRefFeed').textContent = ref.feedRange;
  if (el('matRefDoc')) el('matRefDoc').textContent = ref.docRange;
  if (el('matRefGcode')) el('matRefGcode').textContent = ref.gcode;
  if (el('matRefTip')) el('matRefTip').textContent = `💡 ${ref.tip}`;
}

function openMatGuideModal() {
  const modal = el('matGuideModal');
  if (modal) modal.style.display = 'flex';
}

function closeMatGuideModal() {
  const modal = el('matGuideModal');
  if (modal) modal.style.display = 'none';
}

function applyMaterialBaseline(matKey) {
  const key = matKey || (el('material') ? el('material').value : 'alu');
  const ref = MATERIAL_REFERENCE[key] || MATERIAL_REFERENCE.alu;

  if (el('material')) el('material').value = key;
  if (el('diameter')) el('diameter').value = unit === 'metric' ? ref.baseDia : ref.baseDia / IN_TO_MM;
  if (el('flutes')) el('flutes').value = ref.baseFlutes;
  if (el('doc')) {
    el('doc').value = unit === 'metric' ? ref.baseDoc : ref.baseDoc / IN_TO_MM;
    if (el('docRange')) el('docRange').value = ref.baseDoc;
    userSetDoc = true;
  }

  const Vc_m_min = (ref.baseRpm * Math.PI * ref.baseDia) / 1000;
  const Vc_sfm = Vc_m_min / SFM_TO_VC;

  if (vcMode === 'auto') {
    el('aggressiveness').value = 50;
    if (el('aggNum')) el('aggNum').value = 50;
  } else {
    const vcUnit = el('vcUnitSelect') ? el('vcUnitSelect').value : 'm_min';
    const vcDispVal = vcUnit === 'mm_min' ? Vc_m_min * 1000 : vcUnit === 'm_min' ? Vc_m_min : Vc_sfm;
    if (el('vcNum')) el('vcNum').value = Math.round(vcDispVal);
    if (el('vcRange')) el('vcRange').value = Math.round(vcDispVal);
  }

  updateMaterialReferenceUI();
  calc();
}

if (el('material')) el('material').addEventListener('change', () => {
  populateOperations(el('material').value);
  updateMaterialReferenceUI();
  calc();
});

if (el('btnApplyMatBaseline')) el('btnApplyMatBaseline').addEventListener('click', () => applyMaterialBaseline());
if (el('btnOpenMatGuide')) el('btnOpenMatGuide').addEventListener('click', openMatGuideModal);
if (el('btnOpenMatGuideInline')) el('btnOpenMatGuideInline').addEventListener('click', openMatGuideModal);
if (el('btnCloseMatGuideModal')) el('btnCloseMatGuideModal').addEventListener('click', closeMatGuideModal);
if (el('btnDismissMatGuideModal')) el('btnDismissMatGuideModal').addEventListener('click', closeMatGuideModal);
if (el('matGuideModal')) {
  el('matGuideModal').addEventListener('click', (e) => {
    if (e.target.id === 'matGuideModal') closeMatGuideModal();
  });
}

document.querySelectorAll('.btn-load-mat-preset').forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.matkey;
    if (key) {
      applyMaterialBaseline(key);
      closeMatGuideModal();
      const calcTab = document.querySelector('.tab-btn[data-tab="tabCalculator"]');
      if (calcTab) calcTab.click();
    }
  });
});

const tabFileInput = el('fileToolJsonTab');
if (tabFileInput) {
  tabFileInput.addEventListener('change', (e) => {
    if (e.target.files) {
      Array.from(e.target.files).forEach(f => importToolJsonFile(f));
    }
  });
}

// ==================== TOOL ADVISOR PAGE ENGINE ====================
el('btnGenerateParams').addEventListener('click', generateToolAdvice);
el('btnApplyToCalc').addEventListener('click', applyAdviceToCalculator);

let lastRecommendedRecipe = null;

function generateToolAdvice() {
  const matKey = el('advMaterial').value;
  const mat = MATERIALS[matKey];
  const opType = el('advOperation').value;
  const toolMatType = el('advToolMat').value;
  const coating = el('advCoating').value;

  const Din = parseFloat(el('advDia').value) || (unit === 'metric' ? 10 : 0.375);
  const D_mm = unit === 'metric' ? Din : Din * IN_TO_MM;
  const Z = parseInt(el('advFlutes').value) || 3;
  const stickoutDisp = parseFloat(el('advStickout').value) || (unit === 'metric' ? 30 : 1.25);
  const stickout_mm = unit === 'metric' ? stickoutDisp : stickoutDisp * IN_TO_MM;

  let wocRatio = 0.5, docRatio = 0.5, aggTarget = 0.55;

  if (opType === 'dynamic') { wocRatio = 0.12; docRatio = 1.5; aggTarget = 0.70; }
  else if (opType === 'roughing') { wocRatio = 0.50; docRatio = 0.50; aggTarget = 0.55; }
  else if (opType === 'slotting') { wocRatio = 1.00; docRatio = 0.35; aggTarget = 0.45; }
  else if (opType === 'finishing') { wocRatio = 0.05; docRatio = 1.00; aggTarget = 0.60; }
  else if (opType === 'facing') { wocRatio = 0.75; docRatio = 0.08; aggTarget = 0.65; }

  let sfmRange = toolMatType === 'carbide' ? mat.sfmCarbide : toolMatType === 'hss' ? mat.sfmHSS : mat.sfmCobalt;
  const coatingMult = COATING_MULT[coating] || 1.0;
  const sfmRec = (sfmRange[0] + (sfmRange[1] - sfmRange[0]) * aggTarget) * coatingMult;
  const vc_m_min = sfmRec * SFM_TO_VC;

  const rpmRaw = (vc_m_min * 1000) / (Math.PI * D_mm);
  const rpmRec = Math.min(Math.round(rpmRaw), getMaxRpm());

  const chipAnchors = toolMatType === 'carbide' ? mat.chipCarbide : toolMatType === 'hss' ? mat.chipHSS : mat.chipCobalt;
  const chipRange = interpRange(chipAnchors, D_mm);
  const fzRec_mm = chipRange.min + (chipRange.max - chipRange.min) * aggTarget;

  let ctm = 1.0;
  if (wocRatio < 0.5) {
    const ratio = 1 - 2 * wocRatio;
    ctm = Math.min(1 / Math.sqrt(Math.max(1 - ratio * ratio, 0.001)), 4.0);
  }

  const feedMmpm = rpmRec * Z * fzRec_mm * ctm;
  const docRec_mm = D_mm * docRatio;
  const wocRec_mm = D_mm * wocRatio;

  const mrr_cm3 = (wocRec_mm * docRec_mm * feedMmpm) / 1000.0;
  const power_kW = (mrr_cm3 * 1000 * mat.Kc) / (60.0 * 1e6 * 0.85);
  const power_HP = power_kW * 1.34102;
  const loadPct = Math.round((power_HP / TORMACH_HP_MAX) * 100);

  const ldRatio = stickout_mm / D_mm;
  let deflGrade = 'Low (Rigid Cut)';
  if (ldRatio > 5) deflGrade = 'Critical (Severe Chatter Risk)';
  else if (ldRatio > 3.8) deflGrade = 'Moderate (Reduce DOC if noisy)';

  const recFeedDisp = unit === 'metric' ? feedMmpm : feedMmpm / IN_TO_MM;
  const recFzDisp = unit === 'metric' ? fzRec_mm : fzRec_mm / IN_TO_MM;
  const recDocDisp = unit === 'metric' ? docRec_mm : docRec_mm / IN_TO_MM;
  const recWocDisp = unit === 'metric' ? wocRec_mm : wocRec_mm / IN_TO_MM;

  el('recRPM').innerHTML = `${fmt(rpmRec)} <span class="unit">RPM</span>`;
  el('recVc').textContent = `${Math.round(sfmRec)} SFM / ${Math.round(vc_m_min)} m/min`;

  el('recFeed').innerHTML = `${fmt(recFeedDisp, 1)} <span class="unit" id="recFeedUnit">${unit === 'metric' ? 'mm/min' : 'IPM'}</span>`;
  el('recFz').textContent = `${recFzDisp.toFixed(4)} ${unit === 'metric' ? 'mm/t' : 'in/t'} feed/tooth`;

  el('recDOC').textContent = `${recDocDisp.toFixed(unit === 'metric' ? 2 : 3)} ${unit === 'metric' ? 'mm' : 'in'}`;
  el('recDOCPct').textContent = `${docRatio.toFixed(2)}x Diameter`;

  el('recWOC').textContent = `${recWocDisp.toFixed(unit === 'metric' ? 2 : 3)} ${unit === 'metric' ? 'mm' : 'in'}`;
  el('recWOCPct').textContent = `${Math.round(wocRatio * 100)}% Width`;

  el('recMRR').textContent = `${mrr_cm3.toFixed(2)} cm³/min (${(mrr_cm3 / IN3_TO_CM3).toFixed(2)} in³/min)`;
  el('recPower').textContent = `${power_HP.toFixed(2)} HP (${loadPct}% of 3.0 HP motor)`;
  el('recDeflection').textContent = deflGrade;
  el('recCoolant').textContent = mat.coolant;

  lastRecommendedRecipe = {
    material: matKey, toolMat: toolMatType, coating: coating,
    diameter: Din, flutes: Z, stickout: stickoutDisp,
    wocPct: Math.round(wocRatio * 100), doc: recDocDisp, chipload: recFzDisp, aggPct: Math.round(aggTarget * 100)
  };
}

function applyAdviceToCalculator() {
  if (!lastRecommendedRecipe) generateToolAdvice();
  const rec = lastRecommendedRecipe;

  el('material').value = rec.material;
  el('coating').value = rec.coating;
  el('diameter').value = rec.diameter;
  el('flutes').value = rec.flutes;
  el('stickout').value = rec.stickout;

  el('wocNum').value = rec.wocPct; el('woc').value = rec.wocPct;
  el('doc').value = rec.doc; el('docRange').value = rec.doc; userSetDoc = true;
  el('aggNum').value = rec.aggPct; el('aggressiveness').value = rec.aggPct;

  document.querySelectorAll('#toolMatRadios button').forEach(b => {
    b.classList.toggle('active', b.dataset.toolmat === rec.toolMat);
  });
  toolMat = rec.toolMat;

  document.querySelectorAll('#chipModeRadios button').forEach(b => {
    b.classList.toggle('active', b.dataset.chipmode === 'manual');
  });
  chipMode = 'manual';
  el('chipload').disabled = false;
  el('chipload').value = rec.chipload;

  calc();
  const calcTabBtn = document.querySelector('.tab-btn[data-tab="tabCalculator"]');
  if (calcTabBtn) calcTabBtn.click();
}

// ==================== TORMACH 15L SLANT-PRO LATHE TURNING CALCULATOR ====================
let latheOp = 'od_turning';
let latheInsertGrade = 'carbide';
let latheVcMode = 'auto';

const LATHE_OP_DESCRIPTIONS = {
  od_turning: 'OD Turning — External cylindrical turning',
  id_boring: 'ID Boring — Internal diameter boring',
  facing: 'Facing — Flat face machining from OD to center',
  parting: 'Parting/Grooving — Cut-off & groove turning',
  threading: 'Threading — Single-point or cycle thread cutting'
};

const LATHE_BASELINES = {
  alu:           { vc: [200, 450], fr: [0.10, 0.35], ap: [0.5, 3.0], gcode: 'G01 Z-50.0 F0.20', tip: 'High cutting speeds with polished carbide inserts produce excellent surface finish in aluminum.' },
  mildSteel:     { vc: [150, 260], fr: [0.12, 0.28], ap: [0.5, 2.5], gcode: 'G01 Z-50.0 F0.18', tip: 'Medium feeds with TiAlN coated carbide inserts ensure effective chip breaking in mild steel.' },
  toolSteel:     { vc: [120, 210], fr: [0.10, 0.22], ap: [0.5, 2.0], gcode: 'G01 Z-50.0 F0.15', tip: 'Pre-hardened 4140/D2 requires rigid tool post clamping & depth of cut above the work-hardened skin.' },
  stainless:     { vc: [90, 160],  fr: [0.08, 0.18], ap: [0.5, 1.8], gcode: 'G01 Z-50.0 F0.12', tip: 'Stainless 304/316 requires sharp positive-rake inserts to prevent work-hardening during turning.' },
  brass:         { vc: [180, 350], fr: [0.10, 0.30], ap: [0.5, 3.0], gcode: 'G01 Z-50.0 F0.20', tip: 'Brass turns rapidly — zero or slightly negative rake prevents tool grabbing.' },
  delrin:        { vc: [250, 500], fr: [0.15, 0.40], ap: [1.0, 4.0], gcode: 'G01 Z-50.0 F0.25', tip: 'High feed rates & sharp polished tooling prevent plastic from melting on the lathe.' },
  titanium:      { vc: [40, 85],   fr: [0.08, 0.15], ap: [0.3, 1.2], gcode: 'G01 Z-50.0 F0.10', tip: 'Titanium generates intense edge heat — use flood coolant and moderate cutting speeds.' },
  hardenedSteel: { vc: [45, 95],   fr: [0.05, 0.12], ap: [0.2, 0.8], gcode: 'G01 Z-30.0 F0.08', tip: 'Hardened steel (50+ HRC) requires CBN or ceramic inserts, light DOC, and rigid setup.' },
  wood:          { vc: [300, 600], fr: [0.15, 0.45], ap: [1.0, 5.0], gcode: 'G01 Z-50.0 F0.30', tip: 'Use sharp positive-rake tooling with dust collection; run dry.' },
  inconel:       { vc: [25, 55],   fr: [0.06, 0.12], ap: [0.2, 0.8], gcode: 'G01 Z-25.0 F0.08', tip: 'Inconel work-hardens rapidly — use low cutting speed, sharp positive-rake carbide, and heavy flood coolant.' }
};

function updateLatheMaterialReferenceUI() {
  if (!el('latheMaterial')) return;
  const matKey = el('latheMaterial').value || 'alu';
  const base = LATHE_BASELINES[matKey] || LATHE_BASELINES.alu;

  const matName = (MATERIALS[matKey] && MATERIALS[matKey].name) ? MATERIALS[matKey].name : 'Aluminum';
  if (el('latheMatRefTitle')) el('latheMatRefTitle').textContent = `${matName} Turning Parameters`;

  if (unit === 'metric') {
    if (el('latheMatRefVc')) el('latheMatRefVc').textContent = `${base.vc[0]} – ${base.vc[1]} m/min`;
    if (el('latheMatRefFr')) el('latheMatRefFr').textContent = `${base.fr[0].toFixed(2)} – ${base.fr[1].toFixed(2)} mm/rev`;
    if (el('latheMatRefAp')) el('latheMatRefAp').textContent = `${base.ap[0].toFixed(1)} – ${base.ap[1].toFixed(1)} mm`;
  } else {
    const vcSfm0 = Math.round(base.vc[0] / SFM_TO_VC);
    const vcSfm1 = Math.round(base.vc[1] / SFM_TO_VC);
    const frIn0 = base.fr[0] / IN_TO_MM;
    const frIn1 = base.fr[1] / IN_TO_MM;
    const apIn0 = base.ap[0] / IN_TO_MM;
    const apIn1 = base.ap[1] / IN_TO_MM;

    if (el('latheMatRefVc')) el('latheMatRefVc').textContent = `${vcSfm0} – ${vcSfm1} SFM`;
    if (el('latheMatRefFr')) el('latheMatRefFr').textContent = `${frIn0.toFixed(4)} – ${frIn1.toFixed(4)} in/rev`;
    if (el('latheMatRefAp')) el('latheMatRefAp').textContent = `${apIn0.toFixed(3)} – ${apIn1.toFixed(3)} in`;
  }

  if (el('latheMatRefGcode')) el('latheMatRefGcode').textContent = base.gcode;
  if (el('latheMatRefTip')) el('latheMatRefTip').textContent = `💡 ${base.tip}`;
}

function applyLatheBaseline() {
  if (!el('latheMaterial')) return;
  const matKey = el('latheMaterial').value || 'alu';
  const base = LATHE_BASELINES[matKey] || LATHE_BASELINES.alu;

  const apMid = (base.ap[0] + base.ap[1]) / 2;
  const frMid = (base.fr[0] + base.fr[1]) / 2;

  if (unit === 'metric') {
    if (el('latheApNum')) el('latheApNum').value = apMid.toFixed(2);
    if (el('latheApRange')) el('latheApRange').value = apMid.toFixed(2);
    if (el('latheFrNum')) el('latheFrNum').value = frMid.toFixed(3);
    if (el('latheFrRange')) el('latheFrRange').value = frMid.toFixed(3);
  } else {
    if (el('latheApNum')) el('latheApNum').value = (apMid / IN_TO_MM).toFixed(3);
    if (el('latheApRange')) el('latheApRange').value = (apMid / IN_TO_MM).toFixed(3);
    if (el('latheFrNum')) el('latheFrNum').value = (frMid / IN_TO_MM).toFixed(4);
    if (el('latheFrRange')) el('latheFrRange').value = (frMid / IN_TO_MM).toFixed(4);
  }

  latheVcMode = 'auto';
  document.querySelectorAll('#latheVcModeRadios button').forEach(b => {
    b.classList.toggle('active', b.dataset.vcmode === 'auto');
  });
  if (el('latheVcRange')) el('latheVcRange').disabled = true;
  if (el('latheVcNum')) el('latheVcNum').disabled = true;

  calcLathe();
}

function calcLathe() {
  if (!el('latheMaterial')) return;
  const matKey = el('latheMaterial').value || 'alu';
  const mat = MATERIALS[matKey] || MATERIALS.alu;
  const base = LATHE_BASELINES[matKey] || LATHE_BASELINES.alu;
  const latheMachine = getActiveLatheMachine();
  if (el('latheMachineTitle')) el('latheMachineTitle').textContent = latheMachine.name;
  if (el('latheMachineSpecs')) el('latheMachineSpecs').textContent = latheMachine.specs;
  if (el('latheLoadLabel')) el('latheLoadLabel').textContent = `${latheMachine.name} Spindle Load (${latheMachine.hp.toFixed(2)} HP cont.):`;

  const aggPct = (parseInt(el('latheAgg').value) || 50) / 100;
  if (el('latheAggValTag')) el('latheAggValTag').textContent = `${Math.round(aggPct * 100)}% (${aggPct < 0.34 ? 'Light' : aggPct > 0.67 ? 'Heavy' : 'Medium'})`;

  // Workpiece & Tool Geometry
  const workDiaDisp = parseFloat(el('latheWorkDia').value) || (unit === 'metric' ? 50 : 2.0);
  const D_mm = unit === 'metric' ? workDiaDisp : workDiaDisp * IN_TO_MM;

  const shankDiaDisp = parseFloat(el('latheShankDia').value) || (unit === 'metric' ? 16 : 0.625);
  const shank_mm = unit === 'metric' ? shankDiaDisp : shankDiaDisp * IN_TO_MM;

  const overhangDisp = parseFloat(el('latheToolOverhang').value) || (unit === 'metric' ? 40 : 1.5);
  const overhang_mm = unit === 'metric' ? overhangDisp : overhangDisp * IN_TO_MM;

  const rEpsDisp = parseFloat(el('latheNoseRadius').value) || 0.4;
  const rEps_mm = unit === 'metric' ? rEpsDisp : rEpsDisp * IN_TO_MM;

  const ldRatio = shank_mm > 0 ? overhang_mm / shank_mm : 0;
  if (el('latheToolLDHint')) el('latheToolLDHint').innerHTML = `Overhang L/D: <b style="color:${ldRatio > 4 ? '#d96336' : 'var(--brass)'}">${ldRatio.toFixed(2)}x</b>`;

  // Depth of Cut (ap) & Feed/Rev (fr)
  const apDisp = parseFloat(el('latheApNum').value) || (unit === 'metric' ? 1.0 : 0.04);
  const ap_mm = unit === 'metric' ? apDisp : apDisp * IN_TO_MM;
  if (el('latheApDispVal')) el('latheApDispVal').textContent = `${apDisp.toFixed(unit === 'metric' ? 2 : 3)} ${unit === 'metric' ? 'mm' : 'in'}`;

  const frDisp = parseFloat(el('latheFrNum').value) || (unit === 'metric' ? 0.15 : 0.006);
  const fr_mm = unit === 'metric' ? frDisp : frDisp * IN_TO_MM;
  if (el('latheFrDispVal')) el('latheFrDispVal').textContent = `${frDisp.toFixed(unit === 'metric' ? 3 : 4)} ${unit === 'metric' ? 'mm/rev' : 'in/rev'}`;

  // Insert grade multiplier
  const gradeMult = latheInsertGrade === 'cbn' ? 2.5 : latheInsertGrade === 'ceramic' ? 1.8 : 1.0;

  // Cutting Speed (Vc) Calculation
  const vcUnit = el('latheVcUnitSelect').value;
  let vc_m_min;

  if (latheVcMode === 'auto') {
    const vcMin_m = base.vc[0] * gradeMult;
    const vcMax_m = base.vc[1] * gradeMult;
    vc_m_min = vcMin_m + (vcMax_m - vcMin_m) * aggPct;

    let activeDispVal;
    if (vcUnit === 'm_min') activeDispVal = Math.round(vc_m_min);
    else if (vcUnit === 'mm_min') activeDispVal = Math.round(vc_m_min * 1000);
    else activeDispVal = Math.round(vc_m_min / SFM_TO_VC);

    if (el('latheVcNum')) el('latheVcNum').value = activeDispVal;
    if (el('latheVcRange')) el('latheVcRange').value = Math.min(activeDispVal, el('latheVcRange').max);
  } else {
    const userVc = parseFloat(el('latheVcNum').value) || 200;
    if (vcUnit === 'm_min') vc_m_min = userVc;
    else if (vcUnit === 'mm_min') vc_m_min = userVc / 1000;
    else vc_m_min = userVc * SFM_TO_VC;
  }

  if (el('latheVcDispVal')) el('latheVcDispVal').textContent = `${round(vc_m_min, 1)} m/min (${Math.round(vc_m_min / SFM_TO_VC)} SFM)`;

  // Kennametal lathe RPM formula: N = (Vc * 1000) / (π * D)
  const rpmTarget = D_mm > 0 ? (vc_m_min * 1000) / (Math.PI * D_mm) : 0;

  // Active Lathe Machine Spindle Limits
  const latheMinRpm = latheMachine.minRpm;
  const latheMaxRpm = latheMachine.maxRpm;
  const rpmCapped = Math.max(latheMinRpm, Math.min(latheMaxRpm, Math.round(rpmTarget)));
  const isRpmClamped = rpmTarget > latheMaxRpm || rpmTarget < latheMinRpm;

  // Recalculate actual Vc after clamping
  const vcActual_m_min = (rpmCapped * Math.PI * D_mm) / 1000;
  const sfmActual = vcActual_m_min / SFM_TO_VC;

  // Render DRO
  if (isRpmClamped) {
    if (el('latheOutRPM')) el('latheOutRPM').innerHTML = `<span style="color:#e04a3a;">${fmt(rpmCapped)}</span><span>RPM</span>`;
    if (el('latheRpmWarnTag')) el('latheRpmWarnTag').style.display = 'inline-block';
    if (el('latheRpmHint')) el('latheRpmHint').textContent = rpmTarget > latheMaxRpm ?
      `⚠️ Target ${fmt(Math.round(rpmTarget))} RPM capped at ${latheMachine.name} Max (${fmt(latheMaxRpm)} RPM)` :
      `⚠️ Target ${fmt(Math.round(rpmTarget))} RPM boosted to ${latheMachine.name} Min (${fmt(latheMinRpm)} RPM)`;
  } else {
    if (el('latheOutRPM')) el('latheOutRPM').innerHTML = `${fmt(rpmCapped)}<span>RPM</span>`;
    if (el('latheRpmWarnTag')) el('latheRpmWarnTag').style.display = 'none';
    if (el('latheRpmHint')) el('latheRpmHint').textContent = `${latheMachine.name} Direct Spindle Speed`;
  }

  // Lathe Feed Rate: Vf = N * fr (mm/min or IPM)
  const feedActual_mm_min = rpmCapped * fr_mm;
  const feedDisp = unit === 'metric' ? feedActual_mm_min : feedActual_mm_min / IN_TO_MM;
  if (el('latheOutFeed')) el('latheOutFeed').innerHTML = `${fmt(feedDisp, feedDisp < 10 ? 2 : 1)}<span id="latheFeedUnitLabel">${unit === 'metric' ? 'mm/min' : 'IPM'}</span>`;

  // Material Removal Rate (MRR) for Lathe Turning: MRR = Vc * ap * fr
  const mrr_cm3_min = vcActual_m_min * 1000 * ap_mm * fr_mm / 1000;
  const mrr_in3_min = mrr_cm3_min / IN3_TO_CM3;
  if (el('latheOutMRR')) el('latheOutMRR').textContent = unit === 'metric' ?
    `${mrr_cm3_min.toFixed(2)} cm³/min` :
    `${mrr_in3_min.toFixed(2)} in³/min`;
  if (el('latheOutMRRcm')) el('latheOutMRRcm').textContent = `${mrr_cm3_min.toFixed(2)} cm³/min`;

  // Power & Torque Estimation
  const mrr_mm3_sec = (mrr_cm3_min * 1000) / 60;
  const power_kW = (mrr_mm3_sec * mat.Kc) / (1e6 * 0.80);
  const power_HP = power_kW * 1.34102;
  const loadPct = Math.round((power_HP / latheMachine.hp) * 100);

  if (el('latheOutPower')) el('latheOutPower').textContent = `${power_HP.toFixed(2)} HP (${power_kW.toFixed(2)} kW)`;
  if (el('latheLoadPct')) el('latheLoadPct').textContent = `${loadPct}%`;
  const loadFill = el('latheLoadFill');
  if (loadFill) {
    loadFill.style.width = `${Math.min(loadPct, 100)}%`;
    loadFill.style.background = loadPct > 100 ? '#e04a3a' : loadPct > 70 ? 'var(--brass)' : 'var(--green)';
  }

  const torque_Nm = rpmCapped > 0 ? (power_kW * 9548.8) / rpmCapped : 0;
  const torque_ftlb = torque_Nm * 0.73756;
  if (el('latheOutTorque')) el('latheOutTorque').textContent = unit === 'metric' ? `${torque_Nm.toFixed(2)} N·m` : `${torque_ftlb.toFixed(2)} ft-lb`;

  // Cutting Force (Fc) in Newtons
  const Fc_N = (power_kW * 1000) / Math.max((vcActual_m_min / 60), 0.01);
  const Fc_lbs = Fc_N * 0.224809;
  if (el('latheOutFc')) el('latheOutFc').textContent = unit === 'metric' ? `${Math.round(Fc_N)} N` : `${Math.round(Fc_lbs)} lbf`;

  // Tool Deflection (Cantilever Beam δ = Fc * L³ / (3 * E * I))
  const E_GPa = latheInsertGrade === 'cbn' ? 700 : latheInsertGrade === 'ceramic' ? 400 : 600;
  const I_m4 = (Math.PI * Math.pow((shank_mm * 0.8 / 1000), 4)) / 64.0;
  const L_m = overhang_mm / 1000.0;
  const deflection_um = (Fc_N * Math.pow(L_m, 3)) / (3 * E_GPa * 1e9 * I_m4) * 1e6;
  const deflection_thou = deflection_um / 25.4;

  if (el('latheOutDeflection')) {
    el('latheOutDeflection').textContent = unit === 'metric' ? `${deflection_um.toFixed(1)} μm` : `${deflection_thou.toFixed(2)} thou`;
    el('latheOutDeflection').style.color = deflection_um > 25 ? '#e04a3a' : deflection_um > 12 ? '#d99a3d' : 'var(--text-dim)';
  }

  // Surface Finish Ra (Turning ideal equation: Ra = (fr² / (32 * r_ε)) * 1000 μm)
  const ra_um = (Math.pow(fr_mm, 2) / (32 * rEps_mm)) * 1000;
  const ra_uin = ra_um * 39.37;
  if (el('latheOutRa')) el('latheOutRa').textContent = unit === 'metric' ? `${ra_um.toFixed(2)} μm Ra` : `${ra_uin.toFixed(1)} μin Ra`;

  if (el('latheOutVcActual')) el('latheOutVcActual').textContent = unit === 'metric' ?
    `${vcActual_m_min.toFixed(0)} m/min` :
    `${sfmActual.toFixed(0)} SFM`;
  if (el('latheOutCoolant')) el('latheOutCoolant').textContent = mat.coolant;

  // Operation-specific UI controls
  if (el('latheFacingCard')) el('latheFacingCard').style.display = latheOp === 'facing' ? 'block' : 'none';
  if (el('latheThreadingCard')) el('latheThreadingCard').style.display = latheOp === 'threading' ? 'block' : 'none';
  if (el('lathePartingCard')) el('lathePartingCard').style.display = latheOp === 'parting' ? 'block' : 'none';
  if (el('latheThreadingRow')) el('latheThreadingRow').style.display = latheOp === 'threading' ? 'block' : 'none';

  if (latheOp === 'facing') {
    const faceDiaDisp = parseFloat(el('latheFaceDia').value) || workDiaDisp;
    const faceStockDisp = parseFloat(el('latheFaceStock').value) || apDisp;
    const faceDia_mm = unit === 'metric' ? faceDiaDisp : faceDiaDisp * IN_TO_MM;
    const faceStock_mm = unit === 'metric' ? faceStockDisp : faceStockDisp * IN_TO_MM;

    const passes = Math.max(1, Math.ceil(faceStock_mm / ap_mm));
    const faceTimeSec = feedActual_mm_min > 0 ? ((faceDia_mm / 2) * passes / feedActual_mm_min) * 60 : 0;

    if (el('latheFaceTime')) el('latheFaceTime').textContent = `${Math.floor(faceTimeSec / 60)}m ${Math.round(faceTimeSec % 60)}s`;
    if (el('latheFacePasses')) el('latheFacePasses').textContent = `${passes} pass${passes > 1 ? 'es' : ''}`;
  } else if (latheOp === 'threading') {
    const pitchDisp = parseFloat(el('latheThreadPitch').value) || 1.5;
    const pitch_mm = unit === 'metric' ? pitchDisp : pitchDisp * IN_TO_MM;

    const threadDepth_mm = pitch_mm * 0.6134;
    const initialDepth_mm = pitch_mm * 0.25;

    const gcode = `; Tormach 15L Slant-PRO G76 Threading Cycle
G97 S${rpmCapped} M03
G00 X${(D_mm + 3).toFixed(2)} Z5.00
G76 P010060 Q${Math.round(initialDepth_mm * 1000)} R0.05
G76 X${(D_mm - 2 * threadDepth_mm).toFixed(2)} Z-30.00 P${Math.round(threadDepth_mm * 1000)} Q200 F${pitch_mm.toFixed(3)}`;

    if (el('latheGcodeBlock')) el('latheGcodeBlock').textContent = gcode;
  } else if (latheOp === 'parting') {
    const partingFeed_mm = fr_mm * 0.6;
    const partingFeedDisp = unit === 'metric' ? partingFeed_mm : partingFeed_mm / IN_TO_MM;
    if (el('lathePartingFeed')) el('lathePartingFeed').textContent = `${partingFeedDisp.toFixed(unit === 'metric' ? 3 : 4)} ${unit === 'metric' ? 'mm/rev' : 'in/rev'}`;
    if (el('lathePartingForce')) el('lathePartingForce').textContent = `${Math.round(Fc_N * 0.7)} N (${Math.round(Fc_lbs * 0.7)} lbf)`;
  }
}

// Lathe Event Listeners Setup
function initLatheEventListeners() {
  // Operation selector buttons
  document.querySelectorAll('#latheOpSelector button').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#latheOpSelector button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      latheOp = btn.dataset.op;
      if (el('latheOpSubtitle')) el('latheOpSubtitle').textContent = LATHE_OP_DESCRIPTIONS[latheOp] || latheOp;
      calcLathe();
    });
  });

  // Insert grade radios
  document.querySelectorAll('#latheInsertRadios button').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#latheInsertRadios button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      latheInsertGrade = btn.dataset.insert;
      calcLathe();
    });
  });

  // Vc mode radios
  document.querySelectorAll('#latheVcModeRadios button').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#latheVcModeRadios button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      latheVcMode = btn.dataset.vcmode;
      const isAuto = latheVcMode === 'auto';
      if (el('latheVcRange')) el('latheVcRange').disabled = isAuto;
      if (el('latheVcNum')) el('latheVcNum').disabled = isAuto;
      calcLathe();
    });
  });

  // Material change
  if (el('latheMaterial')) {
    el('latheMaterial').addEventListener('change', () => {
      updateLatheMaterialReferenceUI();
      calcLathe();
    });
  }

  // Apply baseline button
  if (el('btnApplyLatheBaseline')) {
    el('btnApplyLatheBaseline').addEventListener('click', applyLatheBaseline);
  }

  // Dual Input Sliders & Inputs sync
  const apSlider = el('latheApRange'), apNum = el('latheApNum');
  if (apSlider && apNum) {
    apSlider.addEventListener('input', () => { apNum.value = apSlider.value; calcLathe(); });
    apNum.addEventListener('input', () => { apSlider.value = apNum.value; calcLathe(); });
  }

  const frSlider = el('latheFrRange'), frNum = el('latheFrNum');
  if (frSlider && frNum) {
    frSlider.addEventListener('input', () => { frNum.value = frSlider.value; calcLathe(); });
    frNum.addEventListener('input', () => { frSlider.value = frNum.value; calcLathe(); });
  }

  const vcSlider = el('latheVcRange'), vcNum = el('latheVcNum');
  if (vcSlider && vcNum) {
    vcSlider.addEventListener('input', () => { vcNum.value = vcSlider.value; calcLathe(); });
    vcNum.addEventListener('input', () => { vcSlider.value = vcNum.value; calcLathe(); });
  }

  const aggSlider = el('latheAgg'), aggNum = el('latheAggNum');
  if (aggSlider && aggNum) {
    aggSlider.addEventListener('input', () => { aggNum.value = aggSlider.value; calcLathe(); });
    aggNum.addEventListener('input', () => { aggSlider.value = aggNum.value; calcLathe(); });
  }

  // General inputs
  [
    el('latheInsertStyle'), el('latheNoseRadius'), el('latheToolOverhang'),
    el('latheWorkDia'), el('latheShankDia'), el('latheThreadPitch'),
    el('latheVcUnitSelect'), el('latheFaceDia'), el('latheFaceStock')
  ].forEach(input => {
    if (input) input.addEventListener('input', calcLathe);
  });

  // Copy G-Code button
  if (el('btnCopyGcode')) {
    el('btnCopyGcode').addEventListener('click', () => {
      copyToClipboard(el('latheGcodeBlock').textContent, el('btnCopyGcode'), 'Copied!');
    });
  }
}

// ==================== THEME CONTROLLER ====================
function initThemeController() {
  document.documentElement.setAttribute('data-theme', currentTheme);
  updateThemeButtonUI();

  const themeBtn = el('themeToggleBtn');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', currentTheme);
      localStorage.setItem('cnc_theme', currentTheme);
      updateThemeButtonUI();
      showToast(`Switched to ${currentTheme === 'dark' ? 'Dark' : 'Light'} Mode`, 'info');
      calc(); // redraw canvas with updated colors
    });
  }
}

function updateThemeButtonUI() {
  const icon = el('themeIcon');
  if (icon) {
    icon.textContent = currentTheme === 'dark' ? '🌙' : '☀️';
  }
}

// ==================== EXPERIENCE MODE (BEGINNER / PRO) ====================
function initExperienceMode() {
  const btnBeg = el('modeBeginner');
  const btnPro = el('modePro');

  function applyMode(mode) {
    experienceMode = mode;
    localStorage.setItem('cnc_exp_mode', mode);
    document.body.classList.toggle('beginner-mode', mode === 'beginner');

    if (btnBeg && btnPro) {
      btnBeg.classList.toggle('active', mode === 'beginner');
      btnPro.classList.toggle('active', mode === 'pro');
    }
  }

  if (btnBeg) {
    btnBeg.addEventListener('click', () => {
      applyMode('beginner');
      showToast('Beginner Mode Active: Simplified Essentials view', 'success');
    });
  }

  if (btnPro) {
    btnPro.addEventListener('click', () => {
      applyMode('pro');
      showToast('Pro Mode Active: All Engineering Physics & Metrics', 'info');
    });
  }

  applyMode(experienceMode);
}

// ==================== COPY BUTTON HANDLERS ====================
function initCopyButtons() {
  // Milling DRO
  if (el('btnCopyRpm')) {
    el('btnCopyRpm').addEventListener('click', () => {
      const rpmText = el('outRPM') ? el('outRPM').innerText.replace('RPM', '').trim() : '';
      copyToClipboard(rpmText, el('btnCopyRpm'), 'RPM Copied!');
    });
  }

  if (el('btnCopyFeed')) {
    el('btnCopyFeed').addEventListener('click', () => {
      const feedText = el('outFeed') ? el('outFeed').innerText.trim() : '';
      copyToClipboard(feedText, el('btnCopyFeed'), 'Feed Copied!');
    });
  }

  // Milling G-Code Block
  if (el('btnCopyMillingGcode')) {
    el('btnCopyMillingGcode').addEventListener('click', () => {
      const code = el('millingGcodeBlock') ? el('millingGcodeBlock').textContent : '';
      copyToClipboard(code, el('btnCopyMillingGcode'), 'G-Code Copied!');
    });
  }

  // Drilling DRO
  if (el('btnCopyDrillRpm')) {
    el('btnCopyDrillRpm').addEventListener('click', () => {
      const rpm = el('outDrillRPM') ? el('outDrillRPM').innerText.replace('RPM', '').trim() : '';
      copyToClipboard(rpm, el('btnCopyDrillRpm'), 'Drill RPM Copied!');
    });
  }

  if (el('btnCopyDrillFeed')) {
    el('btnCopyDrillFeed').addEventListener('click', () => {
      const feed = el('outDrillFeed') ? el('outDrillFeed').innerText.trim() : '';
      copyToClipboard(feed, el('btnCopyDrillFeed'), 'Drill Feed Copied!');
    });
  }

  // Lathe DRO
  if (el('btnCopyLatheRpm')) {
    el('btnCopyLatheRpm').addEventListener('click', () => {
      const rpm = el('latheOutRPM') ? el('latheOutRPM').innerText.replace('RPM', '').trim() : '';
      copyToClipboard(rpm, el('btnCopyLatheRpm'), 'Lathe RPM Copied!');
    });
  }

  if (el('btnCopyLatheFeed')) {
    el('btnCopyLatheFeed').addEventListener('click', () => {
      const feed = el('latheOutFeed') ? el('latheOutFeed').innerText.trim() : '';
      copyToClipboard(feed, el('btnCopyLatheFeed'), 'Lathe Feed Copied!');
    });
  }
}

// ==================== QUICK START GUIDE MODAL ====================
function initQuickGuideModal() {
  const modal = el('quickGuideModal');
  const btnOpen = el('btnOpenQuickGuide');
  const btnClose = el('btnCloseQuickGuideModal');
  const btnDismiss = el('btnDismissQuickGuideModal');

  if (btnOpen && modal) {
    btnOpen.addEventListener('click', () => {
      modal.style.display = 'flex';
    });
  }

  const closeModal = () => { if (modal) modal.style.display = 'none'; };
  if (btnClose) btnClose.addEventListener('click', closeModal);
  if (btnDismiss) btnDismiss.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
}

// ==================== PRINT SETUP SHEET ====================
function initPrintSetupSheet() {
  const btnPrint = el('btnPrintSheet');
  if (btnPrint) {
    btnPrint.addEventListener('click', () => {
      showToast('Opening Print Setup Sheet...', 'info');
      setTimeout(() => {
        window.print();
      }, 200);
    });
  }
}

// ==================== SESSION PERSISTENCE & AUTO-SAVE ====================
function saveSessionState() {
  try {
    const sessionData = {
      material: el('material') ? el('material').value : '',
      diameter: el('diameter') ? el('diameter').value : '',
      flutes: el('flutes') ? el('flutes').value : '',
      stickout: el('stickout') ? el('stickout').value : '',
      coating: el('coating') ? el('coating').value : '',
      chipload: el('chipload') ? el('chipload').value : '',
      wocNum: el('wocNum') ? el('wocNum').value : '',
      doc: el('doc') ? el('doc').value : '',
      aggNum: el('aggNum') ? el('aggNum').value : '',
      opBasis: el('opBasis') ? el('opBasis').value : 'custom',
      isTool9VcLocked: isTool9VcLocked,
      unit: unit,
      toolMat: toolMat,
      calcMode: calcMode,
      chipMode: chipMode
    };
    localStorage.setItem('cnc_session_milling', JSON.stringify(sessionData));
  } catch (e) {
    // Ignore storage quota errors
  }
}

function restoreSessionState() {
  try {
    const raw = localStorage.getItem('cnc_session_milling');
    if (!raw) return;
    const data = JSON.parse(raw);
    if (!data) return;

    if (data.material && el('material')) {
      el('material').value = data.material;
      populateOperations(data.material, data.opBasis || null);
    } else if (data.opBasis && el('opBasis')) {
      el('opBasis').value = data.opBasis;
      applyOperationBasis(data.opBasis);
    }

    if (typeof data.isTool9VcLocked !== 'undefined') {
      setTool9VcLock(data.isTool9VcLocked, false);
    }

    if (data.diameter && el('diameter')) el('diameter').value = data.diameter;
    if (data.flutes && el('flutes')) el('flutes').value = data.flutes;
    if (data.stickout && el('stickout')) el('stickout').value = data.stickout;
    if (data.coating && el('coating')) el('coating').value = data.coating;
    if (data.chipMode) setChipMode(data.chipMode);
    if (data.chipload && el('chipload')) el('chipload').value = data.chipload;
    if (data.doc && el('doc')) {
      el('doc').value = data.doc;
      if (el('docRange')) el('docRange').value = data.doc;
      userSetDoc = true;
    }
    if (data.aggNum && el('aggNum')) {
      el('aggNum').value = data.aggNum;
      if (el('aggressiveness')) el('aggressiveness').value = data.aggNum;
    }
  } catch (e) {
    // ignore
  }
}

function initResetSessionButton() {
  const btnReset = el('btnResetSession');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (confirm('Reset all parameters back to default Aluminum setup?')) {
        localStorage.removeItem('cnc_session_milling');
        if (el('material')) el('material').value = 'alu';
        if (el('diameter')) el('diameter').value = unit === 'metric' ? 6 : 0.25;
        if (el('flutes')) el('flutes').value = 2;
        if (el('stickout')) el('stickout').value = unit === 'metric' ? 25 : 1.0;
        if (el('coating')) el('coating').value = 'tialn';
        if (el('doc')) el('doc').value = unit === 'metric' ? 3 : 0.12;
        if (el('docRange')) el('docRange').value = el('doc').value;
        if (el('aggNum')) el('aggNum').value = 50;
        if (el('aggressiveness')) el('aggressiveness').value = 50;
        if (el('opBasis')) el('opBasis').value = 'custom';
        setChipMode('auto');
        userSetDoc = false;
        showToast('Settings reset to factory defaults!', 'info');
        calc();
      }
    });
  }
}

// ==================== MACHINE PROFILES CONTROLLER ====================
function saveMachineProfiles() {
  try {
    const millData = {
      profile: el('machineProfileSelect')?.value || 'tormach_1100mx',
      maxRpm: el('custMachineMaxRpm')?.value || 10000,
      hp: el('custMachineHp')?.value || 3.0,
      maxFeedXY: el('custMachineFeedXY')?.value || 7620,
      maxFeedZ: el('custMachineFeedZ')?.value || 5842
    };
    localStorage.setItem('cnc_mill_machine_profile', JSON.stringify(millData));

    const latheData = {
      profile: el('latheMachineProfileSelect')?.value || 'tormach_15l',
      minRpm: el('custLatheMinRpm')?.value || 75,
      maxRpm: el('custLatheMaxRpm')?.value || 3000,
      hp: el('custLatheHp')?.value || 1.5
    };
    localStorage.setItem('cnc_lathe_machine_profile', JSON.stringify(latheData));
  } catch (e) {}
}

function initMachineProfiles() {
  try {
    const savedMill = JSON.parse(localStorage.getItem('cnc_mill_machine_profile') || 'null');
    if (savedMill) {
      if (el('machineProfileSelect') && savedMill.profile) el('machineProfileSelect').value = savedMill.profile;
      if (el('custMachineMaxRpm') && savedMill.maxRpm) el('custMachineMaxRpm').value = savedMill.maxRpm;
      if (el('custMachineHp') && savedMill.hp) el('custMachineHp').value = savedMill.hp;
      if (el('custMachineFeedXY') && savedMill.maxFeedXY) el('custMachineFeedXY').value = savedMill.maxFeedXY;
      if (el('custMachineFeedZ') && savedMill.maxFeedZ) el('custMachineFeedZ').value = savedMill.maxFeedZ;
    }
    const savedLathe = JSON.parse(localStorage.getItem('cnc_lathe_machine_profile') || 'null');
    if (savedLathe) {
      if (el('latheMachineProfileSelect') && savedLathe.profile) el('latheMachineProfileSelect').value = savedLathe.profile;
      if (el('custLatheMinRpm') && savedLathe.minRpm) el('custLatheMinRpm').value = savedLathe.minRpm;
      if (el('custLatheMaxRpm') && savedLathe.maxRpm) el('custLatheMaxRpm').value = savedLathe.maxRpm;
      if (el('custLatheHp') && savedLathe.hp) el('custLatheHp').value = savedLathe.hp;
    }
  } catch (e) {}

  const syncMillPanel = () => {
    const isCustom = el('machineProfileSelect')?.value === 'custom';
    if (el('customMachinePanel')) el('customMachinePanel').style.display = isCustom ? 'block' : 'none';
    updateMachinePlateUI();
    saveMachineProfiles();
    calc();
    calcDrilling();
  };

  const syncLathePanel = () => {
    const isCustom = el('latheMachineProfileSelect')?.value === 'custom_lathe';
    if (el('customLatheMachinePanel')) el('customLatheMachinePanel').style.display = isCustom ? 'flex' : 'none';
    saveMachineProfiles();
    calcLathe();
  };

  if (el('machineProfileSelect')) el('machineProfileSelect').addEventListener('change', syncMillPanel);
  ['custMachineMaxRpm', 'custMachineHp', 'custMachineFeedXY', 'custMachineFeedZ'].forEach(id => {
    if (el(id)) el(id).addEventListener('input', syncMillPanel);
  });

  if (el('latheMachineProfileSelect')) el('latheMachineProfileSelect').addEventListener('change', syncLathePanel);
  ['custLatheMinRpm', 'custLatheMaxRpm', 'custLatheHp'].forEach(id => {
    if (el(id)) el(id).addEventListener('input', syncLathePanel);
  });

  if (el('customMachinePanel')) {
    el('customMachinePanel').style.display = el('machineProfileSelect')?.value === 'custom' ? 'block' : 'none';
  }
  if (el('customLatheMachinePanel')) {
    el('customLatheMachinePanel').style.display = el('latheMachineProfileSelect')?.value === 'custom_lathe' ? 'flex' : 'none';
  }
  updateMachinePlateUI();
}

// ==================== HELICAL BORE RAMPING & THREAD MILLING ====================
let helicalReqSeq = 0;
let threadMillReqSeq = 0;

function computeHelicalLocal(payload) {
  const dHole = Math.max(payload.hole_diameter_mm, 0.5);
  const dTool = Math.max(payload.tool_diameter_mm, 0.1);
  const depth = Math.max(payload.hole_depth_mm, 0.1);
  const pitch = Math.max(payload.pitch_per_rev_mm, 0.05);
  const fCut = Math.max(payload.cutting_feed_mmpm, 1.0);
  const rpm = Math.max(payload.rpm, 100.0);
  const warnings = [];
  if (dTool >= dHole) {
    warnings.push('Tool diameter must be smaller than the target hole diameter!');
    return {
      helix_diameter_mm: 0, helix_radius_mm: 0, programmed_feed_mmpm: 0, programmed_feed_ipm: 0,
      feed_reduction_pct: 100, ramp_angle_deg: 0, helical_revolutions: 0, cycle_time_sec: 0,
      warnings, gcode: '; Invalid geometry: Tool diameter >= Hole diameter'
    };
  }
  const ratio = dTool / dHole;
  if (ratio > 0.75) warnings.push(`Tool is ${(ratio * 100).toFixed(0)}% of hole diameter — tight chip evacuation!`);
  else if (ratio < 0.45) warnings.push(`Tool is only ${(ratio * 100).toFixed(0)}% of hole diameter — leaves an unmachined center core.`);
  const helixDia = dHole - dTool;
  const helixRad = helixDia / 2.0;
  const fProg = fCut * (helixDia / dHole);
  const feedRed = (1 - helixDia / dHole) * 100;
  const circ = Math.PI * helixDia;
  const rampDeg = Math.atan(pitch / circ) * (180 / Math.PI);
  if (rampDeg > 3.5) warnings.push(`Steep helical ramp angle (${rampDeg.toFixed(2)}°)! Reduce Z pitch per revolution.`);
  const revs = Math.max(1, Math.ceil(depth / pitch));
  const zPerRev = depth / revs;
  const pathLen = Math.hypot(circ, zPerRev) * revs + circ;
  const cycleSec = fProg > 0 ? (pathLen / fProg) * 60 : 0;
  const arc = payload.climb_milling ? 'G03' : 'G02';
  const gcode = `; Helical Bore Interpolation (D_hole=${dHole.toFixed(2)}mm, D_tool=${dTool.toFixed(2)}mm)\nG90 G17 G21\nM03 S${Math.round(rpm)}\nG00 X0.000 Y0.000 Z5.000\nG00 Z1.000\nG01 X${helixRad.toFixed(3)} Y0.000 F${Math.round(fProg)}\n${arc} X${helixRad.toFixed(3)} Y0.000 I-${helixRad.toFixed(3)} J0.000 Z-${depth.toFixed(3)} P${revs} F${Math.round(fProg)}\n${arc} X${helixRad.toFixed(3)} Y0.000 I-${helixRad.toFixed(3)} J0.000 F${Math.round(fProg)}\nG01 X0.000 Y0.000\nG00 Z5.000`;
  return {
    helix_diameter_mm: helixDia, helix_radius_mm: helixRad,
    programmed_feed_mmpm: fProg, programmed_feed_ipm: fProg / IN_TO_MM,
    feed_reduction_pct: feedRed, ramp_angle_deg: rampDeg,
    helical_revolutions: revs, cycle_time_sec: cycleSec, warnings, gcode
  };
}

function renderHelicalOutput(out) {
  const feedVal = unit === 'metric' ? out.programmed_feed_mmpm : out.programmed_feed_ipm;
  const feedUnit = unit === 'metric' ? 'mm/min' : 'IPM';
  const diaVal = unit === 'metric' ? out.helix_diameter_mm : out.helix_diameter_mm / IN_TO_MM;
  const diaUnit = unit === 'metric' ? 'mm' : 'in';

  if (el('outHelicalFeed')) el('outHelicalFeed').innerHTML = `${fmt(feedVal, feedVal < 10 ? 2 : 1)}<span id="helicalFeedUnitLbl">${feedUnit}</span>`;
  if (el('outHelicalAngle')) el('outHelicalAngle').innerHTML = `${out.ramp_angle_deg.toFixed(2)}<span>deg</span>`;
  if (el('outHelicalDia')) el('outHelicalDia').textContent = `${diaVal.toFixed(unit === 'metric' ? 2 : 3)} ${diaUnit}`;
  if (el('outHelicalReduction')) el('outHelicalReduction').textContent = `-${out.feed_reduction_pct.toFixed(1)}%`;
  if (el('outHelicalTime')) el('outHelicalTime').textContent = `${out.helical_revolutions} rev (${out.cycle_time_sec.toFixed(1)}s)`;
  if (el('helicalWarnings')) {
    el('helicalWarnings').innerHTML = (out.warnings || []).map(w => `<div class="notice warn"><span>⚠️</span> <div>${w}</div></div>`).join('');
  }
  if (el('helicalGcodeBlock')) el('helicalGcodeBlock').textContent = out.gcode || '';
}

function calcHelical() {
  if (!el('helicalHoleDia')) return;
  const toMm = v => unit === 'metric' ? v : v * IN_TO_MM;
  const payload = {
    hole_diameter_mm: toMm(parseFloat(el('helicalHoleDia').value) || 16),
    tool_diameter_mm: toMm(parseFloat(el('helicalToolDia').value) || 10),
    hole_depth_mm: toMm(parseFloat(el('helicalDepth').value) || 12),
    pitch_per_rev_mm: toMm(parseFloat(el('helicalPitch').value) || 0.8),
    cutting_feed_mmpm: toMm(parseFloat(el('helicalFeed').value) || 1000),
    rpm: parseFloat(el('helicalRpm').value) || 5000,
    climb_milling: (el('helicalDir')?.value || 'climb') === 'climb'
  };

  renderHelicalOutput(computeHelicalLocal(payload));

  if (window.location.protocol.startsWith('http')) {
    const seq = ++helicalReqSeq;
    fetch('/api/calculate/helical', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data && seq === helicalReqSeq) renderHelicalOutput(data); })
      .catch(() => {});
  }
}

function computeThreadMillLocal(payload) {
  const dMajor = Math.max(payload.major_diameter_mm, 1.0);
  const pitch = Math.max(payload.pitch_mm, 0.2);
  const dTool = Math.max(payload.tool_diameter_mm, 0.5);
  const flutes = Math.max(payload.flutes, 1);
  const depth = Math.max(payload.thread_depth_mm, pitch);
  const rpm = Math.max(payload.rpm, 100);
  const fz = Math.max(payload.chipload_mm, 0.005);
  const passes = Math.max(payload.radial_passes, 1);

  const warnings = [];
  const threadHeight = 0.6134 * pitch;
  const minorDia = Math.max(dMajor - 1.08253 * pitch, 0.1);
  if (!payload.is_external && dTool >= minorDia) {
    warnings.push(`Thread mill diameter (${dTool.toFixed(2)} mm) must be smaller than the minor/pre-drill diameter (${minorDia.toFixed(2)} mm)!`);
  }
  const linFeed = rpm * flutes * fz;
  const pathDia = payload.is_external ? (dMajor + dTool) : Math.max(dMajor - dTool, 0.01);
  const fProg = linFeed * (pathDia / dMajor);
  const pathRad = pathDia / 2.0;
  const circ = Math.PI * pathDia;
  const cycleSec = fProg > 0 ? ((Math.hypot(circ, pitch) * passes) / fProg) * 60 : 0;
  const arc = payload.is_external ? 'G02' : 'G03';
  const zStart = payload.is_external ? 0.0 : -depth;
  const zEnd = payload.is_external ? -pitch : -depth + pitch;
  const gcode = `; Thread Milling (M${dMajor.toFixed(1)}x${pitch.toFixed(2)} | ${passes} passes)\nG90 G17 G21\nM03 S${Math.round(rpm)}\nG00 X0.000 Y0.000 Z5.000\nG00 Z${zStart.toFixed(3)}\nG01 X${pathRad.toFixed(3)} Y0.000 F${Math.round(fProg)}\n${arc} X${pathRad.toFixed(3)} Y0.000 I-${pathRad.toFixed(3)} J0.000 Z${zEnd.toFixed(3)} F${Math.round(fProg)}\nG01 X0.000 Y0.000\nG00 Z5.000`;

  return {
    minor_diameter_mm: minorDia, thread_height_mm: threadHeight,
    path_diameter_mm: pathDia, path_radius_mm: pathRad,
    linear_feed_mmpm: linFeed, programmed_feed_mmpm: fProg, programmed_feed_ipm: fProg / IN_TO_MM,
    radial_doc_per_pass_mm: threadHeight / passes, cycle_time_sec: cycleSec, warnings, gcode
  };
}

function renderThreadMillOutput(out) {
  const feedVal = unit === 'metric' ? out.programmed_feed_mmpm : out.programmed_feed_ipm;
  const feedUnit = unit === 'metric' ? 'mm/min' : 'IPM';
  const dimUnit = unit === 'metric' ? 'mm' : 'in';
  const fromMm = v => unit === 'metric' ? v : v / IN_TO_MM;

  if (el('outTmFeed')) el('outTmFeed').innerHTML = `${fmt(feedVal, feedVal < 10 ? 2 : 1)}<span id="tmFeedUnitLbl">${feedUnit}</span>`;
  if (el('outTmMinor')) el('outTmMinor').innerHTML = `${fromMm(out.minor_diameter_mm).toFixed(unit === 'metric' ? 2 : 4)}<span id="tmMinorUnitLbl">${dimUnit}</span>`;
  if (el('outTmPathDia')) el('outTmPathDia').textContent = `${fromMm(out.path_diameter_mm).toFixed(unit === 'metric' ? 2 : 3)} ${dimUnit}`;
  if (el('outTmRadialDoc')) el('outTmRadialDoc').textContent = `${fromMm(out.radial_doc_per_pass_mm).toFixed(unit === 'metric' ? 3 : 4)} ${dimUnit}`;
  if (el('outTmTime')) el('outTmTime').textContent = `${out.cycle_time_sec.toFixed(1)}s`;
  if (el('tmWarnings')) {
    el('tmWarnings').innerHTML = (out.warnings || []).map(w => `<div class="notice warn"><span>⚠️</span> <div>${w}</div></div>`).join('');
  }
  if (el('tmGcodeBlock')) el('tmGcodeBlock').textContent = out.gcode || '';
}

function calcThreadMill() {
  if (!el('tmMajorDia')) return;
  const toMm = v => unit === 'metric' ? v : v * IN_TO_MM;
  const payload = {
    major_diameter_mm: toMm(parseFloat(el('tmMajorDia').value) || 12),
    pitch_mm: toMm(parseFloat(el('tmPitch').value) || 1.75),
    tool_diameter_mm: toMm(parseFloat(el('tmToolDia').value) || 8),
    flutes: parseInt(el('tmFlutes').value) || 3,
    thread_depth_mm: toMm(parseFloat(el('tmDepth').value) || 15),
    rpm: parseFloat(el('tmRpm').value) || 4000,
    chipload_mm: toMm(parseFloat(el('tmChipload').value) || 0.04),
    is_external: (el('tmType')?.value || 'internal') === 'external',
    radial_passes: parseInt(el('tmPasses').value) || 2
  };

  renderThreadMillOutput(computeThreadMillLocal(payload));

  if (window.location.protocol.startsWith('http')) {
    const seq = ++threadMillReqSeq;
    fetch('/api/calculate/thread_mill', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data && seq === threadMillReqSeq) renderThreadMillOutput(data); })
      .catch(() => {});
  }
}

function initHelpersEventListeners() {
  ['helicalHoleDia', 'helicalToolDia', 'helicalDepth', 'helicalPitch', 'helicalFeed', 'helicalRpm', 'helicalDir'].forEach(id => {
    if (el(id)) el(id).addEventListener('input', calcHelical);
    if (el(id)) el(id).addEventListener('change', calcHelical);
  });

  ['tmType', 'tmMajorDia', 'tmPitch', 'tmToolDia', 'tmFlutes', 'tmDepth', 'tmRpm', 'tmChipload', 'tmPasses'].forEach(id => {
    if (el(id)) el(id).addEventListener('input', calcThreadMill);
    if (el(id)) el(id).addEventListener('change', calcThreadMill);
  });

  if (el('btnSyncHelicalFromMill')) {
    el('btnSyncHelicalFromMill').addEventListener('click', () => {
      const millDia = parseFloat(el('diameter')?.value) || 6;
      if (el('helicalToolDia')) el('helicalToolDia').value = millDia;
      if (el('helicalHoleDia') && parseFloat(el('helicalHoleDia').value) <= millDia) {
        el('helicalHoleDia').value = round(millDia * 1.5, unit === 'metric' ? 1 : 3);
      }
      if (el('helicalRpm') && lastCalculatedRpm > 0) el('helicalRpm').value = lastCalculatedRpm;
      if (el('helicalFeed') && lastCalculatedFeed > 0) el('helicalFeed').value = round(lastCalculatedFeed, unit === 'metric' ? 0 : 1);
      calcHelical();
      showToast('Synced Tool Diameter, RPM & Feed from Milling Calculator!', 'success');
    });
  }

  if (el('btnCopyHelicalGcode')) {
    el('btnCopyHelicalGcode').addEventListener('click', () => {
      copyToClipboard(el('helicalGcodeBlock')?.textContent || '', el('btnCopyHelicalGcode'), 'Copied!');
    });
  }

  if (el('btnCopyTmGcode')) {
    el('btnCopyTmGcode').addEventListener('click', () => {
      copyToClipboard(el('tmGcodeBlock')?.textContent || '', el('btnCopyTmGcode'), 'Copied!');
    });
  }
}

// Initial Initialization
populateDropdowns();
populateInventoryDropdown();
renderInventoryList();
updateVcInputUnitLimits();
updateMaterialReferenceUI();
updateLatheMaterialReferenceUI();
initMachineProfiles();
initLatheEventListeners();
initHelpersEventListeners();
initThemeController();
initExperienceMode();
initCopyButtons();
initQuickGuideModal();
initPrintSetupSheet();
initResetSessionButton();
restoreSessionState();

// Sync with Rust backend on startup if running via HTTP
if (window.location.protocol.startsWith('http')) {
  fetch('/api/tools')
    .then(r => r.json())
    .then(tools => {
      if (tools && typeof tools === 'object' && Object.keys(tools).length > 0) {
        const db = getToolInventory();
        Object.assign(db, tools);
        localStorage.setItem('cnc_individual_tools_db', JSON.stringify(db));
        renderInventoryList();
        populateInventoryDropdown();
      }
    })
    .catch(() => {});
}
calc();
calcDrilling();
calcLathe();
calcHelical();
calcThreadMill();
generateToolAdvice();

