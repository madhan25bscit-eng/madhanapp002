const USERS_KEY = "civicpulse_users_v1";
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
  showToast._t = setTimeout(() => { el.hidden = true; }, 2400);
}

// Tab switching
const tabLogin = document.getElementById("tabLogin");
const tabRegister = document.getElementById("tabRegister");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

function setTab(mode) {
  const isLogin = mode === "login";
  tabLogin.classList.toggle("active", isLogin);
  tabRegister.classList.toggle("active", !isLogin);
  tabLogin.setAttribute("aria-selected", String(isLogin));
  tabRegister.setAttribute("aria-selected", String(!isLogin));
  loginForm.hidden = !isLogin;
  registerForm.hidden = isLogin;
  document.getElementById("loginError").hidden = true;
  document.getElementById("registerError").hidden = true;
}

tabLogin.addEventListener("click", () => setTab("login"));
tabRegister.addEventListener("click", () => setTab("register"));

// Password visibility toggle
document.querySelectorAll(".toggle-pw").forEach(btn => {
  btn.addEventListener("click", () => {
    const input = document.getElementById(btn.dataset.target);
    const showing = input.type === "text";
    input.type = showing ? "password" : "text";
    btn.textContent = showing ? "Show" : "Hide";
  });
});

// Render logged-in view if session exists
function renderSession() {
  const session = loadJSON(SESSION_KEY, null);
  const authView = document.getElementById("authView");
  const sessionView = document.getElementById("sessionView");

  if (!session) {
    authView.hidden = false;
    sessionView.hidden = true;
    return;
  }

  document.getElementById("sessionAvatar").textContent = (session.name || "C").charAt(0).toUpperCase();
  document.getElementById("sessionName").textContent = `Welcome, ${session.name}`;
  document.getElementById("sessionEmail").textContent = session.email;
  authView.hidden = true;
  sessionView.hidden = false;
}

// Register handler
registerForm.addEventListener("submit", e => {
  e.preventDefault();
  const errEl = document.getElementById("registerError");
  const name = document.getElementById("regName").value.trim();
  const email = document.getElementById("regEmail").value.trim().toLowerCase();
  const phone = document.getElementById("regPhone").value.trim();
  const password = document.getElementById("regPassword").value;
  const confirm = document.getElementById("regConfirm").value;

  if (!name || !email || !password || !confirm) {
    errEl.textContent = "Please fill in all required fields.";
    errEl.hidden = false;
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errEl.textContent = "Please enter a valid email address.";
    errEl.hidden = false;
    return;
  }
  if (password.length < 6) {
    errEl.textContent = "Password must be at least 6 characters.";
    errEl.hidden = false;
    return;
  }
  if (password !== confirm) {
    errEl.textContent = "Passwords do not match.";
    errEl.hidden = false;
    return;
  }

  const users = loadJSON(USERS_KEY, []);
  if (users.some(u => u.email === email)) {
    errEl.textContent = "An account with this email already exists.";
    errEl.hidden = false;
    return;
  }

  const newUser = { name, email, phone, password, createdAt: new Date().toISOString() };
  users.push(newUser);
  saveJSON(USERS_KEY, users);
  saveJSON(SESSION_KEY, { name, email, phone });
  errEl.hidden = true;
  registerForm.reset();
  showToast("Account created!");
  renderSession();
});

// Login handler
loginForm.addEventListener("submit", e => {
  e.preventDefault();
  const errEl = document.getElementById("loginError");
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;

  if (!email || !password) {
    errEl.textContent = "Please enter your email and password.";
    errEl.hidden = false;
    return;
  }

  const users = loadJSON(USERS_KEY, []);
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    errEl.textContent = "Invalid email or password.";
    errEl.hidden = false;
    return;
  }

  saveJSON(SESSION_KEY, { name: user.name, email: user.email, phone: user.phone || "" });
  errEl.hidden = true;
  loginForm.reset();
  showToast(`Signed in as ${user.name}`);
  renderSession();
});

// Sign out
document.getElementById("btnSignOut").addEventListener("click", () => {
  localStorage.removeItem(SESSION_KEY);
  showToast("Signed out");
  renderSession();
});

renderSession();
