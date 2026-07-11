// js/doomLoader.js
//
// Carga perezosa del emulador. Nada de esto se descarga hasta que el Easter Egg
// se dispara (Konami code o secuencia de botones Vol+/Vol-/Vol+).
//
// Usamos js-dos v8 (DOSBox compilado a WASM) vía CDN oficial. La API v8 espera
// un elemento contenedor (no un <canvas> creado a mano) — js-dos crea su propio
// canvas interno dentro de ese contenedor. Ver README.md → "Integrar el emulador
// de Doom en producción" para instrucciones completas de cómo generar tu propio
// bundle .jsdos con el WAD de tu elección.

const JSDOS_CSS = "https://v8.js-dos.com/latest/js-dos.css";
const JSDOS_JS = "https://v8.js-dos.com/latest/js-dos.js";

// Bundle de PRUEBA: "Digger", un juego DOS ligero publicado en la CDN oficial
// de js-dos. Sirve para validar que todo el flujo (carga perezosa, contenedor,
// API) funciona end-to-end sin depender de que ya tengas tu propio bundle de
// Doom listo. Reemplaza esta URL por la de tu bundle real (ver README).
const DOOM_BUNDLE_URL = "https://v8.js-dos.com/bundles/digger.jsdos";

let loadingPromise = null;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
    document.head.appendChild(s);
  });
}

function loadStyle(href) {
  return new Promise((resolve, reject) => {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = href;
    l.onload = resolve;
    l.onerror = () => reject(new Error(`No se pudo cargar ${href}`));
    document.head.appendChild(l);
  });
}

async function ensureJsDosLoaded() {
  if (window.Dos) return;
  if (!loadingPromise) {
    loadingPromise = Promise.all([loadStyle(JSDOS_CSS), loadScript(JSDOS_JS)]);
  }
  await loadingPromise;
}

/**
 * Arranca el bundle .jsdos dentro del contenedor de la TV, detrás de los filtros
 * de scan lines y curvatura (que viven en capas CSS por encima, ver hardware.css).
 */
export async function startDoomEasterEgg({ container, onError }) {
  try {
    await ensureJsDosLoaded();
    container.hidden = false;
    container.innerHTML = "";

    const ci = await window.Dos(container, { url: DOOM_BUNDLE_URL });
    return ci;
  } catch (err) {
    console.warn("No se pudo iniciar el Easter Egg:", err);
    container.hidden = true;
    onError?.(err);
    return null;
  }
}
