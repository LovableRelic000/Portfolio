// js/vhsShelf.js
// Renderiza los estuches VHS (vista POV bajo la TV) a partir de data/projects.json.
// Al hacer click/tap: (1) el estuche "salta" un poco, (2) se clona una cassette
// que vuela físicamente desde el estuche hasta la ranura de la TV, calculando
// coordenadas reales con getBoundingClientRect para que funcione en cualquier
// tamaño de pantalla, y (3) al llegar, dispara onSelect() para que crtScreen.js
// haga el flash de estática y cargue el proyecto.

export async function loadProjects() {
  const res = await fetch("data/projects.json");
  if (!res.ok) throw new Error("No se pudo cargar data/projects.json");
  return res.json();
}

function flyToSlot(sourceBox, project) {
  const slot = document.getElementById("crtSlot");
  if (!slot) return Promise.resolve();

  const startRect = sourceBox.getBoundingClientRect();
  const endRect = slot.getBoundingClientRect();

  const cassette = document.createElement("div");
  cassette.className = "flying-cassette";
  cassette.style.setProperty("--case-color", project.color);
  cassette.innerHTML = `
    <span class="flying-cassette__reel"></span>
    <span class="flying-cassette__reel"></span>
  `;

  const startW = startRect.width * 0.9;
  const startH = startRect.height * 0.22;
  Object.assign(cassette.style, {
    left: `${startRect.left + startRect.width * 0.05}px`,
    top: `${startRect.top - startH * 0.4}px`,
    width: `${startW}px`,
    height: `${startH}px`,
  });
  document.body.appendChild(cassette);

  const endX = endRect.left + endRect.width / 2 - (startRect.left + startW / 2);
  const endY = endRect.top + endRect.height / 2 - (startRect.top - startH * 0.4 + startH / 2);

  const animation = cassette.animate(
    [
      { transform: "translate(0, 0) scale(1)", opacity: 1, offset: 0 },
      { transform: "translate(0, -18px) scale(1.03)", opacity: 1, offset: 0.18 },
      { transform: `translate(${endX}px, ${endY}px) scale(0.35)`, opacity: 0.9, offset: 1 },
    ],
    { duration: 620, easing: "cubic-bezier(0.5, 0, 0.3, 1)", fill: "forwards" }
  );

  slot.classList.add("is-receiving");

  return animation.finished.then(() => {
    cassette.remove();
    slot.classList.remove("is-receiving");
  });
}

export function renderVhsShelf(projects, { onSelect }) {
  const shelf = document.getElementById("vhsShelf");
  if (!shelf) return;

  shelf.innerHTML = projects
    .map(
      (p) => `
      <button
        class="vhs-box"
        style="--case-color:${p.color}"
        data-project-id="${p.id}"
        aria-label="Cargar proyecto ${p.title}"
      >
        <span class="vhs-box__label">${p.label}</span>
        <span class="vhs-box__title">${p.title}</span>
      </button>
    `
    )
    .join("");

  shelf.addEventListener("click", async (e) => {
    const btn = e.target.closest(".vhs-box");
    if (!btn) return;

    const project = projects.find((p) => p.id === btn.dataset.projectId);
    if (!project) return;

    shelf.querySelectorAll(".vhs-box").forEach((t) => t.classList.remove("is-active"));
    btn.classList.add("is-active");

    // Espera a que la cassette "llegue" a la TV antes de disparar la carga,
    // así la estática de la pantalla coincide con la inserción visual.
    await flyToSlot(btn, project);
    onSelect(project);
  });
}
