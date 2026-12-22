import type { Offer, OfferDesign, OfferDisplay, OfferInput } from "../../api/offers.ts";
import { defaultWindow, istParts, istToIso } from "./offer-dates.ts";
import type { DiscountForm } from "./OfferDiscountFields.tsx";

const START_DESIGN: OfferDesign = { look: "solid", position: "bottom", shape: "rounded", size: "medium", imagePlace: "top", color: null, textColor: null, buttonColor: null, animation: "slide", buttonEffect: "none", countdown: false };

export type OfferForm = DiscountForm & {
  title: string;
  message: string;
  display: OfferDisplay;
  buttonLabel: string;
  buttonLink: string;
  imageUrl: string;
  design: OfferDesign;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  paused: boolean;
};

export function initialForm(offer: Offer | null): OfferForm {
  if (!offer) {
    const { start, end } = defaultWindow();
    return { title: "", message: "", display: "bar", buttonLabel: "", buttonLink: "", discountPercent: "", appliesTo: "all", categoryIds: [], productIds: [], imageUrl: "", design: START_DESIGN, startDate: start.date, startTime: start.time, endDate: end.date, endTime: end.time, paused: false };
  }
  const start = istParts(offer.startsAt);
  const end = istParts(offer.endsAt);
  return {
    title: offer.title,
    message: offer.message ?? "",
    display: offer.display,
    buttonLabel: offer.buttonLabel ?? "",
    buttonLink: offer.buttonLink ?? "",
    discountPercent: offer.discountPercent ? String(offer.discountPercent) : "",
    appliesTo: offer.appliesTo,
    categoryIds: offer.categoryIds,
    productIds: offer.productIds,
    imageUrl: offer.imageUrl ?? "",
    design: { ...START_DESIGN, ...offer.design },
    startDate: start.date,
    startTime: start.time,
    endDate: end.date,
    endTime: end.time,
    paused: offer.paused,
  };
}

/** Problems the server would also reject, shown before saving. */
export function check(form: OfferForm): { input: OfferInput | null; problem: string | null } {
  const startsAt = istToIso(form.startDate, form.startTime);
  const endsAt = istToIso(form.endDate, form.endTime);
  if (form.title.trim().length < 2) return { input: null, problem: "Give the offer a title." };
  if (!startsAt || !endsAt) return { input: null, problem: "Pick the start and end date and time." };
  if (endsAt <= startsAt) return { input: null, problem: "The offer must end after it starts." };
  if (new Date(endsAt).getTime() <= Date.now()) return { input: null, problem: "The end time has already passed." };
  const link = form.buttonLink.trim();
  if (link && !/^(\/|https?:\/\/)/i.test(link)) return { input: null, problem: "Button links start with / (a page on your site) or https://" };
  if (link && !form.buttonLabel.trim()) return { input: null, problem: "Add the button text for the link." };
  const percent = form.discountPercent === "" ? null : Number(form.discountPercent);
  if (percent !== null && !(Number.isInteger(percent) && percent >= 1 && percent <= 90)) {
    return { input: null, problem: "The discount is 1% to 90%." };
  }
  if (percent && form.appliesTo === "categories" && form.categoryIds.length === 0) return { input: null, problem: "Pick at least one category for the discount." };
  if (percent && form.appliesTo === "products" && form.productIds.length === 0) return { input: null, problem: "Pick at least one product for the discount." };
  const { startDate: _sd, startTime: _st, endDate: _ed, endTime: _et, ...rest } = form;
  return { input: { ...rest, title: form.title.trim(), discountPercent: percent, startsAt, endsAt }, problem: null };
}
