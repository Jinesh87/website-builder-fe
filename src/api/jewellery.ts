import { request } from "./http.ts";

/** Jewellery Brand template: Shop → Collections / Portfolio. */
export type JewelleryImage = { mediaId: string | null; url: string };

export type JewelleryCollection = {
  /** The collection page is /collection-<id>; "" for a new one (made from the name when saved). */
  id: string;
  name: string;
  category: string;
  description: string;
  cover: JewelleryImage;
  /** Portfolio design ids shown on the collection page, in order. */
  designs: string[];
  visible: boolean;
};

export type JewelleryProject = {
  /** The design page is /project-<id>; "" for a new one. */
  id: string;
  title: string;
  category: string;
  /** YYYY-MM-DD, or "". */
  date: string;
  featured: boolean;
  visible: boolean;
  images: JewelleryImage[];
  description: string;
  inspiration: string;
  materials: string;
  process: string;
  /** Shop product made from this design ("View in shop"); "" when not sold. */
  productId: string;
};

export const JEWELLERY_COLLECTIONS_MAX = 40;
export const JEWELLERY_PROJECTS_MAX = 120;
export const JEWELLERY_PROJECT_IMAGES_MAX = 12;

/** Suggestions for the category boxes (any text is allowed). */
export const JEWELLERY_CATEGORIES = [
  "Rings", "Necklaces", "Earrings", "Bracelets", "Bangles", "Pendants", "Bridal Jewellery", "Gemstone Jewellery",
  "Pearl Jewellery", "Handmade Jewellery", "Contemporary Jewellery", "Traditional Jewellery",
];
export const PORTFOLIO_CATEGORIES = [
  "Original Sketches", "Hand-drawn Illustrations", "Concept Designs", "CAD Designs", "3D Models", "Handmade Jewellery",
  "Finished Jewellery", "Bridal Collections", "Experimental Designs", "Design Process",
];

export const emptyCollection = (): JewelleryCollection => ({
  id: "",
  name: "",
  category: "",
  description: "",
  cover: { mediaId: null, url: "" },
  designs: [],
  visible: true,
});

export const emptyProject = (): JewelleryProject => ({
  id: "",
  title: "",
  category: "",
  date: "",
  featured: false,
  visible: true,
  images: [],
  description: "",
  inspiration: "",
  materials: "",
  process: "",
  productId: "",
});

export function jewelleryApi(websiteId: string) {
  const collections = `/websites/${websiteId}/jewellery-collections`;
  const portfolio = `/websites/${websiteId}/jewellery-portfolio`;
  return {
    collections: () => request<{ collections: JewelleryCollection[] }>(collections).then((data) => data.collections),
    saveCollections: (list: JewelleryCollection[]) =>
      request<{ collections: JewelleryCollection[] }>(collections, { method: "PUT", body: { collections: list } }).then((data) => data.collections),
    portfolio: () => request<{ portfolio: JewelleryProject[] }>(portfolio).then((data) => data.portfolio),
    savePortfolio: (list: JewelleryProject[]) =>
      request<{ portfolio: JewelleryProject[] }>(portfolio, { method: "PUT", body: { portfolio: list } }).then((data) => data.portfolio),
  };
}
