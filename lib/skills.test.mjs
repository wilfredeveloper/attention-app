// Run with: pnpm test   (Node strips the TypeScript types itself)
import { test } from "node:test";
import assert from "node:assert/strict";
import { overall, parseSkills } from "./skills.ts";

const MAP = `# Skill map

Target: 4

| Subskill | Level | Evidence |
|---|---|---|
| Read a loss curve | 3 | 2026-12-10 quiz right first try |
| Pick a learning rate | 1 | placed from the starting note, not yet tested |
| **Spot overfitting** | 4/5 | recall right | test me passed |

Focus: Read a loss curve
`;

test("reads the table, target and focus", () => {
  const m = parseSkills(MAP);
  assert.equal(m.target, 4);
  assert.equal(m.focus, "Read a loss curve");
  assert.deepEqual(
    m.skills.map((s) => [s.name, s.level]),
    [["Read a loss curve", 3], ["Pick a learning rate", 1], ["Spot overfitting", 4]],
  );
  assert.equal(m.skills[0].evidence, "2026-12-10 quiz right first try");
  assert.equal(m.skills[2].evidence, "recall right | test me passed"); // a | inside the evidence is kept
});

test("defaults: target 4, no focus", () => {
  const m = parseSkills("| A | 2 | x |");
  assert.equal(m.target, 4);
  assert.equal(m.focus, null);
});

test("bold labels and 'Current focus' are read too", () => {
  const m = parseSkills("**Target:** 5\n\n| A | 2 | x |\n\n**Current focus:** A");
  assert.equal(m.target, 5);
  assert.equal(m.focus, "A");
});

test("no rows with a level: null", () => {
  assert.equal(parseSkills(""), null);
  assert.equal(parseSkills("| Subskill | Level | Evidence |\n|---|---|---|\n| A | high | x |"), null);
  assert.equal(parseSkills("| A | 7 | x |"), null);
});

test("overall counts each subskill up to the target", () => {
  assert.equal(overall(parseSkills("Target: 4\n| A | 4 | |\n| B | 0 | |")), 0.5);
  assert.equal(overall(parseSkills("Target: 4\n| A | 5 | |\n| B | 4 | |")), 1);
});
