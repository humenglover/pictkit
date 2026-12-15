"use client";

import { useState, useRef, useCallback, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Upload, Download, X, Zap, Trash2, Info, Archive, TrendingDown, Lock, Unlock, AlertTriangle, HelpCircle } from "lucide-react"
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog"
import { ImageCompareViewer } from "@/components/ImageCompareViewer"
import { cn } from "@/utils"
import { saveAs } from "file-saver"
import JSZip from "jszip"

interface ImageFile { id: string; file: File; url: string; name: string; w: number; h: number; size: number; type: string }
interface ConvertResult { id: string; blob: Blob; url: string; w: number; h: number; originalSize: number; convertedSize: number; error?: string }
type OutputFormat = 'auto' | 'image/jpeg' | 'image/png' | 'image/webp' | 'image/avif'

const FORMATS: { key: OutputFormat; labelKey: string; ext: string; descKey?: string }[] = [
  { key: 'auto', labelKey: 'pages.compress.formatAuto', ext: '' },
  { key: 'image/jpeg', labelKey: 'pages.compress.formatJPEG', ext: 'jpg', descKey: 'pages.convert.descJPEG' },
  { key: 'image/png', labelKey: 'pages.compress.formatPNG', ext: 'png', descKey: 'pages.convert.descPNG' },
  { key: 'image/webp', labelKey: 'pages.compress.formatWebP', ext: 'webp', descKey: 'pages.convert.descWebP' },
  { key: 'image/avif', labelKey: 'pages.compress.formatAVIF', ext: 'avif', descKey: 'pages.convert.descAVIF' },
]

