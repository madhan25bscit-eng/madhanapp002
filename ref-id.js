/**
 * Centralized Complaint Reference ID Generator
 * Format: <PREFIX>-<YEAR>-<4-DIGIT-SEQ>  e.g. CIV-2026-0001
 */
const REF_SEQ_KEY = "civicpulse_ref_seq_v1";

const CATEGORY_PREFIXES = {
  "Roads & Potholes": "RD",
  "Streetlights": "SL",
  "Water Supply": "WT",
  "Garbage & Waste": "GB",
  "Drainage & Flooding": "DR",
  "Public Toilets": "TL",
  "Emergency Hazard": "SOS"
};

function generateComplaintRefId(categoryName = "") {
  const year = new Date().getFullYear();
  const prefix = CATEGORY_PREFIXES[categoryName] || "CIV";
  let seq = 0;

  try {
    seq = parseInt(localStorage.getItem(REF_SEQ_KEY) || "0", 10);
    if (Number.isNaN(seq)) seq = 0;
    seq += 1;
    localStorage.setItem(REF_SEQ_KEY, String(seq));
  } catch {
    seq = Math.floor(1000 + Math.random() * 9000);
  }

  return `${prefix}-${year}-${String(seq).padStart(4, "0")}`;
}

// Expose globally for browser scripts
window.generateComplaintRefId = generateComplaintRefId;
