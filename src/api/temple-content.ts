import { request } from "./http.ts";

/** One festival of a temple's calendar; date is YYYY-MM-DD. Past festivals leave the site by themselves. */
export type TempleFestival = { date: string; name: string; description: string; button: string };

/** One community (CSR) programme with its progress, e.g. 3,200 of 4,000 "meals this month". */
export type TempleProgramme = { title: string; description: string; done: number; target: number; unit: string };

export const TEMPLE_FESTIVALS_MAX = 60;
export const TEMPLE_PROGRAMMES_MAX = 12;

/**
 * The fixed category groups of a Temple Connect site and the page each one fills. Pages find their
 * products by these names, so categories can be renamed or added freely but the groups stay as they are.
 */
export const TEMPLE_GROUPS = [
  { name: "Poojas & Seva", page: "Poojas & Seva page and the booking form" },
  { name: "Temple store", page: "Shop page and the Home store cards" },
  { name: "Donations", page: "Donate page (Purpose list and amounts)" },
] as const;

export function templeContentApi(websiteId: string) {
  const festivals = `/websites/${websiteId}/temple-festivals`;
  const programmes = `/websites/${websiteId}/temple-programmes`;
  return {
    festivals: () => request<{ festivals: TempleFestival[] }>(festivals).then((data) => data.festivals),
    saveFestivals: (list: TempleFestival[]) =>
      request<{ festivals: TempleFestival[] }>(festivals, { method: "PUT", body: { festivals: list } }).then((data) => data.festivals),
    programmes: () => request<{ programmes: TempleProgramme[] }>(programmes).then((data) => data.programmes),
    saveProgrammes: (list: TempleProgramme[]) =>
      request<{ programmes: TempleProgramme[] }>(programmes, { method: "PUT", body: { programmes: list } }).then((data) => data.programmes),
  };
}
