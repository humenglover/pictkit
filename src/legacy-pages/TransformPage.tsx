"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useTranslation } from "react-i18next";
import {
  Upload,
  X,
  Plus,
  Trash2,
  Download,
  Archive,
  RotateCcw,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  RefreshCw,
  HelpCircle,
  SlidersHorizontal,
  Check,
} from "lucide-react";
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog";
import { Cropper, type CropperRef } from "react-advanced-cropper";
import "react-advanced-cropper/dist/style.css";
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

type OutputFormat = "auto" | "image/jpeg" | "image/png" | "image/webp";

const FORMATS: { key: OutputFormat; labelKey: string; shortLabel: string; ext: string }[] = [
  { key: "auto", labelKey: "pages.compress.formatAuto", shortLabel: "Auto", ext: "" },
  { key: "image/jpeg", labelKey: "pages.compress.formatJPEG", shortLabel: "JPG", ext: "jpg" },
  { key: "image/png", labelKey: "pages.compress.formatPNG", shortLabel: "PNG", ext: "png" },
  { key: "image/webp", labelKey: "pages.compress.formatWebP", shortLabel: "WebP", ext: "webp" },
];

const ASPECTS = [
  { key: "free", labelKey: "pages.transform.cropFree", value: 0 },
  { key: "1:1", labelKey: "1:1", value: 1 },
  { key: "4:3", labelKey: "4:3", value: 4 / 3 },
  { key: "16:9", labelKey: "16:9", value: 16 / 9 },
  { key: "3:2", labelKey: "3:2", value: 3 / 2 },
  { key: "9:16", labelKey: "9:16", value: 9 / 16 },
];

const MIME_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/bmp": "bmp",
  "image/gif": "gif",
};

const getExt = (f: OutputFormat, fallbackType: string) =>
  f === "auto" ? MIME_EXT[fallbackType] || "png" : FORMATS.find((x) => x.key === f)?.ext || "png";

