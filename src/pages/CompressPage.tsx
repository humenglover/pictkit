import { useState, useRef, useCallback, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Upload, Download, X, Zap, FileImage, Trash2, Info, Archive, TrendingDown } from "lucide-react"
import { ImageCompareViewer } from "@/components/ImageCompareViewer"
import { cn } from "@/utils"
import { saveAs } from "file-saver"
import JSZip from "jszip"

interface ImageFile { id: string; file: File; url: string; name: string; w: number; h: number; size: number; type: string }
interface CompressResult { id: string; blob: Blob; url: string; originalSize: number; compressedSize: number; time: number; w: number; h: number }
type CompressMode = 'quality' | 'lossless' | 'max' | 'balanced' | 'high' | 'target'
type OutputFormat = 'auto' | 'image/jpeg' | 'image/png' | 'image/webp' | 'image/avif'

const MODES: { key: CompressMode; labelKey: string; descKey: string; defaultQ: number }[] = [
  { key: 'balanced', labelKey: 'pages.compress.modeBalanced', descKey: 'pages.compress.modeBalancedDesc', defaultQ: 70 },
  { key: 'quality', labelKey: 'pages.compress.modeQuality', descKey: 'pages.compress.modeQualityDesc', defaultQ: 80 },
  { key: 'high', labelKey: 'pages.compress.modeHigh', descKey: 'pages.compress.modeHighDesc', defaultQ: 95 },
  { key: 'max', labelKey: 'pages.compress.modeMax', descKey: 'pages.compress.modeMaxDesc', defaultQ: 5 },
  { key: 'lossless', labelKey: 'pages.compress.modeLossless', descKey: 'pages.compress.modeLosslessDesc', defaultQ: 100 },
  { key: 'target', labelKey: 'pages.compress.modeTarget', descKey: 'pages.compress.modeTargetDesc', defaultQ: 80 },
]

const FORMATS: { key: OutputFormat; labelKey: string; ext: string }[] = [
  { key: 'auto', labelKey: 'pages.compress.formatAuto', ext: '' },
  { key: 'image/webp', labelKey: 'pages.compress.formatWebP', ext: 'webp' },
  { key: 'image/jpeg', labelKey: 'pages.compress.formatJPEG', ext: 'jpg' },
  { key: 'image/png', labelKey: 'pages.compress.formatPNG', ext: 'png' },
  { key: 'image/avif', labelKey: 'pages.compress.formatAVIF', ext: 'avif' },
]

const SIZE_PRESETS = [{ label: '50 KB', value: 50 }, { label: '100 KB', value: 100 }, { label: '200 KB', value: 200 }, { label: '500 KB', value: 500 }, { label: '1 MB', value: 1024 }, { label: 'Custom', value: 0 }]

