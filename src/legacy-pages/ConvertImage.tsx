"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Upload,
  Download,
  X,
  Trash2,
  Archive,
  Lock,
  Unlock,
  AlertTriangle,
  HelpCircle,
  Plus,
  SlidersHorizontal,
  Copy,
  Check,
  ChevronDown,
} from "lucide-react";
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog";
import { ImageCompareViewer } from "@/components/ImageCompareViewer";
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

interface ConvertResult {
  id: string;
  blob: Blob;
  url: string;
  w: number;
  h: number;
  mime: string;
  originalSize: number;
  convertedSize: number;
  avifFallback?: boolean;
  error?: string;
}

type OutputFormat = "image/webp" | "image/jpeg" | "image/png" | "image/avif" | "auto";

const MAX_FILES = 50;

const FORMAT_OPTIONS: {
  key: OutputFormat;
  short: string;
  ext: string;
  descZh: string;
  descEn: string;
}[] = [
  { key: "image/webp", short: "WebP", ext: "webp", descZh: "网页首选 · 支持透明", descEn: "Web standard · Alpha" },
  { key: "image/jpeg", short: "JPG", ext: "jpg", descZh: "照片通用 · 兼容最强", descEn: "Photos · Universal" },
  { key: "image/png", short: "PNG", ext: "png", descZh: "无损画质 · 透明通道", descEn: "Lossless · Alpha" },
  { key: "image/avif", short: "AVIF", ext: "avif", descZh: "新一代 · 体积最小", descEn: "Next-gen · Smallest" },
  { key: "auto", short: "Auto", ext: "", descZh: "保持原格式", descEn: "Keep original" },
];

const QUALITY_PRESETS = [60, 80, 92, 100];
const BG_SWATCHES = ["#ffffff", "#000000", "#f5f5f7", "#1d1d1f"];

const MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/bmp": "bmp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
};

const shortMime = (m: string) =>
  (MIME_EXT[m] || m.split("/")[1] || "IMG").toUpperCase();

