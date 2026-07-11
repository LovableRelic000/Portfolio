// js/easterEgg.js
// Dos disparadores independientes para "Can it run Doom?":
//   1. Konami Code por teclado: ↑ ↑ ↓ ↓ ← → ← → B A
//   2. Secuencia de botones físicos de la TV: Vol+ -> Vol- -> Vol+
// Ambos llaman a la misma función onTrigger cuando se completan.

const KONAMI_SEQUENCE = [
  "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
  "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight",
  "b", "a"
];

const BUTTON_SEQUENCE = ["up", "down", "up"];
const BUTTON_SEQUENCE_TIMEOUT_MS = 1500;

export function initEasterEggTriggers({ onTrigger }) {
  // --- Trigger 1: teclado ---
  let konamiProgress = [];
  window.addEventListener("keydown", (e) => {
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    konamiProgress.push(key);
    konamiProgress = konamiProgress.slice(-KONAMI_SEQUENCE.length);

    if (konamiProgress.join(",") === KONAMI_SEQUENCE.join(",")) {
      konamiProgress = [];
      onTrigger("keyboard");
    }
  });

  // --- Trigger 2: botones físicos Vol+/Vol- ---
  const btnUp = document.getElementById("btnVolUp");
  const btnDown = document.getElementById("btnVolDown");
  let buttonProgress = [];
  let resetTimer = null;

  function registerPress(step) {
    clearTimeout(resetTimer);
    buttonProgress.push(step);
    buttonProgress = buttonProgress.slice(-BUTTON_SEQUENCE.length);

    if (buttonProgress.join(",") === BUTTON_SEQUENCE.join(",")) {
      buttonProgress = [];
      onTrigger("buttons");
      return;
    }

    resetTimer = setTimeout(() => {
      buttonProgress = [];
    }, BUTTON_SEQUENCE_TIMEOUT_MS);
  }

  btnUp?.addEventListener("click", () => registerPress("up"));
  btnDown?.addEventListener("click", () => registerPress("down"));
}
