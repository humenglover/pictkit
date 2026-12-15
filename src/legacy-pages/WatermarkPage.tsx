"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Upload,
  Download,
  X,
  Trash2,
  Archive,
  Type,
  Image as ImageIcon,
  Plus,
  HelpCircle,
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/utils";
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog";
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

type OutputFormat = "auto" | "image/png" | "image/jpeg" | "image/webp";
type WmType = "text" | "image";
type Position =
  | "topLeft"
  | "topCenter"
  | "topRight"
  | "centerLeft"
  | "center"
  | "centerRight"
  | "bottomLeft"
  | "bottomCenter"
  | "bottomRight"
  | "tile";
type MobileTab = "content" | "position" | "style";

interface WmConfig {
  type: WmType;
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: string;
  fontStyle: string;
  color: string;
  logoUrl: string | null;
  logoScale: number;
  position: Position;
  offsetX: number;
  offsetY: number;
  rotation: number;
  opacity: number;
  tileSpacing: number;
  stroke: boolean;
  strokeColor: string;
  strokeWidth: number;
  shadow: boolean;
}

const MAX_FILES = 50;

const DEFAULT_CFG: WmConfig = {
  type: "text",
  text: "PictKit",
  fontFamily: "-apple-system, BlinkMacSystemFont, sans-serif",
  fontSize: 44,
  fontWeight: "bold",
  fontStyle: "normal",
  color: "#ffffff",
  logoUrl: null,
  logoScale: 0.25,
  position: "bottomRight",
  offsetX: 24,
  offsetY: 24,
  rotation: 0,
  opacity: 0.72,
  tileSpacing: 140,
  stroke: false,
  strokeColor: "#000000",
  strokeWidth: 2,
  shadow: true,
};

const POS_GRID: Position[] = [
  "topLeft",
  "topCenter",
  "topRight",
  "centerLeft",
  "center",
  "centerRight",
  "bottomLeft",
  "bottomCenter",
  "bottomRight",
];

const FORMATS: { key: OutputFormat; zh: string; en: string; ext: string }[] = [
  { key: "auto", zh: "原格式", en: "Auto", ext: "" },
  { key: "image/webp", zh: "WebP", en: "WebP", ext: "webp" },
  { key: "image/jpeg", zh: "JPG", en: "JPG", ext: "jpg" },
  { key: "image/png", zh: "PNG", en: "PNG", ext: "png" },
];

const SWATCHES = ["#ffffff", "#1d1d1f", "#ef4444", "#f59e0b", "#3b82f6"];

const fmtBytes = (b: number) =>
  b >= 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b >= 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`;

function measureWatermark(
  ctx: CanvasRenderingContext2D,
  cfg: WmConfig,
  scale: number,
  logo?: HTMLImageElement | null
): { w: number; h: number } {
  if (cfg.type === "image" && logo) {
    return {
      w: Math.max(1, logo.naturalWidth * cfg.logoScale * scale),
      h: Math.max(1, logo.naturalHeight * cfg.logoScale * scale),
    };
  }
  const fs = Math.max(8, cfg.fontSize * scale);
  const fw = cfg.fontStyle === "italic" ? "italic " : "";
  ctx.font = `${fw}${cfg.fontWeight} ${fs}px ${cfg.fontFamily}`;
  const lines = (cfg.text || " ").split("\n");
  const lineH = fs * 1.28;
  let maxW = 0;
  for (const line of lines) {
    maxW = Math.max(maxW, ctx.measureText(line).width);
  }
  return { w: Math.max(1, maxW), h: Math.max(1, lines.length * lineH) };
}

function drawWatermarkStamp(
  ctx: CanvasRenderingContext2D,
  cfg: WmConfig,
  scale: number,
  logo?: HTMLImageElement | null
) {
  ctx.save();
  ctx.globalAlpha = cfg.opacity;
  if (cfg.rotation) ctx.rotate((cfg.rotation * Math.PI) / 180);

  if (cfg.shadow) {
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = Math.max(2, 6 * scale);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.max(1, 2 * scale);
  }

  if (cfg.type === "image" && logo) {
    const w = logo.naturalWidth * cfg.logoScale * scale;
    const h = logo.naturalHeight * cfg.logoScale * scale;
    ctx.drawImage(logo, -w / 2, -h / 2, w, h);
  } else {
    const fs = Math.max(8, cfg.fontSize * scale);
    const fw = cfg.fontStyle === "italic" ? "italic " : "";
    ctx.font = `${fw}${cfg.fontWeight} ${fs}px ${cfg.fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const lines = (cfg.text || "").split("\n");
    const lineH = fs * 1.28;
    const startY = -((lines.length - 1) * lineH) / 2;

    if (cfg.stroke) {
      ctx.strokeStyle = cfg.strokeColor;
      ctx.lineWidth = Math.max(1, cfg.strokeWidth * scale);
      lines.forEach((l, i) => ctx.strokeText(l, 0, startY + i * lineH));
    }
    ctx.fillStyle = cfg.color;
    lines.forEach((l, i) => ctx.fillText(l, 0, startY + i * lineH));
  }
  ctx.restore();
}

