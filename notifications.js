const STORAGE_CASES_KEY = "civicpulse_cases_v1";
const READ_NOTIFS_KEY = "civicpulse_read_notifs_v1";

const STATUS_META = [
  { icon: "📩", label: "Submitted", msg: "has been received and logged." },
  { icon: "🔍", label: "In Review", msg: "is currently under department review." },
  { icon: "🛠️", label: "Assigned", msg: "has been assigned to a field crew." },
  { icon: "✅", label: "Resolved", msg: "has been resolved. Thank you for reporting!" }
];

let currentFilter = "all";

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

function buildNotifications() {
  const cases = loadJSON(STORAGE_CASES_KEY, []);
  const readSet = new Set(loadJSON(READ_NOTIFS_KEY, []));

  return cases.map(c => {
    const idx = c.statusIndex || 0;
    const notifKey = `${c.id}_s${idx}`;
    const meta = STATUS_META[idx] || STATUS_META[0];
    return {
      key: notifKey,
      caseId: c.id,
      statusIndex: idx,
      icon: meta.icon,
      title: `${meta.label}: ${c.title}`,
      body: `Ref ${c.id} (${c.categoryName || "Civic Issue"}) ${meta.msg}`,
      read: readSet.has(notifKey)
    };
  });
}

function renderNotifications() {
  const all = buildNotifications();
  const unreadCount = all.filter(n => !n.read).length;
  const badge = document.getElementById("unreadBadge");
  badge.textContent = unreadCount;
  badge.hidden = unreadCount === 0;

  const filtered = all.filter(n => {
    if (currentFilter === "unread") return !n.read;
    if (currentFilter === "resolved") return n.statusIndex === 3;
    return true;
  });

  const list = document.getElementById("notifList");
  if (!filtered.length) {
    list.innerHTML = `<div class="empty-state">No notifications in this view.</div>`;
    return;
  }

  list.innerHTML = filtered.map(n => `
    <article class="notif-item ${n.read ? "" : "unread"}">
      <div class="notif-icon n-${n.statusIndex}" aria-hidden="true">${n.icon}</div>
      <div class="notif-body">
        <h2>${n.title}</h2>
        <p>${n.body}</p>
        <div class="notif-actions">
          <a class="link-btn" href="track.html?id=${encodeURIComponent(n.caseId)}">View timeline →</a>
          ${!n.read ? `<button type="button" class="link-btn" data-read="${n.key}">Mark read</button>` : ""}
        </div>
      </div>
    </article>
  `).join("");

  list.querySelectorAll("[data-read]").forEach(btn => {
    btn.addEventListener("click", () => {
      const readSet = new Set(loadJSON(READ_NOTIFS_KEY, []));
      readSet.add(btn.dataset.read);
      saveJSON(READ_NOTIFS_KEY, Array.from(readSet));
      renderNotifications();
    });
  });
}

document.getElementById("notifTabs").addEventListener("click", e => {
  const btn = e.target.closest(".tab");
  if (!btn) return;
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  btn.classList.add("active");
  currentFilter = btn.dataset.filter;
  renderNotifications();
});

document.getElementById("btnMarkAll").addEventListener("click", () => {
  const allKeys = buildNotifications().map(n => n.key);
  saveJSON(READ_NOTIFS_KEY, allKeys);
  renderNotifications();
  showToast("All notifications marked as read");
});

renderNotifications();
