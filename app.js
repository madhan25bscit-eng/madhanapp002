const STORAGE_CASES_KEY = "civicpulse_cases_v1";
const STORAGE_DRAFT_KEY = "civicpulse_draft_v1";
const STORAGE_CHECKS_KEY = "civicpulse_checks_v1";

const STATUS_FLOW = ["Submitted", "In Review", "Assigned", "Resolved"];

const CATEGORIES = [
  {
    id: "roads",
    name: "Roads & Potholes",
    group: "infrastructure",
    icon: "🛣️",
    department: "Public Works Department",
    sla: "3–5 business days",
    helpline: "1800-110-401",
    summary: "Report potholes, cracked pavement, missing manhole covers, or damaged speed bumps.",
    requirements: [
      "Exact street name or nearest landmark",
      "Approximate size / depth of the pothole",
      "Clear daytime photo (recommended)"
    ],
    nextSteps: "A road inspector verifies the site within 48 hours and schedules a patch crew."
  },
  {
    id: "streetlights",
    name: "Streetlights",
    group: "safety",
    icon: "💡",
    department: "Electrical Maintenance",
    sla: "24–48 hours",
    helpline: "1800-110-402",
    summary: "Non-functional, flickering, or damaged public street and park lighting.",
    requirements: [
      "Pole number (if visible on the post)",
      "Exact street corner or house landmark",
      "Whether a single light or entire row is out"
    ],
    nextSteps: "Line technicians are dispatched to test the relay and replace faulty fixtures."
  },
  {
    id: "water",
    name: "Water Supply",
    group: "utilities",
    icon: "💧",
    department: "Water & Sewerage Board",
    sla: "24 hours",
    helpline: "1800-110-403",
    summary: "Pipeline leaks, low water pressure, contaminated supply, or broken valves.",
    requirements: [
      "Ward number or building address",
      "Time when the issue started",
      "Note if water is discolored or leaking onto the road"
    ],
    nextSteps: "Urgent leaks are prioritized immediately to prevent wastage and road damage."
  },
  {
    id: "sanitation",
    name: "Garbage & Waste",
    group: "sanitation",
    icon: "🗑️",
    department: "Solid Waste Management",
    sla: "24 hours",
    helpline: "1800-110-404",
    summary: "Missed garbage collection, overflowing bins, or illegal dumping spots.",
    requirements: [
      "Location of bin or dumping site",
      "Type of waste (household, construction, hazardous)",
      "Date of last missed pickup"
    ],
    nextSteps: "The ward sanitation supervisor assigns a collection vehicle for same-day or next-day pickup."
  },
  {
    id: "drainage",
    name: "Drainage & Flooding",
    group: "utilities",
    icon: "🌧️",
    department: "Stormwater Drainage Dept.",
    sla: "24–72 hours",
    helpline: "1800-110-405",
    summary: "Blocked drains, sewage overflow, or stagnant rainwater on public roads.",
    requirements: [
      "Street name and affected stretch",
      "Whether water is entering homes or blocking traffic",
      "Photo showing waterlogging level (if safe)"
    ],
    nextSteps: "Jetting and desilting crew is scheduled; severe flooding triggers emergency pumping."
  },
  {
    id: "noise",
    name: "Noise Pollution",
    group: "safety",
    icon: "🔊",
    department: "Municipal Enforcement",
    sla: "12–24 hours",
    helpline: "1800-110-406",
    summary: "Late-night construction, loud speakers, or commercial noise beyond allowed hours.",
    requirements: [
      "Source location and type of noise",
      "Date and time of disturbance",
      "Frequency (one-time or recurring)"
    ],
    nextSteps: "Field officers issue a warning or notice under local noise-control guidelines."
  },
  {
    id: "parks",
    name: "Parks & Trees",
    group: "sanitation",
    icon: "🌳",
    department: "Horticulture Department",
    sla: "3–7 business days",
    helpline: "1800-110-407",
    summary: "Fallen branches, overgrown trees blocking signs, or broken park equipment.",
    requirements: [
      "Park name or nearest street pole",
      "Specify if a branch poses an immediate hazard",
      "Description of damaged equipment"
    ],
    nextSteps: "Hazardous fallen limbs are cleared within 24 hours; routine pruning is scheduled weekly."
  },
  {
    id: "traffic",
    name: "Traffic Signals",
    group: "infrastructure",
    icon: "🚦",
    department: "Traffic Engineering Cell",
    sla: "12–24 hours",
    helpline: "1800-110-408",
    summary: "Malfunctioning signals, faded zebra crossings, or missing road signs.",
    requirements: [
      "Junction / intersection name",
      "Direction of traffic affected",
      "Whether lights are stuck, dark, or flashing"
    ],
    nextSteps: "Traffic control center switches to manual timing if needed and sends a signal technician."
  }
];

