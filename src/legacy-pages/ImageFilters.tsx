"use client";

import { useState, useRef, useCallback, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Upload, Download, X, Trash2, Zap, Archive, Plus, GripVertical, ChevronDown, ChevronUp, GitCompare, AlertTriangle, HelpCircle } from "lucide-react"
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog"
import { cn } from "@/utils"
import { saveAs } from "file-saver"
import JSZip from "jszip"

// ── Types ──
interface ImageFile { id: string; file: File; url: string; name: string; w: number; h: number; size: number; type: string }
interface FilterDef { key: string; labelKey: string; params: Record<string, { min: number; max: number; default: number; step?: number }> }
interface FilterItem { id: string; type: string; params: Record<string, number>; enabled: boolean }
interface FilterResult { id: string; blob: Blob; url: string; w: number; h: number }
type OutputFormat = 'auto' | 'image/png' | 'image/jpeg' | 'image/webp'

// ── Filter definitions ──
const FILTER_LIBRARY: FilterDef[] = [
  { key: 'brightness', labelKey: 'pages.filters.brightness', params: { value: { min: -100, max: 100, default: 0 } } },
  { key: 'contrast', labelKey: 'pages.filters.contrast', params: { value: { min: -100, max: 100, default: 0 } } },
  { key: 'saturation', labelKey: 'pages.filters.saturation', params: { value: { min: -100, max: 100, default: 0 } } },
  { key: 'hue', labelKey: 'pages.filters.hue', params: { value: { min: 0, max: 360, default: 0 } } },
  { key: 'temperature', labelKey: 'pages.filters.temperature', params: { value: { min: -100, max: 100, default: 0 } } },
  { key: 'exposure', labelKey: 'pages.filters.exposure', params: { value: { min: -100, max: 100, default: 0 } } },
  { key: 'vignette', labelKey: 'pages.filters.vignette', params: { amount: { min: 0, max: 100, default: 0 } } },
  { key: 'blur', labelKey: 'pages.filters.blur', params: { radius: { min: 0, max: 20, default: 0, step: 0.5 } } },
  { key: 'noise', labelKey: 'pages.filters.noise', params: { amount: { min: 0, max: 100, default: 0 } } },
  { key: 'sharpen', labelKey: 'pages.filters.sharpen', params: { amount: { min: 0, max: 100, default: 0 } } },
]

const PRESETS: { key: string; labelKey: string; stack: { type: string; params: Record<string, number> }[] }[] = [
  { key: 'none', labelKey: 'pages.filters.presetNone', stack: [] },
  { key: 'warm', labelKey: 'pages.filters.presetWarm', stack: [
    { type: 'temperature', params: { value: 40 } }, { type: 'saturation', params: { value: 10 } }, { type: 'brightness', params: { value: 8 } }
  ]},
  { key: 'cool', labelKey: 'pages.filters.presetCool', stack: [
    { type: 'temperature', params: { value: -40 } }, { type: 'contrast', params: { value: 10 } }
  ]},
  { key: 'bw', labelKey: 'pages.filters.presetBW', stack: [
    { type: 'saturation', params: { value: -100 } }, { type: 'contrast', params: { value: 20 } }, { type: 'vignette', params: { amount: 30 } }
  ]},
  { key: 'vintage', labelKey: 'pages.filters.presetVintage', stack: [
    { type: 'temperature', params: { value: 25 } }, { type: 'saturation', params: { value: -20 } }, { type: 'vignette', params: { amount: 35 } }, { type: 'noise', params: { amount: 8 } }
  ]},
  { key: 'film', labelKey: 'pages.filters.presetFilm', stack: [
    { type: 'contrast', params: { value: 25 } }, { type: 'saturation', params: { value: -10 } }, { type: 'vignette', params: { amount: 25 } }, { type: 'noise', params: { amount: 12 } }
  ]},
]