const worker = new Worker(new URL('@/workers/compress.worker.ts', import.meta.url), { type: 'module' })
const fmt = (b: number) => b > 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b > 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`
const pct = (orig: number, now: number) => orig ? Math.round((1 - now / orig) * 100) : 0

export default function CompressPage() {
  const { t } = useTranslation()
  const fileRef = useRef<HTMLInputElement>(null)
  const [images, setImgs] = useState<ImageFile[]>([])
  const [activeIdx, setActiveIdx] = useState(0)
  const [mode, setMode] = useState<CompressMode>('balanced')
  const [quality, setQuality] = useState(70)
  const [format, setFormat] = useState<OutputFormat>('image/webp')
  const [targetKB, setTargetKB] = useState(200)
  const [customTargetKB, setCustomTargetKB] = useState('')
  const [resizeW, setResizeW] = useState(''); const [resizeH, setResizeH] = useState('')
  const [keepRatio, setKeepRatio] = useState(true)
  const [results, setResults] = useState<Map<string, CompressResult>>(new Map())
  const [processing, setProcessing] = useState<Set<string>>(new Set())
  const [dragOver, setDragOver] = useState(false)

  const active = images[activeIdx]
  const result = active ? results.get(active.id) : null

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files).filter(f => f.type.startsWith('image/')).slice(0, 50)
    const newImgs = await Promise.all(arr.map(async f => {
      const url = URL.createObjectURL(f); const bmp = await createImageBitmap(f)
      const img: ImageFile = { id: crypto.randomUUID(), file: f, url, name: f.name, w: bmp.width, h: bmp.height, size: f.size, type: f.type }
      bmp.close(); return img
    }))
    setImgs(prev => { const all = [...prev, ...newImgs].slice(0, 50); return all })
    if (!images.length) setActiveIdx(0)
  }, [])

  useEffect(() => {
    const h = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items; if (!items) return
      const fs: File[] = []; for (const it of Array.from(items)) if (it.type.startsWith('image/')) { const f = it.getAsFile(); if (f) fs.push(f) }
      if (fs.length) { e.preventDefault(); addFiles(fs) }
    }
    window.addEventListener('paste', h); return () => window.removeEventListener('paste', h)
  }, [addFiles])

  const compressOne = useCallback(async (img: ImageFile) => {
    setProcessing(p => new Set(p).add(img.id))
    const m = MODES.find(x => x.key === mode)!
    const actualQuality = mode === 'target' ? 50 : m.defaultQ
    const mw = (resizeW !== '' && Number(resizeW)) || img.w
    const mh = (resizeH !== '' && Number(resizeH)) || img.h
    const tf = format === 'auto' ? (img.type === 'image/png' ? 'image/png' : 'image/webp') : format
    const targetBytes = mode === 'target' ? ((customTargetKB ? Number(customTargetKB) : targetKB) * 1024) : 0
    return new Promise<CompressResult>(resolve => {
      worker.addEventListener('message', function h(e: MessageEvent) {
        const d = e.data; if (d.id !== img.id) return
        worker.removeEventListener('message', h)
        const r: CompressResult = { id: img.id, blob: d.blob || new Blob(), url: d.blob ? URL.createObjectURL(d.blob) : '', originalSize: d.originalSize, compressedSize: d.compressedSize, time: d.time, w: d.w || img.w, h: d.h || img.h }
        setResults(prev => new Map(prev).set(img.id, r))
        setProcessing(p => { const s = new Set(p); s.delete(img.id); return s })
        resolve(r)
      })
      worker.postMessage({ id: img.id, file: img.file, format: tf, quality: actualQuality, maxW: mw, maxH: mh, targetBytes, mode })
    })
  }, [mode, format, resizeW, resizeH, targetKB, customTargetKB])

  const lastCompressKey = useRef('')
  useEffect(() => {
    if (!active) return
    const key = `${active.id}|${mode}|${format}|${resizeW}|${resizeH}`
    if (results.has(active.id) && key === lastCompressKey.current) return
    lastCompressKey.current = key
    const t = setTimeout(() => compressOne(active), 300)
    return () => clearTimeout(t)
  }, [active?.id, mode, format, resizeW, resizeH])

  const compressAll = async () => Promise.all(images.map(img => compressOne(img)))

  const downloadOne = () => {
    if (!result || !active) return
    const ext = format === 'auto' ? (active.type === 'image/png' ? 'png' : 'webp') : FORMATS.find(f => f.key === format)?.ext || 'img'
    saveAs(result.blob, `${active.name.replace(/\.[^.]+$/, '')}_compressed.${ext}`)
  }

  const downloadAll = async () => {
    if (images.length === 1) { downloadOne(); return }
    const zip = new JSZip()
    const all = await compressAll()
    all.forEach((r, i) => {
      const img = images[i]
      const ext = format === 'auto' ? (img.type === 'image/png' ? 'png' : 'webp') : FORMATS.find(f => f.key === format)?.ext || 'img'
      zip.file(`${img.name.replace(/\.[^.]+$/, '')}.${ext}`, r.blob)
    })
    const blob = await zip.generateAsync({ type: 'blob' }); saveAs(blob, 'compressed_images.zip')
  }

  const clearAll = () => {
    images.forEach(i => URL.revokeObjectURL(i.url)); results.forEach(r => URL.revokeObjectURL(r.url))
    setImgs([]); setResults(new Map()); setActiveIdx(0)
  }
  const removeImg = (id: string) => {
    const idx = images.findIndex(i => i.id === id)
    const img = images[idx]
    if (img) { URL.revokeObjectURL(img.url); const r = results.get(id); if (r) URL.revokeObjectURL(r.url) }
    setImgs(p => p.filter(i => i.id !== id))
    setResults(p => { const m = new Map(p); m.delete(id); return m })
    if (active?.id === id) setActiveIdx(Math.min(idx, images.length - 2))
  }

  const isProc = processing.size > 0
  const saved = Array.from(results.values()).reduce((s, r) => s + (r.originalSize - r.compressedSize), 0)

  const IR = ({ l, v, hl }: { l: string; v: string; hl?: boolean }) => (
    <div className="flex justify-between text-[11px]"><span className="text-secondary">{l}</span><span className={cn("font-semibold text-right ml-2", hl ? "text-blue" : "text-primary")}>{v}</span></div>
  )

  const sidebar = (
    <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-3 p-4">
      {active && (
        <div className="bg-bg-subtle dark:bg-bg-raised rounded-xl p-3 space-y-1.5">
          <h4 className="text-[11px] font-bold text-primary mb-1 flex items-center gap-1.5"><Info size={12} /> {t('pages.compress.info', 'Info')}</h4>
          <IR l={t('pages.convert.labelFormat', 'Format')} v={active.type.split('/')[1]?.toUpperCase()} />
          <IR l={t('pages.convert.labelSize', 'Size')} v={fmt(active.size)} />
          <IR l={t('pages.convert.labelResolution', 'Dimensions')} v={`${active.w} × ${active.h}`} />
        </div>
      )}

      <div>
        <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.compress.compressionMode', 'Mode')}</label>
        <div className="space-y-1">
          {MODES.map(m => (
            <button key={m.key} onClick={() => { setMode(m.key); if (m.key !== 'quality') setQuality(m.defaultQ) }}
              className={cn("w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left text-xs transition-colors", mode === m.key ? "bg-blue-muted/30 border border-blue/20" : "bg-white dark:bg-bg-surface border border-border-default hover:border-border-strong")}>
              <span className={cn("font-semibold flex-1", mode === m.key ? "text-blue" : "text-primary")}>{t(m.labelKey)}</span>
              <span className="text-[10px] text-tertiary">{t(m.descKey)}</span>
            </button>
          ))}
        </div>
      </div>

      {mode === 'quality' && (
        <div>
          <div className="flex justify-between text-[11px] mb-1.5"><span className="font-semibold text-secondary">{t('pages.convert.quality', 'Quality')}</span><span className="font-bold text-blue">{quality}%</span></div>
          <input type="range" min="1" max="100" value={quality} onChange={e => setQuality(+e.target.value)} className="w-full accent-blue h-1.5 bg-bg-muted rounded-lg" />
        </div>
      )}

      {mode === 'target' && (
        <div>
          <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.compress.targetSizeLabel', 'Target Size')}</label>
          <div className="grid grid-cols-3 gap-1.5 mb-2">
            {SIZE_PRESETS.map(p => (
              <button key={p.label} onClick={() => { setTargetKB(p.value); if (p.value > 0) setCustomTargetKB('') }}
                className={cn("py-1.5 text-[10px] font-medium rounded-lg border transition-colors", targetKB === p.value && !customTargetKB ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{p.label}</button>
            ))}
          </div>
          {(customTargetKB || targetKB === 0) && (
            <div className="flex items-center gap-2"><input type="number" value={customTargetKB} onChange={e => setCustomTargetKB(e.target.value)} placeholder="KB" className="flex-1 text-xs p-2 bg-white dark:bg-bg-surface border border-border-default rounded-lg" /><span className="text-xs text-tertiary">KB</span></div>
          )}
        </div>
      )}

      <div>
        <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.compress.outputFormat', 'Format')}</label>
        <div className="grid grid-cols-3 gap-1.5">
          {FORMATS.map(f => (
            <button key={f.key} onClick={() => setFormat(f.key)}
              className={cn("py-2 text-[10px] font-semibold rounded-lg border transition-colors", format === f.key ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{t(f.labelKey)}</button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.compress.resizeWhileCompressing', 'Resize')}</label>
        <div className="flex items-center gap-1.5">
          <input type="number" value={resizeW} onChange={e => { setResizeW(e.target.value); if (keepRatio && active) setResizeH(String(Math.round(+e.target.value * active.h / active.w))) }}
            placeholder="W" className="w-0 flex-1 text-xs p-2 bg-white dark:bg-bg-surface border border-border-default rounded-lg" />
          <span className="text-tertiary text-[10px] shrink-0">×</span>
          <input type="number" value={resizeH} onChange={e => { setResizeH(e.target.value); if (keepRatio && active) setResizeW(String(Math.round(+e.target.value * active.w / active.h))) }}
            placeholder="H" className="w-0 flex-1 text-xs p-2 bg-white dark:bg-bg-surface border border-border-default rounded-lg" />
          <button onClick={() => setKeepRatio(!keepRatio)}
            className={cn("px-2 py-1.5 rounded border text-[10px] font-medium shrink-0 transition-colors", keepRatio ? "bg-blue-muted border-blue text-blue" : "bg-bg-muted border-border-default text-secondary hover:text-primary")}>
            {keepRatio ? t('pages.resize.keepAspectRatio', 'Lock') : t('pages.resize.keepAspectRatio', 'Lock')}
          </button>
        </div>
      </div>

      {result && (
        <div className="bg-green-muted/30 dark:bg-green-muted/10 rounded-xl p-3 space-y-1.5">
          <h4 className="text-[11px] font-bold text-green mb-1 flex items-center gap-1.5"><TrendingDown size={12} /> {t('pages.convert.result', 'Result')}</h4>
          <IR l={t('pages.compress.original', 'Original')} v={fmt(result.originalSize)} />
          <IR l={t('pages.compress.compressed', 'Compressed')} v={fmt(result.compressedSize)} />
          <IR l={t('pages.convert.saving', 'Saved')} v={`${fmt(result.originalSize - result.compressedSize)} (${pct(result.originalSize, result.compressedSize)}%)`} hl />
        </div>
      )}

      <div className="flex gap-2 pt-1">
        <button onClick={downloadOne} disabled={!result} className="flex-1 py-2.5 bg-blue hover:opacity-90 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-sm flex items-center justify-center gap-1.5 transition-all"><Download size={14} /> {t('pages.compress.download')}</button>
        {images.length > 1 && <button onClick={downloadAll} disabled={isProc} className="flex-1 py-2.5 border border-border-default hover:bg-bg-subtle text-secondary font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors"><Archive size={14} /> {t('pages.compress.downloadAll', 'All')}</button>}
        <button onClick={clearAll} className="py-2.5 px-3 border border-border-default hover:bg-bg-subtle text-secondary rounded-xl flex items-center justify-center gap-1 transition-colors shrink-0"><Trash2 size={14} /></button>
      </div>
    </div>
  )

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden"
      onDragOver={e => { e.preventDefault(); setDragOver(true) }} onDragLeave={() => setDragOver(false)}
      onDrop={e => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files) }}>
      <input type="file" ref={fileRef} className="hidden" accept="image/*" multiple
        onChange={e => { if (e.target.files?.length) { addFiles(e.target.files); e.target.value = '' } }} />

      <div className="hidden md:flex flex-col w-[280px] lg:w-[320px] shrink-0 bg-white dark:bg-bg-surface border-r border-border-default z-10">
        <div className="px-4 py-3 border-b border-border-default shrink-0 flex items-center justify-between">
          <h2 className="text-sm font-bold text-primary flex items-center gap-2"><FileImage size={16} className="text-blue" /> {t('tools.compressImage', 'Compress')}</h2>
          <span className="text-[10px] text-tertiary">{images.length} {t('pages.compress.images', 'files')}</span>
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
      </div>

      <div className="flex-1 flex flex-col min-h-0 bg-white dark:bg-bg-base overflow-hidden relative">
        {dragOver && (
          <div className="absolute inset-0 z-50 bg-blue-muted/50 flex items-center justify-center pointer-events-none">
            <div className="bg-white dark:bg-bg-surface rounded-2xl shadow-xl px-8 py-6 flex flex-col items-center gap-3"><Upload size={36} className="text-blue" /><span className="text-sm font-bold">{t('pages.compress.dropHere', 'Drop images here')}</span></div>
          </div>
        )}
        {active ? (
          <div className="flex-1 flex flex-col min-h-[300px]">
            {isProc && <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 bg-white/90 backdrop-blur rounded-full shadow text-xs text-secondary flex items-center gap-2"><Zap size={12} className="text-blue animate-pulse" /> {t('pages.compress.compressing')} {processing.size}/{images.length}…</div>}
            <div className="flex-1 min-h-0 w-full h-full">
              <ImageCompareViewer
                originalUrl={active.url}
                processedUrl={result?.url ?? active.url}
                originalLabel={t('pages.compress.original')}
                originalSize={`${active.w}×${active.h} | ${fmt(active.size)}`}
                processedLabel={t('pages.compress.compressed')}
                processedSize={result ? `${result.w}×${result.h} | ${fmt(result.compressedSize)} (${Math.abs(pct(result.originalSize, result.compressedSize))}% ${result.compressedSize < result.originalSize ? 'smaller' : 'larger'})` : t('pages.compress.compressing')}
                fileName={active.name} fileExtension={active.name.split('.').pop()}
                dimensions={`${active.w} × ${active.h}`} fileSize={fmt(active.size)}
                className="h-full w-full"
                onDownload={downloadOne}
              />
            </div>
            {images.length > 1 && (
              <div className="flex items-center gap-2 px-4 py-1.5 bg-white/80 dark:bg-black/50 backdrop-blur border-t border-border-default text-[10px] text-secondary">
                <span>{images.length} {t('pages.compress.images', 'files')} · {t('pages.convert.saving', 'Saved')} {fmt(saved)}</span>
                <button onClick={downloadAll} disabled={isProc} className="ml-auto text-blue font-medium hover:underline text-[10px]">{t('pages.compress.downloadAll', 'Download All')}</button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center p-8">
            <div onClick={() => fileRef.current?.click()} className="w-full max-w-lg border-2 border-dashed border-border-default hover:border-blue/50 rounded-3xl flex flex-col items-center justify-center py-16 px-8 cursor-pointer bg-white dark:bg-bg-surface shadow-sm hover:shadow-md">
              <Upload size={28} className="text-blue mb-4" /><h3 className="text-lg font-bold text-primary">{t('pages.compress.uploadHint')}</h3>
            </div>
          </div>
        )}
      </div>

      <div className="md:hidden flex flex-col bg-white dark:bg-bg-surface border-t border-border-default shrink-0 max-h-[45vh]">
        {images.length > 1 && (
          <div className="border-b border-border-default overflow-x-auto scrollbar-hide shrink-0">
            <div className="flex gap-1.5 p-2">
              {images.map((img, i) => (
                <div key={img.id} onClick={() => setActiveIdx(i)} className={cn("shrink-0 w-10 h-10 rounded-lg overflow-hidden border-2 cursor-pointer", i === activeIdx ? "border-blue" : "border-transparent opacity-60")}><img src={img.url} className="w-full h-full object-cover" alt="" /></div>
              ))}
            </div>
          </div>
        )}
        {sidebar}
      </div>
    </div>
  )
}
