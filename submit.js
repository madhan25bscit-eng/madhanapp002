const STORAGE_CASES_KEY = "civicpulse_cases_v1";
const SESSION_KEY = "civicpulse_session_v1";

const CATEGORY_HINTS = {
  "Roads & Potholes": "Tip: Include approximate pothole size and nearest landmark. Typical SLA: 3–5 business days.",
  "Streetlights": "Tip: Share the pole number if visible and whether a single light or row is out. Typical SLA: 24–48 hours.",
  "Water Supply": "Tip: Mention when the issue started and if water is leaking or discolored. Typical SLA: 24 hours.",
  "Garbage & Waste": "Tip: Specify the waste type and date of last missed pickup. Typical SLA: 24 hours.",
  "Drainage & Flooding": "Tip: Note if water is entering homes or blocking traffic. Typical SLA: 24–72 hours.",
  "Noise Pollution": "Tip: Provide the source location, date, and time of disturbance. Typical SLA: 12–24 hours.",
  "Parks & Trees": "Tip: Indicate whether a fallen branch poses an immediate hazard. Typical SLA: 3–7 business days.",
  "Traffic Signals": "Tip: Name the junction and affected traffic direction. Typical SLA: 12–24 hours."
};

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

// Auto-fill contact from logged-in session if available
const session = loadJSON(SESSION_KEY, null);
if (session) {
  if (session.name) document.getElementById("sName").value = session.name;
  if (session.email || session.phone) {
    document.getElementById("sContact").value = session.phone || session.email;
  }
}

// Category hint
document.getElementById("sCategory").addEventListener("change", e => {
  const hint = CATEGORY_HINTS[e.target.value];
  const el = document.getElementById("reqHint");
  if (hint) {
    el.textContent = hint;
    el.hidden = false;
  } else {
    el.hidden = true;
  }
});

// Auto-select category from URL query string (e.g. submit.html?category=Streetlights)
const preselected = new URLSearchParams(window.location.search).get("category");
if (preselected) {
  const catSelect = document.getElementById("sCategory");
  catSelect.value = preselected;
  catSelect.dispatchEvent(new Event("change"));
}

// Live character count
const descEl = document.getElementById("sDescription");
descEl.addEventListener("input", () => {
  document.getElementById("charCount").textContent = `${descEl.value.length} / 500`;
});

// GPS location helper
document.getElementById("btnGetLocation").addEventListener("click", () => {
  const statusEl = document.getElementById("geoStatus");
  if (!navigator.geolocation) {
    statusEl.textContent = "Geolocation is not supported by your browser.";
    statusEl.hidden = false;
    return;
  }
  statusEl.textContent = "Fetching current location...";
  statusEl.hidden = false;
  navigator.geolocation.getCurrentPosition(
    pos => {
      const lat = pos.coords.latitude.toFixed(5);
      const lng = pos.coords.longitude.toFixed(5);
      document.getElementById("sCoords").value = `${lat}, ${lng}`;
      statusEl.textContent = `Location captured (${lat}, ${lng}).`;
    },
    () => {
      statusEl.textContent = "Could not access GPS. You can enter coordinates manually.";
    }
  );
});

// Photo upload (drag & drop, up to 3 images, max 2 MB each, stored as compact data URLs)
const MAX_PHOTOS = 3;
const MAX_SIZE_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
let uploadedPhotos = [];

const photoInput = document.getElementById("sPhoto");
const dropZone = document.getElementById("uploadDropZone");
const uploadText = document.getElementById("uploadText");
const uploadError = document.getElementById("uploadError");
const photoGallery = document.getElementById("photoGallery");

function setUploadError(msg) {
  uploadError.textContent = msg || "";
  uploadError.hidden = !msg;
}

