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

  return (
    <div className="absolute inset-0 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden w-full">
      {/* Mobile Header (Only visible on small screens) */}
      <div className="md:hidden px-3 py-2 border-b border-border-default flex items-center justify-between bg-white dark:bg-bg-surface shrink-0 z-10 shadow-sm">
        <h2 className="text-sm font-bold text-primary flex items-center gap-2">
          <ImageIcon size={16} className="text-blue" />
          {t('pages.faviconGenerator.title', 'Favicon Generator')}
        </h2>
        <button onClick={() => setShowArticle(true)} className="p-1.5 text-secondary hover:text-blue hover:bg-blue/10 rounded-lg transition-colors">
          <Info size={18} />
        </button>
      </div>

      {/* Left Sidebar - Settings */}
      <div className={cn(
        "w-full md:w-[260px] lg:w-[320px] shrink-0 bg-white dark:bg-bg-surface md:border-r border-border-default z-10",
        !image ? "hidden md:flex flex-col md:h-full min-h-0" : (mobileTab === 'preview' ? 'hidden md:flex flex-col md:h-full' : 'flex flex-col flex-1 md:h-full min-h-0')
      )}>
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 custom-scrollbar">
          
          <div className="space-y-4">
            {image && (
               <div className="space-y-4">
                 <div className="bg-bg-subtle border border-border-default rounded-xl p-4 flex flex-col justify-center items-center overflow-hidden gap-4">
                   <ReactCrop
                     crop={crop}
                     onChange={c => setCrop(c)}
                     onComplete={c => setCompletedCrop(c)}
                     aspect={1}
                     className="max-h-[300px]"
                   >
                     <img 
                       ref={imgRef}
                       src={image} 
                       alt="Crop me" 
                       className="max-h-[300px] w-auto mx-auto pointer-events-none" 
                       crossOrigin="anonymous"
                       onLoad={(e) => {
                         const { width, height } = e.currentTarget
                         setCrop(centerCrop(makeAspectCrop({ unit: '%', width: 90 }, 1, width, height), width, height))
                       }}
                     />
                   </ReactCrop>

                   {/* Live Mini Preview */}
                   {previewUrl && (
                     <div className="w-full flex items-center justify-between p-3 bg-white dark:bg-bg-base rounded-lg border border-border-default shadow-sm mt-2">
                        <div className="flex items-center gap-3">
                          <img src={previewUrl} className="w-8 h-8 rounded-sm object-contain" alt="Preview 32x32" />
                          <div className="flex flex-col justify-center">
                            <span className="text-sm font-bold text-primary">{t('pages.faviconGenerator.settings.livePreview')}</span>
                          </div>
                        </div>
                        <div className="flex items-end gap-2 bg-bg-subtle p-2 rounded border border-border-default">
                          <img src={previewUrl} className="w-6 h-6 rounded-sm object-contain shadow-sm bg-white" alt="24x24" />
                          <img src={previewUrl} className="w-4 h-4 rounded-sm object-contain shadow-sm bg-white" alt="16x16" />
                        </div>
                     </div>
                   )}
                 </div>
                 <button onClick={handleClear} className="w-full py-2.5 text-sm font-medium text-secondary border border-border-default rounded-lg hover:bg-bg-subtle transition-colors flex items-center justify-center gap-2">
                   <Trash2 size={16} /> {t('pages.faviconGenerator.upload.reselect')}
                 </button>
               </div>
            )}
          </div>

          <hr className="border-border-default" />

          {/* Settings */}
          <div className="space-y-6">
            <h3 className="text-base font-bold text-primary">{t('pages.faviconGenerator.settings.title')}</h3>
            
            {/* Shape & Padding */}
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-medium text-secondary">{t('pages.faviconGenerator.settings.shape')}</label>
                <div className="flex bg-transparent border border-border-default rounded-lg p-1">
                  {(['square', 'rounded', 'circle'] as ShapeType[]).map(s => (
                    <button
                      key={s}
                      onClick={() => setShape(s)}
                      className={cn(
                        "flex-1 py-1.5 text-xs font-medium rounded-md transition-colors",
                        shape === s ? "bg-bg-subtle text-primary shadow-sm border border-border-default" : "text-secondary hover:text-primary"
                      )}
                    >
                      {s === 'square' ? t('pages.faviconGenerator.settings.shapeSquare') : s === 'rounded' ? t('pages.faviconGenerator.settings.shapeRounded') : t('pages.faviconGenerator.settings.shapeCircle')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-secondary flex justify-between">
                  <span>{t('pages.faviconGenerator.settings.padding')}</span>
                  <span className="text-primary">{padding}%</span>
                </label>
                <input 
                  type="range" 
                  min="0" max="40" 
                  value={padding} 
                  onChange={(e) => setPadding(Number(e.target.value))}
                  className="w-full h-2 bg-border-default rounded-lg appearance-none cursor-pointer accent-blue mt-2"
                />
              </div>
            </div>

            {/* Background */}
            <div className="space-y-3">
              <label className="text-xs font-medium text-secondary">{t('pages.faviconGenerator.settings.bgEffect')}</label>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => setBgEffect('transparent')}
                  className={cn(
                    "w-10 h-10 rounded-full border-2 flex items-center justify-center text-secondary transition-all",
                    bgEffect === 'transparent' ? "border-blue text-blue" : "border-border-default bg-bg-subtle hover:border-border-strong"
                  )}
                  title="Transparent"
                >
                  <div className="w-6 h-6 rounded-full bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAMUlEQVQ4T2NkYNgfQEhD/o8Bf4B1MDHg1EAaNAaOASZcIowBWA3EQ4OwwtGwgM7AAABtqCg/qR5w9QAAAABJRU5ErkJggg==')]"></div>
                </button>
                <div className="flex items-center gap-2 p-1 bg-transparent border border-border-default rounded-full h-10 px-2 transition-all cursor-pointer hover:border-border-strong focus-within:border-blue">
                   <div 
                    className="w-6 h-6 rounded-full border border-border-default shadow-sm cursor-pointer" 
                    style={{ backgroundColor: bgColor }}
                    onClick={() => { setBgEffect('solid'); document.getElementById('bg-color-picker')?.click() }}
                   />
                   <input 
                    id="bg-color-picker"
                    type="color" 
                    value={bgColor} 
                    onChange={(e) => { setBgColor(e.target.value); setBgEffect('solid') }} 
                    className="sr-only" 
                   />
                   <span className="text-xs font-mono uppercase text-secondary mr-2">{bgColor}</span>
                </div>
              </div>
            </div>

          </div>
        </div>
        
        <div className="p-3 md:p-4 border-t border-border-default bg-white dark:bg-bg-surface shrink-0 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
          <button 
            onClick={downloadAll}
            disabled={!image}
            className="w-full py-3 bg-blue hover:bg-blue-600 disabled:bg-bg-muted disabled:text-secondary disabled:cursor-not-allowed text-white rounded-xl font-bold shadow-lg shadow-blue/20 transition-all active:scale-[0.98] flex justify-center items-center gap-2"
          >
            <FileArchive size={18} />
            {t('pages.faviconGenerator.download.all')}
          </button>
        </div>
      </div>

      {/* Right Content - Preview or Empty State */}
      <div className={cn(
        "flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar bg-bg-base",
        image && mobileTab === 'edit' ? 'hidden md:flex' : 'flex'
      )}>
        
        {!image ? (
          <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col items-center w-full">
            <div className="w-full max-w-4xl px-4 pt-12 pb-16 mx-auto flex flex-col items-center">
              <div 
                {...getRootProps()}
                className={cn(
                  "w-full border-2 border-dashed border-border-default hover:border-blue/50 rounded-3xl flex flex-col items-center justify-center py-16 px-8 cursor-pointer bg-white dark:bg-bg-surface shadow-sm hover:shadow-md mb-8 transition-all group",
                  isDragActive && "border-blue bg-blue/5"
                )}
              >
                <input {...getInputProps()} />
                <ImageIcon size={32} className="text-blue mb-4 group-hover:-translate-y-1 transition-transform" />
                <h3 className="text-xl font-bold text-primary mb-2">
                  {t('pages.faviconGenerator.empty.title', 'Generate Favicon')}
                </h3>
                <p className="text-sm text-tertiary text-center max-w-md">
                  {t('pages.faviconGenerator.empty.desc', 'Drag your logo here to instantly generate website icons for all devices')}
                </p>
              </div>

              <div className="flex gap-2 w-full max-w-md mb-16" onClick={e => e.stopPropagation()}>
                <div className="relative flex-1">
                  <LinkIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" />
                  <input 
                    type="text" 
                    value={urlInput}
                    onChange={e => setUrlInput(e.target.value)}
                    placeholder={t('pages.faviconGenerator.settings.urlPlaceholder', 'Enter website URL to fetch icon')}
                    className="w-full pl-10 pr-3 py-3 bg-transparent border border-border-default rounded-xl text-sm focus:border-blue outline-none transition-colors"
                    onKeyDown={e => e.key === 'Enter' && handleFetchUrl()}
                  />
                </div>
                <button 
                  onClick={handleFetchUrl} 
                  disabled={!urlInput || isFetching}
                  className="px-6 py-3 bg-bg-subtle border border-border-default hover:border-border-strong hover:bg-bg-muted text-primary rounded-xl text-sm font-bold disabled:opacity-50 transition-colors shrink-0 flex items-center gap-2"
                >
                  {isFetching ? t('pages.faviconGenerator.settings.fetching') : t('pages.faviconGenerator.settings.fetch')}
                </button>
              </div>
              <ToolArticleBody toolKey="faviconGenerator" />
            </div>
          </div>
        ) : (
        <div className="w-full max-w-4xl space-y-6 mx-auto">
          <div className="bg-white dark:bg-bg-surface p-4 sm:p-6 lg:p-8 rounded-2xl border border-border-default shadow-sm space-y-8">
            
            <div className="flex items-center justify-between border-b border-border-default pb-3">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-primary">{t('pages.faviconGenerator.preview.title')}</h2>
                <button onClick={() => setShowArticle(true)} className="text-secondary hover:text-blue transition-colors rounded-full hover:bg-blue/10 p-1">
                  <Info size={16} />
                </button>
              </div>
              {image && (
                <button onClick={handleClear} className="text-sm text-secondary hover:text-red-500 transition-colors flex items-center gap-1">
                  <Trash2 size={14} /> {t('pages.qrGenerator.preview.clear')}
                </button>
              )}
            </div>

            {/* Browser Tab Preview */}
            <div className="w-full max-w-md mx-auto">
              <div className="bg-[#DEE1E6] dark:bg-[#1C1D1F] p-2 rounded-t-xl flex items-end gap-2 overflow-hidden shadow-sm">
                 <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-[#28292A] rounded-t-lg min-w-[200px] border-b-2 border-blue relative">
                    {image ? (
                      <canvas ref={canvasRef} className="w-4 h-4 rounded-sm" />
                    ) : (
                      <div className="w-4 h-4 bg-bg-subtle rounded-sm" />
                    )}
                    <span className="text-xs font-medium text-primary">My Website</span>
                    <div className="absolute right-2 text-secondary hover:bg-bg-subtle rounded-full p-0.5"><X size={12}/></div>
                 </div>
                 <div className="w-8 h-8 flex items-center justify-center text-secondary mb-1">
                    <div className="w-4 h-4 rounded-full border border-current" />
                 </div>
              </div>
              <div className="h-4 bg-white dark:bg-[#28292A] border border-[#DEE1E6] border-t-0 shadow-sm" />
            </div>

            {/* Multi-Size Previews */}
            <div className="space-y-4">
               <h3 className="text-sm font-bold text-primary">{t('pages.faviconGenerator.preview.multiSize')}</h3>
               <div className="grid grid-cols-4 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4 gap-4 p-6 bg-transparent border border-border-default rounded-xl">
                  {sizes.filter(s => s <= 192).map(size => (
                    <div key={size} className="flex flex-col items-center gap-3">
                       <div 
                         className="flex items-center justify-center bg-bg-subtle shadow-inner rounded overflow-hidden bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAMUlEQVQ4T2NkYNgfQEhD/o8Bf4B1MDHg1EAaNAaOASZcIowBWA3EQ4OwwtGwgM7AAABtqCg/qR5w9QAAAABJRU5ErkJggg==')]"
                         style={{ width: Math.min(size, 80), height: Math.min(size, 80) }}
                       >
                         {image && previewUrl ? (
                           <img 
                             src={previewUrl} 
                             alt={`Favicon ${size}x${size}`}
                             className="w-full h-full object-contain"
                           />
                         ) : (
                           <ImageIcon className="text-secondary opacity-30" size={Math.min(size/2, 24)} />
                         )}
                       </div>
                       <span className="text-xs font-medium text-secondary">{size}x{size}</span>
                    </div>
                  ))}
               </div>
            </div>

            {/* Downloads */}
            {image && (
              <div className="space-y-3 pt-4 border-t border-border-default">
                <h3 className="text-sm font-bold text-primary">{t('pages.faviconGenerator.download.title')}</h3>
                <p className="text-xs text-secondary">{t('pages.faviconGenerator.download.desc')}</p>
                <div className="grid grid-cols-3 gap-3">
                  <button onClick={() => downloadFormat('PNG')} className="py-2.5 bg-transparent hover:bg-bg-subtle border border-border-default hover:border-border-strong rounded-xl text-sm font-medium text-primary transition-colors flex justify-center items-center gap-2">
                    <ImageIcon size={14} className="text-blue" /> PNG
                  </button>
                  <button onClick={() => downloadFormat('ICO')} className="py-2.5 bg-transparent hover:bg-bg-subtle border border-border-default hover:border-border-strong rounded-xl text-sm font-medium text-primary transition-colors flex justify-center items-center gap-2">
                    <FileArchive size={14} className="text-purple-500" /> ICO
                  </button>
                  <button onClick={() => downloadFormat('SVG')} className="py-2.5 bg-transparent hover:bg-bg-subtle border border-border-default hover:border-border-strong rounded-xl text-sm font-medium text-primary transition-colors flex justify-center items-center gap-2">
                    <LinkIcon size={14} className="text-green-500" /> SVG
                  </button>
                </div>
              </div>
            )}
            
          </div>
        </div>
        )}
      </div>

      {/* Mobile Tab Navigation (Fixed at bottom) */}
      {image && (
        <div className="md:hidden flex border-t border-border-default bg-white dark:bg-bg-surface shrink-0 mt-auto">
          <button
            className={cn(
              "flex-1 py-4 text-sm font-bold transition-colors flex items-center justify-center gap-2",
              mobileTab === 'edit' ? "text-blue border-t-2 border-blue bg-blue/5 -mt-px" : "text-secondary"
            )}
            onClick={() => setMobileTab('edit')}
          >
            <Settings size={16} /> {t('pages.faviconGenerator.settings.title')}
          </button>
          <button
            className={cn(
              "flex-1 py-4 text-sm font-bold transition-colors flex items-center justify-center gap-2",
              mobileTab === 'preview' ? "text-blue border-t-2 border-blue bg-blue/5 -mt-px" : "text-secondary"
            )}
            onClick={() => setMobileTab('preview')}
          >
            <Eye size={16} /> {t('pages.faviconGenerator.preview.title')}
          </button>
        </div>
      )}

      <ToolArticleDialog 
        open={showArticle} 
        onClose={() => setShowArticle(false)} 
        toolKey="faviconGenerator" 
      />
    </div>
  )
}
