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

function runSearch() {
  const q = document.getElementById("qInput").value.trim().toLowerCase();
  const cat = document.getElementById("fCat").value;
  const st = document.getElementById("fStatus").value;
  const pri = document.getElementById("fPriority").value;

  const matches = loadCases().filter(c => {
    const haystack = [
      c.id,
      c.title,
      c.description,
      c.location,
      c.categoryName,
      c.department
    ].join(" ").toLowerCase();

    const matchQ = !q || haystack.includes(q);
    const matchCat = cat === "all" || c.categoryName === cat;
    const matchSt = st === "all" || String(c.statusIndex || 0) === st;
    const matchPri = pri === "all" || (c.priority || "Normal") === pri;
    return matchQ && matchCat && matchSt && matchPri;
  });

  document.getElementById("resultCount").textContent = `${matches.length} ${matches.length === 1 ? "result" : "results"} found`;
  const container = document.getElementById("searchResults");

  if (!matches.length) {
    container.innerHTML = `<div class="empty-state">No complaints match your search criteria. Try clearing filters or searching another keyword.</div>`;
    return;
  }

  container.innerHTML = matches.map(c => {
    const idx = c.statusIndex || 0;
    return `
      <a class="res-card" href="track.html?id=${encodeURIComponent(c.id)}">
        <div class="res-top">
          <span class="ref-id">${c.id}</span>
          <span class="status-pill status-${idx}">${STATUS_FLOW[idx]}</span>
        </div>
        <h2>${c.title}</h2>
        <p class="muted">${c.categoryName || "Civic Issue"} • ${c.location || "—"} • Priority: ${c.priority || "Normal"}</p>
      </a>
    `;
  }).join("");
}

["qInput", "fCat", "fStatus", "fPriority"].forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener(id === "qInput" ? "input" : "change", runSearch);
});

document.getElementById("btnReset").addEventListener("click", () => {
  document.getElementById("qInput").value = "";
  document.getElementById("fCat").value = "all";
  document.getElementById("fStatus").value = "all";
  document.getElementById("fPriority").value = "all";
  runSearch();
});

runSearch();
