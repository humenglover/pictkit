"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Upload,
  Download,
  X,
  Trash2,
  Archive,
  ChevronDown,
  Undo2,
  Redo2,
  RotateCcw,
  HelpCircle,
  Plus,
  SlidersHorizontal,
  Eye,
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

interface AdjustState {
  brightness: number;
  contrast: number;
  saturation: number;
  exposure: number;
  gamma: number;
  vibrance: number;
  temperature: number;
  tint: number;
  hue: number;
  highlights: number;
  shadows: number;
}

type OutputFormat = "auto" | "image/jpeg" | "image/png" | "image/webp";
type MobileControl =
  | "preset"
  | "brightness"
  | "contrast"
  | "exposure"
  | "highlights"
  | "shadows"
  | "saturation"
  | "vibrance"
  | "temperature"
  | "tint"
  | "hue";

const MAX_FILES = 50;
const PREVIEW_MAX_EDGE = 760;

const DEFAULT_STATE: AdjustState = {
  brightness: 0,
  contrast: 0,
  saturation: 0,
  exposure: 0,
  gamma: 0,
  vibrance: 0,
  temperature: 0,
  tint: 0,
  hue: 0,
  highlights: 0,
  shadows: 0,
};

const PRESETS: { id: string; zh: string; en: string; v: Partial<AdjustState> }[] = [
  { id: "natural", zh: "自然通透", en: "Natural", v: { contrast: 10, saturation: 6, vibrance: 12 } },
  { id: "warm", zh: "暖阳胶片", en: "Warm", v: { temperature: 28, vibrance: 14, contrast: 8 } },
  { id: "cool", zh: "清冷空气", en: "Cool", v: { temperature: -28, saturation: -6, brightness: 4 } },
  { id: "bold", zh: "鲜明浓郁", en: "Vivid", v: { contrast: 32, saturation: 24, vibrance: 18 } },
  { id: "soft", zh: "日系柔和", en: "Soft", v: { contrast: -16, saturation: -14, brightness: 10 } },
  { id: "cinema", zh: "电影质感", en: "Cinema", v: { contrast: 24, saturation: -12, temperature: -8, shadows: -10 } },
  { id: "mono", zh: "黑白纪实", en: "B&W", v: { saturation: -100, contrast: 22 } },
];

const FORMATS: { key: OutputFormat; zh: string; en: string; ext: string }[] = [
  { key: "auto", zh: "原格式", en: "Auto", ext: "" },
  { key: "image/webp", zh: "WebP", en: "WebP", ext: "webp" },
  { key: "image/jpeg", zh: "JPG", en: "JPG", ext: "jpg" },
  { key: "image/png", zh: "PNG", en: "PNG", ext: "png" },
];

const SLIDER_META: Record<
  Exclude<MobileControl, "preset">,
  { zh: string; en: string; min: number; max: number; unit: string }
> = {
  brightness: { zh: "亮度", en: "Brightness", min: -100, max: 100, unit: "" },
  contrast: { zh: "对比度", en: "Contrast", min: -100, max: 100, unit: "" },
  exposure: { zh: "曝光", en: "Exposure", min: -100, max: 100, unit: "" },
  highlights: { zh: "高光", en: "Highlights", min: -100, max: 100, unit: "" },
  shadows: { zh: "阴影", en: "Shadows", min: -100, max: 100, unit: "" },
  saturation: { zh: "饱和度", en: "Saturation", min: -100, max: 100, unit: "" },
  vibrance: { zh: "自然饱和", en: "Vibrance", min: -100, max: 100, unit: "" },
  temperature: { zh: "色温", en: "Temp", min: -100, max: 100, unit: "" },
  tint: { zh: "色调", en: "Tint", min: -100, max: 100, unit: "" },
  hue: { zh: "色相", en: "Hue", min: -180, max: 180, unit: "°" },
};

