// js/skills.js
// Lista de habilidades renderizada como tags caricaturizados con "brinco" en hover (CSS).

const SKILLS = [
  "JavaScript", "TypeScript", "React", "Node.js",
  "Python", "CSS", "REST APIs", "MySQL",
  "Docker", "Git", "LLMs", "AWS"
];

export function renderSkills() {
  const grid = document.getElementById("skillsGrid");
  if (!grid) return;

  grid.innerHTML = SKILLS.map(
    (skill) => `
      <div class="skill-tag">
        <span class="skill-tag__dot" aria-hidden="true"></span>
        <span>${skill}</span>
      </div>
    `
  ).join("");
}
