// js/githubData.js
//
// Estrategia de datos (ver observación (a) de la propuesta técnica):
// 1. Fuente principal: data/github-cache.json, generada por scripts/fetch-github-data.mjs
//    en build-time. Esto evita que cada visitante consuma el rate limit de 60 req/hora
//    de la API pública de GitHub.
// 2. Mejora opcional: si LIVE_FETCH está en true, se intenta un fetch en vivo al cargar
//    un proyecto por primera vez, cacheado en sessionStorage para no repetirlo en la
//    misma sesión. Si falla (rate limit, offline, CORS), se cae en silencio al paso 3.
// 3. Fallback final: fallbackDescription / fallbackLanguages / fallbackUpdated definidos
//    directamente en data/projects.json, así la cinta nunca se ve "vacía".

const LIVE_FETCH = true;
const SESSION_CACHE_PREFIX = "gh-live-";

let buildTimeCache = null;

async function loadBuildTimeCache() {
  if (buildTimeCache) return buildTimeCache;
  try {
    const res = await fetch("data/github-cache.json");
    buildTimeCache = res.ok ? await res.json() : {};
  } catch {
    buildTimeCache = {};
  }
  return buildTimeCache;
}

async function tryLiveFetch(owner, repo) {
  const sessionKey = SESSION_CACHE_PREFIX + owner + "/" + repo;
  const cached = sessionStorage.getItem(sessionKey);
  if (cached) return JSON.parse(cached);

  const [repoRes, langRes] = await Promise.all([
    fetch(`https://api.github.com/repos/${owner}/${repo}`),
    fetch(`https://api.github.com/repos/${owner}/${repo}/languages`)
  ]);

  if (!repoRes.ok) throw new Error(`GitHub API ${repoRes.status}`);

  const repoJson = await repoRes.json();
  const langJson = langRes.ok ? await langRes.json() : {};
  const totalBytes = Object.values(langJson).reduce((a, b) => a + b, 0) || 1;

  const data = {
    description: repoJson.description || "",
    languages: Object.entries(langJson)
      .map(([name, bytes]) => ({ name, pct: Math.round((bytes / totalBytes) * 100) }))
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 4),
    updatedAt: (repoJson.pushed_at || repoJson.updated_at || "").slice(0, 10),
    url: repoJson.html_url
  };

  sessionStorage.setItem(sessionKey, JSON.stringify(data));
  return data;
}

/**
 * Devuelve los datos de un repo combinando: fetch en vivo > caché de build > fallback del JSON.
 * Siempre resuelve (nunca rechaza) para que la UI tenga algo que mostrar.
 */
export async function getRepoData(project) {
  const { owner, repo } = project;
  const fallback = {
    description: project.fallbackDescription,
    languages: project.fallbackLanguages,
    updatedAt: project.fallbackUpdated,
    url: `https://github.com/${owner}/${repo}`,
    source: "fallback"
  };

  if (LIVE_FETCH) {
    try {
      const live = await tryLiveFetch(owner, repo);
      return { ...live, source: "live" };
    } catch {
      // silencioso: cae a la caché de build, luego al fallback
    }
  }

  const cache = await loadBuildTimeCache();
  const cached = cache[`${owner}/${repo}`];
  if (cached) return { ...cached, source: "cache" };

  return fallback;
}
