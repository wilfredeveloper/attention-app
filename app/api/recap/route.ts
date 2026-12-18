import { isCourse } from "@/lib/paths";
import { isLocalRequest, notLocal } from "@/lib/local";
import { startWatch } from "@/lib/watchJobs";
import { learnerWork, WIDE } from "@/lib/watch";
import { selectBrief } from "@/lib/recap";
import { readEvents } from "@/lib/asks";

// "Recap": one short narrated video that ties a whole lesson together, from the board + the study log.
// POST { course, courseTitle?, lesson?, lessonSlug?, learner? } -> 202 { job } | 422 { error } when there is
// too little to recap. The brief is selected here (pure lib/recap.selectBrief) and frozen into the job, so the
// detached runner (scripts/watch-job.mjs) needs no board access. It reuses the whole Watch engine from startWatch
// on. GET lives on /api/watch (the VIDEO shape polls by course+id there, recap and watch alike).

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  if (!isLocalRequest(req)) return notLocal();
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (typeof b.course !== "string" || !(await isCourse(b.course))) return Response.json({ error: "no such course" }, { status: 404 });
  const lessonSlug = str(b.lessonSlug, 200);
  const events = (await readEvents(b.course)).filter((e) => e.lesson === lessonSlug); // this lesson only
  const brief = selectBrief({
    board: learnerWork(b.learner, WIDE),
    events,
    now: Date.now(),
    lessonTitle: str(b.lesson, 200),
  });
  if (!brief) return Response.json({ error: "nothing to recap yet" }, { status: 422 });
  const job = await startWatch(b.course, { kind: "recap", course: str(b.courseTitle, 200), lesson: lessonSlug, brief });
  return Response.json({ job }, { status: 202 });
}
