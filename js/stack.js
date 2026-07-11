// js/stack.js
// Dos piezas independientes, ambas data-driven:
//   1. renderWorkflowLog(): "terminal" con líneas sobre cómo integro IA al flujo
//      de trabajo (modelos locales, generación de imagen). Aparecen progresivamente
//      cuando la sección entra en pantalla.
//   2. renderStackShowcase(): filas de herramientas con scroll infinito (marquee),
//      leídas de data/stack.json.
//   3. renderBuiltWithPlate(): placa tipo "spec sheet" con las tecnologías usadas
//      para construir el propio sitio, leída de data/built-with.json. Va debajo de la TV.

async function loadJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`No se pudo cargar ${path}`);
  return res.json();
}

// EDITA: cambia estas líneas por tu propia forma de trabajar con IA.
const WORKFLOW_LOG_LINES = [
  "Corriendo modelos de lenguaje en local para prototipar features sin depender de una API externa.",
  "Generando imágenes con checkpoints para explorar variaciones de diseño y assets en minutos.",
  "Armando pipelines nodo por nodo cuando necesito control fino sobre cada paso del proceso.",
  "Integrando todo esto al mismo flujo donde escribo y reviso código."
];

export function renderWorkflowLog() {
  const container = document.getElementById("stackBio");
  if (!container) return;

  container.innerHTML = WORKFLOW_LOG_LINES.map(
    (line, i) => `<p class="stack__terminal-line" style="--line-index:${i}">${line}</p>`
  ).join("") + `<p class="stack__terminal-line stack__terminal-line--cursor" style="--line-index:${WORKFLOW_LOG_LINES.length}"><span class="stack__cursor">▌</span></p>`;

  // Revela las líneas progresivamente solo cuando la sección entra en pantalla,
  // en vez de gastarlo todo mientras el usuario sigue arriba en el Hero.
  const section = document.getElementById("stack");
  if (!section || typeof IntersectionObserver === "undefined") {
    container.classList.add("is-visible");
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          container.classList.add("is-visible");
          observer.disconnect();
        }
      });
    },
    { threshold: 0.35 }
  );
  observer.observe(section);
}

export async function renderStackShowcase() {
  const container = document.getElementById("stackCategories");
  if (!container) return;

  const categories = await loadJSON("data/stack.json");

  container.innerHTML = categories
    .map((cat) => {
      // Se duplica la lista para lograr un loop de scroll continuo sin salto.
      const chips = cat.items
        .map(
          (item) => `
          <span class="stack-chip">
            <span class="stack-chip__dot" aria-hidden="true"></span>${item}
          </span>
        `
        )
        .join("");

      return `
        <div class="stack-row">
          <span class="stack-row__label">${cat.label}</span>
          <div class="stack-row__track-wrap" tabindex="0" aria-label="Herramientas de ${cat.label}, desplazamiento continuo">
            <div class="stack-row__track">${chips}${chips}</div>
          </div>
        </div>
      `;
    })
    .join("");
}

export async function renderBuiltWithPlate() {
  const list = document.getElementById("builtWithList");
  if (!list) return;

  const items = await loadJSON("data/built-with.json");

  list.innerHTML = items
    .map(
      (i) => `<li class="built-with__item">${i.name}${i.note ? `<span>· ${i.note}</span>` : ""}</li>`
    )
    .join("");
}