function paintWatermarkToCanvas(
  canvas: HTMLCanvasElement,
  bmp: ImageBitmap,
  cfg: WmConfig,
  scale: number,
  logo?: HTMLImageElement | null,
  fillWhite = false
) {
  const cw = bmp.width;
  const ch = bmp.height;
  if (canvas.width !== cw) canvas.width = cw;
  if (canvas.height !== ch) canvas.height = ch;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, cw, ch);
  if (fillWhite) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, cw, ch);
  }
  ctx.drawImage(bmp, 0, 0);

  const { w: wmW, h: wmH } = measureWatermark(ctx, cfg, scale, logo);
  const ox = cfg.offsetX * scale;
  const oy = cfg.offsetY * scale;

  if (cfg.position === "tile") {
    const gap = Math.max(20, cfg.tileSpacing * scale);
    const stepX = wmW + gap;
    const stepY = wmH + gap;
    for (let y = -stepY; y < ch + stepY; y += stepY) {
      for (let x = -stepX; x < cw + stepX; x += stepX) {
        ctx.save();
        ctx.translate(x + wmW / 2, y + wmH / 2);
        drawWatermarkStamp(ctx, cfg, scale, logo);
        ctx.restore();
      }
    }
  } else {
    let cx = cw / 2;
    let cy = ch / 2;
    if (cfg.position.includes("Left")) cx = ox + wmW / 2;
    if (cfg.position.includes("Right")) cx = cw - ox - wmW / 2;
    if (cfg.position.startsWith("top")) cy = oy + wmH / 2;
    if (cfg.position.startsWith("bottom")) cy = ch - oy - wmH / 2;
    ctx.save();
    ctx.translate(cx, cy);
    drawWatermarkStamp(ctx, cfg, scale, logo);
    ctx.restore();
  }
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, q?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, mime, q));
}

async function renderFullRes(
  img: ImageFile,
  cfg: WmConfig,
  format: OutputFormat,
  quality: number,
  logo?: HTMLImageElement | null
): Promise<{ blob: Blob; mime: string }> {
  const bmp = await createImageBitmap(img.file);
  const targetMime =
    format === "auto"
      ? ["image/jpeg", "image/png", "image/webp"].includes(img.type)
        ? img.type
        : "image/png"
      : format;
  const canvas = document.createElement("canvas");
  paintWatermarkToCanvas(canvas, bmp, cfg, 1, logo, targetMime === "image/jpeg");
  bmp.close();

  const q = targetMime === "image/png" ? undefined : quality / 100;
  const blob = (await canvasToBlob(canvas, targetMime, q)) || (await canvasToBlob(canvas, "image/png"));
  if (!blob) throw new Error("Render failed");
  return { blob, mime: blob.type || targetMime };
}