let currentFilter = "all";
let currentSearch = "";
let activeModalCat = null;

// Storage helpers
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
    // ignore storage quota errors
  }
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.hidden = true; }, 2600);
}

// Navigation
function switchView(viewName) {
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach(n => n.classList.remove("active"));
  const target = document.getElementById(`view-${viewName}`);
  const navBtn = document.querySelector(`.nav-item[data-view="${viewName}"]`);
  if (target) target.classList.add("active");
  if (navBtn) navBtn.classList.add("active");
  if (viewName === "cases") renderCases();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-item").forEach(btn => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

document.getElementById("btnSavedInfo").addEventListener("click", () => switchView("cases"));

// Render Discover Grid
function renderCategories() {
  const grid = document.getElementById("categoryGrid");
  const q = currentSearch.trim().toLowerCase();
  const filtered = CATEGORIES.filter(c => {
    const matchGroup = currentFilter === "all" || c.group === currentFilter;
    const matchQuery = !q ||
      c.name.toLowerCase().includes(q) ||
      c.summary.toLowerCase().includes(q) ||
      c.department.toLowerCase().includes(q);
    return matchGroup && matchQuery;
  });

  document.getElementById("categoryCount").textContent = `${filtered.length} ${filtered.length === 1 ? "issue" : "issues"}`;

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;"><h4>No matching issues</h4><p>Try a different keyword or select "All".</p></div>`;
    return;
  }

  grid.innerHTML = filtered.map(c => `
    <button type="button" class="cat-card" data-id="${c.id}">
      <div class="cat-icon" aria-hidden="true">${c.icon}</div>
      <h4>${c.name}</h4>
      <p>${c.summary}</p>
      <span class="cat-meta">SLA: ${c.sla}</span>
    </button>
  `).join("");

  grid.querySelectorAll(".cat-card").forEach(card => {
    card.addEventListener("click", () => openDetailModal(card.dataset.id));
  });
}

document.getElementById("searchInput").addEventListener("input", e => {
  currentSearch = e.target.value;
  renderCategories();
});

document.getElementById("filterChips").addEventListener("click", e => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
  chip.classList.add("active");
  currentFilter = chip.dataset.filter;
  renderCategories();
});

// Detail Modal with saved checklist progress
function openDetailModal(catId) {
  const cat = CATEGORIES.find(c => c.id === catId);
  if (!cat) return;
  activeModalCat = cat;

  const savedChecks = loadJSON(STORAGE_CHECKS_KEY, {});
  const catChecks = savedChecks[cat.id] || {};

  document.getElementById("modalDept").textContent = cat.department;
  document.getElementById("modalTitle").textContent = `${cat.icon} ${cat.name}`;
  document.getElementById("modalBody").innerHTML = `
    <div class="modal-section">
      <p class="muted">${cat.summary}</p>
    </div>
    <div class="modal-section">
      <h4>Requirements Checklist (saved automatically)</h4>
      ${cat.requirements.map((req, idx) => `
        <label class="check-item">
          <input type="checkbox" data-cat="${cat.id}" data-idx="${idx}" ${catChecks[idx] ? "checked" : ""} />
          <span>${req}</span>
        </label>
      `).join("")}
    </div>
    <div class="modal-section">
      <h4>What Happens Next</h4>
      <p class="muted">${cat.nextSteps}</p>
    </div>
    <div class="modal-section">
      <h4>Resolution Target &amp; Helpline</h4>
      <p class="muted"><strong>SLA:</strong> ${cat.sla} &nbsp;•&nbsp; <strong>Helpline:</strong> ${cat.helpline}</p>
    </div>
  `;

  document.querySelectorAll('#modalBody input[type="checkbox"]').forEach(cb => {
    cb.addEventListener("change", () => {
      const store = loadJSON(STORAGE_CHECKS_KEY, {});
      store[cb.dataset.cat] = store[cb.dataset.cat] || {};
      store[cb.dataset.cat][cb.dataset.idx] = cb.checked;
      saveJSON(STORAGE_CHECKS_KEY, store);
    });
  });

  document.getElementById("detailModal").hidden = false;
}

