"use client";

import { useState, useRef, useCallback, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Upload, Download, X, Trash2, Archive, ChevronDown, ChevronRight, Undo, Redo, RefreshCw, Palette, Sun, Zap, AlertTriangle, HelpCircle } from "lucide-react"
import { cn } from "@/utils"
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog"
import { saveAs } from "file-saver"
import JSZip from "jszip"

interface ImageFile { id: string; file: File; url: string; name: string; w: number; h: number; size: number; type: string }
interface AdjustState { brightness: number; contrast: number; saturation: number; exposure: number; gamma: number; vibrance: number; temperature: number; tint: number; hue: number; highlights: number; shadows: number }
type OutputFormat = 'auto' | 'image/jpeg' | 'image/png' | 'image/webp'

const D: AdjustState = { brightness: 0, contrast: 0, saturation: 0, exposure: 0, gamma: 0, vibrance: 0, temperature: 0, tint: 0, hue: 0, highlights: 0, shadows: 0 }

const PRESETS: { nk: string; v: Partial<AdjustState> }[] = [
  { nk: 'pages.colorAdjust.presetNatural', v: { contrast: 10, saturation: 5, vibrance: 10 } },
  { nk: 'pages.colorAdjust.presetWarm', v: { temperature: 30, vibrance: 15 } },
  { nk: 'pages.colorAdjust.presetCool', v: { temperature: -30, saturation: -5 } },
  { nk: 'pages.colorAdjust.presetBold', v: { contrast: 40, saturation: 30, vibrance: 20 } },
  { nk: 'pages.colorAdjust.presetSoft', v: { contrast: -20, saturation: -15, brightness: 10 } },
  { nk: 'pages.colorAdjust.presetCinema', v: { contrast: 25, saturation: -10, temperature: -5, vibrance: 15 } },
]