const fmtBytes = (b: number) =>
  b >= 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b >= 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`;

const pctDelta = (orig: number, now: number) =>
  orig > 0 ? Math.round(((now - orig) / orig) * 100) : 0;

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, q?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, mime, q));
}

async function convertOne(
  file: File,
  targetFormat: OutputFormat,
  quality: number,
  maxW: number,
  maxH: number,
  keepRatio: boolean,
  preventUp: boolean,
  bgColor: string
): Promise<ConvertResult> {
  const bmp = await createImageBitmap(file);
  const ow = bmp.width;
  const oh = bmp.height;
  let tw = maxW || ow;
  let th = maxH || oh;

  if (keepRatio && maxW && !maxH && ow > 0) th = Math.round((tw * oh) / ow);
  if (keepRatio && maxH && !maxW && oh > 0) tw = Math.round((th * ow) / oh);
  if (keepRatio && maxW && maxH && ow > 0 && oh > 0) {
    const s = Math.min(tw / ow, th / oh);
    tw = Math.round(ow * s);
    th = Math.round(oh * s);
  }

  if (preventUp) {
    if (tw > ow) tw = ow;
    if (th > oh) th = oh;
  }
  tw = Math.max(1, tw);
  th = Math.max(1, th);

  const canvas = document.createElement("canvas");
  canvas.width = tw;
  canvas.height = th;
  const ctx = canvas.getContext("2d")!;

  let desiredMime: string = targetFormat;
  if (targetFormat === "auto") {
    desiredMime =
      file.type && ["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)
        ? file.type
        : "image/png";
  }

  // Fill background when converting to JPEG so transparent areas never turn black
  if (desiredMime === "image/jpeg") {
    ctx.fillStyle = bgColor || "#ffffff";
    ctx.fillRect(0, 0, tw, th);
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, 0, 0, tw, th);
  bmp.close();

  const qVal = desiredMime === "image/png" ? undefined : quality / 100;
  let blob = await canvasToBlob(canvas, desiredMime, qVal);
  let actualMime = blob?.type || desiredMime;
  let avifFallback = false;

  // Detect silent AVIF -> PNG browser fallback and gracefully fall back to WebP
  if (desiredMime === "image/avif" && (!blob || blob.type !== "image/avif")) {
    blob = await canvasToBlob(canvas, "image/webp", quality / 100);
    actualMime = blob?.type || "image/webp";
    avifFallback = true;
  }

  if (!blob) {
    blob = await canvasToBlob(canvas, "image/png");
    actualMime = "image/png";
  }

  if (!blob) throw new Error("Conversion failed");

  return {
    id: "",
    blob,
    url: URL.createObjectURL(blob),
    w: tw,
    h: th,
    mime: actualMime,
    originalSize: file.size,
    convertedSize: blob.size,
    avifFallback,
  };
}

export function ConvertImage() {
  const { t, i18n } = useTranslation();
  const isZh = i18n.language.startsWith("zh");

  const [images, setImages] = useState<ImageFile[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [results, setResults] = useState<Map<string, ConvertResult>>(new Map());
  const [isProcessing, setIsProcessing] = useState(false);

  const [outputFormat, setOutputFormat] = useState<OutputFormat>("image/webp");
  const [quality, setQuality] = useState(85);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [resizeW, setResizeW] = useState<number | "">("");
  const [resizeH, setResizeH] = useState<number | "">("");
  const [keepRatio, setKeepRatio] = useState(true);
  const [preventUp, setPreventUp] = useState(true);
  const [resizeOpen, setResizeOpen] = useState(false);

  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [copiedBase64, setCopiedBase64] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imagesRef = useRef<ImageFile[]>([]);
  const resultsRef = useRef<Map<string, ConvertResult>>(new Map());
  const runIdRef = useRef(0);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    resultsRef.current = results;
  }, [results]);

  // Clean up all ObjectURLs on unmount
  useEffect(() => {
    return () => {
      imagesRef.current.forEach((im) => URL.revokeObjectURL(im.url));
      resultsRef.current.forEach((r) => {
        if (r.url) URL.revokeObjectURL(r.url);
      });
    };
  }, []);

  const selectedImg = useMemo(
    () => images.find((im) => im.id === selectedId) || images[0] || null,
    [images, selectedId]
  );
  const selectedResult = selectedImg ? results.get(selectedImg.id) : undefined;

  const isLossless =
    outputFormat === "image/png" ||
    (outputFormat === "auto" && selectedImg?.type === "image/png");
  const isJpegTarget =
    outputFormat === "image/jpeg" ||
    (outputFormat === "auto" && selectedImg?.type === "image/jpeg");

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
    setResizeW("");
    setResizeH("");
  };

  // Auto-convert whenever images or parameters change (debounced 180ms)
  useEffect(() => {
    if (!images.length) return;
    const myRunId = ++runIdRef.current;
    const timer = window.setTimeout(async () => {
      setIsProcessing(true);
      const newMap = new Map<string, ConvertResult>();
      for (const img of images) {
        if (myRunId !== runIdRef.current) {
          newMap.forEach((r) => r.url && URL.revokeObjectURL(r.url));
          return;
        }
        try {
          const res = await convertOne(
            img.file,
            outputFormat,
            quality,
            Number(resizeW) || 0,
            Number(resizeH) || 0,
            keepRatio,
            preventUp,
            bgColor
          );
          res.id = img.id;
          newMap.set(img.id, res);
        } catch (err) {
          newMap.set(img.id, {
            id: img.id,
            blob: img.file,
            url: img.url,
            w: img.w,
            h: img.h,
            mime: img.type,
            originalSize: img.size,
            convertedSize: img.size,
            error: String(err),
          });
        }
      }
      if (myRunId !== runIdRef.current) {
        newMap.forEach((r) => r.url && URL.revokeObjectURL(r.url));
        return;
      }
      setResults((prev) => {
        prev.forEach((r) => {
          if (r.url && !images.some((im) => im.url === r.url)) URL.revokeObjectURL(r.url);
        });
        return newMap;
      });
      setIsProcessing(false);
    }, 180);

    return () => window.clearTimeout(timer);
  }, [images, outputFormat, quality, resizeW, resizeH, keepRatio, preventUp, bgColor]);

  const handleWidthChange = (raw: string) => {
    if (!raw) {
      setResizeW("");
      if (keepRatio) setResizeH("");
      return;
    }
    const v = Math.max(1, Math.min(16384, Number(raw)));
    setResizeW(v);
    if (keepRatio && selectedImg && selectedImg.w > 0) {
      setResizeH(Math.max(1, Math.round((v * selectedImg.h) / selectedImg.w)));
    }
  };

  const handleHeightChange = (raw: string) => {
    if (!raw) {
      setResizeH("");
      if (keepRatio) setResizeW("");
      return;
    }
    const v = Math.max(1, Math.min(16384, Number(raw)));
    setResizeH(v);
    if (keepRatio && selectedImg && selectedImg.h > 0) {
      setResizeW(Math.max(1, Math.round((v * selectedImg.w) / selectedImg.h)));
    }
  };

  const downloadOne = (img: ImageFile) => {
    const r = results.get(img.id);
    if (!r || r.error) return;
    const ext = MIME_EXT[r.mime] || "png";
    const base = img.name.replace(/\.[^.]+$/, "");
    saveAs(r.blob, `${base}.${ext}`);
  };

  const downloadAll = async () => {
    if (images.length === 1 && selectedImg) {
      downloadOne(selectedImg);
      return;
    }
    const zip = new JSZip();
    const usedNames = new Set<string>();
    images.forEach((img) => {
      const r = results.get(img.id);
      if (!r || r.error) return;
      const ext = MIME_EXT[r.mime] || "png";
      const base = img.name.replace(/\.[^.]+$/, "");
      let fileName = `${base}.${ext}`;
      let idx = 2;
      while (usedNames.has(fileName)) {
        fileName = `${base}_${idx++}.${ext}`;
      }
      usedNames.add(fileName);
      zip.file(fileName, r.blob);
    });
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, `converted_images_${images.length}.zip`);
  };

  const copyBase64 = async () => {
    if (!selectedResult || selectedResult.error) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) return;
      try {
        await navigator.clipboard.writeText(dataUrl);
        setCopiedBase64(true);
        window.setTimeout(() => setCopiedBase64(false), 1800);
      } catch {
        // Clipboard permission unavailable
      }
    };
    reader.readAsDataURL(selectedResult.blob);
  };

  const totalOrig = useMemo(() => images.reduce((s, i) => s + i.size, 0), [images]);
  const totalConv = useMemo(
    () =>
      images.reduce((s, i) => {
        const r = results.get(i.id);
        return s + (r ? r.convertedSize : i.size);
      }, 0),
    [images, results]
  );
  const delta = selectedResult
    ? pctDelta(selectedResult.originalSize, selectedResult.convertedSize)
    : pctDelta(totalOrig, totalConv);

  const hasGif = images.some((i) => i.type === "image/gif");
  const hasAvifFallback = selectedResult?.avifFallback;

  // ── EMPTY STATE ──
  if (!images.length) {
    return (
      <div className="flex flex-col flex-1 w-full min-h-0 overflow-y-auto bg-background">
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
            <p className="text-[13px] text-muted-foreground mt-1.5">
              {isZh
                ? `JPG · PNG · WebP · AVIF · GIF · SVG · 最多 ${MAX_FILES} 张`
                : `JPG · PNG · WebP · AVIF · GIF · SVG · Up to ${MAX_FILES} images`}
            </p>
          </div>
        </div>

        <div className="w-full max-w-4xl mx-auto px-4 pb-16">
          <ToolArticleBody toolKey="convert" />
        </div>
      </div>
    );
  }

  // ── WORKSPACE ──
  const beforeLabel = selectedImg
    ? `${t("pages.convert.original")} · ${shortMime(selectedImg.type)}`
    : t("pages.convert.original");
  const afterLabel = selectedResult
    ? `${t("pages.convert.converted")} · ${shortMime(selectedResult.mime)}`
    : t("pages.convert.converted");

  return (
    <div className="flex flex-col flex-1 w-full min-h-0 overflow-hidden bg-background">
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
      <div className="lg:hidden h-11 shrink-0 px-3 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-2 bg-background">
        <div className="flex items-center gap-1.5 min-w-0 text-[12px] tabular-nums">
          <span className="text-muted-foreground truncate">
            {selectedImg ? fmtBytes(selectedImg.size) : ""}
          </span>
          <span className="text-muted-foreground/60">→</span>
          <span className="font-semibold text-[#1d1d1f] dark:text-white">
            {selectedResult ? fmtBytes(selectedResult.convertedSize) : "…"}
          </span>
          {selectedResult && (
            <span
              className={cn(
                "text-[11px] font-semibold px-1.5 py-0.5 rounded-full",
                delta <= 0
                  ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
                  : "bg-amber-500/12 text-amber-700 dark:text-amber-400"
              )}
            >
              {delta > 0 ? `+${delta}%` : `${delta}%`}
            </span>
          )}
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/10"
            aria-label={isZh ? "添加图片" : "Add images"}
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={clearAll}
            className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-black/5 dark:hover:bg-white/10"
            aria-label={t("pages.convert.clear")}
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="w-8 h-8 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/10"
            aria-label={t("pages.convert.help")}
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
              processedUrl={selectedResult?.url || selectedImg.url}
              originalLabel={beforeLabel}
              processedLabel={afterLabel}
              fileName={selectedImg.name}
              fileExtension={shortMime(selectedImg.type)}
              processedExtension={selectedResult ? shortMime(selectedResult.mime) : undefined}
              dimensions={`${selectedImg.w} × ${selectedImg.h}`}
              fileSize={fmtBytes(selectedImg.size)}
              processedSize={selectedResult ? fmtBytes(selectedResult.convertedSize) : undefined}
              compactMobile
              className="flex-1 min-h-0"
            />
          )}

          {/* Mobile Floating Solid Quality Pill (stays inside preview stage so dock never jitters) */}
          {!isLossless && (
            <div className="lg:hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-24px)] max-w-[340px]">
              <div className="h-10 px-3.5 rounded-full bg-white dark:bg-[#242426] ring-1 ring-black/12 dark:ring-white/15 shadow-[0_4px_16px_rgba(0,0,0,0.14)] flex items-center gap-3">
                <span className="text-[11px] font-medium text-muted-foreground shrink-0">
                  {isZh ? "质量" : "Quality"}
                </span>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={1}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  aria-label={t("pages.convert.quality")}
                  className="flex-1 h-1.5 accent-[#1d1d1f] dark:accent-white cursor-pointer"
                />
                <span className="text-[12px] font-semibold tabular-nums text-[#1d1d1f] dark:text-white w-9 text-right shrink-0">
                  {quality}%
                </span>
              </div>
            </div>
          )}

          {/* Mobile Floating Solid JPEG Background Swatches when JPG + quality is hidden? No, JPG shows quality; bg color lives in Settings sheet */}
        </div>

        {/* Desktop Right Inspector (296px Apple macOS Inspector) */}
        <aside className="hidden lg:flex w-[296px] shrink-0 flex-col border-l border-black/[0.06] dark:border-white/[0.08] bg-background">
          {/* Inspector Header */}
          <div className="h-12 px-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[13px] font-semibold text-[#1d1d1f] dark:text-white truncate">
                {selectedImg?.name}
              </span>
              {images.length > 1 && (
                <span className="text-[11px] text-muted-foreground tabular-nums shrink-0">
                  ({images.length})
                </span>
              )}
            </div>
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/10"
                title={isZh ? "添加图片" : "Add images"}
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={clearAll}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-black/5 dark:hover:bg-white/10"
                title={t("pages.convert.clear")}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setHelpOpen(true)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-white/10"
                title={t("pages.convert.help")}
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Inspector Body */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
            {/* Compact Size & Format Delta Card */}
            {selectedImg && (
              <div className="rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.05] px-3.5 py-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11px] text-muted-foreground tabular-nums">
                    {shortMime(selectedImg.type)} · {fmtBytes(selectedImg.size)} →{" "}
                    <span className="font-semibold text-[#1d1d1f] dark:text-white">
                      {selectedResult ? shortMime(selectedResult.mime) : "…"} ·{" "}
                      {selectedResult ? fmtBytes(selectedResult.convertedSize) : "…"}
                    </span>
                  </div>
                  <div className="text-[11px] text-muted-foreground tabular-nums mt-0.5">
                    {selectedResult
                      ? `${selectedResult.w} × ${selectedResult.h} px`
                      : `${selectedImg.w} × ${selectedImg.h} px`}
                  </div>
                </div>
                {selectedResult && (
                  <span
                    className={cn(
                      "text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded-full shrink-0",
                      delta <= 0
                        ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
                        : "bg-amber-500/12 text-amber-700 dark:text-amber-400"
                    )}
                  >
                    {delta > 0 ? `+${delta}%` : `${delta}%`}
                  </span>
                )}
              </div>
            )}

            {/* Notices */}
            {hasGif && (
              <div className="flex items-start gap-2 rounded-xl bg-amber-500/10 text-amber-800 dark:text-amber-300 px-3 py-2 text-[11px] leading-relaxed">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{t("pages.convert.gifWarning")}</span>
              </div>
            )}
            {hasAvifFallback && (
              <div className="flex items-start gap-2 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] text-muted-foreground px-3 py-2 text-[11px] leading-relaxed">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  {isZh
                    ? "当前浏览器暂不支持 AVIF 编码，已自动以 WebP 输出。"
                    : "Browser AVIF encoding unavailable — exported as WebP."}
                </span>
              </div>
            )}

            {/* Output Format */}
            <div className="space-y-2">
              <label className="text-[12px] font-medium text-muted-foreground">
                {t("pages.convert.outputFormat")}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {FORMAT_OPTIONS.filter((f) => f.key !== "auto").map((f) => {
                  const active = outputFormat === f.key;
                  return (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setOutputFormat(f.key)}
                      className={cn(
                        "rounded-xl px-3 py-2.5 text-left transition-all border",
                        active
                          ? "bg-[#1d1d1f] text-white border-[#1d1d1f] dark:bg-white dark:text-[#1d1d1f] dark:border-white"
                          : "bg-transparent border-black/10 dark:border-white/10 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
                      )}
                    >
                      <div className="text-[13px] font-semibold leading-tight">{f.short}</div>
                      <div
                        className={cn(
                          "text-[10.5px] mt-0.5 truncate",
                          active ? "text-white/75 dark:text-[#1d1d1f]/70" : "text-muted-foreground"
                        )}
                      >
                        {isZh ? f.descZh : f.descEn}
                      </div>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => setOutputFormat("auto")}
                className={cn(
                  "w-full rounded-xl px-3 py-2 text-[12px] font-medium transition-all border text-center",
                  outputFormat === "auto"
                    ? "bg-[#1d1d1f] text-white border-[#1d1d1f] dark:bg-white dark:text-[#1d1d1f] dark:border-white"
                    : "border-black/10 dark:border-white/10 text-muted-foreground hover:text-foreground hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
                )}
              >
                {isZh ? "保持原格式（仅调尺寸/画质）" : "Keep Original Format"}
              </button>
            </div>

            {/* Quality Slider (hidden for lossless PNG) */}
            {!isLossless && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-medium text-muted-foreground">
                    {t("pages.convert.quality")}
                  </span>
                  <span className="text-[12px] font-semibold tabular-nums text-[#1d1d1f] dark:text-white">
                    {quality}%
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={1}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full h-1.5 accent-[#1d1d1f] dark:accent-white cursor-pointer"
                />
                <div className="grid grid-cols-4 gap-1.5">
                  {QUALITY_PRESETS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setQuality(q)}
                      className={cn(
                        "h-7 rounded-lg text-[11px] font-medium tabular-nums transition-colors",
                        quality === q
                          ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                          : "bg-black/[0.04] dark:bg-white/[0.06] text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {q}%
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Transparent Background Fill (JPEG only) */}
            {isJpegTarget && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-medium text-muted-foreground">
                    {isZh ? "透明背景填充色" : "Transparency Fill"}
                  </span>
                  <span className="text-[11px] font-mono text-muted-foreground uppercase">
                    {bgColor}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {BG_SWATCHES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setBgColor(c)}
                      style={{ backgroundColor: c }}
                      className={cn(
                        "w-7 h-7 rounded-full border transition-transform",
                        bgColor.toLowerCase() === c
                          ? "ring-2 ring-offset-2 ring-[#1d1d1f] dark:ring-white border-black/20"
                          : "border-black/15 dark:border-white/20 hover:scale-105"
                      )}
                      aria-label={c}
                    />
                  ))}
                  <label className="w-7 h-7 rounded-full border border-dashed border-black/25 dark:border-white/25 flex items-center justify-center cursor-pointer text-[11px] text-muted-foreground hover:text-foreground overflow-hidden relative">
                    <span>+</span>
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="opacity-0 absolute inset-0 cursor-pointer"
                      aria-label={isZh ? "自定义背景色" : "Custom background color"}
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Collapsible Optional Resize */}
            <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
              <button
                type="button"
                onClick={() => setResizeOpen((v) => !v)}
                className="w-full flex items-center justify-between text-[12px] font-medium text-muted-foreground hover:text-foreground"
              >
                <span>{isZh ? "同步调整尺寸（可选）" : "Resize (Optional)"}</span>
                <ChevronDown
                  className={cn("w-4 h-4 transition-transform", resizeOpen && "rotate-180")}
                />
              </button>
              {resizeOpen && (
                <div className="mt-3 space-y-2.5">
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      min={1}
                      max={16384}
                      placeholder={selectedImg ? String(selectedImg.w) : "W"}
                      value={resizeW}
                      onChange={(e) => handleWidthChange(e.target.value)}
                      className="w-full h-8 rounded-lg bg-[#f5f5f7] dark:bg-white/[0.06] px-2.5 text-[12px] tabular-nums outline-none focus:ring-1 focus:ring-[#1d1d1f] dark:focus:ring-white"
                    />
                    <button
                      type="button"
                      onClick={() => setKeepRatio((v) => !v)}
                      className={cn(
                        "w-8 h-8 shrink-0 rounded-lg flex items-center justify-center transition-colors",
                        keepRatio
                          ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                          : "bg-[#f5f5f7] dark:bg-white/[0.06] text-muted-foreground"
                      )}
                      title={isZh ? "锁定宽高比" : "Lock aspect ratio"}
                    >
                      {keepRatio ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={16384}
                      placeholder={selectedImg ? String(selectedImg.h) : "H"}
                      value={resizeH}
                      onChange={(e) => handleHeightChange(e.target.value)}
                      className="w-full h-8 rounded-lg bg-[#f5f5f7] dark:bg-white/[0.06] px-2.5 text-[12px] tabular-nums outline-none focus:ring-1 focus:ring-[#1d1d1f] dark:focus:ring-white"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-[11.5px] text-muted-foreground cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={preventUp}
                      onChange={(e) => setPreventUp(e.target.checked)}
                      className="rounded accent-[#1d1d1f] dark:accent-white"
                    />
                    <span>{isZh ? "防止放大原图" : "Prevent upscaling"}</span>
                  </label>
                </div>
              )}
            </div>

            {/* Batch Thumbnails (PC) */}
            {images.length > 1 && (
              <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-3 space-y-2">
                <div className="flex items-center justify-between text-[11.5px] text-muted-foreground">
                  <span>{isZh ? `共 ${images.length} 张` : `${images.length} images`}</span>
                  <span className="tabular-nums">
                    {fmtBytes(totalOrig)} → {fmtBytes(totalConv)}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {images.map((im) => {
                    const active = im.id === selectedImg?.id;
                    return (
                      <div
                        key={im.id}
                        onClick={() => setSelectedId(im.id)}
                        className={cn(
                          "relative aspect-square rounded-lg overflow-hidden cursor-pointer border-2 transition-all group",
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
                          className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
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
              disabled={isProcessing || !selectedResult}
              onClick={() => (selectedImg ? downloadOne(selectedImg) : undefined)}
              className="w-full h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13px] font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-40 transition-opacity"
            >
              <Download className="w-4 h-4" />
              <span>
                {isZh
                  ? `下载 ${selectedResult ? shortMime(selectedResult.mime) : ""}`
                  : `Download ${selectedResult ? shortMime(selectedResult.mime) : ""}`}
              </span>
            </button>
            <div className="flex items-center gap-2">
              {images.length > 1 && (
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={downloadAll}
                  className="flex-1 h-9 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[12px] font-medium flex items-center justify-center gap-1.5 hover:bg-black/10 dark:hover:bg-white/15 transition-colors"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>{isZh ? "打包 ZIP" : "ZIP All"}</span>
                </button>
              )}
              <button
                type="button"
                disabled={isProcessing || !selectedResult}
                onClick={copyBase64}
                className="flex-1 h-9 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[12px] font-medium flex items-center justify-center gap-1.5 hover:bg-black/10 dark:hover:bg-white/15 transition-colors"
              >
                {copiedBase64 ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>{isZh ? "已复制" : "Copied"}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>{isZh ? "复制 Base64" : "Copy Base64"}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Fixed-Height Bottom Dock (0px jitter across all formats) */}
      <div className="lg:hidden shrink-0 border-t border-black/[0.08] dark:border-white/[0.08] bg-background px-3 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))] space-y-2">
        {images.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {images.map((im) => {
              const active = im.id === selectedImg?.id;
              return (
                <div
                  key={im.id}
                  onClick={() => setSelectedId(im.id)}
                  className={cn(
                    "relative w-10 h-10 shrink-0 rounded-lg overflow-hidden border-2",
                    active ? "border-[#1d1d1f] dark:border-white" : "border-transparent opacity-70"
                  )}
                >
                  <img src={im.url} alt={im.name} className="w-full h-full object-cover" />
                </div>
              );
            })}
          </div>
        )}

        {/* Row 1: 1-tap Format Chips (always 36px) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar h-9">
          {FORMAT_OPTIONS.map((f) => {
            const active = outputFormat === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setOutputFormat(f.key)}
                className={cn(
                  "h-8 px-3.5 rounded-full text-[12.5px] font-medium shrink-0 transition-colors",
                  active
                    ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                    : "bg-[#f5f5f7] dark:bg-white/[0.08] text-muted-foreground"
                )}
              >
                {f.key === "auto" ? (isZh ? "原格式" : "Auto") : f.short}
              </button>
            );
          })}
        </div>

        {/* Row 2: Settings + ZIP + Download (always 44px) */}
        <div className="flex items-center gap-2 h-11">
          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            className="h-10 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[13px] font-medium flex items-center gap-1.5 shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{isZh ? "选项" : "Options"}</span>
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

      {/* Mobile Secondary Options Bottom Sheet (Resize + JPEG Fill + Copy Base64) */}
      {mobileSheetOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/40 flex items-end"
          onClick={() => setMobileSheetOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-background px-5 pt-4 pb-[max(20px,env(safe-area-inset-bottom))] space-y-5 max-h-[80dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold">
                {isZh ? "更多选项" : "More Options"}
              </span>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-[#f5f5f7] dark:bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isJpegTarget && (
              <div className="space-y-2">
                <div className="text-[12px] font-medium text-muted-foreground">
                  {isZh ? "透明背景填充色（JPG）" : "Transparency Fill (JPG)"}
                </div>
                <div className="flex items-center gap-2.5">
                  {BG_SWATCHES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setBgColor(c)}
                      style={{ backgroundColor: c }}
                      className={cn(
                        "w-8 h-8 rounded-full border",
                        bgColor.toLowerCase() === c
                          ? "ring-2 ring-offset-2 ring-[#1d1d1f] dark:ring-white border-black/20"
                          : "border-black/15 dark:border-white/20"
                      )}
                    />
                  ))}
                  <label className="w-8 h-8 rounded-full border border-dashed border-black/25 dark:border-white/25 flex items-center justify-center relative overflow-hidden">
                    <span className="text-xs">+</span>
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="opacity-0 absolute inset-0"
                    />
                  </label>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="text-[12px] font-medium text-muted-foreground">
                {isZh ? "同步调整尺寸（留空保持原尺寸）" : "Resize (leave blank to keep)"}
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={16384}
                  placeholder={selectedImg ? String(selectedImg.w) : "W"}
                  value={resizeW}
                  onChange={(e) => handleWidthChange(e.target.value)}
                  className="w-full h-10 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] px-3 text-[13px] tabular-nums outline-none"
                />
                <button
                  type="button"
                  onClick={() => setKeepRatio((v) => !v)}
                  className={cn(
                    "w-10 h-10 shrink-0 rounded-xl flex items-center justify-center",
                    keepRatio
                      ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                      : "bg-[#f5f5f7] dark:bg-white/[0.06] text-muted-foreground"
                  )}
                >
                  {keepRatio ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                </button>
                <input
                  type="number"
                  min={1}
                  max={16384}
                  placeholder={selectedImg ? String(selectedImg.h) : "H"}
                  value={resizeH}
                  onChange={(e) => handleHeightChange(e.target.value)}
                  className="w-full h-10 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] px-3 text-[13px] tabular-nums outline-none"
                />
              </div>
              <label className="flex items-center gap-2 text-[12.5px] text-muted-foreground pt-1">
                <input
                  type="checkbox"
                  checked={preventUp}
                  onChange={(e) => setPreventUp(e.target.checked)}
                  className="rounded accent-[#1d1d1f] dark:accent-white"
                />
                <span>{isZh ? "防止放大原图" : "Prevent upscaling"}</span>
              </label>
            </div>

            <button
              type="button"
              disabled={!selectedResult}
              onClick={copyBase64}
              className="w-full h-10 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[13px] font-medium flex items-center justify-center gap-2"
            >
              {copiedBase64 ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>{isZh ? "已复制 Base64 Data URI" : "Copied Base64 Data URI"}</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>{isZh ? "复制为 Base64 Data URI" : "Copy as Base64 Data URI"}</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      <ToolArticleDialog toolKey="convert" open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}

export default ConvertImage;
