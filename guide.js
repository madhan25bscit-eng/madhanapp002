const SERVICES = [
  {
    name: "Roads & Potholes",
    icon: "🛣️",
    sla: "3–5 business days",
    dept: "Public Works Department",
    requirements: [
      "Exact road name or nearest landmark",
      "Approximate pothole size or damage type",
      "Optional daytime photo"
    ],
    nextSteps: "A road inspector verifies the site within 48 hours and schedules a patch crew.",
    link: "roads.html"
  },
  {
    name: "Streetlights",
    icon: "💡",
    sla: "24–48 hours",
    dept: "Electrical Maintenance",
    requirements: [
      "Pole number (printed on the post if visible)",
      "Exact street corner or landmark",
      "Whether a single light or entire row is out"
    ],
    nextSteps: "Technicians inspect the relay and replace faulty lamps or wiring.",
    link: "streetlights.html"
  },
  {
    name: "Water Supply",
    icon: "💧",
    sla: "24 hours",
    dept: "Water & Sewerage Board",
    requirements: [
      "Street, ward, or building address",
      "When the issue started",
      "Note any discoloration, odor, or leak"
    ],
    nextSteps: "Urgent leaks and contamination reports are dispatched on priority.",
    link: "water.html"
  },
  {
    name: "Garbage & Waste",
    icon: "🗑️",
    sla: "24 hours",
    dept: "Solid Waste Management",
    requirements: [
      "Bin or dumping spot location",
      "Type of waste (household, construction, hazardous)",
      "Date of last missed pickup"
    ],
    nextSteps: "A sanitation supervisor schedules a collection vehicle for cleanup.",
    link: "garbage.html"
  },
  {
    name: "Drainage & Flooding",
    icon: "🌧️",
    sla: "24–72 hours",
    dept: "Stormwater Drainage Dept.",
    requirements: [
      "Affected road stretch and ward",
      "Waterlogging level",
      "Safety risk if blocking traffic or entering homes"
    ],
    nextSteps: "Desilting or jetting crew is assigned; severe flooding gets emergency pumping.",
    link: "drainage.html"
  },
  {
    name: "Public Toilets",
    icon: "🚻",
    sla: "12–24 hours",
    dept: "Public Sanitation Dept.",
    requirements: [
      "Facility type and exact landmark",
      "Affected section (Men's / Women's / Accessible)",
      "Specific hygiene, water, or lock issue"
    ],
    nextSteps: "Facility caretaker and inspection officer are notified for immediate cleaning or repair.",
    link: "toilets.html"
  }
];

function renderServices(query = "") {
  const q = query.trim().toLowerCase();
  const list = document.getElementById("serviceList");
  const filtered = SERVICES.filter(s =>
    !q ||
    s.name.toLowerCase().includes(q) ||
    s.dept.toLowerCase().includes(q) ||
    s.nextSteps.toLowerCase().includes(q)
  );

  if (!filtered.length) {
    list.innerHTML = `<p style="color: var(--muted); text-align:center; padding: 18px 0;">No matching services found.</p>`;
    return;
  }

  list.innerHTML = filtered.map(s => `
    <article class="service-item">
      <div class="service-top">
        <h3>${s.icon} ${s.name}</h3>
        <span class="sla-badge">SLA: ${s.sla}</span>
      </div>
      <ul>${s.requirements.map(r => `<li>${r}</li>`).join("")}</ul>
      <div class="service-foot">
        <span><strong>Next step:</strong> ${s.nextSteps}</span>
        <a class="link-btn" href="${s.link}">Open Module →</a>
      </div>
    </article>
  `).join("");
}

document.getElementById("guideSearch").addEventListener("input", e => {
  renderServices(e.target.value);
});

renderServices();
