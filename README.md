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