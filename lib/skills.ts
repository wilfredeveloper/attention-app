// A course's skill map, read from <course>/SKILLS.md (the teach skill writes it; format in
// skills/teach/SKILLS-FORMAT.md). Pure: the caller reads the file.

export type Subskill = { name: string; level: number; evidence: string };
export type SkillMap = { target: number; focus: string | null; skills: Subskill[] };

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((c) => c.trim());

/** The map in a SKILLS.md, or null when it has no table rows with a level 0 to 5. */
export function parseSkills(md: string): SkillMap | null {
  const skills: Subskill[] = [];
  let target = 4;
  let focus: string | null = null;
  for (const line of md.split("\n")) {
    const t = /^\s*\**target\**\s*:\s*\**\s*([0-5])\b/i.exec(line);
    if (t) target = Number(t[1]);
    const f = /^\s*\**(?:current\s+)?focus\**\s*:\s*\**\s*(.+?)\s*\**\s*$/i.exec(line);
    if (f) focus = f[1];
    if (!line.trim().startsWith("|")) continue;
    const [name, level, ...rest] = cells(line);
    const m = /^\**([0-5])(?:\s*\/\s*5)?\**$/.exec(level ?? "");
    if (!name || !m) continue; // the header row, the --- row, or a row without a level
    skills.push({ name: name.replace(/^\*\*|\*\*$/g, ""), level: Number(m[1]), evidence: rest.join(" | ") });
  }
  return skills.length ? { target, focus, skills } : null;
}

/** How far the whole map is towards its target, 0 to 1. */
export const overall = (m: SkillMap) =>
  m.skills.reduce((s, x) => s + Math.min(x.level, m.target), 0) / (m.skills.length * m.target || 1);