const FORMATS = [
  { key: 'auto' as const, lk: 'pages.compress.formatAuto', ext: '' },
  { key: 'image/png' as const, lk: 'pages.compress.formatPNG', ext: 'png' },
  { key: 'image/jpeg' as const, lk: 'pages.compress.formatJPEG', ext: 'jpg' },
  { key: 'image/webp' as const, lk: 'pages.compress.formatWebP', ext: 'webp' },
]
// ── Filter Engine ──
function createImageData(w: number, h: number): ImageData {
  try { return new ImageData(w, h) } catch { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d')!.createImageData(w, h) }
}

function clamp(v: number) { return Math.max(0, Math.min(255, v)) }

function applyPixelFilters(src: ImageData, stack: FilterItem[]): ImageData {
  const w = src.width, h = src.height
  const dst = createImageData(w, h); dst.data.set(src.data)

  for (const f of stack) {
    if (!f.enabled) continue
    const p = f.params
    switch (f.type) {
      case 'temperature': {
        const tv = (p.value || 0) / 100
        for (let i = 0; i < dst.data.length; i += 4) {
          if (dst.data[i + 3] === 0) continue // skip fully transparent
          dst.data[i] = clamp(dst.data[i] + tv * 30); dst.data[i + 2] = clamp(dst.data[i + 2] - tv * 30)
        }
        break
      }
      case 'vignette': {
        const va = (p.amount || 0) / 100; const cx = w / 2, cy = h / 2; const maxDist = Math.sqrt(cx * cx + cy * cy) || 1
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const idx = (y * w + x) * 4
            if (dst.data[idx + 3] === 0) continue
            const dist = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2) / maxDist
            const factor = 1 - dist * va
            dst.data[idx] = clamp(dst.data[idx] * factor); dst.data[idx + 1] = clamp(dst.data[idx + 1] * factor); dst.data[idx + 2] = clamp(dst.data[idx + 2] * factor)
          }
        }
        break
      }
      case 'noise': {
        const na = (p.amount || 0) / 100 * 50
        for (let i = 0; i < dst.data.length; i += 4) {
          if (dst.data[i + 3] === 0) continue
          const n = (Math.random() - 0.5) * na * 2
          dst.data[i] = clamp(dst.data[i] + n); dst.data[i + 1] = clamp(dst.data[i + 1] + n); dst.data[i + 2] = clamp(dst.data[i + 2] + n)
        }
        break
      }
      case 'sharpen': {
        const sa = (p.amount || 0) / 100 * 2
        const tmp = createImageData(w, h); tmp.data.set(dst.data)
        const lap = [0, -1, 0, -1, 4, -1, 0, -1, 0]
        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = (y * w + x) * 4
            if (dst.data[idx + 3] === 0) continue
            let sr = 0, sg = 0, sb = 0
            for (let ky = -1; ky <= 1; ky++)
              for (let kx = -1; kx <= 1; kx++) {
                const k = lap[(ky + 1) * 3 + (kx + 1)]; const i2 = ((y + ky) * w + (x + kx)) * 4
                sr += tmp.data[i2] * k; sg += tmp.data[i2 + 1] * k; sb += tmp.data[i2 + 2] * k
              }
            dst.data[idx] = clamp(tmp.data[idx] + sr * sa); dst.data[idx + 1] = clamp(tmp.data[idx + 1] + sg * sa); dst.data[idx + 2] = clamp(tmp.data[idx + 2] + sb * sa)
          }
        }
        break
      }
    }
  }
  return dst
}

