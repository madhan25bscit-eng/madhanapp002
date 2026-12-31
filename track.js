const STORAGE_CASES_KEY = "civicpulse_cases_v1";

const STAGES = [
  { label: "Submitted", desc: "Your complaint has been logged with a unique Reference ID." },
  { label: "In Review", desc: "The department is verifying location, category, and priority." },
  { label: "Assigned", desc: "A field crew or officer has been assigned to resolve the issue." },
  { label: "Resolved", desc: "Work has been completed and the complaint is closed." }
];

function loadCases() {
  try {
    const raw = localStorage.getItem(STORAGE_CASES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCases(cases) {
  try {
    localStorage.setItem(STORAGE_CASES_KEY, JSON.stringify(cases));
  } catch {
    // ignore storage errors
  }
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.hidden = true; }, 2400);
}

function renderRecentChips() {
  const container = document.getElementById("recentChips");
  const cases = loadCases().slice(0, 5);
  if (!cases.length) {
    container.innerHTML = `<span class="recent-label">No saved complaints yet. Submit one from the Citizen App or Submit page.</span>`;
    return;
  }
  container.innerHTML =
    `<span class="recent-label">Recent:</span>` +
    cases.map(c => `<button type="button" class="id-chip" data-id="${c.id}">${c.id}</button>`).join("");

  container.querySelectorAll(".id-chip").forEach(btn => {
    btn.addEventListener("click", () => {
      document.getElementById("trackInput").value = btn.dataset.id;
      lookupComplaint(btn.dataset.id);
    });
  });
}

function lookupComplaint(rawQuery) {
  const q = (rawQuery || "").trim().toLowerCase();
  const resultEl = document.getElementById("trackResult");
  const cases = loadCases();

  if (!q) {
    resultEl.innerHTML = `
      <div class="card empty-state">
        <h2>Track a Civic Complaint</h2>
        <p>Enter a Reference ID above or tap one of your recent complaint IDs to view its progress timeline.</p>
      </div>
    `;
    return;
  }

  const found = cases.find(c =>
    (c.id || "").toLowerCase() === q ||
    (c.title || "").toLowerCase().includes(q)
  );

  if (!found) {
    resultEl.innerHTML = `
      <div class="card empty-state">
        <h2>No Complaint Found</h2>
        <p>We could not find a saved complaint matching "<strong>${rawQuery}</strong>". Check the Reference ID and try again.</p>
      </div>
    `;
    return;
  }

  const idx = found.statusIndex || 0;
  const statusLabel = STAGES[idx] ? STAGES[idx].label : "Submitted";
  const dateStr = found.createdAt
    ? new Date(found.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
    : "—";

  const timelineHtml = STAGES.map((stage, i) => {
    const done = i <= idx;
    const current = i === idx;
    return `
      <div class="tl-step ${done ? "done" : ""} ${current ? "current" : ""}">
        <div class="tl-dot">${done ? "✓" : i + 1}</div>
        <div>
          <h3>${stage.label}</h3>
          <p>${stage.desc}</p>
        </div>
      </div>
    `;
  }).join("");

  resultEl.innerHTML = `
    <article class="card">
      <div class="result-top">
        <div>
          <span class="ref-tag">${found.id}</span>
          <h2>${found.title}</h2>
          <p class="recent-label">${found.categoryName || "Civic Issue"} • Filed ${dateStr}</p>
        </div>
        <span class="status-pill status-${idx}">${statusLabel}</span>
      </div>

      <div class="timeline" aria-label="Status timeline">${timelineHtml}</div>

      <div class="details-grid">
        <div class="detail-box">
          <span>Location</span>
          <strong>${found.location || "—"}</strong>
        </div>
        <div class="detail-box">
          <span>Department</span>
          <strong>${found.department || "Municipal Office"}</strong>
        </div>
        <div class="detail-box">
          <span>Priority</span>
          <strong>${found.priority || "Normal"}</strong>
        </div>
        <div class="detail-box">
          <span>Target SLA</span>
          <strong>${found.sla || "3–5 business days"}</strong>
        </div>
      </div>

      <div class="result-actions">
        ${idx < STAGES.length - 1
          ? `<button type="button" class="btn-primary" id="btnAdvanceCase">Advance Status →</button>`
          : `<span class="status-pill status-3">Completed</span>`}
      </div>
    </article>
  `;

  const advBtn = document.getElementById("btnAdvanceCase");
  if (advBtn) {
    advBtn.addEventListener("click", () => {
      const updated = loadCases().map(c =>
        c.id === found.id && (c.statusIndex || 0) < STAGES.length - 1
          ? { ...c, statusIndex: (c.statusIndex || 0) + 1 }
          : c
      );
      saveCases(updated);
      lookupComplaint(found.id);
      showToast("Status updated");
    });
  }
}

document.getElementById("trackForm").addEventListener("submit", e => {
  e.preventDefault();
  lookupComplaint(document.getElementById("trackInput").value);
});

renderRecentChips();

// Auto-lookup from ?id= query parameter or show prompt
const urlId = new URLSearchParams(window.location.search).get("id");
if (urlId) {
  document.getElementById("trackInput").value = urlId;
  lookupComplaint(urlId);
} else {
  lookupComplaint("");
}
