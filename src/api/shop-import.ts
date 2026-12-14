import { request } from "./http.ts";

export type ImportIssue = { line: number | null; message: string };

export type ImportPreviewItem = { action: "create" | "update"; name: string; variants: number; lines: number[] };

/** What a product sheet will create and update, and any problems that block it. */
export type ProductImportSummary = {
  rows: number;
  createProducts: number;
  createVariants: number;
  updateProducts: number;
  updateVariants: number;
  newCategories: string[];
  issues: ImportIssue[];
  items: ImportPreviewItem[];
};

export type ProductImportResult = ProductImportSummary & { applied: boolean; created: number; updated: number; failures: ImportIssue[] };

/** Preview extras for "Write SEO with AI": products without SEO, and connects per product (null = unknown, 0 = own AI key). */
export type ProductImportPreview = ProductImportSummary & { seoMissing: number; seoConnectsEach: number | null };

/** Progress of the background "Write SEO with AI" run after an import. */
export type ImportSeoStatus = {
  state: "running" | "done" | "stopped";
  total: number;
  written: number;
  skipped: number;
  failed: number;
  error?: string;
  updatedAt: string;
};

export type ProductImportApplied = { import: ProductImportResult; seo: ImportSeoStatus | null; seoError: string | null };

function send<T>(path: string, file: File, fields: Record<string, string> = {}) {
  const form = new FormData();
  form.set("file", file);
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return request<T>(path, { method: "POST", body: form });
}

function upload<T>(path: string, file: File) {
  return send<{ import: T }>(path, file).then((data) => data.import);
}

/** Column headers of the import template, in order. */
export const PRODUCT_IMPORT_COLUMNS = [
  "Product name",
  "Category",
  "Description",
  "Option 1 name",
  "Option 1 value",
  "Option 2 name",
  "Option 2 value",
  "Option 3 name",
  "Option 3 value",
  "Price",
  "Base price",
  "SKU",
  "Barcode",
  "Stock",
  "GST %",
  "Listed",
  "SEO title",
  "SEO description",
  "SEO keywords",
] as const;

/** Example rows for the template: a product with sizes and colours, and a simple product. */
const TEMPLATE_ROWS = [
  ["Cotton T-shirt", "Clothing", "Soft everyday tee", "Size", "S", "Colour", "Red", "", "", "499", "220", "TS-S-RED", "8901000000011", "10", "5", "Yes", "Cotton T-shirt for men and women | Your Shop", "Soft, breathable cotton tee in red and blue. Sizes S and M. Order online today.", "cotton t-shirt, round neck tee"],
  ["Cotton T-shirt", "Clothing", "", "Size", "M", "Colour", "Red", "", "", "499", "220", "TS-M-RED", "8901000000028", "12", "", "", "", "", ""],
  ["Cotton T-shirt", "Clothing", "", "Size", "S", "Colour", "Blue", "", "", "549", "240", "TS-S-BLUE", "8901000000035", "8", "", "", "", "", ""],
  ["Cotton T-shirt", "Clothing", "", "Size", "M", "Colour", "Blue", "", "", "549", "240", "TS-M-BLUE", "8901000000042", "6", "", "", "", "", ""],
  ["Ceramic mug", "Home", "350 ml mug", "", "", "", "", "", "", "299", "120", "MUG-350", "8901000000059", "25", "12", "Yes", "", "", ""],
];

function csvCell(value: string): string {
  return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** The import template as a CSV file, ready to open in Excel or Google Sheets. */
export function productImportTemplate(): Blob {
  const lines = [PRODUCT_IMPORT_COLUMNS, ...TEMPLATE_ROWS].map((row) => row.map(csvCell).join(","));
  return new Blob([`﻿${lines.join("\r\n")}`], { type: "text/csv;charset=utf-8" });
}

export const shopImportApi = {
  /** Checks a .csv or .xlsx product sheet without saving anything. */
  preview: (websiteId: string, file: File) =>
    upload<ProductImportPreview>(`/websites/${websiteId}/shop/products/import/preview`, file),
  /** Creates and updates the sheet's products (refused while the sheet has problems); aiSeo then writes missing SEO. */
  apply: (websiteId: string, file: File, aiSeo = false) =>
    send<ProductImportApplied>(`/websites/${websiteId}/shop/products/import`, file, aiSeo ? { aiSeo: "true" } : {}),
  /** The last "Write SEO with AI" run for this website, if any. */
  seoStatus: (websiteId: string) =>
    request<{ seo: ImportSeoStatus | null }>(`/websites/${websiteId}/shop/products/import/seo`).then((data) => data.seo),
};
