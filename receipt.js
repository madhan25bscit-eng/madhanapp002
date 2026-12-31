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

function getSelectedCase() {
  const id = document.getElementById("caseSelect").value;
  return loadCases().find(c => c.id === id) || null;
}

function renderReceipt() {
  const c = getSelectedCase();
  const area = document.getElementById("receiptArea");
  if (!c) {
    area.innerHTML = `<div class="empty-state">No submitted complaints found. Submit a complaint first to generate a receipt.</div>`;
    return;
  }

  const d = c.createdAt ? new Date(c.createdAt) : new Date();
  const dateTime = d.toLocaleString();
  const status = STATUS_FLOW[c.statusIndex || 0] || "Submitted";

  area.innerHTML = `
    <div class="rec-head">
      <div>
        <h2>CivicPulse</h2>
        <p style="font-size:12.5px; color:var(--muted);">Official Civic Complaint Acknowledgment Receipt</p>
      </div>
      <div class="rec-ref">${c.id}</div>
    </div>

    <div class="rec-grid">
      <div class="rec-field"><span>Category</span><strong>${c.categoryName || "Civic Issue"}</strong></div>
      <div class="rec-field"><span>Status</span><strong>${status}</strong></div>
      <div class="rec-field"><span>Department</span><strong>${c.department || "Municipal Office"}</strong></div>
      <div class="rec-field"><span>Priority</span><strong>${c.priority || "Normal"}</strong></div>
      <div class="rec-field"><span>Location</span><strong>${c.location || "—"}</strong></div>
      <div class="rec-field"><span>Date &amp; Time Filed</span><strong>${dateTime}</strong></div>
      <div class="rec-field"><span>Reporter</span><strong>${c.reporterName || "Citizen"}</strong></div>
      <div class="rec-field"><span>Contact</span><strong>${c.contact || "—"}</strong></div>
    </div>

    <div class="rec-desc">
      <strong style="display:block; margin-bottom:4px;">${c.title}</strong>
      ${c.description || "No additional description provided."}
    </div>

    <div class="rec-footer">
      <span>Target SLA: ${c.sla || "3–5 business days"}</span>
      <span>Generated: ${new Date().toLocaleDateString()}</span>
    </div>
  `;
}

function populateSelect() {
  const cases = loadCases();
  const sel = document.getElementById("caseSelect");
  if (!cases.length) {
    sel.innerHTML = `<option value="">No complaints available</option>`;
    renderReceipt();
    return;
  }

  sel.innerHTML = cases.map(c =>
    `<option value="${c.id}">${c.id} — ${c.title}</option>`
  ).join("");

  const urlId = new URLSearchParams(window.location.search).get("id");
  if (urlId && cases.some(c => c.id === urlId)) {
    sel.value = urlId;
  }
  renderReceipt();
}

document.getElementById("caseSelect").addEventListener("change", renderReceipt);

document.getElementById("btnDownloadTxt").addEventListener("click", () => {
  const c = getSelectedCase();
  if (!c) {
    showToast("No complaint selected");
    return;
  }
  const lines = [
    "========================================",
    "         CIVICPULSE RECEIPT",
    "========================================",
    `Reference ID : ${c.id}`,
    `Title        : ${c.title}`,
    `Category     : ${c.categoryName || "Civic Issue"}`,
    `Department   : ${c.department || "Municipal Office"}`,
    `Status       : ${STATUS_FLOW[c.statusIndex || 0]}`,
    `Priority     : ${c.priority || "Normal"}`,
    `Location     : ${c.location || "—"}`,
    `Filed At     : ${c.createdAt ? new Date(c.createdAt).toLocaleString() : "—"}`,
    `Reporter     : ${c.reporterName || "Citizen"}`,
    `Contact      : ${c.contact || "—"}`,
    `Target SLA   : ${c.sla || "3–5 business days"}`,
    "----------------------------------------",
    `Description  : ${c.description || ""}`,
    "========================================"
  ].join("\n");

  const blob = new Blob([lines], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${c.id}-receipt.txt`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(`Downloaded ${c.id}-receipt.txt`);
});

document.getElementById("btnPrintPdf").addEventListener("click", () => {
  if (!getSelectedCase()) {
    showToast("No complaint selected");
    return;
  }
  window.print();
});

populateSelect();