const MIME_EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/bmp': 'bmp', 'image/gif': 'gif', 'image/tiff': 'tiff' }
const getExt = (fmt: OutputFormat, ft: string) => fmt === 'auto' ? (MIME_EXT[ft] || 'png') : (FORMATS.find(f => f.key === fmt)?.ext || 'img')
const fmt = (b: number) => b > 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b > 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`
const pct = (orig: number, now: number) => orig ? Math.round((1 - now / orig) * 100) : 0

const hasOffscreen = typeof OffscreenCanvas !== 'undefined'
const mkCanvas = (w: number, h: number) => hasOffscreen ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h })

async function convertOne(file: File, targetFormat: string, quality: number, maxW: number, maxH: number, keepRatio: boolean, preventUp: boolean): Promise<ConvertResult> {
  const bmp = await createImageBitmap(file)
  const ow = bmp.width; const oh = bmp.height
  let tw = maxW || ow; let th = maxH || oh

  // Keep ratio (guard against zero dimensions)
  if (keepRatio && maxW && !maxH && ow > 0) th = Math.round(tw * oh / ow)
  if (keepRatio && maxH && !maxW && oh > 0) tw = Math.round(th * ow / oh)
  if (keepRatio && maxW && maxH && ow > 0 && oh > 0) { const s = Math.min(tw / ow, th / oh); tw = Math.round(ow * s); th = Math.round(oh * s) }

  // Prevent upscaling
  if (preventUp) {
    if (tw > ow) tw = ow
    if (th > oh) th = oh
  }

  if (tw < 1) tw = 1; if (th < 1) th = 1

  const canvas = mkCanvas(tw, th)
  const ctx = (canvas as any).getContext('2d')!

  // JPEG doesn't support transparency — fill white background
  if (targetFormat === 'image/jpeg') {
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, tw, th)
  }
  ctx.drawImage(bmp, 0, 0, tw, th); bmp.close()

  const qualityParam = targetFormat === 'image/png' ? undefined : quality / 100
  let blob: Blob | null = await (hasOffscreen
    ? (canvas as any).convertToBlob({ type: targetFormat, quality: qualityParam })
    : new Promise<Blob | null>(r => (canvas as HTMLCanvasElement).toBlob(b => r(b), targetFormat, qualityParam)))
  // AVIF fallback
  if (!blob && targetFormat === 'image/avif') {
    blob = await (hasOffscreen
      ? (canvas as any).convertToBlob({ type: 'image/webp', quality: qualityParam })
      : new Promise<Blob | null>(r => (canvas as HTMLCanvasElement).toBlob(b => r(b), 'image/webp', qualityParam)))
  }
  return { id: '', blob: blob || new Blob(), url: '', w: tw, h: th, originalSize: file.size, convertedSize: blob?.size || 0 }
}

async function processQueue<T, R>(items: T[], concurrency: number, fn: (item: T, idx: number) => Promise<R>, onProgress?: (d: number, t: number) => void): Promise<(R | null)[]> {
  const results: (R | null)[] = new Array(items.length).fill(null)
  let cursor = 0; let done = 0
  const w = async () => { while (cursor < items.length) { const i = cursor++; try { results[i] = await fn(items[i], i) } catch { results[i] = null }; done++; onProgress?.(done, items.length) } }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, w))
  return results
}

export default function ConvertImage() {
  const { t } = useTranslation()
  const fileRef = useRef<HTMLInputElement>(null)
  const [images, setImgs] = useState<ImageFile[]>([]); const [activeIdx, setActiveIdx] = useState(0)
  const [format, setFormat] = useState<OutputFormat>('image/webp')
  const [quality, setQuality] = useState(85)
  const [resizeW, setResizeW] = useState(''); const [resizeH, setResizeH] = useState('')
  const [keepRatio, setKeepRatio] = useState(true); const [preventUp, setPreventUp] = useState(true)
  const [results, setResults] = useState<Map<string, ConvertResult>>(new Map())
  const [processing, setProcessing] = useState<Set<string>>(new Set())
  const [dragOver, setDragOver] = useState(false); const [queueProgress, setQueueProgress] = useState('')
  const [showArticle, setShowArticle] = useState(false)

  const active = images[activeIdx]
  const result = active ? results.get(active.id) : null

  const imagesRef = useRef(images); imagesRef.current = images
  const activeRef = useRef(active); activeRef.current = active
  const perImageSeqRef = useRef(new Map<string, number>())
  // Global version counter — incremented on clearAll to invalidate all pending tasks
  const generationRef = useRef(0)

  useEffect(() => { return () => { images.forEach(i => URL.revokeObjectURL(i.url)); results.forEach(r => { if (r.url) URL.revokeObjectURL(r.url) }) } }, [])

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files).filter(f => f.type.startsWith('image/')).slice(0, 20)
    const newImgs = (await Promise.all(arr.map(async f => {
      let url = ''; try { url = URL.createObjectURL(f); const b = await createImageBitmap(f); const img: ImageFile = { id: crypto.randomUUID(), file: f, url, name: f.name, w: b.width, h: b.height, size: f.size, type: f.type }; b.close(); return img }
      catch { if (url) URL.revokeObjectURL(url); return null }
    }))).filter((x): x is ImageFile => x !== null)
    setImgs(p => { const all = [...p, ...newImgs].slice(0, 20); const dead = [...p, ...newImgs].slice(20); dead.forEach(i => URL.revokeObjectURL(i.url)); return all })
    if (!imagesRef.current.length) setActiveIdx(0)
  }, [])

  useEffect(() => {
    const h = (e: ClipboardEvent) => { const items = e.clipboardData?.items; if (!items) return; const fs: File[] = []; for (const it of Array.from(items)) if (it.type.startsWith('image/')) { const f = it.getAsFile(); if (f) fs.push(f) }; if (fs.length) { e.preventDefault(); addFiles(fs) } }
    window.addEventListener('paste', h); return () => window.removeEventListener('paste', h)
  }, [addFiles])

  // Auto-convert on param change
  const lastKey = useRef('')
  useEffect(() => {
    const cur = activeRef.current
    if (!cur) return
    const tf = format === 'auto' ? cur.type : format
    const key = `${cur.id}|${tf}|${quality}|${resizeW}|${resizeH}|${keepRatio}|${preventUp}`
    if (key === lastKey.current) return
    lastKey.current = key
    const imgId = cur.id
    setQueueProgress('')
    const seq = (perImageSeqRef.current.get(imgId) || 0) + 1
    perImageSeqRef.current.set(imgId, seq)
    setProcessing(p => new Set(p).add(imgId))
    const gen = generationRef.current
    const t = setTimeout(async () => {
      const img = activeRef.current
      // Guard: component cleared or image switched
      if (gen !== generationRef.current || !img || img.id !== imgId) { setProcessing(p => { const s = new Set(p); s.delete(imgId); return s }); return }
      try {
        const tf2 = format === 'auto' ? img.type : format
        const r = await convertOne(img.file, tf2, quality, Number(resizeW) || 0, Number(resizeH) || 0, keepRatio, preventUp)
        if (seq !== perImageSeqRef.current.get(imgId) || gen !== generationRef.current) return
        r.id = imgId
        const url = r.blob.size > 0 ? URL.createObjectURL(r.blob) : ''
        r.url = url
        setResults(prev => { const old = prev.get(imgId); if (old?.url) URL.revokeObjectURL(old.url); const m = new Map(prev); m.set(imgId, r); return m })
      } catch { /* ignore */ }
      setProcessing(p => { const s = new Set(p); s.delete(imgId); return s })
    }, 300)
    return () => clearTimeout(t)
  }, [active?.id, format, quality, resizeW, resizeH, keepRatio, preventUp])

  const compressAll = async () => {
    setQueueProgress(`0/${images.length}`)
    const all = await processQueue(images, 2, async (img) => {
      const tf = format === 'auto' ? img.type : format
      const r = await convertOne(img.file, tf, quality, Number(resizeW) || 0, Number(resizeH) || 0, keepRatio, preventUp)
      r.id = img.id; r.url = r.blob.size > 0 ? URL.createObjectURL(r.blob) : ''
      return r
    }, (d, t) => setQueueProgress(`${d}/${t}`))
    setQueueProgress('')
    return all
  }

  const downloadOne = () => { if (!result || !result.blob.size) return; saveAs(result.blob, `${active!.name.replace(/\.[^.]+$/, '')}.${getExt(format, active!.type)}`) }
  const downloadAll = async () => {
    if (images.length === 1) return downloadOne()
    const zip = new JSZip(); const all = await compressAll()
    all.forEach((r, i) => { if (!r || !r.blob.size) return; const img = images[i]; const ext = getExt(format === 'auto' ? img.type as OutputFormat : format, img.type); zip.file(`${img.name.replace(/\.[^.]+$/, '')}.${ext}`, r.blob) })
    saveAs(await zip.generateAsync({ type: 'blob' }), 'converted_images.zip')
  }

  const clearAll = () => { generationRef.current++; images.forEach(i => URL.revokeObjectURL(i.url)); results.forEach(r => { if (r.url) URL.revokeObjectURL(r.url) }); setImgs([]); setResults(new Map()); setActiveIdx(0); setProcessing(new Set()) }
  const removeImg = (id: string) => { const idx = images.findIndex(i => i.id === id); const img = images[idx]; if (img) URL.revokeObjectURL(img.url); const r = results.get(id); if (r?.url) URL.revokeObjectURL(r.url); setImgs(p => p.filter(i => i.id !== id)); setResults(p => { const m = new Map(p); m.delete(id); return m }); setProcessing(p => { const s = new Set(p); s.delete(id); return s }); if (active?.id === id) setActiveIdx(Math.max(0, Math.min(idx, images.length - 2))) }

  const hasResult = result && result.blob.size > 0
  const saved = Array.from(results.values()).reduce((s, r) => s + Math.max(0, r.originalSize - r.convertedSize), 0)

  // Estimated size
  const estSize = (() => { if (!active) return 0; const tf = format === 'auto' ? active.type : format; const bpp: Record<string, number> = { 'image/png': 1.8, 'image/jpeg': 0.4, 'image/webp': 0.3, 'image/avif': 0.2 }; const rw = Number(resizeW) || active.w; const rh = Number(resizeH) || active.h; return Math.round(rw * rh * (bpp[tf] || 0.5) * (quality / 100)) })()
  const sameFormat = active && format !== 'auto' && active.type === format

  const IR = ({ l, v, hl }: { l: string; v: string; hl?: boolean }) => (
    <div className="flex justify-between text-[11px]"><span className="text-secondary">{l}</span><span className={cn("font-semibold text-right ml-2", hl ? "text-blue" : "text-primary")}>{v}</span></div>
  )

  const sidebar = (
    <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-3 p-4">
      {active && (
        <div className="bg-bg-subtle dark:bg-bg-raised rounded-xl p-3 space-y-1.5">
          <h4 className="text-[11px] font-bold text-primary mb-1 flex items-center gap-1.5"><Info size={12} /> {t('pages.compress.info')}</h4>
          <IR l={t('pages.convert.labelFormat')} v={active.type.split('/')[1]?.toUpperCase()} />
          <IR l={t('pages.convert.labelSize')} v={fmt(active.size)} />
          <IR l={t('pages.convert.labelResolution')} v={`${active.w} × ${active.h}`} />
          {estSize > 0 && <IR l={t('pages.convert.estSize')} v={`~${fmt(estSize)}`} />}
        </div>
      )}

      {sameFormat && (
        <p className="text-[10px] text-amber-600 dark:text-amber-400 flex items-start gap-1">
          <AlertTriangle size={11} className="shrink-0 mt-0.5" />
          {t('pages.convert.sameFormat')}
        </p>
      )}

      <div>
        <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.convert.outputFormat')}</label>
        <div className="grid grid-cols-2 gap-1">
          {FORMATS.map(f => (
            <button key={f.key} onClick={() => setFormat(f.key)}
              className={cn("py-2 text-[11px] font-semibold rounded-lg border transition-colors truncate", format === f.key ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{t(f.labelKey)}</button>
          ))}
        </div>
        {FORMATS.find(f => f.key === format)?.descKey && (
          <p className="text-[10px] text-tertiary mt-1">{t(FORMATS.find(f => f.key === format)!.descKey!)}</p>
        )}
      </div>

      <div>
        <div className="flex justify-between text-[11px] mb-1.5"><span className="font-semibold text-secondary">{t('pages.convert.quality')}</span><span className="font-bold text-blue">{quality}%</span></div>
        <input type="range" min="1" max="100" value={quality} onChange={e => setQuality(+e.target.value)} className="w-full accent-blue h-1.5 bg-bg-muted rounded-lg" />
        <div className="flex justify-between text-[9px] text-tertiary mt-0.5"><span>{t('pages.convert.qualityLow')}</span><span>{t('pages.convert.qualityHigh')}</span></div>
      </div>

      <div>
        <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.compress.resizeWhileCompressing', 'Resize')}</label>
        <div className="flex items-center gap-1.5">
          <input type="number" min="1" max="10000" value={resizeW} onChange={e => { setResizeW(e.target.value); if (keepRatio && active) setResizeH(String(Math.round(+e.target.value * active.h / active.w))) }} placeholder="W" className="w-0 flex-1 text-xs p-2 bg-white dark:bg-bg-surface border border-border-default rounded-lg" />
          <span className="text-tertiary text-[10px] shrink-0">×</span>
          <input type="number" min="1" max="10000" value={resizeH} onChange={e => { setResizeH(e.target.value); if (keepRatio && active) setResizeW(String(Math.round(+e.target.value * active.w / active.h))) }} placeholder="H" className="w-0 flex-1 text-xs p-2 bg-white dark:bg-bg-surface border border-border-default rounded-lg" />
          <button onClick={() => setKeepRatio(!keepRatio)}
            className={cn("px-2 py-1.5 rounded border text-[10px] font-medium shrink-0 transition-colors", keepRatio ? "bg-blue-muted border-blue text-blue" : "bg-bg-muted border-border-default text-secondary hover:text-primary")}>
            {keepRatio ? <Lock size={10} /> : <Unlock size={10} />}
          </button>
        </div>
        <label className="flex items-center gap-2 text-[10px] cursor-pointer mt-1.5">
          <input type="checkbox" checked={preventUp} onChange={e => setPreventUp(e.target.checked)} className="rounded text-blue" />
          <span className="text-tertiary">{t('pages.resize.preventUpscaling', 'Prevent Upscaling')}</span>
        </label>
      </div>

      {result && !result.error && (
        <div className="bg-green-muted/30 dark:bg-green-muted/10 rounded-xl p-3 space-y-1.5">
          <h4 className="text-[11px] font-bold text-green mb-1 flex items-center gap-1.5"><TrendingDown size={12} /> {t('pages.convert.result')}</h4>
          <IR l={t('pages.compress.original')} v={fmt(result.originalSize)} />
          <IR l={t('pages.compress.compressed')} v={fmt(result.convertedSize)} />
          <IR l={t('pages.convert.saving')} v={`${fmt(result.originalSize - result.convertedSize)} (${pct(result.originalSize, result.convertedSize)}%)`} hl />
        </div>
      )}

    </div>
  )

  const sidebarFooter = (
    <div className="p-3 md:p-4 border-t border-border-default bg-white dark:bg-bg-surface shrink-0 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
      <div className="flex gap-2">
        <button onClick={downloadOne} disabled={!hasResult} className="flex-1 py-2.5 bg-blue hover:opacity-90 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-sm flex items-center justify-center gap-1.5 transition-all"><Download size={14} /> {t('pages.compress.download')}</button>
        {images.length > 1 && <button onClick={downloadAll} disabled={processing.size > 0} className="flex-1 py-2.5 border border-border-default hover:bg-bg-subtle text-secondary font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors"><Archive size={14} /> {t('pages.compress.downloadAll')}</button>}
        <button onClick={clearAll} className="py-2.5 px-3 border border-border-default hover:bg-bg-subtle text-secondary rounded-xl flex items-center justify-center gap-1 transition-colors shrink-0"><Trash2 size={14} /></button>
      </div>
    </div>
  )

  return (
    <>
    <div className="flex-1 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden"
      onDragOver={e => { e.preventDefault(); setDragOver(true) }} onDragLeave={() => setDragOver(false)}
      onDrop={e => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files) }}>
      <input type="file" ref={fileRef} className="hidden" accept="image/*" multiple
        onChange={e => { if (e.target.files?.length) { addFiles(e.target.files); e.target.value = '' } }} />

      <div className="hidden md:flex flex-col w-[280px] lg:w-[320px] shrink-0 bg-white dark:bg-bg-surface border-r border-border-default z-10">
        <div className="px-4 py-3 border-b border-border-default shrink-0 flex items-center justify-between">
          <h2 className="text-sm font-bold text-primary flex items-center gap-2">
            <Archive size={16} className="text-blue" />
            {t('tools.convertImage', 'Convert')}
            <button onClick={() => setShowArticle(true)} className="p-0.5 ml-1 text-tertiary hover:text-blue transition-colors rounded-full"><HelpCircle size={15} /></button>
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-tertiary">{images.length} {t('pages.compress.images', 'files')}</span>
          </div>
        </div>
        {images.length > 1 && (
          <div className="border-b border-border-default overflow-x-auto scrollbar-hide shrink-0">
            <div className="flex gap-1.5 p-2">
              {images.map((img, i) => (
                <div key={img.id} onClick={() => setActiveIdx(i)}
                  className={cn("shrink-0 w-12 h-12 rounded-lg overflow-visible border-2 transition-all relative cursor-pointer", i === activeIdx ? "border-blue ring-1 ring-blue" : "border-transparent opacity-60 hover:opacity-100")}>
                  <img src={img.url} className="w-full h-full object-cover rounded-lg" alt="" />
                  {processing.has(img.id) && <div className="absolute inset-0 bg-black/30 rounded-lg flex items-center justify-center"><Zap size={10} className="text-white animate-pulse" /></div>}
                  <button onClick={e => { e.stopPropagation(); removeImg(img.id) }} className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center shadow z-10"><X size={8} /></button>
                </div>
              ))}
            </div>
          </div>
        )}
        {sidebar}
        {active && sidebarFooter}
      </div>

      <div className="flex-1 flex flex-col bg-white dark:bg-bg-base overflow-hidden relative">
        {dragOver && (
          <div className="absolute inset-0 z-50 bg-blue-muted/50 flex items-center justify-center pointer-events-none">
            <div className="bg-white dark:bg-bg-surface rounded-2xl shadow-xl px-8 py-6 flex flex-col items-center gap-3"><Upload size={36} className="text-blue" /><span className="text-sm font-bold">{t('pages.convert.uploadDrag')}</span></div>
          </div>
        )}
        {active ? (
          <div className="flex-1 flex flex-col min-h-[300px]">
            {/* Mobile Tool Header */}
            <div className="md:hidden px-3 py-2 border-b border-border-default flex items-center justify-between bg-white dark:bg-bg-surface shrink-0 z-10 shadow-sm">
              <h2 className="text-sm font-bold text-primary flex items-center gap-2">
                <Archive size={16} className="text-blue" />
                {t('tools.convertImage', 'Convert')}
              </h2>
              <button onClick={() => setShowArticle(true)} className="p-1.5 text-tertiary hover:text-blue transition-colors rounded-full bg-bg-muted"><HelpCircle size={15} /></button>
            </div>
            {processing.size > 0 && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 bg-white/90 backdrop-blur rounded-full shadow text-xs text-secondary flex items-center gap-2">
                <Zap size={12} className="text-blue animate-pulse" />
                {queueProgress || `${processing.size}/${images.length}…`}
              </div>
            )}
            <div className="flex-1 min-h-0 w-full h-full">
              <ImageCompareViewer
                originalUrl={active.url}
                processedUrl={hasResult ? result!.url : active.url}
                originalLabel={t('pages.convert.original')}
                originalSize={`${active.w}×${active.h} | ${fmt(active.size)}`}
                processedLabel={t('pages.convert.converted')}
                processedSize={hasResult ? `${result!.w}×${result!.h} | ${fmt(result!.convertedSize)} (${pct(result!.originalSize, result!.convertedSize)}%)` : t('pages.compress.compressing')}
                fileName={active.name} fileExtension={active.name.split('.').pop()}
                processedExtension={getExt(format, active.type)}
                processedInfo={hasResult ? `${t('pages.convert.quality')} ${quality}% · ${fmt(result!.convertedSize)}` : undefined}
                dimensions={`${active.w} × ${active.h}`} fileSize={fmt(active.size)}
                className="h-full w-full" onDownload={downloadOne}
              />
            </div>
            {images.length > 1 && (
              <div className="flex items-center gap-2 px-4 py-1.5 bg-white/80 dark:bg-black/50 backdrop-blur border-t border-border-default text-[10px] text-secondary">
                <span>{images.length} {t('pages.compress.images', 'files')} · {t('pages.convert.saving')} {fmt(saved)}</span>
                <button onClick={downloadAll} disabled={processing.size > 0} className="ml-auto text-blue font-medium hover:underline text-[10px]">{t('pages.compress.downloadAll')}</button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col items-center">
            <div className="w-full max-w-4xl px-4 pt-12 pb-16 flex flex-col items-center">
              <div onClick={() => fileRef.current?.click()} className="w-full border-2 border-dashed border-border-default hover:border-blue/50 rounded-3xl flex flex-col items-center justify-center py-16 px-8 cursor-pointer bg-white dark:bg-bg-surface shadow-sm hover:shadow-md mb-16 transition-all group">
                <Upload size={32} className="text-blue mb-4 group-hover:-translate-y-1 transition-transform" />
                <h3 className="text-xl font-bold text-primary mb-2">{t('pages.compress.dropHere')}</h3>
                <p className="text-sm text-tertiary text-center">{t('pages.compress.uploadHint')}</p>
              </div>
              <ToolArticleBody toolKey="convert" />
            </div>
          </div>
        )}
      </div>

      {active && (
        <div className="md:hidden flex flex-col bg-white dark:bg-bg-surface border-t border-border-default shrink-0 max-h-[45vh]">
          {images.length > 1 && (
            <div className="border-b border-border-default overflow-x-auto scrollbar-hide shrink-0">
              <div className="flex gap-1.5 p-2 items-center">
                {images.map((img, i) => (
                  <div key={img.id} onClick={() => setActiveIdx(i)} className={cn("shrink-0 w-10 h-10 rounded-lg overflow-hidden border-2 cursor-pointer", i === activeIdx ? "border-blue" : "border-transparent opacity-60")}><img src={img.url} className="w-full h-full object-cover" alt="" /></div>
                ))}
              </div>
            </div>
          )}
          {sidebar}
          {sidebarFooter}
        </div>
      )}
    </div>
    {showArticle && <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="convert" />}
    </>
  )
}
