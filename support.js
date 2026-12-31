const SUPPORT_KEY = "civicpulse_support_v1";
const SESSION_KEY = "civicpulse_session_v1";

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
  showToast._t = setTimeout(() => { el.hidden = true; }, 2200);
}

const session = loadJSON(SESSION_KEY, null);
if (session) {
  if (session.name) document.getElementById("supName").value = session.name;
  if (session.phone || session.email) {
    document.getElementById("supContact").value = session.phone || session.email;
  }
}

document.getElementById("supForm").addEventListener("submit", e => {
  e.preventDefault();
  const errEl = document.getElementById("supError");
  const name = document.getElementById("supName").value.trim();
  const contact = document.getElementById("supContact").value.trim();
  const message = document.getElementById("supMsg").value.trim();

  if (!name || !contact || !message) {
    errEl.textContent = "Please fill in Name, Contact, and Message.";
    errEl.hidden = false;
    return;
  }
  errEl.hidden = true;

  const ticket = {
    id: `SUP-${Math.floor(1000 + Math.random() * 9000)}`,
    topic: document.getElementById("supTopic").value,
    name,
    contact,
    message,
    createdAt: new Date().toISOString()
  };

  const list = loadJSON(SUPPORT_KEY, []);
  list.unshift(ticket);
  saveJSON(SUPPORT_KEY, list);

  e.target.reset();
  renderTickets();
  showToast(`Support ticket ${ticket.id} submitted`);
});

function renderTickets() {
  const items = loadJSON(SUPPORT_KEY, []);
  document.getElementById("supCount").textContent = `${items.length} ${items.length === 1 ? "request" : "requests"}`;
  const list = document.getElementById("supList");

  if (!items.length) {
    list.innerHTML = `<div class="empty-state">No support tickets yet. Submit a request using the form.</div>`;
    return;
  }

  list.innerHTML = items.map(t => `
    <article class="sup-item">
      <div class="sup-top">
        <span class="sup-id">${t.id}</span>
        <span class="sup-badge">Open</span>
      </div>
      <strong>${t.topic}</strong>
      <p>${t.message}</p>
      <span class="muted">${t.name} • ${new Date(t.createdAt).toLocaleDateString()}</span>
    </article>
  `).join("");
}

renderTickets();
