"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Upload,
  Download,
  X,
  Trash2,
  Archive,
  HelpCircle,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
} from "lucide-react";
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog";
import { ImageCompareViewer } from "@/components/ImageCompareViewer";
import { useThrottledEffect } from "@/hooks/useThrottledEffect";
import { cn } from "@/utils";
import { saveAs } from "file-saver";
import JSZip from "jszip";

interface ImageFile {
  id: string;
  file: File;
  url: string;
  name: string;
  w: number;
  h: number;
  size: number;
  type: string;
}

interface BlurResult {
  id: string;
  blob: Blob;
  url: string;
  w: number;
  h: number;
  mime: string;
}

type BlurType = "gaussian" | "mosaic" | "tiltShift" | "motion" | "radial" | "box" | "surface";
type OutputFormat = "auto" | "image/png" | "image/jpeg" | "image/webp";

interface BlurParams {
  type: BlurType;
  radius: number;
  mosaicSize: number;
  angle: number;
  distance: number;
  radialType: "spin" | "zoom";
  amount: number;
  centerX: number;
  centerY: number;
  surfaceThreshold: number;
  gradientType: "linear" | "radial";
  focusPos: number;
  focusWidth: number;
  transition: number;
}

const MAX_FILES = 50;
const PREVIEW_MAX_EDGE = 760;

const DEFAULT_PARAMS: BlurParams = {
  type: "gaussian",
  radius: 10,
  mosaicSize: 16,
  angle: 0,
  distance: 24,
  radialType: "zoom",
  amount: 24,
  centerX: 50,
  centerY: 50,
  surfaceThreshold: 28,
  gradientType: "linear",
  focusPos: 50,
  focusWidth: 28,
  transition: 18,
};

const BLUR_MODES: { key: BlurType; zh: string; shortZh: string; en: string; shortEn: string }[] = [
  { key: "gaussian", zh: "高斯模糊", shortZh: "高斯", en: "Gaussian", shortEn: "Gaussian" },
  { key: "mosaic", zh: "马赛克", shortZh: "马赛克", en: "Mosaic", shortEn: "Mosaic" },
  { key: "tiltShift", zh: "移轴景深", shortZh: "移轴", en: "Tilt-Shift", shortEn: "Tilt-Shift" },
  { key: "motion", zh: "运动模糊", shortZh: "运动", en: "Motion", shortEn: "Motion" },
  { key: "radial", zh: "径向模糊", shortZh: "径向", en: "Radial", shortEn: "Radial" },
  { key: "box", zh: "盒子模糊", shortZh: "盒子", en: "Box Blur", shortEn: "Box" },
  { key: "surface", zh: "表面磨皮", shortZh: "磨皮", en: "Surface", shortEn: "Surface" },
];

const FORMATS: { key: OutputFormat; shortZh: string; shortEn: string; ext: string }[] = [
  { key: "auto", shortZh: "原格式", shortEn: "Auto", ext: "" },
  { key: "image/png", shortZh: "PNG", shortEn: "PNG", ext: "png" },
  { key: "image/jpeg", shortZh: "JPG", shortEn: "JPG", ext: "jpg" },
  { key: "image/webp", shortZh: "WebP", shortEn: "WebP", ext: "webp" },
];

