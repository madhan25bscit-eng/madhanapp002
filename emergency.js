const STORAGE_CASES_KEY = "civicpulse_cases_v1";
const SESSION_KEY = "civicpulse_session_v1";
const STATUS_FLOW = ["Submitted", "In Review", "Assigned", "Resolved"];

let selectedIssue = "Exposed Live Wire";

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

const session = loadJSON(SESSION_KEY, null);
if (session) {
  if (session.name) document.getElementById("emName").value = session.name;
  if (session.phone) document.getElementById("emContact").value = session.phone;
}

document.getElementById("emChips").addEventListener("click", e => {
  const btn = e.target.closest(".type-chip");
  if (!btn) return;
  document.querySelectorAll(".type-chip").forEach(c => c.classList.remove("active"));
  btn.classList.add("active");
  selectedIssue = btn.dataset.issue;
});

document.getElementById("emForm").addEventListener("submit", e => {
  e.preventDefault();
  const errEl = document.getElementById("emError");
  const location = document.getElementById("emLocation").value.trim();
  const notes = document.getElementById("emNotes").value.trim();
  const name = document.getElementById("emName").value.trim();
  const contact = document.getElementById("emContact").value.trim();

  if (!location || !notes || !name || !contact) {
    errEl.textContent = "Please complete all required emergency fields.";
    errEl.hidden = false;
    return;
  }
  errEl.hidden = true;

  const refId = `SOS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const newCase = {
    id: refId,
    categoryId: "emergency",
    categoryName: "Emergency Hazard",
    department: "Municipal Emergency Response",
    sla: "Immediate",
    title: selectedIssue,
    location,
    priority: "Critical",
    description: notes,
    reporterName: name,
    contact,
    statusIndex: 0,
    createdAt: new Date().toISOString()
  };

  const cases = loadJSON(STORAGE_CASES_KEY, []);
  cases.unshift(newCase);
  saveJSON(STORAGE_CASES_KEY, cases);

  e.target.reset();
  renderEmergencyList();
  showToast(`Critical alert sent: ${refId}`);
});

function renderEmergencyList() {
  const items = loadJSON(STORAGE_CASES_KEY, []).filter(
    c => c.priority === "Critical" || c.categoryId === "emergency"
  );

  document.getElementById("emCount").textContent = `${items.length} active ${items.length === 1 ? "emergency" : "emergencies"}`;
  const list = document.getElementById("emList");

  if (!items.length) {
    list.innerHTML = `<div class="empty-state">No critical emergency complaints right now.</div>`;
    return;
  }

  list.innerHTML = items.map(c => {
    const status = STATUS_FLOW[c.statusIndex] || "Submitted";
    const canAdvance = c.statusIndex < STATUS_FLOW.length - 1;
    return `
      <article class="em-item">
        <div class="em-top">
          <span class="em-id">${c.id}</span>
          <span class="status-pill status-${c.statusIndex}">${status}</span>
        </div>
        <h3>${c.title}</h3>
        <p class="em-meta">${c.location} • ${c.description}</p>
        <div class="em-actions">
          ${canAdvance
            ? `<button type="button" class="link-btn" data-adv="${c.id}">Advance status →</button>`
            : `<span style="color: var(--success); font-weight: 600;">Resolved</span>`}
          <button type="button" class="link-btn" style="color: var(--danger);" data-del="${c.id}">Delete</button>
        </div>
      </article>
    `;
  }).join("");

  list.querySelectorAll("[data-adv]").forEach(btn => {
    btn.addEventListener("click", () => {
      const updated = loadJSON(STORAGE_CASES_KEY, []).map(c =>
        c.id === btn.dataset.adv && c.statusIndex < STATUS_FLOW.length - 1
          ? { ...c, statusIndex: c.statusIndex + 1 }
          : c
      );
      saveJSON(STORAGE_CASES_KEY, updated);
      renderEmergencyList();
      showToast("Status updated");
    });
  });

  list.querySelectorAll("[data-del]").forEach(btn => {
    btn.addEventListener("click", () => {
      saveJSON(STORAGE_CASES_KEY, loadJSON(STORAGE_CASES_KEY, []).filter(c => c.id !== btn.dataset.del));
      renderEmergencyList();
      showToast("Report deleted");
    });
  });
}

renderEmergencyList();
