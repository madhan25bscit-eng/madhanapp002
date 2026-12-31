const CATEGORIES = [
  {
    name: "Roads & Potholes",
    group: "infrastructure",
    icon: "🛣️",
    department: "Public Works Dept.",
    sla: "3–5 days",
    summary: "Potholes, cracked asphalt, broken curbs, or missing manhole covers."
  },
  {
    name: "Streetlights",
    group: "safety",
    icon: "💡",
    department: "Electrical Maintenance",
    sla: "24–48 hrs",
    summary: "Unlit, flickering, or damaged street and public walkway lights."
  },
  {
    name: "Water Supply",
    group: "utilities",
    icon: "💧",
    department: "Water & Sewerage Board",
    sla: "24 hrs",
    summary: "Pipeline leaks, low pressure, no supply, or contaminated water."
  },
  {
    name: "Garbage & Waste",
    group: "sanitation",
    icon: "🗑️",
    department: "Solid Waste Mgmt.",
    sla: "24 hrs",
    summary: "Missed pickup, overflowing bins, or illegal waste dumping."
  },
  {
    name: "Drainage & Flooding",
    group: "utilities",
    icon: "🌧️",
    department: "Stormwater Drainage",
    sla: "24–72 hrs",
    summary: "Blocked drains, sewage overflow, or stagnant rainwater on roads."
  },
  {
    name: "Noise Pollution",
    group: "safety",
    icon: "🔊",
    department: "Municipal Enforcement",
    sla: "12–24 hrs",
    summary: "Late-night construction, loudspeakers, or commercial noise."
  },
  {
    name: "Parks & Trees",
    group: "sanitation",
    icon: "🌳",
    department: "Horticulture Dept.",
    sla: "3–7 days",
    summary: "Fallen branches, overgrown trees, or damaged park facilities."
  },
  {
    name: "Traffic Signals",
    group: "infrastructure",
    icon: "🚦",
    department: "Traffic Engineering",
    sla: "12–24 hrs",
    summary: "Faulty signals, faded zebra crossings, or missing road signs."
  }
];

let activeGroup = "all";
let searchQuery = "";
let selectedCategory = null;

function renderGrid() {
  const grid = document.getElementById("categoryGrid");
  const q = searchQuery.trim().toLowerCase();

  const filtered = CATEGORIES.filter(c => {
    const matchGroup = activeGroup === "all" || c.group === activeGroup;
    const matchQuery = !q ||
      c.name.toLowerCase().includes(q) ||
      c.summary.toLowerCase().includes(q) ||
      c.department.toLowerCase().includes(q);
    return matchGroup && matchQuery;
  });

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-msg">No categories match your search. Try another keyword.</div>`;
    return;
  }

  grid.innerHTML = filtered.map(c => {
    const isSel = selectedCategory && selectedCategory.name === c.name;
    return `
      <button type="button" class="cat-card ${isSel ? "selected" : ""}" data-name="${c.name}">
        <div class="cat-icon" aria-hidden="true">${c.icon}</div>
        <h2>${c.name}</h2>
        <p>${c.summary}</p>
        <div class="cat-meta">
          <span>${c.department}</span>
          <span>SLA: ${c.sla}</span>
        </div>
      </button>
    `;
  }).join("");

  grid.querySelectorAll(".cat-card").forEach(card => {
    card.addEventListener("click", () => {
      selectedCategory = CATEGORIES.find(c => c.name === card.dataset.name) || null;
      renderGrid();
      updateSelectionBar();
    });
  });
}

function updateSelectionBar() {
  const bar = document.getElementById("selectionBar");
  if (!selectedCategory) {
    bar.hidden = true;
    return;
  }
  document.getElementById("selectedTitle").textContent = `${selectedCategory.icon} ${selectedCategory.name}`;
  document.getElementById("selectedDept").textContent = `${selectedCategory.department} • Target SLA: ${selectedCategory.sla}`;
  document.getElementById("continueLink").href = `submit.html?category=${encodeURIComponent(selectedCategory.name)}`;
  bar.hidden = false;
}

document.getElementById("catSearch").addEventListener("input", e => {
  searchQuery = e.target.value;
  renderGrid();
});

document.getElementById("groupChips").addEventListener("click", e => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  document.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
  chip.classList.add("active");
  activeGroup = chip.dataset.group;
  renderGrid();
});

renderGrid();
