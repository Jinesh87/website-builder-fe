import { request } from "./http.ts";

/** One line of a temple's daily pooja schedule. */
export type TempleScheduleRow = { time: string; name: string };

/** Temple Connect sites: the "Darshan today" hours and the daily pooja schedule shown on the live site. */
export type TempleSchedule = { darshan: string; title: string; rows: TempleScheduleRow[]; note: string };

export const TEMPLE_SCHEDULE_MAX_ROWS = 40;

export function templeScheduleApi(websiteId: string) {
  const base = `/websites/${websiteId}/temple-schedule`;
  return {
    get: () => request<{ schedule: TempleSchedule }>(base).then((data) => data.schedule),
    update: (schedule: TempleSchedule) =>
      request<{ schedule: TempleSchedule }>(base, { method: "PUT", body: schedule }).then((data) => data.schedule),
  };
}
