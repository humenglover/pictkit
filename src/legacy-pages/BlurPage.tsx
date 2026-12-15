"use client";

import { useState, useRef, useCallback, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Upload, Download, X, Trash2, Zap, Archive, GitCompare, AlertTriangle, HelpCircle } from "lucide-react"
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog"
import { cn } from "@/utils"
import { saveAs } from "file-saver"
import JSZip from "jszip"

// ── Types ──
interface ImageFile { id: string; file: File; url: string; name: string; w: number; h: number; size: number; type: string }
interface BlurResult { id: string; blob: Blob; url: string; w: number; h: number }
type BlurType = 'gaussian' | 'motion' | 'radial' | 'box' | 'surface' | 'tiltShift'
type OutputFormat = 'auto' | 'image/png' | 'image/jpeg' | 'image/webp'

interface BlurParams {
  type: BlurType
  radius: number
  // Motion
  angle: number; distance: number
  // Radial
  radialType: 'spin' | 'zoom'; amount: number; centerX: number; centerY: number
  // Surface
  surfaceThreshold: number
  // Tilt-shift
  gradientType: 'linear' | 'radial'; clearStart: number; clearEnd: number; transition: number
}

const defaultParams: BlurParams = {
  type: 'gaussian', radius: 5,
  angle: 0, distance: 30, radialType: 'spin', amount: 30, centerX: 50, centerY: 50,
  surfaceThreshold: 30,
  gradientType: 'radial', clearStart: 20, clearEnd: 60, transition: 15,
}

const BLUR_TYPES: { key: BlurType; labelKey: string }[] = [
  { key: 'gaussian', labelKey: 'pages.blur.gaussian' },
  { key: 'motion', labelKey: 'pages.blur.motion' },
  { key: 'radial', labelKey: 'pages.blur.radial' },
  { key: 'box', labelKey: 'pages.blur.box' },
  { key: 'surface', labelKey: 'pages.blur.surface' },
  { key: 'tiltShift', labelKey: 'pages.blur.tiltShift' },
]

