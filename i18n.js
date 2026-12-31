const LANG_KEY = "civicpulse_lang_v1";

const TRANSLATIONS = {
  en: {
    appSubtitle: "Citizen Guide & Complaints",
    heroTag: "Digital Citizen Guide",
    heroTitle: "Report civic issues in minutes",
    heroDesc: "Clear requirements, department timelines, and step-by-step next actions—all in one place.",
    statCategories: "Categories",
    statCases: "My Cases",
    statResponse: "Avg. Response",
    searchPlaceholder: "Search potholes, water, streetlights...",
    sectionCategories: "Complaint Categories",
    navDiscover: "Discover",
    navRegister: "Register",
    navGuide: "Guide",
    navCases: "My Cases",
    langToggle: "தமிழ்"
  },
  ta: {
    appSubtitle: "குடிமக்கள் வழிகாட்டி & புகார்கள்",
    heroTag: "டிஜிட்டல் குடிமக்கள் வழிகாட்டி",
    heroTitle: "சில நிமிடங்களில் நகராட்சி புகார் அளிக்கவும்",
    heroDesc: "தேவையான விவரங்கள், துறை காலக்கெடு மற்றும் அடுத்தகட்ட வழிகாட்டுதல்—அனைத்தும் ஒரே இடத்தில்.",
    statCategories: "பிரிவுகள்",
    statCases: "என் புகார்கள்",
    statResponse: "சராசரி பதில்",
    searchPlaceholder: "சாலை குழிகள், குடிநீர், தெருவிளக்கு தேடவும்...",
    sectionCategories: "புகார் பிரிவுகள்",
    navDiscover: "தேடுக",
    navRegister: "பதிவு",
    navGuide: "வழிகாட்டி",
    navCases: "என் புகார்கள்",
    langToggle: "EN"
  }
};

function getCurrentLang() {
  return localStorage.getItem(LANG_KEY) === "ta" ? "ta" : "en";
}

function applyLanguage(lang) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  document.documentElement.lang = lang;

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;
    if (dict[key]) el.textContent = dict[key];
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    if (dict[key]) el.placeholder = dict[key];
  });

  const btn = document.getElementById("btnLangToggle");
  if (btn) btn.textContent = dict.langToggle;
}

function toggleLanguage() {
  const next = getCurrentLang() === "en" ? "ta" : "en";
  localStorage.setItem(LANG_KEY, next);
  applyLanguage(next);
}

document.addEventListener("DOMContentLoaded", () => {
  applyLanguage(getCurrentLang());
  const btn = document.getElementById("btnLangToggle");
  if (btn) btn.addEventListener("click", toggleLanguage);
});
