"use client";

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useDropzone } from 'react-dropzone'
import { Upload, Copy, Check, MousePointer2, Pipette, Palette, HelpCircle } from 'lucide-react'
import { cn } from '@/utils'
import { ToolArticleDialog, ToolArticleBody } from '@/components/ToolArticleDialog'

// --- Color Math Utilities ---
interface RGB { r: number, g: number, b: number }
interface HSL { h: number, s: number, l: number }

const hexToRgb = (hex: string): RGB | null => {
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i
  hex = hex.replace(shorthandRegex, (_m, r, g, b) => r + r + g + g + b + b)
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null
}

const rgbToHex = (r: number, g: number, b: number) => {
  return '#' + [r, g, b].map(x => {
    const hex = Math.round(x).toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }).join('').toUpperCase()
}

const rgbToHsl = (r: number, g: number, b: number): HSL => {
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

const hslToRgb = (h: number, s: number, l: number): RGB => {
  h /= 360; s /= 100; l /= 100;
  let r, g, b;
  if (s === 0) {
    r = g = b = l; // achromatic
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) }
}

const rgbToCmyk = (r: number, g: number, b: number) => {
  let c = 1 - (r / 255)
  let m = 1 - (g / 255)
  let y = 1 - (b / 255)
  let k = Math.min(c, Math.min(m, y))
  
  if (k === 1) { c = 0; m = 0; y = 0 } 
  else {
    c = (c - k) / (1 - k)
    m = (m - k) / (1 - k)
    y = (y - k) / (1 - k)
  }
  return { c: Math.round(c*100), m: Math.round(m*100), y: Math.round(y*100), k: Math.round(k*100) }
}

// Luminance and Contrast (WCAG)
const getLuminance = (r: number, g: number, b: number) => {
  const a = [r, g, b].map(v => {
    v /= 255
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  })
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722
}
const getContrastRatio = (rgb1: RGB, rgb2: RGB) => {
  const lum1 = getLuminance(rgb1.r, rgb1.g, rgb1.b)
  const lum2 = getLuminance(rgb2.r, rgb2.g, rgb2.b)
  const brightest = Math.max(lum1, lum2)
  const darkest = Math.min(lum1, lum2)
  return (brightest + 0.05) / (darkest + 0.05)
}


