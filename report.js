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

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.hidden = true; }, 2200);
}

function getFilteredCases() {
  const cat = document.getElementById("rpCategory").value;
  const st = document.getElementById("rpStatus").value;
  const range = document.getElementById("rpRange").value;
  const now = Date.now();

  return loadCases().filter(c => {
    const matchCat = cat === "all" || c.categoryName === cat;
    const matchSt = st === "all" || String(c.statusIndex || 0) === st;
    let matchDate = true;
    if (range !== "all") {
      const days = Number(range);
      const diff = (now - new Date(c.createdAt || 0).getTime()) / 86400000;
      matchDate = diff <= days;
    }
    return matchCat && matchSt && matchDate;
  });
}

function renderReport() {
  const rows = getFilteredCases();
  const total = rows.length;
  const resolved = rows.filter(c => (c.statusIndex || 0) >= 3).length;
  const open = total - resolved;
  const rate = total ? Math.round((resolved / total) * 100) : 0;

  document.getElementById("rpMeta").textContent = `Generated on ${new Date().toLocaleString()}`;
  document.getElementById("rpCount").textContent = `${total} ${total === 1 ? "record" : "records"}`;
  document.getElementById("kTotal").textContent = total;
  document.getElementById("kOpen").textContent = open;
  document.getElementById("kResolved").textContent = resolved;
  document.getElementById("kRate").textContent = `${rate}%`;

  const tbody = document.getElementById("rpTableBody");
  if (!total) {
    tbody.innerHTML = `<tr><td colspan="7" class="empty-cell">No complaints match the selected report filters.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows.map(c => {
    const dateStr = c.createdAt ? new Date(c.createdAt).toLocaleDateString() : "—";
    return `
      <tr>
        <td><strong>${c.id}</strong></td>
        <td>${c.title}</td>
        <td>${c.categoryName || "—"}</td>
        <td>${c.department || "—"}</td>
        <td>${c.priority || "Normal"}</td>
        <td>${STATUS_FLOW[c.statusIndex || 0]}</td>
        <td>${dateStr}</td>
      </tr>
    `;
  }).join("");
}

function downloadFile(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

["rpCategory", "rpStatus", "rpRange"].forEach(id => {
  document.getElementById(id).addEventListener("change", renderReport);
});

document.getElementById("btnExportCsv").addEventListener("click", () => {
  const rows = getFilteredCases();
  if (!rows.length) {
    showToast("No records to export");
    return;
  }
  const header = ["Ref ID", "Title", "Category", "Department", "Priority", "Status", "Location", "Created At"];
  const body = rows.map(c => [
    c.id,
    `"${(c.title || "").replace(/"/g, '""')}"`,
    `"${(c.categoryName || "").replace(/"/g, '""')}"`,
    `"${(c.department || "").replace(/"/g, '""')}"`,
    c.priority || "Normal",
    STATUS_FLOW[c.statusIndex || 0],
    `"${(c.location || "").replace(/"/g, '""')}"`,
    c.createdAt || ""
  ].join(","));
  downloadFile([header.join(","), ...body].join("\n"), "civicpulse-report.csv", "text/csv");
  showToast("Exported civicpulse-report.csv");
});

document.getElementById("btnExportJson").addEventListener("click", () => {
  const rows = getFilteredCases();
  if (!rows.length) {
    showToast("No records to export");
    return;
  }
  const payload = {
    generatedAt: new Date().toISOString(),
    total: rows.length,
    complaints: rows
  };
  downloadFile(JSON.stringify(payload, null, 2), "civicpulse-report.json", "application/json");
  showToast("Exported civicpulse-report.json");
});

document.getElementById("btnPrintReport").addEventListener("click", () => {
  window.print();
});

renderReport();
