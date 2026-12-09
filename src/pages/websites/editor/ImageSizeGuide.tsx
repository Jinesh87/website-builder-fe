import { Download } from "lucide-react";
import { useEffect, useState } from "react";

type Size = { width: number; height: number };

const SHAPES: [number, number][] = [
  [1, 1], [5, 4], [4, 3], [7, 5], [3, 2], [16, 10], [16, 9], [2, 1], [21, 9],
  [4, 5], [3, 4], [5, 7], [2, 3], [9, 16],
];

/** "landscape, about 7:5" for 473 × 331. */
export function shapeLabel({ width, height }: Size): string {
  const ratio = width / height;
  const kind = Math.abs(ratio - 1) < 0.03 ? "square" : ratio > 1 ? "landscape" : "portrait";
  const [w, h] = SHAPES.reduce((best, s) => (Math.abs(s[0] / s[1] - ratio) < Math.abs(best[0] / best[1] - ratio) ? s : best));
  const close = Math.abs(w / h - ratio) / ratio < 0.03;
  return close ? `${kind}, about ${w}:${h}` : `${kind}, ${ratio.toFixed(2)} : 1`;
}

/** Downloads a labelled test picture of this size: a grid, the size written in the middle and the centre marked. */
function downloadTestImage({ width, height }: Size, name: string) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#fde68a");
  gradient.addColorStop(1, "#f97316");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  const step = Math.max(20, Math.round(Math.min(width, height) / 10));
  ctx.strokeStyle = "rgba(0,0,0,.18)";
  ctx.lineWidth = 1;
  for (let x = step; x < width; x += step) ctx.strokeRect(x, 0, 0, height);
  for (let y = step; y < height; y += step) ctx.strokeRect(0, y, width, 0);
  ctx.strokeStyle = "#7f1d1d";
  ctx.lineWidth = Math.max(4, Math.round(Math.min(width, height) / 80));
  ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, width - ctx.lineWidth, height - ctx.lineWidth);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width, height);
  ctx.moveTo(width, 0);
  ctx.lineTo(0, height);
  ctx.stroke();
  ctx.fillStyle = "#450a0a";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `700 ${Math.round(Math.min(width / 9, height / 4))}px system-ui, sans-serif`;
  ctx.fillText(`${width} × ${height}`, width / 2, height / 2 - height * 0.08);
  ctx.font = `500 ${Math.round(Math.min(width / 24, height / 10))}px system-ui, sans-serif`;
  ctx.fillText(name, width / 2, height / 2 + height * 0.14);
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `test-image-${width}x${height}.png`;
    a.click();
    URL.revokeObjectURL(url);
  }, "image/png");
}

/** The picture's own size, once it has loaded. */
function useNaturalSize(url: string | undefined): Size | null {
  const [size, setSize] = useState<Size | null>(null);
  useEffect(() => {
    setSize(null);
    if (!url) return;
    const img = new Image();
    img.onload = () => setSize({ width: img.naturalWidth, height: img.naturalHeight });
    img.src = url;
  }, [url]);
  return size;
}

const button =
  "flex h-7 items-center justify-center gap-1 rounded-ed border border-ed-border bg-ed-panel px-2 text-ed-2xs font-medium text-ed-text shadow-ed-xs transition hover:bg-ed-hover";

/**
 * Under Upload / Library: the space the image fills on the page, the best size to upload (2× for sharp
 * screens), whether the current picture is big enough, and test pictures of both sizes to try.
 */
export default function ImageSizeGuide({ space, imageUrl }: { space: Size; imageUrl?: string }) {
  const best = { width: space.width * 2, height: space.height * 2 };
  const file = useNaturalSize(imageUrl);
  const tooSmall = file && (file.width < space.width || file.height < space.height);
  const sharp = file && file.width >= best.width && file.height >= best.height;

  return (
    <div className="space-y-1.5 rounded-ed border border-ed-border bg-ed-panel/60 p-2.5 text-ed-2xs text-ed-muted">
      <div className="flex justify-between gap-2">
        <span>Space on the page</span>
        <span className="font-semibold text-ed-text">
          {space.width} × {space.height} px
        </span>
      </div>
      <div className="flex justify-between gap-2">
        <span>Best upload size</span>
        <span className="font-semibold text-brand">
          {best.width} × {best.height} px
        </span>
      </div>
      <p>Shape: {shapeLabel(space)}. A different shape gets cropped.</p>
      {file && (
        <p className={tooSmall ? "font-medium text-ed-danger" : sharp ? "text-emerald-600" : ""}>
          This picture: {file.width} × {file.height} px.{" "}
          {tooSmall ? "Too small for this space, it will look blurry." : sharp ? "Sharp on every screen." : "OK, but a bigger one is sharper on phones."}
        </p>
      )}
      <div className="grid grid-cols-2 gap-1.5 pt-0.5">
        <button type="button" className={button} onClick={() => downloadTestImage(best, "best upload size")}>
          <Download className="size-3" /> Test {best.width}×{best.height}
        </button>
        <button type="button" className={button} onClick={() => downloadTestImage(space, "space on the page")}>
          <Download className="size-3" /> Test {space.width}×{space.height}
        </button>
      </div>
    </div>
  );
}
