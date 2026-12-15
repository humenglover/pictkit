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
  ChevronDown,
  SlidersHorizontal,
} from "lucide-react";
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog";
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

interface RoundedResult {
  id: string;
  blob: Blob;
  url: string;
  w: number;
  h: number;
  mime: string;
}

type OutputFormat = "image/png" | "image/webp" | "image/jpeg";
type CornerMode = "unified" | "independent";
type BorderStyle = "solid" | "dashed" | "dotted" | "double";
type BorderPos = "inside" | "outside";
type MobileTab = "preset" | "radius" | "border" | "padding" | "shadow";
type PreviewBackdrop = "checker" | "light" | "dark";

interface CornerState {
  mode: CornerMode;
  unified: number;
  tl: number;
  tr: number;
  br: number;
  bl: number;
  circle: boolean;
}

interface ShadowState {
  enabled: boolean;
  blur: number;
  offsetX: number;
  offsetY: number;
  color: string;
}

interface StylePreset {
  id: string;
  nameZh: string;
  nameEn: string;
  apply: () => {
    corners: CornerState;
    borderWidth: number;
    borderColor: string;
    borderStyle: BorderStyle;
    borderPos: BorderPos;
    padding: number;
    padColor: string;
    shadow: ShadowState;
    bg: string;
  };
}

const MAX_FILES = 50;

const FORMATS: { key: OutputFormat; short: string; ext: string }[] = [
  { key: "image/png", short: "PNG", ext: "png" },
  { key: "image/webp", short: "WebP", ext: "webp" },
  { key: "image/jpeg", short: "JPG", ext: "jpg" },
];

const BORDER_STYLES: { key: BorderStyle; label: string }[] = [
  { key: "solid", label: "───" },
  { key: "dashed", label: "- - -" },
  { key: "dotted", label: "···" },
  { key: "double", label: "═══" },
];

const RADIUS_CHIPS = [0, 16, 32, 64];
const COLOR_SWATCHES = ["#ffffff", "#1d1d1f", "#e5e5ea", "#f5f5f7", "#d1d1d6"];

const STYLE_PRESETS: StylePreset[] = [
  {
    id: "card",
    nameZh: "圆角卡片",
    nameEn: "Card",
    apply: () => ({
      corners: { mode: "unified", unified: 28, tl: 28, tr: 28, br: 28, bl: 28, circle: false },
      borderWidth: 0,
      borderColor: "#1d1d1f",
      borderStyle: "solid",
      borderPos: "outside",
      padding: 0,
      padColor: "#ffffff",
      shadow: { enabled: true, blur: 28, offsetX: 0, offsetY: 12, color: "rgba(0,0,0,0.22)" },
      bg: "transparent",
    }),
  },
  {
    id: "circle",
    nameZh: "圆形头像",
    nameEn: "Circle",
    apply: () => ({
      corners: { mode: "unified", unified: 9999, tl: 9999, tr: 9999, br: 9999, bl: 9999, circle: true },
      borderWidth: 4,
      borderColor: "#ffffff",
      borderStyle: "solid",
      borderPos: "inside",
      padding: 0,
      padColor: "#ffffff",
      shadow: { enabled: true, blur: 20, offsetX: 0, offsetY: 8, color: "rgba(0,0,0,0.18)" },
      bg: "transparent",
    }),
  },
  {
    id: "macos",
    nameZh: "苹果截图",
    nameEn: "macOS",
    apply: () => ({
      corners: { mode: "unified", unified: 24, tl: 24, tr: 24, br: 24, bl: 24, circle: false },
      borderWidth: 1,
      borderColor: "#d1d1d6",
      borderStyle: "solid",
      borderPos: "outside",
      padding: 20,
      padColor: "#f5f5f7",
      shadow: { enabled: true, blur: 36, offsetX: 0, offsetY: 16, color: "rgba(0,0,0,0.2)" },
      bg: "transparent",
    }),
  },
  {
    id: "polaroid",
    nameZh: "拍立得",
    nameEn: "Polaroid",
    apply: () => ({
      corners: { mode: "unified", unified: 10, tl: 10, tr: 10, br: 10, bl: 10, circle: false },
      borderWidth: 1,
      borderColor: "#e5e5ea",
      borderStyle: "solid",
      borderPos: "outside",
      padding: 28,
      padColor: "#ffffff",
      shadow: { enabled: true, blur: 24, offsetX: 0, offsetY: 10, color: "rgba(0,0,0,0.18)" },
      bg: "transparent",
    }),
  },
  {
    id: "hairline",
    nameZh: "极简细框",
    nameEn: "Hairline",
    apply: () => ({
      corners: { mode: "unified", unified: 16, tl: 16, tr: 16, br: 16, bl: 16, circle: false },
      borderWidth: 2,
      borderColor: "#1d1d1f",
      borderStyle: "solid",
      borderPos: "outside",
      padding: 0,
      padColor: "#ffffff",
      shadow: { enabled: false, blur: 20, offsetX: 0, offsetY: 8, color: "rgba(0,0,0,0.2)" },
      bg: "transparent",
    }),
  },
];

