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
  HelpCircle,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  Check,
} from "lucide-react";
import { ToolArticleDialog } from "@/components/ToolArticleDialog";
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

interface ResizeResult {
  id: string;
  blob: Blob;
  mime?: string;
  url: string;
  w: number;
  h: number;
  size: number;
}

type ResizeMethod = "percentage" | "exact" | "longEdge" | "shortEdge" | "fitInside" | "fill";
type OutputFormat = "auto" | "image/jpeg" | "image/png" | "image/webp" | "image/avif";
type ResizeAlgorithm = "Pica" | "Bicubic" | "Bilinear" | "Nearest";
type BgColor = "transparent" | "white" | "black";

const METHODS: { key: ResizeMethod; labelKey: string }[] = [
  { key: "percentage", labelKey: "pages.resize.methodPercentage" },
  { key: "exact", labelKey: "pages.resize.methodExact" },
  { key: "longEdge", labelKey: "pages.resize.methodLongEdge" },
  { key: "shortEdge", labelKey: "pages.resize.methodShortEdge" },
  { key: "fitInside", labelKey: "pages.resize.methodFitInside" },
  { key: "fill", labelKey: "pages.resize.methodFill" },
];

const RATIOS = [
  { key: "free", w: 0, h: 0 },
  { key: "1:1", w: 1, h: 1 },
  { key: "4:3", w: 4, h: 3 },
  { key: "16:9", w: 16, h: 9 },
  { key: "3:2", w: 3, h: 2 },
  { key: "9:16", w: 9, h: 16 },
];

const ALGORITHMS: { key: ResizeAlgorithm; labelKey: string }[] = [
  { key: "Pica", labelKey: "pages.resize.algorithmPica" },
  { key: "Bicubic", labelKey: "pages.resize.algorithmBicubic" },
  { key: "Bilinear", labelKey: "pages.resize.algorithmBilinear" },
  { key: "Nearest", labelKey: "pages.resize.algorithmNearest" },
];

const BG_COLORS: { key: BgColor; labelKey: string; value: string }[] = [
  { key: "transparent", labelKey: "pages.resize.fillBgTransparent", value: "" },
  { key: "white", labelKey: "pages.resize.fillBgWhite", value: "#ffffff" },
  { key: "black", labelKey: "pages.resize.fillBgBlack", value: "#000000" },
];

const PRESET_GROUPS = [
  {
    labelKey: "pages.resize.social",
    presets: [
      { labelKey: "pages.resize.igPost", w: 1080, h: 1080 },
      { labelKey: "pages.resize.igStory", w: 1080, h: 1920 },
      { labelKey: "pages.resize.fbPost", w: 1200, h: 630 },
      { labelKey: "pages.resize.ytThumb", w: 1280, h: 720 },
    ],
  },
  {
    labelKey: "pages.resize.avatar",
    presets: [
      { labelKey: "pages.resize.avatarS", w: 256, h: 256 },
      { labelKey: "pages.resize.avatarM", w: 512, h: 512 },
      { labelKey: "pages.resize.avatarL", w: 1024, h: 1024 },
    ],
  },
  {
    labelKey: "pages.resize.wallpaper",
    presets: [
      { labelKey: "pages.resize.hd1080", w: 1920, h: 1080 },
      { labelKey: "pages.resize.hd2k", w: 2560, h: 1440 },
      { labelKey: "pages.resize.hd4k", w: 3840, h: 2160 },
    ],
  },
];

const SPEED_PRESETS = [25, 50, 75, 100, 150, 200];
const EDGE_PRESETS = [800, 1080, 1920, 2560];

const FORMATS: { key: OutputFormat; labelKey: string; shortLabel: string; ext: string }[] = [
  { key: "auto", labelKey: "pages.compress.formatAuto", shortLabel: "Auto", ext: "" },
  { key: "image/webp", labelKey: "pages.compress.formatWebP", shortLabel: "WebP", ext: "webp" },
  { key: "image/jpeg", labelKey: "pages.compress.formatJPEG", shortLabel: "JPG", ext: "jpg" },
  { key: "image/png", labelKey: "pages.compress.formatPNG", shortLabel: "PNG", ext: "png" },
  { key: "image/avif", labelKey: "pages.compress.formatAVIF", shortLabel: "AVIF", ext: "avif" },
];