const fmtBytes = (b: number) =>
  b >= 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b >= 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`;

const shortMime = (m: string) =>
  m === "image/jpeg" ? "JPG" : m === "image/webp" ? "WEBP" : m === "image/png" ? "PNG" : (m.split("/")[1] || "IMG").toUpperCase();

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, q?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, mime, q));
}

// Fast O(1)-per-pixel sliding window box blur
function fastBoxBlur(src: ImageData, radius: number): ImageData {
  const w = src.width;
  const h = src.height;
  const r = Math.max(1, Math.min(Math.floor(radius), Math.floor(Math.min(w, h) / 2)));
  const tmp = new Uint8ClampedArray(src.data.length);
  const dst = new ImageData(w, h);
  const win = r * 2 + 1;

  // Horizontal pass
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let sr = 0, sg = 0, sb = 0, sa = 0;
    for (let k = -r; k <= r; k++) {
      const px = Math.min(w - 1, Math.max(0, k));
      const i = (row + px) * 4;
      sr += src.data[i]; sg += src.data[i + 1]; sb += src.data[i + 2]; sa += src.data[i + 3];
    }
    for (let x = 0; x < w; x++) {
      const oi = (row + x) * 4;
      tmp[oi] = sr / win; tmp[oi + 1] = sg / win; tmp[oi + 2] = sb / win; tmp[oi + 3] = sa / win;
      const addX = Math.min(w - 1, x + r + 1);
      const remX = Math.max(0, x - r);
      const ai = (row + addX) * 4;
      const ri = (row + remX) * 4;
      sr += src.data[ai] - src.data[ri];
      sg += src.data[ai + 1] - src.data[ri + 1];
      sb += src.data[ai + 2] - src.data[ri + 2];
      sa += src.data[ai + 3] - src.data[ri + 3];
    }
  }

  // Vertical pass
  for (let x = 0; x < w; x++) {
    let sr = 0, sg = 0, sb = 0, sa = 0;
    for (let k = -r; k <= r; k++) {
      const py = Math.min(h - 1, Math.max(0, k));
      const i = (py * w + x) * 4;
      sr += tmp[i]; sg += tmp[i + 1]; sb += tmp[i + 2]; sa += tmp[i + 3];
    }
    for (let y = 0; y < h; y++) {
      const oi = (y * w + x) * 4;
      dst.data[oi] = sr / win; dst.data[oi + 1] = sg / win; dst.data[oi + 2] = sb / win; dst.data[oi + 3] = sa / win;
      const addY = Math.min(h - 1, y + r + 1);
      const remY = Math.max(0, y - r);
      const ai = (addY * w + x) * 4;
      const ri = (remY * w + x) * 4;
      sr += tmp[ai] - tmp[ri];
      sg += tmp[ai + 1] - tmp[ri + 1];
      sb += tmp[ai + 2] - tmp[ri + 2];
      sa += tmp[ai + 3] - tmp[ri + 3];
    }
  }
  return dst;
}

function drawGaussianCanvas(source: HTMLCanvasElement, radius: number): HTMLCanvasElement {
  const w = source.width;
  const h = source.height;
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const ctx = out.getContext("2d")!;
  if (radius <= 0.1) {
    ctx.drawImage(source, 0, 0);
    return out;
  }

  // Pad edges by replicating border so native GPU blur never fades edges to transparent
  const pad = Math.min(Math.ceil(radius * 2), Math.max(w, h));
  const padded = document.createElement("canvas");
  padded.width = w + pad * 2;
  padded.height = h + pad * 2;
  const pctx = padded.getContext("2d")!;
  pctx.drawImage(source, pad, pad);
  // Stretch 1px borders into padding
  pctx.drawImage(source, 0, 0, w, 1, pad, 0, w, pad);
  pctx.drawImage(source, 0, h - 1, w, 1, pad, pad + h, w, pad);
  pctx.drawImage(padded, pad, 0, 1, padded.height, 0, 0, pad, padded.height);
  pctx.drawImage(padded, pad + w - 1, 0, 1, padded.height, pad + w, 0, pad, padded.height);

  ctx.filter = `blur(${radius}px)`;
  ctx.drawImage(padded, -pad, -pad);
  ctx.filter = "none";
  return out;
}

function drawMosaicCanvas(source: HTMLCanvasElement, blockSize: number): HTMLCanvasElement {
  const w = source.width;
  const h = source.height;
  const size = Math.max(2, Math.round(blockSize));
  const sw = Math.max(1, Math.round(w / size));
  const sh = Math.max(1, Math.round(h / size));
  const small = document.createElement("canvas");
  small.width = sw;
  small.height = sh;
  const sctx = small.getContext("2d")!;
  sctx.imageSmoothingEnabled = true;
  sctx.drawImage(source, 0, 0, sw, sh);

  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const ctx = out.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(small, 0, 0, sw, sh, 0, 0, w, h);
  return out;
}

function motionBlur(src: ImageData, angle: number, distance: number): ImageData {
  const w = src.width;
  const h = src.height;
  const dst = new ImageData(w, h);
  const rad = (angle * Math.PI) / 180;
  const dx = Math.cos(rad);
  const dy = Math.sin(rad);
  const steps = Math.max(2, Math.min(48, Math.round(distance)));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sr = 0, sg = 0, sb = 0, sa = 0;
      for (let s = 0; s < steps; s++) {
        const t = (s / (steps - 1) - 0.5) * distance;
        const px = Math.min(w - 1, Math.max(0, Math.round(x + dx * t)));
        const py = Math.min(h - 1, Math.max(0, Math.round(y + dy * t)));
        const idx = (py * w + px) * 4;
        sr += src.data[idx]; sg += src.data[idx + 1]; sb += src.data[idx + 2]; sa += src.data[idx + 3];
      }
      const idx = (y * w + x) * 4;
      dst.data[idx] = sr / steps; dst.data[idx + 1] = sg / steps; dst.data[idx + 2] = sb / steps; dst.data[idx + 3] = sa / steps;
    }
  }
  return dst;
}

function radialBlur(src: ImageData, radialType: "spin" | "zoom", amount: number, cx: number, cy: number): ImageData {
  const w = src.width;
  const h = src.height;
  const dst = new ImageData(w, h);
  const samples = Math.max(2, Math.min(36, Math.round(amount * 0.6)));
  const px = (cx / 100) * w;
  const py = (cy / 100) * h;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sr = 0, sg = 0, sb = 0, sa = 0;
      const dx = x - px;
      const dy = y - py;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const a = Math.atan2(dy, dx);
      for (let s = 0; s < samples; s++) {
        const t = ((s / (samples - 1) - 0.5) * amount) / 100;
        let sx: number;
        let sy: number;
        if (radialType === "spin") {
          const na = a + t * 0.35;
          sx = px + Math.cos(na) * dist;
          sy = py + Math.sin(na) * dist;
        } else {
          const nd = dist * (1 + t * 0.35);
          sx = px + Math.cos(a) * nd;
          sy = py + Math.sin(a) * nd;
        }
        sx = Math.min(w - 1, Math.max(0, Math.round(sx)));
        sy = Math.min(h - 1, Math.max(0, Math.round(sy)));
        const idx = (sy * w + sx) * 4;
        sr += src.data[idx]; sg += src.data[idx + 1]; sb += src.data[idx + 2]; sa += src.data[idx + 3];
      }
      const idx = (y * w + x) * 4;
      dst.data[idx] = sr / samples; dst.data[idx + 1] = sg / samples; dst.data[idx + 2] = sb / samples; dst.data[idx + 3] = sa / samples;
    }
  }
  return dst;
}

function surfaceBlur(src: ImageData, radius: number, threshold: number): ImageData {
  const w = src.width;
  const h = src.height;
  const r = Math.max(1, Math.min(8, Math.floor(radius * 0.5)));
  const th = threshold * 2.55 * 3;
  const dst = new ImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ci = (y * w + x) * 4;
      const cr = src.data[ci], cg = src.data[ci + 1], cb = src.data[ci + 2], ca = src.data[ci + 3];
      let sr = 0, sg = 0, sb = 0, sa = 0, count = 0;
      for (let ky = -r; ky <= r; ky++) {
        const py = Math.min(h - 1, Math.max(0, y + ky));
        for (let kx = -r; kx <= r; kx++) {
          const px = Math.min(w - 1, Math.max(0, x + kx));
          const ni = (py * w + px) * 4;
          const nr = src.data[ni], ng = src.data[ni + 1], nb = src.data[ni + 2], na = src.data[ni + 3];
          if (Math.abs(nr - cr) + Math.abs(ng - cg) + Math.abs(nb - cb) <= th) {
            sr += nr; sg += ng; sb += nb; sa += na; count++;
          }
        }
      }
      dst.data[ci] = count > 0 ? sr / count : cr;
      dst.data[ci + 1] = count > 0 ? sg / count : cg;
      dst.data[ci + 2] = count > 0 ? sb / count : cb;
      dst.data[ci + 3] = count > 0 ? sa / count : ca;
    }
  }
  return dst;
}

function tiltShiftCanvas(
  source: HTMLCanvasElement,
  radius: number,
  gradientType: "linear" | "radial",
  focusPos: number,
  focusWidth: number,
  transition: number
): HTMLCanvasElement {
  const w = source.width;
  const h = source.height;
  const blurred = drawGaussianCanvas(source, radius);
  const srcCtx = source.getContext("2d")!;
  const blurCtx = blurred.getContext("2d")!;
  const srcData = srcCtx.getImageData(0, 0, w, h);
  const blurData = blurCtx.getImageData(0, 0, w, h);
  const dst = new ImageData(w, h);

  const center = focusPos / 100;
  const halfBand = Math.max(0.02, focusWidth / 200);
  const feather = Math.max(0.02, transition / 100);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let dist: number;
      if (gradientType === "radial") {
        const dx = x / w - 0.5;
        const dy = y / h - center;
        dist = Math.sqrt(dx * dx + dy * dy);
      } else {
        dist = Math.abs(y / h - center);
      }
      const mask = dist <= halfBand ? 0 : dist >= halfBand + feather ? 1 : (dist - halfBand) / feather;
      const idx = (y * w + x) * 4;
      const inv = 1 - mask;
      dst.data[idx] = srcData.data[idx] * inv + blurData.data[idx] * mask;
      dst.data[idx + 1] = srcData.data[idx + 1] * inv + blurData.data[idx + 1] * mask;
      dst.data[idx + 2] = srcData.data[idx + 2] * inv + blurData.data[idx + 2] * mask;
      dst.data[idx + 3] = srcData.data[idx + 3] * inv + blurData.data[idx + 3] * mask;
    }
  }
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  out.getContext("2d")!.putImageData(dst, 0, 0);
  return out;
}

async function renderBlur(
  img: ImageFile,
  p: BlurParams,
  format: OutputFormat,
  quality: number,
  maxEdge?: number
): Promise<BlurResult> {
  const bmp = await createImageBitmap(img.file);
  let w = bmp.width;
  let h = bmp.height;
  let scale = 1;
  if (maxEdge && Math.max(w, h) > maxEdge) {
    scale = maxEdge / Math.max(w, h);
    w = Math.max(1, Math.round(w * scale));
    h = Math.max(1, Math.round(h * scale));
  }

  const srcCanvas = document.createElement("canvas");
  srcCanvas.width = w;
  srcCanvas.height = h;
  const sctx = srcCanvas.getContext("2d")!;
  const targetMime =
    format === "auto"
      ? ["image/jpeg", "image/png", "image/webp"].includes(img.type)
        ? img.type
        : "image/png"
      : format;

  if (targetMime === "image/jpeg") {
    sctx.fillStyle = "#ffffff";
    sctx.fillRect(0, 0, w, h);
  }
  sctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();

  const scaledRadius = Math.max(0, p.radius * scale);
  const scaledDistance = Math.max(1, p.distance * scale);
  const scaledMosaic = Math.max(2, p.mosaicSize * scale);

  let outCanvas: HTMLCanvasElement;
  if (p.type === "gaussian") {
    outCanvas = drawGaussianCanvas(srcCanvas, scaledRadius);
  } else if (p.type === "mosaic") {
    outCanvas = drawMosaicCanvas(srcCanvas, scaledMosaic);
  } else if (p.type === "tiltShift") {
    outCanvas = tiltShiftCanvas(srcCanvas, scaledRadius, p.gradientType, p.focusPos, p.focusWidth, p.transition);
  } else {
    const srcData = sctx.getImageData(0, 0, w, h);
    let processed: ImageData;
    if (p.type === "box") processed = fastBoxBlur(srcData, Math.max(1, scaledRadius));
    else if (p.type === "motion") processed = motionBlur(srcData, p.angle, scaledDistance);
    else if (p.type === "radial") processed = radialBlur(srcData, p.radialType, p.amount, p.centerX, p.centerY);
    else processed = surfaceBlur(srcData, Math.max(1, scaledRadius), p.surfaceThreshold);

    outCanvas = document.createElement("canvas");
    outCanvas.width = w;
    outCanvas.height = h;
    outCanvas.getContext("2d")!.putImageData(processed, 0, 0);
  }

  const qVal = targetMime === "image/png" ? undefined : quality / 100;
  const blob = (await canvasToBlob(outCanvas, targetMime, qVal)) || (await canvasToBlob(outCanvas, "image/png"));
  if (!blob) throw new Error("Render failed");

  return {
    id: img.id,
    blob,
    url: URL.createObjectURL(blob),
    w,
    h,
    mime: blob.type || targetMime,
  };
}

export default function BlurPage() {
  const { t, i18n } = useTranslation();
  const isZh = i18n.language.startsWith("zh");

  const [images, setImages] = useState<ImageFile[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [params, setParams] = useState<BlurParams>(DEFAULT_PARAMS);
  const [format, setFormat] = useState<OutputFormat>("auto");
  const [quality, setQuality] = useState(92);
  const [results, setResults] = useState<Map<string, BlurResult>>(new Map());
  const [isProcessing, setIsProcessing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imagesRef = useRef<ImageFile[]>([]);
  const resultsRef = useRef<Map<string, BlurResult>>(new Map());
  const runIdRef = useRef(0);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    resultsRef.current = results;
  }, [results]);

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((im) => URL.revokeObjectURL(im.url));
      resultsRef.current.forEach((r) => r.url && URL.revokeObjectURL(r.url));
    };
  }, []);

  const selectedImg = useMemo(
    () => images.find((i) => i.id === selectedId) || images[0] || null,
    [images, selectedId]
  );
  const selectedResult = selectedImg ? results.get(selectedImg.id) : undefined;

  const up = <K extends keyof BlurParams>(k: K, v: BlurParams[K]) =>
    setParams((p) => ({ ...p, [k]: v }));

  const addFiles = useCallback((files: FileList | File[]) => {
    const valid = Array.from(files)
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, MAX_FILES);
    if (!valid.length) return;

    valid.forEach((file) => {
      const url = URL.createObjectURL(file);
      const img = new window.Image();
      img.onload = () => {
        const item: ImageFile = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          url,
          name: file.name,
          w: img.naturalWidth,
          h: img.naturalHeight,
          size: file.size,
          type: file.type,
        };
        setImages((prev) => {
          if (prev.length >= MAX_FILES) {
            URL.revokeObjectURL(url);
            return prev;
          }
          const next = [...prev, item];
          if (prev.length === 0) setSelectedId(item.id);
          return next;
        });
      };
      img.onerror = () => URL.revokeObjectURL(url);
      img.src = url;
    });
  }, []);

  const removeImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.url);
      const next = prev.filter((i) => i.id !== id);
      if (selectedId === id) setSelectedId(next[0]?.id || null);
      return next;
    });
    setResults((prev) => {
      const next = new Map(prev);
      const old = next.get(id);
      if (old?.url) URL.revokeObjectURL(old.url);
      next.delete(id);
      return next;
    });
  };

  const clearAll = () => {
    runIdRef.current++;
    images.forEach((i) => URL.revokeObjectURL(i.url));
    results.forEach((r) => r.url && URL.revokeObjectURL(r.url));
    setImages([]);
    setResults(new Map());
    setSelectedId(null);
  };

  // Real-time preview:
  // - Gaussian mode uses instant 120fps GPU CSS filter on ImageCompareViewer (zero canvas/blob overhead!)
  // - Other modes use leading+trailing 55ms throttled 760px canvas preview so dragging updates continuously
  const isGpuGaussian = params.type === "gaussian";

  useThrottledEffect(
    () => {
      if (!selectedImg || isGpuGaussian) return;
      const myRun = ++runIdRef.current;
      setIsProcessing(true);
      renderBlur(selectedImg, params, format, quality, PREVIEW_MAX_EDGE)
        .then((res) => {
          if (myRun !== runIdRef.current) {
            URL.revokeObjectURL(res.url);
            return;
          }
          setResults((prev) => {
            const next = new Map(prev);
            const old = next.get(selectedImg.id);
            if (old?.url) URL.revokeObjectURL(old.url);
            next.set(selectedImg.id, res);
            return next;
          });
        })
        .finally(() => {
          if (myRun === runIdRef.current) setIsProcessing(false);
        });
    },
    [selectedImg?.id, params, format, quality, isGpuGaussian],
    55
  );

  const getExt = (mime: string) =>
    mime === "image/jpeg" ? "jpg" : mime === "image/webp" ? "webp" : "png";

  const downloadOne = async (img: ImageFile) => {
    setIsExporting(true);
    try {
      const fullRes = await renderBlur(img, params, format, quality);
      const base = img.name.replace(/\.[^.]+$/, "");
      saveAs(fullRes.blob, `${base}_blurred.${getExt(fullRes.mime)}`);
      URL.revokeObjectURL(fullRes.url);
    } finally {
      setIsExporting(false);
    }
  };

  const downloadAll = async () => {
    if (images.length === 1 && selectedImg) {
      await downloadOne(selectedImg);
      return;
    }
    setIsExporting(true);
    try {
      const zip = new JSZip();
      const used = new Set<string>();
      for (const img of images) {
        const fullRes = await renderBlur(img, params, format, quality);
        const base = img.name.replace(/\.[^.]+$/, "");
        const ext = getExt(fullRes.mime);
        let fileName = `${base}_blurred.${ext}`;
        let idx = 2;
        while (used.has(fileName)) fileName = `${base}_blurred_${idx++}.${ext}`;
        used.add(fileName);
        zip.file(fileName, fullRes.blob);
        URL.revokeObjectURL(fullRes.url);
      }
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, `blurred_images_${images.length}.zip`);
    } finally {
      setIsExporting(false);
    }
  };

  const isLossless =
    format === "image/png" || (format === "auto" && selectedImg?.type === "image/png");

  // Primary mobile floating slider config per active blur mode
  const mobilePrimarySlider = (() => {
    if (params.type === "mosaic") {
      return {
        label: isZh ? "块大小" : "Block",
        value: params.mosaicSize,
        min: 4,
        max: 64,
        unit: "px",
        onChange: (v: number) => up("mosaicSize", v),
      };
    }
    if (params.type === "motion") {
      return {
        label: isZh ? "距离" : "Dist",
        value: params.distance,
        min: 2,
        max: 80,
        unit: "px",
        onChange: (v: number) => up("distance", v),
      };
    }
    if (params.type === "radial") {
      return {
        label: isZh ? "强度" : "Amount",
        value: params.amount,
        min: 2,
        max: 80,
        unit: "%",
        onChange: (v: number) => up("amount", v),
      };
    }
    return {
      label: isZh ? "半径" : "Radius",
      value: params.radius,
      min: 1,
      max: 40,
      unit: "px",
      onChange: (v: number) => up("radius", v),
    };
  })();

  const activeModeLabel =
    BLUR_MODES.find((m) => m.key === params.type)?.[isZh ? "zh" : "en"] || "";

  // ── EMPTY STATE (must be min-h-0 overflow-y-auto!) ──
  if (!images.length) {
    return (
      <div className="flex flex-col flex-1 w-full min-h-0 overflow-y-auto bg-bg-base">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <div className="w-full max-w-2xl mx-auto px-4 pt-8 pb-6 sm:pt-12">
          <div
            role="button"
            tabIndex={0}
            onClick={() => fileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
            }}
            className={cn(
              "w-full min-h-[240px] sm:min-h-[280px] rounded-3xl flex flex-col items-center justify-center p-8 text-center cursor-pointer transition-all select-none border",
              isDragging
                ? "border-[#1d1d1f] dark:border-white bg-neutral-100/90 dark:bg-white/10 scale-[1.005]"
                : "border-black/10 dark:border-white/10 bg-[#f5f5f7]/80 dark:bg-white/[0.04] hover:bg-[#f5f5f7] dark:hover:bg-white/[0.06]"
            )}
          >
            <div className="w-12 h-12 rounded-2xl bg-white dark:bg-white/10 shadow-sm ring-1 ring-black/5 dark:ring-white/10 flex items-center justify-center mb-4">
              <Upload className="w-5 h-5 text-[#1d1d1f] dark:text-white" />
            </div>
            <p className="text-[17px] font-semibold tracking-tight text-[#1d1d1f] dark:text-white">
              {isZh ? "选择或拖入图片" : "Select or drop images"}
            </p>
            <p className="text-[13px] text-secondary mt-1.5">
              {isZh
                ? `高斯 · 马赛克 · 移轴景深 · 运动 · 径向 · 最多 ${MAX_FILES} 张`
                : `Gaussian · Mosaic · Tilt-Shift · Motion · Radial · Up to ${MAX_FILES}`}
            </p>
          </div>
        </div>

        <div className="w-full max-w-4xl mx-auto px-4 pb-16">
          <ToolArticleBody toolKey="blur" />
        </div>
      </div>
    );
  }

  // ── WORKSPACE ──
  return (
    <div className="flex flex-col flex-1 w-full min-h-0 overflow-hidden bg-bg-base">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files);
          e.target.value = "";
        }}
      />

      {/* Mobile Top Strip (h-11) */}
      <div className="lg:hidden h-11 shrink-0 px-3 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-2 bg-bg-base">
        <div className="flex items-center gap-1.5 min-w-0 text-[12px] tabular-nums text-secondary">
          <span className="font-semibold text-[#1d1d1f] dark:text-white shrink-0">
            {activeModeLabel}
          </span>
          {selectedImg && (
            <span className="truncate">
              · {selectedImg.w} × {selectedImg.h}
            </span>
          )}
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary"
            aria-label={isZh ? "添加图片" : "Add images"}
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setParams(DEFAULT_PARAMS)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary"
            aria-label={isZh ? "重置参数" : "Reset"}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={clearAll}
            className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-red"
            aria-label={isZh ? "清空" : "Clear"}
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary"
            aria-label={t("pages.blur.help")}
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Preview Stage */}
        <div className="flex-1 min-h-0 relative flex flex-col bg-[#f5f5f7] dark:bg-[#121214] overflow-hidden">
          {selectedImg && (
            <ImageCompareViewer
              originalUrl={selectedImg.url}
              processedUrl={isGpuGaussian ? selectedImg.url : selectedResult?.url || selectedImg.url}
              processedFilter={isGpuGaussian && params.radius > 0 ? `blur(${params.radius}px)` : undefined}
              originalLabel={isZh ? "原图" : "Original"}
              processedLabel={t("pages.blur.blurred")}
              fileName={selectedImg.name}
              fileExtension={shortMime(selectedImg.type)}
              processedExtension={
                isGpuGaussian
                  ? shortMime(format === "auto" ? selectedImg.type : format)
                  : selectedResult
                    ? shortMime(selectedResult.mime)
                    : undefined
              }
              dimensions={`${selectedImg.w} × ${selectedImg.h}`}
              fileSize={fmtBytes(selectedImg.size)}
              compactMobile
              className="flex-1 min-h-0"
            />
          )}

          {/* Mobile Solid Floating Primary Slider (stays inside preview stage so dock never jitters) */}
          <div className="lg:hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-24px)] max-w-[350px]">
            <div className="h-10 px-3.5 rounded-full bg-white dark:bg-[#242426] ring-1 ring-black/[0.12] dark:ring-white/15 shadow-[0_4px_16px_rgba(0,0,0,0.14)] flex items-center gap-3">
              <span className="text-[11.5px] font-medium text-secondary shrink-0">
                {mobilePrimarySlider.label}
              </span>
              <input
                type="range"
                min={mobilePrimarySlider.min}
                max={mobilePrimarySlider.max}
                step={1}
                value={mobilePrimarySlider.value}
                onChange={(e) => mobilePrimarySlider.onChange(Number(e.target.value))}
                className="flex-1 h-1.5 accent-[#1d1d1f] dark:accent-white cursor-pointer"
              />
              <span className="text-[12px] font-semibold tabular-nums text-[#1d1d1f] dark:text-white w-10 text-right shrink-0">
                {mobilePrimarySlider.value}
                {mobilePrimarySlider.unit}
              </span>
            </div>
          </div>
        </div>

        {/* Desktop Right Inspector (296px Apple macOS Inspector) */}
        <aside className="hidden lg:flex w-[296px] shrink-0 flex-col border-l border-black/[0.06] dark:border-white/[0.08] bg-bg-base">
          {/* Header */}
          <div className="h-12 px-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[13px] font-semibold text-[#1d1d1f] dark:text-white truncate">
                {selectedImg?.name}
              </span>
              {images.length > 1 && (
                <span className="text-[11px] text-secondary tabular-nums shrink-0">
                  ({images.length})
                </span>
              )}
            </div>
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
                title={isZh ? "添加图片" : "Add images"}
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setParams(DEFAULT_PARAMS)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
                title={isZh ? "重置参数" : "Reset"}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={clearAll}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-red hover:bg-black/5 dark:hover:bg-white/10"
                title={isZh ? "清空" : "Clear"}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setHelpOpen(true)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
                title={t("pages.blur.help")}
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
            {selectedImg && (
              <div className="rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.05] px-3.5 py-2.5 flex items-center justify-between text-[11.5px] tabular-nums">
                <span className="text-secondary">
                  {selectedImg.w} × {selectedImg.h} px
                </span>
                <span className="font-semibold text-[#1d1d1f] dark:text-white">
                  {fmtBytes(selectedImg.size)}
                </span>
              </div>
            )}

            {/* Blur Modes */}
            <div className="space-y-2">
              <span className="text-[12px] font-medium text-secondary">
                {t("pages.blur.type")}
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {BLUR_MODES.map((m) => {
                  const active = params.type === m.key;
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => up("type", m.key)}
                      className={cn(
                        "h-8 px-2.5 rounded-xl text-[12px] font-medium transition-colors text-left truncate",
                        active
                          ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                          : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary hover:text-primary"
                      )}
                    >
                      {isZh ? m.zh : m.en}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Contextual Parameters */}
            <div className="space-y-3 border-t border-black/[0.06] dark:border-white/[0.08] pt-4">
              {["gaussian", "box", "surface", "tiltShift"].includes(params.type) && (
                <SliderRow
                  label={t("pages.blur.radius")}
                  value={params.radius}
                  min={1}
                  max={40}
                  unit="px"
                  onChange={(v) => up("radius", v)}
                />
              )}

              {params.type === "mosaic" && (
                <SliderRow
                  label={isZh ? "马赛克块大小" : "Block Size"}
                  value={params.mosaicSize}
                  min={4}
                  max={64}
                  unit="px"
                  onChange={(v) => up("mosaicSize", v)}
                />
              )}

              {params.type === "motion" && (
                <>
                  <SliderRow
                    label={t("pages.blur.distance")}
                    value={params.distance}
                    min={2}
                    max={80}
                    unit="px"
                    onChange={(v) => up("distance", v)}
                  />
                  <SliderRow
                    label={t("pages.blur.angle")}
                    value={params.angle}
                    min={0}
                    max={360}
                    unit="°"
                    onChange={(v) => up("angle", v)}
                  />
                </>
              )}

              {params.type === "radial" && (
                <>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(["zoom", "spin"] as const).map((rt) => (
                      <button
                        key={rt}
                        type="button"
                        onClick={() => up("radialType", rt)}
                        className={cn(
                          "h-7 rounded-lg text-[11.5px] font-medium transition-colors",
                          params.radialType === rt
                            ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                            : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary"
                        )}
                      >
                        {t(`pages.blur.${rt}`)}
                      </button>
                    ))}
                  </div>
                  <SliderRow
                    label={t("pages.blur.amount")}
                    value={params.amount}
                    min={2}
                    max={80}
                    unit="%"
                    onChange={(v) => up("amount", v)}
                  />
                  <SliderRow
                    label={t("pages.blur.centerX")}
                    value={params.centerX}
                    min={0}
                    max={100}
                    unit="%"
                    onChange={(v) => up("centerX", v)}
                  />
                  <SliderRow
                    label={t("pages.blur.centerY")}
                    value={params.centerY}
                    min={0}
                    max={100}
                    unit="%"
                    onChange={(v) => up("centerY", v)}
                  />
                </>
              )}

              {params.type === "surface" && (
                <SliderRow
                  label={t("pages.blur.surfaceThreshold")}
                  value={params.surfaceThreshold}
                  min={5}
                  max={80}
                  unit=""
                  onChange={(v) => up("surfaceThreshold", v)}
                />
              )}

              {params.type === "tiltShift" && (
                <>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(["linear", "radial"] as const).map((gt) => (
                      <button
                        key={gt}
                        type="button"
                        onClick={() => up("gradientType", gt)}
                        className={cn(
                          "h-7 rounded-lg text-[11.5px] font-medium transition-colors",
                          params.gradientType === gt
                            ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                            : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary"
                        )}
                      >
                        {gt === "linear" ? (isZh ? "水平带状" : "Linear") : isZh ? "圆形焦点" : "Radial"}
                      </button>
                    ))}
                  </div>
                  <SliderRow
                    label={isZh ? "焦点位置" : "Focus Pos"}
                    value={params.focusPos}
                    min={10}
                    max={90}
                    unit="%"
                    onChange={(v) => up("focusPos", v)}
                  />
                  <SliderRow
                    label={isZh ? "清晰范围" : "Focus Width"}
                    value={params.focusWidth}
                    min={6}
                    max={70}
                    unit="%"
                    onChange={(v) => up("focusWidth", v)}
                  />
                  <SliderRow
                    label={t("pages.blur.transition")}
                    value={params.transition}
                    min={5}
                    max={45}
                    unit="%"
                    onChange={(v) => up("transition", v)}
                  />
                </>
              )}
            </div>

            {/* Collapsible Export Format */}
            <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
              <button
                type="button"
                onClick={() => setExportOpen((v) => !v)}
                className="w-full flex items-center justify-between text-[12px] font-medium text-secondary hover:text-primary"
              >
                <span>
                  {isZh ? "导出设置" : "Export"} ·{" "}
                  {FORMATS.find((f) => f.key === format)?.[isZh ? "shortZh" : "shortEn"]}
                </span>
                <ChevronDown
                  className={cn("w-4 h-4 transition-transform", exportOpen && "rotate-180")}
                />
              </button>
              {exportOpen && (
                <div className="mt-3 space-y-3">
                  <div className="grid grid-cols-4 gap-1">
                    {FORMATS.map((f) => (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => setFormat(f.key)}
                        className={cn(
                          "h-7 rounded-lg text-[11px] font-medium transition-colors",
                          format === f.key
                            ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                            : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary hover:text-primary"
                        )}
                      >
                        {isZh ? f.shortZh : f.shortEn}
                      </button>
                    ))}
                  </div>
                  {!isLossless && (
                    <SliderRow
                      label={t("pages.convert.quality")}
                      value={quality}
                      min={20}
                      max={100}
                      unit="%"
                      onChange={setQuality}
                    />
                  )}
                </div>
              )}
            </div>

            {/* Batch Thumbnails (PC) */}
            {images.length > 1 && (
              <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-3 space-y-2">
                <div className="text-[11.5px] text-secondary">
                  {isZh ? `共 ${images.length} 张（统一参数导出）` : `${images.length} images`}
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {images.map((im) => (
                    <div
                      key={im.id}
                      onClick={() => setSelectedId(im.id)}
                      className={cn(
                        "relative aspect-square rounded-lg overflow-hidden cursor-pointer border-2 group",
                        im.id === selectedImg?.id
                          ? "border-[#1d1d1f] dark:border-white"
                          : "border-transparent opacity-75 hover:opacity-100"
                      )}
                    >
                      <img src={im.url} alt={im.name} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeImage(im.id);
                        }}
                        className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100"
                        aria-label="Remove"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Desktop Action Footer */}
          <div className="p-4 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2 shrink-0">
            <button
              type="button"
              disabled={isProcessing || isExporting || !selectedImg}
              onClick={() => (selectedImg ? downloadOne(selectedImg) : undefined)}
              className="w-full h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13px] font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-40 transition-opacity"
            >
              <Download className="w-4 h-4" />
              <span>{isExporting ? (isZh ? "渲染导出中..." : "Exporting...") : isZh ? "下载原分辨率" : "Download Full-Res"}</span>
            </button>
            {images.length > 1 && (
              <button
                type="button"
                disabled={isExporting}
                onClick={downloadAll}
                className="w-full h-9 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[12px] font-medium flex items-center justify-center gap-1.5 hover:bg-black/10 dark:hover:bg-white/15"
              >
                <Archive className="w-3.5 h-3.5" />
                <span>{isZh ? `打包下载全部 (${images.length})` : `Download ZIP (${images.length})`}</span>
              </button>
            )}
          </div>
        </aside>
      </div>

      {/* Mobile Fixed-Height Bottom Dock (0px jitter across all 7 modes!) */}
      <div className="lg:hidden shrink-0 border-t border-black/[0.08] dark:border-white/[0.08] bg-bg-base px-3 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))] space-y-2">
        {images.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {images.map((im) => (
              <div
                key={im.id}
                onClick={() => setSelectedId(im.id)}
                className={cn(
                  "w-10 h-10 shrink-0 rounded-lg overflow-hidden border-2",
                  im.id === selectedImg?.id ? "border-[#1d1d1f] dark:border-white" : "border-transparent opacity-70"
                )}
              >
                <img src={im.url} alt={im.name} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        )}

        {/* Row 1: 7 Blur Modes (always h-9) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar h-9">
          {BLUR_MODES.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => up("type", m.key)}
              className={cn(
                "h-8 px-3.5 rounded-full text-[12.5px] font-medium shrink-0 transition-colors",
                params.type === m.key
                  ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                  : "bg-[#f5f5f7] dark:bg-white/[0.08] text-secondary"
              )}
            >
              {isZh ? m.shortZh : m.shortEn}
            </button>
          ))}
        </div>

        {/* Row 2: Params + ZIP + Download (always h-11) */}
        <div className="flex items-center gap-2 h-11">
          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            className="h-10 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[13px] font-medium flex items-center gap-1.5 shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{isZh ? "参数" : "Tune"}</span>
          </button>
          {images.length > 1 && (
            <button
              type="button"
              disabled={isExporting}
              onClick={downloadAll}
              className="h-10 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[13px] font-medium flex items-center gap-1.5 shrink-0"
            >
              <Archive className="w-3.5 h-3.5" />
              <span>ZIP</span>
            </button>
          )}
          <button
            type="button"
            disabled={isProcessing || isExporting || !selectedImg}
            onClick={() => (selectedImg ? downloadOne(selectedImg) : undefined)}
            className="flex-1 h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13.5px] font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40"
          >
            <Download className="w-4 h-4" />
            <span>{isExporting ? (isZh ? "导出中..." : "Saving...") : isZh ? "下载" : "Download"}</span>
          </button>
        </div>
      </div>

      {/* Mobile Secondary Parameters & Export Sheet (SOLID OPAQUE WHITE/DARK) */}
      {mobileSheetOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/45 flex items-end"
          onClick={() => setMobileSheetOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white dark:bg-[#1c1c1e] text-[#1d1d1f] dark:text-white shadow-[0_-8px_32px_rgba(0,0,0,0.2)] px-5 pt-4 pb-[max(20px,env(safe-area-inset-bottom))] space-y-4 max-h-[80dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold">
                {activeModeLabel} · {isZh ? "高级参数" : "Settings"}
              </span>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-[#f5f5f7] dark:bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {params.type === "motion" && (
              <SliderRow
                label={t("pages.blur.angle")}
                value={params.angle}
                min={0}
                max={360}
                unit="°"
                onChange={(v) => up("angle", v)}
              />
            )}

            {params.type === "radial" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  {(["zoom", "spin"] as const).map((rt) => (
                    <button
                      key={rt}
                      type="button"
                      onClick={() => up("radialType", rt)}
                      className={cn(
                        "h-9 rounded-xl text-[12.5px] font-medium",
                        params.radialType === rt
                          ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                          : "bg-[#f5f5f7] dark:bg-white/[0.08] text-secondary"
                      )}
                    >
                      {t(`pages.blur.${rt}`)}
                    </button>
                  ))}
                </div>
                <SliderRow label={t("pages.blur.centerX")} value={params.centerX} min={0} max={100} unit="%" onChange={(v) => up("centerX", v)} />
                <SliderRow label={t("pages.blur.centerY")} value={params.centerY} min={0} max={100} unit="%" onChange={(v) => up("centerY", v)} />
              </div>
            )}

            {params.type === "surface" && (
              <SliderRow
                label={t("pages.blur.surfaceThreshold")}
                value={params.surfaceThreshold}
                min={5}
                max={80}
                unit=""
                onChange={(v) => up("surfaceThreshold", v)}
              />
            )}

            {params.type === "tiltShift" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  {(["linear", "radial"] as const).map((gt) => (
                    <button
                      key={gt}
                      type="button"
                      onClick={() => up("gradientType", gt)}
                      className={cn(
                        "h-9 rounded-xl text-[12.5px] font-medium",
                        params.gradientType === gt
                          ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                          : "bg-[#f5f5f7] dark:bg-white/[0.08] text-secondary"
                      )}
                    >
                      {gt === "linear" ? (isZh ? "水平带状" : "Linear") : isZh ? "圆形焦点" : "Radial"}
                    </button>
                  ))}
                </div>
                <SliderRow label={isZh ? "焦点位置" : "Focus Pos"} value={params.focusPos} min={10} max={90} unit="%" onChange={(v) => up("focusPos", v)} />
                <SliderRow label={isZh ? "清晰范围" : "Focus Width"} value={params.focusWidth} min={6} max={70} unit="%" onChange={(v) => up("focusWidth", v)} />
                <SliderRow label={t("pages.blur.transition")} value={params.transition} min={5} max={45} unit="%" onChange={(v) => up("transition", v)} />
              </div>
            )}

            <div className="space-y-2 pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
              <div className="text-[12px] text-secondary">{isZh ? "导出格式" : "Export Format"}</div>
              <div className="grid grid-cols-4 gap-1.5">
                {FORMATS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setFormat(f.key)}
                    className={cn(
                      "h-9 rounded-xl text-[12px] font-medium",
                      format === f.key
                        ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                        : "bg-[#f5f5f7] dark:bg-white/[0.08] text-secondary"
                    )}
                  >
                    {isZh ? f.shortZh : f.shortEn}
                  </button>
                ))}
              </div>
              {!isLossless && (
                <div className="pt-2">
                  <SliderRow label={t("pages.convert.quality")} value={quality} min={20} max={100} unit="%" onChange={setQuality} />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ToolArticleDialog toolKey="blur" open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}

function SliderRow({
  label,
  value,
  min,
  max,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[12px]">
        <span className="text-secondary">{label}</span>
        <span className="font-semibold tabular-nums text-[#1d1d1f] dark:text-white">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1.5 accent-[#1d1d1f] dark:accent-white cursor-pointer"
      />
    </div>
  );
}
