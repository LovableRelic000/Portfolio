// scripts/fetch-github-data.mjs
//
// Ejecuta esto en tu pipeline de deploy (o manualmente antes de subir cambios):
//   node scripts/fetch-github-data.mjs
//
// Lee data/projects.json, golpea la API pública de GitHub UNA sola vez por repo
// (en build-time, no en el navegador del visitante) y escribe data/github-cache.json.
// Así evitamos el rate limit de 60 req/hora que sufriría cada visitante si el
// fetch se hiciera en vivo desde el cliente.
//
// Si quieres autenticar (5000 req/hora en vez de 60), exporta GITHUB_TOKEN
// antes de correr el script: GITHUB_TOKEN=ghp_xxx node scripts/fetch-github-data.mjs

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectsPath = path.join(__dirname, "..", "data", "projects.json");
const cachePath = path.join(__dirname, "..", "data", "github-cache.json");

const token = process.env.GITHUB_TOKEN;
const headers = {
  Accept: "application/vnd.github+json",
  ...(token ? { Authorization: `Bearer ${token}` } : {})
};

async function fetchRepoData(owner, repo) {
  const [repoRes, langRes] = await Promise.all([
    fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers }),
    fetch(`https://api.github.com/repos/${owner}/${repo}/languages`, { headers })
  ]);

  if (!repoRes.ok) {
    throw new Error(`repos/${owner}/${repo} -> HTTP ${repoRes.status}`);
  }

  const repoJson = await repoRes.json();
  const langJson = langRes.ok ? await langRes.json() : {};

  const totalBytes = Object.values(langJson).reduce((a, b) => a + b, 0) || 1;
  const languages = Object.entries(langJson)
    .map(([name, bytes]) => ({ name, pct: Math.round((bytes / totalBytes) * 100) }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 4);

  return {
    description: repoJson.description || "",
    languages,
    updatedAt: (repoJson.pushed_at || repoJson.updated_at || "").slice(0, 10),
    url: repoJson.html_url
  };
}

async function main() {
  const projects = JSON.parse(await readFile(projectsPath, "utf-8"));
  const cache = { _meta: { generatedAt: new Date().toISOString() } };

  for (const project of projects) {
    const key = `${project.owner}/${project.repo}`;
    try {
      cache[key] = await fetchRepoData(project.owner, project.repo);
      console.log(`✔ ${key}`);
    } catch (err) {
      console.warn(`✘ ${key}: ${err.message} — se usará el fallback del JSON en runtime`);
    }
  }

  await writeFile(cachePath, JSON.stringify(cache, null, 2));
  console.log(`\nEscrito: ${cachePath}`);
}

main();
