"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Upload,
  HelpCircle,
  Download,
  Copy,
  Check,
  Trash2,
  Plus,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { cn } from "@/utils";
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog";
import { saveAs } from "file-saver";

export interface RGB {
  r: number;
  g: number;
  b: number;
}
export interface HSL {
  h: number;
  s: number;
  l: number;
}

export const hexToRgb = (hex: string): RGB | null => {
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

export const rgbToHex = (r: number, g: number, b: number) =>
  "#" +
  [r, g, b]
    .map((x) => {
      const h = Math.max(0, Math.min(255, Math.round(x))).toString(16);
      return h.length === 1 ? "0" + h : h;
    })
    .join("")
    .toUpperCase();

export const rgbToHsl = (r: number, g: number, b: number): HSL => {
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

export const hslToRgb = (h: number, s: number, l: number): RGB => {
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

export const getLuminance = (r: number, g: number, b: number) => {
  const a = [r, g, b].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
};

export const getContrastRatio = (rgb1: RGB, rgb2: RGB) => {
  const l1 = getLuminance(rgb1.r, rgb1.g, rgb1.b);
  const l2 = getLuminance(rgb2.r, rgb2.g, rgb2.b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

function simulateBlindness(rgb: RGB, type: "protanopia" | "deuteranopia" | "tritanopia" | "achromatopsia"): string {
  const { r, g, b } = rgb;
  if (type === "protanopia") return rgbToHex(0.567 * r + 0.433 * g, 0.558 * r + 0.442 * g, 0.242 * g + 0.758 * b);
  if (type === "deuteranopia") return rgbToHex(0.625 * r + 0.375 * g, 0.7 * r + 0.3 * g, 0.3 * g + 0.7 * b);
  if (type === "tritanopia") return rgbToHex(0.95 * r + 0.05 * g, 0.433 * g + 0.567 * b, 0.475 * g + 0.525 * b);
  const gray = 0.299 * r + 0.587 * g + 0.114 * b;
  return rgbToHex(gray, gray, gray);
}

type ViewTab = "palette" | "harmonies" | "scale" | "a11y";

export default function PaletteGenerator() {
  const { t, i18n } = useTranslation();
  const isZh = i18n.language.startsWith("zh");

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState("");
  const [allExtracted, setAllExtracted] = useState<{ hex: string; ratio: number }[]>([]);
  const [colorCount, setColorCount] = useState(6);
  const [baseColorHex, setBaseColorHex] = useState("#1D1D1F");
  const [viewTab, setViewTab] = useState<ViewTab>("palette");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const palette = useMemo(() => allExtracted.slice(0, colorCount), [allExtracted, colorCount]);

  const currentRgb = useMemo(() => hexToRgb(baseColorHex) || { r: 29, g: 29, b: 31 }, [baseColorHex]);
  const currentHsl = useMemo(() => rgbToHsl(currentRgb.r, currentRgb.g, currentRgb.b), [currentRgb]);

  const harmonies = useMemo(() => {
    const { h, s, l } = currentHsl;
    const toHex = (hue: number) => {
      const rgb = hslToRgb(hue, s, l);
      return rgbToHex(rgb.r, rgb.g, rgb.b);
    };
    return [
      { key: "analogous", zh: "邻近色", en: "Analogous", colors: [toHex(h - 30), baseColorHex, toHex(h + 30)] },
      { key: "complementary", zh: "互补色", en: "Complementary", colors: [baseColorHex, toHex(h + 180)] },
      { key: "splitComplementary", zh: "分裂互补色", en: "Split Complementary", colors: [baseColorHex, toHex(h + 150), toHex(h + 210)] },
      { key: "triadic", zh: "三角色", en: "Triadic", colors: [baseColorHex, toHex(h + 120), toHex(h + 240)] },
      { key: "tetradic", zh: "四角色", en: "Tetradic", colors: [baseColorHex, toHex(h + 90), toHex(h + 180), toHex(h + 270)] },
    ];
  }, [currentHsl, baseColorHex]);

  const tailwindScale = useMemo(() => {
    const steps = [
      { name: "50", l: 96 },
      { name: "100", l: 91 },
      { name: "200", l: 83 },
      { name: "300", l: 72 },
      { name: "400", l: 61 },
      { name: "500", l: 50 },
      { name: "600", l: 41 },
      { name: "700", l: 32 },
      { name: "800", l: 23 },
      { name: "900", l: 15 },
      { name: "950", l: 8 },
    ];
    return steps.map((st) => {
      const rgb = hslToRgb(currentHsl.h, currentHsl.s, st.l);
      return { name: st.name, hex: rgbToHex(rgb.r, rgb.g, rgb.b) };
    });
  }, [currentHsl]);

  const loadFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = url;
    setImageUrl(url);
    setImageName(file.name);

    const img = new window.Image();
    img.onload = () => {
      const maxDim = 220;
      let w = img.naturalWidth;
      let h = img.naturalHeight;
      if (Math.max(w, h) > maxDim) {
        const s = maxDim / Math.max(w, h);
        w = Math.max(1, Math.round(w * s));
        h = Math.max(1, Math.round(h * s));
      }
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h).data;
      const map = new Map<string, { count: number; r: number; g: number; b: number }>();
      let total = 0;

      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue;
        const r = Math.floor(data[i] / 16) * 16;
        const g = Math.floor(data[i + 1] / 16) * 16;
        const b = Math.floor(data[i + 2] / 16) * 16;
        const hex = rgbToHex(r, g, b);
        const ex = map.get(hex);
        if (ex) ex.count++;
        else map.set(hex, { count: 1, r, g, b });
        total++;
      }

      const sorted = Array.from(map.entries())
        .sort((a, b) => b[1].count - a[1].count)
        .slice(0, 60);

      const merged: { hex: string; r: number; g: number; b: number; count: number }[] = [];
      for (const [hex, item] of sorted) {
        let found = false;
        for (const m of merged) {
          if (Math.hypot(m.r - item.r, m.g - item.g, m.b - item.b) < 38) {
            m.count += item.count;
            found = true;
            break;
          }
        }
        if (!found) merged.push({ hex, ...item });
      }
      merged.sort((a, b) => b.count - a.count);
      const top12 = merged.slice(0, 12).map((m) => ({
        hex: m.hex,
        ratio: total > 0 ? Math.max(1, Math.round((m.count / total) * 100)) : 0,
      }));
      setAllExtracted(top12);
      if (top12.length) setBaseColorHex(top12[0].hex);
    };
    img.src = url;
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

  const exportCss = () =>
    `:root {\n${palette.map((c, i) => `  --palette-${i + 1}: ${c.hex};`).join("\n")}\n}`;

  const exportTailwind = () =>
    `colors: {\n  brand: {\n${tailwindScale.map((s) => `    ${s.name}: "${s.hex}",`).join("\n")}\n  }\n}`;

  const exportJson = () => JSON.stringify(palette.map((c) => c.hex), null, 2);

  const downloadPaletteCard = () => {
    const colors = palette.length ? palette.map((p) => p.hex) : [baseColorHex];
    const w = 1200;
    const h = 420;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);

    const pad = 32;
    const gap = 14;
    const innerW = w - pad * 2;
    const swW = (innerW - gap * (colors.length - 1)) / colors.length;
    const swH = 290;

    colors.forEach((hex, idx) => {
      const x = pad + idx * (swW + gap);
      const y = pad;
      ctx.fillStyle = hex;
      ctx.beginPath();
      ctx.roundRect(x, y, swW, swH, 18);
      ctx.fill();

      ctx.fillStyle = "#1d1d1f";
      ctx.font = "600 18px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(hex, x + swW / 2, y + swH + 38);
    });

    ctx.fillStyle = "#86868b";
    ctx.font = "500 13px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("PictKit Palette", w - pad, h - 18);

    canvas.toBlob((blob) => {
      if (blob) saveAs(blob, `${(imageName || "palette").replace(/\.[^.]+$/, "")}_palette.png`);
    }, "image/png");
  };

  const clearImage = () => {
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = null;
    setImageUrl(null);
    setImageName("");
    setAllExtracted([]);
  };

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
              {isZh ? "选择或拖入图片提取色板" : "Select or drop an image to extract palette"}
            </p>
            <p className="text-[13px] text-secondary mt-1.5">
              {isZh
                ? "提取主色 · Tailwind 色阶 · 导出色卡 PNG / CSS / JSON"
                : "Dominant colors · Tailwind scale · Export PNG / CSS / JSON"}
            </p>
          </div>
        </div>

        <div className="w-full max-w-4xl mx-auto px-4 pb-16">
          <ToolArticleBody toolKey="paletteGenerator" />
        </div>
      </div>
    );
  }

  // ── WORKSPACE ──
  const whiteRatio = getContrastRatio(currentRgb, { r: 255, g: 255, b: 255 });
  const blackRatio = getContrastRatio(currentRgb, { r: 0, g: 0, b: 0 });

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
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-5 h-5 rounded-full border border-black/15 shrink-0"
            style={{ backgroundColor: baseColorHex }}
          />
          <span className="text-[13px] font-mono font-semibold text-[#1d1d1f] dark:text-white">
            {baseColorHex}
          </span>
          <span className="text-[11px] text-secondary">· {palette.length} 色</span>
        </div>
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
        {/* Visual Showcase Stage */}
        <div className="flex-1 min-h-0 overflow-y-auto bg-[#f5f5f7] dark:bg-[#121214] p-4 lg:p-6">
          <div className="max-w-3xl mx-auto space-y-5">
            {/* Image + Extracted Palette Card (always visible on PC or mobile 'palette' tab) */}
            <div className={cn("space-y-4", viewTab !== "palette" && "hidden lg:block")}>
              <div className="rounded-3xl bg-white dark:bg-[#1c1c1e] p-4 shadow-sm ring-1 ring-black/[0.06] dark:ring-white/[0.08] space-y-4">
                <div className="rounded-2xl overflow-hidden bg-[#f5f5f7] dark:bg-black/30 max-h-[240px] flex items-center justify-center">
                  <img
                    src={imageUrl}
                    alt={imageName}
                    className="max-h-[240px] w-auto object-contain"
                  />
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {palette.map((c) => {
                    const rgb = hexToRgb(c.hex) || { r: 0, g: 0, b: 0 };
                    const fg = getContrastRatio(rgb, { r: 0, g: 0, b: 0 }) > 4.5 ? "#1d1d1f" : "#ffffff";
                    const active = baseColorHex === c.hex;
                    return (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => {
                          setBaseColorHex(c.hex);
                          copyText(c.hex, `p-${c.hex}`);
                        }}
                        style={{ backgroundColor: c.hex, color: fg }}
                        className={cn(
                          "h-20 rounded-2xl p-2.5 flex flex-col justify-between text-left transition-transform hover:scale-[1.02] ring-1 ring-black/10",
                          active && "ring-2 ring-offset-2 ring-[#1d1d1f] dark:ring-white"
                        )}
                      >
                        <span className="text-[10px] opacity-80">{c.ratio}%</span>
                        <span className="text-[11px] font-mono font-semibold">
                          {copiedId === `p-${c.hex}` ? (isZh ? "已复制" : "Copied") : c.hex}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Harmonies */}
            <div className={cn("space-y-3", viewTab !== "harmonies" && "hidden lg:block")}>
              <h3 className="text-[13px] font-semibold text-[#1d1d1f] dark:text-white">
                {isZh ? `基于 ${baseColorHex} 的配色方案` : `Harmonies for ${baseColorHex}`}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {harmonies.map((h) => (
                  <div
                    key={h.key}
                    className="rounded-2xl bg-white dark:bg-[#1c1c1e] p-3.5 ring-1 ring-black/[0.06] dark:ring-white/[0.08] space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-medium text-secondary">
                        {isZh ? h.zh : h.en}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(h.colors.join(", "), h.key)}
                        className="text-[11px] text-secondary hover:text-primary"
                      >
                        {copiedId === h.key ? (isZh ? "已复制" : "Copied") : isZh ? "复制" : "Copy"}
                      </button>
                    </div>
                    <div className="flex h-10 rounded-xl overflow-hidden ring-1 ring-black/10">
                      {h.colors.map((hex, i) => (
                        <button
                          key={`${hex}-${i}`}
                          type="button"
                          onClick={() => setBaseColorHex(hex)}
                          style={{ backgroundColor: hex }}
                          title={hex}
                          className="flex-1 h-full"
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Tailwind 50-950 Scale */}
            <div className={cn("space-y-3", viewTab !== "scale" && "hidden lg:block")}>
              <div className="flex items-center justify-between">
                <h3 className="text-[13px] font-semibold text-[#1d1d1f] dark:text-white">
                  {isZh ? "Tailwind 50–950 色阶" : "Tailwind 50–950 Scale"}
                </h3>
                <button
                  type="button"
                  onClick={() => copyText(exportTailwind(), "tw-top")}
                  className="text-[11.5px] text-secondary hover:text-primary"
                >
                  {copiedId === "tw-top" ? (isZh ? "已复制配置" : "Copied") : isZh ? "复制 Tailwind" : "Copy Tailwind"}
                </button>
              </div>
              <div className="rounded-2xl bg-white dark:bg-[#1c1c1e] p-3.5 ring-1 ring-black/[0.06] dark:ring-white/[0.08] grid grid-cols-11 gap-1">
                {tailwindScale.map((st) => (
                  <button
                    key={st.name}
                    type="button"
                    onClick={() => copyText(st.hex, `tw-${st.name}`)}
                    className="flex flex-col items-center gap-1 group"
                    title={st.hex}
                  >
                    <span
                      className="w-full h-11 rounded-lg ring-1 ring-black/10 transition-transform group-hover:scale-105"
                      style={{ backgroundColor: st.hex }}
                    />
                    <span className="text-[9.5px] font-mono text-secondary">{st.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Accessibility & Color Blindness */}
            <div className={cn("space-y-3", viewTab !== "a11y" && "hidden lg:block")}>
              <h3 className="text-[13px] font-semibold text-[#1d1d1f] dark:text-white">
                {isZh ? "无障碍对比度与色盲模拟" : "Accessibility & Color Blindness"}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white dark:bg-[#1c1c1e] p-3.5 ring-1 ring-black/[0.06] dark:ring-white/[0.08] grid grid-cols-2 gap-2">
                  {[
                    { label: isZh ? "白字" : "White", ratio: whiteRatio, fg: "#ffffff" },
                    { label: isZh ? "黑字" : "Black", ratio: blackRatio, fg: "#1d1d1f" },
                  ].map((c) => (
                    <div
                      key={c.label}
                      className="rounded-xl p-3 flex flex-col justify-between ring-1 ring-black/10"
                      style={{ backgroundColor: baseColorHex, color: c.fg }}
                    >
                      <span className="text-[11px] opacity-80">{c.label}</span>
                      <div className="flex items-baseline justify-between mt-1">
                        <span className="text-[14px] font-bold tabular-nums">{c.ratio.toFixed(2)}:1</span>
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-black/20 text-white">
                          {c.ratio >= 7 ? "AAA" : c.ratio >= 4.5 ? "AA" : "Fail"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="rounded-2xl bg-white dark:bg-[#1c1c1e] p-3.5 ring-1 ring-black/[0.06] dark:ring-white/[0.08] grid grid-cols-4 gap-2">
                  {(
                    [
                      { k: "protanopia", zh: "红色盲", en: "Protan" },
                      { k: "deuteranopia", zh: "绿色盲", en: "Deutan" },
                      { k: "tritanopia", zh: "蓝色盲", en: "Tritan" },
                      { k: "achromatopsia", zh: "全色盲", en: "Mono" },
                    ] as const
                  ).map((cb) => {
                    const sim = simulateBlindness(currentRgb, cb.k);
                    return (
                      <div key={cb.k} className="flex flex-col items-center gap-1">
                        <span className="w-full h-10 rounded-xl ring-1 ring-black/10" style={{ backgroundColor: sim }} />
                        <span className="text-[10px] text-secondary">{isZh ? cb.zh : cb.en}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Right Inspector */}
        <aside className="hidden lg:flex w-[296px] shrink-0 flex-col border-l border-black/[0.06] dark:border-white/[0.08] bg-bg-base">
          <div className="h-12 px-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between shrink-0">
            <span className="text-[13px] font-semibold text-[#1d1d1f] dark:text-white truncate">
              {imageName || (isZh ? "调色板" : "Palette")}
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

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
            {/* Color Count Slider (instant real-time) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-secondary">{isZh ? "提取颜色数量" : "Color Count"}</span>
                <span className="font-semibold tabular-nums text-[#1d1d1f] dark:text-white">
                  {colorCount}
                </span>
              </div>
              <input
                type="range"
                min={3}
                max={12}
                step={1}
                value={colorCount}
                onChange={(e) => setColorCount(Number(e.target.value))}
                className="w-full h-1.5 accent-[#1d1d1f] dark:accent-white cursor-pointer"
              />
            </div>

            {/* Base Color Picker */}
            <div className="space-y-2 border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
              <span className="text-[12px] font-medium text-secondary">
                {isZh ? "当前基准色" : "Base Color"}
              </span>
              <div className="flex items-center gap-2">
                <label className="w-9 h-9 rounded-xl border border-black/15 shrink-0 overflow-hidden cursor-pointer relative">
                  <span className="block w-full h-full" style={{ backgroundColor: baseColorHex }} />
                  <input
                    type="color"
                    value={baseColorHex}
                    onChange={(e) => setBaseColorHex(e.target.value.toUpperCase())}
                    className="opacity-0 absolute inset-0 cursor-pointer"
                  />
                </label>
                <div className="flex-1 text-[12px] font-mono font-semibold text-[#1d1d1f] dark:text-white">
                  {baseColorHex}
                </div>
                <button
                  type="button"
                  onClick={() => copyText(baseColorHex, "base-hex")}
                  className="h-8 px-2.5 rounded-lg bg-[#f5f5f7] dark:bg-white/[0.06] text-[11.5px] text-secondary hover:text-primary"
                >
                  {copiedId === "base-hex" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Code Export Buttons */}
            <div className="space-y-2 border-t border-black/[0.06] dark:border-white/[0.08] pt-3">
              <span className="text-[12px] font-medium text-secondary">
                {isZh ? "一键导出代码" : "Export Code"}
              </span>
              <div className="space-y-1.5">
                {[
                  { id: "css", label: isZh ? "复制 CSS 变量" : "Copy CSS Variables", fn: exportCss },
                  { id: "tw", label: isZh ? "复制 Tailwind 配置" : "Copy Tailwind Config", fn: exportTailwind },
                  { id: "json", label: isZh ? "复制 JSON 色值数组" : "Copy JSON Array", fn: exportJson },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => copyText(item.fn(), item.id)}
                    className="w-full h-9 px-3 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] hover:bg-black/[0.06] dark:hover:bg-white/[0.1] text-[12px] font-medium text-[#1d1d1f] dark:text-white flex items-center justify-between"
                  >
                    <span>{item.label}</span>
                    {copiedId === item.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-secondary" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-black/[0.06] dark:border-white/[0.08] shrink-0">
            <button
              type="button"
              onClick={downloadPaletteCard}
              className="w-full h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13px] font-semibold flex items-center justify-center gap-2 hover:opacity-90"
            >
              <Download className="w-4 h-4" />
              <span>{isZh ? "下载色卡 PNG" : "Download Palette PNG"}</span>
            </button>
          </div>
        </aside>
      </div>

      {/* Mobile Fixed-Height Bottom Dock (0px jitter!) */}
      <div className="lg:hidden shrink-0 border-t border-black/[0.08] dark:border-white/[0.08] bg-bg-base px-3 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))] space-y-2">
        {/* Row 1: 4 View Tabs (always h-9) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar h-9">
          {(
            [
              { k: "palette", zh: "色板", en: "Palette" },
              { k: "harmonies", zh: "配色", en: "Harmonies" },
              { k: "scale", zh: "色阶", en: "Scale" },
              { k: "a11y", zh: "无障碍", en: "Contrast" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.k}
              type="button"
              onClick={() => setViewTab(tab.k)}
              className={cn(
                "h-8 px-3.5 rounded-full text-[12.5px] font-medium shrink-0 transition-colors",
                viewTab === tab.k
                  ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                  : "bg-[#f5f5f7] dark:bg-white/[0.08] text-secondary"
              )}
            >
              {isZh ? tab.zh : tab.en}
            </button>
          ))}
        </div>

        {/* Row 2: Export Code Sheet + Download Card PNG (always h-11) */}
        <div className="flex items-center gap-2 h-11">
          <button
            type="button"
            onClick={() => setMobileSheetOpen(true)}
            className="h-10 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[13px] font-medium flex items-center gap-1.5 shrink-0"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{isZh ? "数量/代码" : "Export"}</span>
          </button>
          <button
            type="button"
            onClick={downloadPaletteCard}
            className="flex-1 h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13.5px] font-semibold flex items-center justify-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            <span>{isZh ? "下载色卡" : "Download PNG"}</span>
          </button>
        </div>
      </div>

      {/* Mobile Export & Count Sheet (SOLID OPAQUE) */}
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
                {isZh ? "色板设置与代码导出" : "Settings & Export"}
              </span>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-[#f5f5f7] dark:bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-secondary">{isZh ? "提取数量" : "Colors"}</span>
                <span className="font-semibold tabular-nums">{colorCount}</span>
              </div>
              <input
                type="range"
                min={3}
                max={12}
                value={colorCount}
                onChange={(e) => setColorCount(Number(e.target.value))}
                className="w-full h-1.5 accent-[#1d1d1f] dark:accent-white"
              />
            </div>
            <div className="space-y-2">
              {[
                { id: "m-css", label: isZh ? "复制 CSS 变量" : "Copy CSS Variables", fn: exportCss },
                { id: "m-tw", label: isZh ? "复制 Tailwind 配置" : "Copy Tailwind Config", fn: exportTailwind },
                { id: "m-json", label: isZh ? "复制 JSON 数组" : "Copy JSON", fn: exportJson },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => copyText(item.fn(), item.id)}
                  className="w-full h-10 px-4 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.08] text-[13px] font-medium flex items-center justify-between"
                >
                  <span>{item.label}</span>
                  {copiedId === item.id ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4 text-secondary" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <ToolArticleDialog toolKey="paletteGenerator" open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