function renderPhotoGallery() {
  if (!uploadedPhotos.length) {
    photoGallery.innerHTML = "";
    photoGallery.hidden = true;
    uploadText.textContent = "Drag & drop or tap to upload photos (JPG, PNG, WebP • max 2 MB each)";
    return;
  }

  uploadText.textContent = `${uploadedPhotos.length} / ${MAX_PHOTOS} photo${uploadedPhotos.length === 1 ? "" : "s"} attached`;
  photoGallery.hidden = false;
  photoGallery.innerHTML = uploadedPhotos.map((p, idx) => `
    <div class="photo-item">
      <img src="${p.dataUrl}" alt="Complaint evidence ${idx + 1}" />
      <button type="button" class="photo-remove" data-remove="${idx}" aria-label="Remove photo ${idx + 1}">×</button>
    </div>
  `).join("");

  photoGallery.querySelectorAll("[data-remove]").forEach(btn => {
    btn.addEventListener("click", () => {
      uploadedPhotos.splice(Number(btn.dataset.remove), 1);
      setUploadError("");
      renderPhotoGallery();
    });
  });
}

function processFiles(fileList) {
  setUploadError("");
  const files = Array.from(fileList || []);
  for (const file of files) {
    if (uploadedPhotos.length >= MAX_PHOTOS) {
      setUploadError(`Maximum ${MAX_PHOTOS} photos allowed.`);
      break;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError("Only JPG, PNG, or WebP images are supported.");
      continue;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setUploadError(`"${file.name}" exceeds the 2 MB limit.`);
      continue;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (uploadedPhotos.length < MAX_PHOTOS) {
        uploadedPhotos.push({ name: file.name, dataUrl: reader.result });
        renderPhotoGallery();
      }
    };
    reader.readAsDataURL(file);
  }
  photoInput.value = "";
}

photoInput.addEventListener("change", () => processFiles(photoInput.files));

["dragenter", "dragover"].forEach(evt => {
  dropZone.addEventListener(evt, e => {
    e.preventDefault();
    dropZone.classList.add("drag-over");
  });
});

["dragleave", "drop"].forEach(evt => {
  dropZone.addEventListener(evt, e => {
    e.preventDefault();
    dropZone.classList.remove("drag-over");
  });
});

dropZone.addEventListener("drop", e => {
  if (e.dataTransfer && e.dataTransfer.files.length) {
    processFiles(e.dataTransfer.files);
  }
});

// Reset cleanup
const form = document.getElementById("submitForm");
form.addEventListener("reset", () => {
  document.getElementById("reqHint").hidden = true;
  document.getElementById("charCount").textContent = "0 / 500";
  document.getElementById("formError").hidden = true;
  uploadedPhotos = [];
  setUploadError("");
  renderPhotoGallery();
});

// Submit handler
form.addEventListener("submit", e => {
  e.preventDefault();
  const errEl = document.getElementById("formError");

  const categoryName = document.getElementById("sCategory").value;
  const title = document.getElementById("sTitle").value.trim();
  const description = descEl.value.trim();
  const location = document.getElementById("sLocation").value.trim();
  const name = document.getElementById("sName").value.trim();
  const contact = document.getElementById("sContact").value.trim();

  if (!categoryName || !title || !description || !location || !name || !contact) {
    errEl.textContent = "Please complete all required fields marked with *.";
    errEl.hidden = false;
    return;
  }
  errEl.hidden = true;

  const refId = typeof window.generateComplaintRefId === "function"
    ? window.generateComplaintRefId(categoryName)
    : `CIV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const newCase = {
    id: refId,
    categoryName,
    title,
    description,
    location,
    ward: document.getElementById("sWard").value.trim() || "General",
    pincode: document.getElementById("sPincode").value.trim() || null,
    coordinates: document.getElementById("sCoords").value.trim() || null,
    priority: document.getElementById("sPriority").value,
    reporterName: name,
    contact,
    photoName: uploadedPhotos[0] ? uploadedPhotos[0].name : null,
    photos: uploadedPhotos.map(p => ({ name: p.name, dataUrl: p.dataUrl })),
    statusIndex: 0,
    createdAt: new Date().toISOString()
  };

  const cases = loadJSON(STORAGE_CASES_KEY, []);
  cases.unshift(newCase);
  saveJSON(STORAGE_CASES_KEY, cases);

  document.getElementById("refIdDisplay").textContent = refId;
  document.getElementById("successSummary").textContent = `${categoryName} • ${location}${uploadedPhotos.length ? ` • ${uploadedPhotos.length} photo(s)` : ""}`;
  form.hidden = true;
  document.getElementById("successView").hidden = false;
});

document.getElementById("btnSubmitAnother").addEventListener("click", () => {
  form.reset();
  form.hidden = false;
  document.getElementById("successView").hidden = true;
});
