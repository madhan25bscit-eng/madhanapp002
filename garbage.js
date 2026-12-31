const STORAGE_CASES_KEY = "civicpulse_cases_v1";
const SESSION_KEY = "civicpulse_session_v1";
const STATUS_FLOW = ["Submitted", "In Review", "Assigned", "Resolved"];

let selectedIssue = "Missed Pickup";

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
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

// Auto-fill reporter details if signed in
const session = loadJSON(SESSION_KEY, null);
if (session) {
  if (session.name) document.getElementById("gbName").value = session.name;
  if (session.phone || session.email) {
    document.getElementById("gbContact").value = session.phone || session.email;
  }
}

// Issue chip selector
document.getElementById("gbChips").addEventListener("click", e => {
  const btn = e.target.closest(".type-chip");
  if (!btn) return;
  document.querySelectorAll(".type-chip").forEach(c => c.classList.remove("active"));
  btn.classList.add("active");
  selectedIssue = btn.dataset.issue;
});

// Submit garbage complaint
document.getElementById("gbForm").addEventListener("submit", e => {
  e.preventDefault();
  const errEl = document.getElementById("gbError");
  const location = document.getElementById("gbLocation").value.trim();
  const wasteType = document.getElementById("gbWasteType").value;
  const lastDate = document.getElementById("gbLastDate").value;
  const notes = document.getElementById("gbNotes").value.trim();
  const name = document.getElementById("gbName").value.trim();
  const contact = document.getElementById("gbContact").value.trim();

  if (!location || !name || !contact) {
    errEl.textContent = "Please fill in Location, Name, and Contact.";
    errEl.hidden = false;
    return;
  }
  errEl.hidden = true;

  const priority = selectedIssue === "Hazardous Waste" ? "Critical" :
                   selectedIssue === "Illegal Dumping" ? "High" : "Normal";

  const refId = `CIV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const newCase = {
    id: refId,
    categoryId: "sanitation",
    categoryName: "Garbage & Waste",
    department: "Solid Waste Management",
    sla: "24 hours",
    title: `${selectedIssue} — ${wasteType}`,
    location,
    wasteType,
    lastMissedDate: lastDate || null,
    priority,
    description: notes || `${selectedIssue} (${wasteType}) reported at ${location}.`,
    reporterName: name,
    contact,
    statusIndex: 0,
    createdAt: new Date().toISOString()
  };

  const cases = loadJSON(STORAGE_CASES_KEY, []);
  cases.unshift(newCase);
  saveJSON(STORAGE_CASES_KEY, cases);

  e.target.reset();
  renderGarbageList();
  showToast(`Submitted ${refId}`);
});

// Render garbage complaints only
function renderGarbageList() {
  const all = loadJSON(STORAGE_CASES_KEY, []);
  const items = all.filter(c =>
    c.categoryName === "Garbage & Waste" || c.categoryId === "sanitation"
  );

  document.getElementById("gbCount").textContent = `${items.length} ${items.length === 1 ? "report" : "reports"}`;
  const list = document.getElementById("gbList");

  if (!items.length) {
    list.innerHTML = `<div class="empty-state">No garbage complaints yet. Submit one using the form.</div>`;
    return;
  }

  list.innerHTML = items.map(c => {
    const status = STATUS_FLOW[c.statusIndex] || "Submitted";
    const dateStr = new Date(c.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const canAdvance = c.statusIndex < STATUS_FLOW.length - 1;
    return `
      <article class="gb-item">
        <div class="gb-top">
          <span class="gb-id">${c.id}</span>
          <span class="status-pill status-${c.statusIndex}">${status}</span>
        </div>
        <h3>${c.title}</h3>
        <p class="gb-meta">${c.location} • ${dateStr} • Priority: ${c.priority}</p>
        <div class="gb-actions">
          ${canAdvance
            ? `<button type="button" class="link-btn" data-adv="${c.id}">Advance status →</button>`
            : `<span style="color: var(--green); font-weight: 600;">Resolved</span>`}
          <button type="button" class="link-btn" style="color: var(--danger);" data-del="${c.id}">Delete</button>
        </div>
      </article>
    `;
  }).join("");

  list.querySelectorAll("[data-adv]").forEach(btn => {
    btn.addEventListener("click", () => {
      const updated = loadJSON(STORAGE_CASES_KEY, []).map(c => {
        if (c.id === btn.dataset.adv && c.statusIndex < STATUS_FLOW.length - 1) {
          c.statusIndex += 1;
        }
        return c;
      });
      saveJSON(STORAGE_CASES_KEY, updated);
      renderGarbageList();
      showToast("Status updated");
    });
  });

  list.querySelectorAll("[data-del]").forEach(btn => {
    btn.addEventListener("click", () => {
      const updated = loadJSON(STORAGE_CASES_KEY, []).filter(c => c.id !== btn.dataset.del);
      saveJSON(STORAGE_CASES_KEY, updated);
      renderGarbageList();
      showToast("Report deleted");
    });
  });
}

renderGarbageList();
