// ── DATASET ──
// 28-day menstrual cycle data for patient Sarah L.
const cycleData = [
  { day: 1,  bbt: 36.4, pain: 8, bleeding: "Heavy",  lh: "Didn't test", energy: 3 },
  { day: 2,  bbt: 36.3, pain: 6, bleeding: "Heavy",  lh: "Didn't test", energy: 2 },
  { day: 3,  bbt: 36.4, pain: 4, bleeding: "Medium", lh: "Didn't test", energy: 4 },
  { day: 4,  bbt: 36.5, pain: 2, bleeding: "Medium", lh: "Didn't test", energy: 5 },
  { day: 5,  bbt: 36.4, pain: 1, bleeding: "Light",  lh: "Didn't test", energy: 5 },
  { day: 6,  bbt: 36.5, pain: 0, bleeding: "None",   lh: "Didn't test", energy: 6 },
  { day: 7,  bbt: 36.4, pain: 0, bleeding: "None",   lh: "Didn't test", energy: 6 },
  { day: 8,  bbt: 36.5, pain: 0, bleeding: "None",   lh: "Didn't test", energy: 7 },
  { day: 9,  bbt: 36.5, pain: 0, bleeding: "None",   lh: "Didn't test", energy: 7 },
  { day: 10, bbt: 36.6, pain: 0, bleeding: "None",   lh: "Low",         energy: 8 },
  { day: 11, bbt: 36.5, pain: 0, bleeding: "None",   lh: "Low",         energy: 8 },
  { day: 12, bbt: 36.6, pain: 0, bleeding: "None",   lh: "High",        energy: 9 },
  { day: 13, bbt: 36.6, pain: 1, bleeding: "None",   lh: "High",        energy: 8 },
  { day: 14, bbt: 36.5, pain: 2, bleeding: "None",   lh: "Peak",        energy: 8 },
  { day: 15, bbt: 36.9, pain: 1, bleeding: "None",   lh: "High",        energy: 7 },
  { day: 16, bbt: 37.0, pain: 0, bleeding: "None",   lh: "Low",         energy: 7 },
  { day: 17, bbt: 36.9, pain: 0, bleeding: "None",   lh: "Didn't test", energy: 7 },
  { day: 18, bbt: 37.0, pain: 0, bleeding: "None",   lh: "Didn't test", energy: 6 },
  { day: 19, bbt: 36.9, pain: 0, bleeding: "None",   lh: "Didn't test", energy: 6 },
  { day: 20, bbt: 37.0, pain: 0, bleeding: "None",   lh: "Didn't test", energy: 6 },
  { day: 21, bbt: 36.9, pain: 1, bleeding: "None",   lh: "Didn't test", energy: 6 },
  { day: 22, bbt: 37.0, pain: 1, bleeding: "None",   lh: "Didn't test", energy: 5 },
  { day: 23, bbt: 36.9, pain: 2, bleeding: "None",   lh: "Didn't test", energy: 5 },
  { day: 24, bbt: 37.0, pain: 2, bleeding: "None",   lh: "Didn't test", energy: 5 },
  { day: 25, bbt: 36.9, pain: 3, bleeding: "None",   lh: "Didn't test", energy: 4 },
  { day: 26, bbt: 37.0, pain: 3, bleeding: "None",   lh: "Didn't test", energy: 4 },
  { day: 27, bbt: 36.9, pain: 4, bleeding: "None",   lh: "Didn't test", energy: 3 },
  { day: 28, bbt: 36.8, pain: 4, bleeding: "None",   lh: "Didn't test", energy: 3 },
];

// ── HELPER FUNCTIONS ──

/**
 * Returns phase metadata for a given cycle day.
 * @param {number} day
 * @returns {{ name: string, color: string, short: string }}
 */
function getPhase(day) {
  if (day <= 5)  return { name: "Menstrual",  color: "#e8617a", short: "MEN" };
  if (day <= 13) return { name: "Follicular", color: "#f0a050", short: "FOL" };
  if (day <= 16) return { name: "Ovulation",  color: "#4ecdc4", short: "OVL" };
  return               { name: "Luteal",      color: "#9b7fe8", short: "LUT" };
}

/**
 * Converts bleeding type string to numeric value for charting.
 * @param {string} b - "None" | "Light" | "Medium" | "Heavy"
 * @returns {number}
 */
function bleedingVal(b) {
  return { None: 0, Light: 1, Medium: 2, Heavy: 3 }[b] || 0;
}

/**
 * Converts LH test result to numeric value for charting.
 * @param {string} l - "Didn't test" | "Low" | "High" | "Peak"
 * @returns {number}
 */
function lhVal(l) {
  return { "Didn't test": 0, Low: 1, High: 2, Peak: 3 }[l] || 0;
}

/**
 * Returns a color hex string for a bleeding type.
 * @param {string} b
 * @returns {string}
 */
function bleedColor(b) {
  return { None: "#555b72", Light: "#e8a0a8", Medium: "#e8617a", Heavy: "#b03050" }[b];
}

/**
 * Returns the CSS class name for an LH tag badge.
 * @param {string} l
 * @returns {string}
 */
function lhClass(l) {
  return { "Didn't test": "lh-none", Low: "lh-low", High: "lh-high", Peak: "lh-peak" }[l] || "lh-none";
}

/**
 * Returns a color for a pain score (0–10).
 * @param {number} pain
 * @returns {string}
 */
function painColor(pain) {
  if (pain > 5) return "#e8617a";
  if (pain > 2) return "#f0a050";
  return "#7bc67a";
}

/**
 * Returns a clinical note string for a given data row.
 * @param {Object} d - cycle data row
 * @returns {string}
 */
function getClinicalNote(d) {
  if (d.lh === "Peak")   return "⚡ LH Peak — Ovulation imminent";
  if (d.day === 15)      return "↗ BBT thermal shift confirmed";
  if (d.day === 1)       return "⚠ Peak dysmenorrhea";
  if (d.day === 12)      return "★ Peak energy (periovulatory)";
  if (d.bbt >= 36.9)     return "Luteal phase elevation";
  return "";
}
