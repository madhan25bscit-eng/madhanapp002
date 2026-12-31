const STORAGE_CASES_KEY = "civicpulse_cases_v1";
const SESSION_KEY = "civicpulse_session_v1";
const STATUS_FLOW = ["Submitted", "In Review", "Assigned", "Resolved"];

let selectedType = "Pothole";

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
  if (session.name) document.getElementById("rdName").value = session.name;
  if (session.phone || session.email) {
    document.getElementById("rdContact").value = session.phone || session.email;
  }
}

// Damage type chip selector
document.getElementById("typeChips").addEventListener("click", e => {
  const btn = e.target.closest(".type-chip");
  if (!btn) return;
  document.querySelectorAll(".type-chip").forEach(c => c.classList.remove("active"));
  btn.classList.add("active");
  selectedType = btn.dataset.type;
});

// Submit road damage complaint
document.getElementById("rdForm").addEventListener("submit", e => {
  e.preventDefault();
  const errEl = document.getElementById("rdError");
  const location = document.getElementById("rdLocation").value.trim();
  const size = document.getElementById("rdSize").value.trim();
  const notes = document.getElementById("rdNotes").value.trim();
  const name = document.getElementById("rdName").value.trim();
  const contact = document.getElementById("rdContact").value.trim();

  if (!location || !name || !contact) {
    errEl.textContent = "Please fill in Road Name / Landmark, Name, and Contact.";
    errEl.hidden = false;
    return;
  }
  errEl.hidden = true;

  const refId = `CIV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const newCase = {
    id: refId,
    categoryId: "roads",
    categoryName: "Roads & Potholes",
    department: "Public Works Department",
    sla: "3–5 business days",
    title: size ? `${selectedType} (${size})` : selectedType,
    location,
    damageType: selectedType,
    size: size || null,
    priority: document.getElementById("rdSeverity").value,
    description: notes || `${selectedType} reported at ${location}.`,
    reporterName: name,
    contact,
    statusIndex: 0,
    createdAt: new Date().toISOString()
  };

  const cases = loadJSON(STORAGE_CASES_KEY, []);
  cases.unshift(newCase);
  saveJSON(STORAGE_CASES_KEY, cases);

  e.target.reset();
  renderRoadList();
  showToast(`Submitted ${refId}`);
});

// Render road damage complaints only
function renderRoadList() {
  const all = loadJSON(STORAGE_CASES_KEY, []);
  const items = all.filter(c =>
    c.categoryName === "Roads & Potholes" || c.categoryId === "roads"
  );

  document.getElementById("rdCount").textContent = `${items.length} ${items.length === 1 ? "report" : "reports"}`;
  const list = document.getElementById("rdList");

  if (!items.length) {
    list.innerHTML = `<div class="empty-state">No road damage reports yet. Submit one using the form.</div>`;
    return;
  }

  list.innerHTML = items.map(c => {
    const status = STATUS_FLOW[c.statusIndex] || "Submitted";
    const dateStr = new Date(c.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const canAdvance = c.statusIndex < STATUS_FLOW.length - 1;
    return `
      <article class="rd-item">
        <div class="rd-top">
          <span class="rd-id">${c.id}</span>
          <span class="status-pill status-${c.statusIndex}">${status}</span>
        </div>
        <h3>${c.title}</h3>
        <p class="rd-meta">${c.location} • ${dateStr} • Priority: ${c.priority}</p>
        <div class="rd-actions">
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
      const updated = loadJSON(STORAGE_CASES_KEY, []).map(c => {
        if (c.id === btn.dataset.adv && c.statusIndex < STATUS_FLOW.length - 1) {
          c.statusIndex += 1;
        }
        return c;
      });
      saveJSON(STORAGE_CASES_KEY, updated);
      renderRoadList();
      showToast("Status updated");
    });
  });

  list.querySelectorAll("[data-del]").forEach(btn => {
    btn.addEventListener("click", () => {
      const updated = loadJSON(STORAGE_CASES_KEY, []).filter(c => c.id !== btn.dataset.del);
      saveJSON(STORAGE_CASES_KEY, updated);
      renderRoadList();
      showToast("Report deleted");
    });
  });
}

renderRoadList();
