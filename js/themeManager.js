// js/themeManager.js
// Maneja el conmutador de 3 estados y persiste la elección en localStorage.

const STORAGE_KEY = "adrianlara-portfolio-theme";
const THEMES = ["industrial", "hacker", "lofi"];
const DEFAULT_THEME = "industrial";

function supportsViewTransitions() {
  return typeof document.startViewTransition === "function";
}

export function initThemeManager() {
  const body = document.body;
  const buttons = document.querySelectorAll("[data-theme-btn]");

  const saved = localStorage.getItem(STORAGE_KEY);
  const initial = THEMES.includes(saved) ? saved : DEFAULT_THEME;
  applyTheme(initial, { instant: true });

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const theme = btn.dataset.themeBtn;
      applyTheme(theme);
    });
  });

  function applyTheme(theme, { instant = false } = {}) {
    const doApply = () => {
      body.setAttribute("data-theme", theme);
      buttons.forEach((btn) => {
        const isActive = btn.dataset.themeBtn === theme;
        btn.setAttribute("aria-pressed", String(isActive));
      });
      localStorage.setItem(STORAGE_KEY, theme);
    };

    if (!instant && supportsViewTransitions()) {
      document.startViewTransition(doApply);
    } else {
      doApply();
    }
  }
}