function closeDetailModal() {
  document.getElementById("detailModal").hidden = true;
}

document.getElementById("btnCloseModal").addEventListener("click", closeDetailModal);
document.getElementById("detailModal").addEventListener("click", e => {
  if (e.target.id === "detailModal") closeDetailModal();
});

document.getElementById("btnFileThis").addEventListener("click", () => {
  if (activeModalCat) {
    document.getElementById("fCategory").value = activeModalCat.id;
    updateFormReqPreview();
    saveDraft();
  }
  closeDetailModal();
  switchView("register");
});

// Guide Accordion
function renderGuide() {
  const container = document.getElementById("guideAccordion");
  container.innerHTML = CATEGORIES.map(c => `
    <details class="acc-item">
      <summary>
        <span>${c.icon} ${c.name}</span>
        <span class="muted">${c.sla}</span>
      </summary>
      <div class="acc-body">
        <p><strong>Department:</strong> ${c.department} (Helpline: ${c.helpline})</p>
        <ul>${c.requirements.map(r => `<li>${r}</li>`).join("")}</ul>
        <p><strong>Next step:</strong> ${c.nextSteps}</p>
      </div>
    </details>
  `).join("");
}

// Form & Draft Auto-save
const fCategory = document.getElementById("fCategory");
const formFields = ["fCategory", "fTitle", "fLocation", "fPriority", "fWard", "fDescription", "fName", "fContact"];

function populateCategorySelect() {
  CATEGORIES.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = `${c.icon} ${c.name} — ${c.department}`;
    fCategory.appendChild(opt);
  });
}

function updateFormReqPreview() {
  const box = document.getElementById("formReqPreview");
  const list = document.getElementById("formReqList");
  const cat = CATEGORIES.find(c => c.id === fCategory.value);
  if (!cat) {
    box.hidden = true;
    return;
  }
  list.innerHTML = cat.requirements.map(r => `<li>${r}</li>`).join("");
  box.hidden = false;
}

fCategory.addEventListener("change", () => {
  updateFormReqPreview();
  saveDraft();
});

formFields.forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener("input", saveDraft);
});

function saveDraft() {
  const draft = {};
  let hasContent = false;
  formFields.forEach(id => {
    const val = document.getElementById(id).value;
    draft[id] = val;
    if (val && id !== "fPriority") hasContent = true;
  });
  if (hasContent) {
    saveJSON(STORAGE_DRAFT_KEY, draft);
  }
}

function restoreDraft() {
  const draft = loadJSON(STORAGE_DRAFT_KEY, null);
  if (!draft) return;
  let restored = false;
  formFields.forEach(id => {
    if (draft[id]) {
      document.getElementById(id).value = draft[id];
      if (id !== "fPriority") restored = true;
    }
  });
  if (restored) {
    document.getElementById("draftBanner").hidden = false;
    updateFormReqPreview();
  }
}

document.getElementById("btnClearDraft").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_DRAFT_KEY);
  document.getElementById("complaintForm").reset();
  document.getElementById("formReqPreview").hidden = true;
  document.getElementById("draftBanner").hidden = true;
  document.getElementById("fileLabel").textContent = "Tap to attach a photo (JPEG/PNG)";
  showToast("Draft cleared");
});

document.getElementById("btnUseSampleLoc").addEventListener("click", () => {
  document.getElementById("fLocation").value = "Near Oakwood Library, Main St & 4th Ave";
  document.getElementById("fWard").value = "Ward 12";
  saveDraft();
});

document.getElementById("fPhoto").addEventListener("change", e => {
  const file = e.target.files[0];
  document.getElementById("fileLabel").textContent = file ? `Attached: ${file.name}` : "Tap to attach a photo (JPEG/PNG)";
});

