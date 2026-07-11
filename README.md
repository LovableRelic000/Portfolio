# Portafolio VHS/CRT — Adrian Lara

Portafolio construido con HTML/CSS/JS puro (ES modules nativos, sin bundler) para
que sea fácil de leer, editar y desplegar en cualquier hosting estático.

## Cómo correrlo localmente

Los ES modules requieren servirse por HTTP (no `file://`). Cualquiera de estas opciones funciona:

```bash
# Opción 1: con Python
python3 -m http.server 8080

# Opción 2: con Node (npx, sin instalar nada global)
npx serve .
```

Luego abre `http://localhost:8080`.

## Estructura

```
index.html
css/
  base.css        reset + utilidades compartidas (incluye .hard-panel: bordes+sombra dura)
  themes.css       los 3 temas como custom properties sobre [data-theme]
  navbar.css       navbar + botonera física de temas
  hero.css
  manual.css       sección "Sobre mí" estilo manual impreso
  stack.css        sección "Con qué trabajo" (marquee dinámico) + placa "Built With"
  hardware.css     estante VHS + TV CRT (la pieza más grande)
  footer.css       panel trasero con cables RCA
js/
  main.js          orquesta todo — punto de entrada
  themeManager.js  toggle de 3 temas + localStorage + View Transitions API
  skills.js        tags de habilidades de la sección "Sobre mí" (editar el array SKILLS)
  stack.js         renderiza el marquee de tecnologías y la placa "Built With"
  vhsShelf.js       lee data/projects.json, renderiza estuches y anima el vuelo de la cassette
  crtScreen.js     estado de la TV: power, estática, páginas del menú
  githubData.js    estrategia de datos: fetch en vivo > caché build-time > fallback
  backPanel.js     cables RCA (GitHub / LinkedIn / Email) con animación de conexión
  easterEgg.js     detecta Konami Code y secuencia de botones Vol+/Vol-/Vol+
  doomLoader.js    carga perezosa de js-dos, solo al dispararse el Easter Egg
data/
  projects.json      fuente de verdad de proyectos (data-driven UI)
  github-cache.json  caché pre-generada, ver scripts/fetch-github-data.mjs
  stack.json         tecnologías que sabes usar, agrupadas por categoría (sección "Con qué trabajo")
  built-with.json    tecnologías usadas para construir el propio sitio (placa bajo la TV)
scripts/
  fetch-github-data.mjs  regenera github-cache.json en cada deploy (build-time)
```

## Cómo agregar/editar un proyecto

Edita `data/projects.json`. Cada objeto necesita:

```json
{
  "id": "proj-05",
  "label": "VOL. 05",
  "title": "Nombre del proyecto",
  "owner": "tu-usuario-github",
  "repo": "nombre-del-repo",
  "color": "#FF6B35",
  "fallbackDescription": "...",
  "fallbackLanguages": [{ "name": "TypeScript", "pct": 60 }],
  "fallbackUpdated": "2026-07-01"
}
```

Luego corre `node scripts/fetch-github-data.mjs` para refrescar `github-cache.json`
con los datos reales de GitHub (descripción, lenguajes, última actualización).

## Cómo llenar las secciones nuevas

**"Con qué trabajo" (`#stack`)** — dos partes:
1. El texto de presentación: edita directamente el `<p id="stackBio">` en `index.html`
   (está marcado con `[Editar]` para que sea fácil de encontrar).
2. Las filas de tecnologías con scroll: edita `data/stack.json`. Cada categoría es
   `{ "id": "...", "label": "Nombre visible", "items": ["Tech1", "Tech2", ...] }`.
   Agrega, quita o reordena categorías libremente — el marquee se genera solo.

**Placa "Built With" (bajo la TV)** — edita `data/built-with.json`. Cada entrada es
`{ "name": "...", "note": "..." }` (el campo `note` es opcional, aparece atenuado
junto al nombre). Ya viene pre-llenada con las tecnologías reales usadas para
construir este sitio; actualízala si agregas o quitas dependencias.

## Antes de publicar — pendientes que dejé marcados

1. **Reemplaza los `owner`/`repo` de ejemplo** en `projects.json` por tus repos reales,
   y corre el script de build-time.
2. **Enlaces del footer** (`js/backPanel.js`): cambia las URLs de GitHub/LinkedIn/email
   por las tuyas.
3. **Easter Egg de Doom**: ver la sección dedicada más abajo, "Integrar el
   emulador de Doom en producción".
4. **Galería de proyectos** (`js/crtScreen.js`, página "Galería"): hoy son placeholders.
   Puedes agregar un campo `images: []` a cada proyecto en `projects.json` y mapearlo ahí.
5. **Rendimiento en mobile**: ya dejé una clase `.crt__screen.is-playing-doom` que se
   activa automáticamente al arrancar el Easter Egg y aligera el `box-shadow` de la
   viñeta y quita la transformación de perspectiva (ver `hardware.css`). Si en tu
   prueba en un celular real sigue habiendo lag, el siguiente paso sería también
   ocultar `.crt__scanlines` mientras Doom corre.