const fmt = (b: number) =>
  b > 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b > 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`;

async function canvasToSafeBlob(canvas: HTMLCanvasElement, mime: string): Promise<Blob> {
  let targetCanvas = canvas;
  if (mime === "image/jpeg") {
    const flat = document.createElement("canvas");
    flat.width = canvas.width;
    flat.height = canvas.height;
    const ctx = flat.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, flat.width, flat.height);
    ctx.drawImage(canvas, 0, 0);
    targetCanvas = flat;
  }
  return new Promise<Blob>((resolve, reject) => {
    targetCanvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Canvas export failed"))),
      mime,
      mime === "image/png" ? undefined : 0.92
    );
  });
}

export default function TransformPage() {
  const { t, i18n } = useTranslation();
  const isZh = (i18n.language || "").startsWith("zh");
  const fileRef = useRef<HTMLInputElement>(null);
  const cropperRef = useRef<CropperRef>(null);

  const [images, setImgs] = useState<ImageFile[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [format, setFormat] = useState<OutputFormat>("auto");
  const [aspect, setAspect] = useState(ASPECTS[0]);
  const [cropSize, setCropSize] = useState<{ w: number; h: number } | null>(null);
  const [processing, setProcessing] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [showArticle, setShowArticle] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const active = images[activeIdx];
  const imagesRef = useRef(images);
  imagesRef.current = images;

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((i) => URL.revokeObjectURL(i.url));
    };
  }, []);

  useEffect(() => {
    if (active) setCropSize({ w: active.w, h: active.h });
    else setCropSize(null);
  }, [active?.id]);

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
            const b = await createImageBitmap(f);
            const img: ImageFile = {
              id: crypto.randomUUID(),
              file: f,
              url,
              name: f.name,
              w: b.width,
              h: b.height,
              size: f.size,
              type: f.type,
            };
            b.close();
            return img;
          } catch {
            if (url) URL.revokeObjectURL(url);
            return null;
          }
        })
      )
    ).filter((x): x is ImageFile => x !== null);

    setImgs((p) => {
      const all = [...p, ...newImgs].slice(0, 50);
      const dead = [...p, ...newImgs].slice(50);
      dead.forEach((i) => URL.revokeObjectURL(i.url));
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

  const doDownload = async () => {
    if (!active || processing) return;
    setProcessing(true);
    try {
      const cropper = cropperRef.current;
      const canvas = cropper?.getCanvas();
      if (!canvas) return;
      const fmtStr = format === "auto" ? active.type : format;
      const blob = await canvasToSafeBlob(canvas, fmtStr);
      saveAs(blob, `${active.name.replace(/\.[^.]+$/, "")}_transformed.${getExt(format, active.type)}`);
    } catch (e) {
      console.error(e);
    } finally {
      setProcessing(false);
    }
  };

  const doDownloadAll = async () => {
    if (images.length === 1) return doDownload();
    setProcessing(true);
    try {
      const zip = new JSZip();
      const transforms = cropperRef.current?.getTransforms();
      const rotDeg = transforms?.rotate || 0;
      const flipH = Boolean(transforms?.flip?.horizontal);
      const flipV = Boolean(transforms?.flip?.vertical);

      for (const img of images) {
        const fmtStr = format === "auto" ? img.type : format;
        if (active && img.id === active.id && cropperRef.current?.getCanvas()) {
          const blob = await canvasToSafeBlob(cropperRef.current.getCanvas()!, fmtStr);
          zip.file(`${img.name.replace(/\.[^.]+$/, "")}_transformed.${getExt(format, img.type)}`, blob);
          continue;
        }
        const bmp = await createImageBitmap(img.file);
        const rad = (rotDeg * Math.PI) / 180;
        const swap = Math.abs(rotDeg % 180) === 90;
        const c = document.createElement("canvas");
        c.width = swap ? bmp.height : bmp.width;
        c.height = swap ? bmp.width : bmp.height;
        const ctx = c.getContext("2d")!;
        ctx.translate(c.width / 2, c.height / 2);
        ctx.rotate(rad);
        ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
        ctx.drawImage(bmp, -bmp.width / 2, -bmp.height / 2);
        bmp.close();
        const blob = await canvasToSafeBlob(c, fmtStr);
        zip.file(`${img.name.replace(/\.[^.]+$/, "")}_transformed.${getExt(format, img.type)}`, blob);
      }
      saveAs(await zip.generateAsync({ type: "blob" }), "transformed_images.zip");
    } catch (e) {
      console.error(e);
    } finally {
      setProcessing(false);
    }
  };

  const clearAll = () => {
    images.forEach((i) => URL.revokeObjectURL(i.url));
    setImgs([]);
    setActiveIdx(0);
    setMobileSheetOpen(false);
  };

  const removeImg = (id: string) => {
    const idx = images.findIndex((i) => i.id === id);
    if (images[idx]) URL.revokeObjectURL(images[idx].url);
    setImgs((p) => p.filter((i) => i.id !== id));
    if (active?.id === id) setActiveIdx(Math.max(0, Math.min(idx, images.length - 2)));
  };

  const activeFormatLabel =
    format === "auto"
      ? t("pages.compress.formatAuto")
      : FORMATS.find((f) => f.key === format)?.shortLabel || "Auto";

  const formatSelector = (
    <div className="p-1 rounded-[12px] bg-[#f5f5f7] dark:bg-white/[0.07] grid grid-cols-4 gap-0.5">
      {FORMATS.map((f) => (
        <button
          key={f.key}
          type="button"
          onClick={() => setFormat(f.key)}
          className={cn(
            "emil-press py-1.5 rounded-[9px] text-[12px] font-medium transition-[background-color,color,box-shadow] duration-150",
            format === f.key
              ? "bg-white dark:bg-[#2c2c2e] text-primary shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
              : "text-secondary hover:text-primary"
          )}
        >
          {f.key === "auto" ? t(f.labelKey) : f.shortLabel}
        </button>
      ))}
    </div>
  );

  const outW = cropSize?.w || active?.w || 0;
  const outH = cropSize?.h || active?.h || 0;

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
            DESKTOP INSPECTOR SIDEBAR — Apple macOS Utility Panel
        ============================================================== */}
        <aside className="hidden md:flex flex-col w-[296px] lg:w-[312px] shrink-0 bg-bg-base border-r border-border-default/60 z-10">
          <div className="px-4 h-12 border-b border-border-default/60 shrink-0 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-semibold text-primary tracking-[-0.01em]">
                {t("tools.transformImage", isZh ? "图片变换" : "Transform")}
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
                title={t("pages.transform.help")}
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
            {active && (
              <div className="rounded-[14px] bg-[#f5f5f7] dark:bg-white/[0.06] px-3.5 py-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[12px] text-secondary tabular-nums truncate">
                    {active.w}×{active.h} → {outW}×{outH}
                  </span>
                  <span className="text-[11.5px] font-medium text-secondary shrink-0">
                    {fmt(active.size)}
                  </span>
                </div>
                <div className="text-[11px] text-secondary/75 truncate mt-1">{active.name}</div>
              </div>
            )}

            {/* Rotate & Flip Actions */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-secondary/80 uppercase tracking-wider">
                  {isZh ? "旋转与翻转" : "Rotate & Flip"}
                </span>
                {active && (
                  <button
                    type="button"
                    onClick={() => cropperRef.current?.reset()}
                    className="inline-flex items-center gap-1 text-[11.5px] text-secondary hover:text-primary transition-colors"
                  >
                    <RefreshCw size={11} />
                    {t("pages.transform.reset")}
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  disabled={!active}
                  onClick={() => cropperRef.current?.rotateImage(-90, { normalize: true })}
                  className="emil-press h-9 px-3 rounded-[10px] bg-[#f5f5f7] dark:bg-white/[0.07] hover:bg-[#ebebf0] dark:hover:bg-white/[0.12] disabled:opacity-40 text-[12.5px] font-medium text-primary flex items-center justify-center gap-1.5 transition-colors"
                >
                  <RotateCcw size={14} />
                  <span>{isZh ? "左转 90°" : "Left 90°"}</span>
                </button>
                <button
                  type="button"
                  disabled={!active}
                  onClick={() => cropperRef.current?.rotateImage(90, { normalize: true })}
                  className="emil-press h-9 px-3 rounded-[10px] bg-[#f5f5f7] dark:bg-white/[0.07] hover:bg-[#ebebf0] dark:hover:bg-white/[0.12] disabled:opacity-40 text-[12.5px] font-medium text-primary flex items-center justify-center gap-1.5 transition-colors"
                >
                  <RotateCw size={14} />
                  <span>{isZh ? "右转 90°" : "Right 90°"}</span>
                </button>
                <button
                  type="button"
                  disabled={!active}
                  onClick={() => cropperRef.current?.flipImage(true, false)}
                  className="emil-press h-9 px-3 rounded-[10px] bg-[#f5f5f7] dark:bg-white/[0.07] hover:bg-[#ebebf0] dark:hover:bg-white/[0.12] disabled:opacity-40 text-[12.5px] font-medium text-primary flex items-center justify-center gap-1.5 transition-colors"
                >
                  <FlipHorizontal size={14} />
                  <span>{t("pages.transform.flipHorizontal")}</span>
                </button>
                <button
                  type="button"
                  disabled={!active}
                  onClick={() => cropperRef.current?.flipImage(false, true)}
                  className="emil-press h-9 px-3 rounded-[10px] bg-[#f5f5f7] dark:bg-white/[0.07] hover:bg-[#ebebf0] dark:hover:bg-white/[0.12] disabled:opacity-40 text-[12.5px] font-medium text-primary flex items-center justify-center gap-1.5 transition-colors"
                >
                  <FlipVertical size={14} />
                  <span>{t("pages.transform.flipVertical")}</span>
                </button>
              </div>
            </div>

            {/* Crop Aspect Ratio */}
            <div>
              <div className="text-[11px] font-semibold text-secondary/80 uppercase tracking-wider mb-2">
                {t("pages.transform.cropRatio")}
              </div>
              <div className="p-1 rounded-[14px] bg-[#f5f5f7] dark:bg-white/[0.07] grid grid-cols-3 gap-1">
                {ASPECTS.map((a) => (
                  <button
                    key={a.key}
                    type="button"
                    onClick={() => setAspect(a)}
                    className={cn(
                      "emil-press py-1.5 rounded-[10px] text-[12px] font-medium transition-[background-color,color,box-shadow] duration-150",
                      aspect.key === a.key
                        ? "bg-white dark:bg-[#2c2c2e] text-primary shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                        : "text-secondary hover:text-primary"
                    )}
                  >
                    {a.labelKey.startsWith("pages.") ? t(a.labelKey) : a.labelKey}
                  </button>
                ))}
              </div>
            </div>

            {/* Output Format */}
            <div>
              <div className="text-[11px] font-semibold text-secondary/80 uppercase tracking-wider mb-2">
                {t("pages.compress.outputFormat")}
              </div>
              {formatSelector}
            </div>
          </div>

          {active && (
            <div className="p-3.5 border-t border-border-default/60 bg-bg-base shrink-0">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={doDownload}
                  disabled={processing}
                  className="emil-press flex-1 h-10 bg-[#1d1d1f] hover:bg-black dark:bg-white dark:hover:bg-white/90 disabled:opacity-35 text-white dark:text-[#1d1d1f] font-medium text-[13px] rounded-full flex items-center justify-center gap-1.5 transition-colors duration-150"
                >
                  <Download size={15} />
                  {t("pages.compress.download")}
                </button>
                {images.length > 1 && (
                  <button
                    type="button"
                    onClick={doDownloadAll}
                    disabled={processing}
                    className="emil-press h-10 px-3.5 bg-[#f5f5f7] dark:bg-white/[0.08] hover:bg-[#ebebf0] dark:hover:bg-white/[0.14] text-primary font-medium text-[12.5px] rounded-full flex items-center justify-center gap-1.5 transition-colors duration-150"
                  >
                    <Archive size={14} />
                    ZIP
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
            MAIN CROPPER CANVAS / EMPTY STATE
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
              {/* Mobile Single Compact Status Strip */}
              <div className="md:hidden px-3 h-11 border-b border-border-default/60 flex items-center justify-between bg-bg-base shrink-0">
                <span className="text-[12.5px] text-secondary tabular-nums truncate">
                  {active.w}×{active.h} → <span className="text-primary font-medium">{outW}×{outH}</span>
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => cropperRef.current?.reset()}
                    aria-label={t("pages.transform.reset")}
                    className="emil-press p-1.5 rounded-full text-secondary hover:text-primary"
                  >
                    <RefreshCw size={15} />
                  </button>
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
                    aria-label={t("pages.transform.help")}
                    className="emil-press p-1.5 rounded-full text-secondary hover:text-primary"
                  >
                    <HelpCircle size={16} />
                  </button>
                </div>
              </div>

              {/* Interactive Cropper Canvas */}
              <div className="flex-1 min-h-0 relative overflow-hidden bg-[#f2f2f5] dark:bg-[#141416]">
                <Cropper
                  ref={cropperRef}
                  src={active.url}
                  className="cropper-wrapper"
                  onChange={(c) => {
                    const coords = c.getCoordinates();
                    if (coords && coords.width > 0 && coords.height > 0) {
                      setCropSize({ w: Math.round(coords.width), h: Math.round(coords.height) });
                    }
                  }}
                  stencilProps={{
                    aspectRatio: aspect.value || undefined,
                    movable: true,
                    resizable: true,
                  }}
                  defaultTransforms={{ rotate: 0, flip: { horizontal: false, vertical: false } }}
                  style={{ background: "transparent", height: "100%", width: "100%" }}
                />

                {/* Solid High-Contrast Floating Rotate/Flip Pill on Mobile */}
                <div className="md:hidden absolute bottom-3 left-1/2 -translate-x-1/2 z-20 p-1 rounded-full bg-white dark:bg-[#242426] ring-1 ring-black/12 dark:ring-white/15 shadow-[0_4px_16px_rgba(0,0,0,0.14)] flex items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => cropperRef.current?.rotateImage(-90, { normalize: true })}
                    aria-label={t("pages.transform.rotateLeft90")}
                    className="emil-press w-9 h-8 rounded-full flex items-center justify-center text-[#1d1d1f] dark:text-white hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <RotateCcw size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => cropperRef.current?.rotateImage(90, { normalize: true })}
                    aria-label={t("pages.transform.rotateRight90")}
                    className="emil-press w-9 h-8 rounded-full flex items-center justify-center text-[#1d1d1f] dark:text-white hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <RotateCw size={15} />
                  </button>
                  <div className="w-px h-4 bg-black/10 dark:bg-white/15 mx-0.5" />
                  <button
                    type="button"
                    onClick={() => cropperRef.current?.flipImage(true, false)}
                    aria-label={t("pages.transform.flipHorizontal")}
                    className="emil-press w-9 h-8 rounded-full flex items-center justify-center text-[#1d1d1f] dark:text-white hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <FlipHorizontal size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => cropperRef.current?.flipImage(false, true)}
                    aria-label={t("pages.transform.flipVertical")}
                    className="emil-press w-9 h-8 rounded-full flex items-center justify-center text-[#1d1d1f] dark:text-white hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <FlipVertical size={15} />
                  </button>
                </div>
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

                {/* Row 1: Monochrome Aspect Ratio Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
                  {ASPECTS.map((a) => {
                    const selected = aspect.key === a.key;
                    return (
                      <button
                        key={a.key}
                        type="button"
                        onClick={() => setAspect(a)}
                        className={cn(
                          "emil-press shrink-0 h-8 px-3 rounded-full text-[12.5px] font-medium inline-flex items-center gap-1 transition-colors duration-150",
                          selected
                            ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                            : "bg-[#f5f5f7] dark:bg-white/[0.07] text-secondary"
                        )}
                      >
                        {selected && <Check size={12} strokeWidth={2.5} />}
                        <span>{a.labelKey.startsWith("pages.") ? t(a.labelKey) : a.labelKey}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Row 2: Format Pill + ZIP + Ink Download */}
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
                      onClick={doDownloadAll}
                      disabled={processing}
                      className="emil-press h-11 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-primary text-[13px] font-medium flex items-center gap-1.5 shrink-0"
                    >
                      <Archive size={15} className="text-secondary" />
                      <span>ZIP</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={doDownload}
                    disabled={processing}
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
                CLEAN EMPTY STATE — Upload card + Apple ToolArticleBody
            ========================================================== */
            <div className="flex-1 overflow-y-auto custom-scrollbar px-4 pt-8 pb-16 sm:pt-12">
              <div className="w-full max-w-2xl mx-auto">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="emil-press w-full rounded-[24px] bg-[#f5f5f7] dark:bg-white/[0.05] hover:bg-[#ededf2] dark:hover:bg-white/[0.08] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] py-14 sm:py-16 px-6 flex flex-col items-center justify-center text-center transition-colors duration-150 group mb-12"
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
                <ToolArticleBody toolKey="transform" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MOBILE BOTTOM SHEET — Output format on demand */}
      {mobileSheetOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => setMobileSheetOpen(false)}
          />
          <div className="relative bg-bg-base rounded-t-[24px] px-5 pt-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[0_-12px_40px_rgba(0,0,0,0.18)] space-y-5">
            <div className="w-9 h-1 rounded-full bg-border-strong/50 mx-auto" />
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold text-primary">
                {isZh ? "输出格式" : "Output Format"}
              </span>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="emil-press text-[13px] font-semibold text-primary"
              >
                {isZh ? "完成" : "Done"}
              </button>
            </div>
            {formatSelector}
          </div>
        </div>
      )}

      {showArticle && (
        <ToolArticleDialog
          open={showArticle}
          onClose={() => setShowArticle(false)}
          toolKey="transform"
        />
      )}
    </>
  );
}