// Submit Complaint
document.getElementById("complaintForm").addEventListener("submit", e => {
  e.preventDefault();
  const errEl = document.getElementById("formError");
  const catId = fCategory.value;
  const title = document.getElementById("fTitle").value.trim();
  const location = document.getElementById("fLocation").value.trim();
  const description = document.getElementById("fDescription").value.trim();
  const name = document.getElementById("fName").value.trim();
  const contact = document.getElementById("fContact").value.trim();

  if (!catId || !title || !location || !description || !name || !contact) {
    errEl.textContent = "Please fill in all required fields marked with *.";
    errEl.hidden = false;
    return;
  }
  errEl.hidden = true;

  const cat = CATEGORIES.find(c => c.id === catId);
  const refId = `CIV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const photoFile = document.getElementById("fPhoto").files[0];

  const newCase = {
    id: refId,
    categoryId: catId,
    categoryName: cat ? cat.name : "Civic Issue",
    department: cat ? cat.department : "Municipal Office",
    sla: cat ? cat.sla : "3–5 days",
    title,
    location,
    ward: document.getElementById("fWard").value.trim() || "General",
    priority: document.getElementById("fPriority").value,
    description,
    reporterName: name,
    contact,
    photoName: photoFile ? photoFile.name : null,
    statusIndex: 0,
    createdAt: new Date().toISOString()
  };

  const cases = loadJSON(STORAGE_CASES_KEY, []);
  cases.unshift(newCase);
  saveJSON(STORAGE_CASES_KEY, cases);
  localStorage.removeItem(STORAGE_DRAFT_KEY);

  document.getElementById("complaintForm").reset();
  document.getElementById("formReqPreview").hidden = true;
  document.getElementById("draftBanner").hidden = true;
  document.getElementById("fileLabel").textContent = "Tap to attach a photo (JPEG/PNG)";

  updateCounts();
  showToast(`Submitted! Ref: ${refId}`);
  switchView("cases");
});

// Cases View
function updateCounts() {
  const cases = loadJSON(STORAGE_CASES_KEY, []);
  document.getElementById("statActive").textContent = cases.length;
  const dot = document.getElementById("notifCount");
  if (cases.length > 0) {
    dot.textContent = cases.length;
    dot.hidden = false;
  } else {
    dot.hidden = true;
  }
}

function renderCases() {
  const cases = loadJSON(STORAGE_CASES_KEY, []);
  const list = document.getElementById("casesList");

  const resolved = cases.filter(c => c.statusIndex >= 3).length;
  document.getElementById("caseTotal").textContent = cases.length;
  document.getElementById("caseOpen").textContent = cases.length - resolved;
  document.getElementById("caseResolved").textContent = resolved;

  if (!cases.length) {
    list.innerHTML = `
      <div class="empty-state">
        <h4>No complaints yet</h4>
        <p>Discover an issue category and register your first civic complaint to track its progress here.</p>
        <button class="btn-primary" onclick="switchView('discover')">Explore Categories</button>
      </div>
    `;
    return;
  }

  list.innerHTML = cases.map(c => {
    const status = STATUS_FLOW[c.statusIndex] || "Submitted";
    const dateStr = new Date(c.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const bars = STATUS_FLOW.map((_, i) => `<div class="progress-step ${i <= c.statusIndex ? "done" : ""}"></div>`).join("");
    const canAdvance = c.statusIndex < STATUS_FLOW.length - 1;

    return `
      <article class="case-card">
        <div class="case-top">
          <span class="case-id">${c.id}</span>
          <span class="status-pill status-${status}">${status}</span>
        </div>
        <h4>${c.title}</h4>
        <p class="case-meta">${c.categoryName} • ${c.location} • ${dateStr} • Priority: ${c.priority}</p>
        <div class="progress-track" aria-label="Complaint progress">${bars}</div>
        <div class="case-actions">
          ${canAdvance
            ? `<button type="button" class="link-btn" data-advance="${c.id}">Advance status →</button>`
            : `<span class="muted" style="color: var(--success); font-weight: 600;">Completed</span>`}
          <button type="button" class="link-btn" style="color: var(--danger);" data-delete="${c.id}">Delete</button>
        </div>
      </article>
    `;
  }).join("");

  list.querySelectorAll("[data-advance]").forEach(btn => {
    btn.addEventListener("click", () => {
      const updated = loadJSON(STORAGE_CASES_KEY, []).map(c => {
        if (c.id === btn.dataset.advance && c.statusIndex < STATUS_FLOW.length - 1) {
          c.statusIndex += 1;
        }
        return c;
      });
      saveJSON(STORAGE_CASES_KEY, updated);
      renderCases();
      showToast("Status updated");
    });
  });

  list.querySelectorAll("[data-delete]").forEach(btn => {
    btn.addEventListener("click", () => {
      const updated = loadJSON(STORAGE_CASES_KEY, []).filter(c => c.id !== btn.dataset.delete);
      saveJSON(STORAGE_CASES_KEY, updated);
      updateCounts();
      renderCases();
      showToast("Complaint removed");
    });
  });
}

// Init
populateCategorySelect();
renderCategories();
renderGuide();
restoreDraft();
updateCounts();
