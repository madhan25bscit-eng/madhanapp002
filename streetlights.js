const STORAGE_CASES_KEY = "civicpulse_cases_v1";
const SESSION_KEY = "civicpulse_session_v1";
const STATUS_FLOW = ["Submitted", "In Review", "Assigned", "Resolved"];

let selectedFault = "Light Not Working";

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
  if (session.name) document.getElementById("slName").value = session.name;
  if (session.phone || session.email) {
    document.getElementById("slContact").value = session.phone || session.email;
  }
}

// Fault chip selector
document.getElementById("faultChips").addEventListener("click", e => {
  const btn = e.target.closest(".fault-chip");
  if (!btn) return;
  document.querySelectorAll(".fault-chip").forEach(c => c.classList.remove("active"));
  btn.classList.add("active");
  selectedFault = btn.dataset.fault;
});

// Submit streetlight complaint
document.getElementById("slForm").addEventListener("submit", e => {
  e.preventDefault();
  const errEl = document.getElementById("slError");
  const pole = document.getElementById("slPole").value.trim();
  const location = document.getElementById("slLocation").value.trim();
  const notes = document.getElementById("slNotes").value.trim();
  const name = document.getElementById("slName").value.trim();
  const contact = document.getElementById("slContact").value.trim();

  if (!pole || !location || !name || !contact) {
    errEl.textContent = "Please fill in Pole Number, Location, Name, and Contact.";
    errEl.hidden = false;
    return;
  }
  errEl.hidden = true;

  const refId = `CIV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const newCase = {
    id: refId,
    categoryId: "streetlights",
    categoryName: "Streetlights",
    department: "Electrical Maintenance",
    sla: "24–48 hours",
    title: `${selectedFault} (Pole ${pole})`,
    location,
    poleNumber: pole,
    faultType: selectedFault,
    priority: document.getElementById("slPriority").value,
    description: notes || `${selectedFault} reported at pole ${pole}.`,
    reporterName: name,
    contact,
    statusIndex: 0,
    createdAt: new Date().toISOString()
  };

  const cases = loadJSON(STORAGE_CASES_KEY, []);
  cases.unshift(newCase);
  saveJSON(STORAGE_CASES_KEY, cases);

  e.target.reset();
  renderStreetlightList();
  showToast(`Submitted ${refId}`);
});

// Render streetlight complaints only
function renderStreetlightList() {
  const all = loadJSON(STORAGE_CASES_KEY, []);
  const items = all.filter(c =>
    c.categoryName === "Streetlights" || c.categoryId === "streetlights"
  );

  document.getElementById("slCount").textContent = `${items.length} ${items.length === 1 ? "report" : "reports"}`;
  const list = document.getElementById("slList");

  if (!items.length) {
    list.innerHTML = `<div class="empty-state">No streetlight complaints yet. Submit a report using the form.</div>`;
    return;
  }

  list.innerHTML = items.map(c => {
    const status = STATUS_FLOW[c.statusIndex] || "Submitted";
    const dateStr = new Date(c.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const canAdvance = c.statusIndex < STATUS_FLOW.length - 1;
    return `
      <article class="sl-item">
        <div class="sl-top">
          <span class="sl-id">${c.id}</span>
          <span class="status-pill status-${c.statusIndex}">${status}</span>
        </div>
        <h3>${c.title}</h3>
        <p class="sl-meta">${c.location} • ${dateStr} • Priority: ${c.priority}</p>
        <div class="sl-actions">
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
      renderStreetlightList();
      showToast("Status updated");
    });
  });

  list.querySelectorAll("[data-del]").forEach(btn => {
    btn.addEventListener("click", () => {
      const updated = loadJSON(STORAGE_CASES_KEY, []).filter(c => c.id !== btn.dataset.del);
      saveJSON(STORAGE_CASES_KEY, updated);
      renderStreetlightList();
      showToast("Report deleted");
    });
  });
}

renderStreetlightList();
