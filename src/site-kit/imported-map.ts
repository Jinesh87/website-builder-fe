/**
 * The map picture of the Temple Connect contact block as a live Google Map. The picture's element becomes a Google
 * Maps frame that keeps its media key, so the original picture stays in the block's slots and can be put back.
 * Works on every website and template copy made from Temple Connect: they all share the block's scope.
 * Browser-only (uses <template>).
 */
import { contactMapEmbedUrl } from "./contact-builder.ts";
import type { ImportedHtmlData } from "./types.ts";

const TEMPLE_MAP_SCOPE = "wbi-75dc34f9be23";
const MAP_ATTR = "data-wb-map";
const SAMPLE_NOTE = "Map placeholder";
const FRAME_STYLE = "aspect-ratio:15/8;min-height:260px;box-sizing:border-box";
const COORDS = /^-?\d{1,2}(\.\d+)?\s*,\s*-?\d{1,3}(\.\d+)?$/;

/** `src` is set when the link says exactly which place it is; otherwise Google looks the words up. */
export type FoundPlace = { place: string; src?: string };
export type MapPlace = FoundPlace | { shortLink: string } | { error: string };

const LINK_HELP = "This link doesn't show a place. In Google Maps open the temple, then Share → Copy link.";

/** Google's own "Embed a map" address for one exact place, so a temple with the same name elsewhere can't show up. */
function exactPlaceSrc(id: string, name: string, lat: string, lng: string): string {
  return `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4000!2d${lng}!3d${lat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s${encodeURIComponent(id)}!2s${encodeURIComponent(name)}!5e0!3m2!1sen!2sin`;
}

function decode(value: string): string {
  try {
    return decodeURIComponent(value.replace(/\+/g, " ")).trim();
  } catch {
    return value.trim();
  }
}

/** What to look up for a typed place, coordinates, a Google Maps link or Google's "Embed a map" code. */
export function readMapPlace(input: string): MapPlace {
  const typed = input.trim();
  const text = (typed.match(/<iframe[^>]*\ssrc="([^"]+)"/i)?.[1] ?? typed).replace(/&amp;/g, "&");
  if (!text) return { error: "Enter the temple's name and town, or paste its Google Maps link." };
  if (!/^(https?:\/\/|www\.|maps\.|goo\.gl)/i.test(text)) return { place: text.slice(0, 300) };
  let url: URL;
  try {
    url = new URL(/^https?:/i.test(text) ? text : `https://${text}`);
  } catch {
    return { error: LINK_HELP };
  }
  if (url.hostname === "maps.app.goo.gl" || (url.hostname === "goo.gl" && url.pathname.startsWith("/maps"))) {
    url.protocol = "https:";
    return { shortLink: url.toString() };
  }
  if (!/^(www\.|maps\.)?google\.[a-z]{2,3}(\.[a-z]{2})?$/.test(url.hostname)) return { error: "Paste a Google Maps link, or type the temple's name and town." };
  // "Embed a map" code writes them the other way round: !2d lng !3d lat.
  const embed = text.match(/!2d(-?\d+(?:\.\d+)?)!3d(-?\d+(?:\.\d+)?)/);
  const named = url.pathname.match(/\/maps\/(?:place|search)\/([^/@]+)/)?.[1];
  const query = url.searchParams.get("q") ?? url.searchParams.get("query") ?? url.searchParams.get("destination");
  const place = named ? decode(named) : query?.trim();
  // The pin (!3d lat !4d lng) and Google's id for the place.
  const pin = text.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  const id = text.match(/!1s(0x[0-9a-f]+(?::|%3A)0x[0-9a-f]+)/i)?.[1];
  if (place && pin && id) return { place: place.slice(0, 300), src: exactPlaceSrc(decode(id), place.slice(0, 300), pin[1]!, pin[2]!) };
  if (pin) return { place: `${pin[1]},${pin[2]}` };
  if (place) return { place: place.slice(0, 300) };
  const embedName = text.match(/!2s([^!]+)/g)?.map((part) => decode(part.slice(3))).find((part) => !/^0x/.test(part) && part.length > 2);
  // "Embed a map" code already is the exact map.
  const own = url.hostname === "www.google.com" && url.pathname === "/maps/embed" && url.searchParams.has("pb") ? { src: url.toString().replace(/^http:/, "https:") } : {};
  if (embedName) return { place: embedName.slice(0, 300), ...own };
  if (embed) return { place: `${embed[2]},${embed[1]}`, ...own };
  const centre = url.pathname.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  return centre ? { place: `${centre[1]},${centre[2]}` } : { error: LINK_HELP };
}

function parse(html: string): HTMLTemplateElement {
  const template = document.createElement("template");
  template.innerHTML = html;
  return template;
}

const findMap = (root: ParentNode, key: string) => root.querySelector(`.map[data-wb-media-key="${CSS.escape(key)}"]`);

/** The place shown by this media slot: "" while it is still a picture, null when it isn't the temple's map. */
export function readImportedMap(data: ImportedHtmlData, key: string): string | null {
  if (typeof document === "undefined" || data.scope !== TEMPLE_MAP_SCOPE || !data.html) return null;
  const el = findMap(parse(data.html).content, key);
  return el ? (el.getAttribute(MAP_ATTR) ?? "") : null;
}

/** Shows the live map of `place`, and drops the sample "Map placeholder…" note under it. */
export function setImportedMap(data: ImportedHtmlData, key: string, { place, src: exact }: FoundPlace): ImportedHtmlData {
  const src = exact ?? contactMapEmbedUrl(place);
  if (!src || readImportedMap(data, key) === null) return data;
  const template = parse(data.html);
  const current = findMap(template.content, key)!;
  const frame = document.createElement("iframe");
  frame.className = current.className;
  const attrs = { src, title: COORDS.test(place) ? "Map to the temple" : `Map of ${place}`, loading: "lazy", referrerpolicy: "no-referrer-when-downgrade", allowfullscreen: "", style: FRAME_STYLE, "data-wb-media-key": key, [MAP_ATTR]: place };
  for (const [name, value] of Object.entries(attrs)) frame.setAttribute(name, value);
  const note = current.nextElementSibling;
  const noteId = note?.textContent?.trim().startsWith(SAMPLE_NOTE) ? note.getAttribute("data-wb-text-id") : null;
  if (noteId) note!.remove();
  current.replaceWith(frame);
  return { ...data, html: template.innerHTML, texts: (data.texts ?? []).filter((text) => text.id !== noteId) };
}

/** Puts the block's picture back in place of the live map. */
export function clearImportedMap(data: ImportedHtmlData, key: string): ImportedHtmlData {
  if (!readImportedMap(data, key)) return data;
  const template = parse(data.html);
  const frame = findMap(template.content, key)!;
  const slot = data.mediaSlots?.find((item) => item.key === key);
  const img = document.createElement("img");
  img.className = frame.className;
  img.setAttribute("src", slot?.url ?? "");
  img.setAttribute("alt", slot?.alt ?? "");
  img.setAttribute("data-wb-media-key", key);
  frame.replaceWith(img);
  return { ...data, html: template.innerHTML };
}