export default function WatermarkPage() {
  const { t, i18n } = useTranslation();
  const isZh = i18n.language.startsWith("zh");

  const [images, setImages] = useState<ImageFile[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [cfg, setCfg] = useState<WmConfig>(DEFAULT_CFG);
  const [format, setFormat] = useState<OutputFormat>("auto");
  const [quality, setQuality] = useState(92);

  const [mobileTab, setMobileTab] = useState<MobileTab>("content");
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [bmpReadyKey, setBmpReadyKey] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const previewBmpRef = useRef<{ id: string; bmp: ImageBitmap; scale: number } | null>(null);
  const logoImgRef = useRef<HTMLImageElement | null>(null);
  const imagesRef = useRef<ImageFile[]>([]);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((im) => URL.revokeObjectURL(im.url));
      if (previewBmpRef.current) previewBmpRef.current.bmp.close();
    };
  }, []);

  const selectedImg = useMemo(
    () => images.find((i) => i.id === selectedId) || images[0] || null,
    [images, selectedId]
  );

  const up = <K extends keyof WmConfig>(k: K, v: WmConfig[K]) =>
    setCfg((p) => ({ ...p, [k]: v }));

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

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    const img = new window.Image();
    img.onload = () => {
      logoImgRef.current = img;
      if (cfg.logoUrl) URL.revokeObjectURL(cfg.logoUrl);
      setCfg((p) => ({ ...p, type: "image", logoUrl: url }));
    };
    img.src = url;
    e.target.value = "";
  };

  const removeImage = (id: string) => {
    setImages((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.url);
      const next = prev.filter((i) => i.id !== id);
      if (selectedId === id) setSelectedId(next[0]?.id || null);
      return next;
    });
  };

  const clearAll = () => {
    images.forEach((i) => URL.revokeObjectURL(i.url));
    setImages([]);
    setSelectedId(null);
  };

  // Decode cached 1000px preview ImageBitmap for 60fps real-time watermark preview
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
    const scale =
      Math.max(selectedImg.w, selectedImg.h) > maxEdge
        ? maxEdge / Math.max(selectedImg.w, selectedImg.h)
        : 1;
    const opts =
      scale < 1
        ? {
            resizeWidth: Math.max(1, Math.round(selectedImg.w * scale)),
            resizeHeight: Math.max(1, Math.round(selectedImg.h * scale)),
            resizeQuality: "high" as const,
          }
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

  // True 60fps direct canvas paint on every slider/text change
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    const entry = previewBmpRef.current;
    if (!canvas || !entry || !selectedImg || entry.id !== selectedImg.id) return;
    const raf = requestAnimationFrame(() => {
      paintWatermarkToCanvas(canvas, entry.bmp, cfg, entry.scale, logoImgRef.current, false);
    });
    return () => cancelAnimationFrame(raf);
  }, [bmpReadyKey, selectedImg?.id, cfg]);

  const getExt = (mime: string) =>
    mime === "image/jpeg" ? "jpg" : mime === "image/webp" ? "webp" : "png";

  const downloadOne = async (img: ImageFile) => {
    setIsExporting(true);
    try {
      const { blob, mime } = await renderFullRes(img, cfg, format, quality, logoImgRef.current);
      const base = img.name.replace(/\.[^.]+$/, "");
      saveAs(blob, `${base}_watermark.${getExt(mime)}`);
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
        const { blob, mime } = await renderFullRes(img, cfg, format, quality, logoImgRef.current);
        const base = img.name.replace(/\.[^.]+$/, "");
        const ext = getExt(mime);
        let name = `${base}_watermark.${ext}`;
        let idx = 2;
        while (used.has(name)) name = `${base}_watermark_${idx++}.${ext}`;
        used.add(name);
        zip.file(name, blob);
      }
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, `watermarked_images_${images.length}.zip`);
    } finally {
      setIsExporting(false);
    }
  };

  const emptyStage = (
    <div className="flex flex-col flex-1 w-full min-h-0 overflow-y-auto bg-bg-base">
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
            {isZh ? "选择或拖入图片添加水印" : "Select or drop images to add watermark"}
          </p>
          <p className="text-[13px] text-secondary mt-1.5">
            {isZh
              ? `文字水印 · Logo 水印 · 全屏斜向平铺 · 最多 ${MAX_FILES} 张`
              : `Text · Logo · Full-frame diagonal tiling · Up to ${MAX_FILES}`}
          </p>
        </div>
      </div>

      <div className="w-full max-w-2xl mx-auto px-4 pb-16">
        <ToolArticleBody toolKey="watermark" />
      </div>
    </div>
  );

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
      <input
        ref={logoInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleLogoUpload}
      />

      {/* Mobile Top Strip */}
      {selectedImg && (
        <div className="md:hidden h-11 shrink-0 px-3 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-2 bg-bg-base">
          <span className="text-[12px] font-semibold text-[#1d1d1f] dark:text-white truncate">
            {selectedImg.w} × {selectedImg.h}
          </span>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setCfg(DEFAULT_CFG)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={clearAll}
              className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-red"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main 2-Column Layout (LEFT Inspector always visible on md+) */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
        <aside className="hidden md:flex w-[296px] lg:w-[312px] shrink-0 flex-col border-r border-black/[0.06] dark:border-white/[0.08] bg-bg-base">
          <div className="h-12 px-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between shrink-0">
            <span className="text-[14px] font-semibold text-[#1d1d1f] dark:text-white truncate">
              {selectedImg?.name || t("tools.addWatermark", isZh ? "图片水印" : "Watermark")}
            </span>
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCfg(DEFAULT_CFG)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              {images.length > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-red hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setHelpOpen(true)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
            {/* Watermark Type */}
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { k: "text", zh: "文字水印", en: "Text", Icon: Type },
                  { k: "image", zh: "图片 Logo", en: "Logo", Icon: ImageIcon },
                ] as const
              ).map(({ k, zh, en, Icon }) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => up("type", k)}
                  className={cn(
                    "h-8 rounded-xl text-[12px] font-medium flex items-center justify-center gap-1.5 transition-colors",
                    cfg.type === k
                      ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                      : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary hover:text-primary"
                  )}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{isZh ? zh : en}</span>
                </button>
              ))}
            </div>

            {cfg.type === "text" ? (
              <div className="space-y-3">
                <textarea
                  value={cfg.text}
                  onChange={(e) => up("text", e.target.value)}
                  rows={2}
                  placeholder={isZh ? "输入水印文字..." : "Enter watermark text..."}
                  className="w-full rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] px-3 py-2 text-[12.5px] outline-none resize-none"
                />
                <div className="space-y-1">
                  <div className="flex justify-between text-[11.5px]">
                    <span className="text-secondary">{isZh ? "字号" : "Size"}</span>
                    <span className="font-semibold tabular-nums">{cfg.fontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={14}
                    max={180}
                    value={cfg.fontSize}
                    onChange={(e) => up("fontSize", Number(e.target.value))}
                    className="w-full h-1.5 accent-[#1d1d1f] dark:accent-white"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  {SWATCHES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => up("color", c)}
                      style={{ backgroundColor: c }}
                      className={cn(
                        "w-6 h-6 rounded-full border border-black/15",
                        cfg.color === c && "ring-2 ring-offset-1 ring-[#1d1d1f] dark:ring-white"
                      )}
                    />
                  ))}
                  <label className="w-6 h-6 rounded-full border border-dashed border-black/25 flex items-center justify-center text-[11px] relative overflow-hidden cursor-pointer">
                    +
                    <input
                      type="color"
                      value={cfg.color}
                      onChange={(e) => up("color", e.target.value)}
                      className="opacity-0 absolute inset-0"
                    />
                  </label>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="w-full h-10 rounded-xl border border-dashed border-black/20 dark:border-white/20 text-[12px] font-medium text-secondary hover:text-primary flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{cfg.logoUrl ? (isZh ? "更换 Logo" : "Change Logo") : isZh ? "上传 Logo 图片" : "Upload Logo"}</span>
                </button>
                {cfg.logoUrl && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11.5px]">
                      <span className="text-secondary">{isZh ? "Logo 缩放" : "Logo Scale"}</span>
                      <span className="font-semibold tabular-nums">{Math.round(cfg.logoScale * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.05}
                      max={1.5}
                      step={0.05}
                      value={cfg.logoScale}
                      onChange={(e) => up("logoScale", Number(e.target.value))}
                      className="w-full h-1.5 accent-[#1d1d1f] dark:accent-white"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Position 3x3 Grid + Full Tile */}
            <div className="space-y-2 border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-medium text-secondary">{isZh ? "水印位置" : "Position"}</span>
                <button
                  type="button"
                  onClick={() =>
                    setCfg((p) => ({
                      ...p,
                      position: p.position === "tile" ? "bottomRight" : "tile",
                      rotation: p.position === "tile" ? 0 : -28,
                    }))
                  }
                  className={cn(
                    "h-6 px-2.5 rounded-full text-[11px] font-medium transition-colors",
                    cfg.position === "tile"
                      ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                      : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary"
                  )}
                >
                  {isZh ? "全屏平铺" : "Tile"}
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1">
                {POS_GRID.map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => up("position", pos)}
                    className={cn(
                      "h-7 rounded-lg text-[10.5px] font-medium transition-colors",
                      cfg.position === pos
                        ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                        : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary hover:text-primary"
                    )}
                  >
                    ●
                  </button>
                ))}
              </div>
            </div>

            {/* Opacity, Rotation, Spacing */}
            <div className="space-y-3 border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
              <div className="space-y-1">
                <div className="flex justify-between text-[11.5px]">
                  <span className="text-secondary">{isZh ? "不透明度" : "Opacity"}</span>
                  <span className="font-semibold tabular-nums">{Math.round(cfg.opacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.02}
                  value={cfg.opacity}
                  onChange={(e) => up("opacity", Number(e.target.value))}
                  className="w-full h-1.5 accent-[#1d1d1f] dark:accent-white"
                />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[11.5px]">
                  <span className="text-secondary">{isZh ? "旋转角度" : "Rotation"}</span>
                  <span className="font-semibold tabular-nums">{cfg.rotation}°</span>
                </div>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  value={cfg.rotation}
                  onChange={(e) => up("rotation", Number(e.target.value))}
                  className="w-full h-1.5 accent-[#1d1d1f] dark:accent-white"
                />
              </div>
              {cfg.position === "tile" && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11.5px]">
                    <span className="text-secondary">{isZh ? "平铺间距" : "Tile Spacing"}</span>
                    <span className="font-semibold tabular-nums">{cfg.tileSpacing}px</span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={360}
                    value={cfg.tileSpacing}
                    onChange={(e) => up("tileSpacing", Number(e.target.value))}
                    className="w-full h-1.5 accent-[#1d1d1f] dark:accent-white"
                  />
                </div>
              )}
              <div className="flex items-center gap-3 text-[11.5px] text-secondary">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfg.shadow}
                    onChange={(e) => up("shadow", e.target.checked)}
                    className="rounded accent-[#1d1d1f]"
                  />
                  <span>{isZh ? "阴影" : "Shadow"}</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfg.stroke}
                    onChange={(e) => up("stroke", e.target.checked)}
                    className="rounded accent-[#1d1d1f]"
                  />
                  <span>{isZh ? "描边" : "Stroke"}</span>
                </label>
              </div>
            </div>

            {/* Export Format */}
            <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
              <button
                type="button"
                onClick={() => setExportOpen((v) => !v)}
                className="w-full flex items-center justify-between text-[12px] font-medium text-secondary hover:text-primary"
              >
                <span>
                  {isZh ? "导出格式" : "Format"} ·{" "}
                  {FORMATS.find((f) => f.key === format)?.[isZh ? "zh" : "en"]}
                </span>
                <ChevronDown className={cn("w-4 h-4 transition-transform", exportOpen && "rotate-180")} />
              </button>
              {exportOpen && (
                <div className="mt-3 grid grid-cols-4 gap-1">
                  {FORMATS.map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setFormat(f.key)}
                      className={cn(
                        "h-7 rounded-lg text-[11px] font-medium",
                        format === f.key
                          ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                          : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary"
                      )}
                    >
                      {isZh ? f.zh : f.en}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Batch Thumbnails */}
            {images.length > 1 && (
              <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-3 space-y-2">
                <div className="text-[11.5px] text-secondary">
                  {isZh ? `共 ${images.length} 张` : `${images.length} images`}
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {images.map((im) => (
                    <div
                      key={im.id}
                      onClick={() => setSelectedId(im.id)}
                      className={cn(
                        "relative aspect-square rounded-lg overflow-hidden cursor-pointer border-2 group",
                        im.id === selectedImg?.id ? "border-[#1d1d1f] dark:border-white" : "border-transparent opacity-75"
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
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {selectedImg && (
            <div className="p-4 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2 shrink-0">
              <button
                type="button"
                disabled={isExporting}
                onClick={() => downloadOne(selectedImg)}
                className="w-full h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13px] font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-40"
              >
                <Download className="w-4 h-4" />
                <span>{isExporting ? (isZh ? "导出中..." : "Exporting...") : isZh ? "下载原分辨率" : "Download Full-Res"}</span>
              </button>
              {images.length > 1 && (
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={downloadAll}
                  className="w-full h-9 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[12px] font-medium flex items-center justify-center gap-1.5"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>{isZh ? `打包下载全部 (${images.length})` : `Download ZIP (${images.length})`}</span>
                </button>
              )}
            </div>
          )}
        </aside>

        {/* RIGHT Main Stage */}
        {!selectedImg ? (
          emptyStage
        ) : (
          <div className="flex-1 min-h-0 relative flex items-center justify-center p-4 pb-16 md:pb-6 bg-[#f5f5f7] dark:bg-[#121214] overflow-hidden select-none">
            <canvas
              ref={previewCanvasRef}
              aria-label={selectedImg.name}
              className="max-w-full max-h-full object-contain"
            />

            {/* Mobile Solid Floating Control Bar */}
            <div className="md:hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-24px)] max-w-[360px]">
              <div className="h-11 px-3 rounded-full bg-white dark:bg-[#242426] ring-1 ring-black/[0.12] dark:ring-white/15 shadow-[0_4px_16px_rgba(0,0,0,0.14)] flex items-center gap-2">
                {mobileTab === "content" && (
                  <>
                    <input
                      type="text"
                      value={cfg.text}
                      onChange={(e) => setCfg((p) => ({ ...p, type: "text", text: e.target.value }))}
                      placeholder={isZh ? "水印文字" : "Watermark text"}
                      className="flex-1 bg-transparent text-[12.5px] outline-none min-w-0"
                    />
                    <button
                      type="button"
                      onClick={() => logoInputRef.current?.click()}
                      className="h-7 px-2.5 rounded-full bg-[#f5f5f7] dark:bg-white/10 text-[11px] font-medium shrink-0"
                    >
                      Logo
                    </button>
                  </>
                )}
                {mobileTab === "position" && (
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full">
                    {(
                      [
                        { k: "bottomRight", zh: "右下" },
                        { k: "bottomLeft", zh: "左下" },
                        { k: "center", zh: "居中" },
                        { k: "topRight", zh: "右上" },
                        { k: "topLeft", zh: "左上" },
                        { k: "tile", zh: "全屏平铺" },
                      ] as const
                    ).map((p) => (
                      <button
                        key={p.k}
                        type="button"
                        onClick={() =>
                          setCfg((c) => ({
                            ...c,
                            position: p.k,
                            rotation: p.k === "tile" ? -28 : 0,
                          }))
                        }
                        className={cn(
                          "h-7 px-2.5 rounded-full text-[11.5px] font-medium shrink-0",
                          cfg.position === p.k
                            ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                            : "bg-black/[0.05] dark:bg-white/[0.08] text-secondary"
                        )}
                      >
                        {p.zh}
                      </button>
                    ))}
                  </div>
                )}
                {mobileTab === "style" && (
                  <>
                    <span className="text-[11px] text-secondary shrink-0">{isZh ? "透明" : "Alpha"}</span>
                    <input
                      type="range"
                      min={0.1}
                      max={1}
                      step={0.02}
                      value={cfg.opacity}
                      onChange={(e) => up("opacity", Number(e.target.value))}
                      className="flex-1 h-1.5 accent-[#1d1d1f] dark:accent-white"
                    />
                    <span className="text-[11.5px] font-semibold tabular-nums w-9 text-right shrink-0">
                      {Math.round(cfg.opacity * 100)}%
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Fixed-Height Bottom Dock */}
      {selectedImg && (
        <div className="md:hidden shrink-0 border-t border-black/[0.08] dark:border-white/[0.08] bg-bg-base px-3 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))] space-y-2">
          <div className="flex items-center gap-1.5 h-9">
            {(
              [
                { k: "content", zh: "内容", en: "Content" },
                { k: "position", zh: "位置/平铺", en: "Position" },
                { k: "style", zh: "透明度", en: "Opacity" },
              ] as const
            ).map((tb) => (
              <button
                key={tb.k}
                type="button"
                onClick={() => setMobileTab(tb.k)}
                className={cn(
                  "h-8 px-3.5 rounded-full text-[12.5px] font-medium shrink-0 transition-colors",
                  mobileTab === tb.k
                    ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                    : "bg-[#f5f5f7] dark:bg-white/[0.08] text-secondary"
                )}
              >
                {isZh ? tb.zh : tb.en}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 h-11">
            <button
              type="button"
              onClick={() => setMobileSheetOpen(true)}
              className="h-10 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[13px] font-medium flex items-center gap-1.5 shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{isZh ? "细调" : "Tune"}</span>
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
              disabled={isExporting}
              onClick={() => downloadOne(selectedImg)}
              className="flex-1 h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13.5px] font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40"
            >
              <Download className="w-4 h-4" />
              <span>{isExporting ? (isZh ? "导出中..." : "Saving...") : isZh ? "下载" : "Download"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Mobile Detail Sheet (SOLID OPAQUE) */}
      {mobileSheetOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/45 flex items-end"
          onClick={() => setMobileSheetOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white dark:bg-[#1c1c1e] text-[#1d1d1f] dark:text-white shadow-[0_-8px_32px_rgba(0,0,0,0.2)] px-5 pt-4 pb-[max(20px,env(safe-area-inset-bottom))] space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold">{isZh ? "水印细调" : "Watermark Settings"}</span>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-[#f5f5f7] dark:bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[12px]">
                <span className="text-secondary">{isZh ? "字号" : "Size"}</span>
                <span className="font-semibold tabular-nums">{cfg.fontSize}px</span>
              </div>
              <input
                type="range"
                min={14}
                max={180}
                value={cfg.fontSize}
                onChange={(e) => up("fontSize", Number(e.target.value))}
                className="w-full h-1.5 accent-[#1d1d1f] dark:accent-white"
              />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[12px]">
                <span className="text-secondary">{isZh ? "旋转角度" : "Rotation"}</span>
                <span className="font-semibold tabular-nums">{cfg.rotation}°</span>
              </div>
              <input
                type="range"
                min={-180}
                max={180}
                value={cfg.rotation}
                onChange={(e) => up("rotation", Number(e.target.value))}
                className="w-full h-1.5 accent-[#1d1d1f] dark:accent-white"
              />
            </div>
            <div className="flex items-center gap-2">
              {SWATCHES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => up("color", c)}
                  style={{ backgroundColor: c }}
                  className={cn(
                    "w-7 h-7 rounded-full border border-black/15",
                    cfg.color === c && "ring-2 ring-offset-1 ring-[#1d1d1f] dark:ring-white"
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      <ToolArticleDialog toolKey="watermark" open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
