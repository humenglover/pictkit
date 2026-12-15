"use client";

import { useState, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { X, Info, Trash2, Image as ImageIcon, Link as LinkIcon, FileArchive, Settings, Eye } from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import { cn } from '@/utils'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'
import { ToolArticleDialog, ToolArticleBody } from '@/components/ToolArticleDialog'

type ShapeType = 'square' | 'rounded' | 'circle'
type BgEffectType = 'transparent' | 'solid'
type DownloadFormat = 'PNG' | 'ICO' | 'SVG'

export default function FaviconGenerator() {
  const { t } = useTranslation()
  const [showArticle, setShowArticle] = useState(false)

  const [image, setImage] = useState<string | null>(null)
  
  // Crop state
  const [crop, setCrop] = useState<any>()
  const [completedCrop, setCompletedCrop] = useState<any>()
  const imgRef = useRef<HTMLImageElement>(null)

  const [previewUrl, setPreviewUrl] = useState<string>('')

  // URL Fetch state
  const [urlInput, setUrlInput] = useState('')
  const [isFetching, setIsFetching] = useState(false)
  
  // Mobile layout state
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit')
  
  // Settings
  const [shape, setShape] = useState<ShapeType>('rounded')
  const [bgEffect, setBgEffect] = useState<BgEffectType>('transparent')
  const [bgColor, setBgColor] = useState('#ffffff')
  const [padding, setPadding] = useState(10) // 0-50%

  const canvasRef = useRef<HTMLCanvasElement>(null)

  const onDrop = (acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles[0]) {
      const file = acceptedFiles[0]
      if (image) URL.revokeObjectURL(image)
      const url = URL.createObjectURL(file)
      setImage(url)
      setCrop(undefined)
      setCompletedCrop(undefined)
    }
  }

  const handleFetchUrl = async () => {
    if (!urlInput) return
    setIsFetching(true)
    try {
      let domain = urlInput
      if (!domain.startsWith('http')) {
         domain = 'http://' + domain
      }
      const urlObj = new URL(domain)
      const hostname = urlObj.hostname

      // using icon.horse which allows CORS and provides a high quality fallback
      const iconUrl = `https://icon.horse/icon/${hostname}`
      
      const response = await fetch(iconUrl)
      if (!response.ok) throw new Error('Failed to fetch')
      const blob = await response.blob()
      
      if (image) URL.revokeObjectURL(image)
      const url = URL.createObjectURL(blob)
      setImage(url)
      setCrop(undefined)
      setCompletedCrop(undefined)
    } catch (err) {
       console.error(err)
       alert('Could not fetch website icon. Please check the URL.')
    } finally {
      setIsFetching(false)
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/svg+xml': ['.svg']
    },
    maxFiles: 1
  })

  const handleClear = () => {
    if (image) URL.revokeObjectURL(image)
    setImage(null)
  }

  const sizes = [16, 32, 48, 64, 128, 180, 192, 512]

  const drawFavicon = async (size: number, canvas?: HTMLCanvasElement): Promise<Blob | null> => {
    if (!image) return null
    const c = canvas || document.createElement('canvas')
    c.width = size
    c.height = size
    const ctx = c.getContext('2d')
    if (!ctx) return null

    ctx.clearRect(0, 0, size, size)

    // Draw Background
    if (bgEffect === 'solid') {
      ctx.fillStyle = bgColor
      if (shape === 'rounded') {
        const r = size * 0.2
        ctx.beginPath()
        ctx.moveTo(r, 0)
        ctx.lineTo(size - r, 0)
        ctx.quadraticCurveTo(size, 0, size, r)
        ctx.lineTo(size, size - r)
        ctx.quadraticCurveTo(size, size, size - r, size)
        ctx.lineTo(r, size)
        ctx.quadraticCurveTo(0, size, 0, size - r)
        ctx.lineTo(0, r)
        ctx.quadraticCurveTo(0, 0, r, 0)
        ctx.fill()
      } else if (shape === 'circle') {
        ctx.beginPath()
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.fillRect(0, 0, size, size)
      }
    }

    // Clip for Image if needed (if transparent background but rounded/circle shape)
    if (bgEffect === 'transparent') {
      ctx.save()
      if (shape === 'rounded') {
        const r = size * 0.2
        ctx.beginPath()
        ctx.moveTo(r, 0)
        ctx.lineTo(size - r, 0)
        ctx.quadraticCurveTo(size, 0, size, r)
        ctx.lineTo(size, size - r)
        ctx.quadraticCurveTo(size, size, size - r, size)
        ctx.lineTo(r, size)
        ctx.quadraticCurveTo(0, size, 0, size - r)
        ctx.lineTo(0, r)
        ctx.quadraticCurveTo(0, 0, r, 0)
        ctx.clip()
      } else if (shape === 'circle') {
        ctx.beginPath()
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2)
        ctx.clip()
      }
    }

    // Draw Image
    const img = new Image()
    img.crossOrigin = 'anonymous'
    await new Promise((resolve, reject) => {
      img.onload = resolve
      img.onerror = reject
      img.src = image
    })

    const pad = (padding / 100) * size
    const targetSize = size - pad * 2
    
    // Auto-fit logic (center and scale to fit inside targetSize)
    let sourceX = 0, sourceY = 0, sourceW = img.width, sourceH = img.height
    
    if (completedCrop && completedCrop.width > 0 && completedCrop.height > 0 && imgRef.current) {
      const scaleX = img.width / imgRef.current.width
      const scaleY = img.height / imgRef.current.height
      sourceX = completedCrop.x * scaleX
      sourceY = completedCrop.y * scaleY
      sourceW = completedCrop.width * scaleX
      sourceH = completedCrop.height * scaleY
    }

    const scale = Math.min(targetSize / sourceW, targetSize / sourceH)
    const dw = sourceW * scale
    const dh = sourceH * scale
    const dx = pad + (targetSize - dw) / 2
    const dy = pad + (targetSize - dh) / 2

    ctx.drawImage(img, sourceX, sourceY, sourceW, sourceH, dx, dy, dw, dh)

    if (bgEffect === 'transparent') {
      ctx.restore()
    }

    return new Promise((resolve) => c.toBlob(resolve, 'image/png'))
  }

  // Update preview canvas
  useEffect(() => {
    if (image && canvasRef.current) {
      drawFavicon(256, canvasRef.current).then(() => {
        setPreviewUrl(canvasRef.current!.toDataURL())
      })
    } else {
      setPreviewUrl('')
    }
  }, [image, shape, bgEffect, bgColor, padding, completedCrop])

  const downloadFormat = async (format: DownloadFormat) => {
    if (!image) return
    if (format === 'PNG') {
      const blob = await drawFavicon(512)
      if (blob) saveAs(blob, 'favicon-512x512.png')
    } else if (format === 'ICO') {
      // Very basic ICO generation (just renaming a 256x256 PNG to .ico is widely supported in modern web, 
      // but ideally we'd pack it. For simplicity we'll generate a high-res PNG named .ico)
      const blob = await drawFavicon(256)
      if (blob) saveAs(blob, 'favicon.ico')
    } else if (format === 'SVG') {
      // If original was SVG we could just download it, otherwise PNG is standard
      const blob = await drawFavicon(512)
      if (blob) saveAs(blob, 'favicon.png')
    }
  }

  const downloadAll = async () => {
    if (!image) return
    const zip = new JSZip()
    
    for (const size of sizes) {
      const blob = await drawFavicon(size)
      if (blob) {
        if (size === 64) {
          zip.file('favicon.ico', blob) // Create an ICO fallback
        }
        zip.file(`favicon-${size}x${size}.png`, blob)
      }
    }

    // Add a basic manifest.json
    const manifest = {
      name: "My App",
      short_name: "App",
      icons: sizes.map(s => ({
        src: `/favicon-${s}x${s}.png`,
        sizes: `${s}x${s}`,
        type: "image/png"
      })),
      theme_color: bgColor,
      background_color: bgColor,
      display: "standalone"
    }
    zip.file("site.webmanifest", JSON.stringify(manifest, null, 2))

    // Add HTML snippet instructions
    const htmlSnippet = `
<!-- Place these tags in your <head> -->
<link rel="icon" type="image/x-icon" href="/favicon.ico">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">
<link rel="manifest" href="/site.webmanifest">
    `.trim()
    zip.file("instructions.html", htmlSnippet)

    const content = await zip.generateAsync({ type: 'blob' })
    saveAs(content, 'favicon_package.zip')
  }

  const [mobileSheetOpen, setMobileSheetOpen] = useState(false)

  const SettingsPanel = () => (
    <div className="space-y-5">
      {image && (
        <div className="rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.05] p-3 flex flex-col items-center gap-3 overflow-hidden">
          <ReactCrop
            crop={crop}
            onChange={(c) => setCrop(c)}
            onComplete={(c) => setCompletedCrop(c)}
            aspect={1}
            className="max-h-[220px]"
          >
            <img
              ref={imgRef}
              src={image}
              alt="Crop"
              className="max-h-[220px] w-auto mx-auto pointer-events-none"
              crossOrigin="anonymous"
              onLoad={(e) => {
                const { width, height } = e.currentTarget;
                setCrop(
                  centerCrop(
                    makeAspectCrop({ unit: "%", width: 90 }, 1, width, height),
                    width,
                    height
                  )
                );
              }}
            />
          </ReactCrop>
        </div>
      )}

      {/* Shape */}
      <div className="space-y-1.5">
        <span className="text-[12px] font-medium text-secondary">
          {t("pages.faviconGenerator.settings.shape")}
        </span>
        <div className="grid grid-cols-3 p-1 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06]">
          {(["square", "rounded", "circle"] as ShapeType[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setShape(s)}
              className={cn(
                "h-7 rounded-lg text-[11.5px] font-medium transition-all",
                shape === s
                  ? "bg-white dark:bg-[#1c1c1e] text-[#1d1d1f] dark:text-white shadow-sm"
                  : "text-secondary hover:text-primary"
              )}
            >
              {s === "square"
                ? t("pages.faviconGenerator.settings.shapeSquare")
                : s === "rounded"
                ? t("pages.faviconGenerator.settings.shapeRounded")
                : t("pages.faviconGenerator.settings.shapeCircle")}
            </button>
          ))}
        </div>
      </div>

      {/* Padding */}
      <div className="space-y-1">
        <div className="flex justify-between text-[12px]">
          <span className="text-secondary">{t("pages.faviconGenerator.settings.padding")}</span>
          <span className="font-semibold tabular-nums">{padding}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="40"
          value={padding}
          onChange={(e) => setPadding(Number(e.target.value))}
          className="w-full accent-[#1d1d1f] dark:accent-white h-1.5 cursor-pointer"
        />
      </div>

      {/* Background */}
      <div className="space-y-1.5">
        <span className="text-[12px] font-medium text-secondary">
          {t("pages.faviconGenerator.settings.bgEffect")}
        </span>
        <div className="flex items-center gap-2.5 px-1.5 py-1.5">
          <button
            type="button"
            onClick={() => setBgEffect("transparent")}
            className={cn(
              "w-7 h-7 rounded-full border border-black/15 flex items-center justify-center transition-shadow",
              bgEffect === "transparent" && "ring-2 ring-offset-1 ring-[#1d1d1f] dark:ring-white"
            )}
            title="Transparent"
          >
            <span className="w-5 h-5 rounded-full bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAMUlEQVQ4T2NkYNgfQEhD/o8Bf4B1MDHg1EAaNAaOASZcIowBWA3EQ4OwwtGwgM7AAABtqCg/qR5w9QAAAABJRU5ErkJggg==')]" />
          </button>
          <label
            className={cn(
              "flex items-center gap-2 px-2.5 h-8 rounded-full bg-[#f5f5f7] dark:bg-white/[0.06] cursor-pointer transition-shadow",
              bgEffect === "solid" && "ring-2 ring-[#1d1d1f] dark:ring-white"
            )}
          >
            <input
              type="color"
              value={bgColor}
              onChange={(e) => {
                setBgColor(e.target.value);
                setBgEffect("solid");
              }}
              className="w-4 h-4 rounded-full cursor-pointer border-0 bg-transparent p-0"
            />
            <span className="text-[11.5px] font-mono uppercase">{bgColor}</span>
          </label>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden w-full">
      {/* Hidden offscreen canvas always available for preview generation */}
      <canvas ref={canvasRef} className="hidden" />

      {/* LEFT Desktop Apple macOS Inspector */}
      <aside className="hidden md:flex w-[296px] lg:w-[312px] shrink-0 flex-col border-r border-black/[0.06] dark:border-white/[0.08] bg-bg-base">
        <div className="h-12 px-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between shrink-0">
          <span className="text-[14px] font-semibold text-[#1d1d1f] dark:text-white truncate">
            {t("tools.faviconGenerator", "Favicon 生成")}
          </span>
          <div className="flex items-center gap-0.5 shrink-0">
            {image && (
              <button
                type="button"
                onClick={handleClear}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-red hover:bg-black/5 dark:hover:bg-white/10"
                title={t("pages.faviconGenerator.upload.reselect")}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowArticle(true)}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
              title="Help"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          <SettingsPanel />
        </div>

        {image && (
          <div className="p-4 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2 shrink-0">
            <button
              type="button"
              onClick={downloadAll}
              className="w-full h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13px] font-semibold flex items-center justify-center gap-2 hover:opacity-90"
            >
              <FileArchive className="w-4 h-4" />
              <span>{t("pages.faviconGenerator.download.all")}</span>
            </button>
            <div className="grid grid-cols-3 gap-1.5">
              {(["PNG", "ICO", "SVG"] as DownloadFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => downloadFormat(fmt)}
                  className="h-8 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[11.5px] font-medium text-[#1d1d1f] dark:text-white hover:bg-black/10"
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* RIGHT Main Workspace */}
      <div className="flex-1 flex flex-col min-h-0 min-w-0 overflow-hidden bg-bg-base">
        {image && (
          <div className="md:hidden h-11 shrink-0 px-3 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between bg-bg-base">
            <span className="text-[12.5px] font-semibold text-[#1d1d1f] dark:text-white">
              {t("tools.faviconGenerator", "Favicon 生成")}
            </span>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={handleClear}
                className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-red"
                aria-label="Clear"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setShowArticle(true)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-secondary"
                aria-label="Help"
              >
                <Info className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {!image ? (
          <div className="flex-1 overflow-y-auto px-4 pt-8 pb-16 sm:pt-12 bg-bg-base">
            <div className="w-full max-w-2xl mx-auto">
              <div
                {...getRootProps()}
                className={cn(
                  "emil-press w-full rounded-[24px] bg-[#f5f5f7] dark:bg-white/[0.05] hover:bg-[#ededf2] dark:hover:bg-white/[0.08] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] py-14 sm:py-16 px-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors duration-150 group mb-4",
                  isDragActive && "ring-2 ring-[#1d1d1f]"
                )}
              >
                <input {...getInputProps()} />
                <div className="w-12 h-12 rounded-[14px] bg-[#1d1d1f]/8 dark:bg-white/10 text-primary flex items-center justify-center mb-4 transition-transform duration-200 group-hover:-translate-y-0.5">
                  <ImageIcon size={22} strokeWidth={1.85} />
                </div>
                <div className="text-[16px] font-semibold text-primary tracking-[-0.015em] mb-1">
                  {t("pages.faviconGenerator.empty.title", "选择或拖入 Logo 生成 Favicon")}
                </div>
                <div className="text-[12.5px] text-secondary max-w-sm">
                  {t("pages.faviconGenerator.empty.desc", "一键生成 16px–512px 全尺寸网站图标与 manifest 压缩包")}
                </div>
              </div>

              <div className="flex gap-2 w-full mb-12" onClick={(e) => e.stopPropagation()}>
                <div className="relative flex-1">
                  <LinkIcon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary" />
                  <input
                    type="text"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder={t("pages.faviconGenerator.settings.urlPlaceholder", "或输入网址提取网站图标 (如 apple.com)")}
                    className="w-full h-10 pl-9 pr-3 bg-[#f5f5f7] dark:bg-white/[0.06] rounded-full text-[13px] text-primary placeholder:text-secondary/60 outline-none"
                    onKeyDown={(e) => e.key === "Enter" && handleFetchUrl()}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleFetchUrl}
                  disabled={!urlInput || isFetching}
                  className="h-10 px-5 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[12.5px] font-semibold disabled:opacity-40 shrink-0"
                >
                  {isFetching
                    ? t("pages.faviconGenerator.settings.fetching")
                    : t("pages.faviconGenerator.settings.fetch")}
                </button>
              </div>

              <ToolArticleBody toolKey="faviconGenerator" />
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#f5f5f7] dark:bg-[#121214]">
            <div className="w-full max-w-2xl mx-auto space-y-4">
              {/* Browser Tab Mockup */}
              <div className="rounded-[24px] bg-white dark:bg-[#1c1c1e] p-5 sm:p-6 shadow-sm ring-1 ring-black/[0.05] dark:ring-white/[0.08] space-y-5">
                <span className="text-[13px] font-semibold text-[#1d1d1f] dark:text-white block">
                  {t("pages.faviconGenerator.preview.title")}
                </span>

                <div className="w-full max-w-md mx-auto">
                  <div className="bg-[#e5e5ea] dark:bg-[#2c2c2e] px-2 pt-2 rounded-t-xl flex items-end gap-2">
                    <div className="flex items-center gap-2 px-3.5 py-2 bg-white dark:bg-[#1c1c1e] rounded-t-lg min-w-[180px] relative">
                      {previewUrl ? (
                        <img src={previewUrl} className="w-4 h-4 rounded-sm object-contain" alt="Tab icon" />
                      ) : (
                        <div className="w-4 h-4 bg-[#f5f5f7] rounded-sm" />
                      )}
                      <span className="text-[12px] font-medium text-primary">PictKit</span>
                      <X size={11} className="ml-auto text-secondary" />
                    </div>
                  </div>
                  <div className="h-3 bg-white dark:bg-[#1c1c1e] border border-[#e5e5ea] dark:border-[#2c2c2e] border-t-0 rounded-b-lg" />
                </div>

                {/* Multi-size grid */}
                <div className="grid grid-cols-4 gap-3 pt-2">
                  {sizes
                    .filter((s) => s <= 192)
                    .map((sz) => (
                      <div key={sz} className="flex flex-col items-center gap-2">
                        <div
                          className="flex items-center justify-center rounded-xl overflow-hidden bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAMUlEQVQ4T2NkYNgfQEhD/o8Bf4B1MDHg1EAaNAaOASZcIowBWA3EQ4OwwtGwgM7AAABtqCg/qR5w9QAAAABJRU5ErkJggg==')] ring-1 ring-black/[0.06]"
                          style={{ width: Math.min(sz, 64), height: Math.min(sz, 64) }}
                        >
                          {previewUrl && (
                            <img
                              src={previewUrl}
                              alt={`Favicon ${sz}x${sz}`}
                              className="w-full h-full object-contain"
                            />
                          )}
                        </div>
                        <span className="text-[11px] font-mono text-secondary">{sz}px</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Fixed-Height Bottom Dock */}
        {image && (
          <div className="md:hidden shrink-0 border-t border-black/[0.08] dark:border-white/[0.08] bg-bg-base px-3 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))]">
            <div className="flex items-center gap-2 h-11">
              <button
                type="button"
                onClick={() => setMobileSheetOpen(true)}
                className="h-10 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[13px] font-medium flex items-center gap-1.5 shrink-0"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>裁剪与样式</span>
              </button>
              <button
                type="button"
                onClick={downloadAll}
                className="flex-1 h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13.5px] font-semibold flex items-center justify-center gap-1.5"
              >
                <FileArchive className="w-4 h-4" />
                <span>{t("pages.faviconGenerator.download.all")}</span>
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
            className="w-full rounded-t-3xl bg-white dark:bg-[#1c1c1e] text-[#1d1d1f] dark:text-white shadow-[0_-8px_32px_rgba(0,0,0,0.2)] px-5 pt-4 pb-[max(20px,env(safe-area-inset-bottom))] space-y-4 max-h-[82dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-semibold">
                {t("pages.faviconGenerator.settings.title")}
              </span>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-[#f5f5f7] dark:bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <SettingsPanel />
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-black/[0.06] dark:border-white/[0.08]">
              {(["PNG", "ICO", "SVG"] as DownloadFormat[]).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => {
                    downloadFormat(fmt);
                    setMobileSheetOpen(false);
                  }}
                  className="h-9 rounded-full bg-[#f5f5f7] dark:bg-white/10 text-[12px] font-semibold"
                >
                  下载 {fmt}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <ToolArticleDialog
        open={showArticle}
        onClose={() => setShowArticle(false)}
        toolKey="faviconGenerator"
      />
    </div>
  );
}
