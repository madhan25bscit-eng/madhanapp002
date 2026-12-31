const STORAGE_CASES_KEY = "civicpulse_cases_v1";
const STATUS_FLOW = ["Submitted", "In Review", "Assigned", "Resolved"];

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

function renderHistory() {
  const all = loadCases();
  const resolved = all.filter(c => (c.statusIndex || 0) >= 3).length;
  document.getElementById("histTotal").textContent = all.length;
  document.getElementById("histActive").textContent = all.length - resolved;
  document.getElementById("histResolved").textContent = resolved;

  const q = document.getElementById("histSearch").value.trim().toLowerCase();
  const cat = document.getElementById("histCategory").value;
  const sort = document.getElementById("histSort").value;

  const filtered = all.filter(c => {
    const matchQ = !q ||
      (c.id || "").toLowerCase().includes(q) ||
      (c.title || "").toLowerCase().includes(q) ||
      (c.categoryName || "").toLowerCase().includes(q) ||
      (c.location || "").toLowerCase().includes(q);
    const matchCat = cat === "all" || c.categoryName === cat;
    return matchQ && matchCat;
  });

  filtered.sort((a, b) => {
    const ta = new Date(a.createdAt || 0).getTime();
    const tb = new Date(b.createdAt || 0).getTime();
    return sort === "oldest" ? ta - tb : tb - ta;
  });

  const list = document.getElementById("historyList");
  if (!filtered.length) {
    list.innerHTML = `<div class="empty-state">No complaint history matches your filters.</div>`;
    return;
  }

  list.innerHTML = filtered.map(c => {
    const idx = c.statusIndex || 0;
    const dateStr = c.createdAt
      ? new Date(c.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
      : "—";
    return `
      <article class="hist-item">
        <div class="hist-top">
          <span class="ref-id">${c.id}</span>
          <span class="status-pill status-${idx}">${STATUS_FLOW[idx]}</span>
        </div>
        <h2>${c.title}</h2>
        <p class="muted">${c.categoryName || "Civic Issue"} • ${c.location || "—"} • Filed ${dateStr} • Priority: ${c.priority || "Normal"}</p>
        <p class="hist-desc">${c.description || ""}</p>
        <div class="hist-actions">
          <a class="link-btn" href="track.html?id=${encodeURIComponent(c.id)}">View full timeline →</a>
          <button type="button" class="link-btn" style="color: var(--danger);" data-del="${c.id}">Remove</button>
        </div>
      </article>
    `;
  }).join("");

  list.querySelectorAll("[data-del]").forEach(btn => {
    btn.addEventListener("click", () => {
      const updated = loadCases().filter(c => c.id !== btn.dataset.del);
      saveCases(updated);
      renderHistory();
      showToast("Removed from history");
    });
  });
}

document.getElementById("histSearch").addEventListener("input", renderHistory);
document.getElementById("histCategory").addEventListener("change", renderHistory);
document.getElementById("histSort").addEventListener("change", renderHistory);
document.getElementById("btnPrint").addEventListener("click", () => window.print());

renderHistory();