const fmtBytes = (b: number) =>
  b >= 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b >= 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`;

function adjustImageData(src: ImageData, s: AdjustState, outBuf?: Uint8ClampedArray): ImageData {
  const w = src.width;
  const h = src.height;
  const srcData = src.data;
  const dst = outBuf && outBuf.length === srcData.length ? outBuf : new Uint8ClampedArray(srcData.length);

  const bright = s.brightness * 2.55;
  const cf = (s.contrast + 100) / 100;
  const ev = Math.pow(2, s.exposure / 100);
  const sv = 1 + s.saturation / 100;
  const vibFactor = s.vibrance / 100;
  const tempShift = s.temperature * 0.35;
  const tintShift = s.tint * 0.35;
  const hasHue = s.hue !== 0;
  const ha = (s.hue * Math.PI) / 180;
  const cosH = Math.cos(ha);
  const sinH = Math.sin(ha);
  const h00 = 0.299 + 0.701 * cosH + 0.168 * sinH;
  const h01 = 0.587 - 0.587 * cosH + 0.33 * sinH;
  const h02 = 0.114 - 0.114 * cosH - 0.497 * sinH;
  const h10 = 0.299 - 0.299 * cosH - 0.328 * sinH;
  const h11 = 0.587 + 0.413 * cosH + 0.035 * sinH;
  const h12 = 0.114 - 0.114 * cosH + 0.292 * sinH;
  const h20 = 0.299 - 0.3 * cosH + 1.25 * sinH;
  const h21 = 0.587 - 0.588 * cosH - 1.05 * sinH;
  const h22 = 0.114 + 0.886 * cosH - 0.203 * sinH;

  const hasHighlights = s.highlights !== 0;
  const hasShadows = s.shadows !== 0;
  const hasGamma = s.gamma !== 0;
  // Clamp gamma divisor safely so gamma=-100 never divides by zero
  const gv = hasGamma ? 1 / Math.max(0.2, 1 + s.gamma / 100) : 1;

  for (let i = 0; i < srcData.length; i += 4) {
    let r = srcData[i] + bright;
    let g = srcData[i + 1] + bright;
    let b = srcData[i + 2] + bright;

    r = (r - 128) * cf + 128;
    g = (g - 128) * cf + 128;
    b = (b - 128) * cf + 128;

    r *= ev;
    g *= ev;
    b *= ev;

    if (s.saturation !== 0) {
      const gray = 0.299 * r + 0.587 * g + 0.114 * b;
      r = gray + (r - gray) * sv;
      g = gray + (g - gray) * sv;
      b = gray + (b - gray) * sv;
    }

    if (s.vibrance !== 0) {
      const maxC = r > g ? (r > b ? r : b) : g > b ? g : b;
      const avg = (r + g + b) / 3;
      const va = 1 + vibFactor * ((maxC - avg) / 255);
      r = avg + (r - avg) * va;
      g = avg + (g - avg) * va;
      b = avg + (b - avg) * va;
    }

    r += tempShift;
    b -= tempShift;
    g += tintShift;

    if (hasHue) {
      const rr = r * h00 + g * h01 + b * h02;
      const gg = r * h10 + g * h11 + b * h12;
      const bb = r * h20 + g * h21 + b * h22;
      r = rr;
      g = gg;
      b = bb;
    }

    if (hasHighlights || hasShadows) {
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (hasHighlights && lum > 128) {
        const hf = 1 + (s.highlights / 100) * ((lum - 128) / 127);
        r *= hf;
        g *= hf;
        b *= hf;
      }
      if (hasShadows && lum < 128) {
        const sf = 1 + (s.shadows / 100) * ((128 - lum) / 128);
        r *= sf;
        g *= sf;
        b *= sf;
      }
    }

    // Clamp BEFORE gamma pow so negative values never produce NaN
    r = r < 0 ? 0 : r > 255 ? 255 : r;
    g = g < 0 ? 0 : g > 255 ? 255 : g;
    b = b < 0 ? 0 : b > 255 ? 255 : b;

    if (hasGamma) {
      r = Math.pow(r / 255, gv) * 255;
      g = Math.pow(g / 255, gv) * 255;
      b = Math.pow(b / 255, gv) * 255;
    }

    dst[i] = r;
    dst[i + 1] = g;
    dst[i + 2] = b;
    dst[i + 3] = srcData[i + 3];
  }
  return new ImageData(new Uint8ClampedArray(dst.buffer as ArrayBuffer), w, h);
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, q?: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, mime, q));
}

async function renderFullRes(
  img: ImageFile,
  s: AdjustState,
  format: OutputFormat,
  quality: number
): Promise<{ blob: Blob; mime: string }> {
  const bmp = await createImageBitmap(img.file);
  const w = bmp.width;
  const h = bmp.height;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  const targetMime =
    format === "auto"
      ? ["image/jpeg", "image/png", "image/webp"].includes(img.type)
        ? img.type
        : "image/png"
      : format;

  if (targetMime === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
  }
  ctx.drawImage(bmp, 0, 0);
  bmp.close();

  const src = ctx.getImageData(0, 0, w, h);
  const adjusted = adjustImageData(src, s);
  ctx.putImageData(adjusted, 0, 0);

  const q = targetMime === "image/png" ? undefined : quality / 100;
  const blob = (await canvasToBlob(canvas, targetMime, q)) || (await canvasToBlob(canvas, "image/png"));
  if (!blob) throw new Error("Render failed");
  return { blob, mime: blob.type || targetMime };
}

export default function ColorAdjustPage() {
  const { t, i18n } = useTranslation();
  const isZh = i18n.language.startsWith("zh");

  const [images, setImages] = useState<ImageFile[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hist, setHist] = useState<AdjustState[]>([DEFAULT_STATE]);
  const [hi, setHi] = useState(0);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [format, setFormat] = useState<OutputFormat>("auto");
  const [quality, setQuality] = useState(92);

  const [showOriginal, setShowOriginal] = useState(false);
  const [mobileControl, setMobileControl] = useState<MobileControl>("preset");
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [openSections, setOpenSections] = useState({ light: true, color: true, export: false });
  const [helpOpen, setHelpOpen] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [srcReadyKey, setSrcReadyKey] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const previewSrcRef = useRef<{ id: string; data: ImageData } | null>(null);
  const imagesRef = useRef<ImageFile[]>([]);
  const draggingSliderRef = useRef(false);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((im) => URL.revokeObjectURL(im.url));
    };
  }, []);

  const selectedImg = useMemo(
    () => images.find((i) => i.id === selectedId) || images[0] || null,
    [images, selectedId]
  );
  const cs = hist[hi] || DEFAULT_STATE;

  const pushState = (next: AdjustState, presetId: string | null = null) => {
    setActivePreset(presetId);
    if (draggingSliderRef.current) {
      setHist((prev) => {
        const copy = prev.slice(0, hi + 1);
        copy[copy.length - 1] = next;
        return copy;
      });
    } else {
      setHist((prev) => [...prev.slice(0, hi + 1), next].slice(-40));
      setHi((prev) => Math.min(prev + 1, 39));
    }
  };

  const undo = () => {
    if (hi > 0) {
      setHi(hi - 1);
      setActivePreset(null);
    }
  };

  const redo = () => {
    if (hi < hist.length - 1) {
      setHi(hi + 1);
      setActivePreset(null);
    }
  };

  const resetAll = () => {
    draggingSliderRef.current = false;
    pushState(DEFAULT_STATE, null);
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
  };

  const clearAll = () => {
    images.forEach((i) => URL.revokeObjectURL(i.url));
    setImages([]);
    setSelectedId(null);
    setHist([DEFAULT_STATE]);
    setHi(0);
    setActivePreset(null);
    previewSrcRef.current = null;
  };

  // Decode cached 760px preview ImageData once per selected image for 60fps real-time grading
  useEffect(() => {
    let cancelled = false;
    if (!selectedImg) {
      previewSrcRef.current = null;
      return;
    }
    createImageBitmap(selectedImg.file)
      .then((bmp) => {
        if (cancelled) {
          bmp.close();
          return;
        }
        let w = bmp.width;
        let h = bmp.height;
        if (Math.max(w, h) > PREVIEW_MAX_EDGE) {
          const s = PREVIEW_MAX_EDGE / Math.max(w, h);
          w = Math.max(1, Math.round(w * s));
          h = Math.max(1, Math.round(h * s));
        }
        const tmp = document.createElement("canvas");
        tmp.width = w;
        tmp.height = h;
        const tctx = tmp.getContext("2d")!;
        tctx.drawImage(bmp, 0, 0, w, h);
        bmp.close();
        previewSrcRef.current = { id: selectedImg.id, data: tctx.getImageData(0, 0, w, h) };
        setSrcReadyKey((k) => k + 1);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [selectedImg?.id]);

  // True 60fps direct canvas paint on every slider tick (ZERO toBlob during drag!)
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    const cached = previewSrcRef.current;
    if (!canvas || !cached || !selectedImg || cached.id !== selectedImg.id) return;

    const raf = window.requestAnimationFrame(() => {
      const { width, height } = cached.data;
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;
      const ctx = canvas.getContext("2d")!;
      if (showOriginal) {
        ctx.putImageData(cached.data, 0, 0);
      } else {
        const graded = adjustImageData(cached.data, cs);
        ctx.putImageData(graded, 0, 0);
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [srcReadyKey, selectedImg?.id, cs, showOriginal]);

  const getExt = (mime: string) =>
    mime === "image/jpeg" ? "jpg" : mime === "image/webp" ? "webp" : "png";

  const downloadOne = async (img: ImageFile) => {
    setIsExporting(true);
    try {
      const { blob, mime } = await renderFullRes(img, cs, format, quality);
      const base = img.name.replace(/\.[^.]+$/, "");
      saveAs(blob, `${base}_adjusted.${getExt(mime)}`);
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
        const { blob, mime } = await renderFullRes(img, cs, format, quality);
        const base = img.name.replace(/\.[^.]+$/, "");
        const ext = getExt(mime);
        let name = `${base}_adjusted.${ext}`;
        let idx = 2;
        while (used.has(name)) name = `${base}_adjusted_${idx++}.${ext}`;
        used.add(name);
        zip.file(name, blob);
      }
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, `adjusted_images_${images.length}.zip`);
    } finally {
      setIsExporting(false);
    }
  };

  const isLossless =
    format === "image/png" || (format === "auto" && selectedImg?.type === "image/png");

  // ── EMPTY STATE (min-h-0 overflow-y-auto!) ──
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
              setIsDraggingFile(true);
            }}
            onDragLeave={() => setIsDraggingFile(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingFile(false);
              if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
            }}
            className={cn(
              "w-full min-h-[240px] sm:min-h-[280px] rounded-3xl flex flex-col items-center justify-center p-8 text-center cursor-pointer transition-all select-none border",
              isDraggingFile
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
                ? `光影 · 色温 · 胶片预设 · 60fps 实时调色 · 最多 ${MAX_FILES} 张`
                : `Light · Color · Presets · Real-time 60fps grading · Up to ${MAX_FILES}`}
            </p>
          </div>
        </div>

        <div className="w-full max-w-4xl mx-auto px-4 pb-16">
          <ToolArticleBody toolKey="colorAdjust" />
        </div>
      </div>
    );
  }

  // ── WORKSPACE ──
  const activeFormatLabel =
    FORMATS.find((f) => f.key === format)?.[isZh ? "zh" : "en"] || "Auto";

  const renderSlider = (k: keyof AdjustState, label: string, min: number, max: number, unit = "") => (
    <div key={k} className="space-y-1">
      <div className="flex items-center justify-between text-[11.5px]">
        <span className="text-secondary">{label}</span>
        <span className="font-semibold tabular-nums text-[#1d1d1f] dark:text-white">
          {cs[k] > 0 ? `+${cs[k]}` : cs[k]}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={cs[k]}
        onPointerDown={() => {
          draggingSliderRef.current = true;
          setHist((prev) => [...prev.slice(0, hi + 1), cs].slice(-40));
          setHi((prev) => Math.min(prev + 1, 39));
        }}
        onPointerUp={() => {
          draggingSliderRef.current = false;
        }}
        onChange={(e) => pushState({ ...cs, [k]: Number(e.target.value) }, null)}
        className="w-full h-1.5 accent-[#1d1d1f] dark:accent-white cursor-pointer"
      />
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

      {/* Mobile Top Strip (h-11) */}
      <div className="lg:hidden h-11 shrink-0 px-3 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-2 bg-bg-base">
        <div className="flex items-center gap-1.5 min-w-0 text-[12px] tabular-nums text-secondary">
          <span className="font-semibold text-[#1d1d1f] dark:text-white truncate">
            {selectedImg ? `${selectedImg.w} × ${selectedImg.h}` : ""}
          </span>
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
            disabled={hi === 0}
            onClick={undo}
            className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary disabled:opacity-30"
            aria-label={isZh ? "撤销" : "Undo"}
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={resetAll}
            className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary"
            aria-label={isZh ? "重置" : "Reset"}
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
            aria-label={t("pages.convert.help")}
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Live 60fps Preview Canvas Stage */}
        <div className="flex-1 min-h-0 relative flex items-center justify-center p-4 pb-16 lg:pb-6 bg-[#f5f5f7] dark:bg-[#121214] overflow-hidden select-none">
          {/* Hold / Click to Compare Original Pill (solid opaque) */}
          <button
            type="button"
            onPointerDown={() => setShowOriginal(true)}
            onPointerUp={() => setShowOriginal(false)}
            onPointerLeave={() => setShowOriginal(false)}
            onPointerCancel={() => setShowOriginal(false)}
            className={cn(
              "absolute top-3 right-3 z-20 h-7 px-3 rounded-full text-[11.5px] font-medium flex items-center gap-1.5 shadow-[0_2px_10px_rgba(0,0,0,0.14)] ring-1 transition-colors",
              showOriginal
                ? "bg-[#1d1d1f] text-white ring-[#1d1d1f] dark:bg-white dark:text-[#1d1d1f]"
                : "bg-white dark:bg-[#242426] text-[#1d1d1f] dark:text-white ring-black/[0.12] dark:ring-white/15"
            )}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{showOriginal ? (isZh ? "原图" : "Original") : isZh ? "按住看原图" : "Hold Original"}</span>
          </button>

          {selectedImg && (
            <canvas
              ref={previewCanvasRef}
              aria-label={selectedImg.name}
              className="max-w-full max-h-full object-contain"
            />
          )}

          {/* Mobile Solid Floating Control Bar (60fps slider or 1-tap presets — 0px dock jitter!) */}
          <div className="lg:hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-20 w-[calc(100%-24px)] max-w-[360px]">
            <div className="h-11 px-3 rounded-full bg-white dark:bg-[#242426] ring-1 ring-black/[0.12] dark:ring-white/15 shadow-[0_4px_16px_rgba(0,0,0,0.14)] flex items-center gap-2 overflow-x-auto no-scrollbar">
              {mobileControl === "preset" ? (
                <>
                  {PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        draggingSliderRef.current = false;
                        pushState({ ...DEFAULT_STATE, ...p.v }, p.id);
                      }}
                      className={cn(
                        "h-7 px-2.5 rounded-full text-[11.5px] font-medium shrink-0 transition-colors",
                        activePreset === p.id
                          ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                          : "bg-black/[0.05] dark:bg-white/[0.08] text-secondary"
                      )}
                    >
                      {isZh ? p.zh : p.en}
                    </button>
                  ))}
                </>
              ) : (
                (() => {
                  const meta = SLIDER_META[mobileControl];
                  const val = cs[mobileControl];
                  return (
                    <>
                      <span className="text-[11.5px] font-medium text-secondary shrink-0">
                        {isZh ? meta.zh : meta.en}
                      </span>
                      <input
                        type="range"
                        min={meta.min}
                        max={meta.max}
                        step={1}
                        value={val}
                        onPointerDown={() => {
                          draggingSliderRef.current = true;
                          setHist((prev) => [...prev.slice(0, hi + 1), cs].slice(-40));
                          setHi((prev) => Math.min(prev + 1, 39));
                        }}
                        onPointerUp={() => {
                          draggingSliderRef.current = false;
                        }}
                        onChange={(e) => pushState({ ...cs, [mobileControl]: Number(e.target.value) }, null)}
                        className="flex-1 h-1.5 accent-[#1d1d1f] dark:accent-white"
                      />
                      <span className="text-[12px] font-semibold tabular-nums text-[#1d1d1f] dark:text-white w-10 text-right shrink-0">
                        {val > 0 ? `+${val}` : val}
                        {meta.unit}
                      </span>
                    </>
                  );
                })()
              )}
            </div>
          </div>
        </div>

        {/* Desktop Right Inspector (296px Apple macOS Inspector) */}
        <aside className="hidden lg:flex w-[296px] shrink-0 flex-col border-l border-black/[0.06] dark:border-white/[0.08] bg-bg-base">
          {/* Header */}
          <div className="h-12 px-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-1.5 min-w-0">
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
                disabled={hi === 0}
                onClick={undo}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
                title={isZh ? "撤销" : "Undo"}
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                disabled={hi >= hist.length - 1}
                onClick={redo}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
                title={isZh ? "重做" : "Redo"}
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={resetAll}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
                title={isZh ? "重置" : "Reset"}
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
                title={t("pages.convert.help")}
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Controls */}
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

            {/* Style Presets */}
            <div className="space-y-2">
              <span className="text-[12px] font-medium text-secondary">
                {isZh ? "调色预设" : "Presets"}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      draggingSliderRef.current = false;
                      pushState({ ...DEFAULT_STATE, ...p.v }, p.id);
                    }}
                    className={cn(
                      "h-7 px-2.5 rounded-full text-[11.5px] font-medium transition-colors",
                      activePreset === p.id
                        ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                        : "bg-[#f5f5f7] dark:bg-white/[0.07] text-secondary hover:text-primary"
                    )}
                  >
                    {isZh ? p.zh : p.en}
                  </button>
                ))}
              </div>
            </div>

            {/* Collapsible: Light */}
            <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
              <button
                type="button"
                onClick={() => setOpenSections((s) => ({ ...s, light: !s.light }))}
                className="w-full flex items-center justify-between text-[12px] font-medium text-secondary hover:text-primary"
              >
                <span>{t("pages.colorAdjust.light")}</span>
                <ChevronDown
                  className={cn("w-4 h-4 transition-transform", openSections.light && "rotate-180")}
                />
              </button>
              {openSections.light && (
                <div className="mt-3 space-y-3">
                  {renderSlider("brightness", t("pages.colorAdjust.brightness"), -100, 100)}
                  {renderSlider("contrast", t("pages.colorAdjust.contrast"), -100, 100)}
                  {renderSlider("exposure", t("pages.colorAdjust.exposure"), -100, 100)}
                  {renderSlider("highlights", t("pages.colorAdjust.highlights"), -100, 100)}
                  {renderSlider("shadows", t("pages.colorAdjust.shadows"), -100, 100)}
                  {renderSlider("gamma", t("pages.colorAdjust.gamma"), -80, 100)}
                </div>
              )}
            </div>

            {/* Collapsible: Color */}
            <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
              <button
                type="button"
                onClick={() => setOpenSections((s) => ({ ...s, color: !s.color }))}
                className="w-full flex items-center justify-between text-[12px] font-medium text-secondary hover:text-primary"
              >
                <span>{t("pages.colorAdjust.color")}</span>
                <ChevronDown
                  className={cn("w-4 h-4 transition-transform", openSections.color && "rotate-180")}
                />
              </button>
              {openSections.color && (
                <div className="mt-3 space-y-3">
                  {renderSlider("saturation", t("pages.colorAdjust.saturation"), -100, 100)}
                  {renderSlider("vibrance", t("pages.colorAdjust.vibrance"), -100, 100)}
                  {renderSlider("temperature", t("pages.colorAdjust.temperature"), -100, 100)}
                  {renderSlider("tint", t("pages.colorAdjust.tint"), -100, 100)}
                  {renderSlider("hue", t("pages.colorAdjust.hue"), -180, 180, "°")}
                </div>
              )}
            </div>

            {/* Collapsible: Export */}
            <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
              <button
                type="button"
                onClick={() => setOpenSections((s) => ({ ...s, export: !s.export }))}
                className="w-full flex items-center justify-between text-[12px] font-medium text-secondary hover:text-primary"
              >
                <span>
                  {isZh ? "导出设置" : "Export"} · {activeFormatLabel}
                </span>
                <ChevronDown
                  className={cn("w-4 h-4 transition-transform", openSections.export && "rotate-180")}
                />
              </button>
              {openSections.export && (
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
                        {isZh ? f.zh : f.en}
                      </button>
                    ))}
                  </div>
                  {!isLossless && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11.5px]">
                        <span className="text-secondary">{t("pages.convert.quality")}</span>
                        <span className="font-semibold tabular-nums">{quality}%</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={100}
                        value={quality}
                        onChange={(e) => setQuality(Number(e.target.value))}
                        className="w-full h-1.5 accent-[#1d1d1f] dark:accent-white"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Batch Thumbnails */}
            {images.length > 1 && (
              <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-3 space-y-2">
                <div className="text-[11.5px] text-secondary">
                  {isZh ? `共 ${images.length} 张（统一调色导出）` : `${images.length} images`}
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
              disabled={isExporting || !selectedImg}
              onClick={() => (selectedImg ? downloadOne(selectedImg) : undefined)}
              className="w-full h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13px] font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-40 transition-opacity"
            >
              <Download className="w-4 h-4" />
              <span>{isExporting ? (isZh ? "导出中..." : "Exporting...") : isZh ? "下载原分辨率" : "Download Full-Res"}</span>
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

      {/* Mobile Fixed-Height Bottom Dock (0px jitter!) */}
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

        {/* Row 1: 1-tap Parameter Chips (always h-9) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar h-9">
          <button
            type="button"
            onClick={() => setMobileControl("preset")}
            className={cn(
              "h-8 px-3.5 rounded-full text-[12.5px] font-medium shrink-0 transition-colors",
              mobileControl === "preset"
                ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                : "bg-[#f5f5f7] dark:bg-white/[0.08] text-secondary"
            )}
          >
            {isZh ? "预设" : "Presets"}
          </button>
          {(Object.keys(SLIDER_META) as Exclude<MobileControl, "preset">[]).map((k) => {
            const meta = SLIDER_META[k];
            const modified = cs[k] !== 0;
            return (
              <button
                key={k}
                type="button"
                onClick={() => setMobileControl(k)}
                className={cn(
                  "h-8 px-3.5 rounded-full text-[12.5px] font-medium shrink-0 transition-colors flex items-center gap-1",
                  mobileControl === k
                    ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                    : "bg-[#f5f5f7] dark:bg-white/[0.08] text-secondary"
                )}
              >
                <span>{isZh ? meta.zh : meta.en}</span>
                {modified && (
                  <span
                    className={cn(
                      "w-1.5 h-1.5 rounded-full",
                      mobileControl === k ? "bg-white dark:bg-[#1d1d1f]" : "bg-[#1d1d1f] dark:bg-white"
                    )}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Row 2: Format + ZIP + Download (always h-11) */}
        <div className="flex items-center gap-2 h-11">
          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            className="h-10 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[13px] font-medium flex items-center gap-1.5 shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{activeFormatLabel}</span>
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
            disabled={isExporting || !selectedImg}
            onClick={() => (selectedImg ? downloadOne(selectedImg) : undefined)}
            className="flex-1 h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13.5px] font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40"
          >
            <Download className="w-4 h-4" />
            <span>{isExporting ? (isZh ? "导出中..." : "Saving...") : isZh ? "下载" : "Download"}</span>
          </button>
        </div>
      </div>

      {/* Mobile Export Format Sheet (SOLID OPAQUE) */}
      {mobileSheetOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/45 flex items-end"
          onClick={() => setMobileSheetOpen(false)}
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
                onClick={() => setMobileSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-[#f5f5f7] dark:bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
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
                  {isZh ? f.zh : f.en}
                </button>
              ))}
            </div>
            {!isLossless && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-secondary">{t("pages.convert.quality")}</span>
                  <span className="font-semibold tabular-nums">{quality}%</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full h-1.5 accent-[#1d1d1f] dark:accent-white"
                />
              </div>
            )}
          </div>
        </div>
      )}

      <ToolArticleDialog toolKey="colorAdjust" open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
