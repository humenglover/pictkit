"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useDropzone } from 'react-dropzone'
import { Upload, HelpCircle, Download, PaintBucket, Palette, Check } from 'lucide-react'
import { cn } from '@/utils'
import { ToolArticleDialog, ToolArticleBody } from '@/components/ToolArticleDialog'

// --- Color Math Utilities ---
export interface RGB { r: number, g: number, b: number }
export interface HSL { h: number, s: number, l: number }

export const hexToRgb = (hex: string): RGB | null => {
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i
  hex = hex.replace(shorthandRegex, (_m, r, g, b) => r + r + g + g + b + b)
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null
}

export const rgbToHex = (r: number, g: number, b: number) => {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(x).toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }).join('').toUpperCase()
}

export const rgbToHsl = (r: number, g: number, b: number): HSL => {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b)
  let h = 0, s = 0, l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break
      case g: h = (b - r) / d + 2; break
      case b: h = (r - g) / d + 4; break
    }
    h /= 6
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) }
}

export const hslToRgb = (h: number, s: number, l: number): RGB => {
  h /= 360; s /= 100; l /= 100;
  let r, g, b;
  if (s === 0) {
    r = g = b = l; // achromatic
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) }
}

export const rgbToOklch = (r: number, g: number, b: number) => {
  let [lr, lg, lb] = [r / 255, g / 255, b / 255].map(v => v > 0.04045 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92);
  const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
  const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
  const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;
  const l_ = Math.cbrt(l), m_ = Math.cbrt(m), s_ = Math.cbrt(s);
  const L = 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_;
  const b_ok = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_;
  const C = Math.sqrt(a * a + b_ok * b_ok);
  let H = Math.atan2(b_ok, a) * (180 / Math.PI);
  if (H < 0) H += 360;
  return { l: L, c: C, h: isNaN(H) ? 0 : H };
}

export const rgbToCmyk = (r: number, g: number, b: number) => {
  let c = 1 - (r / 255), m = 1 - (g / 255), y = 1 - (b / 255);
  let k = Math.min(c, Math.min(m, y));
  if (k === 1) { c = 0; m = 0; y = 0 }
  else { c = (c - k) / (1 - k); m = (m - k) / (1 - k); y = (y - k) / (1 - k) }
  return { c: Math.round(c * 100), m: Math.round(m * 100), y: Math.round(y * 100), k: Math.round(k * 100) }
}

export const rgbToHsv = (r: number, g: number, b: number) => {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0, s = max === 0 ? 0 : d / max, v = max;
  if (max !== min) {
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), v: Math.round(v * 100) };
}

export const getLuminance = (r: number, g: number, b: number) => {
  const a = [r, g, b].map(v => {
    v /= 255
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  })
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722
}
export const getContrastRatio = (rgb1: RGB, rgb2: RGB) => {
  const lum1 = getLuminance(rgb1.r, rgb1.g, rgb1.b)
  const lum2 = getLuminance(rgb2.r, rgb2.g, rgb2.b)
  const brightest = Math.max(lum1, lum2)
  const darkest = Math.min(lum1, lum2)
  return (brightest + 0.05) / (darkest + 0.05)
}

