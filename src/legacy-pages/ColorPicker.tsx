"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Upload,
  Copy,
  Check,
  Pipette,
  Trash2,
  HelpCircle,
  Plus,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { cn } from "@/utils";
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog";

interface RGB {
  r: number;
  g: number;
  b: number;
}
interface HSL {
  h: number;
  s: number;
  l: number;
}

const hexToRgb = (hex: string): RGB | null => {
  const clean = hex.trim().replace(/^#/, "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.slice(0, 6);
  const res = /^([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(full);
  return res
    ? { r: parseInt(res[1], 16), g: parseInt(res[2], 16), b: parseInt(res[3], 16) }
    : null;
};

const rgbToHex = (r: number, g: number, b: number) =>
  "#" +
  [r, g, b]
    .map((x) => {
      const h = Math.max(0, Math.min(255, Math.round(x))).toString(16);
      return h.length === 1 ? "0" + h : h;
    })
    .join("")
    .toUpperCase();

const rgbToHsl = (r: number, g: number, b: number): HSL => {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
};

const hslToRgb = (h: number, s: number, l: number): RGB => {
  h = ((h % 360) + 360) % 360 / 360;
  s /= 100;
  l /= 100;
  let r: number, g: number, b: number;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
};

const rgbToCmyk = (r: number, g: number, b: number) => {
  let c = 1 - r / 255;
  let m = 1 - g / 255;
  let y = 1 - b / 255;
  const k = Math.min(c, Math.min(m, y));
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  c = (c - k) / (1 - k);
  m = (m - k) / (1 - k);
  y = (y - k) / (1 - k);
  return {
    c: Math.round(c * 100),
    m: Math.round(m * 100),
    y: Math.round(y * 100),
    k: Math.round(k * 100),
  };
};

const getLuminance = (r: number, g: number, b: number) => {
  const a = [r, g, b].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
};

const getContrastRatio = (rgb1: RGB, rgb2: RGB) => {
  const l1 = getLuminance(rgb1.r, rgb1.g, rgb1.b);
  const l2 = getLuminance(rgb2.r, rgb2.g, rgb2.b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

export default function ColorPicker() {
  const { t, i18n } = useTranslation();
  const isZh = i18n.language.startsWith("zh");

  const [currentColorHex, setCurrentColorHex] = useState("#1D1D1F");
  const [manualInput, setManualInput] = useState("#1D1D1F");
  const [historyColors, setHistoryColors] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState("");
  const [extractedColors, setExtractedColors] = useState<{ hex: string; ratio: number }[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [hasEyeDropper, setHasEyeDropper] = useState(false);

  // Real-time magnifier loupe state
  const [loupe, setLoupe] = useState<{
    x: number;
    y: number;
    hex: string;
    isTouch: boolean;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loupeCanvasRef = useRef<HTMLCanvasElement>(null);
  const objectUrlRef = useRef<string | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    setHasEyeDropper(typeof window !== "undefined" && "EyeDropper" in window);
    try {
      const saved = localStorage.getItem("color-picker-history");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) {
          setHistoryColors(parsed.slice(0, 16));
          setCurrentColorHex(parsed[0]);
          setManualInput(parsed[0]);
        }
      }
    } catch {
      // ignore storage errors
    }
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const { currentRgb, currentHsl, currentCmyk, whiteContrast, blackContrast } = useMemo(() => {
    const rgb = hexToRgb(currentColorHex) || { r: 29, g: 29, b: 31 };
    return {
      currentRgb: rgb,
      currentHsl: rgbToHsl(rgb.r, rgb.g, rgb.b),
      currentCmyk: rgbToCmyk(rgb.r, rgb.g, rgb.b),
      whiteContrast: getContrastRatio(rgb, { r: 255, g: 255, b: 255 }),
      blackContrast: getContrastRatio(rgb, { r: 0, g: 0, b: 0 }),
    };
  }, [currentColorHex]);

  const harmonies = useMemo(() => {
    const { h, s, l } = currentHsl;
    const toHex = (hh: number, ss = s, ll = l) => {
      const rgb = hslToRgb(hh, ss, ll);
      return rgbToHex(rgb.r, rgb.g, rgb.b);
    };
    return {
      comp: toHex(h + 180),
      analog: [toHex(h - 30), currentColorHex, toHex(h + 30)],
      shades: [92, 76, 60, 44, 28, 14].map((ll) => toHex(h, s, ll)),
    };
  }, [currentHsl, currentColorHex]);

  const selectColor = useCallback((hex: string) => {
    const norm = hex.toUpperCase();
    setCurrentColorHex(norm);
    setManualInput(norm);
    setHistoryColors((prev) => {
      const next = [norm, ...prev.filter((c) => c !== norm)].slice(0, 16);
      try {
        localStorage.setItem("color-picker-history", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore
    }
  };

  const extractDominantColors = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const data = ctx.getImageData(0, 0, w, h).data;
    const map = new Map<string, { count: number; r: number; g: number; b: number }>();
    const stride = Math.max(1, Math.floor((w * h) / 18000)) * 4;
    let total = 0;

    for (let i = 0; i < data.length; i += stride) {
      if (data[i + 3] < 128) continue;
      const r = Math.floor(data[i] / 16) * 16;
      const g = Math.floor(data[i + 1] / 16) * 16;
      const b = Math.floor(data[i + 2] / 16) * 16;
      const hex = rgbToHex(r, g, b);
      const existing = map.get(hex);
      if (existing) existing.count++;
      else map.set(hex, { count: 1, r, g, b });
      total++;
    }

    const sorted = Array.from(map.entries())
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 50);

    const merged: { hex: string; r: number; g: number; b: number; count: number }[] = [];
    for (const [hex, item] of sorted) {
      let matched = false;
      for (const m of merged) {
        const dist = Math.hypot(m.r - item.r, m.g - item.g, m.b - item.b);
        if (dist < 42) {
          m.count += item.count;
          matched = true;
          break;
        }
      }
      if (!matched) merged.push({ hex, ...item });
    }

    merged.sort((a, b) => b.count - a.count);
    const top = merged.slice(0, 10).map((m) => ({
      hex: m.hex,
      ratio: total > 0 ? Math.round((m.count / total) * 100) : 0,
    }));
    setExtractedColors(top);
    if (top.length) selectColor(top[0].hex);
  };

  const loadFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      const url = URL.createObjectURL(file);
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = url;
      setImageUrl(url);
      setImageName(file.name);
      setLoupe(null);
    },
    []
  );

  // Paint image onto interactive canvas when imageUrl changes
  useEffect(() => {
    if (!imageUrl) return;
    const img = new window.Image();
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const maxEdge = 1400;
      let w = img.naturalWidth;
      let h = img.naturalHeight;
      if (Math.max(w, h) > maxEdge) {
        const s = maxEdge / Math.max(w, h);
        w = Math.round(w * s);
        h = Math.round(h * s);
      }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      extractDominantColors(ctx, w, h);
    };
    img.src = imageUrl;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageUrl]);

  const sampleAtClientPos = (clientX: number, clientY: number, isTouch: boolean, commit: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const relX = Math.max(0, Math.min(rect.width - 1, clientX - rect.left));
    const relY = Math.max(0, Math.min(rect.height - 1, clientY - rect.top));
    const px = Math.floor((relX / rect.width) * canvas.width);
    const py = Math.floor((relY / rect.height) * canvas.height);

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const pixel = ctx.getImageData(px, py, 1, 1).data;
    const hex = rgbToHex(pixel[0], pixel[1], pixel[2]);

    setLoupe({ x: relX, y: relY, hex, isTouch });
    if (commit) selectColor(hex);

    // Paint 11x11 pixel zoom grid into loupe canvas
    requestAnimationFrame(() => {
      const lc = loupeCanvasRef.current;
      if (!lc) return;
      const lctx = lc.getContext("2d");
      if (!lctx) return;
      lctx.imageSmoothingEnabled = false;
      lctx.clearRect(0, 0, lc.width, lc.height);
      lctx.drawImage(canvas, px - 5, py - 5, 11, 11, 0, 0, lc.width, lc.height);
    });
  };

  const openEyeDropper = async () => {
    if (!hasEyeDropper) return;
    try {
      // @ts-expect-error EyeDropper API is browser-provided
      const dropper = new window.EyeDropper();
      const result = await dropper.open();
      if (result?.sRGBHex) selectColor(result.sRGBHex);
    } catch {
      // user cancelled
    }
  };

  const clearImage = () => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = null;
    setImageUrl(null);
    setImageName("");
    setExtractedColors([]);
    setLoupe(null);
  };

  const rgbStr = `rgb(${currentRgb.r}, ${currentRgb.g}, ${currentRgb.b})`;
  const hslStr = `hsl(${currentHsl.h}, ${currentHsl.s}%, ${currentHsl.l}%)`;
  const cmykStr = `cmyk(${currentCmyk.c}%, ${currentCmyk.m}%, ${currentCmyk.y}%, ${currentCmyk.k}%)`;
  const cssVars = `:root {\n  --color-primary: ${currentColorHex};\n  --color-complement: ${harmonies.comp};\n  --color-tint: ${harmonies.shades[0]};\n  --color-shade: ${harmonies.shades[4]};\n}`;
  const textOnSwatch = blackContrast >= whiteContrast ? "#1d1d1f" : "#ffffff";

  // ── EMPTY STATE (min-h-0 overflow-y-auto!) ──
  if (!imageUrl) {
    return (
      <div className="flex flex-col flex-1 w-full min-h-0 overflow-y-auto bg-bg-base">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.[0]) loadFile(e.target.files[0]);
            e.target.value = "";
          }}
        />
        <div className="w-full max-w-2xl mx-auto px-4 pt-8 pb-6 sm:pt-12 space-y-4">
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
              if (e.dataTransfer.files?.[0]) loadFile(e.dataTransfer.files[0]);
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
              {isZh ? "选择或拖入图片取色" : "Select or drop an image to pick colors"}
            </p>
            <p className="text-[13px] text-secondary mt-1.5">
              {isZh
                ? "放大镜像素级取色 · HEX / RGB / HSL / CMYK · WCAG 对比度"
                : "Pixel magnifier · HEX / RGB / HSL / CMYK · WCAG contrast"}
            </p>
          </div>

          {/* Quick direct color inspection / Screen EyeDropper strip */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {hasEyeDropper && (
              <button
                type="button"
                onClick={openEyeDropper}
                className="h-9 px-4 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[12.5px] font-medium flex items-center gap-1.5 hover:opacity-90"
              >
                <Pipette className="w-3.5 h-3.5" />
                <span>{isZh ? "屏幕吸管取色" : "Screen EyeDropper"}</span>
              </button>
            )}
            <div className="h-9 px-3 rounded-full bg-[#f5f5f7] dark:bg-white/[0.06] flex items-center gap-2">
              <span
                className="w-4 h-4 rounded-full border border-black/15 shrink-0"
                style={{ backgroundColor: currentColorHex }}
              />
              <span className="text-[12.5px] font-mono font-medium text-[#1d1d1f] dark:text-white">
                {currentColorHex}
              </span>
              <button
                type="button"
                onClick={() => copyText(currentColorHex, "empty-hex")}
                className="text-[11.5px] text-secondary hover:text-primary"
              >
                {copiedId === "empty-hex" ? (isZh ? "已复制" : "Copied") : isZh ? "复制" : "Copy"}
              </button>
            </div>
          </div>
        </div>

        <div className="w-full max-w-4xl mx-auto px-4 pb-16">
          <ToolArticleBody toolKey="colorPicker" />
        </div>
      </div>
    );
  }

  // ── WORKSPACE ──
  const inspectorDetails = (
    <div className="space-y-5">
      {/* Active Color Hero Swatch */}
      <div
        className="rounded-2xl p-4 flex items-end justify-between min-h-[88px] shadow-sm ring-1 ring-black/10"
        style={{ backgroundColor: currentColorHex, color: textOnSwatch }}
      >
        <div>
          <div className="text-[11px] opacity-75">{isZh ? "当前取色" : "Selected Color"}</div>
          <div className="text-[20px] font-mono font-bold tracking-tight">{currentColorHex}</div>
        </div>
        <button
          type="button"
          onClick={() => copyText(currentColorHex, "hero-hex")}
          className="h-8 px-3 rounded-full text-[12px] font-medium flex items-center gap-1.5 backdrop-blur-sm"
          style={{
            backgroundColor: textOnSwatch === "#ffffff" ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.1)",
          }}
        >
          {copiedId === "hero-hex" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copiedId === "hero-hex" ? (isZh ? "已复制" : "Copied") : isZh ? "复制" : "Copy"}</span>
        </button>
      </div>

      {/* Format Values List */}
      <div className="space-y-1.5">
        {[
          { id: "hex", label: "HEX", val: currentColorHex },
          { id: "rgb", label: "RGB", val: rgbStr },
          { id: "hsl", label: "HSL", val: hslStr },
          { id: "cmyk", label: "CMYK", val: cmykStr },
        ].map((row) => (
          <button
            key={row.id}
            type="button"
            onClick={() => copyText(row.val, row.id)}
            className="w-full h-9 px-3 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] hover:bg-black/[0.06] dark:hover:bg-white/[0.1] flex items-center justify-between text-left transition-colors"
          >
            <span className="text-[11px] font-medium text-secondary w-11 shrink-0">{row.label}</span>
            <span className="text-[12px] font-mono text-[#1d1d1f] dark:text-white truncate flex-1">
              {row.val}
            </span>
            <span className="text-secondary ml-2 shrink-0">
              {copiedId === row.id ? (
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </span>
          </button>
        ))}
      </div>

      {/* Manual HEX + Native Picker */}
      <div className="flex items-center gap-2">
        <label className="w-9 h-9 rounded-xl border border-black/15 dark:border-white/15 shrink-0 overflow-hidden cursor-pointer relative">
          <span className="block w-full h-full" style={{ backgroundColor: currentColorHex }} />
          <input
            type="color"
            value={currentColorHex}
            onChange={(e) => selectColor(e.target.value)}
            className="opacity-0 absolute inset-0 cursor-pointer"
          />
        </label>
        <input
          type="text"
          value={manualInput}
          onChange={(e) => {
            setManualInput(e.target.value);
            if (hexToRgb(e.target.value)) {
              const rgb = hexToRgb(e.target.value)!;
              setCurrentColorHex(rgbToHex(rgb.r, rgb.g, rgb.b));
            }
          }}
          placeholder="#1D1D1F"
          className="flex-1 h-9 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] px-3 text-[12.5px] font-mono outline-none"
        />
        {hasEyeDropper && (
          <button
            type="button"
            onClick={openEyeDropper}
            className="w-9 h-9 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] flex items-center justify-center text-secondary hover:text-primary shrink-0"
            title={isZh ? "屏幕吸管" : "Screen EyeDropper"}
          >
            <Pipette className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* WCAG Contrast */}
      <div className="space-y-2 border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
        <span className="text-[12px] font-medium text-secondary">
          {isZh ? "WCAG 文字对比度" : "WCAG Contrast"}
        </span>
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: isZh ? "配白字" : "White Text", ratio: whiteContrast, fg: "#ffffff" },
            { label: isZh ? "配黑字" : "Black Text", ratio: blackContrast, fg: "#1d1d1f" },
          ].map((c) => (
            <div
              key={c.label}
              className="rounded-xl p-2.5 flex items-center justify-between ring-1 ring-black/10"
              style={{ backgroundColor: currentColorHex, color: c.fg }}
            >
              <div>
                <div className="text-[10.5px] opacity-80">{c.label}</div>
                <div className="text-[13px] font-bold tabular-nums">{c.ratio.toFixed(2)}:1</div>
              </div>
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-black/20 text-white">
                {c.ratio >= 7 ? "AAA" : c.ratio >= 4.5 ? "AA" : "Fail"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Extracted Dominant Colors */}
      {extractedColors.length > 0 && (
        <div className="space-y-2 border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
          <span className="text-[12px] font-medium text-secondary">
            {isZh ? "图片主色调" : "Image Dominant Colors"}
          </span>
          <div className="grid grid-cols-5 gap-1.5">
            {extractedColors.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => selectColor(c.hex)}
                style={{ backgroundColor: c.hex }}
                title={`${c.hex} (${c.ratio}%)`}
                className={cn(
                  "aspect-square rounded-xl border border-black/10 transition-transform hover:scale-105",
                  currentColorHex === c.hex && "ring-2 ring-offset-2 ring-[#1d1d1f] dark:ring-white"
                )}
              />
            ))}
          </div>
        </div>
      )}

      {/* Harmonies & Shades + Copy CSS */}
      <div className="space-y-2 border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-medium text-secondary">
            {isZh ? "衍生明暗色阶" : "Shades & CSS"}
          </span>
          <button
            type="button"
            onClick={() => copyText(cssVars, "css")}
            className="text-[11px] font-medium text-secondary hover:text-primary"
          >
            {copiedId === "css" ? (isZh ? "已复制 CSS" : "Copied CSS") : isZh ? "复制 CSS 变量" : "Copy CSS"}
          </button>
        </div>
        <div className="flex h-8 rounded-xl overflow-hidden ring-1 ring-black/10">
          {harmonies.shades.map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => selectColor(hex)}
              style={{ backgroundColor: hex }}
              title={hex}
              className="flex-1 h-full"
            />
          ))}
        </div>
      </div>

      {/* Pick History */}
      {historyColors.length > 1 && (
        <div className="space-y-2 border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-secondary">
              {isZh ? "取色历史" : "History"}
            </span>
            <button
              type="button"
              onClick={() => {
                setHistoryColors([currentColorHex]);
                try {
                  localStorage.setItem("color-picker-history", JSON.stringify([currentColorHex]));
                } catch {
                  // ignore
                }
              }}
              className="text-[11px] text-secondary hover:text-primary"
            >
              {isZh ? "清空" : "Clear"}
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {historyColors.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => selectColor(hex)}
                style={{ backgroundColor: hex }}
                title={hex}
                className={cn(
                  "w-6 h-6 rounded-full border border-black/15",
                  currentColorHex === hex && "ring-2 ring-offset-1 ring-[#1d1d1f] dark:ring-white"
                )}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col flex-1 w-full min-h-0 overflow-hidden bg-bg-base">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) loadFile(e.target.files[0]);
          e.target.value = "";
        }}
      />

      {/* Mobile Top Strip (h-11) */}
      <div className="lg:hidden h-11 shrink-0 px-3 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-2 bg-bg-base">
        <button
          type="button"
          onClick={() => copyText(currentColorHex, "m-top-hex")}
          className="flex items-center gap-2 min-w-0"
        >
          <span
            className="w-5 h-5 rounded-full border border-black/15 shrink-0"
            style={{ backgroundColor: currentColorHex }}
          />
          <span className="text-[13px] font-mono font-semibold text-[#1d1d1f] dark:text-white">
            {currentColorHex}
          </span>
          <span className="text-[11px] text-secondary">
            {copiedId === "m-top-hex" ? (isZh ? "已复制" : "Copied") : ""}
          </span>
        </button>
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary"
            aria-label={isZh ? "更换图片" : "Replace image"}
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={clearImage}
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

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Interactive Pixel-Picking Canvas Stage */}
        <div className="flex-1 min-h-0 relative flex items-center justify-center p-4 bg-[#f5f5f7] dark:bg-[#121214] overflow-hidden select-none">
          <div className="relative inline-flex max-w-full max-h-full">
            <canvas
              ref={canvasRef}
              onMouseMove={(e) => sampleAtClientPos(e.clientX, e.clientY, false, false)}
              onClick={(e) => sampleAtClientPos(e.clientX, e.clientY, false, true)}
              onMouseLeave={() => setLoupe(null)}
              onTouchStart={(e) => {
                if (e.touches[0]) sampleAtClientPos(e.touches[0].clientX, e.touches[0].clientY, true, true);
              }}
              onTouchMove={(e) => {
                if (e.touches[0]) sampleAtClientPos(e.touches[0].clientX, e.touches[0].clientY, true, true);
              }}
              onTouchEnd={() => setLoupe(null)}
              className="max-w-full max-h-[calc(100dvh-220px)] lg:max-h-[calc(100dvh-100px)] object-contain cursor-crosshair rounded-lg shadow-sm touch-none"
            />

            {/* Real-Time Pixel Magnifier Loupe */}
            {loupe && (
              <div
                className="pointer-events-none absolute z-30 flex flex-col items-center"
                style={{
                  left: loupe.x,
                  top: loupe.isTouch ? loupe.y - 84 : loupe.y - 96,
                  transform: "translateX(-50%)",
                }}
              >
                <div className="w-[76px] h-[76px] rounded-full overflow-hidden ring-2 ring-white shadow-[0_6px_20px_rgba(0,0,0,0.35)] relative bg-black">
                  <canvas ref={loupeCanvasRef} width={77} height={77} className="w-full h-full" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-2 h-2 border border-white ring-1 ring-black/60" />
                  </div>
                </div>
                <span className="mt-1 px-2 py-0.5 rounded-full bg-[#1d1d1f] text-white text-[10.5px] font-mono font-semibold shadow">
                  {loupe.hex}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Desktop Right Inspector */}
        <aside className="hidden lg:flex w-[312px] shrink-0 flex-col border-l border-black/[0.06] dark:border-white/[0.08] bg-bg-base">
          <div className="h-12 px-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between shrink-0">
            <span className="text-[13px] font-semibold text-[#1d1d1f] dark:text-white truncate">
              {imageName || (isZh ? "取色器" : "Color Picker")}
            </span>
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
                title={isZh ? "更换图片" : "Replace image"}
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={clearImage}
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

          <div className="flex-1 overflow-y-auto px-4 py-4">{inspectorDetails}</div>
        </aside>
      </div>

      {/* Mobile Fixed-Height Bottom Dock (0px jitter!) */}
      <div className="lg:hidden shrink-0 border-t border-black/[0.08] dark:border-white/[0.08] bg-bg-base px-3 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))] space-y-2">
        {/* Row 1: Extracted Dominant Swatches (always h-9) */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar h-9">
          {(extractedColors.length ? extractedColors.map((c) => c.hex) : historyColors).map((hex) => (
            <button
              key={hex}
              type="button"
              onClick={() => selectColor(hex)}
              style={{ backgroundColor: hex }}
              aria-label={hex}
              className={cn(
                "w-7 h-7 rounded-full shrink-0 border border-black/15 transition-transform",
                currentColorHex === hex && "ring-2 ring-offset-1 ring-[#1d1d1f] dark:ring-white scale-105"
              )}
            />
          ))}
        </div>

        {/* Row 2: Details Sheet + Copy HEX (always h-11) */}
        <div className="flex items-center gap-2 h-11">
          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            className="h-10 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[13px] font-medium flex items-center gap-1.5 shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{isZh ? "色值与配色" : "Details"}</span>
          </button>
          <button
            type="button"
            onClick={() => copyText(currentColorHex, "m-copy")}
            className="flex-1 h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13.5px] font-semibold flex items-center justify-center gap-1.5"
          >
            {copiedId === "m-copy" ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>
              {copiedId === "m-copy"
                ? isZh
                  ? "已复制色值"
                  : "Copied"
                : `${isZh ? "复制" : "Copy"} ${currentColorHex}`}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Color Details Sheet (SOLID OPAQUE) */}
      {mobileSheetOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/45 flex items-end"
          onClick={() => setMobileSheetOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white dark:bg-[#1c1c1e] text-[#1d1d1f] dark:text-white shadow-[0_-8px_32px_rgba(0,0,0,0.2)] px-5 pt-4 pb-[max(20px,env(safe-area-inset-bottom))] space-y-4 max-h-[82dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold">
                {isZh ? "色值与配色方案" : "Color Details"}
              </span>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-[#f5f5f7] dark:bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {inspectorDetails}
          </div>
        </div>
      )}

      <ToolArticleDialog toolKey="colorPicker" open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
