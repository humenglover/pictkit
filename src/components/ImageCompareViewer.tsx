"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Maximize, Minimize, Columns, Eye, Info, X, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@/utils";

interface ImageCompareViewerProps {
  originalUrl?: string;
  processedUrl?: string;
  originalLabel?: string;
  originalSize?: string;
  processedLabel?: string;
  processedSize?: string;
  fileName?: string;
  fileExtension?: string;
  processedExtension?: string;
  processedInfo?: string;
  dimensions?: string;
  fileSize?: string;
  isSelected?: boolean;
  compactMobile?: boolean;
  processedFilter?: string;
  className?: string;
  onReplace?: () => void;
  onDownload?: () => void;
}

const ZOOM_STEP = 0.25;
const ZOOM_MIN = 0.25;
const ZOOM_MAX = 5;

export function ImageCompareViewer({
  originalUrl,
  processedUrl,
  originalLabel,
  originalSize,
  processedLabel,
  processedSize,
  fileName,
  fileExtension,
  processedExtension,
  processedInfo,
  dimensions,
  fileSize,
  compactMobile = false,
  processedFilter,
  className,
}: ImageCompareViewerProps) {
  const { t } = useTranslation();
  const _originalLabel = originalLabel || t("pages.compress.original", "Original");
  const _processedLabel = processedLabel || t("pages.compress.compressed", "Processed");

  // Refs for 120fps direct GPU DOM updates (ZERO React re-renders while dragging/panning!)
  const wrapperRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasLayerRef = useRef<HTMLDivElement>(null);
  const leftLayerRef = useRef<HTMLDivElement>(null);
  const rightLayerRef = useRef<HTMLDivElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);

  const sliderPosRef = useRef(0.5);
  const scaleRef = useRef(1);
  const offsetRef = useRef({ x: 0, y: 0 });
  const rafIdRef = useRef<number | null>(null);
  const panStateRef = useRef<{ active: boolean; x: number; y: number; ox: number; oy: number }>({
    active: false,
    x: 0,
    y: 0,
    ox: 0,
    oy: 0,
  });

  const [viewMode, setViewMode] = useState<"compare" | "original">("compare");
  const [zoomPct, setZoomPct] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  // Sync GPU styles directly without triggering React renders
  const applySliderDom = useCallback(() => {
    const pos = sliderPosRef.current;
    const container = containerRef.current;
    const w = container ? container.clientWidth : 0;
    if (leftLayerRef.current) {
      leftLayerRef.current.style.clipPath =
        viewMode === "compare" ? `inset(0 ${(1 - pos) * 100}% 0 0)` : "none";
    }
    if (rightLayerRef.current) {
      rightLayerRef.current.style.clipPath = `inset(0 0 0 ${pos * 100}%)`;
    }
    if (dividerRef.current && w > 0) {
      dividerRef.current.style.transform = `translate3d(${pos * w}px, 0, 0)`;
    }
  }, [viewMode]);

  const applyTransformDom = useCallback(() => {
    if (!canvasLayerRef.current) return;
    const { x, y } = offsetRef.current;
    const s = scaleRef.current;
    canvasLayerRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
  }, []);

  // Keep divider position synced on resize & viewMode switch
  useEffect(() => {
    applySliderDom();
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => applySliderDom());
    ro.observe(el);
    return () => ro.disconnect();
  }, [applySliderDom, originalUrl, processedUrl]);

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
    };
  }, []);

  // Unified Pointer Events for divider handle (0 global window listeners, 0 React re-renders)
  const onDividerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    updateSliderFromClientX(e.clientX);
  };

  const updateSliderFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    sliderPosRef.current = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    if (rafIdRef.current === null) {
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        applySliderDom();
      });
    }
  };

  const onDividerPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    updateSliderFromClientX(e.clientX);
  };

  const onDividerPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  // Zoom helpers
  const setZoom = useCallback(
    (nextScale: number) => {
      const clamped = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, Number(nextScale.toFixed(2))));
      scaleRef.current = clamped;
      if (clamped === 1) offsetRef.current = { x: 0, y: 0 };
      applyTransformDom();
      setZoomPct(Math.round(clamped * 100));
    },
    [applyTransformDom]
  );

  const zoomIn = () => setZoom(scaleRef.current + ZOOM_STEP);
  const zoomOut = () => setZoom(scaleRef.current - ZOOM_STEP);
  const fitView = () => {
    offsetRef.current = { x: 0, y: 0 };
    setZoom(1);
  };

  // Ctrl/Cmd + Wheel zoom (local to container only)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handler = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const delta = e.deltaY > 0 ? -ZOOM_STEP : ZOOM_STEP;
      setZoom(scaleRef.current + delta);
    };
    el.addEventListener("wheel", handler, { passive: false });
    return () => el.removeEventListener("wheel", handler);
  }, [setZoom]);

  // Pan on zoomed canvas (PointerCapture, zero React re-renders)
  const onCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!originalUrl) return;
    if (scaleRef.current <= 1 && e.button !== 1 && e.button !== 2) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    panStateRef.current = {
      active: true,
      x: e.clientX,
      y: e.clientY,
      ox: offsetRef.current.x,
      oy: offsetRef.current.y,
    };
  };

  const onCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!panStateRef.current.active) return;
    offsetRef.current = {
      x: panStateRef.current.ox + (e.clientX - panStateRef.current.x),
      y: panStateRef.current.oy + (e.clientY - panStateRef.current.y),
    };
    if (rafIdRef.current === null) {
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        applyTransformDom();
      });
    }
  };

  const onCanvasPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!panStateRef.current.active) return;
    panStateRef.current.active = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  // Fullscreen
  const toggleFullscreen = async () => {
    if (!document.fullscreenElement && wrapperRef.current) {
      await wrapperRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else if (document.fullscreenElement) {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  return (
    <div
      ref={wrapperRef}
      className={cn(
        "flex flex-col bg-bg-base min-h-0 relative",
        className,
        isFullscreen && "fixed inset-0 z-[9999]"
      )}
    >
      {/* Single clean PC header bar (hidden on compactMobile so zero redundant bars) */}
      {(fileName || dimensions) && (
        <div
          className={cn(
            "px-4 h-12 border-b border-border-default/60 items-center justify-between shrink-0 bg-bg-base gap-3",
            compactMobile ? "hidden md:flex" : "flex"
          )}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-[13px] font-medium text-primary truncate max-w-[260px]">
              {fileName}
            </span>
            {dimensions && (
              <span className="text-[11.5px] text-secondary tabular-nums shrink-0">
                {dimensions}
              </span>
            )}
            {fileSize && processedInfo && (
              <span className="text-[11.5px] text-secondary tabular-nums shrink-0">
                · {fileSize} →{" "}
                <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                  {processedInfo}
                </span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className="p-0.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] flex items-center">
              <button
                type="button"
                onClick={() => setViewMode("compare")}
                className={cn(
                  "emil-press px-2.5 py-1 rounded-full text-[11.5px] font-medium flex items-center gap-1 transition-colors",
                  viewMode === "compare"
                    ? "bg-white dark:bg-[#2c2c2e] text-primary shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                    : "text-secondary hover:text-primary"
                )}
              >
                <Columns size={12} />
                <span>{t("pages.compress.compare")}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("original")}
                className={cn(
                  "emil-press px-2.5 py-1 rounded-full text-[11.5px] font-medium flex items-center gap-1 transition-colors",
                  viewMode === "original"
                    ? "bg-white dark:bg-[#2c2c2e] text-primary shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                    : "text-secondary hover:text-primary"
                )}
              >
                <Eye size={12} />
                <span>{t("pages.compress.original")}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowInfo(true)}
              aria-label={t("pages.compress.imageDetails")}
              className="emil-press p-1.5 rounded-full text-secondary hover:text-primary hover:bg-[#f5f5f7] dark:hover:bg-white/[0.08] transition-colors"
            >
              <Info size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Main GPU-composited Comparison Canvas */}
      <div
        ref={containerRef}
        className="flex-1 relative bg-[#f2f2f5] dark:bg-[#141416] overflow-hidden select-none"
        onContextMenu={(e) => e.preventDefault()}
        onDoubleClick={() => setZoom(scaleRef.current > 1 ? 1 : 2)}
        onPointerDown={onCanvasPointerDown}
        onPointerMove={onCanvasPointerMove}
        onPointerUp={onCanvasPointerUp}
        onPointerCancel={onCanvasPointerUp}
      >
        <div
          ref={canvasLayerRef}
          className={cn(
            "absolute inset-0 will-change-transform",
            !originalUrl && "opacity-50 pointer-events-none grayscale"
          )}
          style={{ transformOrigin: "center center" }}
        >
          {/* Left (original) */}
          <div
            ref={leftLayerRef}
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: viewMode === "compare" ? "inset(0 50% 0 0)" : "none" }}
          >
            {originalUrl && (
              <img
                src={originalUrl}
                alt={_originalLabel}
                className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                draggable={false}
              />
            )}
          </div>

          {/* Right (processed) */}
          {viewMode === "compare" && (
            <div
              ref={rightLayerRef}
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: "inset(0 0 0 50%)" }}
            >
              {processedUrl && (
                <img
                  src={processedUrl}
                  alt={_processedLabel}
                  className="absolute inset-0 w-full h-full object-contain pointer-events-none"
                  style={processedFilter ? { filter: processedFilter } : undefined}
                  draggable={false}
                />
              )}
            </div>
          )}
        </div>

        {/* Crisp high-contrast floating corner labels */}
        {originalUrl && viewMode === "compare" && (
          <>
            <span className="pointer-events-none absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded-full bg-[#1d1d1f]/85 text-white text-[11px] font-medium tabular-nums shadow-sm">
              {_originalLabel}
              {fileExtension ? ` · ${fileExtension.toUpperCase()}` : ""}
            </span>
            <span className="pointer-events-none absolute top-3 right-3 z-10 px-2.5 py-0.5 rounded-full bg-[#1d1d1f]/85 text-white text-[11px] font-medium tabular-nums shadow-sm">
              {_processedLabel}
              {processedExtension ? ` · ${processedExtension.toUpperCase()}` : ""}
            </span>
          </>
        )}

        {/* Empty placeholder */}
        {!originalUrl && (
          <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
            <span className="text-primary text-sm font-medium px-5 py-2.5 bg-bg-surface rounded-full shadow-sm">
              {t("pages.compress.uploadToPreview")}
            </span>
          </div>
        )}

        {/* GPU-translated Divider Handle (transform: translate3d, 0 layout reflow) */}
        {originalUrl && viewMode === "compare" && (
          <div
            ref={dividerRef}
            className="absolute top-0 bottom-0 left-0 -ml-[22px] w-[44px] z-10 flex items-center justify-center cursor-ew-resize touch-none will-change-transform group"
            onPointerDown={onDividerPointerDown}
            onPointerMove={onDividerPointerMove}
            onPointerUp={onDividerPointerUp}
            onPointerCancel={onDividerPointerUp}
          >
            <div className="w-[1.5px] h-full bg-white/95 shadow-[0_0_6px_rgba(0,0,0,0.35)]" />
            <div className="absolute w-8 h-8 bg-white dark:bg-[#1c1c1e] rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.22)] flex items-center justify-center transition-transform duration-150 group-hover:scale-105 group-active:scale-95">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M4.5 7H1.5M9.5 7H12.5M4.5 7L6 5.5M4.5 7L6 8.5M9.5 7L8 5.5M9.5 7L8 8.5"
                  stroke="currentColor"
                  className="text-primary/70"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        )}

        {/* Solid high-contrast Zoom Pill on PC */}
        <div
          className={cn(
            "absolute bottom-3 right-3 z-20 items-center gap-0.5 px-1.5 py-1 rounded-full bg-white dark:bg-[#242426] ring-1 ring-black/12 dark:ring-white/15 shadow-[0_4px_16px_rgba(0,0,0,0.14)]",
            compactMobile ? "hidden md:flex" : "flex"
          )}
        >
          <button
            type="button"
            onClick={zoomOut}
            className="emil-press p-1.5 text-secondary hover:text-primary rounded-full transition-colors"
            title={t("pages.compress.zoomOut")}
          >
            <ZoomOut size={14} />
          </button>
          <button
            type="button"
            onClick={fitView}
            className="px-2 text-[11.5px] font-medium tabular-nums text-primary min-w-[44px] text-center hover:opacity-75 transition-opacity"
            title={t("pages.compress.fit")}
          >
            {zoomPct}%
          </button>
          <button
            type="button"
            onClick={zoomIn}
            className="emil-press p-1.5 text-secondary hover:text-primary rounded-full transition-colors"
            title={t("pages.compress.zoomIn")}
          >
            <ZoomIn size={14} />
          </button>
          <div className="w-px h-3.5 bg-border-default/70 mx-0.5" />
          <button
            type="button"
            onClick={toggleFullscreen}
            className="emil-press p-1.5 text-secondary hover:text-primary rounded-full transition-colors"
            title={isFullscreen ? t("pages.compress.exitFullscreen") : t("pages.compress.fullscreen")}
          >
            {isFullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
          </button>
        </div>
      </div>

      {/* Details Modal */}
      {showInfo && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowInfo(false)}
        >
          <div
            className="bg-bg-surface rounded-[20px] shadow-[0_20px_50px_rgba(0,0,0,0.2)] w-full max-w-sm p-5 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-primary">
                {t("pages.compress.imageDetails")}
              </h3>
              <button
                type="button"
                onClick={() => setShowInfo(false)}
                className="emil-press p-1 rounded-full text-secondary hover:text-primary"
              >
                <X size={16} />
              </button>
            </div>
            <div className="space-y-2 text-[13px] divide-y divide-border-default/50">
              {fileName && (
                <div className="flex justify-between gap-4 pt-1">
                  <span className="text-secondary shrink-0">{t("pages.compress.fileName")}</span>
                  <span className="text-primary font-medium truncate">{fileName}</span>
                </div>
              )}
              {dimensions && (
                <div className="flex justify-between gap-4 pt-2">
                  <span className="text-secondary">{t("pages.compress.dimensions")}</span>
                  <span className="text-primary tabular-nums">{dimensions}</span>
                </div>
              )}
              {originalSize && (
                <div className="flex justify-between gap-4 pt-2">
                  <span className="text-secondary">{_originalLabel}</span>
                  <span className="text-primary tabular-nums">{originalSize}</span>
                </div>
              )}
              {processedSize && (
                <div className="flex justify-between gap-4 pt-2">
                  <span className="text-secondary">{_processedLabel}</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-medium tabular-nums">
                    {processedSize}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
