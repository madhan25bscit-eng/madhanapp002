const STORAGE_CASES_KEY = "civicpulse_cases_v1";
const FEEDBACK_KEY = "civicpulse_feedback_v1";
const STATUS_FLOW = ["Submitted", "In Review", "Assigned", "Resolved"];
const PRIORITIES = ["Critical", "High", "Normal", "Low"];

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function renderBars(elId, rows, colorClass = "") {
  const el = document.getElementById(elId);
  if (!rows.length) {
    el.innerHTML = `<p class="muted">No data available yet.</p>`;
    return;
  }
  el.innerHTML = rows.map(r => `
    <div>
      <div class="bar-head">
        <strong>${r.label}</strong>
        <span class="muted">${r.valueText}</span>
      </div>
      <div class="bar-track">
        <div class="bar-fill ${r.color || colorClass}" style="width: ${r.pct}%"></div>
      </div>
    </div>
  `).join("");
}

function renderAnalytics() {
  const cases = loadJSON(STORAGE_CASES_KEY, []);
  const feedback = loadJSON(FEEDBACK_KEY, []);

  const total = cases.length;
  const resolved = cases.filter(c => (c.statusIndex || 0) >= 3).length;
  const rate = total ? Math.round((resolved / total) * 100) : 0;
  const urgentOpen = cases.filter(c =>
    (c.priority === "Critical" || c.priority === "High") && (c.statusIndex || 0) < 3
  ).length;

  document.getElementById("anTotal").textContent = total;
  document.getElementById("anRate").textContent = `${rate}%`;
  document.getElementById("anUrgent").textContent = urgentOpen;

  if (feedback.length) {
    const avg = (feedback.reduce((s, f) => s + (f.rating || 0), 0) / feedback.length).toFixed(1);
    document.getElementById("anRating").textContent = `★ ${avg}`;
  } else {
    document.getElementById("anRating").textContent = "★ —";
  }

  // Category volume
  const catCounts = {};
  cases.forEach(c => {
    const k = c.categoryName || "Other";
    catCounts[k] = (catCounts[k] || 0) + 1;
  });
  const catSorted = Object.entries(catCounts).sort((a, b) => b[1] - a[1]);
  const catMax = catSorted.length ? catSorted[0][1] : 1;
  renderBars("catChart", catSorted.map(([label, count]) => ({
    label,
    valueText: `${count} (${total ? Math.round((count / total) * 100) : 0}%)`,
    pct: Math.round((count / catMax) * 100)
  })));

  // Priority distribution
  renderBars("priChart", PRIORITIES.map(level => {
    const count = cases.filter(c => (c.priority || "Normal") === level).length;
    const pct = total ? Math.round((count / total) * 100) : 0;
    return {
      label: level,
      valueText: `${count} (${pct}%)`,
      pct,
      color: `fill-${level}`
    };
  }));

  // Status funnel
  const stColors = ["", "fill-High", "fill-purple", "fill-success"];
  renderBars("statusChart", STATUS_FLOW.map((label, idx) => {
    const count = cases.filter(c => (c.statusIndex || 0) === idx).length;
    const pct = total ? Math.round((count / total) * 100) : 0;
    return {
      label,
      valueText: `${count} (${pct}%)`,
      pct,
      color: stColors[idx]
    };
  }));

  // Department resolution performance
  const deptMap = {};
  cases.forEach(c => {
    const d = c.department || "Municipal Office";
    deptMap[d] = deptMap[d] || { total: 0, resolved: 0 };
    deptMap[d].total += 1;
    if ((c.statusIndex || 0) >= 3) deptMap[d].resolved += 1;
  });
  const deptRows = Object.entries(deptMap).map(([label, stats]) => {
    const pct = Math.round((stats.resolved / stats.total) * 100);
    return {
      label,
      valueText: `${stats.resolved}/${stats.total} resolved (${pct}%)`,
      pct,
      color: "fill-success"
    };
  });
  renderBars("deptChart", deptRows);
}

renderAnalytics();