async function renderFiltered(img: ImageFile, stack: FilterItem[], fmtStr: string, quality: number): Promise<FilterResult> {
  const bmp = await createImageBitmap(img.file); const w = bmp.width, h = bmp.height
  const c = new OffscreenCanvas(w, h); const ctx = c.getContext('2d')!

  // Fast path: apply CSS-compatible filters via GPU-accelerated ctx.filter
  const cssParts: string[] = []
  const pixelFilters: FilterItem[] = []

  for (const f of stack) {
    if (!f.enabled) continue
    const p = f.params
    switch (f.type) {
      case 'brightness': cssParts.push(`brightness(${1 + (p.value || 0) / 100})`); break
      case 'contrast': cssParts.push(`contrast(${1 + (p.value || 0) / 100})`); break
      case 'saturation': cssParts.push(`saturate(${1 + (p.value || 0) / 100})`); break
      case 'hue': cssParts.push(`hue-rotate(${p.value || 0}deg)`); break
      case 'exposure': cssParts.push(`brightness(${Math.pow(2, (p.value || 0) / 100 * 2)})`); break
      case 'blur': if (p.radius > 0) cssParts.push(`blur(${p.radius}px)`); break
      default: pixelFilters.push(f); break
    }
  }

  if (cssParts.length > 0) {
    ctx.filter = cssParts.join(' ')
    ctx.drawImage(bmp, 0, 0)
    ctx.filter = 'none'
    bmp.close()
  } else {
    ctx.drawImage(bmp, 0, 0); bmp.close()
  }

  // Slow path: pixel-only filters (vignette, noise, sharpen, temperature)
  if (pixelFilters.length > 0) {
    const srcData = ctx.getImageData(0, 0, w, h)
    const result = applyPixelFilters(srcData, pixelFilters)
    ctx.putImageData(result, 0, 0)
  }

  const blob = await c.convertToBlob({ type: fmtStr, quality: fmtStr === 'image/png' ? undefined : quality / 100 })
  return { id: img.id, blob: blob || new Blob(), url: '', w, h }
}