## Integrar el emulador de Doom en producción

El error 404 que viste (`NoSuchKey`) era porque la URL de ejemplo original apuntaba
a un bundle inventado que nunca existió en la CDN — mi error, ya está corregido.
Ahora mismo `js/doomLoader.js` apunta a un bundle real y público (`digger.jsdos`,
un juego DOS ligero de la propia CDN de js-dos) solo para que puedas confirmar que
todo el flujo funciona de punta a punta: carga perezosa, contenedor, API, filtros
de la TV. **Ese no es Doom** — es tu siguiente paso reemplazarlo por tu propio bundle.

### ¿Qué es un bundle `.jsdos`?

Es simplemente un `.zip` renombrado a `.jsdos` que contiene el ejecutable del juego
más un archivo de configuración obligatorio:

```
mi-doom.jsdos          (es un .zip)
├── DOOM.EXE            ← tu ejecutable/WAD
└── .jsdos/
    └── dosbox.conf      ← OBLIGATORIO, incluye un [autoexec] que lanza el juego
```

Un `dosbox.conf` mínimo se ve así:

```ini
[autoexec]
DOOM.EXE
```

### Camino recomendado: Game Studio (sin tocar nada a mano)

1. Consigue un WAD que puedas distribuir legalmente. La opción más simple y sin
   ambigüedad de licencia es **Freedoom** (freedoom.github.io), un reemplazo
   100% libre y gratuito compatible con el motor de Doom — ideal para un
   portafolio público. Si prefieres el Doom original, el shareware `DOOM1.WAD`
   es de distribución libre (no el juego completo), consíguelo de una fuente
   confiable como el archivo de idgames.
2. Ve a **dos.zone → Game Studio** (la herramienta oficial de la comunidad js-dos).
3. Sube tu WAD/ejecutable ahí; Game Studio arma el `.jsdos` completo por ti,
   generando el `dosbox.conf` correcto automáticamente. No necesitas escribir
   configuración de DOSBox a mano.
4. Descarga el `.jsdos` resultante y súbelo a tu propio hosting (o usa la URL
   que te da dos.zone directamente si prefieres no alojarlo tú).
5. En `js/doomLoader.js`, reemplaza:
   ```js
   const DOOM_BUNDLE_URL = "https://v8.js-dos.com/bundles/digger.jsdos";
   ```
   por la URL de tu bundle real.

### Camino manual (si quieres control total)

Si prefieres armar el `.jsdos` tú mismo: crea una carpeta con tu WAD/EXE, agrega
`.jsdos/dosbox.conf` con el `[autoexec]` correspondiente, comprime todo como
`.zip` y renómbralo a `.jsdos`. La documentación oficial de referencia está en
[js-dos.com/jsdos-bundle.html](https://js-dos.com/jsdos-bundle.html).

### Notas importantes

- **Siempre por HTTP**, nunca `file://` — igual que el resto del sitio.
- La API que ya está integrada en `doomLoader.js` es la v8 actual:
  `window.Dos(contenedorDiv, { url: bundleUrl })`. js-dos crea su propio
  `<canvas>` dentro de `#doomContainer` — por eso el HTML ya no tiene un
  `<canvas>` fijo, tiene un `<div>` vacío que js-dos llena en tiempo de ejecución.
- Verifica el resultado en la consola del navegador si algo falla — `onError`
  en `main.js` ya captura y muestra un mensaje en pantalla en vez de dejarlo
  en silencio.
- **Licencias**: los WADs comerciales de id Software están protegidos por
  copyright — no los distribuyas en un repo público. Freedoom o el shareware
  `DOOM1.WAD` evitan ese problema por completo.

## Notas de diseño

- **Fondo decorativo global** (`.site-bg-grid` en `css/base.css`): capa fija con
  iconos retro (cassette, VHS, disco, TV) en tono `--ink`, cubre toda la página
  detrás de hero/manual/stack/hardware. Navbar y footer pintan su propio fondo
  sólido encima, así que ahí no se ve — es intencional. Usa `currentColor` dentro
  del SVG embebido para heredar automáticamente el tono correcto de cada tema.
- **Sección "IA en el flujo de trabajo"** (antes "Con qué trabajo"): terminal con
  líneas que aparecen progresivamente al entrar en pantalla (`js/stack.js` →
  `renderWorkflowLog`, editar el array `WORKFLOW_LOG_LINES`), más las filas de
  herramientas con scroll infinito debajo, cuyo contenido vive en `data/stack.json`.
  Edita ese JSON para agregar/quitar categorías o herramientas.

- Los 3 temas cambian `--bg`, `--text`, `--ink`, `--panel` (carcasa TV), `--accent`.
  Si más adelante decides quedarte con uno solo, basta con borrar los otros dos
  bloques en `css/themes.css` y el botón correspondiente en el navbar.
- Todos los "paneles duros" (VHS, manual, CTA) comparten el patrón
  `border: Npx solid var(--ink); box-shadow: Xpx Ypx 0px var(--ink);` — es la firma
  visual del sitio, mantenla consistente si agregas nuevos componentes.
