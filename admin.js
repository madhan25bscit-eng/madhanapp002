const STORAGE_CASES_KEY = "civicpulse_cases_v1";
const STATUS_FLOW = ["Submitted", "In Review", "Assigned", "Resolved"];
const DEPARTMENTS = [
  "Public Works Department",
  "Electrical Maintenance",
  "Water & Sewerage Board",
  "Solid Waste Management",
  "Stormwater Drainage Dept.",
  "Public Sanitation Dept.",
  "Municipal Enforcement"
];
const PRIORITIES = ["Normal", "High", "Critical"];

const DEMO_CASES = [
  {
    id: "CIV-2026-5011",
    categoryName: "Roads & Potholes",
    department: "Public Works Department",
    title: "Deep pothole near Central Market gate",
    location: "Central Market Rd, Ward 4",
    priority: "High",
    statusIndex: 1,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: "CIV-2026-5042",
    categoryName: "Water Supply",
    department: "Water & Sewerage Board",
    title: "Main pipe leak flooding footpath",
    location: "4th Cross, Greenfield, Ward 12",
    priority: "Critical",
    statusIndex: 2,
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString()
  },
  {
    id: "CIV-2026-5088",
    categoryName: "Streetlights",
    department: "Electrical Maintenance",
    title: "Three streetlights out along Park Lane",
    location: "Park Lane, Ward 9",
    priority: "Normal",
    statusIndex: 3,
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString()
  }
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
  showToast._t = setTimeout(() => { el.hidden = true; }, 2200);
}

function updateCase(id, patch, msg) {
  const updated = loadCases().map(c => c.id === id ? { ...c, ...patch } : c);
  saveCases(updated);
  renderAdmin();
  if (msg) showToast(msg);
}

function renderAdmin() {
  const all = loadCases();
  const pending = all.filter(c => (c.statusIndex || 0) <= 1).length;
  const urgent = all.filter(c => c.priority === "High" || c.priority === "Critical").length;
  const resolved = all.filter(c => (c.statusIndex || 0) >= 3).length;

  document.getElementById("admTotal").textContent = all.length;
  document.getElementById("admPending").textContent = pending;
  document.getElementById("admUrgent").textContent = urgent;
  document.getElementById("admResolved").textContent = resolved;

  const q = document.getElementById("admSearch").value.trim().toLowerCase();
  const st = document.getElementById("admStatusFilter").value;
  const pr = document.getElementById("admPriorityFilter").value;

  const filtered = all.filter(c => {
    const matchQ = !q ||
      (c.id || "").toLowerCase().includes(q) ||
      (c.title || "").toLowerCase().includes(q) ||
      (c.location || "").toLowerCase().includes(q);
    const matchSt = st === "all" || String(c.statusIndex || 0) === st;
    const matchPr = pr === "all" || (c.priority || "Normal") === pr;
    return matchQ && matchSt && matchPr;
  });

  document.getElementById("admCount").textContent = `${filtered.length} ${filtered.length === 1 ? "case" : "cases"}`;
  const tbody = document.getElementById("admTableBody");

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty-cell">No complaints found. Click "Load Demo Cases" in the sidebar to preview.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(c => {
    const deptOpts = DEPARTMENTS.map(d =>
      `<option value="${d}" ${(c.department || "") === d ? "selected" : ""}>${d}</option>`
    ).join("");
    const priOpts = PRIORITIES.map(p =>
      `<option value="${p}" ${(c.priority || "Normal") === p ? "selected" : ""}>${p}</option>`
    ).join("");
    const stOpts = STATUS_FLOW.map((label, i) =>
      `<option value="${i}" ${(c.statusIndex || 0) === i ? "selected" : ""}>${label}</option>`
    ).join("");

    return `
      <tr>
        <td><span class="ref-id">${c.id}</span></td>
        <td class="title-cell">
          <strong>${c.title}</strong>
          <span class="muted">${c.location || "—"}</span>
        </td>
        <td><select class="tbl-select" data-dept="${c.id}">${deptOpts}</select></td>
        <td><select class="tbl-select" data-pri="${c.id}">${priOpts}</select></td>
        <td><select class="tbl-select" data-st="${c.id}">${stOpts}</select></td>
        <td><button type="button" class="btn-del" data-del="${c.id}">Delete</button></td>
      </tr>
    `;
  }).join("");

  tbody.querySelectorAll("[data-dept]").forEach(sel => {
    sel.addEventListener("change", () => updateCase(sel.dataset.dept, { department: sel.value }, "Department assigned"));
  });
  tbody.querySelectorAll("[data-pri]").forEach(sel => {
    sel.addEventListener("change", () => updateCase(sel.dataset.pri, { priority: sel.value }, "Priority updated"));
  });
  tbody.querySelectorAll("[data-st]").forEach(sel => {
    sel.addEventListener("change", () => updateCase(sel.dataset.st, { statusIndex: Number(sel.value) }, "Status updated"));
  });
  tbody.querySelectorAll("[data-del]").forEach(btn => {
    btn.addEventListener("click", () => {
      saveCases(loadCases().filter(c => c.id !== btn.dataset.del));
      renderAdmin();
      showToast("Complaint deleted");
    });
  });
}

document.getElementById("admSearch").addEventListener("input", renderAdmin);
document.getElementById("admStatusFilter").addEventListener("change", renderAdmin);
document.getElementById("admPriorityFilter").addEventListener("change", renderAdmin);

document.getElementById("btnSeedData").addEventListener("click", () => {
  const existing = loadCases();
  const ids = new Set(existing.map(c => c.id));
  saveCases([...existing, ...DEMO_CASES.filter(d => !ids.has(d.id))]);
  renderAdmin();
  showToast("Demo cases loaded");
});

document.getElementById("btnExport").addEventListener("click", () => {
  const cases = loadCases();
  if (!cases.length) {
    showToast("No cases to export");
    return;
  }
  const header = ["Ref ID", "Title", "Location", "Department", "Priority", "Status"];
  const rows = cases.map(c => [
    c.id,
    `"${(c.title || "").replace(/"/g, '""')}"`,
    `"${(c.location || "").replace(/"/g, '""')}"`,
    `"${(c.department || "").replace(/"/g, '""')}"`,
    c.priority || "Normal",
    STATUS_FLOW[c.statusIndex || 0]
  ].join(","));
  const blob = new Blob([[header.join(","), ...rows].join("\n")], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "admin-complaints.csv";
  a.click();
  URL.revokeObjectURL(a.href);
  showToast("Exported admin-complaints.csv");
});

renderAdmin();
