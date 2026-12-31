const STORAGE_CASES_KEY = "civicpulse_cases_v1";
const STATUS_FLOW = ["Submitted", "In Review", "Assigned", "Resolved"];

const DEPT_LIST = [
  { name: "Public Works Department", icon: "🛣️" },
  { name: "Electrical Maintenance", icon: "💡" },
  { name: "Water & Sewerage Board", icon: "💧" },
  { name: "Solid Waste Management", icon: "🗑️" },
  { name: "Stormwater Drainage Dept.", icon: "🌧️" },
  { name: "Public Sanitation Dept.", icon: "🚻" },
  { name: "Municipal Emergency Response", icon: "🚨" },
  { name: "Municipal Enforcement", icon: "🔊" }
];

let selectedDept = null;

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

function renderDeptCards() {
  const all = loadCases();
  const grid = document.getElementById("deptCards");

  grid.innerHTML = DEPT_LIST.map(d => {
    const items = all.filter(c => (c.department || "") === d.name);
    const resolved = items.filter(c => (c.statusIndex || 0) >= 3).length;
    const open = items.length - resolved;
    const pct = items.length ? Math.round((resolved / items.length) * 100) : 0;
    const isAct = selectedDept === d.name;

    return `
      <button type="button" class="dept-card ${isAct ? "active" : ""}" data-dept="${d.name}">
        <div class="dept-head">
          <span class="dept-icon" aria-hidden="true">${d.icon}</span>
          <span class="dept-total">${items.length}</span>
        </div>
        <h2>${d.name}</h2>
        <div class="dept-stats">
          <span>Active: ${open}</span>
          <span>Resolved: ${resolved} (${pct}%)</span>
        </div>
        <div class="bar-track"><div class="bar-fill" style="width: ${pct}%"></div></div>
      </button>
    `;
  }).join("");

  grid.querySelectorAll(".dept-card").forEach(btn => {
    btn.addEventListener("click", () => {
      selectedDept = btn.dataset.dept;
      renderAll();
    });
  });
}

function renderDeptCases() {
  const all = loadCases();
  const filtered = selectedDept
    ? all.filter(c => (c.department || "") === selectedDept)
    : all;

  document.getElementById("activeDeptTitle").textContent = selectedDept || "All Departments";
  document.getElementById("activeDeptCount").textContent = `${filtered.length} ${filtered.length === 1 ? "complaint" : "complaints"}`;

  const list = document.getElementById("deptCasesList");
  if (!filtered.length) {
    list.innerHTML = `<div class="empty-state">No complaints assigned to this department yet.</div>`;
    return;
  }

  list.innerHTML = filtered.map(c => {
    const idx = c.statusIndex || 0;
    const canAdv = idx < STATUS_FLOW.length - 1;
    return `
      <article class="case-row">
        <div>
          <div>
            <span class="ref-id">${c.id}</span>
            <span class="status-pill status-${idx}">${STATUS_FLOW[idx]}</span>
          </div>
          <strong>${c.title}</strong>
          <p class="muted">${c.department || "Municipal Office"} • ${c.location || "—"} • Priority: ${c.priority || "Normal"}</p>
        </div>
        <div class="case-actions">
          ${canAdv
            ? `<button type="button" class="link-btn" data-adv="${c.id}">Advance →</button>`
            : `<span class="muted" style="color: var(--success); font-weight: 700;">Resolved</span>`}
          <button type="button" class="link-btn" style="color: var(--danger);" data-del="${c.id}">Delete</button>
        </div>
      </article>
    `;
  }).join("");

  list.querySelectorAll("[data-adv]").forEach(btn => {
    btn.addEventListener("click", () => {
      const updated = loadCases().map(c =>
        c.id === btn.dataset.adv && (c.statusIndex || 0) < STATUS_FLOW.length - 1
          ? { ...c, statusIndex: (c.statusIndex || 0) + 1 }
          : c
      );
      saveCases(updated);
      renderAll();
      showToast("Status updated");
    });
  });

  list.querySelectorAll("[data-del]").forEach(btn => {
    btn.addEventListener("click", () => {
      saveCases(loadCases().filter(c => c.id !== btn.dataset.del));
      renderAll();
      showToast("Complaint deleted");
    });
  });
}

function renderAll() {
  renderDeptCards();
  renderDeptCases();
}

document.getElementById("btnShowAll").addEventListener("click", () => {
  selectedDept = null;
  renderAll();
});

renderAll();