const FORMATS: { key: OutputFormat; lk: string; ext: string }[] = [
  { key: 'auto', lk: 'pages.compress.formatAuto', ext: '' },
  { key: 'image/webp', lk: 'pages.compress.formatWebP', ext: 'webp' },
  { key: 'image/jpeg', lk: 'pages.compress.formatJPEG', ext: 'jpg' },
  { key: 'image/png', lk: 'pages.compress.formatPNG', ext: 'png' },
]
const ME: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
const ge = (f: OutputFormat, t: string) => f === 'auto' ? (ME[t] || 'png') : (FORMATS.find(x => x.key === f)?.ext || 'img')
const fm = (b: number) => b > 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b > 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`
const stripExt = (n: string) => { const i = n.lastIndexOf('.'); return i > 0 ? n.substring(0, i) : n }

function adjustImageData(src: ImageData, s: AdjustState): ImageData {
  const w = src.width, h = src.height, dst = new Uint8ClampedArray(src.data)
  for (let i = 0; i < dst.length; i += 4) {
    let r = dst[i], g = dst[i + 1], b = dst[i + 2]
    r += s.brightness * 2.55; g += s.brightness * 2.55; b += s.brightness * 2.55
    const cf = (s.contrast + 100) / 100; r = (r - 128) * cf + 128; g = (g - 128) * cf + 128; b = (b - 128) * cf + 128
    const ev = Math.pow(2, s.exposure / 100); r *= ev; g *= ev; b *= ev
    const gray = 0.299 * r + 0.587 * g + 0.114 * b; const sv = 1 + s.saturation / 100
    r = gray + (r - gray) * sv; g = gray + (g - gray) * sv; b = gray + (b - gray) * sv
    const maxC = Math.max(r, g, b); const avg = (r + g + b) / 3; const va = 1 + s.vibrance / 100 * ((maxC - avg) / 255)
    r = avg + (r - avg) * va; g = avg + (g - avg) * va; b = avg + (b - avg) * va
    r += s.temperature * 0.3; b -= s.temperature * 0.3; g += s.tint * 0.3
    if (s.hue !== 0) {
      const ha = (s.hue * Math.PI) / 180; const cosH = Math.cos(ha), sinH = Math.sin(ha)
      const rr = r * (0.299 + 0.701 * cosH + 0.168 * sinH) + g * (0.587 - 0.587 * cosH + 0.330 * sinH) + b * (0.114 - 0.114 * cosH - 0.497 * sinH)
      const gg = r * (0.299 - 0.299 * cosH - 0.328 * sinH) + g * (0.587 + 0.413 * cosH + 0.035 * sinH) + b * (0.114 - 0.114 * cosH + 0.292 * sinH)
      const bb = r * (0.299 - 0.300 * cosH + 1.250 * sinH) + g * (0.587 - 0.588 * cosH - 1.050 * sinH) + b * (0.114 + 0.886 * cosH - 0.203 * sinH)
      r = rr; g = gg; b = bb
    }
    const lum = 0.299 * r + 0.587 * g + 0.114 * b
    if (s.highlights !== 0) { const hf = 1 + s.highlights / 100 * (lum > 128 ? 1 : 0); r *= hf; g *= hf; b *= hf }
    if (s.shadows !== 0) { const sf = 1 + s.shadows / 100 * (lum < 128 ? 1 : 0); r *= sf; g *= sf; b *= sf }
    if (s.gamma !== 0) { const gv = 1 / (1 + s.gamma / 100); r = Math.pow(r / 255, gv) * 255; g = Math.pow(g / 255, gv) * 255; b = Math.pow(b / 255, gv) * 255 }
    dst[i] = Math.max(0, Math.min(255, r)); dst[i + 1] = Math.max(0, Math.min(255, g)); dst[i + 2] = Math.max(0, Math.min(255, b))
  }
  return new ImageData(dst, w, h)
}

const hasOffscreen = typeof OffscreenCanvas !== 'undefined'
async function renderAdjusted(img: ImageFile, s: AdjustState, fmtStr: string, quality: number): Promise<{ blob: Blob; url: string }> {
  const bmp = await createImageBitmap(img.file); const w = bmp.width, h = bmp.height
  const c: any = hasOffscreen ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h })
  const ctx = c.getContext('2d')!; ctx.drawImage(bmp, 0, 0); bmp.close()
  const src = ctx.getImageData(0, 0, w, h); const result = adjustImageData(src, s); ctx.putImageData(result, 0, 0)
  const q = fmtStr === 'image/png' ? undefined : quality / 100
  const blob: Blob = await (hasOffscreen ? c.convertToBlob({ type: fmtStr, quality: q }) : new Promise(r => (c as HTMLCanvasElement).toBlob(b => r(b!), fmtStr, q)))
  return { blob: blob || new Blob(), url: URL.createObjectURL(blob) }
}

export default function ColorAdjustPage() {
  const { t } = useTranslation()
  const fr = useRef<HTMLInputElement>(null)
  const [imgs, setImgs] = useState<ImageFile[]>([]); const [ai, setAi] = useState(0)
  const [fmt, setFmt] = useState<OutputFormat>('auto')
  const [res, setRes] = useState<{ blob: Blob; url: string; size: number } | null>(null)
  const [proc, setProc] = useState(false); const [err, setErr] = useState(false)
  const [quality, setQuality] = useState(92)
  const [hist, setHist] = useState<AdjustState[]>([D]); const [hi, setHi] = useState(0)
  const [dr, setDr] = useState(false); const dragging = useRef(false)
  const [open, setOpen] = useState<Set<string>>(new Set(['light']))
  const [showArticle, setShowArticle] = useState(false)
  const genRef = useRef(0); const lastKey = useRef('')

  const active = imgs[ai]; const cs = hist[hi] || D
  // Merge rapid slider changes: replace last entry during drag, push new entry on release
  const ps = (s: AdjustState) => {
    if (dragging.current) setHist(p => { const a = [...p]; a[a.length - 1] = s; return a })
    else setHist(p => [...p.slice(0, hi + 1), s])
    setHi(p => dragging.current ? p : p + 1)
  }
  const un = () => { if (hi > 0) setHi(hi - 1) }
  const re = () => { if (hi < hist.length - 1) setHi(hi + 1) }
  const rst = () => ps(D)
  const tg = (k: string) => setOpen(p => { const s = new Set(p); s.has(k) ? s.delete(k) : s.add(k); return s })

  const imagesRef = useRef(imgs); imagesRef.current = imgs

  const af = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files).filter(f => f.type.startsWith('image/')).slice(0, 20)
    const ni = (await Promise.all(arr.map(async f => { let u = ''; try { u = URL.createObjectURL(f); const b = await createImageBitmap(f); const img: ImageFile = { id: crypto.randomUUID(), file: f, url: u, name: f.name, w: b.width, h: b.height, size: f.size, type: f.type }; b.close(); return img } catch { if (u) URL.revokeObjectURL(u); return null } }))).filter((x): x is ImageFile => x !== null)
    setImgs(p => { const a = [...p, ...ni].slice(0, 20); [...p, ...ni].slice(20).forEach(i => URL.revokeObjectURL(i.url)); return a })
    if (!imagesRef.current.length) setAi(0)
  }, [])

  useEffect(() => { return () => { imgs.forEach(i => URL.revokeObjectURL(i.url)); if (res) URL.revokeObjectURL(res.url) } }, [])
  useEffect(() => { const h = (e: ClipboardEvent) => { const it = e.clipboardData?.items; if (!it) return; const fs: File[] = []; for (const i of Array.from(it)) if (i.type.startsWith('image/')) { const f = i.getAsFile(); if (f) fs.push(f) }; if (fs.length) { e.preventDefault(); af(fs) } }; window.addEventListener('paste', h); return () => window.removeEventListener('paste', h) }, [af])

  useEffect(() => {
    if (!active) return
    const tf = fmt === 'auto' ? active.type : fmt
    const key = active.id + '|' + JSON.stringify(cs) + '|' + tf + '|' + quality
    if (key === lastKey.current) return; lastKey.current = key
    setProc(true); setErr(false); const gen = ++genRef.current; let cancelled = false
    const t = setTimeout(async () => {
      try { const r = await renderAdjusted(active, cs, tf, quality); if (cancelled || gen !== genRef.current) return; if (res) URL.revokeObjectURL(res.url); setRes({ ...r, size: r.blob.size }); setErr(false) } catch { if (!cancelled && gen === genRef.current) setErr(true) }
      if (!cancelled && gen === genRef.current) setProc(false)
    }, 250)
    return () => { cancelled = true; clearTimeout(t) }
  }, [active?.id, cs, fmt, quality])

  const downloadOne = () => { if (!res || !active) return; saveAs(res.blob, stripExt(active.name) + '_adjusted.' + ge(fmt, active.type)) }
  const downloadAll = async () => {
    if (imgs.length === 1) return downloadOne()
    setProc(true); const zip = new JSZip(); let done = 0; const total = imgs.length
    const workers: Promise<void>[] = []; let cursor = 0
    const q = async (img: ImageFile) => { const tf = fmt === 'auto' ? img.type : fmt; try { const r = await renderAdjusted(img, cs, tf, quality); zip.file(stripExt(img.name) + '_adjusted.' + ge(fmt, img.type), r.blob) } catch {}; done++ }
    for (let i = 0; i < Math.min(2, total); i++) { const w = async () => { while (cursor < total) await q(imgs[cursor++]) }; workers.push(w()) }
    await Promise.all(workers); saveAs(await zip.generateAsync({ type: 'blob' }), 'adjusted_images.zip'); setProc(false)
  }
  const cl = () => { genRef.current++; imgs.forEach(i => URL.revokeObjectURL(i.url)); if (res) URL.revokeObjectURL(res.url); setImgs([]); setRes(null); setAi(0); setHist([D]); setHi(0) }
  const rm = (id: string) => { const idx = imgs.findIndex(i => i.id === id); const img = imgs[idx]; if (img) URL.revokeObjectURL(img.url); setImgs(p => p.filter(i => i.id !== id)); if (active?.id === id) setAi(Math.max(0, Math.min(idx, imgs.length - 2))) }

  const Sl = ({ label, k, min, max, step = 1, unit = '' }: { label: string; k: keyof AdjustState; min: number; max: number; step?: number; unit?: string }) => (
    <div className="mb-1.5">
      <div className="flex justify-between text-[10px] mb-0.5"><span className="text-tertiary">{label}</span><span className="font-bold text-blue">{cs[k]}{unit}</span></div>
      <input type="range" min={min} max={max} step={step} value={cs[k]}
        onMouseDown={() => { dragging.current = true }}
        onMouseUp={() => { dragging.current = false }}
        onTouchStart={() => { dragging.current = true }}
        onTouchEnd={() => { dragging.current = false }}
        onChange={e => ps({ ...cs, [k]: +e.target.value })} className="w-full accent-blue h-1" />
    </div>
  )

  const Sec = ({ k, icon, label, children }: { k: string; icon: React.ReactNode; label: string; children: React.ReactNode }) => (
    <div>
      <button onClick={() => tg(k)} className="w-full flex items-center justify-between py-1.5 text-[11px] font-bold text-secondary uppercase tracking-wider">
        <span className="flex items-center gap-1.5">{icon} {label}</span>
        {open.has(k) ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
      </button>
      {open.has(k) && <div className="pb-2">{children}</div>}
    </div>
  )

  const sb = (
    <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-2.5 p-4">
      {active && (
        <div className="bg-bg-subtle dark:bg-bg-raised rounded-xl p-2.5 text-[10px] text-secondary space-y-0.5">
          <span className="font-medium text-primary block truncate">{active.name}</span>
          <span>{fm(active.size)} · {active.w}×{active.h}</span>
        </div>
      )}
      <div className="flex gap-1">
        <button onClick={un} disabled={hi === 0} className="flex-1 py-1.5 text-[10px] font-medium bg-white dark:bg-bg-surface border border-border-default rounded-lg disabled:opacity-30 flex items-center justify-center gap-1"><Undo size={10} />{t('pages.transform.undo')}</button>
        <button onClick={re} disabled={hi >= hist.length - 1} className="flex-1 py-1.5 text-[10px] font-medium bg-white dark:bg-bg-surface border border-border-default rounded-lg disabled:opacity-30 flex items-center justify-center gap-1"><Redo size={10} />{t('pages.transform.redo')}</button>
        <button onClick={rst} className="flex-1 py-1.5 text-[10px] font-medium bg-white dark:bg-bg-surface border border-border-default rounded-lg text-secondary hover:text-primary flex items-center justify-center gap-1"><RefreshCw size={10} />{t('pages.compress.reset')}</button>
      </div>
      <div className="flex flex-wrap gap-1">
        {PRESETS.map(p => <button key={p.nk} onClick={() => ps({ ...D, ...p.v })} className="px-2 py-1 text-[10px] font-medium bg-white dark:bg-bg-surface border border-border-default rounded-lg text-secondary hover:text-primary hover:border-blue/50 transition-colors">{t(p.nk)}</button>)}
      </div>
      <Sec k="light" icon={<Sun size={12} className="text-blue" />} label={t('pages.colorAdjust.light')}>
        <Sl label={t('pages.colorAdjust.brightness')} k="brightness" min={-100} max={100} unit="%" />
        <Sl label={t('pages.colorAdjust.contrast')} k="contrast" min={-100} max={100} unit="%" />
        <Sl label={t('pages.colorAdjust.exposure')} k="exposure" min={-100} max={100} unit="%" />
        <Sl label={t('pages.colorAdjust.highlights')} k="highlights" min={-100} max={100} unit="%" />
        <Sl label={t('pages.colorAdjust.shadows')} k="shadows" min={-100} max={100} unit="%" />
        <Sl label={t('pages.colorAdjust.gamma')} k="gamma" min={-100} max={100} unit="%" />
      </Sec>
      <Sec k="color" icon={<Palette size={12} className="text-blue" />} label={t('pages.colorAdjust.color')}>
        <Sl label={t('pages.colorAdjust.saturation')} k="saturation" min={-100} max={100} unit="%" />
        <Sl label={t('pages.colorAdjust.vibrance')} k="vibrance" min={-100} max={100} unit="%" />
        <Sl label={t('pages.colorAdjust.temperature')} k="temperature" min={-100} max={100} />
        <Sl label={t('pages.colorAdjust.tint')} k="tint" min={-100} max={100} />
        <Sl label={t('pages.colorAdjust.hue')} k="hue" min={-180} max={180} unit="°" />
      </Sec>
      <div>
        <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.convert.quality')}</label>
        <div className="flex items-center gap-2">
          <input type="range" min="1" max="100" value={quality} onChange={e => setQuality(+e.target.value)} className="flex-1 accent-blue h-1" />
          <span className="text-[11px] font-bold text-blue w-8 text-right">{quality}%</span>
        </div>
      </div>
      <div>
        <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.compress.outputFormat')}</label>
        <div className="grid grid-cols-2 gap-1">
          {FORMATS.map(f => <button key={f.key} onClick={() => setFmt(f.key)} className={cn("py-1.5 text-[10px] font-semibold rounded-lg border transition-colors", fmt === f.key ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{t(f.lk)}</button>)}
        </div>
      </div>
    </div>
  )

  const sidebarFooter = (
    <div className="p-3 md:p-4 border-t border-border-default bg-white dark:bg-bg-surface shrink-0 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
      <div className="flex gap-2">
        <button onClick={downloadOne} disabled={!res} className="flex-1 py-2.5 bg-blue hover:opacity-90 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-sm flex items-center justify-center gap-1.5 transition-all"><Download size={14} />{t('pages.compress.download')}</button>
        {imgs.length > 1 && <button onClick={downloadAll} disabled={proc} className="flex-1 py-2.5 border border-border-default hover:bg-bg-subtle text-secondary font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors"><Archive size={14} />{t('pages.compress.downloadAll')}</button>}
        <button onClick={cl} className="py-2.5 px-3 border border-border-default hover:bg-bg-subtle text-secondary rounded-xl flex items-center justify-center gap-1 transition-colors shrink-0"><Trash2 size={14} /></button>
      </div>
    </div>
  )

  return (
    <>
    <div className="flex-1 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden" onDragOver={e => { e.preventDefault(); setDr(true) }} onDragLeave={() => setDr(false)} onDrop={e => { e.preventDefault(); setDr(false); af(e.dataTransfer.files) }}>
      <input type="file" ref={fr} className="hidden" accept="image/*" multiple onChange={e => { if (e.target.files?.length) { af(e.target.files); e.target.value = '' } }} />
      <div className="hidden md:flex flex-col w-[280px] lg:w-[320px] shrink-0 bg-white dark:bg-bg-surface border-r border-border-default z-10">
        <div className="px-4 py-3 border-b border-border-default shrink-0 flex items-center justify-between"><h2 className="text-sm font-bold text-primary flex items-center gap-2"><Palette size={16} className="text-blue" />{t('tools.adjustImage', 'Color Adjust')}</h2><div className="flex items-center gap-2"><button onClick={() => setShowArticle(true)} className="p-1 text-tertiary hover:text-blue"><HelpCircle size={15} /></button><span className="text-[10px] text-tertiary">{imgs.length} {t('pages.compress.images', 'files')}</span></div></div>
        {imgs.length > 1 && (
          <div className="border-b border-border-default overflow-x-auto scrollbar-hide shrink-0">
            <div className="flex gap-1.5 p-2">
              {imgs.map((img, i) => (
                <div key={img.id} onClick={() => setAi(i)} className={cn("shrink-0 w-12 h-12 rounded-lg overflow-visible border-2 transition-all relative cursor-pointer", i === ai ? "border-blue ring-1 ring-blue" : "border-transparent opacity-60 hover:opacity-100")}>
                  <img src={img.url} className="w-full h-full object-cover rounded-lg" alt="" />
                  <button onClick={e => { e.stopPropagation(); rm(img.id) }} className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow z-10"><X size={10} /></button>
                </div>
              ))}
            </div>
          </div>
        )}
        {sb}
        {active && sidebarFooter}
      </div>
      <div className="flex-1 flex flex-col bg-white dark:bg-bg-base overflow-hidden relative">
        {dr && <div className="absolute inset-0 z-50 bg-blue-muted/50 flex items-center justify-center pointer-events-none"><div className="bg-white dark:bg-bg-surface rounded-2xl shadow-xl px-8 py-6 flex flex-col items-center gap-3"><Upload size={36} className="text-blue" /><span className="text-sm font-bold">{t('pages.compress.dropHere')}</span></div></div>}
        {active ? (
          <div className="flex-1 flex flex-col min-h-[300px]">
            {/* Mobile Tool Header */}
            <div className="md:hidden px-3 py-2 border-b border-border-default flex items-center justify-between bg-white dark:bg-bg-surface shrink-0 z-10 shadow-sm">
              <h2 className="text-sm font-bold text-primary flex items-center gap-2">
                <Palette size={16} className="text-blue" />
                {t('tools.adjustImage', 'Color Adjust')}
              </h2>
              <button onClick={() => setShowArticle(true)} className="p-1.5 text-tertiary hover:text-blue transition-colors rounded-full bg-bg-muted"><HelpCircle size={15} /></button>
            </div>

            <div className="relative flex-1 flex flex-col min-h-0">
              {proc && <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 bg-white/90 backdrop-blur rounded-full shadow text-xs text-secondary flex items-center gap-2"><Zap size={12} className="text-blue animate-pulse" /> {t('pages.compress.processing')}</div>}
              {err && <div className="absolute top-12 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 bg-red-50 dark:bg-red-900/20 rounded-full shadow text-xs text-red flex items-center gap-1.5"><AlertTriangle size={11} /> Error</div>}
              <div className="flex-1 flex items-center justify-center p-4 min-h-0">
                <img src={res?.url || active.url} className="max-w-full max-h-full object-contain min-h-0" alt="" />
              </div>
              {imgs.length > 1 && (
                <div className="flex items-center gap-2 px-4 py-1.5 bg-white/80 dark:bg-black/50 backdrop-blur border-t border-border-default text-[10px] text-secondary">
                  <span>{imgs.length} {t('pages.compress.images', 'files')}</span>
                  <button onClick={downloadAll} disabled={proc} className="ml-auto text-blue font-medium hover:underline text-[10px]">{t('pages.compress.downloadAll')}</button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col items-center w-full">
            <div className="w-full max-w-4xl px-4 pt-12 pb-16 mx-auto flex flex-col items-center">
              <div onClick={() => fr.current?.click()} className="w-full border-2 border-dashed border-border-default hover:border-blue/50 rounded-3xl flex flex-col items-center justify-center py-16 px-8 cursor-pointer bg-white dark:bg-bg-surface shadow-sm hover:shadow-md mb-8 transition-all group">
                <Palette size={32} className="text-blue mb-4 group-hover:-translate-y-1 transition-transform" />
                <h3 className="text-xl font-bold text-primary mb-2">{t('pages.colorAdjust.empty.title', 'Color Adjust')}</h3>
                <p className="text-sm text-tertiary text-center">{t('pages.colorAdjust.empty.desc', 'Drag your images here to start professional color grading')}</p>
              </div>
              <ToolArticleBody toolKey="colorAdjust" />
            </div>
          </div>
        )}
      </div>
      {active && (
        <div className="md:hidden flex flex-col bg-white dark:bg-bg-surface border-t border-border-default shrink-0 max-h-[45vh]">
          {imgs.length > 1 && <div className="border-b border-border-default overflow-x-auto scrollbar-hide shrink-0"><div className="flex gap-1.5 p-2">{imgs.map((img, i) => <div key={img.id} onClick={() => setAi(i)} className={cn("shrink-0 w-10 h-10 rounded-lg overflow-visible border-2 cursor-pointer", i === ai ? "border-blue" : "border-transparent opacity-60")}><img src={img.url} className="w-full h-full object-cover" alt="" /></div>)}</div></div>}
          {sb}
          {sidebarFooter}
        </div>
      )}
    </div>
    {showArticle && <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="colorAdjust" />}
    </>
  )
}
