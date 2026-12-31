const FEEDBACK_KEY = "civicpulse_feedback_v1";
const SESSION_KEY = "civicpulse_session_v1";
const RATING_TEXT = {
  1: "1 / 5 — Poor",
  2: "2 / 5 — Fair",
  3: "3 / 5 — Okay",
  4: "4 / 5 — Good",
  5: "5 / 5 — Excellent"
};

let currentRating = 4;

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

const session = loadJSON(SESSION_KEY, null);
if (session && session.name) {
  document.getElementById("fbName").value = session.name;
}

function updateStars(rating) {
  currentRating = rating;
  document.querySelectorAll(".star-btn").forEach(btn => {
    btn.classList.toggle("active", Number(btn.dataset.rating) <= rating);
  });
  document.getElementById("ratingLabel").textContent = RATING_TEXT[rating] || "";
}

document.getElementById("starRow").addEventListener("click", e => {
  const btn = e.target.closest(".star-btn");
  if (!btn) return;
  updateStars(Number(btn.dataset.rating));
});

document.getElementById("fbForm").addEventListener("submit", e => {
  e.preventDefault();
  const errEl = document.getElementById("fbError");
  const name = document.getElementById("fbName").value.trim();
  const message = document.getElementById("fbMessage").value.trim();

  if (!name || !message) {
    errEl.textContent = "Please enter your name and feedback comments.";
    errEl.hidden = false;
    return;
  }
  errEl.hidden = true;

  const entry = {
    id: `FB-${Date.now()}`,
    rating: currentRating,
    refId: document.getElementById("fbRefId").value.trim() || null,
    department: document.getElementById("fbDept").value,
    name,
    message,
    createdAt: new Date().toISOString()
  };

  const list = loadJSON(FEEDBACK_KEY, []);
  list.unshift(entry);
  saveJSON(FEEDBACK_KEY, list);

  e.target.reset();
  updateStars(4);
  renderFeedback();
  showToast("Thank you for your feedback!");
});

function renderFeedback() {
  const items = loadJSON(FEEDBACK_KEY, []);
  const avgEl = document.getElementById("fbAvg");
  const summaryEl = document.getElementById("fbSummary");
  const listEl = document.getElementById("fbList");

  if (!items.length) {
    avgEl.textContent = "★ —";
    summaryEl.textContent = "No ratings yet";
    listEl.innerHTML = `<div class="empty-state">Be the first citizen to share feedback on CivicPulse.</div>`;
    return;
  }

  const avg = (items.reduce((sum, x) => sum + (x.rating || 0), 0) / items.length).toFixed(1);
  avgEl.textContent = `★ ${avg}`;
  summaryEl.textContent = `${items.length} ${items.length === 1 ? "review" : "reviews"}`;

  listEl.innerHTML = items.map(item => {
    const stars = "★".repeat(item.rating || 0) + "☆".repeat(Math.max(0, 5 - (item.rating || 0)));
    const dateStr = new Date(item.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    return `
      <article class="fb-item">
        <div class="fb-top">
          <strong>${item.name}</strong>
          <span class="fb-stars" aria-label="${item.rating} out of 5 stars">${stars}</span>
        </div>
        <p>${item.message}</p>
        <div class="fb-meta">${item.department}${item.refId ? ` • Ref: ${item.refId}` : ""} • ${dateStr}</div>
      </article>
    `;
  }).join("");
}

renderFeedback();
