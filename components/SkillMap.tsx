// A course's skill map (SKILLS.md) on its course page: each subskill's level 0 to 5 as five pips, the target marked,
// the current focus called out. Server component; looks in app/library-theme.css (.sk-*).

import { promises as fs } from "node:fs";
import path from "node:path";
import { LEARNING } from "@/lib/paths";
import { overall, parseSkills } from "@/lib/skills";

const MEANING = ["unaware", "heard of it", "can follow along", "can do with help", "can do independently", "can teach it"];

export default async function SkillMap({ course }: { course: string }) {
  const md = await fs.readFile(path.join(LEARNING, course, "SKILLS.md"), "utf8").catch(() => "");
  const map = parseSkills(md);
  if (!map) return null;
  return (
    <section className="sk" aria-label="Skill map">
      <p className="aside-heading">
        Skill map <span className="sk-overall">{Math.round(overall(map) * 100)}% to target</span>
      </p>
      <ul className="sk-list">
        {map.skills.map((s) => (
          <li key={s.name} className="sk-row" data-focus={s.name === map.focus ? "" : undefined} title={s.evidence || undefined}>
            <span className="sk-name">{s.name}</span>
            <span className="sk-pips" aria-label={`Level ${s.level} of 5: ${MEANING[s.level]}`}>
              {[1, 2, 3, 4, 5].map((i) => (
                <i key={i} data-on={i <= s.level ? "" : undefined} data-target={i === map.target ? "" : undefined} />
              ))}
            </span>
            <small className="sk-level">
              {s.level}/5 · {MEANING[s.level]}
              {s.name === map.focus && " · next lesson"}
            </small>
          </li>
        ))}
      </ul>
    </section>
  );
}
