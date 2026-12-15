"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import {
  Upload,
  ArrowLeftRight,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Download,
  HelpCircle,
  SlidersHorizontal,
  X,
  Trash2,
} from "lucide-react";
import { cn } from "@/utils";
import { useTheme } from "@/contexts/ThemeContext";
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog";
import { saveAs } from "file-saver";

type CompareMode = "slider" | "side-by-side" | "flicker";
type AlignMode = "fit" | "synced" | "original";

interface ImageSlot {
  name: string;
  width: number;
  height: number;
  size: number;
  format: string;
  previewUrl: string;
  img: HTMLImageElement;
}

const MAX_FILE_SIZE = 50 * 1024 * 1024;
const fmtBytes = (b: number) =>
  b >= 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b >= 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`;

export default function ImageCompare() {
  const { t, i18n } = useTranslation();
  const isZh = i18n.language.startsWith("zh");
  const { theme } = useTheme();

  const [slotA, setSlotA] = useState<ImageSlot | null>(null);
  const [slotB, setSlotB] = useState<ImageSlot | null>(null);
  const [mode, setMode] = useState<CompareMode>("slider");
  const [alignMode, setAlignMode] = useState<AlignMode>("fit");
  const [sliderPos, setSliderPos] = useState(50);
  const [flickerShow, setFlickerShow] = useState(false);
  const [flickerSpeed, setFlickerSpeed] = useState(500);
  const [zoom, setZoom] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputARef = useRef<HTMLInputElement>(null);
  const fileInputBRef = useRef<HTMLInputElement>(null);
  const slotARef = useRef<ImageSlot | null>(null);
  const slotBRef = useRef<ImageSlot | null>(null);
  const draggingSliderRef = useRef(false);
  const panningRef = useRef({ active: false, lastX: 0, lastY: 0 });

  useEffect(() => {
    slotARef.current = slotA;
  }, [slotA]);
  useEffect(() => {
    slotBRef.current = slotB;
  }, [slotB]);

  useEffect(() => {
    return () => {
      if (slotARef.current?.previewUrl) URL.revokeObjectURL(slotARef.current.previewUrl);
      if (slotBRef.current?.previewUrl) URL.revokeObjectURL(slotBRef.current.previewUrl);
    };
  }, []);

  useEffect(() => {
    if (mode !== "flicker" || !slotA || !slotB) {
      setFlickerShow(false);
      return;
    }
    const id = window.setInterval(() => setFlickerShow((p) => !p), flickerSpeed);
    return () => window.clearInterval(id);
  }, [mode, flickerSpeed, slotA, slotB]);

  const loadImage = useCallback(async (file: File, side: "A" | "B") => {
    if (!file.type.startsWith("image/") || file.size > MAX_FILE_SIZE) return;
    const previewUrl = URL.createObjectURL(file);
    const img = new window.Image();
    try {
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = reject;
        img.src = previewUrl;
      });
      const slot: ImageSlot = {
        name: file.name,
        width: img.naturalWidth,
        height: img.naturalHeight,
        size: file.size,
        format: file.type.replace("image/", "").toUpperCase() || "PNG",
        previewUrl,
        img,
      };
      const setter = side === "A" ? setSlotA : setSlotB;
      setter((prev) => {
        if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
        return slot;
      });
    } catch {
      URL.revokeObjectURL(previewUrl);
    }
  }, []);

  const swap = () => {
    setSlotA(slotB);
    setSlotB(slotA);
  };

  const clearAll = () => {
    if (slotA?.previewUrl) URL.revokeObjectURL(slotA.previewUrl);
    if (slotB?.previewUrl) URL.revokeObjectURL(slotB.previewUrl);
    setSlotA(null);
    setSlotB(null);
    setZoom(1);
    setPanOffset({ x: 0, y: 0 });
  };

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || !slotA || !slotB) return;
    const rect = container.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    if (w <= 0 || h <= 0) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = theme === "dark" ? "#121214" : "#f5f5f7";
    ctx.fillRect(0, 0, w, h);

    const drawFit = (img: HTMLImageElement, x: number, y: number, cw: number, ch: number) => {
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      let scale = Math.min(cw / iw, ch / ih) * zoom;
      if (alignMode === "original") scale = zoom;
      else if (alignMode === "synced") {
        const refW = Math.min(slotA.width, slotB.width);
        const refH = Math.min(slotA.height, slotB.height);
        scale = Math.min(cw / refW, ch / refH) * zoom;
      }
      const dw = iw * scale;
      const dh = ih * scale;
      ctx.drawImage(img, x + (cw - dw) / 2 + panOffset.x, y + (ch - dh) / 2 + panOffset.y, dw, dh);
    };

    if (mode === "side-by-side") {
      const half = w / 2;
      drawFit(slotA.img, 0, 0, half, h);
      drawFit(slotB.img, half, 0, half, h);
      ctx.fillStyle = theme === "dark" ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.15)";
      ctx.fillRect(half - 0.5, 0, 1, h);
    } else if (mode === "slider") {
      drawFit(slotB.img, 0, 0, w, h);
      const clipX = (sliderPos / 100) * w;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, clipX, h);
      ctx.clip();
      drawFit(slotA.img, 0, 0, w, h);
      ctx.restore();

      // Monochrome Apple divider + handle
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.shadowColor = "rgba(0,0,0,0.35)";
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(clipX, 0);
      ctx.lineTo(clipX, h);
      ctx.stroke();

      ctx.shadowBlur = 10;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(clipX, h / 2, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#1d1d1f";
      ctx.beginPath();
      ctx.arc(clipX, h / 2, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      drawFit(flickerShow ? slotB.img : slotA.img, 0, 0, w, h);
    }
  }, [slotA, slotB, mode, alignMode, sliderPos, zoom, panOffset, flickerShow, theme]);

  useEffect(() => {
    const raf = requestAnimationFrame(renderCanvas);
    return () => cancelAnimationFrame(raf);
  }, [renderCanvas]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => renderCanvas());
    ro.observe(el);
    return () => ro.disconnect();
  }, [renderCanvas]);

  const exportComparison = () => {
    if (!slotA || !slotB) return;
    const c = document.createElement("canvas");
    const h = Math.max(slotA.height, slotB.height);
    const wA = Math.round((slotA.width * h) / slotA.height);
    const wB = Math.round((slotB.width * h) / slotB.height);
    c.width = wA + wB + 4;
    c.height = h;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(slotA.img, 0, 0, wA, h);
    ctx.drawImage(slotB.img, wA + 4, 0, wB, h);
    c.toBlob((blob) => {
      if (blob) saveAs(blob, "image_comparison.png");
    }, "image/png");
  };

  const hasBoth = Boolean(slotA && slotB);

  const emptyStage = (
    <div className="flex flex-col flex-1 w-full min-h-0 overflow-y-auto bg-bg-base">
      <div className="w-full max-w-2xl mx-auto px-4 pt-8 pb-6 sm:pt-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(["A", "B"] as const).map((side) => {
            const slot = side === "A" ? slotA : slotB;
            const ref = side === "A" ? fileInputARef : fileInputBRef;
            return (
              <div
                key={side}
                role="button"
                tabIndex={0}
                onClick={() => ref.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") ref.current?.click();
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files?.[0]) loadImage(e.dataTransfer.files[0], side);
                }}
                className="min-h-[210px] rounded-3xl border border-black/10 dark:border-white/10 bg-[#f5f5f7]/80 dark:bg-white/[0.04] hover:bg-[#f5f5f7] dark:hover:bg-white/[0.06] p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all overflow-hidden"
              >
                {slot ? (
                  <>
                    <img
                      src={slot.previewUrl}
                      alt={slot.name}
                      className="max-h-[130px] rounded-xl object-contain mb-2"
                    />
                    <span className="text-[12px] font-medium text-[#1d1d1f] dark:text-white truncate max-w-full">
                      {side}: {slot.name}
                    </span>
                    <span className="text-[11px] text-secondary tabular-nums">
                      {slot.width} × {slot.height} · {fmtBytes(slot.size)}
                    </span>
                  </>
                ) : (
                  <>
                    <div className="w-11 h-11 rounded-2xl bg-white dark:bg-white/10 shadow-sm ring-1 ring-black/5 flex items-center justify-center mb-3">
                      <Upload className="w-5 h-5 text-[#1d1d1f] dark:text-white" />
                    </div>
                    <p className="text-[15px] font-semibold text-[#1d1d1f] dark:text-white">
                      {side === "A"
                        ? isZh
                          ? "选择图 A（对比前）"
                          : "Select Image A (Before)"
                        : isZh
                          ? "选择图 B（对比后）"
                          : "Select Image B (After)"}
                    </p>
                    <p className="text-[12px] text-secondary mt-1">
                      {isZh ? "点击或拖拽上传" : "Click or drop image"}
                    </p>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="w-full max-w-2xl mx-auto px-4 pb-16">
        <ToolArticleBody toolKey="imageCompare" />
      </div>
    </div>
  );

  return (
    <div className="flex flex-col flex-1 w-full min-h-0 overflow-hidden bg-bg-base">
      <input
        ref={fileInputARef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) loadImage(e.target.files[0], "A");
          e.target.value = "";
        }}
      />
      <input
        ref={fileInputBRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) loadImage(e.target.files[0], "B");
          e.target.value = "";
        }}
      />

      {/* Mobile Top Strip */}
      {hasBoth && (
        <div className="md:hidden h-11 shrink-0 px-3 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-2 bg-bg-base">
          <span className="text-[12px] font-semibold text-[#1d1d1f] dark:text-white tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={swap}
              className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary"
              aria-label="Swap"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setPanOffset({ x: 0, y: 0 });
              }}
              className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary"
              aria-label="Reset zoom"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={clearAll}
              className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-red"
              aria-label="Clear"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary"
              aria-label="Help"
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
              {t("tools.imageCompare", isZh ? "图片对比" : "Image Compare")}
            </span>
            <div className="flex items-center gap-0.5 shrink-0">
              {hasBoth && (
                <>
                  <button
                    type="button"
                    onClick={swap}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
                    title={isZh ? "交换 A / B" : "Swap A / B"}
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={clearAll}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-red hover:bg-black/5 dark:hover:bg-white/10"
                    title={isZh ? "清空" : "Clear"}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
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

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
            {/* A & B Slots */}
            <div className="grid grid-cols-2 gap-2">
              {(["A", "B"] as const).map((side) => {
                const slot = side === "A" ? slotA : slotB;
                const ref = side === "A" ? fileInputARef : fileInputBRef;
                return (
                  <button
                    key={side}
                    type="button"
                    onClick={() => ref.current?.click()}
                    className="rounded-xl p-2.5 bg-[#f5f5f7] dark:bg-white/[0.06] hover:bg-black/[0.06] text-left space-y-1.5"
                  >
                    <div className="text-[11px] font-semibold text-[#1d1d1f] dark:text-white">
                      {side === "A" ? (isZh ? "图 A" : "Image A") : isZh ? "图 B" : "Image B"}
                    </div>
                    {slot ? (
                      <>
                        <img src={slot.previewUrl} alt={slot.name} className="w-full h-14 object-cover rounded-lg" />
                        <div className="text-[10px] text-secondary tabular-nums truncate">
                          {slot.width}×{slot.height} · {fmtBytes(slot.size)}
                        </div>
                      </>
                    ) : (
                      <div className="h-14 rounded-lg border border-dashed border-black/15 dark:border-white/15 flex items-center justify-center text-[11px] text-secondary">
                        + {isZh ? "上传" : "Upload"}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Compare Mode */}
            <div className="space-y-2">
              <span className="text-[12px] font-medium text-secondary">
                {isZh ? "对比模式" : "Compare Mode"}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { k: "slider", zh: "滑块", en: "Slider" },
                    { k: "side-by-side", zh: "并排", en: "Split" },
                    { k: "flicker", zh: "闪烁", en: "Flicker" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.k}
                    type="button"
                    onClick={() => setMode(m.k)}
                    className={cn(
                      "h-8 rounded-xl text-[12px] font-medium transition-colors",
                      mode === m.k
                        ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                        : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary hover:text-primary"
                    )}
                  >
                    {isZh ? m.zh : m.en}
                  </button>
                ))}
              </div>
            </div>

            {mode === "flicker" && (
              <div className="space-y-1.5">
                <div className="flex justify-between text-[12px]">
                  <span className="text-secondary">{isZh ? "闪烁间隔" : "Interval"}</span>
                  <span className="font-semibold tabular-nums">{flickerSpeed}ms</span>
                </div>
                <input
                  type="range"
                  min={150}
                  max={1500}
                  step={50}
                  value={flickerSpeed}
                  onChange={(e) => setFlickerSpeed(Number(e.target.value))}
                  className="w-full h-1.5 accent-[#1d1d1f] dark:accent-white"
                />
              </div>
            )}

            {/* Align Mode */}
            <div className="space-y-2">
              <span className="text-[12px] font-medium text-secondary">
                {isZh ? "对齐方式" : "Alignment"}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { k: "fit", zh: "自适应", en: "Fit" },
                    { k: "synced", zh: "同比例", en: "Synced" },
                    { k: "original", zh: "原始像素", en: "1:1" },
                  ] as const
                ).map((a) => (
                  <button
                    key={a.k}
                    type="button"
                    onClick={() => setAlignMode(a.k)}
                    className={cn(
                      "h-8 rounded-xl text-[11.5px] font-medium transition-colors",
                      alignMode === a.k
                        ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                        : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary hover:text-primary"
                    )}
                  >
                    {isZh ? a.zh : a.en}
                  </button>
                ))}
              </div>
            </div>

            {/* Zoom */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-secondary">{isZh ? "画布缩放" : "Zoom"}</span>
                <span className="font-semibold tabular-nums">{Math.round(zoom * 100)}%</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.25, +(z - 0.25).toFixed(2)))}
                  className="h-8 flex-1 rounded-lg bg-[#f5f5f7] dark:bg-white/[0.06] flex items-center justify-center"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setPanOffset({ x: 0, y: 0 });
                  }}
                  className="h-8 flex-1 rounded-lg bg-[#f5f5f7] dark:bg-white/[0.06] text-[11.5px] font-medium"
                >
                  100%
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(5, +(z + 0.25).toFixed(2)))}
                  className="h-8 flex-1 rounded-lg bg-[#f5f5f7] dark:bg-white/[0.06] flex items-center justify-center"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {hasBoth && (
            <div className="p-4 border-t border-black/[0.06] dark:border-white/[0.08] shrink-0">
              <button
                type="button"
                onClick={exportComparison}
                className="w-full h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13px] font-semibold flex items-center justify-center gap-2 hover:opacity-90"
              >
                <Download className="w-4 h-4" />
                <span>{isZh ? "导出并排对比图" : "Export Comparison PNG"}</span>
              </button>
            </div>
          )}
        </aside>

        {/* RIGHT Main Stage */}
        {!hasBoth ? (
          emptyStage
        ) : (
          <div
            ref={containerRef}
            className="flex-1 min-h-0 relative overflow-hidden select-none touch-none bg-[#f5f5f7] dark:bg-[#121214]"
            onPointerDown={(e) => {
              const rect = containerRef.current?.getBoundingClientRect();
              if (!rect) return;
              if (mode === "slider" && !e.shiftKey) {
                draggingSliderRef.current = true;
                setSliderPos(Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)));
              } else {
                panningRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
              }
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const rect = containerRef.current?.getBoundingClientRect();
              if (!rect) return;
              if (draggingSliderRef.current) {
                setSliderPos(Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)));
              } else if (panningRef.current.active) {
                const dx = e.clientX - panningRef.current.lastX;
                const dy = e.clientY - panningRef.current.lastY;
                panningRef.current.lastX = e.clientX;
                panningRef.current.lastY = e.clientY;
                setPanOffset((p) => ({ x: p.x + dx, y: p.y + dy }));
              }
            }}
            onPointerUp={() => {
              draggingSliderRef.current = false;
              panningRef.current.active = false;
            }}
          >
            <canvas ref={canvasRef} className="block w-full h-full cursor-ew-resize" />
            <span className="pointer-events-none absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-[#1d1d1f]/85 text-white text-[11px] font-medium">
              A · {slotA!.format}
            </span>
            <span className="pointer-events-none absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-[#1d1d1f]/85 text-white text-[11px] font-medium">
              B · {slotB!.format}
            </span>
          </div>
        )}
      </div>

      {/* Mobile Fixed-Height Bottom Dock */}
      {hasBoth && (
        <div className="md:hidden shrink-0 border-t border-black/[0.08] dark:border-white/[0.08] bg-bg-base px-3 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))] space-y-2">
          <div className="flex items-center gap-1.5 h-9">
            {(
              [
                { k: "slider", zh: "滑块对比", en: "Slider" },
                { k: "side-by-side", zh: "并排对比", en: "Split" },
                { k: "flicker", zh: "闪烁对比", en: "Flicker" },
              ] as const
            ).map((m) => (
              <button
                key={m.k}
                type="button"
                onClick={() => setMode(m.k)}
                className={cn(
                  "h-8 px-3.5 rounded-full text-[12.5px] font-medium shrink-0 transition-colors",
                  mode === m.k
                    ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                    : "bg-[#f5f5f7] dark:bg-white/[0.08] text-secondary"
                )}
              >
                {isZh ? m.zh : m.en}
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
              <span>{isZh ? "换图/选项" : "Options"}</span>
            </button>
            <button
              type="button"
              onClick={exportComparison}
              className="flex-1 h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13.5px] font-semibold flex items-center justify-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>{isZh ? "导出对比图" : "Export PNG"}</span>
            </button>
          </div>
        </div>
      )}

      {/* Mobile Options Sheet (SOLID OPAQUE) */}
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
              <span className="text-[15px] font-semibold">{isZh ? "对比设置" : "Compare Options"}</span>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-[#f5f5f7] dark:bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fileInputARef.current?.click()}
                className="h-10 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.08] text-[13px] font-medium"
              >
                {isZh ? "更换图 A" : "Replace A"}
              </button>
              <button
                type="button"
                onClick={() => fileInputBRef.current?.click()}
                className="h-10 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.08] text-[13px] font-medium"
              >
                {isZh ? "更换图 B" : "Replace B"}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { k: "fit", zh: "自适应", en: "Fit" },
                  { k: "synced", zh: "同比例", en: "Synced" },
                  { k: "original", zh: "原始像素", en: "1:1" },
                ] as const
              ).map((a) => (
                <button
                  key={a.k}
                  type="button"
                  onClick={() => setAlignMode(a.k)}
                  className={cn(
                    "h-9 rounded-xl text-[12px] font-medium",
                    alignMode === a.k
                      ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                      : "bg-[#f5f5f7] dark:bg-white/[0.08] text-secondary"
                  )}
                >
                  {isZh ? a.zh : a.en}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <ToolArticleDialog toolKey="imageCompare" open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
