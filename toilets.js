const STORAGE_CASES_KEY = "civicpulse_cases_v1";
const SESSION_KEY = "civicpulse_session_v1";
const STATUS_FLOW = ["Submitted", "In Review", "Assigned", "Resolved"];

let selectedIssue = "Unclean / Poor Hygiene";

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
  if (session.name) document.getElementById("tlName").value = session.name;
  if (session.phone || session.email) {
    document.getElementById("tlContact").value = session.phone || session.email;
  }
}

// Issue chip selector
document.getElementById("tlChips").addEventListener("click", e => {
  const btn = e.target.closest(".type-chip");
  if (!btn) return;
  document.querySelectorAll(".type-chip").forEach(c => c.classList.remove("active"));
  btn.classList.add("active");
  selectedIssue = btn.dataset.issue;
});

// Submit public toilet complaint
document.getElementById("tlForm").addEventListener("submit", e => {
  e.preventDefault();
  const errEl = document.getElementById("tlError");
  const location = document.getElementById("tlLocation").value.trim();
  const facility = document.getElementById("tlFacility").value;
  const section = document.getElementById("tlSection").value;
  const notes = document.getElementById("tlNotes").value.trim();
  const name = document.getElementById("tlName").value.trim();
  const contact = document.getElementById("tlContact").value.trim();

  if (!location || !name || !contact) {
    errEl.textContent = "Please fill in Location, Name, and Contact.";
    errEl.hidden = false;
    return;
  }
  errEl.hidden = true;

  const priority = selectedIssue === "Lighting / Safety" ? "Critical" :
                   selectedIssue === "No Water Supply" || selectedIssue === "Blocked Drain" ? "High" : "Normal";

  const refId = `CIV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const newCase = {
    id: refId,
    categoryId: "toilets",
    categoryName: "Public Toilets",
    department: "Public Sanitation Dept.",
    sla: "12–24 hours",
    title: `${selectedIssue} (${facility})`,
    location,
    facilityType: facility,
    section,
    priority,
    description: notes || `${selectedIssue} reported at ${facility}, ${location} (${section}).`,
    reporterName: name,
    contact,
    statusIndex: 0,
    createdAt: new Date().toISOString()
  };

  const cases = loadJSON(STORAGE_CASES_KEY, []);
  cases.unshift(newCase);
  saveJSON(STORAGE_CASES_KEY, cases);

  e.target.reset();
  renderToiletList();
  showToast(`Submitted ${refId}`);
});

// Render public toilet complaints only
function renderToiletList() {
  const all = loadJSON(STORAGE_CASES_KEY, []);
  const items = all.filter(c =>
    c.categoryName === "Public Toilets" || c.categoryId === "toilets"
  );

  document.getElementById("tlCount").textContent = `${items.length} ${items.length === 1 ? "report" : "reports"}`;
  const list = document.getElementById("tlList");

  if (!items.length) {
    list.innerHTML = `<div class="empty-state">No public toilet complaints yet. Submit one using the form.</div>`;
    return;
  }

  list.innerHTML = items.map(c => {
    const status = STATUS_FLOW[c.statusIndex] || "Submitted";
    const dateStr = new Date(c.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const canAdvance = c.statusIndex < STATUS_FLOW.length - 1;
    return `
      <article class="tl-item">
        <div class="tl-top">
          <span class="tl-id">${c.id}</span>
          <span class="status-pill status-${c.statusIndex}">${status}</span>
        </div>
        <h3>${c.title}</h3>
        <p class="tl-meta">${c.location} • ${dateStr} • Priority: ${c.priority}</p>
        <div class="tl-actions">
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
      renderToiletList();
      showToast("Status updated");
    });
  });

  list.querySelectorAll("[data-del]").forEach(btn => {
    btn.addEventListener("click", () => {
      const updated = loadJSON(STORAGE_CASES_KEY, []).filter(c => c.id !== btn.dataset.del);
      saveJSON(STORAGE_CASES_KEY, updated);
      renderToiletList();
      showToast("Report deleted");
    });
  });
}

renderToiletList();
