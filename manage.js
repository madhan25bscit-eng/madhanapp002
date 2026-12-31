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

let selectedId = null;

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

function renderQueue() {
  const q = document.getElementById("mgSearch").value.trim().toLowerCase();
  const f = document.getElementById("mgFilter").value;
  const cases = loadCases().filter(c => {
    const matchQ = !q ||
      (c.id || "").toLowerCase().includes(q) ||
      (c.title || "").toLowerCase().includes(q);
    const matchF = f === "all" || String(c.statusIndex || 0) === f;
    return matchQ && matchF;
  });

  const list = document.getElementById("mgList");
  if (!cases.length) {
    list.innerHTML = `<div class="empty-state">No complaints in queue.</div>`;
    return;
  }

  list.innerHTML = cases.map(c => {
    const idx = c.statusIndex || 0;
    return `
      <button type="button" class="q-item ${c.id === selectedId ? "active" : ""}" data-id="${c.id}">
        <div class="q-top">
          <span class="ref-id">${c.id}</span>
          <span class="status-pill status-${idx}">${STATUS_FLOW[idx]}</span>
        </div>
        <strong>${c.title}</strong>
        <span class="muted">${c.categoryName || "Civic Issue"} • ${c.priority || "Normal"}</span>
      </button>
    `;
  }).join("");

  list.querySelectorAll(".q-item").forEach(btn => {
    btn.addEventListener("click", () => {
      selectedId = btn.dataset.id;
      renderQueue();
      renderInspector();
    });
  });
}

