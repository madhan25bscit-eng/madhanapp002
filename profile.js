const SESSION_KEY = "civicpulse_session_v1";
const STORAGE_CASES_KEY = "civicpulse_cases_v1";
const LANG_KEY = "civicpulse_lang_v1";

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

function renderProfile() {
  const session = loadJSON(SESSION_KEY, null);
  const cases = loadJSON(STORAGE_CASES_KEY, []);
  const resolved = cases.filter(c => (c.statusIndex || 0) >= 3).length;

  document.getElementById("stTotal").textContent = cases.length;
  document.getElementById("stOpen").textContent = cases.length - resolved;
  document.getElementById("stResolved").textContent = resolved;

  const lang = localStorage.getItem(LANG_KEY) === "ta" ? "ta" : "en";
  document.getElementById("pLang").value = lang;

  if (session) {
    document.getElementById("profAvatar").textContent = (session.name || "C").charAt(0).toUpperCase();
    document.getElementById("profDisplayName").textContent = session.name || "Citizen";
    document.getElementById("profDisplayEmail").textContent = session.email || session.phone || "Signed in";
    document.getElementById("pName").value = session.name || "";
    document.getElementById("pEmail").value = session.email || "";
    document.getElementById("pPhone").value = session.phone || "";
    document.getElementById("pWard").value = session.ward || "";
    document.getElementById("pAddress").value = session.address || "";
    document.getElementById("btnLogout").hidden = false;
  } else {
    document.getElementById("profAvatar").textContent = "G";
    document.getElementById("profDisplayName").textContent = "Guest Citizen";
    document.getElementById("profDisplayEmail").textContent = "Sign in or save your details below";
    document.getElementById("btnLogout").hidden = true;
  }
}

document.getElementById("profileForm").addEventListener("submit", e => {
  e.preventDefault();
  const name = document.getElementById("pName").value.trim();
  if (!name) {
    showToast("Please enter your full name");
    return;
  }

  const profile = {
    name,
    email: document.getElementById("pEmail").value.trim(),
    phone: document.getElementById("pPhone").value.trim(),
    ward: document.getElementById("pWard").value.trim(),
    address: document.getElementById("pAddress").value.trim()
  };

  saveJSON(SESSION_KEY, profile);
  localStorage.setItem(LANG_KEY, document.getElementById("pLang").value);
  renderProfile();
  showToast("Profile saved!");
});

document.getElementById("btnLogout").addEventListener("click", () => {
  localStorage.removeItem(SESSION_KEY);
  document.getElementById("profileForm").reset();
  renderProfile();
  showToast("Signed out");
});

renderProfile();
