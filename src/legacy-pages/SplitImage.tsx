"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Upload, X, Download, LayoutGrid, SquareSplitVertical, SquareSplitHorizontal, Info, Wand2, HelpCircle } from 'lucide-react'
import { cn } from '@/utils'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'
import { ToolArticleDialog, ToolArticleBody } from '@/components/ToolArticleDialog'

type SplitMode = 'horizontal' | 'vertical' | 'grid'

export default function SplitImage() {
  const { t } = useTranslation()
  const [image, setImage] = useState<string | null>(null)
  const [originalSize, setOriginalSize] = useState({ w: 0, h: 0 })
  const [_fileSize, setFileSize] = useState<number>(0)

  const [mode, setMode] = useState<SplitMode>('grid')
  const [rows, setRows] = useState(3)
  const [cols, setCols] = useState(3)
  const [gap, setGap] = useState(0) // Visual gap for preview

  const [addBorder, setAddBorder] = useState(false)
  const [borderWidth, setBorderWidth] = useState(10)
  const [borderColor, setBorderColor] = useState('#ffffff')
  const [showArticle, setShowArticle] = useState(false)

  const [exportFormat, setExportFormat] = useState('PNG')
  const [exportQuality, setExportQuality] = useState(100)

  // ---- Custom split line positions (percentages 0-100) ----
  // null means use equal divisions from rows/cols
  const [hSplits, setHSplits] = useState<number[] | null>(null)  // horizontal split lines
  const [vSplits, setVSplits] = useState<number[] | null>(null)  // vertical split lines
  const [dragSession, setDragSession] = useState<{ axis: 'h' | 'v'; index: number } | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setFileSize(file.size)

      // Use FileReader instead of URL.createObjectURL to avoid cross-origin and mobile LAN blank screen issues
      const reader = new FileReader()
      reader.onload = (event) => {
        if (event.target?.result) {
          const dataUrl = event.target.result as string
          
          if (image && image.startsWith('blob:')) {
            URL.revokeObjectURL(image)
          }
          
          setImage(dataUrl)
          
          const img = new Image()
          img.onload = () => {
            setOriginalSize({ w: img.width, h: img.height })
          }
          img.onerror = (err) => {
            console.error('ImageLoad Failed:', err)
          }
          img.src = dataUrl
        }
      }
      reader.readAsDataURL(file)
    }
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleClear = () => {
    // Only revoke when it is a blob URL
    if (image && image.startsWith('blob:')) {
      URL.revokeObjectURL(image)
    }
    setImage(null)
    setOriginalSize({ w: 0, h: 0 })
    setFileSize(0)
    setHSplits(null)
    setVSplits(null)
  }

  const activeRows = mode === 'vertical' ? 1 : rows
  const activeCols = mode === 'horizontal' ? 1 : cols
  const totalParts = activeRows * activeCols

  const sliceW = Math.round(originalSize.w / activeCols) || 0
  const sliceH = Math.round(originalSize.h / activeRows) || 0

  // ---- Effective split positions (percentages 0-100) ----
  const effectiveHSplits = hSplits ?? Array.from({ length: activeRows - 1 }, (_, i) => ((i + 1) / activeRows) * 100)
  const effectiveVSplits = vSplits ?? Array.from({ length: activeCols - 1 }, (_, i) => ((i + 1) / activeCols) * 100)
  const hPartitions = [0, ...effectiveHSplits, 100]
  const vPartitions = [0, ...effectiveVSplits, 100]
  const hasCustomSplits = hSplits !== null || vSplits !== null

  // ---- Drag handling ----
  const previewGridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!dragSession || !previewGridRef.current) return
    const grid = previewGridRef.current

    const handleMove = (clientX: number, clientY: number) => {
      const rect = grid.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      const gapX = gap * (activeCols - 1)
      const gapY = gap * (activeRows - 1)
      const contentW = rect.width - gapX
      const contentH = rect.height - gapY
      if (contentW <= 0 || contentH <= 0) return

      const MIN_GAP = 5 // minimum 5% between lines
      if (dragSession.axis === 'h') {
        const y = clientY - rect.top
        let rawFrac = ((y - gap * dragSession.index) / contentH) * 100
        const prev = dragSession.index === 0 ? 0 : effectiveHSplits[dragSession.index - 1]
        const next = dragSession.index === effectiveHSplits.length - 1 ? 100 : effectiveHSplits[dragSession.index + 1]
        rawFrac = Math.max(prev + MIN_GAP, Math.min(next - MIN_GAP, rawFrac))
        setHSplits(prev => {
          const nextSplits = [...(prev ?? Array.from({ length: activeRows - 1 }, (_, i) => ((i + 1) / activeRows) * 100))]
          nextSplits[dragSession.index] = Math.round(rawFrac * 10) / 10
          return nextSplits
        })
      } else {
        const x = clientX - rect.left
        let rawFrac = ((x - gap * dragSession.index) / contentW) * 100
        const prev = dragSession.index === 0 ? 0 : effectiveVSplits[dragSession.index - 1]
        const next = dragSession.index === effectiveVSplits.length - 1 ? 100 : effectiveVSplits[dragSession.index + 1]
        rawFrac = Math.max(prev + MIN_GAP, Math.min(next - MIN_GAP, rawFrac))
        setVSplits(prev => {
          const nextSplits = [...(prev ?? Array.from({ length: activeCols - 1 }, (_, i) => ((i + 1) / activeCols) * 100))]
          nextSplits[dragSession.index] = Math.round(rawFrac * 10) / 10
          return nextSplits
        })
      }
    }

    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY)
    const onTouchMove = (e: TouchEvent) => { e.preventDefault(); handleMove(e.touches[0].clientX, e.touches[0].clientY) }
    const onEnd = () => setDragSession(null)

    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onEnd)
    document.addEventListener('touchmove', onTouchMove, { passive: false })
    document.addEventListener('touchend', onEnd)
    document.addEventListener('touchcancel', onEnd)
    return () => {
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onEnd)
      document.removeEventListener('touchmove', onTouchMove)
      document.removeEventListener('touchend', onEnd)
      document.removeEventListener('touchcancel', onEnd)
    }
  }, [dragSession, gap, activeCols, activeRows, effectiveHSplits, effectiveVSplits])

  const startDrag = useCallback((e: React.MouseEvent | React.TouchEvent, axis: 'h' | 'v', index: number) => {
    e.preventDefault()
    e.stopPropagation()
    setDragSession({ axis, index })
  }, [])

  const getImgElement = async (): Promise<HTMLImageElement> => {
    const img = new Image()
    await new Promise((resolve, reject) => {
      img.onload = resolve
      img.onerror = reject
      img.src = image!
    })
    return img
  }

  const drawSlice = async (img: HTMLImageElement, r: number, c: number): Promise<Blob | null> => {
    // Use effective partition positions (supports custom split lines)
    const leftFrac = vPartitions[c] / 100
    const rightFrac = vPartitions[c + 1] / 100
    const topFrac = hPartitions[r] / 100
    const bottomFrac = hPartitions[r + 1] / 100

    const sx = Math.floor(leftFrac * img.width)
    const sy = Math.floor(topFrac * img.height)
    const ex = Math.floor(rightFrac * img.width)
    const ey = Math.floor(bottomFrac * img.height)
    const sw = ex - sx
    const sh = ey - sy

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return null

    // Ensure borderWidth doesn't completely overwhelm small slices
    const maxAllowedBorder = Math.floor(Math.min(sw, sh) / 2)
    const bWidth = addBorder ? Math.min(borderWidth, maxAllowedBorder) : 0

    canvas.width = Math.round(sw + bWidth * 2)
    canvas.height = Math.round(sh + bWidth * 2)

    if (addBorder) {
      ctx.fillStyle = borderColor
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }

    ctx.drawImage(
      img,
      sx, sy, sw, sh,
      bWidth, bWidth, sw, sh
    )

    const mimeType = exportFormat === 'JPG' ? 'image/jpeg' : (exportFormat === 'WebP' ? 'image/webp' : 'image/png')
    const quality = exportQuality / 100

    return new Promise((resolve) => canvas.toBlob(resolve, mimeType, quality))
  }

  const handleSingleDownload = async (r: number, c: number) => {
    if (!image) return
    const img = await getImgElement()
    const blob = await drawSlice(img, r, c)
    if (blob) {
      saveAs(blob, `slice_${r + 1}_${c + 1}.${exportFormat.toLowerCase()}`)
    }
  }

  const handleDownloadAll = async () => {
    if (!image) return
    const img = await getImgElement()
    const zip = new JSZip()

    for (let r = 0; r < activeRows; r++) {
      for (let c = 0; c < activeCols; c++) {
        const blob = await drawSlice(img, r, c)
        if (blob) {
          zip.file(`slice_${r + 1}_${c + 1}.${exportFormat.toLowerCase()}`, blob)
        }
      }
    }

    const content = await zip.generateAsync({ type: 'blob' })
    saveAs(content, 'split_images.zip')
  }

  const applyPreset = (r: number, c: number) => {
    setMode('grid')
    setRows(r)
    setCols(c)
    setHSplits(null)
    setVSplits(null)
  }

  const switchMode = (newMode: SplitMode) => {
    setMode(newMode)
    setHSplits(null); setVSplits(null)
    // Ensure reasonable defaults so the user always gets a visible split
    if (newMode === 'horizontal' && rows < 2) setRows(3)
    if (newMode === 'vertical' && cols < 2) setCols(3)
    if (newMode === 'grid') {
      if (rows < 2) setRows(3)
      if (cols < 2) setCols(3)
    }
  }

  const renderPreviewContent = () => {
    if (!image) {
      return (
        <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col items-center">
          <div className="w-full max-w-4xl px-4 pt-12 pb-16 mx-auto flex flex-col items-center">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="w-full border-2 border-dashed border-border-default hover:border-blue/50 rounded-3xl flex flex-col items-center justify-center py-16 px-8 cursor-pointer bg-white dark:bg-bg-surface shadow-sm hover:shadow-md mb-16 transition-all group"
            >
              <Upload size={32} className="text-blue mb-4 group-hover:-translate-y-1 transition-transform" />
              <h3 className="text-xl font-bold text-primary mb-2">{t('pages.split.uploadHint')}</h3>
              <p className="text-sm text-tertiary text-center">{t('pages.split.uploadDesc')}</p>
            </div>
            <ToolArticleBody toolKey="split" />
          </div>
        </div>
      )
    }

    // Use CSS Grid with custom track sizes + draggable split line overlays
    const rowTracks = effectiveHSplits.length > 0
      ? (() => { const s: number[] = []; let p = 0; for (const v of effectiveHSplits) { s.push(v - p); p = v } s.push(100 - p); return s })()
      : [100]
    const colTracks = effectiveVSplits.length > 0
      ? (() => { const s: number[] = []; let p = 0; for (const v of effectiveVSplits) { s.push(v - p); p = v } s.push(100 - p); return s })()
      : [100]

    return (
      <div className="flex-1 flex flex-col min-h-0 w-full relative">
        <div className="absolute top-4 right-16 z-20 flex items-center gap-2">
          <button
            onClick={handleClear}
            className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-secondary hover:text-red hover:bg-red/10 bg-white dark:bg-bg-surface border border-border-default rounded-xl transition-colors shadow-sm"
          >
            <X size={16} />
            {t('pages.split.clear')}
          </button>
        </div>

        {/* Image Canvas Container */}
        <div className="flex-1 min-h-0 relative flex items-center justify-center overflow-hidden p-6 sm:p-12 lg:p-16 bg-bg-subtle">
          <div className="relative max-w-full max-h-full flex shadow-lg">
            {/* Hidden spacer SVG to enforce aspect ratio */}
            <img
              src={`data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${originalSize.w + gap * (activeCols - 1)}' height='${originalSize.h + gap * (activeRows - 1)}'%3E%3C/svg%3E`}
              className="max-w-full max-h-full pointer-events-none opacity-0 block"
              alt=""
            />

            {/* Grid overlay + split lines */}
            <div ref={previewGridRef} className="absolute inset-0 grid"
              style={{
                gridTemplateColumns: colTracks.map(s => `${s}fr`).join(' '),
                gridTemplateRows: rowTracks.map(s => `${s}fr`).join(' '),
                gap: `${gap}px`,
              }}
            >
              {Array.from({ length: activeRows }).map((_, r) =>
                Array.from({ length: activeCols }).map((_, c) => {
                  const segW = vPartitions[c + 1] - vPartitions[c]
                  const segH = hPartitions[r + 1] - hPartitions[r]
                  const imgW = (100 / segW) * 100
                  const imgH = (100 / segH) * 100
                  const imgL = -(vPartitions[c] / segW) * 100
                  const imgT = -(hPartitions[r] / segH) * 100
                  return (
                    <div
                      key={`${r}-${c}`}
                      className="relative overflow-hidden group transition-all"
                      style={{
                        borderWidth: addBorder ? borderWidth : (gap === 0 ? 1 : 0),
                        borderColor: addBorder ? borderColor : (gap === 0 ? 'rgba(128, 128, 128, 0.5)' : 'transparent'),
                        borderStyle: addBorder ? 'solid' : (gap === 0 ? 'dashed' : 'solid'),
                        backgroundClip: 'padding-box',
                        minWidth: 1, minHeight: 1,
                      }}
                    >
                      <img
                        src={image}
                        alt=""
                        className="absolute pointer-events-none"
                        style={{
                          width: `${imgW}%`, height: `${imgH}%`,
                          maxWidth: 'none', maxHeight: 'none',
                          left: `${imgL}%`, top: `${imgT}%`,
                          objectFit: 'fill',
                        }}
                      />
                      <div className="absolute inset-0 z-10 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button
                          onClick={(ev) => { ev.stopPropagation(); handleSingleDownload(r, c); }}
                          className="bg-white text-primary p-3 rounded-full shadow-xl hover:scale-110 active:scale-95 transition-transform"
                          title={t('pages.split.downloadSlice')}
                        >
                          <Download size={18} className="text-blue" />
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Draggable split line overlays (outside grid, positioned by percentage) */}
            {activeRows > 1 && effectiveHSplits.map((pos, i) => {
              const isActive = dragSession?.axis === 'h' && dragSession?.index === i
              return (
                <div
                  key={`hline-${i}`}
                  className={cn("absolute left-0 right-0 z-20 cursor-row-resize touch-none group", isActive && "z-30")}
                  style={{ top: `calc(${pos}% + ${gap * (i + 0.5)}px)`, transform: 'translateY(-50%)', height: 14 }}
                  onMouseDown={(e) => startDrag(e, 'h', i)}
                  onTouchStart={(e) => startDrag(e, 'h', i)}
                >
                  <div className={cn("absolute left-2 right-2 top-1/2 -translate-y-1/2 h-0.5 transition-colors", isActive ? "bg-primary" : "bg-blue/60 group-hover:bg-blue")} />
                  <div className={cn("absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-white shadow-md transition-all flex items-center justify-center", isActive ? "bg-primary scale-125" : "bg-blue group-hover:scale-110")}>
                    <div className="w-1 h-1 rounded-full bg-white/80" />
                  </div>
                </div>
              )
            })}
            {activeCols > 1 && effectiveVSplits.map((pos, i) => {
              const isActive = dragSession?.axis === 'v' && dragSession?.index === i
              return (
                <div
                  key={`vline-${i}`}
                  className={cn("absolute top-0 bottom-0 z-20 cursor-col-resize touch-none group", isActive && "z-30")}
                  style={{ left: `calc(${pos}% + ${gap * (i + 0.5)}px)`, transform: 'translateX(-50%)', width: 14 }}
                  onMouseDown={(e) => startDrag(e, 'v', i)}
                  onTouchStart={(e) => startDrag(e, 'v', i)}
                >
                  <div className={cn("absolute top-2 bottom-2 left-1/2 -translate-x-1/2 w-0.5 transition-colors", isActive ? "bg-primary" : "bg-blue/60 group-hover:bg-blue")} />
                  <div className={cn("absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-white shadow-md transition-all flex items-center justify-center", isActive ? "bg-primary scale-125" : "bg-blue group-hover:scale-110")}>
                    <div className="w-1 h-1 rounded-full bg-white/80" />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Info Grid Footer */}
        <div className="hidden md:grid shrink-0 grid-cols-2 md:grid-cols-5 gap-0 border-t border-border-default bg-white dark:bg-bg-surface text-xs">
           <div className="px-4 py-3 border-r border-border-default flex flex-col justify-center">
             <div className="text-secondary mb-1 flex items-center gap-1"><Info size={12}/>{t('pages.split.originalSize')}</div>
             <div className="text-primary font-mono font-bold truncate">{originalSize.w} × {originalSize.h}</div>
           </div>
           <div className="px-4 py-3 border-r border-border-default flex flex-col justify-center">
             <div className="text-secondary mb-1">{t('pages.split.sliceDimensions')}</div>
             <div className="text-primary font-mono font-bold truncate">
               {hasCustomSplits
                 ? `${Math.round((vPartitions[1] - vPartitions[0]) / 100 * originalSize.w)} × ${Math.round((hPartitions[1] - hPartitions[0]) / 100 * originalSize.h)}`
                 : `${sliceW} × ${sliceH}`
               }
               {hasCustomSplits && <span className="text-[10px] text-amber-500 ml-1">~</span>}
             </div>
           </div>
           <div className="px-4 py-3 border-r border-border-default flex flex-col justify-center">
             <div className="text-secondary mb-1">{t('pages.split.splitCount')}</div>
             <div className="text-primary font-bold truncate">
               {t('pages.split.partsCount', { count: totalParts })}
               {hasCustomSplits && <span className="text-[10px] text-blue ml-1">Custom</span>}
             </div>
           </div>
           <div className="px-4 py-3 border-r border-border-default flex flex-col justify-center">
             <div className="text-secondary mb-1">{t('pages.split.outputFormat')}</div>
             <div className="text-primary font-bold truncate">{exportFormat}</div>
           </div>
           <div className="px-4 py-3 flex flex-col justify-center">
             <div className="text-secondary mb-1">{t('pages.split.quality')}</div>
             <div className="text-primary font-bold truncate">{exportQuality}%</div>
           </div>
        </div>
      </div>
    )
  }

  const sidebar = (
      <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col">
        <div className="flex-1 p-5 space-y-8">
          
          {/* Presets */}
          <div>
            <h3 className="text-sm font-bold text-primary mb-3 flex items-center gap-2">
              <Wand2 size={16} className="text-primary" />
              {t('pages.split.presets')}
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {[
                { r: 3, c: 3, label: t('pages.split.preset3x3') },
                { r: 2, c: 3, label: t('pages.split.preset2x3') },
                { r: 1, c: 3, label: t('pages.split.preset1x3') },
              ].map(p => (
                <button
                  key={p.label}
                  onClick={() => applyPreset(p.r, p.c)}
                  className="py-2 text-[11px] font-bold text-secondary bg-bg-subtle hover:text-primary hover:bg-border-default rounded-lg border border-border-default transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-[1px] bg-border-default my-4" />

          {/* Split Mode */}
          <div>
            <h3 className="text-sm font-bold text-primary mb-4 flex items-center gap-2">
              <LayoutGrid size={16} className="text-primary" />
              {t('pages.split.splitOptions')}
            </h3>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {[
                { id: 'grid', icon: LayoutGrid, label: t('pages.split.gridSplit') },
                { id: 'horizontal', icon: SquareSplitHorizontal, label: t('pages.split.horizontalSplit') },
                { id: 'vertical', icon: SquareSplitVertical, label: t('pages.split.verticalSplit') },
              ].map(m => {
                const Icon = m.icon
                const isActive = mode === m.id
                return (
                  <button
                    key={m.id}
                    onClick={() => switchMode(m.id as SplitMode)}
                    className={cn(
                      "py-3 flex flex-col items-center justify-center gap-2 rounded-xl transition-all border outline-none",
                      isActive
                        ? "bg-white dark:bg-bg-surface text-primary border-primary shadow-sm"
                        : "bg-bg-subtle text-secondary border-transparent hover:border-border-strong hover:text-primary"
                    )}
                  >
                    <Icon size={18} className={isActive ? "opacity-100" : "opacity-60"} />
                    <span className="text-[10px] md:text-[11px] font-bold">{m.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Split Parameters */}
          <div>
            <div className="text-xs text-secondary font-bold mb-5 uppercase tracking-wider">{t('pages.split.splitParams')}</div>
            <div className="space-y-6">
              {(mode === 'grid' || mode === 'horizontal') && (
                <div>
                  <div className="flex justify-between text-xs mb-3">
                    <span className="font-semibold text-primary">{t('pages.split.horizontalParts')}</span>
                    <span className="text-blue font-bold px-2 py-0.5 bg-blue/10 rounded">{rows}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="20"
                    value={rows}
                    onChange={e => { setRows(Number(e.target.value)); setHSplits(null) }}
                    className="w-full accent-blue h-1.5 bg-bg-muted rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              )}
              {(mode === 'grid' || mode === 'vertical') && (
                <div>
                  <div className="flex justify-between text-xs mb-3">
                    <span className="font-semibold text-primary">{t('pages.split.verticalParts')}</span>
                    <span className="text-blue font-bold px-2 py-0.5 bg-blue/10 rounded">{cols}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="20"
                    value={cols}
                    onChange={e => { setCols(Number(e.target.value)); setVSplits(null) }}
                    className="w-full accent-blue h-1.5 bg-bg-muted rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              )}
              
              {/* Preview Gap slider */}
              <div>
                <div className="flex justify-between text-xs mb-3">
                  <span className="font-semibold text-primary">{t('pages.split.previewGap')}</span>
                  <span className="text-blue font-bold px-2 py-0.5 bg-blue/10 rounded">{gap}px</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="40"
                  value={gap}
                  onChange={e => setGap(Number(e.target.value))}
                  className="w-full accent-blue h-1.5 bg-bg-muted rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="h-[1px] bg-border-default my-4" />

          {/* Border Settings */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold text-primary">{t('pages.split.borderSettings')}</span>
            </div>
            <div className="flex items-center justify-between bg-bg-subtle p-3 rounded-xl border border-border-default">
              <span className="text-xs font-semibold text-primary">{t('pages.split.addBorder')}</span>
              <button
                onClick={() => setAddBorder(!addBorder)}
                className={cn(
                  "w-10 h-6 rounded-full transition-colors relative focus:outline-none",
                  addBorder ? "bg-blue" : "bg-border-strong"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-4 h-4 rounded-full bg-white transition-all shadow-sm",
                  addBorder ? "left-5" : "left-1"
                )} />
              </button>
            </div>
            
            {addBorder && (
              <div className="mt-4 space-y-5 p-4 bg-bg-subtle/50 rounded-xl border border-border-default">
                <div>
                  <div className="flex justify-between text-xs mb-3">
                    <span className="font-medium text-secondary">{t('pages.split.borderWidth')}</span>
                    <span className="font-mono text-primary font-bold">{borderWidth}px</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={borderWidth}
                    onChange={e => setBorderWidth(Number(e.target.value))}
                    className="w-full accent-blue h-1.5 bg-border-strong rounded-lg appearance-none cursor-pointer"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-secondary">{t('pages.split.borderColor')}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-secondary uppercase bg-white dark:bg-bg-surface px-1.5 py-0.5 rounded border border-border-default">{borderColor}</span>
                    <input
                      type="color"
                      value={borderColor}
                      onChange={e => setBorderColor(e.target.value)}
                      className="w-7 h-7 rounded-full overflow-hidden cursor-pointer border-2 border-border-default p-0 flex shrink-0"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="h-[1px] bg-border-default my-4" />

          {/* Output Settings */}
          <div>
            <h3 className="text-sm font-bold text-primary mb-4">{t('pages.split.outputSettings')}</h3>
            <div className="flex gap-3">
              <div className="flex-1 space-y-2">
                <div className="text-[11px] text-secondary font-bold uppercase tracking-wide flex items-center justify-between">{t('pages.split.outputFormat')}</div>
                <select
                  value={exportFormat}
                  onChange={e => setExportFormat(e.target.value)}
                  className="w-full bg-white dark:bg-bg-surface border border-border-default rounded-xl px-3 py-2.5 text-xs text-primary font-medium outline-none focus:border-blue shadow-sm"
                >
                  <option value="PNG">PNG</option>
                  <option value="JPG">JPG</option>
                  <option value="WebP">WebP</option>
                </select>
              </div>
              <div className="flex-1 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[11px] text-secondary font-bold uppercase tracking-wide">{t('pages.split.quality')}</span>
                  <span className="text-[11px] font-mono font-bold text-primary bg-bg-muted px-1.5 py-0.5 rounded border border-border-subtle">{exportQuality}%</span>
                </div>
                <div className="h-[34px] flex items-center bg-white dark:bg-bg-surface border border-border-default rounded-xl px-3 shadow-sm">
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={exportQuality}
                    onChange={e => setExportQuality(Number(e.target.value))}
                    className="w-full accent-black dark:accent-white h-1.5 bg-bg-muted rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
  )

  const sidebarFooter = (
    <div className="p-3 md:p-4 border-t border-border-default bg-white dark:bg-bg-surface shrink-0 z-20 shadow-[0_-4px_12px_rgba(0,0,0,0.02)]">
      <button
        disabled={!image}
        onClick={handleDownloadAll}
        className={cn(
          "w-full py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-md outline-none",
          image
            ? "bg-primary text-white hover:opacity-90 active:scale-[0.98]"
            : "bg-bg-muted text-secondary cursor-not-allowed shadow-none"
        )}
      >
        <Download size={18} />
        {t('pages.split.downloadZip')}
      </button>
    </div>
  )

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden theme-transition w-full">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/tiff"
        className="hidden"
      />

      {/* Desktop Left Sidebar (Settings) */}
      <div className="hidden md:flex flex-col w-[280px] lg:w-[320px] shrink-0 bg-white dark:bg-bg-surface border-r border-border-default z-10">
        <div className="px-4 py-3 border-b border-border-default shrink-0 flex items-center justify-between">
          <h2 className="text-sm font-bold text-primary flex items-center gap-2">
            <SquareSplitVertical size={16} className="text-blue" />
            {t('tools.splitImage', 'Split')}
          </h2>
          <button onClick={() => setShowArticle(true)} className="p-1 text-tertiary hover:text-blue transition-colors rounded-full"><HelpCircle size={15} /></button>
        </div>
        {sidebar}
        {sidebarFooter}
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 flex flex-col relative bg-white dark:bg-bg-base overflow-hidden z-0">
        {image && (
          <div className="md:hidden px-3 py-2 border-b border-border-default flex items-center justify-between bg-white dark:bg-bg-surface shrink-0 z-10 shadow-sm">
            <h2 className="text-sm font-bold text-primary flex items-center gap-2">
              <SquareSplitVertical size={16} className="text-blue" />
              {t('tools.splitImage')}
            </h2>
            <div className="flex items-center gap-2">
              <button onClick={() => setShowArticle(true)} className="p-1.5 text-tertiary hover:text-blue transition-colors rounded-full bg-bg-muted"><HelpCircle size={15} /></button>
            </div>
          </div>
        )}
        {renderPreviewContent()}
        
        {/* Mobile Settings Sidebar */}
        {image && (
          <div className="md:hidden flex flex-col bg-white dark:bg-bg-surface border-t border-border-default shrink-0 z-20 max-h-[40vh]">
            {sidebar}
            {sidebarFooter}
          </div>
        )}
      </div>

      <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="split" />
    </div>
  )
}
