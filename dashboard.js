const STORAGE_CASES_KEY = "civicpulse_cases_v1";
const STATUS_FLOW = ["Submitted", "In Review", "Assigned", "Resolved"];

const SAMPLE_CASES = [
  {
    id: "CIV-2026-4102",
    categoryName: "Roads & Potholes",
    department: "Public Works Department",
    title: "Deep pothole near Central Market gate",
    location: "Central Market Rd, Ward 4",
    priority: "High",
    statusIndex: 2,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: "CIV-2026-4189",
    categoryName: "Streetlights",
    department: "Electrical Maintenance",
    title: "Three streetlights out along Park Lane",
    location: "Park Lane, Ward 9",
    priority: "Normal",
    statusIndex: 3,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString()
  },
  {
    id: "CIV-2026-4231",
    categoryName: "Water Supply",
    department: "Water & Sewerage Board",
    title: "Main pipe leak flooding footpath",
    location: "4th Cross, Greenfield, Ward 12",
    priority: "Critical",
    statusIndex: 1,
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString()
  },
  {
    id: "CIV-2026-4290",
    categoryName: "Garbage & Waste",
    department: "Solid Waste Management",
    title: "Missed waste collection for 3 days",
    location: "Lakeview Apartments, Ward 7",
    priority: "Normal",
    statusIndex: 0,
    createdAt: new Date(Date.now() - 3600000 * 8).toISOString()
  },
  {
    id: "CIV-2026-4315",
    categoryName: "Drainage & Flooding",
    department: "Stormwater Drainage Dept.",
    title: "Blocked storm drain causing waterlogging",
    location: "Station Road Junction, Ward 2",
    priority: "High",
    statusIndex: 3,
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString()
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
  showToast._t = setTimeout(() => { el.hidden = true; }, 2400);
}

function renderDashboard() {
  const allCases = loadCases();
  const total = allCases.length;
  const resolved = allCases.filter(c => c.statusIndex === 3).length;
  const open = total - resolved;
  const rate = total ? Math.round((resolved / total) * 100) : 0;

  document.getElementById("kpiTotal").textContent = total;
  document.getElementById("kpiOpen").textContent = open;
  document.getElementById("kpiResolved").textContent = resolved;
  document.getElementById("kpiRate").textContent = `${rate}%`;

  renderCategoryChart(allCases);
  renderStatusChart(allCases);
  renderTable(allCases);
}

function renderCategoryChart(cases) {
  const el = document.getElementById("categoryChart");
  if (!cases.length) {
    el.innerHTML = `<p class="muted">No data yet. Submit a complaint or click "Load Sample Data".</p>`;
    return;
  }

  const counts = {};
  cases.forEach(c => {
    const key = c.categoryName || "Other";
    counts[key] = (counts[key] || 0) + 1;
  });

  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const max = sorted[0][1];

  el.innerHTML = sorted.map(([name, count]) => `
    <div class="bar-row">
      <span title="${name}">${name}</span>
      <div class="bar-track">
        <div class="bar-fill" style="width: ${(count / max) * 100}%"></div>
      </div>
      <span class="bar-count">${count}</span>
    </div>
  `).join("");
}

function renderStatusChart(cases) {
  const el = document.getElementById("statusChart");
  const total = cases.length || 1;

  el.innerHTML = STATUS_FLOW.map((label, idx) => {
    const count = cases.filter(c => c.statusIndex === idx).length;
    const pct = cases.length ? Math.round((count / total) * 100) : 0;
    return `
      <div>
        <div class="status-row">
          <strong>${label}</strong>
          <span class="muted">${count} (${pct}%)</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill status-fill-${idx}" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
  }).join("");
}

function renderTable(allCases) {
  const q = document.getElementById("searchBox").value.trim().toLowerCase();
  const statusVal = document.getElementById("statusFilter").value;
  const priorityVal = document.getElementById("priorityFilter").value;

  const filtered = allCases.filter(c => {
    const matchQ = !q ||
      (c.id || "").toLowerCase().includes(q) ||
      (c.title || "").toLowerCase().includes(q) ||
      (c.location || "").toLowerCase().includes(q);
    const matchStatus = statusVal === "all" || String(c.statusIndex) === statusVal;
    const matchPriority = priorityVal === "all" || c.priority === priorityVal;
    return matchQ && matchStatus && matchPriority;
  });

  document.getElementById("tableCount").textContent = `${filtered.length} ${filtered.length === 1 ? "record" : "records"}`;
  const tbody = document.getElementById("casesTableBody");

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-cell">No complaints match your filters.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(c => {
    const dateStr = c.createdAt
      ? new Date(c.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
      : "—";
    const options = STATUS_FLOW.map((label, idx) =>
      `<option value="${idx}" ${c.statusIndex === idx ? "selected" : ""}>${label}</option>`
    ).join("");

    return `
      <tr>
        <td><span class="ref-id">${c.id}</span></td>
        <td>
          <span class="issue-title">${c.title}</span>
          <span class="issue-loc">${c.location}</span>
        </td>
        <td>${c.categoryName || "—"}</td>
        <td><span class="badge badge-${c.priority || "Normal"}">${c.priority || "Normal"}</span></td>
        <td>${dateStr}</td>
        <td>
          <select class="status-select" data-id="${c.id}" aria-label="Update status for ${c.id}">
            ${options}
          </select>
        </td>
        <td>
          <button type="button" class="btn-delete" data-del="${c.id}">Delete</button>
        </td>
      </tr>
    `;
  }).join("");

  tbody.querySelectorAll(".status-select").forEach(sel => {
    sel.addEventListener("change", () => {
      const updated = loadCases().map(c =>
        c.id === sel.dataset.id ? { ...c, statusIndex: Number(sel.value) } : c
      );
      saveCases(updated);
      renderDashboard();
      showToast(`Updated ${sel.dataset.id} to ${STATUS_FLOW[Number(sel.value)]}`);
    });
  });

  tbody.querySelectorAll("[data-del]").forEach(btn => {
    btn.addEventListener("click", () => {
      const updated = loadCases().filter(c => c.id !== btn.dataset.del);
      saveCases(updated);
      renderDashboard();
      showToast(`Deleted ${btn.dataset.del}`);
    });
  });
}

// Filters
document.getElementById("searchBox").addEventListener("input", () => renderTable(loadCases()));
document.getElementById("statusFilter").addEventListener("change", () => renderTable(loadCases()));
document.getElementById("priorityFilter").addEventListener("change", () => renderTable(loadCases()));

// Load Sample Data
document.getElementById("btnLoadSamples").addEventListener("click", () => {
  const existing = loadCases();
  const existingIds = new Set(existing.map(c => c.id));
  const merged = [...existing, ...SAMPLE_CASES.filter(s => !existingIds.has(s.id))];
  saveCases(merged);
  renderDashboard();
  showToast("Sample complaints loaded");
});

// Export CSV
document.getElementById("btnExportCsv").addEventListener("click", () => {
  const cases = loadCases();
  if (!cases.length) {
    showToast("No complaints to export");
    return;
  }
  const header = ["Ref ID", "Title", "Category", "Location", "Priority", "Status", "Created At"];
  const rows = cases.map(c => [
    c.id,
    `"${(c.title || "").replace(/"/g, '""')}"`,
    `"${(c.categoryName || "").replace(/"/g, '""')}"`,
    `"${(c.location || "").replace(/"/g, '""')}"`,
    c.priority || "Normal",
    STATUS_FLOW[c.statusIndex] || "Submitted",
    c.createdAt || ""
  ].join(","));

  const blob = new Blob([[header.join(","), ...rows].join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "civic-complaints.csv";
  a.click();
  URL.revokeObjectURL(url);
  showToast("Exported civic-complaints.csv");
});

renderDashboard();