function renderInspector() {
  const panel = document.getElementById("mgInspector");
  const c = loadCases().find(x => x.id === selectedId);
  if (!c) {
    panel.innerHTML = `<div class="empty-state">Select a complaint from the queue to manage its assignment, status, and notes.</div>`;
    return;
  }

  const idx = c.statusIndex || 0;
  const notes = Array.isArray(c.adminNotes) ? c.adminNotes : [];
  const deptOpts = DEPARTMENTS.map(d => `<option value="${d}" ${(c.department || "") === d ? "selected" : ""}>${d}</option>`).join("");
  const stOpts = STATUS_FLOW.map((label, i) => `<option value="${i}" ${idx === i ? "selected" : ""}>${label}</option>`).join("");

  panel.innerHTML = `
    <div class="insp-head">
      <div>
        <span class="ref-id">${c.id}</span>
        <h2>${c.title}</h2>
        <p class="muted">${c.location || "—"} • Reporter: ${c.reporterName || "Citizen"} (${c.contact || "—"})</p>
      </div>
      <span class="status-pill status-${idx}">${STATUS_FLOW[idx]}</span>
    </div>

    <p class="muted" style="margin-bottom: 14px;">${c.description || ""}</p>

    <div class="grid-2">
      <div class="field">
        <label for="mgDept">Department</label>
        <select id="mgDept">${deptOpts}</select>
      </div>
      <div class="field">
        <label for="mgStaff">Assigned Officer / Crew</label>
        <input type="text" id="mgStaff" value="${c.assignedTo || ""}" placeholder="e.g., Crew Team B" />
      </div>
      <div class="field">
        <label for="mgPriority">Priority</label>
        <select id="mgPriority">
          <option value="Normal" ${(c.priority || "Normal") === "Normal" ? "selected" : ""}>Normal</option>
          <option value="High" ${c.priority === "High" ? "selected" : ""}>High</option>
          <option value="Critical" ${c.priority === "Critical" ? "selected" : ""}>Critical</option>
        </select>
      </div>
      <div class="field">
        <label for="mgStatus">Workflow Status</label>
        <select id="mgStatus">${stOpts}</select>
      </div>
    </div>

    <div class="actions-row">
      <div style="display:flex; gap:8px;">
        <button type="button" class="btn-primary" id="btnSaveCase">Save Changes</button>
        ${idx < 3 ? `<button type="button" class="btn-success" id="btnResolveCase">Mark Resolved</button>` : ""}
      </div>
      <button type="button" class="btn-danger" id="btnDeleteCase">Delete Case</button>
    </div>

    <div class="notes-box">
      <h3>Reassign Department / Crew</h3>
      <form id="reassignForm" class="grid-2" style="margin-bottom: 10px;">
        <div class="field">
          <label for="reDept">New Department</label>
          <select id="reDept">${deptOpts}</select>
        </div>
        <div class="field">
          <label for="reStaff">New Officer / Crew</label>
          <input type="text" id="reStaff" value="${c.assignedTo || ""}" placeholder="e.g., Electrical Team C" />
        </div>
        <div class="field" style="grid-column: 1 / -1;">
          <label for="reReason">Reason for Reassignment</label>
          <input type="text" id="reReason" placeholder="e.g., Wrong jurisdiction / specialized crew needed" required />
        </div>
        <div style="grid-column: 1 / -1;">
          <button type="submit" class="btn-primary">Reassign Complaint</button>
        </div>
      </form>
      <div class="note-list">
        ${(Array.isArray(c.reassignmentHistory) && c.reassignmentHistory.length)
          ? c.reassignmentHistory.map(r => `
            <div class="note-item">
              <strong>${r.fromDept} → ${r.toDept}</strong>${r.toStaff ? ` (${r.toStaff})` : ""}<br/>
              <span>${r.reason}</span>
              <small>${new Date(r.at).toLocaleString()}</small>
            </div>`).join("")
          : `<p class="muted">No reassignment history yet.</p>`}
      </div>
    </div>

    <div class="notes-box">
      <h3>Resolution Proof Upload</h3>
      ${c.resolutionProof ? `
        <div class="note-item" style="margin-bottom: 10px;">
          <img src="${c.resolutionProof.dataUrl}" alt="Resolution proof for ${c.id}" style="width:100%; max-height:220px; object-fit:cover; border-radius:8px; margin-bottom:6px;" />
          <strong>${c.resolutionProof.note || "Proof uploaded"}</strong>
          <small>${c.resolutionProof.fileName} • ${new Date(c.resolutionProof.at).toLocaleString()}</small>
        </div>` : `<p class="muted" style="margin-bottom:8px;">No resolution proof uploaded yet.</p>`}
      <form id="proofForm" class="grid-2">
        <div class="field">
          <label for="proofFile">Proof Photo (JPG/PNG/WebP)</label>
          <input type="file" id="proofFile" accept="image/jpeg,image/png,image/webp" required />
        </div>
        <div class="field">
          <label for="proofNote">Resolution Summary</label>
          <input type="text" id="proofNote" placeholder="e.g., Pothole patched and leveled" />
        </div>
        <div style="grid-column: 1 / -1;">
          <button type="submit" class="btn-success">Upload Proof &amp; Mark Resolved</button>
        </div>
      </form>
    </div>

    <div class="notes-box">
      <h3>Internal Admin Notes (${notes.length})</h3>
      <div class="note-list">
        ${notes.length
          ? notes.map(n => `<div class="note-item">${n.text}<small>${new Date(n.at).toLocaleString()}</small></div>`).join("")
          : `<p class="muted">No internal notes yet.</p>`}
      </div>
      <form id="noteForm" class="note-form">
        <input type="text" id="noteInput" placeholder="Add an inspection or resolution note..." required />
        <button type="submit" class="btn-primary">Add Note</button>
      </form>
    </div>
  `;

  document.getElementById("btnSaveCase").addEventListener("click", () => {
    const updated = loadCases().map(x => x.id === c.id ? {
      ...x,
      department: document.getElementById("mgDept").value,
      assignedTo: document.getElementById("mgStaff").value.trim(),
      priority: document.getElementById("mgPriority").value,
      statusIndex: Number(document.getElementById("mgStatus").value)
    } : x);
    saveCases(updated);
    renderQueue();
    renderInspector();
    showToast("Case updated");
  });

  const resolveBtn = document.getElementById("btnResolveCase");
  if (resolveBtn) {
    resolveBtn.addEventListener("click", () => {
      const updated = loadCases().map(x => x.id === c.id ? { ...x, statusIndex: 3 } : x);
      saveCases(updated);
      renderQueue();
      renderInspector();
      showToast("Marked as Resolved");
    });
  }

  document.getElementById("btnDeleteCase").addEventListener("click", () => {
    saveCases(loadCases().filter(x => x.id !== c.id));
    selectedId = null;
    renderQueue();
    renderInspector();
    showToast("Case deleted");
  });

  document.getElementById("reassignForm").addEventListener("submit", e => {
    e.preventDefault();
    const toDept = document.getElementById("reDept").value;
    const toStaff = document.getElementById("reStaff").value.trim();
    const reason = document.getElementById("reReason").value.trim();
    if (!reason) return;

    const updated = loadCases().map(x => {
      if (x.id !== c.id) return x;
      const history = Array.isArray(x.reassignmentHistory) ? x.reassignmentHistory : [];
      history.unshift({
        fromDept: x.department || "Unassigned",
        toDept,
        toStaff,
        reason,
        at: new Date().toISOString()
      });
      return {
        ...x,
        department: toDept,
        assignedTo: toStaff,
        statusIndex: Math.max(x.statusIndex || 0, 2),
        reassignmentHistory: history
      };
    });
    saveCases(updated);
    renderQueue();
    renderInspector();
    showToast(`Reassigned to ${toDept}`);
  });

  document.getElementById("proofForm").addEventListener("submit", e => {
    e.preventDefault();
    const fileInput = document.getElementById("proofFile");
    const file = fileInput.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast("Image must be under 2 MB");
      return;
    }
    const note = document.getElementById("proofNote").value.trim();
    const reader = new FileReader();
    reader.onload = () => {
      const updated = loadCases().map(x => x.id === c.id ? {
        ...x,
        statusIndex: 3,
        resolutionProof: {
          fileName: file.name,
          dataUrl: reader.result,
          note: note || "Work completed and verified.",
          at: new Date().toISOString()
        }
      } : x);
      saveCases(updated);
      renderQueue();
      renderInspector();
      showToast("Resolution proof uploaded!");
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("noteForm").addEventListener("submit", e => {
    e.preventDefault();
    const text = document.getElementById("noteInput").value.trim();
    if (!text) return;
    const updated = loadCases().map(x => {
      if (x.id !== c.id) return x;
      const list = Array.isArray(x.adminNotes) ? x.adminNotes : [];
      list.unshift({ text, at: new Date().toISOString() });
      return { ...x, adminNotes: list };
    });
    saveCases(updated);
    renderInspector();
    showToast("Note added");
  });
}

document.getElementById("mgSearch").addEventListener("input", renderQueue);
document.getElementById("mgFilter").addEventListener("change", renderQueue);

renderQueue();
