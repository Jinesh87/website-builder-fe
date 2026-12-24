import { request } from "./http.ts";

/** One festival of a temple's calendar; date is YYYY-MM-DD. Past festivals leave the site by themselves. */
/** image: optional photo URL; sponsors: one name per entry ("Day 1 – Sri Raman & family"). */
export type TempleFestival = {
  date: string;
  /** Other days of the festival (separate dates); empty = one day. */
  moreDays?: string[];
  name: string;
  description: string;
  button: string;
  /** Festival sevas product the button opens in the booking form (by name); "" = just the group. */
  product?: string;
  image: string;
  sponsors: string[];
};

export type ProgrammePeriod = "month" | "year" | "all";

/**
 * One community (CSR) programme with its progress, e.g. 3,200 of 4,000 "meals this month".
 * With a fundId the progress is automatic: paid donations to that fund in the period, plus offline cash.
 */
export type TempleProgramme = {
  title: string;
  description: string;
  done: number;
  target: number;
  unit: string;
  /** Donation product that fills the bar; "" = typed by hand. */
  fundId: string;
  period: ProgrammePeriod;
  /** Rupees per unit (₹50 = 1 meal); 0 = counted in rupees. */
  perUnit: number;
  /** Offline (counter / cheque) rupees per period key: "2026-12", "FY2026-27" or "all". */
  offline: Record<string, number>;
};

/** Where a linked programme stands in its current period. */
export type ProgrammeProgress = {
  periodKey: string;
  onlineRupees: number;
  offlineRupees: number;
  donations: number;
  done: number;
  money: boolean;
};

export type ProgrammeFund = { id: string; name: string };

export type ProgrammeReport = {
  title: string;
  fundId: string;
  period: ProgrammePeriod;
  target: number;
  unit: string;
  money: boolean;
  current: ProgrammeProgress;
  months: { month: string; onlineRupees: number; offlineRupees: number; donations: number; done: number }[];
};

export type ProgrammesOverview = { programmes: TempleProgramme[]; progress: (ProgrammeProgress | null)[]; funds: ProgrammeFund[] };

/** Programmes saved before funds existed come back without the new fields. */
export function withProgrammeDefaults(p: Partial<TempleProgramme> & Pick<TempleProgramme, "title">): TempleProgramme {
  return {
    description: "",
    done: 0,
    target: 0,
    unit: "",
    fundId: "",
    period: "month",
    perUnit: 0,
    offline: {},
    ...p,
  };
}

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
    programmes: () => request<ProgrammesOverview>(programmes).then((data) => data.programmes.map(withProgrammeDefaults)),
    programmesOverview: () => request<ProgrammesOverview>(programmes),
    programmeReport: (months = 12) =>
      request<{ report: ProgrammeReport[] }>(`${programmes}/report?months=${months}`).then((data) => data.report),
    saveProgrammes: (list: TempleProgramme[]) =>
      request<{ programmes: TempleProgramme[] }>(programmes, { method: "PUT", body: { programmes: list } }).then((data) =>
        data.programmes.map(withProgrammeDefaults),
      ),
  };
}
