"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  Upload,
  Download,
  X,
  Plus,
  Trash2,
  Archive,
  Lock,
  Unlock,
  AlertTriangle,
  HelpCircle,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  Check,
} from "lucide-react";
import { ImageCompareViewer } from "@/components/ImageCompareViewer";
import { ToolArticleDialog } from "@/components/ToolArticleDialog";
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

interface CompressResult {
  id: string;
  blob: Blob;
  mime?: string;
  url: string;
  originalSize: number;
  compressedSize: number;
  time: number;
  w: number;
  h: number;
  error?: string;
}

type CompressMode = "quality" | "lossless" | "max" | "balanced" | "high" | "target";
type OutputFormat = "auto" | "image/jpeg" | "image/png" | "image/webp" | "image/avif";

const MODES: { key: CompressMode; labelKey: string; defaultQ: number }[] = [
  { key: "balanced", labelKey: "pages.compress.modeBalanced", defaultQ: 70 },
  { key: "quality", labelKey: "pages.compress.modeQuality", defaultQ: 85 },
  { key: "high", labelKey: "pages.compress.modeHigh", defaultQ: 92 },
  { key: "max", labelKey: "pages.compress.modeMax", defaultQ: 5 },
  { key: "lossless", labelKey: "pages.compress.modeLossless", defaultQ: 100 },
  { key: "target", labelKey: "pages.compress.modeTarget", defaultQ: 80 },
];

const FORMATS: { key: OutputFormat; labelKey: string; shortLabel: string; ext: string }[] = [
  { key: "auto", labelKey: "pages.compress.formatAuto", shortLabel: "Auto", ext: "" },
  { key: "image/webp", labelKey: "pages.compress.formatWebP", shortLabel: "WebP", ext: "webp" },
  { key: "image/jpeg", labelKey: "pages.compress.formatJPEG", shortLabel: "JPG", ext: "jpg" },
  { key: "image/png", labelKey: "pages.compress.formatPNG", shortLabel: "PNG", ext: "png" },
  { key: "image/avif", labelKey: "pages.compress.formatAVIF", shortLabel: "AVIF", ext: "avif" },
];

const SIZE_PRESETS = [
  { label: "50 KB", value: 50 },
  { label: "100 KB", value: 100 },
  { label: "200 KB", value: 200 },
  { label: "500 KB", value: 500 },
  { label: "1 MB", value: 1024 },
  { label: "Custom", value: 0 },
];

