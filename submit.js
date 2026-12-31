const STORAGE_CASES_KEY = "civicpulse_cases_v1";
const SESSION_KEY = "civicpulse_session_v1";

const CATEGORY_HINTS = {
  "Roads & Potholes": "Tip: Include approximate pothole size and nearest landmark. Typical SLA: 3–5 business days.",
  "Streetlights": "Tip: Share the pole number if visible and whether a single light or row is out. Typical SLA: 24–48 hours.",
  "Water Supply": "Tip: Mention when the issue started and if water is leaking or discolored. Typical SLA: 24 hours.",
  "Garbage & Waste": "Tip: Specify the waste type and date of last missed pickup. Typical SLA: 24 hours.",
  "Drainage & Flooding": "Tip: Note if water is entering homes or blocking traffic. Typical SLA: 24–72 hours.",
  "Noise Pollution": "Tip: Provide the source location, date, and time of disturbance. Typical SLA: 12–24 hours.",
  "Parks & Trees": "Tip: Indicate whether a fallen branch poses an immediate hazard. Typical SLA: 3–7 business days.",
  "Traffic Signals": "Tip: Name the junction and affected traffic direction. Typical SLA: 12–24 hours."
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

// Auto-fill contact from logged-in session if available
const session = loadJSON(SESSION_KEY, null);
if (session) {
  if (session.name) document.getElementById("sName").value = session.name;
  if (session.email || session.phone) {
    document.getElementById("sContact").value = session.phone || session.email;
  }
}

// Category hint
document.getElementById("sCategory").addEventListener("change", e => {
  const hint = CATEGORY_HINTS[e.target.value];
  const el = document.getElementById("reqHint");
  if (hint) {
    el.textContent = hint;
    el.hidden = false;
  } else {
    el.hidden = true;
  }
});

// Live character count
const descEl = document.getElementById("sDescription");
descEl.addEventListener("input", () => {
  document.getElementById("charCount").textContent = `${descEl.value.length} / 500`;
});

// Photo preview
const photoInput = document.getElementById("sPhoto");
const photoPreview = document.getElementById("photoPreview");
photoInput.addEventListener("change", () => {
  const file = photoInput.files[0];
  if (!file) {
    document.getElementById("uploadText").textContent = "Click or tap to attach a photo (JPEG/PNG)";
    photoPreview.hidden = true;
    return;
  }
  document.getElementById("uploadText").textContent = `Selected: ${file.name}`;
  const reader = new FileReader();
  reader.onload = () => {
    photoPreview.src = reader.result;
    photoPreview.hidden = false;
  };
  reader.readAsDataURL(file);
});

// Reset cleanup
const form = document.getElementById("submitForm");
form.addEventListener("reset", () => {
  document.getElementById("reqHint").hidden = true;
  document.getElementById("charCount").textContent = "0 / 500";
  document.getElementById("uploadText").textContent = "Click or tap to attach a photo (JPEG/PNG)";
  document.getElementById("formError").hidden = true;
  photoPreview.hidden = true;
});

// Submit handler
form.addEventListener("submit", e => {
  e.preventDefault();
  const errEl = document.getElementById("formError");

  const categoryName = document.getElementById("sCategory").value;
  const title = document.getElementById("sTitle").value.trim();
  const description = descEl.value.trim();
  const location = document.getElementById("sLocation").value.trim();
  const name = document.getElementById("sName").value.trim();
  const contact = document.getElementById("sContact").value.trim();

  if (!categoryName || !title || !description || !location || !name || !contact) {
    errEl.textContent = "Please complete all required fields marked with *.";
    errEl.hidden = false;
    return;
  }
  errEl.hidden = true;

  const refId = `CIV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const newCase = {
    id: refId,
    categoryName,
    title,
    description,
    location,
    ward: document.getElementById("sWard").value.trim() || "General",
    priority: document.getElementById("sPriority").value,
    reporterName: name,
    contact,
    photoName: photoInput.files[0] ? photoInput.files[0].name : null,
    statusIndex: 0,
    createdAt: new Date().toISOString()
  };

  const cases = loadJSON(STORAGE_CASES_KEY, []);
  cases.unshift(newCase);
  saveJSON(STORAGE_CASES_KEY, cases);

  document.getElementById("refIdDisplay").textContent = refId;
  document.getElementById("successSummary").textContent = `${categoryName} • ${location}`;
  form.hidden = true;
  document.getElementById("successView").hidden = false;
});

document.getElementById("btnSubmitAnother").addEventListener("click", () => {
  form.reset();
  form.hidden = false;
  document.getElementById("successView").hidden = true;
});
