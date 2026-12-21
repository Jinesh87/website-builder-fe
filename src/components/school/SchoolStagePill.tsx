import { SCHOOL_STAGES, type SchoolRecord } from "../../api/school.ts";

const GOOD = "bg-emerald-50 text-emerald-800 ring-emerald-200";
const BAD = "bg-red-50 text-red-800 ring-red-200";
const WAIT = "bg-amber-50 text-amber-800 ring-amber-200";
const TONES: Record<string, string> = { APPROVED: GOOD, CONFIRMED: GOOD, DONE: GOOD, VERIFIED: GOOD, REJECTED: BAD, CANCELLED: BAD, MISSING: BAD };

export function Pill({ tone, children }: { tone: string; children: string }) {
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset ${TONES[tone] ?? WAIT}`}>{children}</span>;
}

export default function SchoolStagePill({ record }: { record: SchoolRecord }) {
  return <Pill tone={record.stage}>{SCHOOL_STAGES[record.kind].find((s) => s.value === record.stage)?.label ?? record.stage}</Pill>;
}