const fmtBytes = (b: number) =>
  b >= 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b >= 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`;

function drawRoundedPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: { tl: number; tr: number; br: number; bl: number }
) {
  const maxR = Math.min(w, h) / 2;
  const clamp = (v: number) => Math.max(0, Math.min(v, maxR));
  const rt = clamp(r.tl);
  const rtr = clamp(r.tr);
  const rbr = clamp(r.br);
  const rbl = clamp(r.bl);

  ctx.beginPath();
  ctx.moveTo(x + rt, y);
  ctx.lineTo(x + w - rtr, y);
  if (rtr > 0) ctx.quadraticCurveTo(x + w, y, x + w, y + rtr);
  ctx.lineTo(x + w, y + h - rbr);
  if (rbr > 0) ctx.quadraticCurveTo(x + w, y + h, x + w - rbr, y + h);
  ctx.lineTo(x + rbl, y + h);
  if (rbl > 0) ctx.quadraticCurveTo(x, y + h, x, y + h - rbl);
  ctx.lineTo(x, y + rt);
  if (rt > 0) ctx.quadraticCurveTo(x, y, x + rt, y);
  ctx.closePath();
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, q?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, mime, q));
}

function paintRoundedToCanvas(
  canvas: HTMLCanvasElement,
  bmp: ImageBitmap,
  corners: CornerState,
  borderWidth: number,
  borderColor: string,
  borderStyle: BorderStyle,
  borderPos: BorderPos,
  padding: number,
  padColor: string,
  shadow: ShadowState,
  bg: string,
  format: OutputFormat,
  scale = 1
): { w: number; h: number } {
  const srcW = bmp.width;
  const srcH = bmp.height;

  const isCircle = corners.circle;
  const side = isCircle ? Math.min(srcW, srcH) : 0;
  const sx = isCircle ? Math.round((srcW - side) / 2) : 0;
  const sy = isCircle ? Math.round((srcH - side) / 2) : 0;
  const sw = isCircle ? side : srcW;
  const sh = isCircle ? side : srcH;

  const pad = Math.max(0, Math.round(padding * scale));
  const bw = Math.max(0, borderWidth * scale);
  const outBorder = borderPos === "outside" ? bw : 0;

  const shBlur = shadow.enabled ? shadow.blur * scale : 0;
  const shOx = shadow.enabled ? shadow.offsetX * scale : 0;
  const shOy = shadow.enabled ? shadow.offsetY * scale : 0;
  const shPadL = shadow.enabled ? Math.max(0, shBlur * 1.4 - shOx) : 0;
  const shPadR = shadow.enabled ? Math.max(0, shBlur * 1.4 + shOx) : 0;
  const shPadT = shadow.enabled ? Math.max(0, shBlur * 1.4 - shOy) : 0;
  const shPadB = shadow.enabled ? Math.max(0, shBlur * 1.4 + shOy) : 0;

  const frameW = sw + pad * 2;
  const frameH = sh + pad * 2;

  const cw = Math.max(1, Math.round(frameW + outBorder * 2 + shPadL + shPadR));
  const ch = Math.max(1, Math.round(frameH + outBorder * 2 + shPadT + shPadB));

  const frameX = Math.round(shPadL + outBorder);
  const frameY = Math.round(shPadT + outBorder);
  const imgX = frameX + pad;
  const imgY = frameY + pad;

  const outerR = isCircle
    ? { tl: frameW / 2, tr: frameW / 2, br: frameW / 2, bl: frameW / 2 }
    : corners.mode === "unified"
      ? { tl: corners.unified * scale, tr: corners.unified * scale, br: corners.unified * scale, bl: corners.unified * scale }
      : { tl: corners.tl * scale, tr: corners.tr * scale, br: corners.br * scale, bl: corners.bl * scale };

  const innerR = isCircle
    ? { tl: sw / 2, tr: sw / 2, br: sw / 2, bl: sw / 2 }
    : pad > 0
      ? {
          tl: Math.max(0, outerR.tl - pad * 0.6),
          tr: Math.max(0, outerR.tr - pad * 0.6),
          br: Math.max(0, outerR.br - pad * 0.6),
          bl: Math.max(0, outerR.bl - pad * 0.6),
        }
      : outerR;

  if (canvas.width !== cw) canvas.width = cw;
  if (canvas.height !== ch) canvas.height = ch;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, cw, ch);

  const effectiveBg = bg !== "transparent" ? bg : format === "image/jpeg" ? "#ffffff" : "transparent";
  if (effectiveBg !== "transparent") {
    ctx.fillStyle = effectiveBg;
    ctx.fillRect(0, 0, cw, ch);
  }

  if (shadow.enabled) {
    ctx.save();
    ctx.shadowColor = shadow.color;
    ctx.shadowBlur = shBlur;
    ctx.shadowOffsetX = shOx;
    ctx.shadowOffsetY = shOy;
    drawRoundedPath(ctx, frameX, frameY, frameW, frameH, outerR);
    ctx.fillStyle = pad > 0 ? padColor : "#ffffff";
    ctx.fill();
    ctx.restore();
  }

  if (pad > 0) {
    ctx.save();
    drawRoundedPath(ctx, frameX, frameY, frameW, frameH, outerR);
    ctx.fillStyle = padColor || "#ffffff";
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  drawRoundedPath(ctx, imgX, imgY, sw, sh, innerR);
  ctx.clip();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, sx, sy, sw, sh, imgX, imgY, sw, sh);
  ctx.restore();

  if (bw > 0) {
    ctx.save();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = bw;
    if (borderStyle === "dashed") ctx.setLineDash([bw * 3, bw * 2]);
    else if (borderStyle === "dotted") {
      ctx.setLineDash([bw, bw * 1.5]);
      ctx.lineCap = "round";
    }

    const offset = borderPos === "inside" ? bw / 2 : -bw / 2;
    const bx = frameX + offset;
    const by = frameY + offset;
    const bwRect = frameW - offset * 2;
    const bhRect = frameH - offset * 2;
    const brAdj = {
      tl: Math.max(0, outerR.tl - offset),
      tr: Math.max(0, outerR.tr - offset),
      br: Math.max(0, outerR.br - offset),
      bl: Math.max(0, outerR.bl - offset),
    };

    if (borderStyle === "double" && bw >= 3) {
      const third = bw / 3;
      ctx.lineWidth = third;
      drawRoundedPath(ctx, bx - third, by - third, bwRect + third * 2, bhRect + third * 2, brAdj);
      ctx.stroke();
      drawRoundedPath(ctx, bx + third, by + third, bwRect - third * 2, bhRect - third * 2, brAdj);
      ctx.stroke();
    } else {
      drawRoundedPath(ctx, bx, by, bwRect, bhRect, brAdj);
      ctx.stroke();
    }
    ctx.restore();
  }

  return { w: cw, h: ch };
}

async function renderImage(
  file: File,
  corners: CornerState,
  borderWidth: number,
  borderColor: string,
  borderStyle: BorderStyle,
  borderPos: BorderPos,
  padding: number,
  padColor: string,
  shadow: ShadowState,
  bg: string,
  format: OutputFormat,
  quality: number
): Promise<RoundedResult> {
  const bmp = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const { w: cw, h: ch } = paintRoundedToCanvas(
    canvas,
    bmp,
    corners,
    borderWidth,
    borderColor,
    borderStyle,
    borderPos,
    padding,
    padColor,
    shadow,
    bg,
    format,
    1
  );
  bmp.close();

  const qVal = format === "image/png" ? undefined : quality / 100;
  const blob = (await canvasToBlob(canvas, format, qVal)) || (await canvasToBlob(canvas, "image/png"));
  if (!blob) throw new Error("Render failed");

  return {
    id: "",
    blob,
    url: URL.createObjectURL(blob),
    w: cw,
    h: ch,
    mime: blob.type || format,
  };
}

export function RoundedBorderPage() {
  const { t, i18n } = useTranslation();
  const isZh = i18n.language.startsWith("zh");

  const [images, setImages] = useState<ImageFile[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [results, setResults] = useState<Map<string, RoundedResult>>(new Map());
  const [isProcessing, setIsProcessing] = useState(false);

  const [activePreset, setActivePreset] = useState<string | null>("card");
  const [corners, setCorners] = useState<CornerState>({
    mode: "unified",
    unified: 28,
    tl: 28,
    tr: 28,
    br: 28,
    bl: 28,
    circle: false,
  });
  const [borderWidth, setBorderWidth] = useState(0);
  const [borderColor, setBorderColor] = useState("#1d1d1f");
  const [borderStyle, setBorderStyle] = useState<BorderStyle>("solid");
  const [borderPos, setBorderPos] = useState<BorderPos>("outside");
  const [padding, setPadding] = useState(0);
  const [padColor, setPadColor] = useState("#ffffff");
  const [shadow, setShadow] = useState<ShadowState>({
    enabled: true,
    blur: 28,
    offsetX: 0,
    offsetY: 12,
    color: "rgba(0,0,0,0.22)",
  });
  const [bg, setBg] = useState("transparent");
  const [format, setFormat] = useState<OutputFormat>("image/png");
  const [quality, setQuality] = useState(92);

  const [backdrop, setBackdrop] = useState<PreviewBackdrop>("checker");
  const [mobileTab, setMobileTab] = useState<MobileTab>("preset");
  const [mobileFormatSheet, setMobileFormatSheet] = useState(false);
  const [openSections, setOpenSections] = useState({
    border: false,
    padding: false,
    shadow: true,
    export: false,
  });
  const [helpOpen, setHelpOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const previewBmpRef = useRef<{ id: string; bmp: ImageBitmap; scale: number } | null>(null);
  const [bmpReadyKey, setBmpReadyKey] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const imagesRef = useRef<ImageFile[]>([]);
  const resultsRef = useRef<Map<string, RoundedResult>>(new Map());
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
      resultsRef.current.forEach((r) => {
        if (r.url) URL.revokeObjectURL(r.url);
      });
    };
  }, []);

  const selectedImg = useMemo(
    () => images.find((i) => i.id === selectedId) || images[0] || null,
    [images, selectedId]
  );
  const selectedResult = selectedImg ? results.get(selectedImg.id) : undefined;
  const maxRadius = selectedImg ? Math.round(Math.min(selectedImg.w, selectedImg.h) / 2) : 200;

  const applyPreset = (preset: StylePreset) => {
    const cfg = preset.apply();
    setActivePreset(preset.id);
    setCorners(cfg.corners);
    setBorderWidth(cfg.borderWidth);
    setBorderColor(cfg.borderColor);
    setBorderStyle(cfg.borderStyle);
    setBorderPos(cfg.borderPos);
    setPadding(cfg.padding);
    setPadColor(cfg.padColor);
    setShadow(cfg.shadow);
    setBg(cfg.bg);
  };

  const resetDefaults = () => {
    setActivePreset(null);
    setCorners({ mode: "unified", unified: 24, tl: 24, tr: 24, br: 24, bl: 24, circle: false });
    setBorderWidth(0);
    setBorderColor("#1d1d1f");
    setBorderStyle("solid");
    setBorderPos("outside");
    setPadding(0);
    setPadColor("#ffffff");
    setShadow({ enabled: false, blur: 24, offsetX: 0, offsetY: 10, color: "rgba(0,0,0,0.2)" });
    setBg("transparent");
    setFormat("image/png");
    setQuality(92);
  };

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
    images.forEach((i) => URL.revokeObjectURL(i.url));
    results.forEach((r) => {
      if (r.url) URL.revokeObjectURL(r.url);
    });
    setImages([]);
    setResults(new Map());
    setSelectedId(null);
  };

  // Decode cached preview ImageBitmap (max 1000px) once per selected image for 60fps direct canvas drawing
  useEffect(() => {
    let cancelled = false;
    if (!selectedImg) {
      if (previewBmpRef.current) {
        previewBmpRef.current.bmp.close();
        previewBmpRef.current = null;
      }
      return;
    }
    const maxEdge = 1000;
    const scale = Math.max(selectedImg.w, selectedImg.h) > maxEdge ? maxEdge / Math.max(selectedImg.w, selectedImg.h) : 1;
    const opts =
      scale < 1
        ? { resizeWidth: Math.max(1, Math.round(selectedImg.w * scale)), resizeHeight: Math.max(1, Math.round(selectedImg.h * scale)), resizeQuality: "high" as const }
        : undefined;
    createImageBitmap(selectedImg.file, opts)
      .then((bmp) => {
        if (cancelled) {
          bmp.close();
          return;
        }
        if (previewBmpRef.current) previewBmpRef.current.bmp.close();
        previewBmpRef.current = { id: selectedImg.id, bmp, scale };
        setBmpReadyKey((k) => k + 1);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [selectedImg?.id]);

  // Cleanup cached preview bitmap on unmount
  useEffect(() => {
    return () => {
      if (previewBmpRef.current) {
        previewBmpRef.current.bmp.close();
        previewBmpRef.current = null;
      }
    };
  }, []);

  // True 60fps real-time canvas preview on every slider frame (ZERO toBlob during drag!)
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    const entry = previewBmpRef.current;
    if (!canvas || !entry || !selectedImg || entry.id !== selectedImg.id) return;
    const raf = window.requestAnimationFrame(() => {
      paintRoundedToCanvas(
        canvas,
        entry.bmp,
        corners,
        borderWidth,
        borderColor,
        borderStyle,
        borderPos,
        padding,
        padColor,
        shadow,
        bg,
        format,
        entry.scale
      );
    });
    return () => window.cancelAnimationFrame(raf);
  }, [bmpReadyKey, selectedImg?.id, corners, borderWidth, borderColor, borderStyle, borderPos, padding, padColor, shadow, bg, format]);

  const getExt = (mime: string) =>
    mime === "image/jpeg" ? "jpg" : mime === "image/webp" ? "webp" : "png";

  const downloadOne = async (img: ImageFile) => {
    setIsExporting(true);
    try {
      const r = await renderImage(
        img.file,
        corners,
        borderWidth,
        borderColor,
        borderStyle,
        borderPos,
        padding,
        padColor,
        shadow,
        bg,
        format,
        quality
      );
      const base = img.name.replace(/\.[^.]+$/, "");
      saveAs(r.blob, `${base}_rounded.${getExt(r.mime)}`);
      URL.revokeObjectURL(r.url);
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
        const r = await renderImage(
          img.file,
          corners,
          borderWidth,
          borderColor,
          borderStyle,
          borderPos,
          padding,
          padColor,
          shadow,
          bg,
          format,
          quality
        );
        const base = img.name.replace(/\.[^.]+$/, "");
        const ext = getExt(r.mime);
        let name = `${base}_rounded.${ext}`;
        let idx = 2;
        while (used.has(name)) name = `${base}_rounded_${idx++}.${ext}`;
        used.add(name);
        zip.file(name, r.blob);
        URL.revokeObjectURL(r.url);
      }
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, `rounded_images_${images.length}.zip`);
    } finally {
      setIsExporting(false);
    }
  };

  const backdropStyle =
    backdrop === "checker"
      ? {
          backgroundImage:
            "linear-gradient(45deg, rgba(0,0,0,0.06) 25%, transparent 25%), linear-gradient(-45deg, rgba(0,0,0,0.06) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(0,0,0,0.06) 75%), linear-gradient(-45deg, transparent 75%, rgba(0,0,0,0.06) 75%)",
          backgroundSize: "16px 16px",
          backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
          backgroundColor: "#f5f5f7",
        }
      : backdrop === "dark"
        ? { backgroundColor: "#1c1c1e" }
        : { backgroundColor: "#ffffff" };

  // ── EMPTY STATE ──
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
                ? `圆角 · 圆形头像 · 拍立得相框 · 立体阴影 · 最多 ${MAX_FILES} 张`
                : `Rounded corners · Circle avatar · Frames · Drop shadows · Up to ${MAX_FILES}`}
            </p>
          </div>
        </div>

        <div className="w-full max-w-4xl mx-auto px-4 pb-16">
          <ToolArticleBody toolKey="roundedBorder" />
        </div>
      </div>
    );
  }

  // ── WORKSPACE ──
  const activeFormatLabel = FORMATS.find((f) => f.key === format)?.short || "PNG";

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
          <span className="font-semibold text-[#1d1d1f] dark:text-white truncate">
            {selectedResult
              ? `${selectedResult.w} × ${selectedResult.h}`
              : selectedImg
                ? `${selectedImg.w} × ${selectedImg.h}`
                : ""}
          </span>
          {selectedResult && (
            <span className="shrink-0">· {fmtBytes(selectedResult.blob.size)}</span>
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
            onClick={resetDefaults}
            className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary"
            aria-label={isZh ? "重置样式" : "Reset"}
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
            aria-label={t("pages.roundedBorder.help")}
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Live Preview Stage */}
        <div
          className="flex-1 min-h-0 relative flex items-center justify-center p-6 pb-16 lg:pb-6 overflow-hidden select-none"
          style={backdropStyle}
        >
          {/* Floating Preview Backdrop Switcher (solid opaque pill) */}
          <div className="absolute top-3 right-3 z-20 flex items-center gap-0.5 p-1 rounded-full bg-white dark:bg-[#242426] ring-1 ring-black/[0.12] dark:ring-white/15 shadow-[0_2px_10px_rgba(0,0,0,0.12)]">
            {(
              [
                { k: "checker", zh: "透明", en: "Grid" },
                { k: "light", zh: "白底", en: "Light" },
                { k: "dark", zh: "深底", en: "Dark" },
              ] as const
            ).map((b) => (
              <button
                key={b.k}
                type="button"
                onClick={() => setBackdrop(b.k)}
                className={cn(
                  "h-6 px-2.5 rounded-full text-[11px] font-medium transition-colors",
                  backdrop === b.k
                    ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                    : "text-secondary hover:text-primary"
                )}
              >
                {isZh ? b.zh : b.en}
              </button>
            ))}
          </div>

          {selectedImg && (
            <canvas
              ref={previewCanvasRef}
              aria-label={selectedImg.name}
              className="max-w-full max-h-full object-contain"
            />
          )}

          {/* Mobile Solid Floating Contextual Control Bar (0px dock jitter!) */}
          <div className="lg:hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-24px)] max-w-[360px]">
            <div className="h-11 px-3 rounded-full bg-white dark:bg-[#242426] ring-1 ring-black/[0.12] dark:ring-white/15 shadow-[0_4px_16px_rgba(0,0,0,0.14)] flex items-center gap-2 overflow-x-auto no-scrollbar">
              {mobileTab === "preset" && (
                <>
                  {STYLE_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPreset(p)}
                      className={cn(
                        "h-7 px-2.5 rounded-full text-[11.5px] font-medium shrink-0 transition-colors",
                        activePreset === p.id
                          ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                          : "bg-black/[0.05] dark:bg-white/[0.08] text-secondary"
                      )}
                    >
                      {isZh ? p.nameZh : p.nameEn}
                    </button>
                  ))}
                </>
              )}

              {mobileTab === "radius" && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePreset(null);
                      setCorners((c) => ({ ...c, circle: !c.circle }));
                    }}
                    className={cn(
                      "h-7 px-2.5 rounded-full text-[11.5px] font-medium shrink-0",
                      corners.circle
                        ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                        : "bg-black/[0.05] dark:bg-white/[0.08] text-secondary"
                    )}
                  >
                    {isZh ? "圆形" : "Circle"}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={Math.min(maxRadius, 300)}
                    value={corners.circle ? Math.min(maxRadius, 300) : corners.unified}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setActivePreset(null);
                      setCorners((c) => ({
                        ...c,
                        circle: false,
                        mode: "unified",
                        unified: v,
                        tl: v,
                        tr: v,
                        br: v,
                        bl: v,
                      }));
                    }}
                    className="flex-1 h-1.5 accent-[#1d1d1f] dark:accent-white"
                  />
                  <span className="text-[11.5px] font-semibold tabular-nums w-10 text-right shrink-0">
                    {corners.circle ? "50%" : `${corners.unified}px`}
                  </span>
                </>
              )}

              {mobileTab === "border" && (
                <>
                  <input
                    type="range"
                    min={0}
                    max={40}
                    value={borderWidth}
                    onChange={(e) => {
                      setActivePreset(null);
                      setBorderWidth(Number(e.target.value));
                    }}
                    className="flex-1 h-1.5 accent-[#1d1d1f] dark:accent-white"
                  />
                  <span className="text-[11.5px] font-semibold tabular-nums w-9 text-right shrink-0">
                    {borderWidth}px
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    {["#ffffff", "#1d1d1f", "#d1d1d6"].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setActivePreset(null);
                          setBorderColor(c);
                        }}
                        style={{ backgroundColor: c }}
                        className={cn(
                          "w-5 h-5 rounded-full border border-black/20",
                          borderColor === c && "ring-2 ring-[#1d1d1f] dark:ring-white ring-offset-1"
                        )}
                      />
                    ))}
                  </div>
                </>
              )}

              {mobileTab === "padding" && (
                <>
                  <input
                    type="range"
                    min={0}
                    max={120}
                    value={padding}
                    onChange={(e) => {
                      setActivePreset(null);
                      setPadding(Number(e.target.value));
                    }}
                    className="flex-1 h-1.5 accent-[#1d1d1f] dark:accent-white"
                  />
                  <span className="text-[11.5px] font-semibold tabular-nums w-10 text-right shrink-0">
                    {padding}px
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    {["#ffffff", "#f5f5f7", "#1d1d1f"].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setActivePreset(null);
                          setPadColor(c);
                        }}
                        style={{ backgroundColor: c }}
                        className={cn(
                          "w-5 h-5 rounded-full border border-black/20",
                          padColor === c && "ring-2 ring-[#1d1d1f] dark:ring-white ring-offset-1"
                        )}
                      />
                    ))}
                  </div>
                </>
              )}

              {mobileTab === "shadow" && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setActivePreset(null);
                      setShadow((s) => ({ ...s, enabled: !s.enabled }));
                    }}
                    className={cn(
                      "h-7 px-2.5 rounded-full text-[11.5px] font-medium shrink-0",
                      shadow.enabled
                        ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                        : "bg-black/[0.05] dark:bg-white/[0.08] text-secondary"
                    )}
                  >
                    {shadow.enabled ? (isZh ? "已开启" : "On") : isZh ? "已关闭" : "Off"}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={64}
                    disabled={!shadow.enabled}
                    value={shadow.blur}
                    onChange={(e) => {
                      setActivePreset(null);
                      setShadow((s) => ({ ...s, blur: Number(e.target.value) }));
                    }}
                    className="flex-1 h-1.5 accent-[#1d1d1f] dark:accent-white disabled:opacity-40"
                  />
                  <span className="text-[11.5px] font-semibold tabular-nums w-10 text-right shrink-0">
                    {shadow.blur}px
                  </span>
                </>
              )}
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
                onClick={resetDefaults}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
                title={isZh ? "重置样式" : "Reset"}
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
                title={t("pages.roundedBorder.help")}
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Controls */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
            {/* Dimensions & Output Size Strip */}
            {selectedImg && (
              <div className="rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.05] px-3.5 py-2.5 flex items-center justify-between text-[11.5px] tabular-nums">
                <span className="text-secondary">
                  {selectedResult
                    ? `${selectedResult.w} × ${selectedResult.h} px`
                    : `${selectedImg.w} × ${selectedImg.h} px`}
                </span>
                <span className="font-semibold text-[#1d1d1f] dark:text-white">
                  {selectedResult ? fmtBytes(selectedResult.blob.size) : "…"}
                </span>
              </div>
            )}

            {/* 1-Click Style Presets */}
            <div className="space-y-2">
              <span className="text-[12px] font-medium text-secondary">
                {isZh ? "快捷样式" : "Style Presets"}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {STYLE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p)}
                    className={cn(
                      "h-7 px-2.5 rounded-full text-[11.5px] font-medium transition-colors",
                      activePreset === p.id
                        ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                        : "bg-[#f5f5f7] dark:bg-white/[0.07] text-secondary hover:text-primary"
                    )}
                  >
                    {isZh ? p.nameZh : p.nameEn}
                  </button>
                ))}
              </div>
            </div>

            {/* Corner Radius */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-secondary">
                  {t("pages.roundedBorder.radius")}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setActivePreset(null);
                    setCorners((c) => ({
                      ...c,
                      circle: false,
                      mode: c.mode === "unified" ? "independent" : "unified",
                    }));
                  }}
                  className="text-[11px] font-medium text-secondary hover:text-primary underline-offset-2 hover:underline"
                >
                  {corners.mode === "unified"
                    ? t("pages.roundedBorder.independent")
                    : t("pages.roundedBorder.unified")}
                </button>
              </div>

              {/* Quick radius chips */}
              <div className="grid grid-cols-5 gap-1">
                {RADIUS_CHIPS.map((v) => {
                  const active = !corners.circle && corners.mode === "unified" && corners.unified === v;
                  return (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        setActivePreset(null);
                        setCorners({ mode: "unified", unified: v, tl: v, tr: v, br: v, bl: v, circle: false });
                      }}
                      className={cn(
                        "h-7 rounded-lg text-[11px] font-medium tabular-nums transition-colors",
                        active
                          ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                          : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary hover:text-primary"
                      )}
                    >
                      {v}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setActivePreset(null);
                    setCorners((c) => ({ ...c, circle: true, mode: "unified" }));
                  }}
                  className={cn(
                    "h-7 rounded-lg text-[11px] font-medium transition-colors",
                    corners.circle
                      ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                      : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary hover:text-primary"
                  )}
                >
                  {isZh ? "圆形" : "Circle"}
                </button>
              </div>

              {corners.mode === "unified" ? (
                <div className="flex items-center gap-2.5">
                  <input
                    type="range"
                    min={0}
                    max={Math.min(maxRadius, 300)}
                    value={corners.circle ? Math.min(maxRadius, 300) : corners.unified}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setActivePreset(null);
                      setCorners({ mode: "unified", unified: v, tl: v, tr: v, br: v, bl: v, circle: false });
                    }}
                    className="flex-1 h-1.5 accent-[#1d1d1f] dark:accent-white cursor-pointer"
                  />
                  <span className="text-[11.5px] font-semibold tabular-nums w-11 text-right">
                    {corners.circle ? "50%" : `${corners.unified}px`}
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { k: "tl", label: isZh ? "左上" : "TL" },
                      { k: "tr", label: isZh ? "右上" : "TR" },
                      { k: "bl", label: isZh ? "左下" : "BL" },
                      { k: "br", label: isZh ? "右下" : "BR" },
                    ] as const
                  ).map((item) => (
                    <div
                      key={item.k}
                      className="flex items-center gap-1.5 rounded-lg bg-[#f5f5f7] dark:bg-white/[0.06] px-2.5 h-8"
                    >
                      <span className="text-[11px] text-secondary">{item.label}</span>
                      <input
                        type="number"
                        min={0}
                        max={maxRadius}
                        value={corners[item.k]}
                        onChange={(e) => {
                          setActivePreset(null);
                          setCorners((c) => ({ ...c, circle: false, [item.k]: Math.max(0, Number(e.target.value)) }));
                        }}
                        className="w-full bg-transparent text-right text-[12px] tabular-nums outline-none"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Collapsible: Border */}
            <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
              <button
                type="button"
                onClick={() => setOpenSections((s) => ({ ...s, border: !s.border }))}
                className="w-full flex items-center justify-between text-[12px] font-medium text-secondary hover:text-primary"
              >
                <span>
                  {t("pages.roundedBorder.border")}
                  {borderWidth > 0 ? ` · ${borderWidth}px` : ""}
                </span>
                <ChevronDown
                  className={cn("w-4 h-4 transition-transform", openSections.border && "rotate-180")}
                />
              </button>
              {openSections.border && (
                <div className="mt-3 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="range"
                      min={0}
                      max={40}
                      value={borderWidth}
                      onChange={(e) => {
                        setActivePreset(null);
                        setBorderWidth(Number(e.target.value));
                      }}
                      className="flex-1 h-1.5 accent-[#1d1d1f] dark:accent-white"
                    />
                    <span className="text-[11.5px] font-semibold tabular-nums w-9 text-right">
                      {borderWidth}px
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {BORDER_STYLES.map((bs) => (
                      <button
                        key={bs.key}
                        type="button"
                        onClick={() => {
                          setActivePreset(null);
                          setBorderStyle(bs.key);
                        }}
                        className={cn(
                          "h-7 rounded-lg text-[11px] font-mono transition-colors",
                          borderStyle === bs.key
                            ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                            : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary"
                        )}
                      >
                        {bs.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(["outside", "inside"] as const).map((pos) => (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => {
                          setActivePreset(null);
                          setBorderPos(pos);
                        }}
                        className={cn(
                          "h-7 rounded-lg text-[11.5px] font-medium transition-colors",
                          borderPos === pos
                            ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                            : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary"
                        )}
                      >
                        {pos === "outside"
                          ? t("pages.roundedBorder.outside")
                          : t("pages.roundedBorder.inside")}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {COLOR_SWATCHES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setActivePreset(null);
                          setBorderColor(c);
                        }}
                        style={{ backgroundColor: c }}
                        className={cn(
                          "w-6 h-6 rounded-full border border-black/15",
                          borderColor.toLowerCase() === c &&
                            "ring-2 ring-offset-1 ring-[#1d1d1f] dark:ring-white"
                        )}
                      />
                    ))}
                    <label className="w-6 h-6 rounded-full border border-dashed border-black/25 dark:border-white/25 flex items-center justify-center cursor-pointer text-[11px] relative overflow-hidden">
                      +
                      <input
                        type="color"
                        value={borderColor}
                        onChange={(e) => {
                          setActivePreset(null);
                          setBorderColor(e.target.value);
                        }}
                        className="opacity-0 absolute inset-0 cursor-pointer"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* Collapsible: Padding & Canvas Background */}
            <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
              <button
                type="button"
                onClick={() => setOpenSections((s) => ({ ...s, padding: !s.padding }))}
                className="w-full flex items-center justify-between text-[12px] font-medium text-secondary hover:text-primary"
              >
                <span>
                  {isZh ? "相框留白与底色" : "Frame Padding & Bg"}
                  {padding > 0 ? ` · ${padding}px` : ""}
                </span>
                <ChevronDown
                  className={cn("w-4 h-4 transition-transform", openSections.padding && "rotate-180")}
                />
              </button>
              {openSections.padding && (
                <div className="mt-3 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="range"
                      min={0}
                      max={120}
                      value={padding}
                      onChange={(e) => {
                        setActivePreset(null);
                        setPadding(Number(e.target.value));
                      }}
                      className="flex-1 h-1.5 accent-[#1d1d1f] dark:accent-white"
                    />
                    <span className="text-[11.5px] font-semibold tabular-nums w-10 text-right">
                      {padding}px
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[11px] text-secondary">
                      {t("pages.roundedBorder.paddingColor")}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {COLOR_SWATCHES.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => {
                            setActivePreset(null);
                            setPadColor(c);
                          }}
                          style={{ backgroundColor: c }}
                          className={cn(
                            "w-6 h-6 rounded-full border border-black/15",
                            padColor.toLowerCase() === c &&
                              "ring-2 ring-offset-1 ring-[#1d1d1f] dark:ring-white"
                          )}
                        />
                      ))}
                      <label className="w-6 h-6 rounded-full border border-dashed border-black/25 dark:border-white/25 flex items-center justify-center cursor-pointer text-[11px] relative overflow-hidden">
                        +
                        <input
                          type="color"
                          value={padColor}
                          onChange={(e) => {
                            setActivePreset(null);
                            setPadColor(e.target.value);
                          }}
                          className="opacity-0 absolute inset-0 cursor-pointer"
                        />
                      </label>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[11px] text-secondary">
                      {isZh ? "外画布背景" : "Outer Canvas"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setActivePreset(null);
                          setBg("transparent");
                        }}
                        className={cn(
                          "h-6 px-2 rounded-full text-[11px] font-medium border",
                          bg === "transparent"
                            ? "bg-[#1d1d1f] text-white border-[#1d1d1f] dark:bg-white dark:text-[#1d1d1f]"
                            : "border-black/15 text-secondary"
                        )}
                      >
                        {isZh ? "透明" : "None"}
                      </button>
                      {["#ffffff", "#f5f5f7", "#1d1d1f"].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => {
                            setActivePreset(null);
                            setBg(c);
                          }}
                          style={{ backgroundColor: c }}
                          className={cn(
                            "w-6 h-6 rounded-full border border-black/15",
                            bg.toLowerCase() === c &&
                              "ring-2 ring-offset-1 ring-[#1d1d1f] dark:ring-white"
                          )}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Collapsible: Shadow */}
            <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
              <button
                type="button"
                onClick={() => setOpenSections((s) => ({ ...s, shadow: !s.shadow }))}
                className="w-full flex items-center justify-between text-[12px] font-medium text-secondary hover:text-primary"
              >
                <span>
                  {t("pages.roundedBorder.shadow")}
                  {shadow.enabled ? ` · ${shadow.blur}px` : ""}
                </span>
                <ChevronDown
                  className={cn("w-4 h-4 transition-transform", openSections.shadow && "rotate-180")}
                />
              </button>
              {openSections.shadow && (
                <div className="mt-3 space-y-2.5">
                  <label className="flex items-center justify-between text-[12px] cursor-pointer select-none">
                    <span className="text-secondary">
                      {isZh ? "启用立体阴影" : "Enable Drop Shadow"}
                    </span>
                    <input
                      type="checkbox"
                      checked={shadow.enabled}
                      onChange={(e) => {
                        setActivePreset(null);
                        setShadow((s) => ({ ...s, enabled: e.target.checked }));
                      }}
                      className="rounded accent-[#1d1d1f] dark:accent-white"
                    />
                  </label>
                  {shadow.enabled && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="w-10 text-secondary">{t("pages.roundedBorder.shadowBlur")}</span>
                        <input
                          type="range"
                          min={0}
                          max={64}
                          value={shadow.blur}
                          onChange={(e) => {
                            setActivePreset(null);
                            setShadow((s) => ({ ...s, blur: Number(e.target.value) }));
                          }}
                          className="flex-1 h-1.5 accent-[#1d1d1f] dark:accent-white"
                        />
                        <span className="w-8 text-right tabular-nums">{shadow.blur}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="w-10 text-secondary">X</span>
                        <input
                          type="range"
                          min={-30}
                          max={30}
                          value={shadow.offsetX}
                          onChange={(e) => {
                            setActivePreset(null);
                            setShadow((s) => ({ ...s, offsetX: Number(e.target.value) }));
                          }}
                          className="flex-1 h-1.5 accent-[#1d1d1f] dark:accent-white"
                        />
                        <span className="w-8 text-right tabular-nums">{shadow.offsetX}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px]">
                        <span className="w-10 text-secondary">Y</span>
                        <input
                          type="range"
                          min={-30}
                          max={40}
                          value={shadow.offsetY}
                          onChange={(e) => {
                            setActivePreset(null);
                            setShadow((s) => ({ ...s, offsetY: Number(e.target.value) }));
                          }}
                          className="flex-1 h-1.5 accent-[#1d1d1f] dark:accent-white"
                        />
                        <span className="w-8 text-right tabular-nums">{shadow.offsetY}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Collapsible: Export Format */}
            <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
              <button
                type="button"
                onClick={() => setOpenSections((s) => ({ ...s, export: !s.export }))}
                className="w-full flex items-center justify-between text-[12px] font-medium text-secondary hover:text-primary"
              >
                <span>
                  {isZh ? "导出格式" : "Export Format"} · {activeFormatLabel}
                </span>
                <ChevronDown
                  className={cn("w-4 h-4 transition-transform", openSections.export && "rotate-180")}
                />
              </button>
              {openSections.export && (
                <div className="mt-3 space-y-2.5">
                  <div className="grid grid-cols-3 gap-1.5">
                    {FORMATS.map((f) => (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => setFormat(f.key)}
                        className={cn(
                          "h-8 rounded-lg text-[12px] font-medium transition-colors",
                          format === f.key
                            ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                            : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary hover:text-primary"
                        )}
                      >
                        {f.short}
                      </button>
                    ))}
                  </div>
                  {format === "image/jpeg" && bg === "transparent" && (
                    <p className="text-[11px] text-secondary leading-relaxed">
                      {isZh
                        ? "JPG 不支持透明圆角，导出时将自动填充白底。如需透明背景请选 PNG 或 WebP。"
                        : "JPG does not support transparency; corners will be filled white. Pick PNG or WebP for transparency."}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Batch Thumbnails (PC) */}
            {images.length > 1 && (
              <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-3 space-y-2">
                <div className="text-[11.5px] text-secondary">
                  {isZh ? `共 ${images.length} 张（统一样式）` : `${images.length} images (same style)`}
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {images.map((im) => {
                    const active = im.id === selectedImg?.id;
                    return (
                      <div
                        key={im.id}
                        onClick={() => setSelectedId(im.id)}
                        className={cn(
                          "relative aspect-square rounded-lg overflow-hidden cursor-pointer border-2 group",
                          active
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
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Desktop Action Footer */}
          <div className="p-4 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2 shrink-0">
            <button
              type="button"
              disabled={isExporting || !selectedImg}
              onClick={() => (selectedImg ? downloadOne(selectedImg) : undefined)}
              className="w-full h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13px] font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-40 transition-opacity"
            >
              <Download className="w-4 h-4" />
              <span>{isZh ? `下载 ${activeFormatLabel}` : `Download ${activeFormatLabel}`}</span>
            </button>
            {images.length > 1 && (
              <button
                type="button"
                disabled={isProcessing}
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

      {/* Mobile Fixed-Height Bottom Dock (0px jitter across all 5 tabs!) */}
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

        {/* Row 1: 5 Mode Tabs (always h-9) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar h-9">
          {(
            [
              { k: "preset", zh: "预设", en: "Presets" },
              { k: "radius", zh: "圆角", en: "Radius" },
              { k: "border", zh: "边框", en: "Border" },
              { k: "padding", zh: "留白", en: "Frame" },
              { k: "shadow", zh: "阴影", en: "Shadow" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.k}
              type="button"
              onClick={() => setMobileTab(tab.k)}
              className={cn(
                "h-8 px-3.5 rounded-full text-[12.5px] font-medium shrink-0 transition-colors",
                mobileTab === tab.k
                  ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                  : "bg-[#f5f5f7] dark:bg-white/[0.08] text-secondary"
              )}
            >
              {isZh ? tab.zh : tab.en}
            </button>
          ))}
        </div>

        {/* Row 2: Format Pill + ZIP + Download (always h-11) */}
        <div className="flex items-center gap-2 h-11">
          <button
            type="button"
            onClick={() => setMobileFormatSheet(true)}
            className="h-10 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[13px] font-medium flex items-center gap-1.5 shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{activeFormatLabel}</span>
          </button>
          {images.length > 1 && (
            <button
              type="button"
              disabled={isProcessing}
              onClick={downloadAll}
              className="h-10 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[13px] font-medium flex items-center gap-1.5 shrink-0"
            >
              <Archive className="w-3.5 h-3.5" />
              <span>ZIP</span>
            </button>
          )}
          <button
            type="button"
            disabled={isProcessing || !selectedResult}
            onClick={() => (selectedImg ? downloadOne(selectedImg) : undefined)}
            className="flex-1 h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13.5px] font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40"
          >
            <Download className="w-4 h-4" />
            <span>{isZh ? "下载" : "Download"}</span>
          </button>
        </div>
      </div>

      {/* Mobile Export Format & Outer Bg Sheet */}
      {mobileFormatSheet && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/40 flex items-end"
          onClick={() => setMobileFormatSheet(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white dark:bg-[#1c1c1e] text-[#1d1d1f] dark:text-white shadow-[0_-8px_32px_rgba(0,0,0,0.2)] px-5 pt-4 pb-[max(20px,env(safe-area-inset-bottom))] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold">
                {isZh ? "导出设置" : "Export Settings"}
              </span>
              <button
                type="button"
                onClick={() => setMobileFormatSheet(false)}
                className="w-8 h-8 rounded-full bg-[#f5f5f7] dark:bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              <div className="text-[12px] text-secondary">
                {isZh ? "输出格式" : "Format"}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {FORMATS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setFormat(f.key)}
                    className={cn(
                      "h-10 rounded-xl text-[13px] font-medium",
                      format === f.key
                        ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                        : "bg-[#f5f5f7] dark:bg-white/[0.08] text-secondary"
                    )}
                  >
                    {f.short}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <div className="text-[12px] text-secondary">
                {isZh ? "外画布背景" : "Outer Canvas"}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setBg("transparent")}
                  className={cn(
                    "h-8 px-3 rounded-full text-[12px] font-medium border",
                    bg === "transparent"
                      ? "bg-[#1d1d1f] text-white border-[#1d1d1f] dark:bg-white dark:text-[#1d1d1f]"
                      : "border-black/15 text-secondary"
                  )}
                >
                  {isZh ? "透明" : "Transparent"}
                </button>
                {["#ffffff", "#f5f5f7", "#1d1d1f"].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setBg(c)}
                    style={{ backgroundColor: c }}
                    className={cn(
                      "w-8 h-8 rounded-full border border-black/15",
                      bg === c && "ring-2 ring-offset-2 ring-[#1d1d1f] dark:ring-white"
                    )}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <ToolArticleDialog toolKey="roundedBorder" open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}

export default RoundedBorderPage;
