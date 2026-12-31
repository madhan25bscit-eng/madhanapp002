const DEPARTMENTS = [
  {
    name: "Public Works Department",
    icon: "🛣️",
    sla: "3–5 business days",
    helpline: "1800-110-401",
    email: "pwd@civicpulse.gov.in",
    hours: "Mon–Sat, 9:00 AM – 6:00 PM",
    desc: "Handles potholes, cracked asphalt, damaged speed bumps, and road safety repairs.",
    link: "roads.html",
    linkLabel: "Report Road Damage →"
  },
  {
    name: "Electrical Maintenance",
    icon: "💡",
    sla: "24–48 hours",
    helpline: "1800-110-402",
    email: "streetlights@civicpulse.gov.in",
    hours: "24/7 Emergency Support",
    desc: "Responsible for streetlights, pole faults, flickering lamps, and exposed public wiring.",
    link: "streetlights.html",
    linkLabel: "Report Streetlight Issue →"
  },
  {
    name: "Water & Sewerage Board",
    icon: "💧",
    sla: "24 hours",
    helpline: "1800-110-403",
    email: "water@civicpulse.gov.in",
    hours: "24/7 Emergency Support",
    desc: "Manages municipal water supply, pipeline leaks, pressure issues, and water quality.",
    link: "water.html",
    linkLabel: "Report Water Issue →"
  },
  {
    name: "Solid Waste Management",
    icon: "🗑️",
    sla: "24 hours",
    helpline: "1800-110-404",
    email: "waste@civicpulse.gov.in",
    hours: "Daily, 6:00 AM – 8:00 PM",
    desc: "Coordinates household waste pickup, overflowing bins, and illegal dumping cleanup.",
    link: "garbage.html",
    linkLabel: "Report Garbage Issue →"
  },
  {
    name: "Stormwater Drainage Dept.",
    icon: "🌧️",
    sla: "24–72 hours",
    helpline: "1800-110-405",
    email: "drainage@civicpulse.gov.in",
    hours: "Mon–Sat, 8:00 AM – 7:00 PM",
    desc: "Clears blocked drains, handles sewage overflow, and mitigates road waterlogging.",
    link: "drainage.html",
    linkLabel: "Report Drainage Issue →"
  },
  {
    name: "Public Sanitation Dept.",
    icon: "🚻",
    sla: "12–24 hours",
    helpline: "1800-110-409",
    email: "sanitation@civicpulse.gov.in",
    hours: "Daily, 7:00 AM – 9:00 PM",
    desc: "Maintains hygiene, water availability, and safety in public restrooms and complexes.",
    link: "toilets.html",
    linkLabel: "Report Toilet Issue →"
  }
];

function renderDepartments(query = "") {
  const q = query.trim().toLowerCase();
  const grid = document.getElementById("deptGrid");
  const filtered = DEPARTMENTS.filter(d =>
    !q ||
    d.name.toLowerCase().includes(q) ||
    d.desc.toLowerCase().includes(q) ||
    d.helpline.toLowerCase().includes(q)
  );

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-msg">No departments match "${query}".</div>`;
    return;
  }

  grid.innerHTML = filtered.map(d => `
    <article class="dept-card">
      <div class="dept-top">
        <div class="dept-icon" aria-hidden="true">${d.icon}</div>
        <div>
          <h2>${d.name}</h2>
          <span class="sla-pill">Target SLA: ${d.sla}</span>
        </div>
      </div>
      <p class="dept-desc">${d.desc}</p>
      <div class="dept-info">
        <div><strong>Helpline:</strong> ${d.helpline}</div>
        <div><strong>Email:</strong> ${d.email}</div>
        <div><strong>Hours:</strong> ${d.hours}</div>
      </div>
      <a class="dept-link" href="${d.link}">${d.linkLabel}</a>
    </article>
  `).join("");
}

document.getElementById("deptSearch").addEventListener("input", e => {
  renderDepartments(e.target.value);
});

renderDepartments();
