/**
 * Draws a QR code as SVG (sharp at any size), with an optional logo in the middle and a caption
 * underneath, and turns it into PNG or a printable page.
 */
import QRCode from "qrcode";

export type QrLook = {
  url: string;
  color: string;
  /** A data: URL, so the picture is inside the file and the PNG canvas isn't blocked. */
  logo: string | null;
  caption: string | null;
};

const CELL = 10;
const QUIET = 4;

function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[char]!);
}

/** Relative brightness 0 (black) to 1 (white). */
export function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Phones need strong contrast against the white background; light colours often won't scan. */
export function tooLightToScan(hex: string): boolean {
  return /^#[0-9a-f]{6}$/i.test(hex) && luminance(hex) > 0.45;
}

export function qrSvg({ url, color, logo, caption }: QrLook): string {
  // High error correction lets phones read the code even with the logo covering the middle.
  const qr = QRCode.create(url, { errorCorrectionLevel: logo ? "H" : "M" });
  const size = qr.modules.size;
  const codeWidth = (size + QUIET * 2) * CELL;
  const text = caption?.trim() ?? "";
  const fontSize = text ? Math.min(codeWidth * 0.065, (codeWidth * 1.7) / text.length) : 0;
  const height = codeWidth + (text ? Math.round(fontSize * 2.2) : 0);

  let path = "";
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      if (qr.modules.get(row, col)) path += `M${(col + QUIET) * CELL} ${(row + QUIET) * CELL}h${CELL}v${CELL}h-${CELL}z`;
    }
  }

  let logoPart = "";
  if (logo) {
    const box = Math.round(size * CELL * 0.24);
    const at = (codeWidth - box) / 2;
    const pad = box * 0.1;
    logoPart = `<rect x="${at}" y="${at}" width="${box}" height="${box}" rx="${box * 0.12}" fill="#ffffff"/><image href="${escapeXml(logo)}" x="${at + pad}" y="${at + pad}" width="${box - pad * 2}" height="${box - pad * 2}" preserveAspectRatio="xMidYMid meet"/>`;
  }

  const captionPart = text
    ? `<text x="${codeWidth / 2}" y="${codeWidth + fontSize * 0.9}" font-family="Arial, Helvetica, sans-serif" font-size="${fontSize.toFixed(1)}" font-weight="bold" text-anchor="middle" fill="#111827">${escapeXml(text)}</text>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${codeWidth} ${height}" width="${codeWidth}" height="${height}"><rect width="100%" height="100%" fill="#ffffff"/><path d="${path}" fill="${escapeXml(color)}"/>${logoPart}${captionPart}</svg>`;
}

function fileName(name: string, extension: string): string {
  const base = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "qr-code";
  return `${base}.${extension}`;
}

function saveBlob(blob: Blob, name: string): void {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function downloadSvg(svg: string, name: string): void {
  saveBlob(new Blob([svg], { type: "image/svg+xml" }), fileName(name, "svg"));
}

/** A PNG `width` pixels wide: big enough to print sharply on a table stand or poster. */
export async function downloadPng(svg: string, name: string, width = 1600): Promise<void> {
  const image = new Image();
  const source = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    image.src = source;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = Math.round((image.naturalHeight / image.naturalWidth) * width);
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("Couldn't make the PNG. Try the SVG download instead.");
    saveBlob(blob, fileName(name, "png"));
  } finally {
    URL.revokeObjectURL(source);
  }
}

/** Prints the code on its own page, about 8 cm wide, from a hidden frame (no pop-up to allow). */
export function printQr(svg: string, title: string): void {
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
  document.body.appendChild(frame);
  const doc = frame.contentDocument!;
  doc.open();
  doc.write(
    `<!doctype html><html><head><title>${escapeXml(title)}</title><style>@page{margin:15mm}body{margin:0;display:flex;justify-content:center;padding-top:20mm}svg{width:80mm;height:auto}</style></head><body>${svg}</body></html>`,
  );
  doc.close();
  frame.contentWindow!.focus();
  frame.contentWindow!.print();
  setTimeout(() => frame.remove(), 60_000);
}

/** Fetches a picture into a data: URL, or null when it can't be read (the code is then drawn without it). */
export async function imageDataUrl(url: string): Promise<string | null> {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const blob = await response.blob();
    if (!blob.type.startsWith("image/")) return null;
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}
