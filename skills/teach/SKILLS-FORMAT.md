# Skill Map Format

`SKILLS.md` lives at the course root. It breaks the mission into the concrete subskills the learner needs and says how far they have got with each. The learner's app reads it and shows it on the course page, so keep to this shape exactly.

## Template

```md
# Skill map

Target: 4

| Subskill | Level | Evidence |
|---|---|---|
| Read a loss curve | 3 | 2026-12-10 lesson 0004 quiz right first try; 2026-12-14 recall right |
| Pick a learning rate | 1 | placed from the starting note, not yet tested |

Focus: Read a loss curve
```

- **Target**: the level every subskill must reach before the course is done. 4 by default; 5 if the learner asked for full mastery.
- **Subskill**: 4 to 10 per course, each one concrete enough to test with a single question ("Read a loss curve", not "Training"). Name them in the learner's terms, tied to the mission. For a broad topic, list the first branch's subskills only and add the next branch when that one is done.
- **Level**: one whole number, 0 to 5:

  | Level | Meaning |
  |---|---|
  | 0 | unaware |
  | 1 | heard of it |
  | 2 | can follow along |
  | 3 | can do it with help |
  | 4 | can do it independently |
  | 5 | can teach it and handle the edge cases |

- **Evidence**: the latest checks behind the level, dated, short. A level nobody has tested yet says so ("placed from the starting note, not yet tested").
- **Focus**: the subskill the next lesson works on, spelled exactly as in the table.

## Changing a level

Levels are earned, not given:

- **Raise** a level only on demonstrated performance across 2 or more separate checks, at least one of them recalled unprompted (not straight after the lesson told them the answer). One good quiz is not enough.
- **Level 5** needs an edge case or adversarial question handled AND an explanation clear enough that you would trust them to teach it (a "Test me" exchange in `app-data/digest.md` can show this).
- **Lower** a level when the learner fails a check on something they had before: a failed recall, a "not yet", a miss on a review question, a "Test me" exchange they could not get through.
- Never raise a level from time spent, cards opened or questions asked. Those show where the learner looked, not what they can do.

Record each change in the Evidence column, and write a learning record when a change alters what to teach next.
