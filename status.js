const STORAGE_CASES_KEY = "civicpulse_cases_v1";
const STATUS_FLOW = ["Submitted", "In Review", "Assigned", "Resolved"];

let currentFilter = "all";

function loadCases() {
  try {
    const raw = localStorage.getItem(STORAGE_CASES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function checkStatus(query) {
  const q = (query || "").trim().toLowerCase();
  const box = document.getElementById("statusResult");
  if (!q) {
    box.hidden = true;
    return;
  }

  const found = loadCases().find(c => (c.id || "").toLowerCase() === q);
  box.hidden = false;

  if (!found) {
    box.innerHTML = `<p class="not-found">No complaint found with ID "${query}".</p>`;
    return;
  }

  const idx = found.statusIndex || 0;
  const pct = Math.round(((idx + 1) / STATUS_FLOW.length) * 100);
  box.innerHTML = `
    <div class="result-head">
      <span class="ref-id">${found.id}</span>
      <span class="status-pill status-${idx}">${STATUS_FLOW[idx]}</span>
    </div>
    <strong>${found.title}</strong>
    <p class="muted">${found.categoryName || "Civic Issue"} • ${found.location || "—"} • SLA: ${found.sla || "3–5 days"}</p>
    <div class="progress-bar"><div class="progress-fill" style="width: ${pct}%"></div></div>
    <p class="muted">Stage ${idx + 1} of ${STATUS_FLOW.length} (${pct}% complete)</p>
    <a class="link-btn" href="track.html?id=${encodeURIComponent(found.id)}">View full timeline →</a>
  `;
}

function renderList() {
  const cases = loadCases().filter(c => {
    const idx = c.statusIndex || 0;
    if (currentFilter === "open") return idx < 3;
    if (currentFilter === "resolved") return idx >= 3;
    return true;
  });

  const el = document.getElementById("allStatusList");
  if (!cases.length) {
    el.innerHTML = `<p class="muted" style="text-align:center; padding: 18px 0;">No complaints found for this filter.</p>`;
    return;
  }

  el.innerHTML = cases.map(c => {
    const idx = c.statusIndex || 0;
    return `
      <a class="status-row" href="track.html?id=${encodeURIComponent(c.id)}">
        <div>
          <span class="ref-id">${c.id}</span>
          <span class="row-title">${c.title}</span>
          <span class="muted">${c.categoryName || "Civic Issue"} • ${c.location || "—"}</span>
        </div>
        <span class="status-pill status-${idx}">${STATUS_FLOW[idx]}</span>
      </a>
    `;
  }).join("");
}

document.getElementById("statusForm").addEventListener("submit", e => {
  e.preventDefault();
  checkStatus(document.getElementById("statusInput").value);
});

document.getElementById("miniFilters").addEventListener("click", e => {
  const btn = e.target.closest(".mchip");
  if (!btn) return;
  document.querySelectorAll(".mchip").forEach(c => c.classList.remove("active"));
  btn.classList.add("active");
  currentFilter = btn.dataset.filter;
  renderList();
});

renderList();