export default function ColorPicker() {
  const { t } = useTranslation()
  const [currentColorHex, setCurrentColorHex] = useState<string>('#3B82F6')
  const [historyColors, setHistoryColors] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('color-picker-history')
      if (saved) return JSON.parse(saved)
    } catch (e) {}
    return ['#3B82F6']
  })
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [manualInput, setManualInput] = useState<string>('#3B82F6')
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [mobileTab, setMobileTab] = useState<'picker' | 'results'>('picker')
  const [showArticle, setShowArticle] = useState(false)
  
  // Magnifier & Canvas States
  const [hoverColor, setHoverColor] = useState<string | null>(null)
  const [hoverPos, setHoverPos] = useState<{x: number, y: number} | null>(null)
  
  // Extraction States
  const [extractedColors, setExtractedColors] = useState<{hex: string, rgb: RGB, hsl: HSL, ratio: number, count: number}[]>([])
  const [isExtracting, setIsExtracting] = useState(false)
  const [sortBy, setSortBy] = useState<'ratio' | 'hue' | 'sat' | 'lum'>('ratio')

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)
  
  const hasEyeDropper = 'EyeDropper' in window

  // Derived Color Formats
  const { currentRgb, currentHsl, currentCmyk } = useMemo(() => {
    const rgb = hexToRgb(currentColorHex) || { r: 227, g: 227, b: 227 }
    return {
      currentRgb: rgb,
      currentHsl: rgbToHsl(rgb.r, rgb.g, rgb.b),
      currentCmyk: rgbToCmyk(rgb.r, rgb.g, rgb.b)
    }
  }, [currentColorHex])

  // Palette Generation
  const { mono, comp, analog, lightHex, darkHex } = useMemo(() => {
    // Generate light and dark shades for CSS variables
    const lightL = Math.min(100, currentHsl.l + 20)
    const lightRgb = hslToRgb(currentHsl.h, currentHsl.s, lightL)
    const darkL = Math.max(0, currentHsl.l - 20)
    const darkRgb = hslToRgb(currentHsl.h, currentHsl.s, darkL)

    const mono = Array.from({length: 8}).map((_, i) => {
      const l = 95 - i * (80 / 7)
      const rgb = hslToRgb(currentHsl.h, currentHsl.s, l)
      return rgbToHex(rgb.r, rgb.g, rgb.b)
    })
    
    const comp = Array.from({length: 8}).map((_, i) => {
      const hue = i < 4 ? (currentHsl.h + 180) % 360 : currentHsl.h
      const l = 85 - (i % 4) * 15
      const rgb = hslToRgb(hue, currentHsl.s, l)
      return rgbToHex(rgb.r, rgb.g, rgb.b)
    })
    
    const analog = Array.from({length: 8}).map((_, i) => {
      const hue = (currentHsl.h - 45 + (i * (90 / 7)) + 360) % 360
      const rgb = hslToRgb(hue, currentHsl.s, currentHsl.l)
      return rgbToHex(rgb.r, rgb.g, rgb.b)
    })

    return {
      mono,
      comp,
      analog,
      lightHex: rgbToHex(lightRgb.r, lightRgb.g, lightRgb.b),
      darkHex: rgbToHex(darkRgb.r, darkRgb.g, darkRgb.b)
    }
  }, [currentHsl])
  
  // Contrast Checking
  const { bestTextIsBlack } = useMemo(() => {
    const w = getContrastRatio(currentRgb, {r: 255, g: 255, b: 255})
    const b = getContrastRatio(currentRgb, {r: 0, g: 0, b: 0})
    return { bestTextIsBlack: b > w }
  }, [currentRgb])

  // Use Ref to track the latest object URL accurately for unmount cleanup
  const objectUrlRef = useRef<string | null>(null)

  // Handle Drag & Drop
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return
    const file = acceptedFiles[0]
    const url = URL.createObjectURL(file)
    
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
    }
    
    objectUrlRef.current = url
    setImagePreview(url)
    setExtractedColors([]) // Reset extraction
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 1,
    multiple: false
  })

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current)
      }
    }
  }, [])

  const copyToClipboard = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch (e) {
      console.error('Clipboard write failed', e)
    }
  }

  const handleSetColor = (hex: string) => {
    setCurrentColorHex(hex)
    setManualInput(hex)
    setHistoryColors(prev => {
      const filtered = prev.filter(c => c !== hex)
      const next = [hex, ...filtered].slice(0, 24)
      try {
        localStorage.setItem('color-picker-history', JSON.stringify(next))
      } catch (e) {}
      return next
    })
  }

  // Canvas Image Picker
  const getCanvasPixelColor = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    const x = (e.clientX - rect.left) * scaleX
    const y = (e.clientY - rect.top) * scaleY
    
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return null
    
    const pixel = ctx.getImageData(x, y, 1, 1).data
    return rgbToHex(pixel[0], pixel[1], pixel[2])
  }

  const handleImageClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const hex = getCanvasPixelColor(e)
    if (hex) handleSetColor(hex)
  }

  const rafRef = useRef<number | null>(null)

  const handleImageMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    // Save coordinates to use inside requestAnimationFrame
    const clientX = e.clientX
    const clientY = e.clientY
    const currentTarget = e.currentTarget
    
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    
    rafRef.current = requestAnimationFrame(() => {
      // Create a mock event with needed properties
      const hex = getCanvasPixelColor({ clientX, clientY } as React.MouseEvent<HTMLCanvasElement>)
      if (hex) {
        setHoverColor(hex)
        const rect = currentTarget.getBoundingClientRect()
        setHoverPos({
          x: clientX - rect.left,
          y: clientY - rect.top
        })
      }
    })
  }

  const handleImageMouseLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    setHoverColor(null)
    setHoverPos(null)
  }

  const extractPalette = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    setIsExtracting(true)
    setTimeout(() => {
      try {
        const imageData = ctx.getImageData(0, 0, width, height).data
        const colorMap = new Map<string, {count: number, r: number, g: number, b: number}>()
        const step = 4 * 16 // sample every 16th pixel for performance
        let totalPixels = 0

        for(let i=0; i<imageData.length; i+=step) {
          const r = imageData[i], g = imageData[i+1], b = imageData[i+2], a = imageData[i+3]
          if (a < 128) continue // skip transparent
          
          // Quantize to 16 levels (16x16x16 = 4096 colors) for better grouping
          const qR = Math.floor(r/16)*16
          const qG = Math.floor(g/16)*16
          const qB = Math.floor(b/16)*16
          
          // Smooth out edge values
          const sR = Math.min(255, Math.max(0, qR))
          const sG = Math.min(255, Math.max(0, qG))
          const sB = Math.min(255, Math.max(0, qB))
          
          const hex = rgbToHex(sR, sG, sB)
          
          if (!colorMap.has(hex)) {
            colorMap.set(hex, {count: 1, r: sR, g: sG, b: sB})
          } else {
            colorMap.get(hex)!.count++
          }
          totalPixels++
        }

        // Sort by count and take top 50 before similarity merging
        const sorted = Array.from(colorMap.entries())
          .sort((a,b) => b[1].count - a[1].count)
          .slice(0, 50)
          
        // Merge visually similar colors (distance < 40 in RGB space)
        const merged: {hex: string, rgb: RGB, hsl: HSL, count: number, ratio: number}[] = []
        
        for (const [hex, data] of sorted) {
          let found = false
          for (const m of merged) {
            const dist = Math.sqrt(Math.pow(m.rgb.r - data.r, 2) + Math.pow(m.rgb.g - data.g, 2) + Math.pow(m.rgb.b - data.b, 2))
            if (dist < 40) {
              m.count += data.count
              m.ratio = (m.count / totalPixels) * 100
              found = true
              break
            }
          }
          if (!found) {
            const ratio = (data.count / totalPixels) * 100
            if (ratio > 0.5) { // Filter out extreme noise (< 0.5%)
              merged.push({
                hex,
                rgb: {r: data.r, g: data.g, b: data.b},
                hsl: rgbToHsl(data.r, data.g, data.b),
                count: data.count,
                ratio
              })
            }
          }
        }
        
        // Final Top 12
        merged.sort((a,b) => b.count - a.count)
        const finalColors = merged.slice(0, 12)
        setExtractedColors(finalColors)
        if (finalColors.length > 0) {
          handleSetColor(finalColors[0].hex)
        }
      } catch (e) {
        console.error("Color extraction failed", e)
      } finally {
        setIsExtracting(false)
      }
    }, 100)
  }

  const drawImageToCanvas = () => {
    const canvas = canvasRef.current
    const img = imgRef.current
    if (!canvas || !img) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    
    // Scale down image to avoid canvas memory bloat (max 2000px)
    let width = img.naturalWidth
    let height = img.naturalHeight
    const maxDim = 2000
    if (width > maxDim || height > maxDim) {
      if (width > height) {
        height = Math.round(height * (maxDim / width))
        width = maxDim
      } else {
        width = Math.round(width * (maxDim / height))
        height = maxDim
      }
    }
    
    canvas.width = width
    canvas.height = height
    ctx.drawImage(img, 0, 0, width, height)
    
    extractPalette(ctx, canvas.width, canvas.height)
  }

  // Native EyeDropper
  const startScreenPicker = async () => {
    if (!hasEyeDropper) return
    try {
      // @ts-ignore
      const eyeDropper = new window.EyeDropper()
      const result = await eyeDropper.open()
      handleSetColor(result.sRGBHex.toUpperCase())
    } catch (e) {
      console.log('EyeDropper cancelled or failed', e)
    }
  }

  const handleManualApply = () => {
    if (/^#?([a-f\d]{3}|[a-f\d]{6})$/i.test(manualInput)) {
      const hex = manualInput.startsWith('#') ? manualInput : '#' + manualInput
      handleSetColor(hex.toUpperCase())
    }
  }

  return (
    <div className="absolute inset-0 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden theme-transition w-full">
      {/* Left Sidebar */}
      <div className={cn(
        "flex-col w-full md:w-[280px] lg:w-[320px] shrink-0 bg-white dark:bg-bg-surface md:border-r border-border-default z-10 md:overflow-y-auto custom-scrollbar",
        mobileTab === 'picker' ? "flex flex-1 min-h-0 overflow-y-auto" : "hidden md:flex"
      )}>
        {/* Mobile Header (Hidden on PC) */}
        <div className="md:hidden px-4 py-3 border-b border-border-default flex items-center justify-between shrink-0">
          <h2 className="text-sm font-bold text-primary flex items-center gap-2">
            <Pipette size={16} className="text-blue" />
            {t('tools.colorPicker', 'Color Picker')}
          </h2>
          <button onClick={() => setShowArticle(true)} className="p-1.5 text-tertiary hover:text-blue transition-colors rounded-full bg-bg-muted">
            <HelpCircle size={15} />
          </button>
        </div>
        
        <div className="p-4 sm:p-5 lg:p-6 flex flex-col gap-5 md:gap-6 flex-1 overflow-y-auto">
          
          {/* PC Title & Help (Hidden on Mobile) */}
          <h2 className="hidden md:flex text-sm font-bold text-primary items-center justify-between">
            <span className="flex items-center gap-2">
              <Pipette size={16} className="text-blue" />
              {t('tools.colorPicker', 'Color Picker')}
            </span>
            <button onClick={() => setShowArticle(true)} className="p-1 text-tertiary hover:text-blue transition-colors rounded-full">
              <HelpCircle size={16} />
            </button>
          </h2>

          {/* Section 1: Image Upload & Canvas */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-primary flex items-center gap-2">
              <MousePointer2 size={16} /> {t('pages.colorPicker.imagePick')}
            </h3>
            
            {!imagePreview ? (
              <div
                {...getRootProps()}
                className={cn(
                  "border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-200 group",
                  isDragActive
                    ? "border-blue bg-blue/5 scale-[0.98]"
                    : "border-border-default hover:border-blue/50 hover:bg-bg-subtle"
                )}
              >
                <input {...getInputProps()} />
                <div className="w-12 h-12 bg-blue/10 text-blue rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <Upload size={24} />
                </div>
                <p className="text-sm font-bold text-primary mb-1">{t('pages.colorPicker.uploadHint')}</p>
                <p className="text-xs text-secondary">{t('pages.colorPicker.uploadDesc')}</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="bg-bg-muted rounded-xl border border-border-default relative group cursor-crosshair">
                  <img 
                    ref={imgRef} 
                    src={imagePreview} 
                    alt="Preview" 
                    className="hidden" 
                    onLoad={drawImageToCanvas} 
                  />
                  <canvas 
                    ref={canvasRef} 
                    onClick={handleImageClick}
                    onMouseMove={handleImageMouseMove}
                    onMouseLeave={handleImageMouseLeave}
                    className="w-full h-auto max-h-[300px] object-contain block rounded-xl"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors pointer-events-none rounded-xl" />
                  
                  {hoverColor && hoverPos && (
                    <div 
                      className="absolute pointer-events-none rounded-full border-2 border-white shadow-[0_0_10px_rgba(0,0,0,0.5)] z-20 flex items-center justify-center overflow-hidden"
                      style={{ 
                        left: hoverPos.x, top: hoverPos.y, 
                        transform: 'translate(-50%, -150%)',
                        width: 60, height: 60 
                      }}
                    >
                      <div className="absolute inset-0" style={{ backgroundColor: hoverColor }} />
                      <div className="absolute w-full h-[1px] bg-white/60 mix-blend-difference" />
                      <div className="absolute h-full w-[1px] bg-white/60 mix-blend-difference" />
                      <div className="absolute bottom-1 bg-black/50 text-white text-[8px] font-mono px-1 rounded-sm">
                        {hoverColor}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex justify-end gap-4 mt-2">
                  <div {...getRootProps()} className="cursor-pointer flex items-center text-xs text-blue hover:underline">
                    <input {...getInputProps()} />
                    {t('pages.colorPicker.reupload', 'Re-upload')}
                  </div>
                  <button onClick={() => {setImagePreview(null); setExtractedColors([])}} className="text-xs text-red hover:underline">
                    {t('common.delete') || 'Remove Image'}
                  </button>
                </div>
              </div>
            )}
            
            {!imagePreview && (
              <div className="p-3 bg-bg-subtle rounded-xl text-xs text-secondary border border-border-subtle">
                {t('pages.colorPicker.imagePickHint')}
              </div>
            )}
            
            {/* Image Palette Analysis */}
            {imagePreview && extractedColors.length > 0 && (
              <div className="mt-4 border-t border-border-default pt-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="text-sm font-bold text-primary">{t('pages.colorPicker.imagePalette')}</div>
                    <div className="text-[10px] text-secondary">{t('pages.colorPicker.imagePaletteDesc')}</div>
                  </div>
                  <select 
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="text-xs bg-bg-subtle border border-border-default rounded-lg px-2 py-1 outline-none focus:border-blue"
                  >
                    <option value="ratio">{t('pages.colorPicker.sortByRatio')}</option>
                    <option value="hue">{t('pages.colorPicker.sortByHue')}</option>
                    <option value="sat">{t('pages.colorPicker.sortBySat')}</option>
                    <option value="lum">{t('pages.colorPicker.sortByLum')}</option>
                  </select>
                </div>
                
                {isExtracting ? (
                  <div className="text-center text-xs text-secondary py-4">{t('pages.colorPicker.extracting')}</div>
                ) : (
                  <div className="grid grid-cols-6 gap-1.5">
                    {[...extractedColors]
                      .sort((a, b) => {
                        if (sortBy === 'ratio') return b.ratio - a.ratio
                        if (sortBy === 'hue') return b.hsl.h - a.hsl.h
                        if (sortBy === 'sat') return b.hsl.s - a.hsl.s
                        if (sortBy === 'lum') return b.hsl.l - a.hsl.l
                        return 0
                      })
                      .map((c, i) => (
                      <div
                        key={i}
                        className="aspect-square rounded-md border border-border-strong cursor-pointer hover:scale-110 transition-transform relative group"
                        style={{ backgroundColor: c.hex }}
                        onClick={() => handleSetColor(c.hex)}
                        title={`${c.hex} - ${c.ratio.toFixed(1)}%`}
                      >
                        {sortBy === 'ratio' && (
                          <div className="absolute inset-x-0 bottom-0 bg-black/40 text-white text-[8px] text-center opacity-0 group-hover:opacity-100 transition-opacity rounded-b-md">
                            {c.ratio.toFixed(0)}%
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Section 2: More Methods */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-primary">{t('pages.colorPicker.moreMethods')}</h3>
            
            {hasEyeDropper && (
              <div className="space-y-2 pt-2 border-t border-border-default">
                <button
                  onClick={startScreenPicker}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-white dark:bg-bg-surface border border-border-strong rounded-lg text-sm font-bold text-primary hover:border-blue hover:text-blue transition-colors shadow-sm"
                >
                  <MousePointer2 size={16} />
                  {t('pages.colorPicker.screenPick')}
                </button>
                <p className="text-xs text-secondary">{t('pages.colorPicker.screenPickDesc')}</p>
              </div>
            )}

            <div className="space-y-3 pt-4 border-t border-border-default">
              <div className="text-sm font-medium text-primary">{t('pages.colorPicker.manualInput')}</div>
              <div className="flex gap-2">
                <div className="relative w-10 shrink-0 rounded-lg border border-border-strong shadow-sm overflow-hidden" style={{ backgroundColor: manualInput }}>
                  <input type="color" value={currentColorHex} onChange={e => handleSetColor(e.target.value.toUpperCase())} className="absolute inset-0 opacity-0 w-full h-full cursor-pointer" />
                </div>
                <input
                  type="text"
                  value={manualInput}
                  onChange={e => setManualInput(e.target.value)}
                  className="flex-1 min-w-0 bg-white dark:bg-bg-surface border border-border-strong rounded-lg px-3 py-2 text-sm text-primary font-mono outline-none focus:border-blue transition-colors"
                  placeholder="#3B82F6"
                />
                <button
                  onClick={handleManualApply}
                  className="shrink-0 px-4 py-2 bg-blue text-white rounded-lg text-sm font-bold hover:bg-blue/90 transition-colors shadow-sm"
                >
                  {t('pages.colorPicker.apply')}
                </button>
              </div>
              <p className="text-xs text-secondary">{t('pages.colorPicker.manualInputDesc')}</p>
            </div>

            {/* History Colors */}
            {historyColors.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-border-default">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-primary">{t('pages.colorPicker.history')}</div>
                  <button onClick={() => setHistoryColors([])} className="text-[10px] text-secondary hover:text-red transition-colors">
                    {t('pages.colorPicker.clearHistory')}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {historyColors.map(hex => (
                    <button
                      key={hex}
                      onClick={() => handleSetColor(hex)}
                      className="w-6 h-6 sm:w-8 sm:h-8 rounded-full border border-border-strong shadow-sm hover:scale-110 transition-transform shrink-0"
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Right Content */}
      <div className={cn(
        "flex-1 min-w-0 min-h-0 md:overflow-y-auto custom-scrollbar bg-bg-base",
        mobileTab === 'results' ? "block overflow-y-auto" : "hidden md:block"
      )}>
        <div className="px-5 pt-8 pb-12 sm:p-6 sm:pt-10 lg:p-8 lg:pt-12 w-full max-w-full">
        
        {/* ROW 1: Result and Preview */}
        <div className="grid grid-cols-1 2xl:grid-cols-2 gap-8 sm:gap-10">
          
          {/* COL 1: Color Result */}
          <div className="flex flex-col">
            <h3 className="font-bold text-primary text-base border-b border-border-default pb-2">{t('pages.colorPicker.colorResult')}</h3>
            <div className="mt-4 sm:mt-5 bg-white dark:bg-bg-surface p-5 sm:p-6 rounded-2xl border border-border-default shadow-sm space-y-6 h-full flex flex-col justify-center overflow-hidden">
              
              <div className="flex items-center gap-4 sm:gap-6 flex-wrap sm:flex-nowrap">
                 <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl shadow-inner shrink-0 border border-border-strong" style={{ backgroundColor: currentColorHex }}></div>
                 <div className="flex-1 min-w-0">
                   <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-primary font-mono truncate" title={currentColorHex}>{currentColorHex}</div>
                 </div>
                 <button onClick={() => copyToClipboard(currentColorHex, 'hex-main')} className="px-3 sm:px-4 py-1.5 sm:py-2 border border-border-strong rounded-full text-blue text-xs sm:text-sm font-bold flex items-center gap-1.5 sm:gap-2 hover:bg-bg-subtle transition-colors shrink-0">
                    {copiedId === 'hex-main' ? <Check size={16}/> : <Copy size={16}/>} {t('pages.colorPicker.copy')}
                 </button>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-4">
                <div className="bg-bg-subtle p-2 sm:p-3 rounded-xl border border-border-default flex flex-col justify-center overflow-hidden">
                   <div className="text-[10px] sm:text-xs font-bold text-secondary mb-1">RGB</div>
                   <div className="text-[10px] sm:text-xs font-mono font-medium text-primary tracking-tight">{currentRgb.r}, {currentRgb.g}, {currentRgb.b}</div>
                </div>
                <div className="bg-bg-subtle p-3 rounded-xl border border-border-default flex flex-col justify-center">
                   <div className="text-[10px] sm:text-xs font-bold text-secondary mb-1">HSL</div>
                   <div className="text-[10px] sm:text-xs font-mono font-medium text-primary tracking-tight">{currentHsl.h}°, {currentHsl.s}%, {currentHsl.l}%</div>
                </div>
                <div className="bg-bg-subtle p-3 rounded-xl border border-border-default flex flex-col justify-center">
                   <div className="text-[10px] sm:text-xs font-bold text-secondary mb-1">CMYK</div>
                   <div className="text-[10px] sm:text-xs font-mono font-medium text-primary tracking-tight">{currentCmyk.c}%, {currentCmyk.m}%, {currentCmyk.y}%, {currentCmyk.k}%</div>
                </div>
              </div>

            </div>
          </div>

          {/* COL 2: Color Preview */}
          <div className="flex flex-col">
            <h3 className="font-bold text-primary text-base border-b border-border-default pb-2">{t('pages.colorPicker.colorPreview')}</h3>
            <div className="mt-4 sm:mt-5 bg-white dark:bg-bg-surface p-4 sm:p-5 rounded-2xl border border-border-default shadow-sm h-full flex flex-col">
              <div className="flex-1 w-full rounded-t-xl shadow-inner min-h-[120px]" style={{ backgroundColor: currentColorHex }}></div>
              <div className="flex h-6 sm:h-8 shadow-inner">
                {mono.map((shade, i) => (
                  <div key={i} className="group hover:z-50 relative flex-1 cursor-pointer hover:opacity-80 transition-all first:rounded-bl-xl last:rounded-br-xl" onClick={() => handleSetColor(shade)} style={{ backgroundColor: shade }} title={shade.toUpperCase()}>
                    <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-black/90 text-white text-[10px] font-mono py-1 px-1.5 rounded shadow-lg pointer-events-none whitespace-nowrap transition-opacity">
                      {shade.toUpperCase()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* ROW 2: Interface Design Example */}
        <div className="mt-10 sm:mt-12 flex flex-col">
          <h3 className="font-bold text-primary text-base border-b border-border-default pb-2">{t('pages.colorPicker.interfaceDesign')}</h3>
          <div className="mt-5 sm:mt-6 bg-white dark:bg-bg-surface p-5 sm:p-6 rounded-2xl border border-border-default shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Primary Color App */}
            <div className="space-y-4 border border-border-default rounded-xl p-4 flex flex-col">
              <div>
                <div className="text-sm font-bold text-primary">{t('pages.colorPicker.primaryApp')}</div>
                <div className="text-xs text-secondary mt-1">{t('pages.colorPicker.primaryAppDesc')}</div>
              </div>
              <div className="flex items-center gap-4 flex-1">
                <button className="px-5 py-2.5 rounded-lg font-bold text-sm shadow-sm transition-all hover:opacity-90" style={{ backgroundColor: currentColorHex, color: bestTextIsBlack ? '#000' : '#fff' }}>
                  {t('pages.colorPicker.primaryBtn')}
                </button>
                <button className="text-sm font-bold hover:underline" style={{ color: currentColorHex }}>
                  {t('pages.colorPicker.textLink')}
                </button>
              </div>
            </div>

            {/* Gradient App */}
            <div className="space-y-4 border border-border-default rounded-xl p-4 flex flex-col">
              <div>
                <div className="text-sm font-bold text-primary">{t('pages.colorPicker.gradientApp')}</div>
                <div className="text-xs text-secondary mt-1">{t('pages.colorPicker.gradientAppDesc')}</div>
              </div>
              <div className="h-10 rounded-lg w-full mt-auto" style={{ background: `linear-gradient(90deg, ${currentColorHex}, ${currentColorHex}00)` }}></div>
            </div>

            {/* Opacity App */}
            <div className="space-y-4 border border-border-default rounded-xl p-4 flex flex-col">
              <div>
                <div className="text-sm font-bold text-primary">{t('pages.colorPicker.opacityApp')}</div>
                <div className="text-xs text-secondary mt-1">{t('pages.colorPicker.opacityAppDesc')}</div>
              </div>
              <div className="relative h-10 w-full rounded-lg overflow-hidden border border-border-strong mt-auto" style={{ background: 'url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAAXNSR0IArs4c6QAAACVJREFUKFNjZCASMDKgAnv37v3/n4mBQQwkQJRKmDj1FBNvEwAAK2sKAtZfV8kAAAAASUVORK5CYII=)' }}>
                <div className="absolute inset-0" style={{ backgroundColor: currentColorHex, opacity: 0.6 }}></div>
              </div>
            </div>

          </div>
        </div>

        {/* ROW 3: Palette */}
        <div className="mt-10 sm:mt-12 flex flex-col">
          <h3 className="font-bold text-primary text-base border-b border-border-default pb-2">{t('pages.colorPicker.palette')}</h3>
          <div className="mt-5 sm:mt-6 bg-white dark:bg-bg-surface p-5 sm:p-6 rounded-2xl border border-border-default shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="space-y-2">
              <div className="text-sm font-bold text-primary">{t('pages.colorPicker.monochromatic')}</div>
              <div className="flex h-8 sm:h-10 shadow-sm">
                {mono.map((shade, i) => (
                  <div key={i} className="group hover:z-50 relative flex-1 cursor-pointer hover:scale-110 transition-all origin-center first:rounded-l-lg last:rounded-r-lg" onClick={() => handleSetColor(shade)} style={{ backgroundColor: shade }} title={shade.toUpperCase()}>
                    <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-black/90 text-white text-[10px] font-mono py-1 px-1.5 rounded shadow-lg pointer-events-none whitespace-nowrap transition-opacity">
                      {shade.toUpperCase()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-sm font-bold text-primary">{t('pages.colorPicker.complementary')}</div>
              <div className="flex h-8 sm:h-10 shadow-sm">
                {comp.map((shade, i) => (
                  <div key={i} className="group hover:z-50 relative flex-1 cursor-pointer hover:scale-110 transition-all origin-center first:rounded-l-lg last:rounded-r-lg" onClick={() => handleSetColor(shade)} style={{ backgroundColor: shade }} title={shade.toUpperCase()}>
                    <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-black/90 text-white text-[10px] font-mono py-1 px-1.5 rounded shadow-lg pointer-events-none whitespace-nowrap transition-opacity">
                      {shade.toUpperCase()}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-bold text-primary">{t('pages.colorPicker.analogous')}</div>
              <div className="flex h-8 sm:h-10 shadow-sm">
                {analog.map((shade, i) => (
                  <div key={i} className="group hover:z-50 relative flex-1 cursor-pointer hover:scale-110 transition-all origin-center first:rounded-l-lg last:rounded-r-lg" onClick={() => handleSetColor(shade)} style={{ backgroundColor: shade }} title={shade.toUpperCase()}>
                    <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-black/90 text-white text-[10px] font-mono py-1 px-1.5 rounded shadow-lg pointer-events-none whitespace-nowrap transition-opacity">
                      {shade.toUpperCase()}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* ROW 4: CSS Variables */}
        <div className="mt-10 sm:mt-12 flex flex-col">
          <div className="flex items-center justify-between border-b border-border-default pb-2">
            <h3 className="font-bold text-primary text-base">{t('pages.colorPicker.cssVars')}</h3>
            <button
              onClick={() => copyToClipboard(
                `:root {\n  --color-primary: ${currentColorHex};\n  --color-primary-rgb: ${currentRgb.r}, ${currentRgb.g}, ${currentRgb.b};\n  --color-primary-hsl: ${currentHsl.h}, ${currentHsl.s}%, ${currentHsl.l}%;\n  --color-primary-light: ${lightHex};\n  --color-primary-dark: ${darkHex};\n}`, 
                'css-vars'
              )}
              className="flex items-center gap-1.5 text-xs text-blue bg-blue-muted hover:bg-blue/20 px-3 py-1.5 rounded-md font-bold transition-colors"
            >
              {copiedId === 'css-vars' ? <Check size={14}/> : <Copy size={14}/>} {t('pages.colorPicker.copyCss')}
            </button>
          </div>
          <div className="mt-5 sm:mt-6 bg-white dark:bg-bg-surface p-4 sm:p-5 rounded-2xl border border-border-default shadow-sm">
            <pre className="font-mono text-xs sm:text-sm text-secondary overflow-x-auto custom-scrollbar bg-bg-subtle p-4 rounded-xl border border-border-default">
              <code>{`:root {
  --color-primary: ${currentColorHex};
  --color-primary-rgb: ${currentRgb.r}, ${currentRgb.g}, ${currentRgb.b};
  --color-primary-hsl: ${currentHsl.h}, ${currentHsl.s}%, ${currentHsl.l}%;
  --color-primary-light: ${lightHex};
  --color-primary-dark: ${darkHex};
}`}</code>
            </pre>
          </div>
        </div>

      </div>
        {/* Documentation / FAQ Footer */}
        <div className="mt-12 pt-8 border-t border-border-default">
          <ToolArticleBody toolKey="colorPicker" />
        </div>
      </div>

      {/* Mobile Bottom Tab Bar */}
      <div className="md:hidden shrink-0 border-t border-border-default bg-white dark:bg-bg-surface flex h-[60px] pb-safe z-20 shadow-[0_-4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.2)]">
        <button 
          onClick={() => setMobileTab('picker')}
          className={cn("flex-1 flex flex-col items-center justify-center gap-1.5 transition-colors", mobileTab === 'picker' ? "text-blue" : "text-secondary hover:text-primary")}
        >
          <Pipette size={20} />
          <span className="text-[10px] font-bold">{t('pages.colorPicker.tabPicker')}</span>
        </button>
        <button 
          onClick={() => setMobileTab('results')}
          className={cn("flex-1 flex flex-col items-center justify-center gap-1.5 transition-colors", mobileTab === 'results' ? "text-blue" : "text-secondary hover:text-primary")}
        >
          <Palette size={20} />
          <span className="text-[10px] font-bold">{t('pages.colorPicker.tabResults')}</span>
        </button>
      </div>

      <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="colorPicker" />
    </div>
  )
}
