// js/crtScreen.js
// Controla la TV: encendido/apagado, flash de estática al insertar cinta,
// navegación entre páginas (Sinopsis / Galería / Código) y render de datos
// del proyecto (incluye datos de GitHub vía githubData.js).

import { getRepoData } from "./githubData.js";

const PAGES = ["sinopsis", "galeria", "codigo"];

export function initCrtScreen() {
  const screen = document.getElementById("crtScreen");
  const content = document.getElementById("crtContent");
  const idle = document.getElementById("crtIdle");
  const menu = document.getElementById("crtMenu");
  const staticOverlay = document.getElementById("staticOverlay");
  const btnPower = document.getElementById("btnPower");

  let currentProject = null;
  let currentRepoData = null;
  let currentPage = "sinopsis";
  let isPowered = true;

  menu.querySelectorAll(".crt__menu-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!currentProject) return;
      currentPage = btn.dataset.page;
      menu.querySelectorAll(".crt__menu-btn").forEach((b) =>
        b.classList.toggle("is-active", b === btn)
      );
      renderPage();
    });
  });

  btnPower.addEventListener("click", () => {
    isPowered = !isPowered;
    screen.style.opacity = isPowered ? "1" : "0.08";
    screen.style.filter = isPowered ? "none" : "grayscale(1) brightness(0.3)";
  });

  async function loadProject(project) {
    currentProject = project;
    currentPage = "sinopsis";
    menu.querySelectorAll(".crt__menu-btn").forEach((b) =>
      b.classList.toggle("is-active", b.dataset.page === "sinopsis")
    );

    // Flash de estática (~200ms) simulando cambio de señal analógica
    idle.style.display = "none";
    staticOverlay.classList.add("is-flashing");
    screen.classList.add("is-static");
    content.innerHTML = `<p class="crt__loading">SINTONIZANDO…</p>`;

    setTimeout(() => {
      staticOverlay.classList.remove("is-flashing");
      screen.classList.remove("is-static");
    }, 200);

    currentRepoData = await getRepoData(project);
    renderPage();
  }

  function renderPage() {
    if (!currentProject || !currentRepoData) return;
    const p = currentProject;
    const gh = currentRepoData;

    if (currentPage === "sinopsis") {
      content.innerHTML = `
        <div class="crt__project">
          <h3 class="crt__project-title">${p.title}</h3>
          <p class="crt__project-meta">${p.owner}/${p.repo} · actualizado ${gh.updatedAt || "—"}</p>
          <p class="crt__project-desc">${gh.description || "Sin descripción disponible."}</p>
        </div>
      `;
    } else if (currentPage === "galeria") {
      const images = p.images || [];
      const galleryHtml =
        images.length > 0
          ? images
              .map(
                (src, i) => `
                <div class="crt__gallery-tile crt__gallery-tile--img">
                  <img src="${src}" alt="Captura ${i + 1} de ${p.title}" loading="lazy" />
                </div>
              `
              )
              .join("")
          : `
            <div class="crt__gallery-tile">Captura 01<br/>(agregar imagen)</div>
            <div class="crt__gallery-tile">Captura 02<br/>(agregar imagen)</div>
          `;

      content.innerHTML = `
        <div class="crt__project">
          <h3 class="crt__project-title">${p.title} — Galería</h3>
          <div class="crt__gallery">${galleryHtml}</div>
        </div>
      `;
    } else if (currentPage === "codigo") {
      const langs = gh.languages || [];
      content.innerHTML = `
        <div class="crt__project">
          <h3 class="crt__project-title">${p.title} — Código</h3>
          <div class="crt__lang-list">
            ${langs
              .map(
                (l) => `
                <div class="crt__lang-row" style="color:${p.color}">
                  <span>${l.name}</span>
                  <span class="crt__lang-bar-track">
                    <span class="crt__lang-bar-fill" style="width:${l.pct}%"></span>
                  </span>
                  <span>${l.pct}%</span>
                </div>
              `
              )
              .join("")}
          </div>
          <a class="crt__code-link" href="${gh.url}" target="_blank" rel="noopener noreferrer">
            Ver repositorio ↗
          </a>
        </div>
      `;
    }
  }

  return {
    loadProject,
    getDoomContainer: () => document.getElementById("doomContainer"),
    getScreenEl: () => screen,
    getContentEl: () => content,
  };
}