const FORMATS = [
  { key: 'auto' as const, lk: 'pages.compress.formatAuto', ext: '' },
  { key: 'image/png' as const, lk: 'pages.compress.formatPNG', ext: 'png' },
  { key: 'image/jpeg' as const, lk: 'pages.compress.formatJPEG', ext: 'jpg' },
  { key: 'image/webp' as const, lk: 'pages.compress.formatWebP', ext: 'webp' },
]
const fmt = (b: number) => b > 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b > 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`

// ── Blur Engine ──
function createImageData(w: number, h: number): ImageData {
  try { return new ImageData(w, h) } catch { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d')!.createImageData(w, h) }
}

// Box blur (used by gaussian via multiple passes)
function boxBlur(src: ImageData, radius: number): ImageData {
  const w = src.width, h = src.height, r = Math.max(1, Math.floor(radius))
  const dst = createImageData(w, h); const tmp = createImageData(w, h)
  // Horizontal pass
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sr = 0, sg = 0, sb = 0, sa = 0, count = 0
      for (let kx = -r; kx <= r; kx++) {
        const px = Math.min(w - 1, Math.max(0, x + kx)); const idx = (y * w + px) * 4; count++
        sr += src.data[idx]; sg += src.data[idx + 1]; sb += src.data[idx + 2]; sa += src.data[idx + 3]
      }
      const idx = (y * w + x) * 4; tmp.data[idx] = sr / count; tmp.data[idx + 1] = sg / count; tmp.data[idx + 2] = sb / count; tmp.data[idx + 3] = sa / count
    }
  }
  // Vertical pass
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sr = 0, sg = 0, sb = 0, sa = 0, count = 0
      for (let ky = -r; ky <= r; ky++) {
        const py = Math.min(h - 1, Math.max(0, y + ky)); const idx = (py * w + x) * 4; count++
        sr += tmp.data[idx]; sg += tmp.data[idx + 1]; sb += tmp.data[idx + 2]; sa += tmp.data[idx + 3]
      }
      const idx = (y * w + x) * 4; dst.data[idx] = sr / count; dst.data[idx + 1] = sg / count; dst.data[idx + 2] = sb / count; dst.data[idx + 3] = sa / count
    }
  }
  return dst
}

function gaussianBlur(src: ImageData, radius: number): ImageData {
  // 3-pass box blur approximates gaussian
  const r = radius * 0.6; let d = src
  for (let i = 0; i < 3; i++) d = boxBlur(d, r)
  return d
}

function motionBlur(src: ImageData, angle: number, distance: number): ImageData {
  const w = src.width, h = src.height, dst = createImageData(w, h)
  const rad = (angle * Math.PI) / 180; const dx = Math.cos(rad), dy = Math.sin(rad)
  const steps = Math.max(1, Math.round(distance))
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sr = 0, sg = 0, sb = 0, sa = 0
      for (let s = 0; s < steps; s++) {
        const t = (s / (steps - 1 || 1) - 0.5) * distance
        const px = Math.min(w - 1, Math.max(0, Math.round(x + dx * t)))
        const py = Math.min(h - 1, Math.max(0, Math.round(y + dy * t)))
        const idx = (py * w + px) * 4; sr += src.data[idx]; sg += src.data[idx + 1]; sb += src.data[idx + 2]; sa += src.data[idx + 3]
      }
      const idx = (y * w + x) * 4; dst.data[idx] = sr / steps; dst.data[idx + 1] = sg / steps; dst.data[idx + 2] = sb / steps; dst.data[idx + 3] = sa / steps
    }
  }
  return dst
}

function radialBlur(src: ImageData, radialType: 'spin' | 'zoom', amount: number, cx: number, cy: number): ImageData {
  const w = src.width, h = src.height, dst = createImageData(w, h)
  const samples = Math.max(1, Math.round(amount))
  const px = (cx / 100) * w, py = (cy / 100) * h
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sr = 0, sg = 0, sb = 0, sa = 0
      const dx = x - px, dy = y - py; const dist = Math.sqrt(dx * dx + dy * dy)
      const a = Math.atan2(dy, dx)
      for (let s = 0; s < samples; s++) {
        const t = (s / (samples - 1 || 1) - 0.5) * amount / 100 * dist
        let sx: number, sy: number
        if (radialType === 'spin') { const na = a + t * 0.3; sx = px + Math.cos(na) * dist; sy = py + Math.sin(na) * dist }
        else { const nd = dist * (1 + t * 0.05); sx = px + Math.cos(a) * nd; sy = py + Math.sin(a) * nd }
        sx = Math.min(w - 1, Math.max(0, Math.round(sx))); sy = Math.min(h - 1, Math.max(0, Math.round(sy)))
        const idx = (sy * w + sx) * 4; sr += src.data[idx]; sg += src.data[idx + 1]; sb += src.data[idx + 2]; sa += src.data[idx + 3]
      }
      const idx = (y * w + x) * 4; dst.data[idx] = sr / samples; dst.data[idx + 1] = sg / samples; dst.data[idx + 2] = sb / samples; dst.data[idx + 3] = sa / samples
    }
  }
  return dst
}

function surfaceBlur(src: ImageData, radius: number, threshold: number): ImageData {
  const w = src.width, h = src.height, r = Math.max(1, Math.floor(radius)), th = threshold * 2.55
  const dst = createImageData(w, h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ci = (y * w + x) * 4; const cr = src.data[ci], cg = src.data[ci + 1], cb = src.data[ci + 2], ca = src.data[ci + 3]
      let sr = 0, sg = 0, sb = 0, sa = 0, count = 0
      for (let ky = -r; ky <= r; ky++) {
        for (let kx = -r; kx <= r; kx++) {
          const px = Math.min(w - 1, Math.max(0, x + kx)), py = Math.min(h - 1, Math.max(0, y + ky))
          const ni = (py * w + px) * 4; const nr = src.data[ni], ng = src.data[ni + 1], nb = src.data[ni + 2], na = src.data[ni + 3]
          if (Math.abs(nr - cr) + Math.abs(ng - cg) + Math.abs(nb - cb) < th * 3) { sr += nr; sg += ng; sb += nb; sa += na; count++ }
        }
      }
      const idx = (y * w + x) * 4; dst.data[idx] = count > 0 ? sr / count : cr; dst.data[idx + 1] = count > 0 ? sg / count : cg; dst.data[idx + 2] = count > 0 ? sb / count : cb; dst.data[idx + 3] = count > 0 ? sa / count : ca
    }
  }
  return dst
}

function tiltShiftBlur(src: ImageData, blurRadius: number, gradientType: 'linear' | 'radial', clearStart: number, clearEnd: number, _transition: number): ImageData {
  const w = src.width, h = src.height, dst = createImageData(w, h)
  const blurred = gaussianBlur(src, blurRadius)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let t: number
      if (gradientType === 'radial') {
        const dx = x / w - 0.5, dy = y / h - 0.5; t = Math.sqrt(dx * dx + dy * dy) * 2 // 0-1 from center
      } else {
        t = y / h
      }
      const cs = clearStart / 100, ce = clearEnd / 100
      const mask = t < cs ? 0 : t > ce ? 1 : (t - cs) / (ce - cs)
      const idx = (y * w + x) * 4
      for (let c = 0; c < 4; c++) dst.data[idx + c] = src.data[idx + c] * (1 - mask) + blurred.data[idx + c] * mask
    }
  }
  return dst
}

async function renderBlur(img: ImageFile, p: BlurParams, fmtStr: string, quality: number): Promise<BlurResult> {
  const bmp = await createImageBitmap(img.file); const w = bmp.width, h = bmp.height
  const c = new OffscreenCanvas(w, h); const ctx = c.getContext('2d')!; ctx.drawImage(bmp, 0, 0); bmp.close()
  const src = ctx.getImageData(0, 0, w, h)
  let result: ImageData
  switch (p.type) {
    case 'gaussian': result = gaussianBlur(src, p.radius); break
    case 'box': result = boxBlur(src, p.radius); break
    case 'motion': result = motionBlur(src, p.angle, p.distance); break
    case 'radial': result = radialBlur(src, p.radialType, p.amount, p.centerX, p.centerY); break
    case 'surface': result = surfaceBlur(src, p.radius, p.surfaceThreshold); break
    case 'tiltShift': result = tiltShiftBlur(src, p.radius, p.gradientType, p.clearStart, p.clearEnd, p.transition); break
    default: result = gaussianBlur(src, p.radius)
  }
  ctx.putImageData(result, 0, 0)
  const blob = await c.convertToBlob({ type: fmtStr, quality: fmtStr === 'image/png' ? undefined : quality / 100 })
  return { id: img.id, blob: blob || new Blob(), url: '', w, h }
}

// ── Component ──
export default function BlurPage() {
  const { t } = useTranslation()
  const fr = useRef<HTMLInputElement>(null)
  const [images, setImgs] = useState<ImageFile[]>([]); const [activeIdx, setActiveIdx] = useState(0)
  const [params, setParams] = useState<BlurParams>(defaultParams)
  const [format, setFormat] = useState<OutputFormat>('auto'); const [quality, setQuality] = useState(92)
  const [results, setResults] = useState<Map<string, BlurResult>>(new Map())
  const [proc, setProc] = useState(false); const [err, setErr] = useState(false); const [compare, setCompare] = useState(false)
  const [dragOver, setDragOver] = useState(false); const [progress, setProgress] = useState(''); const [showArticle, setShowArticle] = useState(false)
  const lastKey = useRef(''); const genRef = useRef(0); const active = images[activeIdx]; const result = active ? results.get(active.id) : null
  const imagesRef = useRef(images); imagesRef.current = images

  useEffect(() => { return () => { images.forEach(i => URL.revokeObjectURL(i.url)); results.forEach(r => { if (r.url) URL.revokeObjectURL(r.url) }) } }, [])

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files).filter(f => f.type.startsWith('image/')).slice(0, 20)
    const newImgs = (await Promise.all(arr.map(async f => { let u = ''; try { u = URL.createObjectURL(f); const b = await createImageBitmap(f); const img: ImageFile = { id: crypto.randomUUID(), file: f, url: u, name: f.name, w: b.width, h: b.height, size: f.size, type: f.type }; b.close(); return img } catch { if (u) URL.revokeObjectURL(u); return null } }))).filter((x): x is ImageFile => x !== null)
    setImgs(p => { const all = [...p, ...newImgs].slice(0, 20); [...p, ...newImgs].slice(20).forEach(i => URL.revokeObjectURL(i.url)); return all })
    if (!imagesRef.current.length) setActiveIdx(0)
  }, [])

  useEffect(() => { const h = (e: ClipboardEvent) => { const it = e.clipboardData?.items; if (!it) return; const fs: File[] = []; for (const x of Array.from(it)) if (x.type.startsWith('image/')) { const f = x.getAsFile(); if (f) fs.push(f) }; if (fs.length) { e.preventDefault(); addFiles(fs) } }; window.addEventListener('paste', h); return () => window.removeEventListener('paste', h) }, [addFiles])

  const up = (k: keyof BlurParams, v: any) => setParams(p => ({ ...p, [k]: v }))

  // Auto-render
  useEffect(() => {
    if (!active) return
    const tf = format === 'auto' ? active.type : format
    const key = `${active.id}|${JSON.stringify(params)}|${tf}|${quality}`
    if (key === lastKey.current) return; lastKey.current = key
    setProc(true); setErr(false); const gen = ++genRef.current; let cancelled = false
    const t = setTimeout(async () => {
      try { const r = await renderBlur(active, params, tf, quality); if (cancelled || gen !== genRef.current) return; const url = URL.createObjectURL(r.blob); r.url = url; setResults(p => { const m = new Map(p); const o = m.get(active.id); if (o?.url) URL.revokeObjectURL(o.url); m.set(active.id, r); return m }); setErr(false) } catch { if (!cancelled && gen === genRef.current) setErr(true) }
      if (!cancelled && gen === genRef.current) setProc(false)
    }, 300)
    return () => { cancelled = true; clearTimeout(t) }
  }, [active?.id, params, format, quality])

  const downloadOne = () => { if (!result || !result.blob.size) return; const ext = FORMATS.find(f => f.key === format)?.ext || (format === 'auto' ? (active!.type.split('/')[1] || 'png') : 'png'); saveAs(result.blob, `${active!.name.replace(/\.[^.]+$/, '')}_blurred.${ext}`) }
  const downloadAll = async () => {
    if (images.length === 1) return downloadOne()
    setProc(true); setProgress(`0/${images.length}`); const zip = new JSZip(); let done = 0
    const q = async (img: ImageFile) => { const tf = format === 'auto' ? img.type : format; const ext = format === 'auto' ? (img.type.split('/')[1] || 'png') : FORMATS.find(f => f.key === format)?.ext || 'png'; try { const r = await renderBlur(img, params, tf, quality); zip.file(`${img.name.replace(/\.[^.]+$/, '')}_blurred.${ext}`, r.blob) } catch {}; done++; setProgress(`${done}/${images.length}`) }
    const ws: Promise<void>[] = []; let cursor = 0
    for (let i = 0; i < Math.min(2, images.length); i++) { const w = async () => { while (cursor < images.length) await q(images[cursor++]) }; ws.push(w()) }
    await Promise.all(ws); saveAs(await zip.generateAsync({ type: 'blob' }), 'blurred_images.zip'); setProc(false); setProgress('')
  }
  const clearAll = () => { genRef.current++; images.forEach(i => URL.revokeObjectURL(i.url)); results.forEach(r => { if (r.url) URL.revokeObjectURL(r.url) }); setImgs([]); setResults(new Map()); setActiveIdx(0); setProc(false) }
  const removeImg = (id: string) => { const idx = images.findIndex(i => i.id === id); const img = images[idx]; if (img) URL.revokeObjectURL(img.url); setImgs(p => p.filter(i => i.id !== id)); setResults(p => { const m = new Map(p); const o = m.get(id); if (o?.url) URL.revokeObjectURL(o.url); m.delete(id); return m }); if (active?.id === id) setActiveIdx(Math.max(0, Math.min(idx, images.length - 2))) }

  const sidebar = (
    <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-3 p-4">
      {active && (
        <div className="bg-bg-subtle dark:bg-bg-raised rounded-xl p-2.5 text-[10px] text-secondary">
          <span className="font-medium text-primary">{active.name}</span> · {fmt(active.size)} · {active.w}×{active.h}
        </div>
      )}

      {/* Blur type */}
      <div>
        <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.blur.type')}</label>
        <div className="grid grid-cols-3 gap-1">
          {BLUR_TYPES.map(bt => (
            <button key={bt.key} onClick={() => up('type', bt.key)}
              className={cn("py-1.5 text-[10px] font-medium rounded-lg border transition-colors", params.type === bt.key ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{t(bt.labelKey)}</button>
          ))}
        </div>
      </div>

      {/* Parameters per type */}
      <div className="space-y-2">
        {/* Radius (gaussian, box, surface, tiltShift) */}
        {['gaussian','box','surface','tiltShift'].includes(params.type) && (
          <Param label={t('pages.blur.radius')} value={params.radius} min={0} max={50} step={0.5} onChange={v => up('radius', v)} />
        )}
        {/* Motion */}
        {params.type === 'motion' && (
          <>
            <Param label={t('pages.blur.distance')} value={params.distance} min={1} max={100} onChange={v => up('distance', v)} />
            <Param label={t('pages.blur.angle')} value={params.angle} min={0} max={360} onChange={v => up('angle', v)} />
          </>
        )}
        {/* Radial */}
        {params.type === 'radial' && (
          <>
            <div className="flex gap-1">
              {(['spin','zoom'] as const).map(tp => (
                <button key={tp} onClick={() => up('radialType', tp)}
                  className={cn("flex-1 py-1 text-[10px] rounded border", params.radialType === tp ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary")}>{t(`pages.blur.${tp}`)}</button>
              ))}
            </div>
            <Param label={t('pages.blur.amount')} value={params.amount} min={1} max={100} onChange={v => up('amount', v)} />
            <Param label={t('pages.blur.centerX')} value={params.centerX} min={0} max={100} onChange={v => up('centerX', v)} />
            <Param label={t('pages.blur.centerY')} value={params.centerY} min={0} max={100} onChange={v => up('centerY', v)} />
          </>
        )}
        {/* Surface */}
        {params.type === 'surface' && (
          <Param label={t('pages.blur.surfaceThreshold')} value={params.surfaceThreshold} min={0} max={100} onChange={v => up('surfaceThreshold', v)} />
        )}
        {/* Tilt-shift */}
        {params.type === 'tiltShift' && (
          <>
            <div className="flex gap-1">
              {(['linear','radial'] as const).map(tp => (
                <button key={tp} onClick={() => up('gradientType', tp)}
                  className={cn("flex-1 py-1 text-[10px] rounded border", params.gradientType === tp ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary")}>{t(`pages.blur.${tp}`)}</button>
              ))}
            </div>
            <Param label={t('pages.blur.clearStart')} value={params.clearStart} min={0} max={100} onChange={v => up('clearStart', v)} />
            <Param label={t('pages.blur.clearEnd')} value={params.clearEnd} min={0} max={100} onChange={v => up('clearEnd', v)} />
            <Param label={t('pages.blur.transition')} value={params.transition} min={1} max={50} onChange={v => up('transition', v)} />
          </>
        )}
      </div>

      {/* Output */}
      <div>
        <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.compress.outputFormat')}</label>
        <div className="grid grid-cols-2 gap-1">
          {FORMATS.map(f => (
            <button key={f.key} onClick={() => setFormat(f.key)}
              className={cn("py-1.5 text-[10px] font-semibold rounded-lg border transition-colors", format === f.key ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{t(f.lk)}</button>
          ))}
        </div>
        <div className="flex justify-between text-[10px] mt-1.5"><span className="text-tertiary">{t('pages.convert.quality')}</span><span className="text-blue font-bold">{quality}%</span></div>
        <input type="range" min="1" max="100" value={quality} onChange={e => setQuality(+e.target.value)} className="w-full accent-blue h-1" />
      </div>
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
      <div className="hidden md:flex flex-col w-[280px] lg:w-[320px] shrink-0 bg-white dark:bg-bg-surface border-r border-border-default z-10">
        <div className="px-4 py-3 border-b border-border-default shrink-0 flex items-center justify-between">
          <h2 className="text-sm font-bold text-primary">{t('tools.blurImage', 'Blur')}</h2>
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
      <div className="flex-1 flex flex-col bg-white dark:bg-bg-base overflow-hidden relative">
        {dragOver && <div className="absolute inset-0 z-50 bg-blue-muted/50 flex items-center justify-center pointer-events-none"><div className="bg-white dark:bg-bg-surface rounded-2xl shadow-xl px-8 py-6 flex flex-col items-center gap-3"><Upload size={36} className="text-blue" /><span className="text-sm font-bold">{t('pages.compress.dropHere')}</span></div></div>}
        {active ? (
          <div className="flex-1 flex flex-col min-h-[300px]">
            {/* Mobile Tool Header */}
            <div className="md:hidden px-3 py-2 border-b border-border-default flex items-center justify-between bg-white dark:bg-bg-surface shrink-0 z-10 shadow-sm">
              <h2 className="text-sm font-bold text-primary flex items-center gap-2">
                <Upload size={16} className="text-blue" />
                {t('tools.blurImage', 'Blur')}
              </h2>
              <button onClick={() => setShowArticle(true)} className="p-1.5 text-tertiary hover:text-blue transition-colors rounded-full bg-bg-muted"><HelpCircle size={15} /></button>
            </div>
            
            <div className="relative flex-1 flex flex-col min-h-0">
              {proc && <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 bg-white/90 backdrop-blur rounded-full shadow text-xs text-secondary flex items-center gap-2"><Zap size={12} className="text-blue animate-pulse" /> {progress || t('pages.compress.processing')}</div>}
              {err && <div className="absolute top-12 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 bg-red-50 dark:bg-red-900/20 rounded-full shadow text-xs text-red flex items-center gap-1.5"><AlertTriangle size={11} /> Error</div>}
              {result && (
                <button onClick={() => setCompare(!compare)} className={cn("absolute top-3 right-3 z-20 px-2.5 py-1.5 rounded-lg text-[10px] font-medium border transition-colors", compare ? "bg-blue-muted border-blue text-blue" : "bg-white/90 dark:bg-bg-surface/90 border-border-default text-secondary hover:text-primary")}><GitCompare size={12} className="inline mr-1" />{t('pages.compress.compare', 'Compare')}</button>
              )}
              <div className="flex-1 flex items-center justify-center p-4 gap-4 min-h-0">
                {compare && result ? (
                  <> <div className="flex-1 flex flex-col items-center gap-1 min-h-0"><span className="text-[10px] text-secondary">{t('pages.compress.original')}</span><img src={active.url} className="max-w-full max-h-full object-contain rounded-lg border min-h-0" alt="" /></div>
                    <div className="flex-1 flex flex-col items-center gap-1 min-h-0"><span className="text-[10px] text-green">{t('pages.blur.blurred', 'Blurred')}</span><img src={result.url} className="max-w-full max-h-full object-contain rounded-lg border min-h-0" alt="" /></div> </>
                ) : <img src={result?.url || active.url} className="max-w-full max-h-full object-contain min-h-0" alt="" />}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col items-center w-full">
            <div className="w-full max-w-4xl px-4 pt-12 pb-16 mx-auto flex flex-col items-center">
              <div onClick={() => fr.current?.click()} className="w-full border-2 border-dashed border-border-default hover:border-blue/50 rounded-3xl flex flex-col items-center justify-center py-16 px-8 cursor-pointer bg-white dark:bg-bg-surface shadow-sm hover:shadow-md mb-8 transition-all group">
                <Upload size={32} className="text-blue mb-4 group-hover:-translate-y-1 transition-transform" />
                <h3 className="text-xl font-bold text-primary mb-2">{t('pages.blur.empty.title', 'Image Blur')}</h3>
                <p className="text-sm text-tertiary text-center">{t('pages.blur.empty.desc', 'Drag your images here to apply professional blur effects')}</p>
              </div>
              <ToolArticleBody toolKey="blur" />
            </div>
          </div>
        )}
      </div>
      {active && (
        <div className="md:hidden flex flex-col bg-white dark:bg-bg-surface border-t border-border-default shrink-0 max-h-[45vh]">
          {images.length > 1 && (<div className="border-b border-border-default overflow-x-auto scrollbar-hide shrink-0"><div className="flex gap-1.5 p-2">{images.map((img, i) => (<div key={img.id} onClick={() => setActiveIdx(i)} className={cn("shrink-0 w-10 h-10 rounded-lg overflow-visible border-2 cursor-pointer", i === activeIdx ? "border-blue" : "border-transparent opacity-60")}><img src={img.url} className="w-full h-full object-cover" alt="" /></div>))}</div></div>)}
          {sidebar}
          {sidebarFooter}
        </div>
      )}
    </div>
    {showArticle && <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="blur" />}
    </>
  )
}

function Param({ label, value, min, max, step = 1, onChange }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="flex justify-between text-[10px] mb-0.5"><span className="text-tertiary">{label}</span><span className="text-blue font-bold">{value}</span></div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(+e.target.value)} className="w-full accent-blue h-1" />
    </div>
  )
}