export default function PaletteGenerator() {
  const { t } = useTranslation()
  const [showArticle, setShowArticle] = useState(false)
  const [activeTab, setActiveTab] = useState<'picker' | 'results'>('picker')

  // Image extraction state
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [extractedColors, setExtractedColors] = useState<{ hex: string }[]>([])
  const [_isExtracting, setIsExtracting] = useState(false)
  const [colorCount, setColorCount] = useState(8)
  const [baseColorHex, setBaseColorHex] = useState<string>('#409CFF')

  const imgRef = useRef<HTMLImageElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const objectUrlRef = useRef<string | null>(null)

  // Handle Drag & Drop
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return
    const file = acceptedFiles[0]
    const url = URL.createObjectURL(file)

    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    objectUrlRef.current = url
    setImagePreview(url)
    setExtractedColors([])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'image/*': [] }, maxFiles: 1
  })

  // Cleanup
  useEffect(() => {
    return () => { if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current) }
  }, [])

  // Extract Palette
  const handleExtractPalette = () => {
    const canvas = canvasRef.current
    const img = imgRef.current
    if (!canvas || !img) return

    // Draw image to canvas scaled down for fast processing
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    const MAX_DIM = 200
    let w = img.naturalWidth, h = img.naturalHeight
    if (w > MAX_DIM || h > MAX_DIM) {
      if (w > h) { h = Math.round(h * (MAX_DIM / w)); w = MAX_DIM }
      else { w = Math.round(w * (MAX_DIM / h)); h = MAX_DIM }
    }

    canvas.width = w; canvas.height = h;
    ctx.drawImage(img, 0, 0, w, h)

    setIsExtracting(true)
    setTimeout(() => {
      try {
        const imageData = ctx.getImageData(0, 0, w, h).data
        const colorMap = new Map<string, { count: number, r: number, g: number, b: number }>()

        for (let i = 0; i < imageData.length; i += 4) {
          if (imageData[i + 3] < 128) continue
          const r = Math.floor(imageData[i] / 16) * 16
          const g = Math.floor(imageData[i + 1] / 16) * 16
          const b = Math.floor(imageData[i + 2] / 16) * 16
          const hex = rgbToHex(r, g, b)

          if (!colorMap.has(hex)) colorMap.set(hex, { count: 1, r, g, b })
          else colorMap.get(hex)!.count++
        }

        const sorted = Array.from(colorMap.entries()).sort((a, b) => b[1].count - a[1].count).slice(0, 50)
        const merged: { hex: string, count: number }[] = []

        for (const [hex, data] of sorted) {
          let found = false
          for (const m of merged) {
            // merge similar
            const mRgb = hexToRgb(m.hex)!
            const dist = Math.sqrt(Math.pow(mRgb.r - data.r, 2) + Math.pow(mRgb.g - data.g, 2) + Math.pow(mRgb.b - data.b, 2))
            if (dist < 40) {
              m.count += data.count; found = true; break
            }
          }
          if (!found) merged.push({ hex, count: data.count })
        }

        merged.sort((a, b) => b.count - a.count)
        const finalPalette = merged.slice(0, colorCount).map(m => ({ hex: m.hex }))
        setExtractedColors(finalPalette)

        // Auto set base color to dominant
        if (finalPalette.length > 0) setBaseColorHex(finalPalette[0].hex)
      } finally {
        setIsExtracting(false)
      }
    }, 50)
  }

  const currentRgb = useMemo(() => hexToRgb(baseColorHex) || { r: 64, g: 156, b: 255 }, [baseColorHex])
  const currentHsl = useMemo(() => rgbToHsl(currentRgb.r, currentRgb.g, currentRgb.b), [currentRgb])
  const currentOklch = useMemo(() => rgbToOklch(currentRgb.r, currentRgb.g, currentRgb.b), [currentRgb])
  const currentHsv = useMemo(() => rgbToHsv(currentRgb.r, currentRgb.g, currentRgb.b), [currentRgb])
  const currentCmyk = useMemo(() => rgbToCmyk(currentRgb.r, currentRgb.g, currentRgb.b), [currentRgb])

  // Calculate Harmonies
  const harmonies = useMemo(() => {
    const { h, s, l } = currentHsl
    const getHex = (hue: number) => rgbToHex(...Object.values(hslToRgb((hue + 360) % 360, s, l)) as [number, number, number])
    return {
      analogous: [getHex(h - 30), baseColorHex, getHex(h + 30)],
      complementary: [baseColorHex, getHex(h + 180)],
      splitComplementary: [baseColorHex, getHex(h + 150), getHex(h + 210)],
      triadic: [baseColorHex, getHex(h + 120), getHex(h + 240)],
      tetradic: [baseColorHex, getHex(h + 90), getHex(h + 180), getHex(h + 270)],
      square: [baseColorHex, getHex(h + 90), getHex(h + 180), getHex(h + 270)]
    }
  }, [currentHsl, baseColorHex])

  // Calculate Variations
  const { tailwindShades, shades, tints } = useMemo(() => {
    const { h, s } = currentHsl

    // Tailwind scale roughly based on lightness (95 to 5)
    const twSteps = [95, 90, 80, 70, 60, 50, 40, 30, 20, 10, 5]
    const tailwindShades = twSteps.map(stepL => rgbToHex(...Object.values(hslToRgb(h, s, stepL)) as [number, number, number]))

    // Shades (Mix with black => reduce lightness to 0)
    const shades = Array.from({ length: 10 }).map((_, i) => {
      const stepL = currentHsl.l * (1 - i / 9)
      return rgbToHex(...Object.values(hslToRgb(h, s, Math.max(0, stepL))) as [number, number, number])
    })

    // Tints (Mix with white => increase lightness to 100)
    const tints = Array.from({ length: 10 }).map((_, i) => {
      const stepL = currentHsl.l + (100 - currentHsl.l) * (i / 9)
      return rgbToHex(...Object.values(hslToRgb(h, s, Math.min(100, stepL))) as [number, number, number])
    })

    return { tailwindShades, shades, tints }
  }, [currentHsl])

  const [copiedId, setCopiedId] = useState<string | null>(null)

  const copyToClipboard = async (text: string, id: string) => {
    try { 
      await navigator.clipboard.writeText(text) 
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch (e) { }
  }

  const renderHarmonyCard = (titleKey: string, colors: string[]) => (
    <div className="space-y-3">
      <div className="flex justify-between items-end">
        <h4 className="text-sm font-bold text-primary">{t(`pages.paletteGenerator.harmoniesList.${titleKey}`)}</h4>
        <button onClick={() => copyToClipboard(colors.join(', '), titleKey)} className="text-xs text-secondary hover:text-primary transition-colors flex items-center gap-1">
          {copiedId === titleKey ? <><Check size={12} /> {t('pages.paletteGenerator.export')} (Copied)</> : <><Download size={12} /> {t('pages.paletteGenerator.export')}</>}
        </button>
      </div>
      <div className="flex h-12 shadow-sm">
        {colors.map((c, i) => (
          <div key={i} className="group hover:z-50 relative flex-1 flex items-center justify-center cursor-pointer transition-transform hover:scale-105 first:rounded-l-2xl last:rounded-r-2xl" style={{ backgroundColor: c }} onClick={() => setBaseColorHex(c)}>
            {c === baseColorHex && <div className="w-1.5 h-1.5 rounded-full bg-white/70 shadow-sm" />}
            <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-black/90 text-white text-[10px] font-mono py-1 px-1.5 rounded shadow-lg pointer-events-none whitespace-nowrap transition-opacity">
              {c.toUpperCase()}
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="absolute inset-0 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden w-full">
      {/* Mobile Header */}
      <div className="md:hidden px-4 py-3 border-b border-border-default flex items-center justify-between shrink-0 bg-white dark:bg-bg-surface">
        <h2 className="text-sm font-bold text-primary flex items-center gap-2">
          <Palette size={16} className="text-blue" />
          {t('tools.paletteGenerator', 'Palette')}
        </h2>
        <button onClick={() => setShowArticle(true)} className="p-1.5 text-tertiary hover:text-blue transition-colors rounded-full bg-bg-muted">
          <HelpCircle size={15} />
        </button>
      </div>

      {/* Left Sidebar */}
      <div className={cn("flex-1 md:flex-none flex flex-col w-full md:w-[280px] lg:w-[320px] shrink-0 bg-white dark:bg-bg-surface md:border-r border-border-default z-10 overflow-y-auto custom-scrollbar", activeTab === 'results' && "hidden md:flex")}>
        <div className="p-3 sm:p-4 md:p-5 flex-1 space-y-4 md:space-y-6">

          {/* PC Title & Help (Hidden on Mobile) */}
          <h2 className="hidden md:flex text-sm font-bold text-primary items-center justify-between">
            <span className="flex items-center gap-2">
              <Palette size={16} className="text-blue" />
              {t('tools.paletteGenerator', 'Palette Generator')}
            </span>
            <button onClick={() => setShowArticle(true)} className="p-1 text-tertiary hover:text-blue transition-colors rounded-full">
              <HelpCircle size={16} />
            </button>
          </h2>

          <div className="space-y-2 md:space-y-3">
            <h3 className="text-sm font-bold text-primary flex items-center gap-2">
              <PaintBucket size={16} /> {t('pages.paletteGenerator.imagePick')}
            </h3>

            {!imagePreview ? (
              <div {...getRootProps()} className={cn("border-2 border-dashed rounded-2xl p-6 md:p-8 text-center cursor-pointer transition-all duration-200 group mt-4", isDragActive ? "border-blue bg-blue/5 scale-[0.98]" : "border-border-default hover:border-blue/50 hover:bg-bg-subtle")}>
                <input {...getInputProps()} />
                <div className="w-14 h-14 bg-blue/10 text-blue rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Upload size={28} />
                </div>
                <p className="text-base font-bold text-primary mb-1">{t('pages.paletteGenerator.uploadHint')}</p>
                <p className="text-sm text-secondary">{t('pages.paletteGenerator.uploadDesc')}</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div {...getRootProps()} className="relative rounded-xl overflow-hidden border border-border-default bg-bg-muted aspect-video flex items-center justify-center group cursor-pointer">
                  <input {...getInputProps()} />
                  <img ref={imgRef} src={imagePreview} alt="Preview" className="max-w-full max-h-full object-contain transition-opacity group-hover:opacity-50" crossOrigin="anonymous" onLoad={handleExtractPalette} />
                  <canvas ref={canvasRef} className="hidden" />
                  
                  {/* Hover Overlay Hint */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white pointer-events-none">
                    <Upload size={24} className="mb-2" />
                    <span className="text-sm font-medium">{t('pages.paletteGenerator.clickToReselect', 'Click or drag to re-upload')}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 bg-bg-subtle p-3 rounded-lg border border-border-default">
                  <span className="text-xs text-secondary shrink-0">{t('pages.paletteGenerator.colorCount')}</span>
                  <input type="range" min="5" max="12" step="1" value={colorCount} onChange={e => setColorCount(Number(e.target.value))} className="flex-1 accent-blue h-1.5 bg-bg-muted rounded-lg appearance-none cursor-pointer" onMouseUp={handleExtractPalette} onTouchEnd={handleExtractPalette} />
                  <span className="text-xs font-mono text-primary w-4">{colorCount}</span>
                </div>
              </div>
            )}
          </div>

          {/* Extracted Palette */}
          {extractedColors.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-primary">{t('pages.paletteGenerator.imagePalette')}</h3>
              <div className="flex flex-wrap gap-2 p-4 bg-bg-subtle border border-border-default rounded-xl">
                {extractedColors.map((c, i) => (
                  <button key={i} onClick={() => setBaseColorHex(c.hex)} className={cn("w-10 h-10 rounded-lg shadow-sm border border-border-strong hover:scale-110 transition-transform", baseColorHex === c.hex && "ring-2 ring-blue ring-offset-2 dark:ring-offset-bg-surface")} style={{ backgroundColor: c.hex }} title={c.hex} />
                ))}
              </div>
            </div>
          )}

          {/* Manual Base Color (Only shown if image is uploaded) */}
          {imagePreview && (
            <div className="space-y-3 pt-4 border-t border-border-default">
              <h3 className="text-sm font-bold text-primary">{t('pages.paletteGenerator.currentColor')}</h3>
              <div className="flex gap-2">
                <div className="relative w-10 shrink-0 rounded-lg border border-border-strong shadow-sm overflow-hidden" style={{ backgroundColor: baseColorHex }}>
                  <input type="color" value={baseColorHex} onChange={e => setBaseColorHex(e.target.value)} className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" />
                </div>
                <input type="text" value={baseColorHex} onChange={e => setBaseColorHex(e.target.value)} className="flex-1 min-w-0 bg-white dark:bg-bg-base border border-border-strong rounded-lg px-3 py-2 text-sm text-primary font-mono outline-none focus:border-blue transition-colors" />
              </div>
            </div>
          )}

          {/* Mobile Empty State Documentation */}
          {!imagePreview && (
            <div className="md:hidden mt-8 pt-8 border-t border-border-default">
              <ToolArticleBody toolKey="paletteGenerator" />
            </div>
          )}

        </div>
      </div>

      {/* Right Content */}
      <div className={cn("flex-1 overflow-y-auto custom-scrollbar", activeTab === 'picker' && "hidden md:block")}>
        {!imagePreview ? (
          <div className="w-full h-full flex flex-col items-center">
            <div className="w-full max-w-4xl px-4 pt-12 pb-16 mx-auto flex flex-col items-center">
              <div className="w-full border-2 border-dashed border-border-default rounded-3xl flex flex-col items-center justify-center py-16 px-8 bg-white dark:bg-bg-surface shadow-sm mb-8 opacity-60 pointer-events-none">
                <Palette size={32} className="text-tertiary mb-4" />
                <h3 className="text-xl font-bold text-secondary mb-2">{t('pages.paletteGenerator.empty.title', 'Palette Generator')}</h3>
                <p className="text-sm text-tertiary text-center">{t('pages.paletteGenerator.empty.desc', 'Upload an image to start generating professional design palettes.')}</p>
              </div>
              <ToolArticleBody toolKey="paletteGenerator" />
            </div>
          </div>
        ) : (
          <div className="space-y-4 md:space-y-6 px-3 sm:px-4 md:px-6 lg:px-8 py-4 md:py-6 pb-20 md:pb-24">

          {/* Top Info Header */}
          <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-3 md:gap-4 p-4 md:p-6 rounded-2xl border border-border-default bg-bg-surface shadow-sm">
            <div className="flex items-center gap-3 md:gap-4 flex-wrap">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full border border-border-strong shadow-inner shrink-0" style={{ backgroundColor: baseColorHex }} />
              <div className="flex items-center gap-2 md:gap-3 text-xs md:text-sm font-mono text-primary flex-wrap">
                <span><span className="text-secondary mr-1">Hex</span>{baseColorHex}</span>
                <span><span className="text-secondary mr-1">RGB</span>{currentRgb.r}, {currentRgb.g}, {currentRgb.b}</span>
                <span><span className="text-secondary mr-1">HSL</span>{currentHsl.h}, {currentHsl.s}, {currentHsl.l}</span>
                <span><span className="text-secondary mr-1">OKLCH</span>{currentOklch.l.toFixed(2)}, {currentOklch.c.toFixed(2)}, {Math.round(currentOklch.h)}</span>
              </div>
            </div>

            {/* Gradient Strip */}
            <div className="flex items-center gap-4 w-full xl:w-auto">
              <div className="flex-1 xl:w-64 h-5 md:h-6 rounded-full overflow-hidden flex shadow-inner">
                {Array.from({ length: 10 }).map((_, i) => {
                  const stepL = 95 - (i * 9);
                  const color = rgbToHex(...Object.values(hslToRgb(currentHsl.h, currentHsl.s, Math.max(0, stepL))) as [number, number, number]);
                  return <div key={i} className="flex-1 h-full cursor-pointer hover:opacity-80" style={{ backgroundColor: color }} onClick={() => setBaseColorHex(color)} />
                })}
              </div>
            </div>
          </div>

          {/* Harmonies */}
          <section className="space-y-3 md:space-y-4">
            <h2 className="text-base md:text-lg font-bold text-primary border-b border-border-default pb-2">{t('pages.paletteGenerator.harmonies')}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              {renderHarmonyCard('analogous', harmonies.analogous)}
              {renderHarmonyCard('complementary', harmonies.complementary)}
              {renderHarmonyCard('splitComplementary', harmonies.splitComplementary)}
              {renderHarmonyCard('triadic', harmonies.triadic)}
              {renderHarmonyCard('tetradic', harmonies.tetradic)}
              {renderHarmonyCard('square', harmonies.square)}
            </div>
          </section>

          {/* Variations */}
          <section className="space-y-4 md:space-y-6">
            <div className="flex items-center justify-between cursor-pointer border-b border-border-default pb-2">
              <h2 className="text-base md:text-lg font-bold text-primary">{t('pages.paletteGenerator.variations')}</h2>
            </div>

            <div className="space-y-4 md:space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-primary">{t('pages.paletteGenerator.variationsList.tailwind')}</span>
                  <button onClick={() => copyToClipboard(tailwindShades.join(', '), 'tailwind')} className="text-xs text-secondary hover:text-primary flex items-center gap-1">
                    {copiedId === 'tailwind' ? <><Check size={12} /> {t('pages.paletteGenerator.export')} (Copied)</> : <><Download size={12} /> {t('pages.paletteGenerator.export')}</>}
                  </button>
                </div>
                <div className="flex h-12 shadow-sm">
                  {tailwindShades.map((c, i) => (
                    <div key={i} className="group hover:z-50 relative flex-1 cursor-pointer transition-transform hover:scale-105 first:rounded-l-xl last:rounded-r-xl" style={{ backgroundColor: c }} onClick={() => setBaseColorHex(c)}>
                      <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-black/90 text-white text-[10px] font-mono py-1 px-1.5 rounded shadow-lg pointer-events-none whitespace-nowrap transition-opacity">
                        {c.toUpperCase()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-primary">{t('pages.paletteGenerator.variationsList.shades')}</span>
                  <button onClick={() => copyToClipboard(shades.join(', '), 'shades')} className="text-xs text-secondary hover:text-primary flex items-center gap-1">
                    {copiedId === 'shades' ? <><Check size={12} /> {t('pages.paletteGenerator.export')} (Copied)</> : <><Download size={12} /> {t('pages.paletteGenerator.export')}</>}
                  </button>
                </div>
                <div className="flex h-12 shadow-sm">
                  {shades.map((c, i) => (
                    <div key={i} className="group hover:z-50 relative flex-1 cursor-pointer transition-transform hover:scale-105 first:rounded-l-xl last:rounded-r-xl" style={{ backgroundColor: c }} onClick={() => setBaseColorHex(c)}>
                      <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-black/90 text-white text-[10px] font-mono py-1 px-1.5 rounded shadow-lg pointer-events-none whitespace-nowrap transition-opacity">
                        {c.toUpperCase()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-primary">{t('pages.paletteGenerator.variationsList.tints')}</span>
                  <button onClick={() => copyToClipboard(tints.join(', '), 'tints')} className="text-xs text-secondary hover:text-primary flex items-center gap-1">
                    {copiedId === 'tints' ? <><Check size={12} /> {t('pages.paletteGenerator.export')} (Copied)</> : <><Download size={12} /> {t('pages.paletteGenerator.export')}</>}
                  </button>
                </div>
                <div className="flex h-12 shadow-sm">
                  {tints.map((c, i) => (
                    <div key={i} className="group hover:z-50 relative flex-1 cursor-pointer transition-transform hover:scale-105 first:rounded-l-xl last:rounded-r-xl" style={{ backgroundColor: c }} onClick={() => setBaseColorHex(c)}>
                      <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-black/90 text-white text-[10px] font-mono py-1 px-1.5 rounded shadow-lg pointer-events-none whitespace-nowrap transition-opacity">
                        {c.toUpperCase()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Conversions Table */}
          <section className="space-y-4">
            <div className="border-b border-border-default pb-2">
              <h2 className="text-lg font-bold text-primary">{t('pages.paletteGenerator.conversion')}</h2>
            </div>
            <div className="rounded-xl border border-border-default overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-bg-subtle text-secondary font-medium">
                  <tr>
                    <th className="p-3 border-b border-border-default">Code</th>
                    <th className="p-3 border-b border-border-default">Value</th>
                    <th className="p-3 border-b border-border-default">HTML/CSS</th>
                  </tr>
                </thead>
                <tbody className="bg-bg-surface text-primary divide-y divide-border-default">
                  <tr>
                    <td className="p-3 font-medium">Hex</td>
                    <td className="p-3 font-mono">{baseColorHex.replace('#', '')}</td>
                    <td className="p-3 font-mono">{baseColorHex}</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-medium">RGB</td>
                    <td className="p-3 font-mono">{currentRgb.r}, {currentRgb.g}, {currentRgb.b}</td>
                    <td className="p-3 font-mono">rgb({currentRgb.r}, {currentRgb.g}, {currentRgb.b})</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-medium">HSL</td>
                    <td className="p-3 font-mono">{currentHsl.h}, {currentHsl.s}%, {currentHsl.l}%</td>
                    <td className="p-3 font-mono">hsl({currentHsl.h}, {currentHsl.s}%, {currentHsl.l}%)</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-medium">HSV</td>
                    <td className="p-3 font-mono">{currentHsv.h}, {currentHsv.s}%, {currentHsv.v}%</td>
                    <td className="p-3 font-mono">hsv({currentHsv.h}, {currentHsv.s}%, {currentHsv.v}%)</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-medium">OKLCH</td>
                    <td className="p-3 font-mono">{currentOklch.l.toFixed(2)}, {currentOklch.c.toFixed(2)}, {Math.round(currentOklch.h)}</td>
                    <td className="p-3 font-mono">oklch({currentOklch.l.toFixed(2)} {currentOklch.c.toFixed(2)} {Math.round(currentOklch.h)})</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-medium">CMYK</td>
                    <td className="p-3 font-mono">{currentCmyk.c}, {currentCmyk.m}, {currentCmyk.y}, {currentCmyk.k}</td>
                    <td className="p-3 font-mono">-</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* Contrast Checker */}
          <section className="space-y-3 md:space-y-4">
            <div className="border-b border-border-default pb-2">
              <h2 className="text-base md:text-lg font-bold text-primary">{t('pages.paletteGenerator.contrastChecker')}</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              {/* White Background */}
              <div className="border border-border-default rounded-xl overflow-hidden bg-bg-surface">
                <div className="p-3 md:p-4 flex items-center justify-between border-b border-border-default">
                  <h3 className="text-sm font-bold text-primary">{t('pages.paletteGenerator.contrast.whiteBg')}</h3>
                  <span className={cn("text-[10px] md:text-xs font-bold px-2 py-1 rounded-md", getContrastRatio(currentRgb, { r: 255, g: 255, b: 255 }) >= 4.5 ? "bg-green/10 text-green" : "bg-red/10 text-red")}>
                    {getContrastRatio(currentRgb, { r: 255, g: 255, b: 255 }).toFixed(2)}:1
                  </span>
                </div>
                <div className="h-24 md:h-32 flex flex-col items-center justify-center p-4 bg-white" style={{ color: baseColorHex }}>
                  <div className="text-xl md:text-2xl font-bold mb-1">{getContrastRatio(currentRgb, { r: 255, g: 255, b: 255 }).toFixed(2)}</div>
                  <div className="text-xs md:text-sm font-medium opacity-80">{t('pages.paletteGenerator.contrast.normalTextOnWhite')}</div>
                </div>
                <div className="p-3 md:p-4 grid grid-cols-3 gap-2 text-center text-xs border-t border-border-default">
                  <div>
                    <div className="text-secondary mb-1 text-[10px] md:text-xs">{t('pages.paletteGenerator.contrast.smallText')}</div>
                    <div className="font-bold">{getContrastRatio(currentRgb, { r: 255, g: 255, b: 255 }) >= 4.5 ? <span className="text-green">AA ✓</span> : <span className="text-red">AA ✗</span>}</div>
                  </div>
                  <div>
                    <div className="text-secondary mb-1 text-[10px] md:text-xs">{t('pages.paletteGenerator.contrast.largeText')}</div>
                    <div className="font-bold">{getContrastRatio(currentRgb, { r: 255, g: 255, b: 255 }) >= 3.0 ? <span className="text-green">AA ✓</span> : <span className="text-red">AA ✗</span>}</div>
                  </div>
                  <div>
                    <div className="text-secondary mb-1 text-[10px] md:text-xs">{t('pages.paletteGenerator.contrast.uiElement')}</div>
                    <div className="font-bold">{getContrastRatio(currentRgb, { r: 255, g: 255, b: 255 }) >= 3.0 ? <span className="text-green">AA ✓</span> : <span className="text-red">AA ✗</span>}</div>
                  </div>
                </div>
              </div>

              {/* Black Background */}
              <div className="border border-border-default rounded-xl overflow-hidden bg-bg-surface">
                <div className="p-3 md:p-4 flex items-center justify-between border-b border-border-default">
                  <h3 className="text-sm font-bold text-primary">{t('pages.paletteGenerator.contrast.blackBg')}</h3>
                  <span className={cn("text-[10px] md:text-xs font-bold px-2 py-1 rounded-md", getContrastRatio(currentRgb, { r: 0, g: 0, b: 0 }) >= 4.5 ? "bg-green/10 text-green" : "bg-red/10 text-red")}>
                    {getContrastRatio(currentRgb, { r: 0, g: 0, b: 0 }).toFixed(2)}:1
                  </span>
                </div>
                <div className="h-24 md:h-32 flex flex-col items-center justify-center p-4 bg-black" style={{ color: baseColorHex }}>
                  <div className="text-xl md:text-2xl font-bold mb-1">{getContrastRatio(currentRgb, { r: 0, g: 0, b: 0 }).toFixed(2)}</div>
                  <div className="text-xs md:text-sm font-medium opacity-80">{t('pages.paletteGenerator.contrast.normalTextOnBlack')}</div>
                </div>
                <div className="p-3 md:p-4 grid grid-cols-3 gap-2 text-center text-xs border-t border-border-default">
                  <div>
                    <div className="text-secondary mb-1 text-[10px] md:text-xs">{t('pages.paletteGenerator.contrast.smallText')}</div>
                    <div className="font-bold">{getContrastRatio(currentRgb, { r: 0, g: 0, b: 0 }) >= 4.5 ? <span className="text-green">AA ✓</span> : <span className="text-red">AA ✗</span>}</div>
                  </div>
                  <div>
                    <div className="text-secondary mb-1 text-[10px] md:text-xs">{t('pages.paletteGenerator.contrast.largeText')}</div>
                    <div className="font-bold">{getContrastRatio(currentRgb, { r: 0, g: 0, b: 0 }) >= 3.0 ? <span className="text-green">AA ✓</span> : <span className="text-red">AA ✗</span>}</div>
                  </div>
                  <div>
                    <div className="text-secondary mb-1 text-[10px] md:text-xs">{t('pages.paletteGenerator.contrast.uiElement')}</div>
                    <div className="font-bold">{getContrastRatio(currentRgb, { r: 0, g: 0, b: 0 }) >= 3.0 ? <span className="text-green">AA ✓</span> : <span className="text-red">AA ✗</span>}</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Color Blindness */}
          <section className="space-y-3 md:space-y-4">
            <div className="border-b border-border-default pb-2">
              <h2 className="text-base md:text-lg font-bold text-primary">{t('pages.paletteGenerator.colorBlindness')}</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              {/* Note: In a real app we'd use color matrix transformations, here we approximate or just show the base color with a CSS filter if possible. We will use a simple CSS filter approximation class if available, or just render the color block. */}
              <div className="space-y-1 md:space-y-2">
                <div className="text-xs md:text-sm font-medium text-primary">{t('pages.paletteGenerator.blindness.protanopia')}</div>
                <div className="h-16 md:h-20 rounded-xl shadow-sm" style={{ backgroundColor: baseColorHex, filter: 'url(#protanopia)' }} />
              </div>
              <div className="space-y-1 md:space-y-2">
                <div className="text-xs md:text-sm font-medium text-primary">{t('pages.paletteGenerator.blindness.deuteranopia')}</div>
                <div className="h-16 md:h-20 rounded-xl shadow-sm" style={{ backgroundColor: baseColorHex, filter: 'url(#deuteranopia)' }} />
              </div>
              <div className="space-y-1 md:space-y-2">
                <div className="text-xs md:text-sm font-medium text-primary">{t('pages.paletteGenerator.blindness.tritanopia')}</div>
                <div className="h-16 md:h-20 rounded-xl shadow-sm" style={{ backgroundColor: baseColorHex, filter: 'url(#tritanopia)' }} />
              </div>
              <div className="space-y-1 md:space-y-2">
                <div className="text-xs md:text-sm font-medium text-primary">{t('pages.paletteGenerator.blindness.achromatopsia')}</div>
                <div className="h-16 md:h-20 rounded-xl shadow-sm" style={{ backgroundColor: baseColorHex, filter: 'grayscale(100%)' }} />
              </div>
            </div>

            {/* SVG Filters for color blindness approximation */}
            <svg className="hidden">
              <defs>
                <filter id="protanopia">
                  <feColorMatrix type="matrix" values="0.567, 0.433, 0, 0, 0  0.558, 0.442, 0, 0, 0  0, 0.242, 0.758, 0, 0  0, 0, 0, 1, 0" />
                </filter>
                <filter id="deuteranopia">
                  <feColorMatrix type="matrix" values="0.625, 0.375, 0, 0, 0  0.7, 0.3, 0, 0, 0  0, 0.3, 0.7, 0, 0  0, 0, 0, 1, 0" />
                </filter>
                <filter id="tritanopia">
                  <feColorMatrix type="matrix" values="0.95, 0.05, 0, 0, 0  0, 0.433, 0.567, 0, 0  0, 0.475, 0.525, 0, 0  0, 0, 0, 1, 0" />
                </filter>
              </defs>
            </svg>
          </section>

        </div>
        )}
      </div>

      {/* Mobile Tabs (Bottom) - Only show if image is uploaded */}
      {imagePreview && (
        <div className="md:hidden flex border-t border-border-default bg-bg-surface shrink-0 z-20" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          <button onClick={() => setActiveTab('picker')} className={cn("flex-1 py-2 text-[10px] sm:text-xs font-bold flex flex-col items-center justify-center gap-1 transition-colors", activeTab === 'picker' ? "text-blue" : "text-secondary hover:bg-bg-subtle")}>
            <PaintBucket size={20} />
            {t('pages.paletteGenerator.imagePick')}
          </button>
          <button onClick={() => setActiveTab('results')} className={cn("flex-1 py-2 text-[10px] sm:text-xs font-bold flex flex-col items-center justify-center gap-1 transition-colors", activeTab === 'results' ? "text-blue" : "text-secondary hover:bg-bg-subtle")}>
            <Palette size={20} />
            {t('pages.paletteGenerator.variations')}
          </button>
        </div>
      )}

      <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="paletteGenerator" />
    </div>
  )
}
