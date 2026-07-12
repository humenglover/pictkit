import { useState, useRef, useCallback, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Upload, X, Trash2, Download, Archive, RotateCcw, RotateCw, FlipHorizontal, FlipVertical, RefreshCw, HelpCircle } from "lucide-react"
import { ToolArticleDialog } from "@/components/ToolArticleDialog"
import { Cropper, type CropperRef } from "react-advanced-cropper"
import "react-advanced-cropper/dist/style.css"
import { cn } from "@/utils"
import { saveAs } from "file-saver"
import JSZip from "jszip"

interface ImageFile { id: string; file: File; url: string; name: string; w: number; h: number; size: number; type: string }
type OutputFormat = 'auto' | 'image/jpeg' | 'image/png' | 'image/webp'

const FORMATS = [
  { key: 'auto' as const, labelKey: 'pages.compress.formatAuto', ext: '' },
  { key: 'image/jpeg' as const, labelKey: 'pages.compress.formatJPEG', ext: 'jpg' },
  { key: 'image/png' as const, labelKey: 'pages.compress.formatPNG', ext: 'png' },
  { key: 'image/webp' as const, labelKey: 'pages.compress.formatWebP', ext: 'webp' },
]
const ASPECTS = [
  { key: 'free', labelKey: 'pages.transform.cropFree', value: 0 },
  { key: '1:1', labelKey: '1:1', value: 1 },
  { key: '4:3', labelKey: '4:3', value: 4 / 3 },
  { key: '16:9', labelKey: '16:9', value: 16 / 9 },
]
const MIME = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/bmp': 'bmp', 'image/gif': 'gif' }
const getExt = (f: OutputFormat, t: string) => f === 'auto' ? (MIME[t] || 'png') : (FORMATS.find(x => x.key === f)?.ext || 'img')
const fmt = (b: number) => b > 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b > 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`

export default function TransformPage() {
  const { t } = useTranslation()
  const fileRef = useRef<HTMLInputElement>(null)
  const cropperRef = useRef<CropperRef>(null)
  const [images, setImgs] = useState<ImageFile[]>([]); const [activeIdx, setActiveIdx] = useState(0)
  const [format, setFormat] = useState<OutputFormat>('auto')
  const [aspect, setAspect] = useState(ASPECTS[0])
  const [processing, setProcessing] = useState(false)
  const [showArticle, setShowArticle] = useState(false)
  const [dragOver, setDragOver] = useState(false)

  const active = images[activeIdx]

  const imagesRef = useRef(images); imagesRef.current = images
  useEffect(() => { return () => { images.forEach(i => URL.revokeObjectURL(i.url)) } }, [])

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files).filter(f => f.type.startsWith('image/')).slice(0, 50)
    const newImgs = (await Promise.all(arr.map(async f => {
      let url = ''; try { url = URL.createObjectURL(f); const b = await createImageBitmap(f); const img: ImageFile = { id: crypto.randomUUID(), file: f, url, name: f.name, w: b.width, h: b.height, size: f.size, type: f.type }; b.close(); return img }
      catch { if (url) URL.revokeObjectURL(url); return null }
    }))).filter((x): x is ImageFile => x !== null)
    setImgs(p => { const all = [...p, ...newImgs].slice(0, 50); const dead = [...p, ...newImgs].slice(50); dead.forEach(i => URL.revokeObjectURL(i.url)); return all })
    if (!imagesRef.current.length) setActiveIdx(0)
  }, [])

  useEffect(() => {
    const h = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items; if (!items) return
      const fs: File[] = []; for (const it of Array.from(items)) if (it.type.startsWith('image/')) { const f = it.getAsFile(); if (f) fs.push(f) }
      if (fs.length) { e.preventDefault(); addFiles(fs) }
    }; window.addEventListener('paste', h); return () => window.removeEventListener('paste', h)
  }, [addFiles])

  const doDownload = async () => {
    if (!active || processing) return
    setProcessing(true)
    try {
      const cropper = cropperRef.current; if (!cropper) return
      const canvas = cropper.getCanvas()!
      const fmtStr = format === 'auto' ? active.type : format
      const blob = await new Promise<Blob>(r => canvas.toBlob(b => r(b!), fmtStr, 0.92))
      saveAs(blob, `${active.name.replace(/\.[^.]+$/, '')}_transformed.${getExt(format, active.type)}`)
    } catch (e) { console.error(e) }
    setProcessing(false)
  }

  const doDownloadAll = async () => {
    if (images.length === 1) return doDownload()
    setProcessing(true)
    try {
      const zip = new JSZip()
      for (const img of images) {
        const bmp = await createImageBitmap(img.file); const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height; c.getContext('2d')!.drawImage(bmp, 0, 0); bmp.close()
        const blob = await new Promise<Blob>(r => c.toBlob(b => r(b!), format === 'auto' ? img.type : format, 0.92))
        zip.file(`${img.name.replace(/\.[^.]+$/, '')}_transformed.${getExt(format, img.type)}`, blob)
      }
      saveAs(await zip.generateAsync({ type: 'blob' }), 'transformed_images.zip')
    } catch (e) { console.error(e) }
    setProcessing(false)
  }

  const clearAll = () => { images.forEach(i => URL.revokeObjectURL(i.url)); setImgs([]); setActiveIdx(0) }
  const removeImg = (id: string) => { const idx = images.findIndex(i => i.id === id); if (images[idx]) URL.revokeObjectURL(images[idx].url); setImgs(p => p.filter(i => i.id !== id)); if (active?.id === id) setActiveIdx(Math.max(0, Math.min(idx, images.length - 2))) }

  return (
    <>
    <div className="flex-1 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden"
      onDragOver={e => { e.preventDefault(); setDragOver(true) }} onDragLeave={() => setDragOver(false)}
      onDrop={e => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files) }}>
      <input type="file" ref={fileRef} className="hidden" accept="image/*" multiple
        onChange={e => { if (e.target.files?.length) { addFiles(e.target.files); e.target.value = '' } }} />

      {/* Sidebar */}
      <div className="hidden md:flex flex-col w-[280px] lg:w-[320px] shrink-0 bg-white dark:bg-bg-surface border-r border-border-default z-10 overflow-y-auto">
        <div className="px-4 py-3 border-b border-border-default shrink-0 flex items-center justify-between">
          <h2 className="text-sm font-bold text-primary">{t('tools.transformImage', 'Transform')}</h2>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowArticle(true)} className="p-1 text-tertiary hover:text-blue transition-colors"><HelpCircle size={15} /></button>
            <span className="text-[10px] text-tertiary">{images.length} {t('pages.compress.images', 'files')}</span>
          </div>
        </div>
        {images.length > 1 && (
          <div className="border-b border-border-default overflow-x-auto scrollbar-hide shrink-0">
            <div className="flex gap-1.5 p-2">
              {images.map((img, i) => (
                <div key={img.id} onClick={() => setActiveIdx(i)}
                  className={cn("shrink-0 w-12 h-12 rounded-lg overflow-hidden border-2 transition-all relative cursor-pointer", i === activeIdx ? "border-blue ring-1 ring-blue" : "border-transparent opacity-60 hover:opacity-100")}>
                  <img src={img.url} className="w-full h-full object-cover rounded-lg" alt="" />
                  <button onClick={e => { e.stopPropagation(); removeImg(img.id) }} className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center shadow z-10"><X size={8} /></button>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-3 p-4">
          {active && (
            <div className="bg-bg-subtle dark:bg-bg-raised rounded-xl p-3 space-y-1">
              <div className="text-[11px] font-medium text-primary truncate">{active.name}</div>
              <div className="text-[11px] text-secondary">{fmt(active.size)} · {active.w}×{active.h}</div>
            </div>
          )}

          <div>
            <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.compress.outputFormat')}</label>
            <div className="grid grid-cols-2 gap-1">
              {FORMATS.map(f => (
                <button key={f.key} onClick={() => setFormat(f.key)}
                  className={cn("py-2 text-[11px] font-semibold rounded-lg border transition-colors truncate", format === f.key ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{t(f.labelKey)}</button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.transform.cropRatio')}</label>
            <div className="grid grid-cols-4 gap-1">
              {ASPECTS.map(a => (
                <button key={a.key} onClick={() => setAspect(a)}
                  className={cn("py-1.5 text-[10px] font-medium rounded-lg border transition-colors", aspect.key === a.key ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{a.labelKey.startsWith('pages.') ? t(a.labelKey) : a.labelKey}</button>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button onClick={doDownload} disabled={processing} className="flex-1 py-2.5 bg-blue hover:opacity-90 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-sm flex items-center justify-center gap-1.5"><Download size={14} /> {t('pages.compress.download')}</button>
            {images.length > 1 && <button onClick={doDownloadAll} disabled={processing} className="flex-1 py-2.5 border border-border-default hover:bg-bg-subtle text-secondary font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5"><Archive size={14} /> {t('pages.compress.downloadAll')}</button>}
            <button onClick={clearAll} className="py-2.5 px-3 border border-border-default hover:bg-bg-subtle text-secondary rounded-xl flex items-center justify-center gap-1 shrink-0"><Trash2 size={14} /></button>
          </div>
        </div>
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col min-h-0 bg-white dark:bg-bg-base relative">
        {dragOver && (
          <div className="absolute inset-0 z-50 bg-blue-muted/50 flex items-center justify-center pointer-events-none">
            <div className="bg-white dark:bg-bg-surface rounded-2xl shadow-xl px-8 py-6 flex flex-col items-center gap-3"><Upload size={36} className="text-blue" /><span className="text-sm font-bold">{t('pages.compress.dropHere')}</span></div>
          </div>
        )}
        {active ? (
          <>
            {/* Toolbar */}
            <div className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-bg-surface border-b border-border-default z-20">
              <button onClick={() => cropperRef.current?.rotateImage(-90, { normalize: true })} className="p-2 hover:bg-bg-muted rounded-lg text-secondary hover:text-primary" title={t('pages.transform.rotateLeft90')}><RotateCcw size={16} /></button>
              <button onClick={() => cropperRef.current?.rotateImage(90, { normalize: true })} className="p-2 hover:bg-bg-muted rounded-lg text-secondary hover:text-primary" title={t('pages.transform.rotateRight90')}><RotateCw size={16} /></button>
              <span className="w-px h-5 bg-border-default" />
              <button onClick={() => cropperRef.current?.flipImage(true, false)} className="p-2 hover:bg-bg-muted rounded-lg text-secondary hover:text-primary" title={t('pages.transform.flipHorizontal')}><FlipHorizontal size={16} /></button>
              <button onClick={() => cropperRef.current?.flipImage(false, true)} className="p-2 hover:bg-bg-muted rounded-lg text-secondary hover:text-primary" title={t('pages.transform.flipVertical')}><FlipVertical size={16} /></button>
              <span className="w-px h-5 bg-border-default" />
              <button onClick={() => cropperRef.current?.reset()} className="p-2 hover:bg-bg-muted rounded-lg text-secondary hover:text-primary text-[11px] font-medium flex items-center gap-1"><RefreshCw size={14} /> {t('pages.compress.reset')}</button>
              <div className="flex-1" />
            </div>

            {/* Cropper */}
            <div className="flex-1 min-h-0" style={{ overflow: 'hidden' }}>
              <Cropper
                ref={cropperRef}
                src={active.url}
                className="cropper-wrapper"
                stencilProps={{
                  aspectRatio: aspect.value || undefined,
                  movable: true,
                  resizable: true,
                }}
                defaultTransforms={{ rotate: 0, flip: { horizontal: false, vertical: false } }}
                style={{ background: '#f0f0f0', height: '100%', width: '100%' }}
              />
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center p-8">
            <div onClick={() => fileRef.current?.click()} className="w-full max-w-lg border-2 border-dashed border-border-default hover:border-blue/50 rounded-3xl flex flex-col items-center justify-center py-16 px-8 cursor-pointer bg-white dark:bg-bg-surface shadow-sm hover:shadow-md">
              <Upload size={28} className="text-blue mb-4" /><h3 className="text-lg font-bold text-primary">{t('pages.compress.uploadHint')}</h3>
            </div>
          </div>
        )}

        {/* Mobile: compact bottom bar */}
        <div className="md:hidden shrink-0 bg-white dark:bg-bg-surface border-t border-border-default">
          {images.length > 1 && (
            <div className="overflow-x-auto scrollbar-hide px-2 py-1.5">
              <div className="flex gap-1">
                {images.map((img, i) => (
                  <div key={img.id} onClick={() => setActiveIdx(i)}
                    className={cn("shrink-0 w-8 h-8 rounded-md overflow-hidden border-2 cursor-pointer", i === activeIdx ? "border-blue ring-1 ring-blue" : "border-transparent opacity-60")}><img src={img.url} className="w-full h-full object-cover" alt="" /></div>
                ))}
              </div>
            </div>
          )}
          <div className="flex items-center gap-1.5 px-2 py-2">
            <button onClick={() => setShowArticle(true)} className="p-1.5 text-tertiary hover:text-blue transition-colors shrink-0"><HelpCircle size={14} /></button>
            <select value={aspect.key} onChange={e => { const a = ASPECTS.find(x => x.key === e.target.value); if (a) setAspect(a) }}
              className="flex-1 text-[12px] bg-white dark:bg-bg-surface border border-border-default rounded-lg px-2 py-1.5 text-secondary min-w-0">
              {ASPECTS.map(a => <option key={a.key} value={a.key}>{a.labelKey.startsWith('pages.') ? t(a.labelKey) : a.labelKey}</option>)}
            </select>
            <select value={format} onChange={e => setFormat(e.target.value as OutputFormat)}
              className="text-[12px] bg-white dark:bg-bg-surface border border-border-default rounded-lg px-2 py-1.5 text-secondary">
              {FORMATS.map(f => <option key={f.key} value={f.key}>{t(f.labelKey)}</option>)}
            </select>
            <button onClick={doDownload} disabled={processing} className="p-1.5 bg-blue text-white rounded-lg shrink-0"><Download size={14} /></button>
            {images.length > 1 && <button onClick={doDownloadAll} disabled={processing} className="p-1.5 border border-border-default text-secondary rounded-lg shrink-0"><Archive size={14} /></button>}
            <button onClick={clearAll} className="p-1.5 border border-border-default text-secondary rounded-lg shrink-0"><Trash2 size={14} /></button>
          </div>
        </div>
      </div>
    </div>
    {showArticle && <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="transform" />}
    </>
  )
}
