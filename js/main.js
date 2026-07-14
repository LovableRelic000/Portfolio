// js/main.js — punto de entrada del portafolio

import { initThemeManager } from "./themeManager.js";
import { renderSkills } from "./skills.js";
import { renderWorkflowLog, renderStackShowcase, renderBuiltWithPlate } from "./stack.js";
import { loadProjects, renderVhsShelf } from "./vhsShelf.js";
import { initCrtScreen } from "./crtScreen.js";
import { renderBackPanel } from "./backPanel.js";
import { initEasterEggTriggers } from "./easterEgg.js";
import { startDoomEasterEgg } from "./doomLoader.js";

async function main() {
  initThemeManager();
  renderSkills();
  renderWorkflowLog();
  renderStackShowcase();
  renderBuiltWithPlate();
  renderBackPanel();

  const crt = initCrtScreen();

  const projects = await loadProjects();
  renderVhsShelf(projects, { onSelect: (project) => crt.loadProject(project) });

  // CTA del hero -> scroll suave a la zona de hardware
  document.getElementById("ctaScroll")?.addEventListener("click", () => {
    document.getElementById("proyectos")?.scrollIntoView({ behavior: "smooth" });
  });

  // Menú hamburguesa en mobile
  const burger = document.getElementById("burgerBtn");
  const links = document.querySelector(".navbar__links");
  burger?.addEventListener("click", () => {
    const isOpen = links.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(isOpen));
  });
  links?.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      links.classList.remove("is-open");
      burger?.setAttribute("aria-expanded", "false");
    })
  );

  // Easter Egg: Doom
  let doomTriggered = false;
  initEasterEggTriggers({
    onTrigger: async () => {
      if (doomTriggered) return;
      doomTriggered = true;

      const container = crt.getDoomContainer();
      const contentEl = crt.getContentEl();
      const screenEl = crt.getScreenEl();

      contentEl.innerHTML = `<p class="crt__loading">CARGANDO MODO DE SERVICIO…</p>`;
      screenEl.classList.add("is-playing-doom"); // aligera filtros costosos mientras corre

      const ci = await startDoomEasterEgg({
        container,
        onReady: () => {
          // El emulador ya está pintando en el contenedor: escondemos nuestro
          // propio texto de "cargando" para que no se quede pegado encima.
          contentEl.style.display = "none";
        },
        onError: () => {
          contentEl.innerHTML = `<p class="crt__error">No se pudo cargar el modo de servicio. Revisa tu conexión o intenta de nuevo más tarde.</p>`;
          screenEl.classList.remove("is-playing-doom");
          doomTriggered = false;
        }
      });

      // Respaldo: si por lo que sea el evento "emu-ready" nunca llega,
      // igual escondemos el texto de carga pasados unos segundos.
      if (ci) setTimeout(() => { contentEl.style.display = "none"; }, 4000);
    }
  });
}

main();
