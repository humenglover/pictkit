"use client";

import { useState, useRef, useCallback, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Upload, Download, X, Zap, Trash2, Info, TrendingUp, Archive, Maximize, Lock, Unlock, HelpCircle } from "lucide-react"
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog"
import { ImageCompareViewer } from "@/components/ImageCompareViewer"
import { cn } from "@/utils"
import { saveAs } from "file-saver"
import JSZip from "jszip"

interface ImageFile { id: string; file: File; url: string; name: string; w: number; h: number; size: number; type: string }
interface ResizeResult { id: string; blob: Blob; url: string; w: number; h: number; size: number }
type ResizeMethod = 'percentage' | 'exact' | 'longEdge' | 'shortEdge' | 'fitInside' | 'fill'
type OutputFormat = 'auto' | 'image/jpeg' | 'image/png' | 'image/webp' | 'image/avif'
type ResizeAlgorithm = 'Pica' | 'Lanczos' | 'Bicubic' | 'Bilinear' | 'Nearest'
type BgColor = 'transparent' | 'white' | 'black'

const METHODS: { key: ResizeMethod; labelKey: string; descKey: string }[] = [
  { key: 'percentage', labelKey: 'pages.resize.methodPercentage', descKey: 'pages.resize.methodPercentageDesc' },
  { key: 'exact', labelKey: 'pages.resize.methodExact', descKey: 'pages.resize.methodExactDesc' },
  { key: 'longEdge', labelKey: 'pages.resize.methodLongEdge', descKey: 'pages.resize.methodLongEdgeDesc' },
  { key: 'shortEdge', labelKey: 'pages.resize.methodShortEdge', descKey: 'pages.resize.methodShortEdgeDesc' },
  { key: 'fitInside', labelKey: 'pages.resize.methodFitInside', descKey: 'pages.resize.methodFitInsideDesc' },
  { key: 'fill', labelKey: 'pages.resize.methodFill', descKey: 'pages.resize.methodFillDesc' },
]

const RATIOS = [
  { key: 'free', w: 0, h: 0 }, { key: '1:1', w: 1, h: 1 }, { key: '4:3', w: 4, h: 3 },
  { key: '16:9', w: 16, h: 9 }, { key: '3:2', w: 3, h: 2 }, { key: '9:16', w: 9, h: 16 },
]

const ALGORITHMS: { key: ResizeAlgorithm; labelKey: string; tag?: string }[] = [
  { key: 'Pica', labelKey: 'pages.resize.algorithmPica', tag: 'best' },
  { key: 'Bicubic', labelKey: 'pages.resize.algorithmBicubic', tag: 'smooth' },
  { key: 'Bilinear', labelKey: 'pages.resize.algorithmBilinear', tag: 'fast' },
  { key: 'Nearest', labelKey: 'pages.resize.algorithmNearest', tag: 'pixel' },
]

const BG_COLORS: { key: BgColor; labelKey: string; value: string }[] = [
  { key: 'transparent', labelKey: 'pages.resize.fillBgTransparent', value: '' },
  { key: 'white', labelKey: 'pages.resize.fillBgWhite', value: '#ffffff' },
  { key: 'black', labelKey: 'pages.resize.fillBgBlack', value: '#000000' },
]

const PRESET_GROUPS = [
  { labelKey: 'pages.resize.social', presets: [
    { labelKey: 'pages.resize.igPost', w: 1080, h: 1080 }, { labelKey: 'pages.resize.igStory', w: 1080, h: 1920 },
    { labelKey: 'pages.resize.fbPost', w: 1200, h: 630 }, { labelKey: 'pages.resize.tiktok', w: 1080, h: 1920 },
    { labelKey: 'pages.resize.ytThumb', w: 1280, h: 720 }, { labelKey: 'pages.resize.linkedin', w: 1200, h: 627 },
  ]},
  { labelKey: 'pages.resize.avatar', presets: [
    { labelKey: 'pages.resize.avatarS', w: 256, h: 256 }, { labelKey: 'pages.resize.avatarM', w: 512, h: 512 },
    { labelKey: 'pages.resize.avatarL', w: 1024, h: 1024 },
  ]},
  { labelKey: 'pages.resize.wallpaper', presets: [
    { labelKey: 'pages.resize.hd1080', w: 1920, h: 1080 }, { labelKey: 'pages.resize.hd2k', w: 2560, h: 1440 }, { labelKey: 'pages.resize.hd4k', w: 3840, h: 2160 },
  ]},
]

