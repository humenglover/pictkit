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

  const [mobileSheetOpen, setMobileSheetOpen] = useState(false)

  const renderPreviewContent = () => {
    if (!image) {
      return (
        <div className="flex-1 overflow-y-auto px-4 pt-8 pb-16 sm:pt-12 bg-bg-base">
          <div className="w-full max-w-2xl mx-auto">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="emil-press w-full rounded-[24px] bg-[#f5f5f7] dark:bg-white/[0.05] hover:bg-[#ededf2] dark:hover:bg-white/[0.08] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] py-14 sm:py-16 px-6 flex flex-col items-center justify-center text-center transition-colors duration-150 group mb-12"
            >
              <div className="w-12 h-12 rounded-[14px] bg-[#1d1d1f]/8 dark:bg-white/10 text-primary flex items-center justify-center mb-4 transition-transform duration-200 group-hover:-translate-y-0.5">
                <Upload size={22} strokeWidth={1.85} />
              </div>
              <div className="text-[16px] font-semibold text-primary tracking-[-0.015em] mb-1">
                {t('pages.split.uploadHint')}
              </div>
              <div className="text-[12.5px] text-secondary max-w-sm">
                {t('pages.split.uploadDesc')}
              </div>
            </button>
            <ToolArticleBody toolKey="split" />
          </div>
        </div>
      )
    }

    const rowTracks = effectiveHSplits.length > 0
      ? (() => { const s: number[] = []; let p = 0; for (const v of effectiveHSplits) { s.push(v - p); p = v } s.push(100 - p); return s })()
      : [100]
    const colTracks = effectiveVSplits.length > 0
      ? (() => { const s: number[] = []; let p = 0; for (const v of effectiveVSplits) { s.push(v - p); p = v } s.push(100 - p); return s })()
      : [100]

    return (
      <div className="flex-1 flex flex-col min-h-0 w-full relative">
        {/* Image Canvas Container */}
        <div className="flex-1 min-h-0 relative flex items-center justify-center overflow-hidden p-4 sm:p-8 lg:p-12 bg-[#f5f5f7] dark:bg-[#121214]">
          <div className="relative max-w-full max-h-full flex shadow-lg">
            <img
              src={`data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${originalSize.w + gap * (activeCols - 1)}' height='${originalSize.h + gap * (activeRows - 1)}'%3E%3C/svg%3E`}
              className="max-w-full max-h-full pointer-events-none opacity-0 block"
              alt=""
            />

            <div
              ref={previewGridRef}
              className="absolute inset-0 grid"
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
                      <div className="absolute inset-0 z-10 bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button
                          type="button"
                          onClick={(ev) => { ev.stopPropagation(); handleSingleDownload(r, c); }}
                          className="bg-white text-[#1d1d1f] p-2.5 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-transform"
                          title={t('pages.split.downloadSlice')}
                        >
                          <Download size={16} />
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            {/* Draggable split line overlays (Monochrome) */}
            {activeRows > 1 && effectiveHSplits.map((pos, i) => {
              const isActive = dragSession?.axis === 'h' && dragSession?.index === i
              return (
                <div
                  key={`hline-${i}`}
                  className={cn("absolute left-0 right-0 z-20 cursor-row-resize touch-none group", isActive && "z-30")}
                  style={{ top: `calc(${pos}% + ${gap * (i + 0.5)}px)`, transform: 'translateY(-50%)', height: 18 }}
                  onMouseDown={(e) => startDrag(e, 'h', i)}
                  onTouchStart={(e) => startDrag(e, 'h', i)}
                >
                  <div className={cn("absolute left-2 right-2 top-1/2 -translate-y-1/2 h-0.5 transition-colors", isActive ? "bg-[#1d1d1f] dark:bg-white" : "bg-[#1d1d1f]/60 dark:bg-white/70")} />
                  <div className={cn("absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-white shadow-md transition-transform flex items-center justify-center bg-[#1d1d1f]", isActive && "scale-125")}>
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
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
                  style={{ left: `calc(${pos}% + ${gap * (i + 0.5)}px)`, transform: 'translateX(-50%)', width: 18 }}
                  onMouseDown={(e) => startDrag(e, 'v', i)}
                  onTouchStart={(e) => startDrag(e, 'v', i)}
                >
                  <div className={cn("absolute top-2 bottom-2 left-1/2 -translate-x-1/2 w-0.5 transition-colors", isActive ? "bg-[#1d1d1f] dark:bg-white" : "bg-[#1d1d1f]/60 dark:bg-white/70")} />
                  <div className={cn("absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-white shadow-md transition-transform flex items-center justify-center bg-[#1d1d1f]", isActive && "scale-125")}>
                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Desktop Compact Info Bar */}
        <div className="hidden md:flex h-10 shrink-0 px-4 border-t border-black/[0.06] dark:border-white/[0.08] bg-bg-base items-center justify-between text-[12px] text-secondary">
          <span>
            {originalSize.w} × {originalSize.h} → {sliceW} × {sliceH}
            {hasCustomSplits ? ' (~)' : ''}
          </span>
          <span className="font-medium text-[#1d1d1f] dark:text-white">
            {t('pages.split.partsCount', { count: totalParts })} · {exportFormat} {exportQuality}%
          </span>
        </div>
      </div>
    )
  }

  const ControlsPanel = () => (
    <div className="space-y-5">
      {/* Presets */}
      <div className="space-y-2">
        <span className="text-[12px] font-medium text-secondary">{t('pages.split.presets')}</span>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { r: 3, c: 3, label: t('pages.split.preset3x3') },
            { r: 2, c: 3, label: t('pages.split.preset2x3') },
            { r: 1, c: 3, label: t('pages.split.preset1x3') },
          ].map(p => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyPreset(p.r, p.c)}
              className={cn(
                "h-8 rounded-xl text-[11.5px] font-medium transition-colors",
                mode === 'grid' && rows === p.r && cols === p.c && !hasCustomSplits
                  ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                  : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary hover:text-primary"
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mode */}
      <div className="space-y-2">
        <span className="text-[12px] font-medium text-secondary">{t('pages.split.splitOptions')}</span>
        <div className="grid grid-cols-3 p-1 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06]">
          {[
            { id: 'grid' as const, label: t('pages.split.gridSplit') },
            { id: 'horizontal' as const, label: t('pages.split.horizontalSplit') },
            { id: 'vertical' as const, label: t('pages.split.verticalSplit') },
          ].map(m => (
            <button
              key={m.id}
              type="button"
              onClick={() => switchMode(m.id)}
              className={cn(
                "h-7 rounded-lg text-[11.5px] font-medium transition-all",
                mode === m.id
                  ? "bg-white dark:bg-[#1c1c1e] text-[#1d1d1f] dark:text-white shadow-sm"
                  : "text-secondary hover:text-primary"
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sliders */}
      <div className="space-y-3.5 border-t border-black/[0.06] dark:border-white/[0.08] pt-4">
        {(mode === 'grid' || mode === 'horizontal') && (
          <div className="space-y-1">
            <div className="flex justify-between text-[12px]">
              <span className="text-secondary">{t('pages.split.horizontalParts')}</span>
              <span className="font-semibold tabular-nums">{rows}</span>
            </div>
            <input
              type="range"
              min="1"
              max="20"
              value={rows}
              onChange={e => { setRows(Number(e.target.value)); setHSplits(null) }}
              className="w-full accent-[#1d1d1f] dark:accent-white h-1.5 cursor-pointer"
            />
          </div>
        )}
        {(mode === 'grid' || mode === 'vertical') && (
          <div className="space-y-1">
            <div className="flex justify-between text-[12px]">
              <span className="text-secondary">{t('pages.split.verticalParts')}</span>
              <span className="font-semibold tabular-nums">{cols}</span>
            </div>
            <input
              type="range"
              min="1"
              max="20"
              value={cols}
              onChange={e => { setCols(Number(e.target.value)); setVSplits(null) }}
              className="w-full accent-[#1d1d1f] dark:accent-white h-1.5 cursor-pointer"
            />
          </div>
        )}
        <div className="space-y-1">
          <div className="flex justify-between text-[12px]">
            <span className="text-secondary">{t('pages.split.previewGap')}</span>
            <span className="font-semibold tabular-nums">{gap}px</span>
          </div>
          <input
            type="range"
            min="0"
            max="40"
            value={gap}
            onChange={e => setGap(Number(e.target.value))}
            className="w-full accent-[#1d1d1f] dark:accent-white h-1.5 cursor-pointer"
          />
        </div>
      </div>

      {/* Border Toggle */}
      <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[12px] font-medium text-secondary">{t('pages.split.addBorder')}</span>
          <button
            type="button"
            onClick={() => setAddBorder(!addBorder)}
            className={cn(
              "w-10 h-6 rounded-full transition-colors relative",
              addBorder ? "bg-[#1d1d1f] dark:bg-white" : "bg-black/15 dark:bg-white/15"
            )}
          >
            <div
              className={cn(
                "absolute top-1 w-4 h-4 rounded-full transition-all shadow-sm",
                addBorder ? "left-5 bg-white dark:bg-[#1d1d1f]" : "left-1 bg-white"
              )}
            />
          </button>
        </div>

        {addBorder && (
          <div className="space-y-3 p-3 rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.05]">
            <div className="space-y-1">
              <div className="flex justify-between text-[11.5px]">
                <span className="text-secondary">{t('pages.split.borderWidth')}</span>
                <span className="font-semibold tabular-nums">{borderWidth}px</span>
              </div>
              <input
                type="range"
                min="1"
                max="100"
                value={borderWidth}
                onChange={e => setBorderWidth(Number(e.target.value))}
                className="w-full accent-[#1d1d1f] dark:accent-white h-1.5 cursor-pointer"
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] text-secondary">{t('pages.split.borderColor')}</span>
              <input
                type="color"
                value={borderColor}
                onChange={e => setBorderColor(e.target.value)}
                className="w-6 h-6 rounded-full cursor-pointer border-0 bg-transparent p-0"
              />
            </div>
          </div>
        )}
      </div>

      {/* Format & Quality */}
      <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-4 space-y-3">
        <div className="grid grid-cols-3 gap-1.5">
          {['PNG', 'JPG', 'WebP'].map(fmt => (
            <button
              key={fmt}
              type="button"
              onClick={() => setExportFormat(fmt)}
              className={cn(
                "h-8 rounded-xl text-[12px] font-medium transition-colors",
                exportFormat === fmt
                  ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                  : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary hover:text-primary"
              )}
            >
              {fmt}
            </button>
          ))}
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-[12px]">
            <span className="text-secondary">{t('pages.split.quality')}</span>
            <span className="font-semibold tabular-nums">{exportQuality}%</span>
          </div>
          <input
            type="range"
            min="1"
            max="100"
            value={exportQuality}
            onChange={e => setExportQuality(Number(e.target.value))}
            className="w-full accent-[#1d1d1f] dark:accent-white h-1.5 cursor-pointer"
          />
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden w-full">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/tiff"
        className="hidden"
      />

      {/* LEFT Desktop Apple macOS Inspector */}
      <aside className="hidden md:flex w-[296px] lg:w-[312px] shrink-0 flex-col border-r border-black/[0.06] dark:border-white/[0.08] bg-bg-base">
        <div className="h-12 px-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between shrink-0">
          <span className="text-[14px] font-semibold text-[#1d1d1f] dark:text-white truncate">
            {t('tools.splitImage', '图片切割')}
          </span>
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
              title={t('pages.split.uploadHint')}
            >
              <Upload className="w-3.5 h-3.5" />
            </button>
            {image && (
              <button
                type="button"
                onClick={handleClear}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-red hover:bg-black/5 dark:hover:bg-white/10"
                title={t('pages.split.clear')}
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowArticle(true)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
              title="Help"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          <ControlsPanel />
        </div>

        {image && (
          <div className="p-4 border-t border-black/[0.06] dark:border-white/[0.08] shrink-0">
            <button
              type="button"
              onClick={handleDownloadAll}
              className="w-full h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13px] font-semibold flex items-center justify-center gap-2 hover:opacity-90"
            >
              <Download className="w-4 h-4" />
              <span>{t('pages.split.downloadZip')} ({totalParts})</span>
            </button>
          </div>
        )}
      </aside>

      {/* RIGHT Main Workspace */}
      <div className="flex-1 flex flex-col relative bg-bg-base overflow-hidden min-h-0 min-w-0">
        {image && (
          <div className="md:hidden h-11 shrink-0 px-3 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between bg-bg-base">
            <span className="text-[12.5px] font-semibold text-[#1d1d1f] dark:text-white tabular-nums">
              {activeRows}×{activeCols} · {totalParts} 张
            </span>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-8 h-8 rounded-full flex items-center justify-center text-secondary"
                aria-label="Upload"
              >
                <Upload className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-red"
                aria-label="Clear"
              >
                <X className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowArticle(true)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-secondary"
                aria-label="Help"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {renderPreviewContent()}

        {/* Mobile Fixed-Height Bottom Dock */}
        {image && (
          <div className="md:hidden shrink-0 border-t border-black/[0.08] dark:border-white/[0.08] bg-bg-base px-3 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))] space-y-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar h-9">
              {[
                { r: 3, c: 3, label: '3×3' },
                { r: 2, c: 3, label: '2×3' },
                { r: 1, c: 3, label: '1×3' },
                { r: 2, c: 2, label: '2×2' },
              ].map(p => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPreset(p.r, p.c)}
                  className={cn(
                    "h-8 px-3 rounded-full text-[12px] font-medium shrink-0 transition-colors",
                    mode === 'grid' && rows === p.r && cols === p.c && !hasCustomSplits
                      ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                      : "bg-[#f5f5f7] dark:bg-white/[0.08] text-secondary"
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 h-11">
              <button
                type="button"
                onClick={() => setMobileSheetOpen(true)}
                className="h-10 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[13px] font-medium flex items-center gap-1.5 shrink-0"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>参数</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadAll}
                className="flex-1 h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13.5px] font-semibold flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>{t('pages.split.downloadZip')}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Solid Opaque Settings Sheet */}
      {mobileSheetOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/45 flex items-end"
          onClick={() => setMobileSheetOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white dark:bg-[#1c1c1e] text-[#1d1d1f] dark:text-white shadow-[0_-8px_32px_rgba(0,0,0,0.2)] px-5 pt-4 pb-[max(20px,env(safe-area-inset-bottom))] space-y-4 max-h-[80dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-semibold">{t('pages.split.splitOptions')}</span>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-[#f5f5f7] dark:bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ControlsPanel />
          </div>
        </div>
      )}

      <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="split" />
    </div>
  )
}