const fmt = (b: number) =>
  b > 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b > 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`;
const pct = (orig: number, now: number) => (orig ? Math.round((1 - now / orig) * 100) : 0);

async function processQueue<T, R>(
  items: T[],
  concurrency: number,
  fn: (item: T, index: number) => Promise<R>,
  onProgress?: (done: number, total: number) => void
): Promise<(R | null)[]> {
  const results: (R | null)[] = new Array(items.length).fill(null);
  let cursor = 0;
  let completed = 0;
  const worker = async () => {
    while (cursor < items.length) {
      const idx = cursor++;
      try {
        results[idx] = await fn(items[idx], idx);
      } catch {
        results[idx] = null;
      }
      completed++;
      onProgress?.(completed, items.length);
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => worker()));
  return results;
}

export default function CompressPage() {
  const { t, i18n } = useTranslation();
  const isZh = (i18n.language || "").startsWith("zh");
  const fileRef = useRef<HTMLInputElement>(null);

  const [images, setImgs] = useState<ImageFile[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [mode, setMode] = useState<CompressMode>("balanced");
  const [quality, setQuality] = useState(70);
  const [format, setFormat] = useState<OutputFormat>("image/webp");
  const [targetKB, setTargetKB] = useState(200);
  const [customTargetKB, setCustomTargetKB] = useState("");
  const [resizeW, setResizeW] = useState("");
  const [resizeH, setResizeH] = useState("");
  const [keepRatio, setKeepRatio] = useState(true);
  const [preventUp, setPreventUp] = useState(true);
  const [showResizeDesktop, setShowResizeDesktop] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const [results, setResults] = useState<Map<string, CompressResult>>(new Map());
  const [processing, setProcessing] = useState<Set<string>>(new Set());
  const [dragOver, setDragOver] = useState(false);
  const [queueProgress, setQueueProgress] = useState("");
  const [showArticle, setShowArticle] = useState(false);

  const active = images[activeIdx];
  const result = active ? results.get(active.id) : null;

  const imagesRef = useRef(images);
  imagesRef.current = images;
  const perImageSeqRef = useRef(new Map<string, number>());
  const activeTasksRef = useRef<Set<{ worker: Worker; abort: () => void }>>(new Set());

  useEffect(() => {
    return () => {
      activeTasksRef.current.forEach((task) => {
        task.abort();
        task.worker.terminate();
      });
      activeTasksRef.current.clear();
    };
  }, []);

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files)
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, 50);
    const newImgs = (
      await Promise.all(
        arr.map(async (f) => {
          let url = "";
          try {
            url = URL.createObjectURL(f);
            const bmp = await createImageBitmap(f);
            const img: ImageFile = {
              id: crypto.randomUUID(),
              file: f,
              url,
              name: f.name,
              w: bmp.width,
              h: bmp.height,
              size: f.size,
              type: f.type,
            };
            bmp.close();
            return img;
          } catch {
            if (url) URL.revokeObjectURL(url);
            return null;
          }
        })
      )
    ).filter((img): img is ImageFile => img !== null);

    setImgs((prev) => {
      const all = [...prev, ...newImgs].slice(0, 50);
      const discarded = [...prev, ...newImgs].slice(50);
      discarded.forEach((img) => URL.revokeObjectURL(img.url));
      return all;
    });
    if (!imagesRef.current.length) setActiveIdx(0);
  }, []);

  useEffect(() => {
    const h = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const fs: File[] = [];
      for (const it of Array.from(items)) {
        if (it.type.startsWith("image/")) {
          const f = it.getAsFile();
          if (f) fs.push(f);
        }
      }
      if (fs.length) {
        e.preventDefault();
        addFiles(fs);
      }
    };
    window.addEventListener("paste", h);
    return () => window.removeEventListener("paste", h);
  }, [addFiles]);

  const isLossless = mode === "lossless";
  const effectiveFormat: OutputFormat = isLossless ? "image/png" : format;

  const compressOne = useCallback(
    async (img: ImageFile) => {
      setProcessing((p) => new Set(p).add(img.id));
      const seq = (perImageSeqRef.current.get(img.id) || 0) + 1;
      perImageSeqRef.current.set(img.id, seq);
      const m = MODES.find((x) => x.key === mode)!;
      const actualQuality =
        mode === "quality" ? quality : mode === "lossless" ? 100 : m.defaultQ;

      const rw = resizeW !== "" ? Number(resizeW) : 0;
      const rh = resizeH !== "" ? Number(resizeH) : 0;
      let mw = rw > 0 ? rw : img.w;
      let mh = rh > 0 ? rh : img.h;
      if (preventUp) {
        if (mw > img.w) mw = img.w;
        if (mh > img.h) mh = img.h;
      }
      if (keepRatio && rw > 0 && rh <= 0 && img.w > 0) mh = Math.round((mw * img.h) / img.w);
      if (keepRatio && rh > 0 && rw <= 0 && img.h > 0) mw = Math.round((mh * img.w) / img.h);

      const tf =
        effectiveFormat === "auto"
          ? img.type === "image/png"
            ? "image/png"
            : "image/webp"
          : effectiveFormat;
      const targetBytes = (() => {
        if (mode !== "target") return 0;
        const num = Number(customTargetKB);
        const kb = !isNaN(num) && num > 0 ? num : targetKB;
        return kb * 1024;
      })();
      const taskId = `${img.id}_${Date.now()}`;
      const WORKER_TIMEOUT = 30000;

      const worker = new Worker(new URL("../workers/compress.worker.ts", import.meta.url), {
        type: "module",
      });

      return new Promise<CompressResult>((resolve) => {
        let settled = false;

        const abort = () => {
          if (settled) return;
          settled = true;
          clearTimeout(timeout);
          resolve({
            id: img.id,
            blob: new Blob(),
            url: "",
            originalSize: img.size,
            compressedSize: 0,
            time: 0,
            w: img.w,
            h: img.h,
            error: "Cancelled",
          });
        };

        const taskRef = { worker, abort };
        activeTasksRef.current.add(taskRef);

        const cleanup = () => {
          worker.removeEventListener("message", handler);
          worker.removeEventListener("error", onError);
          clearTimeout(timeout);
          worker.terminate();
          activeTasksRef.current.delete(taskRef);
        };

        const finish = (r: CompressResult) => {
          if (settled) return;
          settled = true;
          cleanup();
          if (seq !== perImageSeqRef.current.get(img.id)) {
            if (r.url) URL.revokeObjectURL(r.url);
            resolve(r);
            return;
          }
          if (r.url) {
            setResults((prev) => {
              const old = prev.get(img.id);
              if (old?.url) URL.revokeObjectURL(old.url);
              return new Map(prev).set(img.id, r);
            });
          }
          setProcessing((p) => {
            const s = new Set(p);
            s.delete(img.id);
            return s;
          });
          resolve(r);
        };

        const timeout = setTimeout(() => {
          finish({
            id: img.id,
            blob: new Blob(),
            url: "",
            originalSize: img.size,
            compressedSize: 0,
            time: 0,
            w: img.w,
            h: img.h,
            error: "Timeout",
          });
        }, WORKER_TIMEOUT);

        const onError = () => {
          finish({
            id: img.id,
            blob: new Blob(),
            url: "",
            originalSize: img.size,
            compressedSize: 0,
            time: 0,
            w: img.w,
            h: img.h,
            error: "Worker error",
          });
        };

        function handler(e: MessageEvent) {
          const d = e.data;
          if (d.id !== img.id && d.id !== taskId) return;
          if (!d.success) {
            finish({
              id: img.id,
              blob: new Blob(),
              url: "",
              originalSize: d.originalSize || img.size,
              compressedSize: 0,
              time: d.time || 0,
              w: img.w,
              h: img.h,
              error: d.error || "Compression failed",
            });
            return;
          }
          const blob = d.blob || new Blob();
          const r: CompressResult = {
            id: img.id,
            blob,
            mime: d.mime || blob.type,
            url: blob.size > 0 ? URL.createObjectURL(blob) : "",
            originalSize: d.originalSize,
            compressedSize: d.compressedSize,
            time: d.time,
            w: d.w || img.w,
            h: d.h || img.h,
          };
          finish(r);
        }

        worker.addEventListener("message", handler);
        worker.addEventListener("error", onError);
        worker.postMessage({
          id: taskId,
          file: img.file,
          format: tf,
          quality: actualQuality,
          maxW: mw,
          maxH: mh,
          targetBytes,
          mode,
          keepRatio,
        });
      });
    },
    [mode, quality, format, resizeW, resizeH, keepRatio, preventUp, targetKB, customTargetKB, effectiveFormat]
  );

  const lastCompressKey = useRef("");
  useEffect(() => {
    if (!active) return;
    const effectiveTarget = customTargetKB ? customTargetKB : targetKB;
    const key = `${active.id}|${mode}|${quality}|${format}|${resizeW}|${resizeH}|${keepRatio}|${preventUp}|${effectiveTarget}`;
    if (results.has(active.id) && key === lastCompressKey.current) return;
    lastCompressKey.current = key;
    const timer = setTimeout(() => compressOne(active), 240);
    return () => clearTimeout(timer);
  }, [active?.id, mode, quality, format, resizeW, resizeH, keepRatio, preventUp, targetKB, customTargetKB]);

  const getExtFromMime = (mime?: string, fallbackType?: string) => {
    const m = mime || (effectiveFormat === "auto" ? (fallbackType === "image/png" ? "image/png" : "image/webp") : effectiveFormat);
    if (m === "image/jpeg") return "jpg";
    if (m === "image/png") return "png";
    if (m === "image/avif") return "avif";
    return "webp";
  };

  const downloadOne = () => {
    if (!result || !active || !result.blob.size) return;
    const ext = getExtFromMime(result.mime, active.type);
    saveAs(result.blob, `${active.name.replace(/\.[^.]+$/, "")}_compressed.${ext}`);
  };

  const downloadAll = async () => {
    if (images.length === 1) {
      downloadOne();
      return;
    }
    const zip = new JSZip();
    const all = await processQueue(
      images,
      2,
      (img) => compressOne(img),
      (done, total) => setQueueProgress(`${done}/${total}`)
    );
    all.forEach((r, i) => {
      if (!r || !r.blob.size) return;
      const img = images[i];
      const ext = getExtFromMime(r.mime, img.type);
      zip.file(`${img.name.replace(/\.[^.]+$/, "")}.${ext}`, r.blob);
    });
    const blob = await zip.generateAsync({ type: "blob" });
    setQueueProgress("");
    saveAs(blob, "compressed_images.zip");
  };

  const clearAll = () => {
    activeTasksRef.current.forEach((task) => {
      task.abort();
      task.worker.terminate();
    });
    activeTasksRef.current.clear();
    images.forEach((i) => URL.revokeObjectURL(i.url));
    results.forEach((r) => {
      if (r.url) URL.revokeObjectURL(r.url);
    });
    setImgs([]);
    setResults(new Map());
    setActiveIdx(0);
    setProcessing(new Set());
    setMobileSheetOpen(false);
  };

  const removeImg = (id: string) => {
    const idx = images.findIndex((i) => i.id === id);
    const img = images[idx];
    if (img) {
      URL.revokeObjectURL(img.url);
      const r = results.get(id);
      if (r?.url) URL.revokeObjectURL(r.url);
    }
    setImgs((p) => p.filter((i) => i.id !== id));
    setResults((p) => {
      const m = new Map(p);
      m.delete(id);
      return m;
    });
    if (active?.id === id) setActiveIdx(Math.max(0, Math.min(idx, images.length - 2)));
  };

  const isProc = processing.size > 0;
  const hasValidResult = Boolean(result && result.blob.size > 0);
  const deltaPct = hasValidResult ? pct(result!.originalSize, result!.compressedSize) : 0;
  const activeFormatLabel =
    effectiveFormat === "auto"
      ? t("pages.compress.formatAuto")
      : FORMATS.find((f) => f.key === effectiveFormat)?.shortLabel || "WebP";

  const formatSelector = (
    <div className="p-1 rounded-[12px] bg-[#f5f5f7] dark:bg-white/[0.07] grid grid-cols-5 gap-0.5">
      {FORMATS.map((f) => {
        const selected = effectiveFormat === f.key;
        const disabled = isLossless && f.key !== "image/png";
        return (
          <button
            key={f.key}
            type="button"
            disabled={disabled}
            onClick={() => setFormat(f.key)}
            className={cn(
              "emil-press py-1.5 rounded-[9px] text-[12px] font-medium transition-[background-color,color,box-shadow] duration-150",
              selected
                ? "bg-white dark:bg-[#2c2c2e] text-primary shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                : "text-secondary hover:text-primary",
              disabled && "opacity-35 pointer-events-none"
            )}
          >
            {f.key === "auto" ? t(f.labelKey) : f.shortLabel}
          </button>
        );
      })}
    </div>
  );

  const resizeControls = (
    <div className="space-y-2.5">
      <div className="flex items-center gap-1.5">
        <input
          type="number"
          min="1"
          max="10000"
          value={resizeW}
          onChange={(e) => {
            const val = e.target.value;
            setResizeW(val);
            if (keepRatio && active) {
              setResizeH(val ? String(Math.round((+val * active.h) / active.w)) : "");
            }
          }}
          placeholder={active ? String(active.w) : "W"}
          className="w-0 flex-1 h-9 px-3 text-[13px] tabular-nums bg-[#f5f5f7] dark:bg-white/[0.07] rounded-[10px] text-primary placeholder:text-secondary/50 focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        <span className="text-secondary/50 text-xs shrink-0">×</span>
        <input
          type="number"
          min="1"
          max="10000"
          value={resizeH}
          onChange={(e) => {
            const val = e.target.value;
            setResizeH(val);
            if (keepRatio && active) {
              setResizeW(val ? String(Math.round((+val * active.w) / active.h)) : "");
            }
          }}
          placeholder={active ? String(active.h) : "H"}
          className="w-0 flex-1 h-9 px-3 text-[13px] tabular-nums bg-[#f5f5f7] dark:bg-white/[0.07] rounded-[10px] text-primary placeholder:text-secondary/50 focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        <button
          type="button"
          onClick={() => setKeepRatio(!keepRatio)}
          aria-label={isZh ? "锁定比例" : "Lock aspect ratio"}
          className={cn(
            "emil-press w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 transition-colors duration-150",
            keepRatio
              ? "bg-[#0071e3]/12 text-[#0071e3] dark:text-[#2997ff]"
              : "bg-[#f5f5f7] dark:bg-white/[0.07] text-secondary"
          )}
        >
          {keepRatio ? <Lock size={14} /> : <Unlock size={14} />}
        </button>
      </div>
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 text-[12px] text-secondary cursor-pointer select-none">
          <input
            type="checkbox"
            checked={preventUp}
            onChange={(e) => setPreventUp(e.target.checked)}
            className="rounded accent-[#0071e3]"
          />
          <span>{t("pages.resize.preventUpscaling", isZh ? "防止放大" : "Prevent upscaling")}</span>
        </label>
        {(resizeW || resizeH) && (
          <button
            type="button"
            onClick={() => {
              setResizeW("");
              setResizeH("");
            }}
            className="text-[12px] text-[#0071e3] dark:text-[#2997ff] hover:underline"
          >
            {t("pages.compress.reset")}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      <div
        className="flex-1 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden"
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          addFiles(e.dataTransfer.files);
        }}
      >
        <input
          type="file"
          ref={fileRef}
          className="hidden"
          accept="image/*"
          multiple
          onChange={(e) => {
            if (e.target.files?.length) {
              addFiles(e.target.files);
              e.target.value = "";
            }
          }}
        />

        {/* ==============================================================
            DESKTOP INSPECTOR SIDEBAR — Clean Apple Utility Panel
        ============================================================== */}
        <aside className="hidden md:flex flex-col w-[296px] lg:w-[312px] shrink-0 bg-bg-base border-r border-border-default/60 z-10">
          <div className="px-4 h-12 border-b border-border-default/60 shrink-0 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-semibold text-primary tracking-[-0.01em]">
                {t("tools.compressImage", isZh ? "图片压缩" : "Compress")}
              </span>
              {images.length > 0 && (
                <span className="text-[11px] font-medium tabular-nums px-1.5 py-0.5 rounded-md bg-[#f5f5f7] dark:bg-white/[0.08] text-secondary">
                  {images.length}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {active && (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  title={isZh ? "继续添加" : "Add images"}
                  className="emil-press p-1.5 rounded-full text-secondary hover:text-primary hover:bg-[#f5f5f7] dark:hover:bg-white/[0.08] transition-colors"
                >
                  <Plus size={15} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowArticle(true)}
                title={t("pages.compress.help")}
                className="emil-press p-1.5 rounded-full text-secondary hover:text-primary hover:bg-[#f5f5f7] dark:hover:bg-white/[0.08] transition-colors"
              >
                <HelpCircle size={15} />
              </button>
            </div>
          </div>

          {images.length > 1 && (
            <div className="border-b border-border-default/60 overflow-x-auto scrollbar-hide shrink-0">
              <div className="flex gap-1.5 p-2.5">
                {images.map((img, i) => (
                  <div
                    key={img.id}
                    onClick={() => setActiveIdx(i)}
                    className={cn(
                      "shrink-0 w-11 h-11 rounded-[10px] overflow-visible relative cursor-pointer transition-opacity",
                      i === activeIdx
                        ? "ring-2 ring-[#1d1d1f] dark:ring-white opacity-100"
                        : "opacity-55 hover:opacity-100"
                    )}
                  >
                    <img src={img.url} className="w-full h-full object-cover rounded-[10px]" alt="" />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeImg(img.id);
                      }}
                      className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-black/70 text-white rounded-full flex items-center justify-center z-10"
                    >
                      <X size={9} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-5">
            {/* Compact Result Summary */}
            {active && (
              <div className="rounded-[14px] bg-[#f5f5f7] dark:bg-white/[0.06] px-3.5 py-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[12px] text-secondary tabular-nums truncate">
                    {fmt(active.size)}
                    {hasValidResult && ` → ${fmt(result!.compressedSize)}`}
                  </span>
                  {hasValidResult ? (
                    <span
                      className={cn(
                        "text-[13px] font-semibold tabular-nums shrink-0",
                        deltaPct >= 0
                          ? "text-[#16a34a] dark:text-[#4ade80]"
                          : "text-amber-600 dark:text-amber-400"
                      )}
                    >
                      {deltaPct >= 0 ? `-${deltaPct}%` : `+${Math.abs(deltaPct)}%`}
                    </span>
                  ) : result?.error ? (
                    <span className="text-[11px] font-medium text-red">{result.error}</span>
                  ) : (
                    <span className="text-[11px] text-secondary">{t("pages.compress.compressing")}</span>
                  )}
                </div>
                <div className="text-[11px] text-secondary/75 tabular-nums mt-1">
                  {active.w} × {active.h} · {active.type.split("/")[1]?.toUpperCase()}
                </div>
              </div>
            )}

            {/* Mode Segmented Grid */}
            <div>
              <div className="text-[11px] font-semibold text-secondary/80 uppercase tracking-wider mb-2">
                {t("pages.compress.compressionMode")}
              </div>
              <div className="p-1 rounded-[14px] bg-[#f5f5f7] dark:bg-white/[0.07] grid grid-cols-2 gap-1">
                {MODES.map((m) => {
                  const selected = mode === m.key;
                  return (
                    <button
                      key={m.key}
                      type="button"
                      onClick={() => {
                        setMode(m.key);
                        if (m.key !== "quality") setQuality(m.defaultQ);
                      }}
                      className={cn(
                        "emil-press py-2 px-2.5 rounded-[10px] text-[12.5px] font-medium transition-[background-color,color,box-shadow] duration-150 truncate",
                        selected
                          ? "bg-white dark:bg-[#2c2c2e] text-primary shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                          : "text-secondary hover:text-primary"
                      )}
                    >
                      {t(m.labelKey)}
                    </button>
                  );
                })}
              </div>
              {isLossless && (
                <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-2 flex items-start gap-1.5 leading-snug">
                  <AlertTriangle size={12} className="shrink-0 mt-0.5" />
                  <span>{t("pages.compress.modeLosslessNote")}</span>
                </p>
              )}
            </div>

            {/* Quality Slider */}
            {mode === "quality" && (
              <div>
                <div className="flex justify-between items-center text-[12px] mb-2">
                  <span className="font-medium text-secondary">{t("pages.convert.quality")}</span>
                  <span className="font-semibold tabular-nums text-primary">
                    {quality}%
                  </span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={quality}
                  onChange={(e) => setQuality(+e.target.value)}
                  className="w-full accent-[#1d1d1f] dark:accent-white h-1.5 bg-[#e5e5ea] dark:bg-white/15 rounded-full"
                />
              </div>
            )}

            {/* Target Size */}
            {mode === "target" && (
              <div>
                <div className="text-[11px] font-semibold text-secondary/80 uppercase tracking-wider mb-2">
                  {t("pages.compress.targetSizeLabel")}
                </div>
                <div className="grid grid-cols-3 gap-1.5 mb-2">
                  {SIZE_PRESETS.map((p) => {
                    const selected = targetKB === p.value && !customTargetKB;
                    return (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => {
                          setTargetKB(p.value);
                          if (p.value > 0) setCustomTargetKB("");
                        }}
                        className={cn(
                          "emil-press py-1.5 rounded-[10px] text-[12px] font-medium tabular-nums transition-colors duration-150",
                          selected
                            ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                            : "bg-[#f5f5f7] dark:bg-white/[0.07] text-secondary hover:text-primary"
                        )}
                      >
                        {p.value === 0 ? (isZh ? "自定义" : "Custom") : p.label}
                      </button>
                    );
                  })}
                </div>
                {(customTargetKB || targetKB === 0) && (
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      value={customTargetKB}
                      onChange={(e) => setCustomTargetKB(e.target.value)}
                      placeholder="KB"
                      className="flex-1 h-9 px-3 text-[13px] tabular-nums bg-[#f5f5f7] dark:bg-white/[0.07] rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#0071e3]/30"
                    />
                    <span className="text-xs text-secondary">KB</span>
                  </div>
                )}
              </div>
            )}

            {/* Output Format */}
            <div>
              <div className="text-[11px] font-semibold text-secondary/80 uppercase tracking-wider mb-2">
                {t("pages.compress.outputFormat")}
              </div>
              {formatSelector}
            </div>

            {/* Optional Resize (collapsed by default to keep UI fast & clean) */}
            <div className="border-t border-border-default/60 pt-4">
              <button
                type="button"
                onClick={() => setShowResizeDesktop(!showResizeDesktop)}
                className="w-full flex items-center justify-between text-[12px] font-medium text-secondary hover:text-primary transition-colors"
              >
                <span>
                  {t("pages.compress.resizeWhileCompressing")}
                  {(resizeW || resizeH) && (
                    <span className="ml-1.5 text-[#0071e3] dark:text-[#2997ff] tabular-nums">
                      ({resizeW || "auto"}×{resizeH || "auto"})
                    </span>
                  )}
                </span>
                {showResizeDesktop ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
              {showResizeDesktop && <div className="mt-3">{resizeControls}</div>}
            </div>
          </div>

          {/* Desktop Action Footer */}
          {active && (
            <div className="p-3.5 border-t border-border-default/60 bg-bg-base shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={downloadOne}
                  disabled={!hasValidResult}
                  className="emil-press flex-1 h-10 bg-[#1d1d1f] hover:bg-black dark:bg-white dark:hover:bg-white/90 disabled:opacity-35 text-white dark:text-[#1d1d1f] font-medium text-[13px] rounded-full flex items-center justify-center gap-1.5 transition-colors duration-150"
                >
                  <Download size={15} />
                  {t("pages.compress.download")}
                </button>
                {images.length > 1 && (
                  <button
                    type="button"
                    onClick={downloadAll}
                    disabled={isProc}
                    className="emil-press h-10 px-3.5 bg-[#f5f5f7] dark:bg-white/[0.08] hover:bg-[#ebebf0] dark:hover:bg-white/[0.14] text-primary font-medium text-[12.5px] rounded-full flex items-center justify-center gap-1.5 transition-colors duration-150"
                  >
                    <Archive size={14} />
                    {queueProgress || "ZIP"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={clearAll}
                  aria-label={t("pages.compress.clear")}
                  className="emil-press w-10 h-10 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] hover:bg-[#ebebf0] dark:hover:bg-white/[0.14] text-secondary hover:text-primary flex items-center justify-center shrink-0 transition-colors duration-150"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          )}
        </aside>

        {/* ==============================================================
            MAIN CANVAS / EMPTY UPLOAD STATE
        ============================================================== */}
        <div className="flex-1 flex flex-col min-h-0 bg-bg-base overflow-hidden relative">
          {dragOver && (
            <div className="absolute inset-0 z-50 bg-[#0071e3]/10 backdrop-blur-[2px] flex items-center justify-center pointer-events-none">
              <div className="bg-bg-surface rounded-[20px] shadow-[0_12px_32px_rgba(0,0,0,0.12)] px-8 py-6 flex flex-col items-center gap-2.5">
                <Upload size={28} className="text-[#0071e3]" />
                <span className="text-[14px] font-semibold text-primary">
                  {t("pages.compress.dropHere")}
                </span>
              </div>
            </div>
          )}

          {active ? (
            <div className="flex-1 flex flex-col min-h-0">
              {/* Mobile Top Status Strip (fixed height, zero shift on re-compress) */}
              <div className="md:hidden px-3 h-11 border-b border-border-default/60 flex items-center justify-between bg-bg-base shrink-0">
                <div className={cn("flex items-center gap-2 min-w-0 transition-opacity duration-150", isProc && "opacity-50")}>
                  <span className="text-[12.5px] text-secondary tabular-nums truncate">
                    {fmt(active.size)}
                    {hasValidResult ? ` → ${fmt(result!.compressedSize)}` : ""}
                  </span>
                  {hasValidResult && (
                    <span
                      className={cn(
                        "text-[11.5px] font-semibold tabular-nums shrink-0",
                        deltaPct >= 0
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-amber-600 dark:text-amber-400"
                      )}
                    >
                      {deltaPct >= 0 ? `-${deltaPct}%` : `+${Math.abs(deltaPct)}%`}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    aria-label={isZh ? "添加图片" : "Add images"}
                    className="emil-press p-1.5 rounded-full text-secondary hover:text-primary"
                  >
                    <Plus size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={clearAll}
                    aria-label={t("pages.compress.clear")}
                    className="emil-press p-1.5 rounded-full text-secondary hover:text-primary"
                  >
                    <Trash2 size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowArticle(true)}
                    aria-label={t("pages.compress.help")}
                    className="emil-press p-1.5 rounded-full text-secondary hover:text-primary"
                  >
                    <HelpCircle size={16} />
                  </button>
                </div>
              </div>

              {/* Preview Compare Canvas (with floating quality slider on mobile so dock NEVER jumps) */}
              <div className="flex-1 min-h-0 w-full relative">
                <ImageCompareViewer
                  compactMobile
                  originalUrl={active.url}
                  processedUrl={hasValidResult ? result!.url : active.url}
                  originalLabel={t("pages.compress.original")}
                  originalSize={`${active.w}×${active.h} · ${fmt(active.size)}`}
                  processedLabel={t("pages.compress.compressed")}
                  processedSize={
                    hasValidResult
                      ? `${result!.w}×${result!.h} · ${fmt(result!.compressedSize)}`
                      : t("pages.compress.compressing")
                  }
                  fileName={active.name}
                  fileExtension={active.name.split(".").pop()}
                  processedExtension={getExtFromMime(result?.mime, active.type)}
                  processedInfo={
                    hasValidResult
                      ? `${fmt(result!.compressedSize)} · ${deltaPct >= 0 ? `-${deltaPct}%` : `+${Math.abs(deltaPct)}%`}`
                      : undefined
                  }
                  dimensions={`${active.w} × ${active.h}`}
                  fileSize={fmt(active.size)}
                  className="h-full w-full"
                  onDownload={downloadOne}
                />

                {/* Solid high-contrast floating contextual bar on mobile — crisp & readable */}
                {mode === "quality" && (
                  <div className="md:hidden absolute bottom-3 left-3 right-3 z-20 px-3.5 py-2 rounded-full bg-white dark:bg-[#242426] ring-1 ring-black/12 dark:ring-white/15 shadow-[0_4px_16px_rgba(0,0,0,0.14)] flex items-center gap-3">
                    <span className="text-[12px] font-medium text-[#1d1d1f] dark:text-white/90 shrink-0">
                      {t("pages.convert.quality")}
                    </span>
                    <input
                      type="range"
                      min="1"
                      max="100"
                      value={quality}
                      onChange={(e) => setQuality(+e.target.value)}
                      className="flex-1 accent-[#1d1d1f] dark:accent-white h-1.5 bg-black/15 dark:bg-white/20 rounded-full"
                    />
                    <span className="text-[12px] font-semibold tabular-nums text-[#1d1d1f] dark:text-white w-9 text-right">
                      {quality}%
                    </span>
                  </div>
                )}

                {mode === "target" && (
                  <div className="md:hidden absolute bottom-3 left-3 right-3 z-20 p-1.5 rounded-full bg-white dark:bg-[#242426] ring-1 ring-black/12 dark:ring-white/15 shadow-[0_4px_16px_rgba(0,0,0,0.14)] flex items-center gap-1 overflow-x-auto scrollbar-hide">
                    {SIZE_PRESETS.filter((p) => p.value > 0).map((p) => {
                      const selected = targetKB === p.value && !customTargetKB;
                      return (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() => {
                            setTargetKB(p.value);
                            setCustomTargetKB("");
                          }}
                          className={cn(
                            "emil-press shrink-0 h-7 px-2.5 rounded-full text-[12px] font-medium tabular-nums transition-colors",
                            selected
                              ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                              : "text-[#3a3a3c] dark:text-white/80 hover:bg-black/5"
                          )}
                        >
                          {p.label.replace(" ", "")}
                        </button>
                      );
                    })}
                    <input
                      type="number"
                      min="1"
                      value={customTargetKB}
                      onChange={(e) => setCustomTargetKB(e.target.value)}
                      placeholder={isZh ? "自定义KB" : "KB"}
                      className="w-20 shrink-0 h-7 px-2.5 text-[12px] font-medium tabular-nums bg-[#ececf0] dark:bg-white/12 rounded-full text-[#1d1d1f] dark:text-white placeholder:text-[#636366] dark:placeholder:text-white/50 focus:outline-none focus:ring-1 focus:ring-[#1d1d1f]"
                    />
                  </div>
                )}
              </div>

              {/* ==========================================================
                  MOBILE CALM MONOCHROME DOCK — Fixed height, zero jitter
              ========================================================== */}
              <div className="md:hidden shrink-0 bg-bg-base border-t border-black/[0.06] dark:border-white/[0.08] px-3.5 pt-2.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] space-y-2.5">
                {/* Multi-image mini filmstrip (padded so left ring & top-right X never clip) */}
                {images.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide px-1 pt-1.5 pb-1">
                    {images.map((img, i) => (
                      <div key={img.id} className="relative shrink-0">
                        <button
                          type="button"
                          onClick={() => setActiveIdx(i)}
                          className={cn(
                            "w-9 h-9 rounded-[9px] overflow-hidden block transition-opacity",
                            i === activeIdx
                              ? "ring-2 ring-[#1d1d1f] dark:ring-white opacity-100"
                              : "opacity-50"
                          )}
                        >
                          <img src={img.url} className="w-full h-full object-cover" alt="" />
                        </button>
                        {i === activeIdx && (
                          <button
                            type="button"
                            onClick={() => removeImg(img.id)}
                            aria-label={isZh ? "移除图片" : "Remove image"}
                            className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#1d1d1f] dark:bg-white text-white dark:text-[#1d1d1f] flex items-center justify-center shadow-sm"
                          >
                            <X size={9} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Row 1: Calm Neutral Filter Chips (never triggers layout shift or surprise modal) */}
                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
                  {MODES.map((m) => {
                    const selected = mode === m.key;
                    return (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => {
                          setMode(m.key);
                          if (m.key !== "quality") setQuality(m.defaultQ);
                        }}
                        className={cn(
                          "emil-press shrink-0 h-8 px-3 rounded-full text-[12.5px] font-medium inline-flex items-center gap-1 transition-colors duration-150",
                          selected
                            ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                            : "bg-[#f5f5f7] dark:bg-white/[0.07] text-secondary"
                        )}
                      >
                        {selected && <Check size={12} strokeWidth={2.5} />}
                        <span>{t(m.labelKey)}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Row 2: Neutral Tonal Buttons + Crisp Ink Download CTA */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMobileSheetOpen(true)}
                    className="emil-press h-11 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-primary text-[13px] font-medium flex items-center gap-1.5 shrink-0"
                  >
                    <SlidersHorizontal size={15} className="text-secondary" />
                    <span className="tabular-nums">
                      {activeFormatLabel}
                      {mode === "target" ? ` · ${customTargetKB || targetKB}KB` : ""}
                    </span>
                    {(resizeW || resizeH) && (
                      <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                    )}
                  </button>

                  {images.length > 1 && (
                    <button
                      type="button"
                      onClick={downloadAll}
                      disabled={isProc}
                      className="emil-press h-11 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-primary text-[13px] font-medium flex items-center gap-1.5 shrink-0"
                    >
                      <Archive size={15} className="text-secondary" />
                      <span>{queueProgress || "ZIP"}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={downloadOne}
                    disabled={!hasValidResult}
                    className="emil-press flex-1 h-11 rounded-full bg-[#1d1d1f] hover:bg-black dark:bg-white dark:hover:bg-white/90 disabled:opacity-35 text-white dark:text-[#1d1d1f] text-[13.5px] font-medium flex items-center justify-center gap-1.5"
                  >
                    <Download size={16} />
                    <span>{t("pages.compress.download")}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* ==========================================================
                CLEAN EMPTY STATE — Focused upload, zero filler text wall
            ========================================================== */
            <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
              <div className="w-full max-w-lg">
                <div className="text-center mb-6">
                  <h2 className="text-[22px] sm:text-[26px] font-semibold text-primary tracking-[-0.025em] leading-tight">
                    {t("tools.compressImage", isZh ? "图片压缩" : "Compress Image")}
                  </h2>
                  <p className="text-[13.5px] text-secondary mt-1.5 leading-relaxed">
                    {isZh
                      ? "批量减小 JPG / PNG / WebP 体积，支持指定 KB 大小 · 本地不上传"
                      : "Batch compress JPG, PNG & WebP with custom quality or target KB · Local only"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="emil-press w-full rounded-[24px] bg-[#f5f5f7] dark:bg-white/[0.05] hover:bg-[#ededf2] dark:hover:bg-white/[0.08] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] py-14 sm:py-16 px-6 flex flex-col items-center justify-center text-center transition-colors duration-150 group"
                >
                  <div className="w-12 h-12 rounded-[14px] bg-[#1d1d1f]/8 dark:bg-white/10 text-primary flex items-center justify-center mb-4 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-0.5">
                    <Upload size={22} strokeWidth={1.85} />
                  </div>
                  <div className="text-[16px] font-semibold text-primary tracking-[-0.015em] mb-1">
                    {t("pages.compress.dropHere")}
                  </div>
                  <div className="text-[12.5px] text-secondary">
                    {t("pages.compress.uploadHint")}
                  </div>
                </button>
                <div className="mt-4 flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => setShowArticle(true)}
                    className="inline-flex items-center gap-1 text-[12.5px] text-secondary hover:text-primary transition-colors"
                  >
                    <HelpCircle size={13} />
                    <span>{t("pages.compress.help")}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ==============================================================
          MOBILE BOTTOM SHEET — Format, Target KB & Resize on demand
      ============================================================== */}
      {mobileSheetOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => setMobileSheetOpen(false)}
          />
          <div className="relative bg-bg-base rounded-t-[24px] px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[0_-12px_40px_rgba(0,0,0,0.18)] space-y-5 max-h-[80vh] overflow-y-auto">
            <div className="w-9 h-1 rounded-full bg-border-strong/50 mx-auto" />
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold text-primary">
                {isZh ? "输出设置" : "Export Settings"}
              </span>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="emil-press text-[13px] font-semibold text-primary"
              >
                {isZh ? "完成" : "Done"}
              </button>
            </div>

            <div>
              <div className="text-[11px] font-semibold text-secondary/80 uppercase tracking-wider mb-2">
                {t("pages.compress.outputFormat")}
              </div>
              {formatSelector}
            </div>

            <div>
              <div className="text-[11px] font-semibold text-secondary/80 uppercase tracking-wider mb-2">
                {t("pages.compress.resizeWhileCompressing")}
              </div>
              {resizeControls}
            </div>
          </div>
        </div>
      )}

      {showArticle && (
        <ToolArticleDialog
          open={showArticle}
          onClose={() => setShowArticle(false)}
          toolKey="compress"
        />
      )}
    </>
  );
}