// ── Component ──
export default function ImageFilters() {
  const { t } = useTranslation()
  const fr = useRef<HTMLInputElement>(null)
  const [images, setImgs] = useState<ImageFile[]>([]); const [activeIdx, setActiveIdx] = useState(0)
  const [stack, setStack] = useState<FilterItem[]>([]); const [activeFilter, setActiveFilter] = useState<string | null>(null)
  const [format, setFormat] = useState<OutputFormat>('auto'); const [quality, setQuality] = useState(92)
  const [results, setResults] = useState<Map<string, FilterResult>>(new Map())
  const [proc, setProc] = useState(false); const [renderError, setRenderError] = useState(false)
  const [compareMode, setCompareMode] = useState(false); const [showArticle, setShowArticle] = useState(false)
  const [dragOver, setDragOver] = useState(false); const [progress, setProgress] = useState('')
  const [openSections, setOpenSections] = useState<Set<string>>(new Set(['presets', 'filters', 'output']))
  const lastKey = useRef(''); const genRef = useRef(0)
  const active = images[activeIdx]; const result = active ? results.get(active.id) : null

  const toggleSection = (key: string) => setOpenSections(p => { const s = new Set(p); if (s.has(key)) s.delete(key); else s.add(key); return s })
  const isOpen = (key: string) => openSections.has(key)
  const imagesRef = useRef(images); imagesRef.current = images

  useEffect(() => { return () => { images.forEach(i => URL.revokeObjectURL(i.url)); results.forEach(r => { if (r.url) URL.revokeObjectURL(r.url) }) } }, [])

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files).filter(f => f.type.startsWith('image/')).slice(0, 20)
    const newImgs = (await Promise.all(arr.map(async f => { let u = ''; try { u = URL.createObjectURL(f); const b = await createImageBitmap(f); const img: ImageFile = { id: crypto.randomUUID(), file: f, url: u, name: f.name, w: b.width, h: b.height, size: f.size, type: f.type }; b.close(); return img } catch { if (u) URL.revokeObjectURL(u); return null } }))).filter((x): x is ImageFile => x !== null)
    setImgs(p => { const all = [...p, ...newImgs].slice(0, 20); [...p, ...newImgs].slice(20).forEach(i => URL.revokeObjectURL(i.url)); return all })
    if (!imagesRef.current.length) setActiveIdx(0)
  }, [])

  useEffect(() => { const h = (e: ClipboardEvent) => { const it = e.clipboardData?.items; if (!it) return; const fs: File[] = []; for (const x of Array.from(it)) if (x.type.startsWith('image/')) { const f = x.getAsFile(); if (f) fs.push(f) }; if (fs.length) { e.preventDefault(); addFiles(fs) } }; window.addEventListener('paste', h); return () => window.removeEventListener('paste', h) }, [addFiles])

  // Add filter to stack
  const addFilter = (type: string) => {
    const def = FILTER_LIBRARY.find(f => f.key === type); if (!def) return
    const params: Record<string, number> = {}; Object.entries(def.params).forEach(([k, v]) => { params[k] = v.default })
    const item: FilterItem = { id: crypto.randomUUID(), type, params, enabled: true }
    setStack(p => [...p, item]); setActiveFilter(item.id)
  }

  // Toggle filter enabled
  const toggleFilter = (id: string) => setStack(p => p.map(f => f.id === id ? { ...f, enabled: !f.enabled } : f))

  // Remove filter
  const removeFilter = (id: string) => { setStack(p => p.filter(f => f.id !== id)); if (activeFilter === id) setActiveFilter(null) }

  // Update filter param
  const updateParam = (id: string, key: string, value: number) => {
    setStack(p => p.map(f => f.id === id ? { ...f, params: { ...f.params, [key]: value } } : f))
  }

  // Apply preset — appends to current stack so user can tweak after
  const applyPreset = (preset: typeof PRESETS[0]) => {
    const items: FilterItem[] = preset.stack.map(s => {
      const def = FILTER_LIBRARY.find(f => f.key === s.type)!
      const params: Record<string, number> = {}
      Object.entries(def.params).forEach(([k, v]) => { params[k] = s.params[k] ?? v.default })
      return { id: crypto.randomUUID(), type: s.type, params, enabled: true }
    })
    setStack(p => [...p, ...items]); setActiveFilter(null)
  }

  // Auto-render on change
  useEffect(() => {
    if (!active) return
    const tf = format === 'auto' ? active.type : format
    const key = `${active.id}|${JSON.stringify(stack)}|${tf}|${quality}`
    if (key === lastKey.current) return; lastKey.current = key
    setProc(true); setRenderError(false); const gen = ++genRef.current; let cancelled = false
    const t = setTimeout(async () => {
      try { const r = await renderFiltered(active, stack, tf, quality); if (cancelled || gen !== genRef.current) return; const url = URL.createObjectURL(r.blob); r.url = url; setResults(p => { const m = new Map(p); const o = m.get(active.id); if (o?.url) URL.revokeObjectURL(o.url); m.set(active.id, r); return m }); setRenderError(false) } catch { if (!cancelled && gen === genRef.current) setRenderError(true) }
      if (!cancelled && gen === genRef.current) setProc(false)
    }, 300)
    return () => { cancelled = true; clearTimeout(t) }
  }, [active?.id, stack, format, quality])

  const downloadOne = () => { if (!result || !result.blob.size) return; const ext = FORMATS.find(f => f.key === format)?.ext || (format === 'auto' ? (active!.type.split('/')[1] || 'png') : 'png'); saveAs(result.blob, `${active!.name.replace(/\.[^.]+$/, '')}_filtered.${ext}`) }
  const downloadAll = async () => {
    if (images.length === 1) return downloadOne()
    setProc(true); setProgress(`0/${images.length}`)
    const zip = new JSZip(); let done = 0
    const queue = async (img: ImageFile) => { const tf = format === 'auto' ? img.type : format; const ext = format === 'auto' ? (img.type.split('/')[1] || 'png') : FORMATS.find(f => f.key === format)?.ext || 'png'; try { const r = await renderFiltered(img, stack, tf, quality); zip.file(`${img.name.replace(/\.[^.]+$/, '')}_filtered.${ext}`, r.blob) } catch {}; done++; setProgress(`${done}/${images.length}`) }
    const workers: Promise<void>[] = []; let cursor = 0
    for (let i = 0; i < Math.min(2, images.length); i++) {
      const w = async () => { while (cursor < images.length) { await queue(images[cursor++]) } }
      workers.push(w())
    }
    await Promise.all(workers)
    saveAs(await zip.generateAsync({ type: 'blob' }), 'filtered_images.zip'); setProc(false); setProgress('')
  }
  const clearAll = () => { genRef.current++; images.forEach(i => URL.revokeObjectURL(i.url)); results.forEach(r => { if (r.url) URL.revokeObjectURL(r.url) }); setImgs([]); setResults(new Map()); setActiveIdx(0); setStack([]); setActiveFilter(null); setProc(false) }
  const removeImg = (id: string) => { const idx = images.findIndex(i => i.id === id); const img = images[idx]; if (img) URL.revokeObjectURL(img.url); setImgs(p => p.filter(i => i.id !== id)); setResults(p => { const m = new Map(p); const o = m.get(id); if (o?.url) URL.revokeObjectURL(o.url); m.delete(id); return m }); if (active?.id === id) setActiveIdx(Math.max(0, Math.min(idx, images.length - 2))) }

  const activeFilterDef = activeFilter ? FILTER_LIBRARY.find(f => f.key === stack.find(s => s.id === activeFilter)?.type) : null
  const activeFilterItem = activeFilter ? stack.find(s => s.id === activeFilter) : null

  const Section = ({ id, label, children }: { id: string; label: React.ReactNode; children: React.ReactNode }) => (
    <div>
      <button onClick={() => toggleSection(id)} className="w-full flex items-center justify-between py-1.5 text-[11px] font-bold text-secondary uppercase tracking-wider">
        {label}
        {isOpen(id) ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
      </button>
      {isOpen(id) && <div className="pb-2">{children}</div>}
    </div>
  )

  const sidebar = (
    <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-1 p-4">
      {/* Presets */}
      <Section id="presets" label={t('pages.filters.presets')}>
        <div className="grid grid-cols-3 gap-1">
          {PRESETS.map(p => (
            <button key={p.key} onClick={() => applyPreset(p)}
              className="py-1.5 text-[10px] font-medium rounded-lg border bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary hover:border-blue/50 transition-colors">{t(p.labelKey)}</button>
          ))}
        </div>
      </Section>

      {/* Add filter */}
      <Section id="filters" label={t('pages.filters.filters')}>
        <div className="grid grid-cols-2 gap-1">
          {FILTER_LIBRARY.map(f => (
            <button key={f.key} onClick={() => addFilter(f.key)}
              className="py-1.5 text-[10px] font-medium rounded-lg border bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary hover:border-blue/50 transition-colors"><Plus size={10} className="inline mr-0.5" />{t(f.labelKey)}</button>
          ))}
        </div>
      </Section>

      {/* Filter stack — always visible when active, no collapse */}
      {stack.length > 0 && (
        <div>
          <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.filters.activeFilters', { count: stack.length })}</label>
          <div className="space-y-1">
            {stack.map(f => (
              <div key={f.id}
                onClick={() => setActiveFilter(f.id === activeFilter ? null : f.id)}
                className={cn("flex items-center gap-1.5 px-2 py-1.5 rounded-lg border cursor-pointer text-[11px] transition-colors",
                  activeFilter === f.id ? "bg-blue-muted border-blue" : "bg-white dark:bg-bg-surface border-border-default hover:border-border-strong",
                  !f.enabled && "opacity-40")}>
                <GripVertical size={10} className="text-tertiary shrink-0" />
                <span className="flex-1 font-medium text-primary truncate">{t(FILTER_LIBRARY.find(d => d.key === f.type)!.labelKey)}</span>
                <button onClick={e => { e.stopPropagation(); toggleFilter(f.id) }}
                  className={cn("w-4 h-4 rounded-full border-2 transition-colors shrink-0", f.enabled ? "bg-blue border-blue" : "border-border-strong")} />
                <button onClick={e => { e.stopPropagation(); removeFilter(f.id) }} className="text-secondary hover:text-red shrink-0"><X size={10} /></button>
              </div>
            ))}
          </div>
          {/* Active filter params — always visible when a filter is selected */}
          {activeFilterDef && activeFilterItem && (
            <div className="bg-bg-subtle dark:bg-bg-raised rounded-xl p-3 mt-2 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-primary">{t(activeFilterDef.labelKey)}</span>
                <button onClick={() => { removeFilter(activeFilterItem.id); setActiveFilter(null) }} className="text-[10px] text-red hover:underline">{t('pages.filters.remove')}</button>
              </div>
              {Object.entries(activeFilterDef.params).map(([key, cfg]) => (
                <div key={key}>
                  <div className="flex justify-between text-[10px] mb-0.5"><span className="text-tertiary">{key === 'value' ? t('pages.filters.paramValue') : key === 'amount' ? t('pages.filters.paramAmount') : key === 'radius' ? t('pages.filters.paramRadius') : key}</span><span className="text-blue font-bold">{activeFilterItem.params[key]}</span></div>
                  <input type="range" min={cfg.min} max={cfg.max} step={cfg.step || 1} value={activeFilterItem.params[key]}
                    onChange={e => updateParam(activeFilterItem.id, key, +e.target.value)} className="w-full accent-blue h-1" />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Output */}
      <Section id="output" label={t('pages.compress.outputFormat')}>
        <div className="grid grid-cols-2 gap-1">
          {FORMATS.map(f => (
            <button key={f.key} onClick={() => setFormat(f.key)}
              className={cn("py-1.5 text-[10px] font-semibold rounded-lg border transition-colors", format === f.key ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{t(f.lk)}</button>
          ))}
        </div>
        <div className="flex justify-between text-[10px] mt-1.5"><span className="text-tertiary">{t('pages.convert.quality')}</span><span className="text-blue font-bold">{quality}%</span></div>
        <input type="range" min="1" max="100" value={quality} onChange={e => setQuality(+e.target.value)} className="w-full accent-blue h-1" />
      </Section>
    </div>
  )

  const sidebarFooter = (
    <div className="p-3 md:p-4 border-t border-border-default bg-white dark:bg-bg-surface shrink-0 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
      <div className="flex gap-2">
        <button onClick={downloadOne} disabled={!result || !result.blob.size} className="flex-1 py-2.5 bg-blue hover:opacity-90 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-sm flex items-center justify-center gap-1.5 transition-all"><Download size={14} /> {t('pages.compress.download')}</button>
        {images.length > 1 && <button onClick={downloadAll} disabled={proc} className="flex-1 py-2.5 border border-border-default hover:bg-bg-subtle text-secondary font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors"><Archive size={14} /> {t('pages.compress.downloadAll')}</button>}
        <button onClick={clearAll} className="py-2.5 px-3 border border-border-default hover:bg-bg-subtle text-secondary rounded-xl flex items-center justify-center gap-1 transition-colors shrink-0"><Trash2 size={14} /></button>
      </div>
    </div>
  )

  return (
    <>
    <div className="flex-1 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden"
      onDragOver={e => { e.preventDefault(); setDragOver(true) }} onDragLeave={() => setDragOver(false)}
      onDrop={e => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files) }}>
      <input type="file" ref={fr} className="hidden" accept="image/*" multiple onChange={e => { if (e.target.files?.length) { addFiles(e.target.files); e.target.value = '' } }} />

      {/* Sidebar */}
      <div className="hidden md:flex flex-col w-[280px] lg:w-[320px] shrink-0 bg-white dark:bg-bg-surface border-r border-border-default z-10">
        <div className="px-4 py-3 border-b border-border-default shrink-0 flex items-center justify-between">
          <h2 className="text-sm font-bold text-primary">{t('tools.imageFilters', 'Filters')}</h2>
          <div className="flex items-center gap-2">
            <button onClick={() => setShowArticle(true)} className="p-1 text-tertiary hover:text-blue"><HelpCircle size={15} /></button>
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
                  <button onClick={e => { e.stopPropagation(); removeImg(img.id) }} className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow z-10"><X size={10} /></button>
                </div>
              ))}
            </div>
          </div>
        )}
        {sidebar}
        {active && sidebarFooter}
      </div>

      {/* Preview */}
      <div className="flex-1 flex flex-col bg-white dark:bg-bg-base overflow-hidden relative">
        {dragOver && (
          <div className="absolute inset-0 z-50 bg-blue-muted/50 flex items-center justify-center pointer-events-none">
            <div className="bg-white dark:bg-bg-surface rounded-2xl shadow-xl px-8 py-6 flex flex-col items-center gap-3"><Upload size={36} className="text-blue" /><span className="text-sm font-bold">{t('pages.compress.dropHere')}</span></div>
          </div>
        )}
        {active ? (
          <div className="flex-1 flex flex-col min-h-[300px]">
            {/* Mobile Tool Header */}
            <div className="md:hidden px-3 py-2 border-b border-border-default flex items-center justify-between bg-white dark:bg-bg-surface shrink-0 z-10 shadow-sm">
              <h2 className="text-sm font-bold text-primary flex items-center gap-2">
                <GripVertical size={16} className="text-blue" />
                {t('tools.imageFilters', 'Filters')}
              </h2>
              <button onClick={() => setShowArticle(true)} className="p-1.5 text-tertiary hover:text-blue transition-colors rounded-full bg-bg-muted"><HelpCircle size={15} /></button>
            </div>
            <div className="relative flex-1 flex flex-col min-h-0">
              {proc && <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 bg-white/90 backdrop-blur rounded-full shadow text-xs text-secondary flex items-center gap-2"><Zap size={12} className="text-blue animate-pulse" /> {progress || t('pages.compress.processing')}</div>}
              {renderError && <div className="absolute top-12 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 bg-red-50 dark:bg-red-900/20 rounded-full shadow text-xs text-red flex items-center gap-1.5"><AlertTriangle size={11} /> {t('pages.compress.failed', 'Render failed')}</div>}
              {result && (
                <button onClick={() => setCompareMode(!compareMode)}
                  className={cn("absolute top-3 right-3 z-20 px-2.5 py-1.5 rounded-lg text-[10px] font-medium border transition-colors",
                    compareMode ? "bg-blue-muted border-blue text-blue" : "bg-white/90 dark:bg-bg-surface/90 border-border-default text-secondary hover:text-primary")}>
                  <GitCompare size={12} className="inline mr-1" />{t('pages.compress.compare', 'Compare')}
                </button>
              )}
              <div className="flex-1 flex items-center justify-center p-4 gap-4 min-h-0">
                {compareMode && result ? (
                  <>
                    <div className="flex-1 flex flex-col items-center gap-1 min-h-0">
                      <span className="text-[10px] text-secondary">{t('pages.compress.original')}</span>
                      <img src={active.url} className="max-w-full max-h-full object-contain rounded-lg border border-border-default min-h-0" alt="" />
                    </div>
                    <div className="flex-1 flex flex-col items-center gap-1 min-h-0">
                      <span className="text-[10px] text-green">{t('pages.filters.filtered', 'Filtered')}</span>
                      <img src={result.url} className="max-w-full max-h-full object-contain rounded-lg border border-border-default min-h-0" alt="" />
                    </div>
                  </>
                ) : (
                  <img src={result?.url || active.url} className="max-w-full max-h-full object-contain min-h-0" alt="" />
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col items-center w-full">
            <div className="w-full max-w-4xl px-4 pt-12 pb-16 mx-auto flex flex-col items-center">
              <div onClick={() => fr.current?.click()} className="w-full border-2 border-dashed border-border-default hover:border-blue/50 rounded-3xl flex flex-col items-center justify-center py-16 px-8 cursor-pointer bg-white dark:bg-bg-surface shadow-sm hover:shadow-md mb-8 transition-all group">
                <Upload size={32} className="text-blue mb-4 group-hover:-translate-y-1 transition-transform" />
                <h3 className="text-xl font-bold text-primary mb-2">{t('pages.filters.empty.title', 'Image Filters')}</h3>
                <p className="text-sm text-tertiary text-center">{t('pages.filters.empty.desc', 'Drag your images here to stack professional filters and effects')}</p>
              </div>
              <ToolArticleBody toolKey="filters" />
            </div>
          </div>
        )}
      </div>

      {/* Mobile sidebar */}
      {active && (
        <div className="md:hidden flex flex-col bg-white dark:bg-bg-surface border-t border-border-default shrink-0 max-h-[45vh]">
          {images.length > 1 && (
            <div className="border-b border-border-default overflow-x-auto scrollbar-hide shrink-0">
              <div className="flex gap-1.5 p-2">
                {images.map((img, i) => (
                  <div key={img.id} onClick={() => setActiveIdx(i)} className={cn("shrink-0 w-10 h-10 rounded-lg overflow-visible border-2 cursor-pointer", i === activeIdx ? "border-blue" : "border-transparent opacity-60")}><img src={img.url} className="w-full h-full object-cover" alt="" /></div>
                ))}
              </div>
            </div>
          )}
          {sidebar}
          {sidebarFooter}
        </div>
      )}
    </div>
    {showArticle && <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="filters" />}
    </>
  )
}
