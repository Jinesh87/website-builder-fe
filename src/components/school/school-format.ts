import type { SchoolRecord } from "../../api/school.ts";

/** "12 Jan 2027, 10:00" */
export function visitDay(record: Pick<SchoolRecord, "visitDate" | "visitTime">): string {
  if (!record.visitDate) return "No date";
  const day = new Date(`${record.visitDate}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  return record.visitTime ? `${day}, ${record.visitTime}` : day;
}
