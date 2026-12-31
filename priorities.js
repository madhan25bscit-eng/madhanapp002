const STORAGE_CASES_KEY = "civicpulse_cases_v1";
const PRIORITY_ORDER = ["Critical", "High", "Normal", "Low"];

let activePri = "all";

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
  showToast._t = setTimeout(() => { el.hidden = true; }, 2200);
}

function renderPriorities() {
  const all = loadCases();
  PRIORITY_ORDER.forEach(level => {
    const count = all.filter(c => (c.priority || "Normal") === level).length;
    document.getElementById(`cnt${level}`).textContent = count;
  });

  const filtered = all
    .filter(c => activePri === "all" || (c.priority || "Normal") === activePri)
    .sort((a, b) => PRIORITY_ORDER.indexOf(a.priority || "Normal") - PRIORITY_ORDER.indexOf(b.priority || "Normal"));

  const list = document.getElementById("priList");
  if (!filtered.length) {
    list.innerHTML = `<div class="empty-state">No complaints found for this priority level.</div>`;
    return;
  }

  list.innerHTML = filtered.map(c => {
    const p = c.priority || "Normal";
    const opts = PRIORITY_ORDER.map(level =>
      `<option value="${level}" ${p === level ? "selected" : ""}>${level}</option>`
    ).join("");
    return `
      <article class="pri-row">
        <div>
          <div>
            <span class="ref-id">${c.id}</span>
            <span class="tier-badge b-${p}">${p}</span>
          </div>
          <strong>${c.title}</strong>
          <p class="muted">${c.categoryName || "Civic Issue"} • ${c.location || "—"}</p>
        </div>
        <select class="pri-select" data-id="${c.id}" aria-label="Change priority for ${c.id}">${opts}</select>
      </article>
    `;
  }).join("");

  list.querySelectorAll(".pri-select").forEach(sel => {
    sel.addEventListener("change", () => {
      const updated = loadCases().map(c =>
        c.id === sel.dataset.id ? { ...c, priority: sel.value } : c
      );
      saveCases(updated);
      renderPriorities();
      showToast(`Priority updated to ${sel.value}`);
    });
  });
}

document.getElementById("priFilters").addEventListener("click", e => {
  const btn = e.target.closest(".chip");
  if (!btn) return;
  document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
  btn.classList.add("active");
  activePri = btn.dataset.pri;
  renderPriorities();
});

renderPriorities();