const SPEED_PRESETS = [25, 50, 75, 100, 150, 200]

const FORMATS: { key: OutputFormat; labelKey: string; ext: string }[] = [
  { key: 'auto', labelKey: 'pages.compress.formatAuto', ext: '' },
  { key: 'image/webp', labelKey: 'pages.compress.formatWebP', ext: 'webp' },
  { key: 'image/jpeg', labelKey: 'pages.compress.formatJPEG', ext: 'jpg' },
  { key: 'image/png', labelKey: 'pages.compress.formatPNG', ext: 'png' },
  { key: 'image/avif', labelKey: 'pages.compress.formatAVIF', ext: 'avif' },
]

const MIME_EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/bmp': 'bmp', 'image/gif': 'gif', 'image/tiff': 'tiff' }
const getExt = (format: OutputFormat, fallbackType: string) => format === 'auto' ? (MIME_EXT[fallbackType] || 'png') : (FORMATS.find(f => f.key === format)?.ext || 'img')

const fmt = (b: number) => b > 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b > 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`

function calcOut(w: number, h: number, method: ResizeMethod, v1: number, v2: number, lock: boolean, preventUp: boolean, ratio?: { w: number; h: number }) {
  let ow = w, oh = h
  switch (method) {
    case 'percentage': { const s = v1 / 100; ow = Math.round(w * s); oh = Math.round(h * s); break }
    case 'exact':
      if (ratio && ratio.w > 0 && ratio.h > 0) {
        ow = v1 || w
        oh = Math.round(ow * (ratio.h / ratio.w))
      } else if (lock) {
        ow = v1 || w
        oh = Math.round(h * (ow / w))
      } else {
        ow = v1 || w; oh = v2 || h
      }
      break
    case 'longEdge': if (w >= h) { ow = v1; oh = Math.round(h * (v1 / w)) } else { oh = v1; ow = Math.round(w * (v1 / h)) }; break
    case 'shortEdge': if (w <= h) { ow = v1; oh = Math.round(h * (v1 / w)) } else { oh = v1; ow = Math.round(w * (v1 / h)) }; break
    case 'fitInside': { const r = Math.min(v1 / w, v2 / h, 1); ow = Math.round(w * r); oh = Math.round(h * r); break }
    case 'fill': { const r = Math.max(w > 0 ? v1 / w : 1, h > 0 ? v2 / h : 1); ow = Math.round(w * r); oh = Math.round(h * r); break }
  }
  // Prevent upscaling: scale proportionally so neither dimension exceeds original
  if (preventUp && (ow > w || oh > h)) {
    const scale = Math.min(w / ow, h / oh, 1)
    ow = Math.round(ow * scale)
    oh = Math.round(oh * scale)
  }
  if (ow < 1) ow = 1; if (oh < 1) oh = 1
  return { ow, oh }
}

// Concurrency-limited queue helper — preserves original indices (null for failures)
async function processQueue<T, R>(items: T[], concurrency: number, fn: (item: T, index: number) => Promise<R>, onProgress?: (done: number, total: number) => void): Promise<(R | null)[]> {
  const results: (R | null)[] = new Array(items.length).fill(null)
  let cursor = 0
  let completed = 0
  const worker = async () => {
    while (cursor < items.length) {
      const idx = cursor++
      try { results[idx] = await fn(items[idx], idx) } catch { results[idx] = null }
      completed++
      onProgress?.(completed, items.length)
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => worker()))
  return results
}

export default function ResizePage() {
  const { t } = useTranslation()
  const fileRef = useRef<HTMLInputElement>(null)
  const [images, setImgs] = useState<ImageFile[]>([])
  const [activeIdx, setActiveIdx] = useState(0)
  const [method, setMethod] = useState<ResizeMethod>('percentage')
  const [pct, setPct] = useState(80)
  const [exactW, setExactW] = useState('')
  const [exactH, setExactH] = useState('')
  const [lockRatio, setLockRatio] = useState(true)
  const [ratio, setRatio] = useState(RATIOS[0])
  const [format, setFormat] = useState<OutputFormat>('auto')
  const [quality, setQuality] = useState(92)
  const [algorithm, setAlgorithm] = useState<ResizeAlgorithm>('Pica')
  const [bgColor, setBgColor] = useState<BgColor>('transparent')
  const [preventUp, setPreventUp] = useState(true)
  const [results, setResults] = useState<Map<string, ResizeResult>>(new Map())
  const [processing, setProcessing] = useState<Set<string>>(new Set())
  const [dragOver, setDragOver] = useState(false)
  const [queueProgress, setQueueProgress] = useState('')
  const [showArticle, setShowArticle] = useState(false)

  const active = images[activeIdx]
  const result = active ? results.get(active.id) : null

  // Ref to avoid stale closure in addFiles
  const imagesRef = useRef(images)
  imagesRef.current = images
  // Per-image sequence counter — discards stale results for the same image only
  const perImageSeqRef = useRef(new Map<string, number>())
  // Track active tasks for cleanup on unmount / clearAll — stores worker + abort callback
  const activeTasksRef = useRef<Set<{ worker: Worker; abort: () => void }>>(new Set())

  // Cleanup all active tasks on unmount
  useEffect(() => {
    return () => {
      activeTasksRef.current.forEach(t => { t.abort(); t.worker.terminate() })
      activeTasksRef.current.clear()
    }
  }, [])

  const effectiveRatio = ratio.w > 0 ? ratio : undefined
  const actualOut = active ? calcOut(active.w, active.h, method,
    method === 'percentage' ? pct : (Number(exactW) || (method === 'longEdge' ? Math.max(active.w, active.h) : method === 'shortEdge' ? Math.min(active.w, active.h) : active.w)),
    Number(exactH) || active.h, lockRatio, preventUp, effectiveRatio) : { ow: 0, oh: 0 }
  const scalePct = active ? Math.round((actualOut.ow / active.w) * 100) : 0
  const pixels = actualOut.ow * actualOut.oh
  // Rough estimated file size based on format
  const estSize = (() => {
    if (!active) return 0
    const bpp: Record<string, number> = { 'image/png': 1.8, 'image/jpeg': 0.4, 'image/webp': 0.3, 'image/avif': 0.2 }
    const tf = format === 'auto' ? active.type : format
    const rate = bpp[tf] || 0.5
    return Math.round(pixels * rate * (quality / 100))
  })()

  // --- Bug fix 1: addFiles with error handling, stale closure fix, Object URL cleanup ---
  const addFiles = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files).filter(f => f.type.startsWith('image/')).slice(0, 50)
    const newImgs = (await Promise.all(arr.map(async f => {
      let url = ''
      try {
        url = URL.createObjectURL(f)
        const bmp = await createImageBitmap(f)
        const img: ImageFile = { id: crypto.randomUUID(), file: f, url, name: f.name, w: bmp.width, h: bmp.height, size: f.size, type: f.type }
        bmp.close()
        return img
      } catch {
        if (url) URL.revokeObjectURL(url)
        return null
      }
    }))).filter((img): img is ImageFile => img !== null)
    setImgs(prev => {
      const all = [...prev, ...newImgs].slice(0, 50)
      const discarded = [...prev, ...newImgs].slice(50)
      discarded.forEach(img => URL.revokeObjectURL(img.url))
      return all
    })
    if (!imagesRef.current.length) setActiveIdx(0)
  }, [])

  useEffect(() => {
    const h = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items; if (!items) return
      const fs: File[] = []; for (const it of Array.from(items)) if (it.type.startsWith('image/')) { const f = it.getAsFile(); if (f) fs.push(f) }
      if (fs.length) { e.preventDefault(); addFiles(fs) }
    }
    window.addEventListener('paste', h); return () => window.removeEventListener('paste', h)
  }, [addFiles])

  // Dedicated worker per task — prevents error broadcast, enables true parallelism, safe cleanup
  const resizeOne = useCallback(async (img: ImageFile) => {
    setProcessing(p => new Set(p).add(img.id))
    const seq = (perImageSeqRef.current.get(img.id) || 0) + 1
    perImageSeqRef.current.set(img.id, seq)
    const effRatio = ratio.w > 0 ? ratio : undefined
    const { ow, oh } = calcOut(img.w, img.h, method,
      method === 'percentage' ? pct : (Number(exactW) || (method === 'longEdge' ? Math.max(img.w, img.h) : method === 'shortEdge' ? Math.min(img.w, img.h) : img.w)),
      Number(exactH) || img.h, lockRatio, preventUp, effRatio)
    const tf = format === 'auto' ? img.type : format
    const taskId = `${img.id}_${Date.now()}`
    const WORKER_TIMEOUT = 30000

    const worker = new Worker(new URL('../workers/resize.worker.ts', import.meta.url), { type: 'module' })

    return new Promise<ResizeResult>((resolve) => {
      let settled = false

      const abort = () => {
        if (settled) return
        settled = true
        clearTimeout(timeout)
        resolve({ id: img.id, blob: new Blob(), url: '', w: ow, h: oh, size: 0 })
      }

      const taskRef = { worker, abort }
      activeTasksRef.current.add(taskRef)

      const cleanup = () => {
        worker.removeEventListener('message', handler)
        worker.removeEventListener('error', onError)
        clearTimeout(timeout)
        worker.terminate()
        activeTasksRef.current.delete(taskRef)
      }

      const finish = (r: ResizeResult) => {
        if (settled) return
        settled = true
        cleanup()
        // Discard stale results: don't touch processing — a newer task is still running
        if (seq !== perImageSeqRef.current.get(img.id)) {
          if (r.url) URL.revokeObjectURL(r.url)
          resolve(r)
          return
        }
        if (r.url && r.blob.size > 0) {
          setResults(prev => {
            const old = prev.get(img.id); if (old?.url) URL.revokeObjectURL(old.url)
            return new Map(prev).set(img.id, r)
          })
        }
        setProcessing(p => { const s = new Set(p); s.delete(img.id); return s })
        resolve(r)
      }

      const timeout = setTimeout(() => {
        finish({ id: img.id, blob: new Blob(), url: '', w: ow, h: oh, size: 0 })
      }, WORKER_TIMEOUT)

      const onError = () => {
        finish({ id: img.id, blob: new Blob(), url: '', w: ow, h: oh, size: 0 })
      }

      function handler(e: MessageEvent) {
        const d = e.data
        if (d.id !== taskId) return
        if (!d.success) {
          finish({ id: img.id, blob: new Blob(), url: '', w: ow, h: oh, size: 0 })
          return
        }
        const blob = d.blob || new Blob()
        const r: ResizeResult = { id: img.id, blob, url: blob.size > 0 ? URL.createObjectURL(blob) : '', w: d.w || ow, h: d.h || oh, size: blob.size }
        finish(r)
      }

      worker.addEventListener('message', handler)
      worker.addEventListener('error', onError)
      worker.postMessage({
        id: taskId, file: img.file, newW: ow, newH: oh,
        format: tf, quality: quality / 100,
        algorithm, mode: method === 'fill' || method === 'fitInside' ? method : undefined,
        bgColor: (method === 'fitInside' || method === 'fill') ? BG_COLORS.find(b => b.key === bgColor)?.value : undefined,
      })
    })
  }, [method, pct, exactW, exactH, lockRatio, format, quality, algorithm, bgColor, preventUp, ratio])

  // --- Bug fix 6: useEffect with complete dependencies ---
  const lastKey = useRef('')
  useEffect(() => {
    if (!active) return
    const key = `${active.id}|${method}|${pct}|${exactW}|${exactH}|${lockRatio}|${format}|${quality}|${algorithm}|${bgColor}|${ratio.key}`
    if (results.has(active.id) && key === lastKey.current) return
    lastKey.current = key
    const t = setTimeout(() => resizeOne(active), 400)
    return () => clearTimeout(t)
  }, [active?.id, method, pct, exactW, exactH, lockRatio, format, quality, algorithm, bgColor, ratio.key])

  // --- Phase 7: Concurrency-limited batch processing ---

  const downloadOne = () => {
    if (!result || !active || !result.blob.size) return
    saveAs(result.blob, `${active.name.replace(/\.[^.]+$/, '')}_resized.${getExt(format, active.type)}`)
  }

  const downloadAll = async () => {
    if (images.length === 1) { downloadOne(); return }
    const zip = new JSZip()
    const all = await processQueue(images, 2, (img) => resizeOne(img), (done, total) => setQueueProgress(`${done}/${total}`))
    all.forEach((r, i) => {
      if (!r || !r.blob.size) return // skip failed — preserves original index
      const img = images[i]
      zip.file(`${img.name.replace(/\.[^.]+$/, '')}_resized.${getExt(format, img.type)}`, r.blob)
    })
    saveAs(await zip.generateAsync({ type: 'blob' }), 'resized_images.zip')
  }

  const clearAll = () => {
    activeTasksRef.current.forEach(t => { t.abort(); t.worker.terminate() })
    activeTasksRef.current.clear()
    images.forEach(i => URL.revokeObjectURL(i.url)); results.forEach(r => { if (r.url) URL.revokeObjectURL(r.url) })
    setImgs([]); setResults(new Map()); setActiveIdx(0); setProcessing(new Set())
  }

  // --- Bug fix 4: removeImg bounds guard ---
  const removeImg = (id: string) => {
    const idx = images.findIndex(i => i.id === id); const img = images[idx]
    if (img) { URL.revokeObjectURL(img.url); const r = results.get(id); if (r) URL.revokeObjectURL(r.url) }
    setImgs(p => p.filter(i => i.id !== id)); setResults(p => { const m = new Map(p); m.delete(id); return m })
    if (active?.id === id) setActiveIdx(Math.max(0, Math.min(idx, images.length - 2)))
  }

  const applyPreset = (w: number, h: number) => { setMethod('exact'); setExactW(String(w)); setExactH(String(h)); setLockRatio(false); setRatio(RATIOS[0]) }
  const isProc = processing.size > 0

  // Helper for the exactH disabled logic: disabled when lockRatio is on AND no ratio selected (preserving original aspect)
  const exactHDisabled = lockRatio && !effectiveRatio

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
          <IR l={t('pages.convert.labelResolution', 'Resolution')} v={`${active.w} × ${active.h}`} />
        </div>
      )}

      <div>
        <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.resize.method', 'Method')}</label>
        <div className="space-y-1">
          {METHODS.map(m => (
            <button key={m.key} onClick={() => setMethod(m.key)}
              className={cn("w-full flex items-center gap-2 px-3 py-2 rounded-xl text-left text-xs transition-colors", method === m.key ? "bg-blue-muted/30 border border-blue/20" : "bg-white dark:bg-bg-surface border border-border-default hover:border-border-strong")}>
              <span className={cn("font-semibold flex-1", method === m.key ? "text-blue" : "text-primary")}>{t(m.labelKey)}</span>
              <span className="text-[10px] text-tertiary">{t(m.descKey)}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex justify-between text-[11px] mb-1.5"><span className="font-semibold text-secondary">{method === 'percentage' ? t('pages.resize.scale', 'Scale') : t('pages.resize.width', 'Width')}</span><span className="font-bold text-blue">{method === 'percentage' ? `${pct}%` : `${actualOut.ow}px`}</span></div>
        <input type="range" min="1" max={method === 'percentage' ? 400 : 100} value={method === 'percentage' ? pct : Math.min(scalePct, 100)}
          onChange={e => { if (method === 'percentage') setPct(+e.target.value); else if (active) { setExactW(String(Math.round(active.w * +e.target.value / 100))); if (lockRatio) setExactH(String(Math.round(active.h * +e.target.value / 100))) } }}
          className="w-full accent-blue h-1.5 bg-bg-muted rounded-lg" />
        <div className="flex gap-1 mt-1.5">
          {SPEED_PRESETS.map(v => (
            <button key={v} onClick={() => { if (method === 'percentage') setPct(v); else if (active) { setExactW(String(Math.round(active.w * v / 100))); if (lockRatio) setExactH(String(Math.round(active.h * v / 100))) } }}
              className={cn("flex-1 py-1 text-[10px] font-medium rounded-lg border transition-colors", (method === 'percentage' ? pct : scalePct) === v ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{v}%</button>
          ))}
        </div>
      </div>

      {(method === 'exact' || method === 'fitInside' || method === 'fill') && (
        <div>
          <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.resize.dimensions', 'Dimensions')}</label>
          <div className="flex items-center gap-2">
            <div className="flex-1"><label className="text-[9px] text-tertiary font-bold mb-0.5 block">{t('pages.resize.width', 'Width')}</label>
              <input type="number" value={exactW} onChange={e => { setExactW(e.target.value); if (lockRatio && active && !effectiveRatio) setExactH(String(Math.round(+e.target.value * active.h / active.w))); if (effectiveRatio && active) setExactH(String(Math.round(+e.target.value * effectiveRatio.h / effectiveRatio.w))) }} placeholder="Auto" className="w-full text-xs p-2 bg-white dark:bg-bg-surface border border-border-default rounded-lg" /></div>
            <span className="text-tertiary text-xs mt-4">×</span>
            <div className="flex-1"><label className="text-[9px] text-tertiary font-bold mb-0.5 block">{t('pages.resize.height', 'Height')}</label>
              <input type="number"
                value={exactHDisabled ? (exactW && active ? String(effectiveRatio ? Math.round(active.w * (effectiveRatio as any).h / (effectiveRatio as any).w) : Math.round(active.h * Number(exactW) / active.w)) : exactH) : exactH}
                onChange={e => { setExactH(e.target.value); if (lockRatio && active && !effectiveRatio) setExactW(String(Math.round(+e.target.value * active.w / active.h))); if (effectiveRatio && active) setExactW(String(Math.round(+e.target.value * effectiveRatio.w / effectiveRatio.h))) }} placeholder="Auto"
                disabled={exactHDisabled}
                className="w-full text-xs p-2 bg-white dark:bg-bg-surface border border-border-default rounded-lg disabled:opacity-50" /></div>
          </div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold text-secondary uppercase tracking-wider">{t('pages.resize.aspectRatio', 'Aspect Ratio')}</span>
          <button onClick={() => { const nl = !lockRatio; setLockRatio(nl); if (nl && !effectiveRatio && active && exactW) setExactH(String(Math.round(Number(exactW) * active.h / active.w))) }} className={cn("flex items-center gap-1 px-2 py-1 rounded text-[10px] font-medium transition-colors", lockRatio ? "bg-blue-muted text-blue" : "bg-bg-muted text-secondary")}>
            {lockRatio ? <Lock size={10} /> : <Unlock size={10} />} {lockRatio ? t('pages.resize.locked', 'Locked') : t('pages.resize.unlocked', 'Free')}
          </button>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {RATIOS.map(r => {
            const isFree = r.w === 0
            const isActive = isFree ? (ratio.w === 0 && !lockRatio) : (ratio.key === r.key && lockRatio)
            return (
              <button key={r.key} onClick={() => {
                setRatio(r)
                if (!isFree) {
                  setLockRatio(true)
                  if (active) { setExactW(String(active.w)); setExactH(String(Math.round(active.w * r.h / r.w))) }
                }
              }}
                className={cn("py-1.5 text-[10px] font-medium rounded-lg border transition-colors",
                  isActive ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary"
                )}>{r.key}</button>
            )
          })}
        </div>
      </div>

      <div>
        <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.resize.presets', 'Presets')}</label>
        {PRESET_GROUPS.map(g => (
          <div key={g.labelKey} className="mb-2">
            <span className="text-[10px] text-tertiary font-bold uppercase">{t(g.labelKey)}</span>
            <div className="flex flex-wrap gap-1 mt-1">
              {g.presets.map(p => (
                <button key={p.labelKey} onClick={() => applyPreset(p.w, p.h)} className="px-2 py-1 text-[10px] bg-white dark:bg-bg-surface border border-border-default rounded-lg text-secondary hover:text-primary hover:border-blue/50 transition-colors">{t(p.labelKey)}<span className="text-tertiary ml-1 text-[9px]">{p.w}×{p.h}</span></button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Algorithm selector — Phase 5 */}
      <div>
        <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.resize.algorithm', 'Algorithm')}</label>
        <div className="grid grid-cols-2 gap-1">
          {ALGORITHMS.map(a => (
            <button key={a.key} onClick={() => setAlgorithm(a.key)}
              className={cn("py-1.5 text-[10px] font-medium rounded-lg border transition-colors relative", algorithm === a.key ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>
              {t(a.labelKey)}
              {a.tag && <span className={cn("ml-1 text-[8px] opacity-60", algorithm === a.key ? "text-blue" : "text-tertiary")}>({a.tag})</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Quality slider — Phase 4 */}
      <div>
        <div className="flex justify-between text-[11px] mb-1.5"><span className="font-semibold text-secondary">{t('pages.resize.quality', 'Quality')}</span><span className="font-bold text-blue">{quality}%</span></div>
        <input type="range" min="1" max="100" value={quality} onChange={e => setQuality(+e.target.value)} className="w-full accent-blue h-1.5 bg-bg-muted rounded-lg" />
      </div>

      {/* Fill background color — for fitInside mode */}
      {method === 'fitInside' && (
        <div>
          <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.resize.fillBgColor', 'Fill Background')}</label>
          <div className="grid grid-cols-3 gap-1">
            {BG_COLORS.map(b => {
              const jpegNoTransparent = format === 'image/jpeg' && b.key === 'transparent'
              return (
                <button key={b.key} onClick={() => !jpegNoTransparent && setBgColor(b.key)}
                  disabled={jpegNoTransparent}
                  className={cn("py-1.5 text-[10px] font-medium rounded-lg border transition-colors",
                    jpegNoTransparent ? "opacity-40 cursor-not-allowed bg-bg-muted text-tertiary" :
                    bgColor === b.key ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary"
                  )}>{t(b.labelKey)}</button>
              )
            })}
          </div>
          {format === 'image/jpeg' && bgColor === 'transparent' && (
            <p className="text-[9px] text-amber-600 dark:text-amber-400 mt-1">JPEG does not support transparency — background will appear black.</p>
          )}
        </div>
      )}

      {active && (
        <div className="bg-bg-subtle dark:bg-bg-raised rounded-xl p-3 space-y-1.5">
          <h4 className="text-[11px] font-bold text-primary mb-1 flex items-center gap-1.5"><TrendingUp size={12} /> {t('pages.resize.output', 'Output')}</h4>
          <IR l={t('pages.convert.labelResolution', 'Size')} v={`${actualOut.ow} × ${actualOut.oh}`} hl />
          <IR l="Pixels" v={`${(pixels / 1e6).toFixed(2)} MP`} />
          <IR l={t('pages.resize.scale', 'Scale')} v={`${scalePct}%`} />
          {estSize > 0 && <IR l={t('pages.convert.estSize', 'Est. Size')} v={`~${fmt(estSize)}`} />}
        </div>
      )}

      <div>
        <div className="grid grid-cols-5 gap-1">
          {FORMATS.map(f => (
            <button key={f.key} onClick={() => setFormat(f.key)}
              className={cn("py-1.5 text-[10px] font-semibold rounded-lg border transition-colors", format === f.key ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{t(f.labelKey)}</button>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2 text-[11px] cursor-pointer">
        <input type="checkbox" checked={preventUp} onChange={e => setPreventUp(e.target.checked)} className="rounded text-blue" />
        <span className="text-secondary">{t('pages.resize.preventUpscaling', 'Prevent Upscaling')}</span>
      </label>

    </div>
  )

  const sidebarFooter = (
    <div className="p-3 md:p-4 border-t border-border-default bg-white dark:bg-bg-surface shrink-0 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
      <div className="flex gap-2">
        <button onClick={downloadOne} disabled={!result || !result.blob.size} className="flex-1 py-2.5 bg-blue hover:opacity-90 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-sm flex items-center justify-center gap-1.5 transition-all"><Download size={14} /> {t('pages.compress.download')}</button>
        {images.length > 1 && <button onClick={downloadAll} disabled={isProc} className="flex-1 py-2.5 border border-border-default hover:bg-bg-subtle text-secondary font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors"><Archive size={14} /> {t('pages.compress.downloadAll', 'All')}</button>}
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
            <Maximize size={16} className="text-blue" /> 
            {t('tools.resizeImage', 'Resize')}
            <button onClick={() => setShowArticle(true)} className="p-0.5 ml-1 text-tertiary hover:text-blue transition-colors rounded-full" title={t('pages.resize.help')}>
              <HelpCircle size={15} />
            </button>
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
            <div className="bg-white dark:bg-bg-surface rounded-2xl shadow-xl px-8 py-6 flex flex-col items-center gap-3"><Upload size={36} className="text-blue" /><span className="text-sm font-bold">{t('pages.compress.dropHere', 'Drop images here')}</span></div>
          </div>
        )}
        {active ? (
          <div className="flex-1 flex flex-col min-h-[300px]">
            {/* Mobile Tool Header */}
            <div className="md:hidden px-3 py-2 border-b border-border-default flex items-center justify-between bg-white dark:bg-bg-surface shrink-0 z-10 shadow-sm">
              <h2 className="text-sm font-bold text-primary flex items-center gap-2">
                <Maximize size={16} className="text-blue" /> 
                {t('tools.resizeImage', 'Resize')}
              </h2>
              <button onClick={() => setShowArticle(true)} className="p-1.5 text-tertiary hover:text-blue transition-colors rounded-full bg-bg-muted" title={t('pages.resize.help')}>
                <HelpCircle size={15} />
              </button>
            </div>
            {isProc && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 bg-white/90 backdrop-blur rounded-full shadow text-xs text-secondary flex items-center gap-2">
                <Zap size={12} className="text-blue animate-pulse" />
                {queueProgress ? t('pages.resize.progress', { current: queueProgress.split('/')[0], total: queueProgress.split('/')[1] }) : `${t('pages.compress.compressing')} ${processing.size}/${images.length}…`}
              </div>
            )}
            <div className="flex-1 min-h-0 w-full h-full">
              <ImageCompareViewer
                originalUrl={active.url} processedUrl={result?.url ?? active.url}
                originalLabel={t('pages.resize.original')} originalSize={`${active.w}×${active.h} | ${fmt(active.size)}`}
                processedLabel={t('pages.resize.resized')}
                processedSize={result ? `${result.w}×${result.h} | ${fmt(result.size)}` : t('pages.compress.compressing')}
                fileName={active.name} fileExtension={active.name.split('.').pop()}
                processedExtension={format === 'auto' ? (active.type === 'image/png' ? 'png' : 'webp') : FORMATS.find(f => f.key === format)?.ext}
                processedInfo={result && result.blob.size > 0 ? `${result.w}×${result.h} · ${fmt(result.size)} · ${Math.round((result.w / active!.w) * 100)}%` : undefined}
                dimensions={`${active.w} × ${active.h}`} fileSize={fmt(active.size)}
                className="h-full w-full" onDownload={downloadOne}
              />
            </div>
            {images.length > 1 && (
              <div className="flex items-center gap-2 px-4 py-1.5 bg-white/80 dark:bg-black/50 backdrop-blur border-t border-border-default text-[10px] text-secondary">
                <span>{images.length} {t('pages.compress.images', 'files')}</span>
                <button onClick={downloadAll} disabled={isProc} className="ml-auto text-blue font-medium hover:underline text-[10px]">{t('pages.compress.downloadAll', 'Download All')}</button>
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
              <ToolArticleBody toolKey="resize" />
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
    {showArticle && <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="resize" />}
    </>
  )
}
