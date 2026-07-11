// js/backPanel.js
// Puertos RCA con animación real de "enchufado": el cable está suelto en reposo,
// al hacer click se desliza/rota hasta encajar en el jack (con un pequeño rebote
// y un pulso de "chispa"), y solo entonces redirige al enlace correspondiente.

const CABLE_COLORS = {
  github: "#E53935",
  linkedin: "#F5F5F5",
  email: "#FDD835",
};

const CABLES = [
  { key: "github", label: "GitHub", href: "https://github.com/LovableRelic000" },
  { key: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/adrian-felipe-lara-torres-5a2782237/" },
  { key: "email", label: "Correo", href: "mailto:adrianfelilara@gmail.com" },
];

const CABLE_SVG = `
  <svg viewBox="0 0 90 90" aria-hidden="true">
    <path class="rca-port__cable-wire" d="M85,85 Q60,60 27,22" />
    <circle class="rca-port__cable-plug" cx="23" cy="18" r="14" />
    <circle class="rca-port__cable-plug-core" cx="23" cy="18" r="5" />
  </svg>
`;

export function renderBackPanel() {
  const container = document.getElementById("backPanelPorts");
  if (!container) return;

  container.innerHTML = CABLES.map(
    (c) => `
      <div class="rca-port" data-cable="${c.key}" style="--cable-color:${CABLE_COLORS[c.key]}">
        <div class="rca-port__jack" aria-hidden="true"></div>
        <span class="rca-port__spark" aria-hidden="true"></span>
        <button class="rca-port__cable-btn" data-href="${c.href}" aria-label="Conectar ${c.label}">
          ${CABLE_SVG}
        </button>
        <span class="rca-port__label">${c.label}</span>
      </div>
    `
  ).join("");

  container.addEventListener("click", (e) => {
    const cableBtn = e.target.closest(".rca-port__cable-btn");
    if (!cableBtn || cableBtn.classList.contains("is-plugged")) return;

    const port = cableBtn.closest(".rca-port");
    const href = cableBtn.dataset.href;

    cableBtn.classList.add("is-plugged");
    port.classList.add("is-connecting");

    // Espera a que termine la animación de "enchufado" antes de redirigir,
    // así el usuario alcanza a ver la conexión antes de salir de la página.
    cableBtn.addEventListener(
      "transitionend",
      () => {
        window.open(href, href.startsWith("mailto:") ? "_self" : "_blank", "noopener");
      },
      { once: true }
    );
  });

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}
