const STORAGE_CASES_KEY = "civicpulse_cases_v1";
const STATUS_FLOW = ["Submitted", "In Review", "Assigned", "Resolved"];

let activeRange = "all";

function loadCases() {
  try {
    const raw = localStorage.getItem(STORAGE_CASES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function inRange(isoStr, range) {
  if (range === "all") return true;
  if (!isoStr) return false;
  const now = Date.now();
  const ts = new Date(isoStr).getTime();
  const diffDays = (now - ts) / 86400000;
  if (range === "today") return new Date(ts).toDateString() === new Date(now).toDateString();
  if (range === "week") return diffDays <= 7;
  if (range === "month") return diffDays <= 30;
  return true;
}

function renderRecords() {
  const records = loadCases()
    .filter(c => inRange(c.createdAt, activeRange))
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  document.getElementById("recCount").textContent = `${records.length} ${records.length === 1 ? "record" : "records"}`;
  const tbody = document.getElementById("recTableBody");

  if (!records.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="empty-cell">No complaint records found for this time range.</td></tr>`;
    return;
  }

  tbody.innerHTML = records.map(c => {
    const d = c.createdAt ? new Date(c.createdAt) : null;
    const dateStr = d ? d.toLocaleDateString(undefined, { weekday: "short", year: "numeric", month: "short", day: "numeric" }) : "—";
    const timeStr = d ? d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "—";
    const idx = c.statusIndex || 0;
    return `
      <tr>
        <td><span class="ref-id">${c.id}</span></td>
        <td>
          <strong>${c.title}</strong><br />
          <span class="muted">${c.categoryName || "Civic Issue"} • ${c.location || "—"}</span>
        </td>
        <td>${dateStr}</td>
        <td>${timeStr}</td>
        <td><span class="status-pill status-${idx}">${STATUS_FLOW[idx]}</span></td>
      </tr>
    `;
  }).join("");
}

document.getElementById("dateFilters").addEventListener("click", e => {
  const btn = e.target.closest(".chip");
  if (!btn) return;
  document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
  btn.classList.add("active");
  activeRange = btn.dataset.range;
  renderRecords();
});

renderRecords();
