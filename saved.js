const STORAGE_CASES_KEY = "civicpulse_cases_v1";
const STORAGE_DRAFT_KEY = "civicpulse_draft_v1";
const STORAGE_CHECKS_KEY = "civicpulse_checks_v1";
const STATUS_FLOW = ["Submitted", "In Review", "Assigned", "Resolved"];

const CHECK_LABELS = {
  roads: "Roads & Potholes",
  streetlights: "Streetlights",
  water: "Water Supply",
  sanitation: "Garbage & Waste",
  drainage: "Drainage & Flooding",
  noise: "Noise Pollution",
  parks: "Parks & Trees",
  traffic: "Traffic Signals"
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.hidden = true; }, 2200);
}

function renderDraft() {
  const el = document.getElementById("draftContainer");
  const draft = loadJSON(STORAGE_DRAFT_KEY, null);
  if (!draft || (!draft.fTitle && !draft.fLocation && !draft.fDescription)) {
    el.innerHTML = `<p class="muted">No saved draft right now. Drafts auto-save when you start filing in the Citizen App.</p>`;
    return;
  }

  el.innerHTML = `
    <div class="draft-card">
      <div>
        <strong>${draft.fTitle || "Untitled Complaint Draft"}</strong>
        <p class="muted">${draft.fLocation || "Location not added yet"}</p>
      </div>
      <div style="display:flex; gap:10px; align-items:center;">
        <button type="button" class="link-btn" style="color: var(--danger);" id="btnDiscardDraft">Discard</button>
        <a href="index.html" class="btn-primary">Resume Draft →</a>
      </div>
    </div>
  `;

  document.getElementById("btnDiscardDraft").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_DRAFT_KEY);
    renderDraft();
    showToast("Draft discarded");
  });
}

function renderChecklists() {
  const el = document.getElementById("checkContainer");
  const checks = loadJSON(STORAGE_CHECKS_KEY, {});
  const entries = Object.entries(checks).filter(([, map]) => Object.values(map).some(Boolean));

  if (!entries.length) {
    el.innerHTML = `<p class="muted">No saved checklist progress yet. Open any category in the Citizen App to check off requirements.</p>`;
    return;
  }

  el.innerHTML = entries.map(([catId, map]) => {
    const done = Object.values(map).filter(Boolean).length;
    const total = 3;
    const pct = Math.min(100, Math.round((done / total) * 100));
    return `
      <div class="check-card">
        <strong>${CHECK_LABELS[catId] || catId}</strong>
        <span class="muted">${done} of ${total} items ready (${pct}%)</span>
        <div class="bar-track"><div class="bar-fill" style="width: ${pct}%"></div></div>
      </div>
    `;
  }).join("");
}

function renderProgressHistory() {
  const cases = loadJSON(STORAGE_CASES_KEY, []);
  document.getElementById("savedCount").textContent = `${cases.length} ${cases.length === 1 ? "case" : "cases"}`;
  const list = document.getElementById("progressList");

  if (!cases.length) {
    list.innerHTML = `<p class="muted">No submitted complaints yet.</p>`;
    return;
  }

  list.innerHTML = cases.map(c => {
    const idx = c.statusIndex || 0;
    const pct = Math.round(((idx + 1) / STATUS_FLOW.length) * 100);
    return `
      <article class="prog-item">
        <div class="prog-top">
          <span class="ref-id">${c.id}</span>
          <span class="status-pill status-${idx}">${STATUS_FLOW[idx]}</span>
        </div>
        <strong>${c.title}</strong>
        <p class="muted">${c.categoryName || "Civic Issue"} • ${c.location || "—"}</p>
        <div class="bar-track"><div class="bar-fill" style="width: ${pct}%"></div></div>
        <div class="prog-foot">
          <span class="muted">${pct}% complete</span>
          <a class="link-btn" href="track.html?id=${encodeURIComponent(c.id)}">View timeline →</a>
        </div>
      </article>
    `;
  }).join("");
}

renderDraft();
renderChecklists();
renderProgressHistory();