const fmt = (b: number) =>
  b > 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b > 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`;

function calcOut(
  w: number,
  h: number,
  method: ResizeMethod,
  v1: number,
  v2: number,
  lock: boolean,
  preventUp: boolean,
  ratio?: { w: number; h: number }
) {
  let ow = w;
  let oh = h;
  switch (method) {
    case "percentage": {
      const s = v1 / 100;
      ow = Math.round(w * s);
      oh = Math.round(h * s);
      break;
    }
    case "exact":
      if (ratio && ratio.w > 0 && ratio.h > 0) {
        ow = v1 || w;
        oh = Math.round(ow * (ratio.h / ratio.w));
      } else if (lock) {
        ow = v1 || w;
        oh = Math.round(h * (ow / w));
      } else {
        ow = v1 || w;
        oh = v2 || h;
      }
      break;
    case "longEdge":
      if (w >= h) {
        ow = v1;
        oh = Math.round(h * (v1 / w));
      } else {
        oh = v1;
        ow = Math.round(w * (v1 / h));
      }
      break;
    case "shortEdge":
      if (w <= h) {
        ow = v1;
        oh = Math.round(h * (v1 / w));
      } else {
        oh = v1;
        ow = Math.round(w * (v1 / h));
      }
      break;
    case "fitInside":
    case "fill":
      ow = v1 || w;
      oh = v2 || h;
      break;
  }

  if (preventUp && method !== "fitInside" && method !== "fill" && (ow > w || oh > h)) {
    const scale = Math.min(w / ow, h / oh, 1);
    ow = Math.round(ow * scale);
    oh = Math.round(oh * scale);
  }
  return { ow: Math.max(1, ow), oh: Math.max(1, oh) };
}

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

export default function ResizePage() {
  const { t, i18n } = useTranslation();
  const isZh = (i18n.language || "").startsWith("zh");
  const fileRef = useRef<HTMLInputElement>(null);

  const [images, setImgs] = useState<ImageFile[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [method, setMethod] = useState<ResizeMethod>("percentage");
  const [pct, setPct] = useState(80);
  const [exactW, setExactW] = useState("");
  const [exactH, setExactH] = useState("");
  const [lockRatio, setLockRatio] = useState(true);
  const [ratio, setRatio] = useState(RATIOS[0]);
  const [format, setFormat] = useState<OutputFormat>("auto");
  const [quality, setQuality] = useState(92);
  const [algorithm, setAlgorithm] = useState<ResizeAlgorithm>("Pica");
  const [bgColor, setBgColor] = useState<BgColor>("transparent");
  const [preventUp, setPreventUp] = useState(true);

  const [showPresetsDesktop, setShowPresetsDesktop] = useState(false);
  const [showAdvancedDesktop, setShowAdvancedDesktop] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const [results, setResults] = useState<Map<string, ResizeResult>>(new Map());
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

  const effectiveRatio = ratio.w > 0 ? ratio : undefined;
  const actualOut = active
    ? calcOut(
        active.w,
        active.h,
        method,
        method === "percentage"
          ? pct
          : Number(exactW) ||
            (method === "longEdge"
              ? Math.max(active.w, active.h)
              : method === "shortEdge"
                ? Math.min(active.w, active.h)
                : active.w),
        Number(exactH) || active.h,
        lockRatio,
        preventUp,
        effectiveRatio
      )
    : { ow: 0, oh: 0 };

  const scalePct = active ? Math.round((actualOut.ow / active.w) * 100) : 0;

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

  const resizeOne = useCallback(
    async (img: ImageFile) => {
      setProcessing((p) => new Set(p).add(img.id));
      const seq = (perImageSeqRef.current.get(img.id) || 0) + 1;
      perImageSeqRef.current.set(img.id, seq);
      const effRatio = ratio.w > 0 ? ratio : undefined;
      const { ow, oh } = calcOut(
        img.w,
        img.h,
        method,
        method === "percentage"
          ? pct
          : Number(exactW) ||
            (method === "longEdge"
              ? Math.max(img.w, img.h)
              : method === "shortEdge"
                ? Math.min(img.w, img.h)
                : img.w),
        Number(exactH) || img.h,
        lockRatio,
        preventUp,
        effRatio
      );
      const tf = format === "auto" ? img.type : format;
      const taskId = `${img.id}_${Date.now()}`;
      const WORKER_TIMEOUT = 30000;

      const worker = new Worker(new URL("../workers/resize.worker.ts", import.meta.url), {
        type: "module",
      });

      return new Promise<ResizeResult>((resolve) => {
        let settled = false;

        const abort = () => {
          if (settled) return;
          settled = true;
          clearTimeout(timeout);
          resolve({ id: img.id, blob: new Blob(), url: "", w: ow, h: oh, size: 0 });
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

        const finish = (r: ResizeResult) => {
          if (settled) return;
          settled = true;
          cleanup();
          if (seq !== perImageSeqRef.current.get(img.id)) {
            if (r.url) URL.revokeObjectURL(r.url);
            resolve(r);
            return;
          }
          if (r.url && r.blob.size > 0) {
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
          finish({ id: img.id, blob: new Blob(), url: "", w: ow, h: oh, size: 0 });
        }, WORKER_TIMEOUT);

        const onError = () => {
          finish({ id: img.id, blob: new Blob(), url: "", w: ow, h: oh, size: 0 });
        };

        function handler(e: MessageEvent) {
          const d = e.data;
          if (d.id !== taskId) return;
          if (!d.success) {
            finish({ id: img.id, blob: new Blob(), url: "", w: ow, h: oh, size: 0 });
            return;
          }
          const blob = d.blob || new Blob();
          finish({
            id: img.id,
            blob,
            mime: d.mime || blob.type,
            url: blob.size > 0 ? URL.createObjectURL(blob) : "",
            w: d.w || ow,
            h: d.h || oh,
            size: blob.size,
          });
        }

        worker.addEventListener("message", handler);
        worker.addEventListener("error", onError);
        worker.postMessage({
          id: taskId,
          file: img.file,
          newW: ow,
          newH: oh,
          format: tf,
          quality: quality / 100,
          algorithm,
          mode: method === "fill" || method === "fitInside" ? method : undefined,
          bgColor:
            method === "fitInside" || method === "fill"
              ? BG_COLORS.find((b) => b.key === bgColor)?.value
              : undefined,
        });
      });
    },
    [method, pct, exactW, exactH, lockRatio, format, quality, algorithm, bgColor, preventUp, ratio]
  );

  const lastKey = useRef("");
  useEffect(() => {
    if (!active) return;
    const key = `${active.id}|${method}|${pct}|${exactW}|${exactH}|${lockRatio}|${preventUp}|${format}|${quality}|${algorithm}|${bgColor}|${ratio.key}`;
    if (results.has(active.id) && key === lastKey.current) return;
    lastKey.current = key;
    const timer = setTimeout(() => resizeOne(active), 260);
    return () => clearTimeout(timer);
  }, [active?.id, method, pct, exactW, exactH, lockRatio, preventUp, format, quality, algorithm, bgColor, ratio.key]);

  const getExtFromMime = (mime?: string, fallbackType?: string) => {
    const m = mime || (format === "auto" ? fallbackType : format);
    if (m === "image/jpeg") return "jpg";
    if (m === "image/png") return "png";
    if (m === "image/avif") return "avif";
    return "webp";
  };

  const downloadOne = () => {
    if (!result || !active || !result.blob.size) return;
    const ext = getExtFromMime(result.mime, active.type);
    saveAs(result.blob, `${active.name.replace(/\.[^.]+$/, "")}_resized.${ext}`);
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
      (img) => resizeOne(img),
      (done, total) => setQueueProgress(`${done}/${total}`)
    );
    all.forEach((r, i) => {
      if (!r || !r.blob.size) return;
      const img = images[i];
      const ext = getExtFromMime(r.mime, img.type);
      zip.file(`${img.name.replace(/\.[^.]+$/, "")}_resized.${ext}`, r.blob);
    });
    const blob = await zip.generateAsync({ type: "blob" });
    setQueueProgress("");
    saveAs(blob, "resized_images.zip");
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

  const applyPreset = (w: number, h: number) => {
    setMethod("exact");
    setExactW(String(w));
    setExactH(String(h));
    setLockRatio(false);
    setPreventUp(false);
    setRatio(RATIOS[0]);
  };

  const handlePctPreset = (v: number) => {
    setPct(v);
    if (v > 100 && preventUp) setPreventUp(false);
  };

  const isProc = processing.size > 0;
  const hasValidResult = Boolean(result && result.blob.size > 0);
  const activeFormatLabel =
    format === "auto"
      ? t("pages.compress.formatAuto")
      : FORMATS.find((f) => f.key === format)?.shortLabel || "Auto";

  const formatSelector = (
    <div className="p-1 rounded-[12px] bg-[#f5f5f7] dark:bg-white/[0.07] grid grid-cols-5 gap-0.5">
      {FORMATS.map((f) => {
        const selected = format === f.key;
        return (
          <button
            key={f.key}
            type="button"
            onClick={() => setFormat(f.key)}
            className={cn(
              "emil-press py-1.5 rounded-[9px] text-[12px] font-medium transition-[background-color,color,box-shadow] duration-150",
              selected
                ? "bg-white dark:bg-[#2c2c2e] text-primary shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                : "text-secondary hover:text-primary"
            )}
          >
            {f.key === "auto" ? t(f.labelKey) : f.shortLabel}
          </button>
        );
      })}
    </div>
  );

  const presetsContent = (
    <div className="space-y-3">
      {PRESET_GROUPS.map((g) => (
        <div key={g.labelKey}>
          <div className="text-[10.5px] font-medium text-secondary/75 mb-1.5">{t(g.labelKey)}</div>
          <div className="flex flex-wrap gap-1.5">
            {g.presets.map((p) => (
              <button
                key={p.labelKey}
                type="button"
                onClick={() => {
                  applyPreset(p.w, p.h);
                  setMobileSheetOpen(false);
                }}
                className="emil-press px-2.5 py-1 rounded-[9px] bg-[#f5f5f7] dark:bg-white/[0.07] hover:bg-[#ebebf0] dark:hover:bg-white/[0.12] text-[11.5px] text-primary font-medium tabular-nums transition-colors"
              >
                {t(p.labelKey)}
                <span className="text-secondary/70 ml-1 text-[10.5px]">
                  {p.w}×{p.h}
                </span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const advancedContent = (
    <div className="space-y-4">
      <div>
        <div className="text-[11px] font-semibold text-secondary/80 uppercase tracking-wider mb-2">
          {t("pages.compress.outputFormat")}
        </div>
        {formatSelector}
      </div>

      <div>
        <div className="flex justify-between items-center text-[12px] mb-1.5">
          <span className="font-medium text-secondary">{t("pages.resize.quality")}</span>
          <span className="font-semibold tabular-nums text-primary">{quality}%</span>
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

      <div>
        <div className="text-[11px] font-semibold text-secondary/80 uppercase tracking-wider mb-2">
          {t("pages.resize.algorithm")}
        </div>
        <div className="p-1 rounded-[12px] bg-[#f5f5f7] dark:bg-white/[0.07] grid grid-cols-2 gap-1">
          {ALGORITHMS.map((a) => (
            <button
              key={a.key}
              type="button"
              onClick={() => setAlgorithm(a.key)}
              className={cn(
                "emil-press py-1.5 rounded-[9px] text-[12px] font-medium transition-[background-color,color,box-shadow] duration-150",
                algorithm === a.key
                  ? "bg-white dark:bg-[#2c2c2e] text-primary shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                  : "text-secondary hover:text-primary"
              )}
            >
              {t(a.labelKey)}
            </button>
          ))}
        </div>
      </div>

      {method === "fitInside" && (
        <div>
          <div className="text-[11px] font-semibold text-secondary/80 uppercase tracking-wider mb-2">
            {t("pages.resize.fillBgColor")}
          </div>
          <div className="p-1 rounded-[12px] bg-[#f5f5f7] dark:bg-white/[0.07] grid grid-cols-3 gap-1">
            {BG_COLORS.map((b) => (
              <button
                key={b.key}
                type="button"
                onClick={() => setBgColor(b.key)}
                className={cn(
                  "emil-press py-1.5 rounded-[9px] text-[12px] font-medium transition-colors",
                  bgColor === b.key
                    ? "bg-white dark:bg-[#2c2c2e] text-primary shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                    : "text-secondary hover:text-primary"
                )}
              >
                {t(b.labelKey)}
              </button>
            ))}
          </div>
        </div>
      )}

      <label className="flex items-center gap-2 text-[12.5px] text-secondary cursor-pointer select-none">
        <input
          type="checkbox"
          checked={preventUp}
          onChange={(e) => setPreventUp(e.target.checked)}
          className="rounded accent-[#1d1d1f] dark:accent-white"
        />
        <span>{t("pages.resize.preventUpscaling")}</span>
      </label>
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
            DESKTOP INSPECTOR SIDEBAR — Clean Apple macOS Utility Panel
        ============================================================== */}
        <aside className="hidden md:flex flex-col w-[296px] lg:w-[312px] shrink-0 bg-bg-base border-r border-border-default/60 z-10">
          <div className="px-4 h-12 border-b border-border-default/60 shrink-0 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-semibold text-primary tracking-[-0.01em]">
                {t("tools.resizeImage", isZh ? "图片缩放" : "Resize")}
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
                title={t("pages.resize.help")}
                className="emil-press p-1.5 rounded-full text-secondary hover:text-primary hover:bg-[#f5f5f7] dark:hover:bg-white/[0.08] transition-colors"
              >
                <HelpCircle size={15} />
              </button>
            </div>
          </div>

          {images.length > 1 && (
            <div className="border-b border-border-default/60 overflow-x-auto scrollbar-hide shrink-0">
              <div className="flex gap-2 px-3 py-2.5">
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
                      className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#1d1d1f] text-white rounded-full flex items-center justify-center z-10"
                    >
                      <X size={9} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-5">
            {/* Compact Output Summary */}
            {active && (
              <div className="rounded-[14px] bg-[#f5f5f7] dark:bg-white/[0.06] px-3.5 py-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[12px] text-secondary tabular-nums truncate">
                    {active.w}×{active.h} → {actualOut.ow}×{actualOut.oh}
                  </span>
                  <span className="text-[13px] font-semibold tabular-nums text-primary shrink-0">
                    {scalePct}%
                  </span>
                </div>
                <div className="text-[11px] text-secondary/75 tabular-nums mt-1">
                  {fmt(active.size)}
                  {hasValidResult ? ` → ${fmt(result!.size)}` : ""} ·{" "}
                  {getExtFromMime(result?.mime, active.type).toUpperCase()}
                </div>
              </div>
            )}

            {/* Mode 2x3 Segmented Grid */}
            <div>
              <div className="text-[11px] font-semibold text-secondary/80 uppercase tracking-wider mb-2">
                {t("pages.resize.method")}
              </div>
              <div className="p-1 rounded-[14px] bg-[#f5f5f7] dark:bg-white/[0.07] grid grid-cols-2 gap-1">
                {METHODS.map((m) => (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setMethod(m.key)}
                    className={cn(
                      "emil-press py-2 px-2.5 rounded-[10px] text-[12.5px] font-medium transition-[background-color,color,box-shadow] duration-150 truncate",
                      method === m.key
                        ? "bg-white dark:bg-[#2c2c2e] text-primary shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                        : "text-secondary hover:text-primary"
                    )}
                  >
                    {t(m.labelKey)}
                  </button>
                ))}
              </div>
            </div>

            {/* Percentage Controls */}
            {method === "percentage" && (
              <div className="space-y-2.5">
                <div className="flex justify-between items-center text-[12px]">
                  <span className="font-medium text-secondary">{t("pages.resize.scale")}</span>
                  <span className="font-semibold tabular-nums text-primary">{pct}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="200"
                  value={pct}
                  onChange={(e) => handlePctPreset(+e.target.value)}
                  className="w-full accent-[#1d1d1f] dark:accent-white h-1.5 bg-[#e5e5ea] dark:bg-white/15 rounded-full"
                />
                <div className="grid grid-cols-6 gap-1">
                  {SPEED_PRESETS.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => handlePctPreset(v)}
                      className={cn(
                        "emil-press py-1.5 rounded-[8px] text-[11px] font-medium tabular-nums transition-colors",
                        pct === v
                          ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                          : "bg-[#f5f5f7] dark:bg-white/[0.07] text-secondary hover:text-primary"
                      )}
                    >
                      {v}%
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Long / Short Edge Controls */}
            {(method === "longEdge" || method === "shortEdge") && (
              <div className="space-y-2.5">
                <div className="text-[11px] font-semibold text-secondary/80 uppercase tracking-wider">
                  {method === "longEdge" ? t("pages.resize.methodLongEdge") : t("pages.resize.methodShortEdge")}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="10000"
                    value={exactW}
                    onChange={(e) => setExactW(e.target.value)}
                    placeholder={
                      active
                        ? String(method === "longEdge" ? Math.max(active.w, active.h) : Math.min(active.w, active.h))
                        : "1920"
                    }
                    className="flex-1 h-9 px-3 text-[13px] tabular-nums bg-[#f5f5f7] dark:bg-white/[0.07] rounded-[10px] text-primary focus:outline-none focus:ring-2 focus:ring-[#1d1d1f]/20"
                  />
                  <span className="text-xs text-secondary">px</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {EDGE_PRESETS.map((px) => (
                    <button
                      key={px}
                      type="button"
                      onClick={() => setExactW(String(px))}
                      className={cn(
                        "emil-press py-1.5 rounded-[8px] text-[11.5px] font-medium tabular-nums transition-colors",
                        Number(exactW) === px
                          ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                          : "bg-[#f5f5f7] dark:bg-white/[0.07] text-secondary hover:text-primary"
                      )}
                    >
                      {px}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Exact / Fit / Fill Dimensions */}
            {(method === "exact" || method === "fitInside" || method === "fill") && (
              <div className="space-y-3">
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min="1"
                    max="10000"
                    value={exactW}
                    onChange={(e) => {
                      const val = e.target.value;
                      setExactW(val);
                      if (lockRatio && active) {
                        const r = effectiveRatio ? effectiveRatio.h / effectiveRatio.w : active.h / active.w;
                        setExactH(val ? String(Math.round(+val * r)) : "");
                      }
                    }}
                    placeholder={active ? String(active.w) : "W"}
                    className="w-0 flex-1 h-9 px-3 text-[13px] tabular-nums bg-[#f5f5f7] dark:bg-white/[0.07] rounded-[10px] text-primary focus:outline-none focus:ring-2 focus:ring-[#1d1d1f]/20"
                  />
                  <span className="text-secondary/50 text-xs shrink-0">×</span>
                  <input
                    type="number"
                    min="1"
                    max="10000"
                    value={exactH}
                    onChange={(e) => {
                      const val = e.target.value;
                      setExactH(val);
                      if (lockRatio && active) {
                        const r = effectiveRatio ? effectiveRatio.w / effectiveRatio.h : active.w / active.h;
                        setExactW(val ? String(Math.round(+val * r)) : "");
                      }
                    }}
                    placeholder={active ? String(active.h) : "H"}
                    className="w-0 flex-1 h-9 px-3 text-[13px] tabular-nums bg-[#f5f5f7] dark:bg-white/[0.07] rounded-[10px] text-primary focus:outline-none focus:ring-2 focus:ring-[#1d1d1f]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setLockRatio(!lockRatio)}
                    aria-label={t("pages.resize.aspectRatio")}
                    className={cn(
                      "emil-press w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 transition-colors",
                      lockRatio
                        ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                        : "bg-[#f5f5f7] dark:bg-white/[0.07] text-secondary"
                    )}
                  >
                    {lockRatio ? <Lock size={14} /> : <Unlock size={14} />}
                  </button>
                </div>

                {/* Aspect Ratio Quick Chips */}
                <div className="grid grid-cols-6 gap-1">
                  {RATIOS.map((r) => {
                    const selected = ratio.key === r.key;
                    return (
                      <button
                        key={r.key}
                        type="button"
                        onClick={() => {
                          setRatio(r);
                          if (r.w > 0 && active) {
                            setLockRatio(true);
                            const baseW = Number(exactW) || active.w;
                            setExactW(String(baseW));
                            setExactH(String(Math.round((baseW * r.h) / r.w)));
                          }
                        }}
                        className={cn(
                          "emil-press py-1.5 rounded-[8px] text-[10.5px] font-medium transition-colors",
                          selected
                            ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                            : "bg-[#f5f5f7] dark:bg-white/[0.07] text-secondary hover:text-primary"
                        )}
                      >
                        {r.key === "free" ? (isZh ? "自由" : "Free") : r.key}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Collapsible Presets */}
            <div className="border-t border-border-default/60 pt-4">
              <button
                type="button"
                onClick={() => setShowPresetsDesktop(!showPresetsDesktop)}
                className="w-full flex items-center justify-between text-[12px] font-medium text-secondary hover:text-primary transition-colors"
              >
                <span>{t("pages.resize.presets")}</span>
                {showPresetsDesktop ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
              {showPresetsDesktop && <div className="mt-3">{presetsContent}</div>}
            </div>

            {/* Collapsible Output & Algorithm */}
            <div className="border-t border-border-default/60 pt-4">
              <button
                type="button"
                onClick={() => setShowAdvancedDesktop(!showAdvancedDesktop)}
                className="w-full flex items-center justify-between text-[12px] font-medium text-secondary hover:text-primary transition-colors"
              >
                <span>
                  {isZh ? "格式与算法" : "Format & Quality"}
                  <span className="ml-1.5 text-secondary/60 text-[11px]">
                    ({activeFormatLabel})
                  </span>
                </span>
                {showAdvancedDesktop ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
              {showAdvancedDesktop && <div className="mt-3">{advancedContent}</div>}
            </div>
          </div>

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
                  {t("pages.resize.download")}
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
            <div className="absolute inset-0 z-50 bg-black/10 backdrop-blur-[2px] flex items-center justify-center pointer-events-none">
              <div className="bg-bg-surface rounded-[20px] shadow-[0_12px_32px_rgba(0,0,0,0.12)] px-8 py-6 flex flex-col items-center gap-2.5">
                <Upload size={28} className="text-primary" />
                <span className="text-[14px] font-semibold text-primary">
                  {t("pages.compress.dropHere")}
                </span>
              </div>
            </div>
          )}

          {active ? (
            <div className="flex-1 flex flex-col min-h-0">
              {/* Mobile Top Status Strip (fixed height, zero shift) */}
              <div className="md:hidden px-3 h-11 border-b border-border-default/60 flex items-center justify-between bg-bg-base shrink-0">
                <div
                  className={cn(
                    "flex items-center gap-2 min-w-0 transition-opacity duration-150",
                    isProc && "opacity-50"
                  )}
                >
                  <span className="text-[12.5px] text-secondary tabular-nums truncate">
                    {active.w}×{active.h} → {actualOut.ow}×{actualOut.oh}
                  </span>
                  <span className="text-[11.5px] font-semibold tabular-nums text-primary shrink-0">
                    {scalePct}%
                  </span>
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
                    aria-label={t("pages.resize.help")}
                    className="emil-press p-1.5 rounded-full text-secondary hover:text-primary"
                  >
                    <HelpCircle size={16} />
                  </button>
                </div>
              </div>

              {/* Preview Compare Canvas + Inline Floating Controls on Mobile */}
              <div className="flex-1 min-h-0 w-full relative">
                <ImageCompareViewer
                  compactMobile
                  originalUrl={active.url}
                  processedUrl={hasValidResult ? result!.url : active.url}
                  originalLabel={t("pages.resize.original")}
                  originalSize={`${active.w}×${active.h} · ${fmt(active.size)}`}
                  processedLabel={t("pages.resize.resized")}
                  processedSize={
                    hasValidResult
                      ? `${result!.w}×${result!.h} · ${fmt(result!.size)}`
                      : t("pages.compress.compressing")
                  }
                  fileName={active.name}
                  fileExtension={active.name.split(".").pop()}
                  processedExtension={getExtFromMime(result?.mime, active.type)}
                  processedInfo={
                    hasValidResult ? `${result!.w}×${result!.h} · ${fmt(result!.size)}` : undefined
                  }
                  dimensions={`${active.w} × ${active.h}`}
                  fileSize={fmt(active.size)}
                  className="h-full w-full"
                  onDownload={downloadOne}
                />

                {/* Solid high-contrast floating control bar on mobile — crisp & readable */}
                {method === "percentage" && (
                  <div className="md:hidden absolute bottom-3 left-3 right-3 z-20 p-1.5 rounded-full bg-white dark:bg-[#242426] ring-1 ring-black/12 dark:ring-white/15 shadow-[0_4px_16px_rgba(0,0,0,0.14)] flex items-center gap-1 overflow-x-auto scrollbar-hide">
                    {SPEED_PRESETS.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => handlePctPreset(v)}
                        className={cn(
                          "emil-press flex-1 shrink-0 h-7 px-2 rounded-full text-[12px] font-medium tabular-nums transition-colors",
                          pct === v
                            ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                            : "text-[#3a3a3c] dark:text-white/80"
                        )}
                      >
                        {v}%
                      </button>
                    ))}
                  </div>
                )}

                {(method === "longEdge" || method === "shortEdge") && (
                  <div className="md:hidden absolute bottom-3 left-3 right-3 z-20 p-1.5 rounded-full bg-white dark:bg-[#242426] ring-1 ring-black/12 dark:ring-white/15 shadow-[0_4px_16px_rgba(0,0,0,0.14)] flex items-center gap-1 overflow-x-auto scrollbar-hide">
                    {EDGE_PRESETS.map((px) => (
                      <button
                        key={px}
                        type="button"
                        onClick={() => setExactW(String(px))}
                        className={cn(
                          "emil-press shrink-0 h-7 px-2.5 rounded-full text-[12px] font-medium tabular-nums transition-colors",
                          Number(exactW) === px
                            ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                            : "text-[#3a3a3c] dark:text-white/80"
                        )}
                      >
                        {px}px
                      </button>
                    ))}
                    <input
                      type="number"
                      min="1"
                      value={exactW}
                      onChange={(e) => setExactW(e.target.value)}
                      placeholder="px"
                      className="w-16 shrink-0 h-7 px-2.5 text-[12px] font-medium tabular-nums bg-[#ececf0] dark:bg-white/12 rounded-full text-[#1d1d1f] dark:text-white placeholder:text-[#636366] dark:placeholder:text-white/50 focus:outline-none focus:ring-1 focus:ring-[#1d1d1f]"
                    />
                  </div>
                )}

                {(method === "exact" || method === "fitInside" || method === "fill") && (
                  <div className="md:hidden absolute bottom-3 left-3 right-3 z-20 px-2.5 py-1.5 rounded-full bg-white dark:bg-[#242426] ring-1 ring-black/12 dark:ring-white/15 shadow-[0_4px_16px_rgba(0,0,0,0.14)] flex items-center gap-1.5">
                    <input
                      type="number"
                      min="1"
                      max="10000"
                      value={exactW}
                      onChange={(e) => {
                        const val = e.target.value;
                        setExactW(val);
                        if (lockRatio && active) {
                          setExactH(val ? String(Math.round((+val * active.h) / active.w)) : "");
                        }
                      }}
                      placeholder={String(active.w)}
                      className="w-0 flex-1 h-8 px-3 text-[13px] font-medium tabular-nums bg-[#ececf0] dark:bg-white/12 rounded-full text-[#1d1d1f] dark:text-white placeholder:text-[#636366] dark:placeholder:text-white/50 focus:outline-none focus:ring-1 focus:ring-[#1d1d1f]"
                    />
                    <span className="text-[#636366] dark:text-white/60 text-xs font-medium">×</span>
                    <input
                      type="number"
                      min="1"
                      max="10000"
                      value={exactH}
                      onChange={(e) => {
                        const val = e.target.value;
                        setExactH(val);
                        if (lockRatio && active) {
                          setExactW(val ? String(Math.round((+val * active.w) / active.h)) : "");
                        }
                      }}
                      placeholder={String(active.h)}
                      className="w-0 flex-1 h-8 px-3 text-[13px] font-medium tabular-nums bg-[#ececf0] dark:bg-white/12 rounded-full text-[#1d1d1f] dark:text-white placeholder:text-[#636366] dark:placeholder:text-white/50 focus:outline-none focus:ring-1 focus:ring-[#1d1d1f]"
                    />
                    <button
                      type="button"
                      onClick={() => setLockRatio(!lockRatio)}
                      className={cn(
                        "emil-press w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                        lockRatio
                          ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                          : "bg-[#ececf0] dark:bg-white/12 text-[#3a3a3c] dark:text-white/80"
                      )}
                    >
                      {lockRatio ? <Lock size={13} /> : <Unlock size={13} />}
                    </button>
                  </div>
                )}
              </div>

              {/* ==========================================================
                  MOBILE CALM MONOCHROME DOCK — Fixed height, zero jitter
              ========================================================== */}
              <div className="md:hidden shrink-0 bg-bg-base border-t border-black/[0.06] dark:border-white/[0.08] px-3.5 pt-2.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] space-y-2.5">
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

                {/* Row 1: Monochrome 1-tap Mode Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
                  {METHODS.map((m) => {
                    const selected = method === m.key;
                    return (
                      <button
                        key={m.key}
                        type="button"
                        onClick={() => setMethod(m.key)}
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

                {/* Row 2: Settings Pill + ZIP + Ink Download */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMobileSheetOpen(true)}
                    className="emil-press h-11 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-primary text-[13px] font-medium flex items-center gap-1.5 shrink-0"
                  >
                    <SlidersHorizontal size={15} className="text-secondary" />
                    <span>{activeFormatLabel}</span>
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
                    <span>{t("pages.resize.download")}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* ==========================================================
                CLEAN EMPTY STATE — Identical standard to CompressPage
            ========================================================== */
            <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
              <div className="w-full max-w-lg">
                <div className="text-center mb-6">
                  <h2 className="text-[22px] sm:text-[26px] font-semibold text-primary tracking-[-0.025em] leading-tight">
                    {t("tools.resizeImage", isZh ? "图片缩放" : "Resize Image")}
                  </h2>
                  <p className="text-[13.5px] text-secondary mt-1.5 leading-relaxed">
                    {isZh
                      ? "按百分比、精确像素、长短边或预设批量改尺寸 · 本地不上传"
                      : "Batch resize by percentage, exact pixels, edge limit, or presets · Local only"}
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
                    <span>{t("pages.resize.help")}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MOBILE BOTTOM SHEET — Presets, Format & Algorithm on demand */}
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
                {isZh ? "预设与导出" : "Presets & Export"}
              </span>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="emil-press text-[13px] font-semibold text-primary"
              >
                {isZh ? "完成" : "Done"}
              </button>
            </div>

            {presetsContent}
            <div className="border-t border-border-default/60 pt-4">{advancedContent}</div>
          </div>
        </div>
      )}

      {showArticle && (
        <ToolArticleDialog
          open={showArticle}
          onClose={() => setShowArticle(false)}
          toolKey="resize"
        />
      )}
    </>
  );
}
