import { useState, useRef, useCallback, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Upload, Download, X, Trash2, Info, Archive, ChevronDown, ChevronRight, Undo, Redo, RefreshCw, Palette, Sun } from "lucide-react"
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider"
import { cn } from "@/utils"
import { saveAs } from "file-saver"
import JSZip from "jszip"

interface ImageFile { id: string; file: File; url: string; name: string; w: number; h: number; size: number; type: string }
type OutputFormat = 'auto' | 'image/jpeg' | 'image/png' | 'image/webp' | 'image/avif'

interface AdjustState { brightness: number; contrast: number; saturation: number; exposure: number; gamma: number; vibrance: number; temperature: number; tint: number; hue: number; red: number; green: number; blue: number; highlights: number; shadows: number }
const D: AdjustState = { brightness: 0, contrast: 0, saturation: 0, exposure: 0, gamma: 0, vibrance: 0, temperature: 0, tint: 0, hue: 0, red: 0, green: 0, blue: 0, highlights: 0, shadows: 0 }

const PRESETS: { nk: string; v: Partial<AdjustState> }[] = [
  { nk: 'pages.colorAdjust.presetNatural', v: { contrast: 10, saturation: 5, vibrance: 10 } }, { nk: 'pages.colorAdjust.presetWarm', v: { temperature: 30, vibrance: 15 } }, { nk: 'pages.colorAdjust.presetCool', v: { temperature: -30, saturation: -5 } },
  { nk: 'pages.colorAdjust.presetBold', v: { contrast: 40, saturation: 30, vibrance: 20 } }, { nk: 'pages.colorAdjust.presetSoft', v: { contrast: -20, saturation: -15, brightness: 10 } }, { nk: 'pages.colorAdjust.presetCinema', v: { contrast: 25, saturation: -10, temperature: -5, vibrance: 15 } },
]
const FORMATS: { key: OutputFormat; lk: string; ext: string }[] = [
  { key: 'auto', lk: 'pages.compress.formatAuto', ext: '' }, { key: 'image/webp', lk: 'pages.compress.formatWebP', ext: 'webp' }, { key: 'image/jpeg', lk: 'pages.compress.formatJPEG', ext: 'jpg' }, { key: 'image/png', lk: 'pages.compress.formatPNG', ext: 'png' },
]
const ME: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' }
const ge = (f: OutputFormat, t: string) => f === 'auto' ? (ME[t] || 'png') : (FORMATS.find(x => x.key === f)?.ext || 'img')
const fm = (b: number) => b > 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b > 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`

const w = new Worker(new URL('@/workers/recolor.worker.ts', import.meta.url), { type: 'module' })


export default function ColorAdjustPage() {
  const { t } = useTranslation()
  const fr = useRef<HTMLInputElement>(null)
  const [_adj, setAdj] = useState<AdjustState>(D)
  const [imgs, setImgs] = useState<ImageFile[]>([]); const [ai, setAi] = useState(0)
  const [fmt, setFmt] = useState<OutputFormat>('auto')
  const [res, setRes] = useState<{ blob: Blob; url: string; size: number } | null>(null)
  const [proc, setProc] = useState(false)
  const [hist, setHist] = useState<AdjustState[]>([D]); const [hi, setHi] = useState(0)
  const [dr, setDr] = useState(false)
  const [open, setOpen] = useState<Set<string>>(new Set(['light', 'color']))

  const active = imgs[ai]; const cs = hist[hi] || D
  const ps = (s: AdjustState) => { setHist(p => [...p.slice(0, hi + 1), s]); setHi(p => p + 1); setAdj(s) }
  const un = () => { if (hi > 0) { setHi(hi - 1); setAdj(hist[hi - 1]) } }
  const re = () => { if (hi < hist.length - 1) { setHi(hi + 1); setAdj(hist[hi + 1]) } }
  const rst = () => ps(D)
  const tg = (k: string) => setOpen(p => { const s = new Set(p); s.has(k) ? s.delete(k) : s.add(k); return s })

  const af = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files).filter(f => f.type.startsWith('image/')).slice(0, 50)
    const ni = await Promise.all(arr.map(async f => { const u = URL.createObjectURL(f); const b = await createImageBitmap(f); const img: ImageFile = { id: crypto.randomUUID(), file: f, url: u, name: f.name, w: b.width, h: b.height, size: f.size, type: f.type }; b.close(); return img }))
    setImgs(p => { const a = [...p, ...ni].slice(0, 50); return a }); if (!imgs.length) setAi(0)
  }, [])
  useEffect(() => { const h = (e: ClipboardEvent) => { const it = e.clipboardData?.items; if (!it) return; const fs: File[] = []; for (const i of Array.from(it)) if (i.type.startsWith('image/')) { const f = i.getAsFile(); if (f) fs.push(f) }; if (fs.length) { e.preventDefault(); af(fs) } }; window.addEventListener('paste', h); return () => window.removeEventListener('paste', h) }, [af])

  useEffect(() => {
    if (!active) return; setProc(true); const c = document.createElement('canvas'); const ctx = c.getContext('2d')!; const img = new Image(); img.src = active.url
    img.onload = () => { c.width = img.width; c.height = img.height; ctx.drawImage(img, 0, 0); const id = ctx.getImageData(0, 0, img.width, img.height); const t = setTimeout(() => { w.postMessage({ imageData: id, params: cs }); w.onmessage = (e) => { ctx.putImageData(e.data, 0, 0); const of = fmt === 'auto' ? active.type : fmt; c.toBlob(b => { if (b) { const u = URL.createObjectURL(b); if (res) URL.revokeObjectURL(res.url); setRes({ blob: b, url: u, size: b.size }); setProc(false) } }, of, 0.92) } }, 80); return () => clearTimeout(t) }
  }, [active?.id, cs, fmt])

  const compressAll = async () => {
    const rs: { img: ImageFile; blob: Blob }[] = []
    for (const img of imgs) {
      const c = document.createElement('canvas'); const ctx = c.getContext('2d')!; const i = new Image(); i.src = img.url
      await new Promise<void>(resolve => {
        i.onload = () => {
          c.width = i.width; c.height = i.height; ctx.drawImage(i, 0, 0)
          const imageData = ctx.getImageData(0, 0, i.width, i.height)
          w.postMessage({ imageData, params: cs })
          w.onmessage = (ev) => {
            ctx.putImageData(ev.data, 0, 0)
            const targetFormat = fmt === 'auto' ? img.type : fmt
            c.toBlob(b => { if (b) { rs.push({ img, blob: b }); resolve() } }, targetFormat, 0.92)
          }
        }
      })
    }
    return rs
  }
  const downloadOne = () => { if (!res || !active) return; saveAs(res.blob, `${active.name.replace(/\.[^.]+$/, '')}_adjusted.${ge(fmt, active.type)}`) }
  const downloadAll = async () => {
    if (imgs.length === 1) { downloadOne(); return }
    const zip = new JSZip(); const all = await compressAll()
    all.forEach(r => zip.file(`${r.img.name.replace(/\.[^.]+$/, '')}_adjusted.${ge(fmt, r.img.type)}`, r.blob))
    saveAs(await zip.generateAsync({ type: 'blob' }), 'adjusted_images.zip')
  }
  const cl = () => { imgs.forEach(i => URL.revokeObjectURL(i.url)); if (res) URL.revokeObjectURL(res.url); setImgs([]); setRes(null); setAi(0) }
  const rm = (id: string) => { const idx = imgs.findIndex(i => i.id === id); const img = imgs[idx]; if (img) URL.revokeObjectURL(img.url); setImgs(p => p.filter(i => i.id !== id)); if (active?.id === id) setAi(Math.min(idx, imgs.length - 2)) }

  const sl = (l: string, k: keyof AdjustState, min: number, max: number, st = 1, u = '') => (
    <div className="mb-2.5"><div className="flex justify-between text-[11px] mb-1"><span className="text-secondary">{l}</span><span className="font-bold text-blue">{cs[k]}{u}</span></div><input type="range" min={min} max={max} step={st} value={cs[k]} onChange={e => ps({ ...cs, [k]: +e.target.value })} className="w-full accent-blue h-1 bg-bg-muted rounded-full" /></div>
  )
  const sec = (k: string, icon: any, label: string, ch: any) => { const o = open.has(k); return <div className="border border-border-default rounded-xl overflow-hidden"><button onClick={() => tg(k)} className="w-full flex items-center justify-between px-3 py-2.5 bg-bg-subtle/50 hover:bg-bg-subtle transition-colors"><span className="flex items-center gap-2 text-[12px] font-bold text-primary">{icon} {label}</span>{o ? <ChevronDown size={14} className="text-tertiary" /> : <ChevronRight size={14} className="text-tertiary" />}</button>{o && <div className="p-3 pt-2">{ch}</div>}</div> }

  const sb = (
    <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-2.5 p-4">
      {active && <div className="bg-bg-subtle dark:bg-bg-raised rounded-xl p-3 space-y-1.5"><h4 className="text-[11px] font-bold text-primary mb-1 flex items-center gap-1.5"><Info size={12} /> {t('pages.compress.info')}</h4><div className="flex justify-between text-[11px]"><span className="text-secondary">{t('pages.convert.labelFormat')}</span><span className="font-semibold text-primary">{active.type.split('/')[1]?.toUpperCase()}</span></div><div className="flex justify-between text-[11px]"><span className="text-secondary">{t('pages.convert.labelSize')}</span><span className="font-semibold text-primary">{fm(active.size)}</span></div><div className="flex justify-between text-[11px]"><span className="text-secondary">{t('pages.convert.labelResolution')}</span><span className="font-semibold text-primary">{active.w} × {active.h}</span></div></div>}
      <div className="flex gap-1"><button onClick={un} disabled={hi===0} className="flex-1 py-1.5 text-[10px] font-medium bg-white dark:bg-bg-surface border border-border-default rounded-lg disabled:opacity-30 flex items-center justify-center gap-1"><Undo size={10} /> {t('pages.transform.undo')}</button><button onClick={re} disabled={hi>=hist.length-1} className="flex-1 py-1.5 text-[10px] font-medium bg-white dark:bg-bg-surface border border-border-default rounded-lg disabled:opacity-30 flex items-center justify-center gap-1"><Redo size={10} /> {t('pages.transform.redo')}</button><button onClick={rst} className="flex-1 py-1.5 text-[10px] font-medium bg-white dark:bg-bg-surface border border-border-default rounded-lg text-secondary hover:text-primary flex items-center justify-center gap-1"><RefreshCw size={10} /> {t('pages.compress.reset')}</button></div>
      <div className="flex flex-wrap gap-1">{PRESETS.map(p => <button key={p.nk} onClick={() => ps({ ...D, ...p.v })} className="px-2 py-1 text-[10px] font-medium bg-white dark:bg-bg-surface border border-border-default rounded-lg text-secondary hover:text-primary hover:border-blue/50 transition-colors">{t(p.nk)}</button>)}</div>
      {sec('light', <Sun size={13} className="text-blue" />, t('pages.colorAdjust.light'), <>{sl(t('pages.colorAdjust.brightness'),'brightness',-100,100,1,'%')}{sl(t('pages.colorAdjust.contrast'),'contrast',-100,100,1,'%')}{sl(t('pages.colorAdjust.exposure'),'exposure',-100,100,1,'%')}{sl(t('pages.colorAdjust.shadows'),'shadows',-100,100,1,'%')}{sl(t('pages.colorAdjust.highlights'),'highlights',-100,100,1,'%')}{sl(t('pages.colorAdjust.gamma'),'gamma',-100,100,1,'%')}</>)}
      {sec('color', <Palette size={13} className="text-blue" />, t('pages.colorAdjust.color'), <>{sl(t('pages.colorAdjust.saturation'),'saturation',-100,100,1,'%')}{sl(t('pages.colorAdjust.vibrance'),'vibrance',-100,100,1,'%')}{sl(t('pages.colorAdjust.temperature'),'temperature',-100,100,1)}{sl(t('pages.colorAdjust.tint'),'tint',-100,100,1)}{sl(t('pages.colorAdjust.hue'),'hue',-180,180,1,'°')}</>)}
      <div><label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.compress.outputFormat')}</label><div className="grid grid-cols-4 gap-1">{FORMATS.map(f => <button key={f.key} onClick={() => setFmt(f.key)} className={cn("py-1.5 text-[10px] font-semibold rounded-lg border transition-colors", fmt===f.key?"bg-blue-muted border-blue text-blue":"bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{t(f.lk)}</button>)}</div></div>
      <div className="flex gap-2 pt-1"><button onClick={downloadOne} disabled={!res} className="flex-1 py-2.5 bg-blue hover:opacity-90 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-sm flex items-center justify-center gap-1.5 transition-all"><Download size={14} /> {t('pages.compress.download')}</button>{imgs.length>1&&<button onClick={downloadAll} disabled={proc} className="flex-1 py-2.5 border border-border-default hover:bg-bg-subtle text-secondary font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors"><Archive size={14} /> All</button>}<button onClick={cl} className="py-2.5 px-3 border border-border-default hover:bg-bg-subtle text-secondary rounded-xl flex items-center justify-center gap-1 transition-colors shrink-0"><Trash2 size={14} /></button></div>
    </div>
  )

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden" onDragOver={e=>{e.preventDefault();setDr(true)}} onDragLeave={()=>setDr(false)} onDrop={e=>{e.preventDefault();setDr(false);af(e.dataTransfer.files)}}>
      <input type="file" ref={fr} className="hidden" accept="image/*" multiple onChange={e=>{if(e.target.files?.length){af(e.target.files);e.target.value=''}}} />
      <div className="hidden md:flex flex-col w-[280px] lg:w-[320px] shrink-0 bg-white dark:bg-bg-surface border-r border-border-default z-10"><div className="px-4 py-3 border-b border-border-default shrink-0 flex items-center justify-between"><h2 className="text-sm font-bold text-primary flex items-center gap-2"><Palette size={16} className="text-blue" /> {t('tools.colorAdjust')}</h2><span className="text-[10px] text-tertiary">{imgs.length} {t('pages.compress.images', 'files')}</span></div>{imgs.length>1&&<div className="border-b border-border-default overflow-x-auto scrollbar-hide shrink-0"><div className="flex gap-1.5 p-2">{imgs.map((img,i)=><div key={img.id} onClick={()=>setAi(i)} className={cn("shrink-0 w-12 h-12 rounded-lg overflow-visible border-2 transition-all relative cursor-pointer",i===ai?"border-blue ring-1 ring-blue":"border-transparent opacity-60 hover:opacity-100")}><img src={img.url} className="w-full h-full object-cover rounded-lg" alt="" />{proc&&i===ai&&<div className="absolute inset-0 bg-black/30 rounded-lg flex items-center justify-center">...</div>}<button onClick={e=>{e.stopPropagation();rm(img.id)}} className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center shadow z-10"><X size={8}/></button></div>)}</div></div>}{sb}</div>
      <div className="flex-1 flex flex-col bg-white dark:bg-bg-base overflow-hidden relative">
        {dr&&<div className="absolute inset-0 z-50 bg-blue-muted/50 flex items-center justify-center pointer-events-none"><div className="bg-white dark:bg-bg-surface rounded-2xl shadow-xl px-8 py-6 flex flex-col items-center gap-3"><Upload size={36} className="text-blue"/><span className="text-sm font-bold">{t('pages.compress.dropHere')}</span></div></div>}
        {active?(<div className="flex-1 flex flex-col min-h-[300px]">{proc&&<div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 bg-white/90 backdrop-blur rounded-full shadow text-xs text-secondary flex items-center gap-2">… {t('pages.compress.compressing')}…</div>}<div className="flex-1 min-h-0 w-full h-full">{res?<BeforeAfterSlider originalUrl={active.url} processedUrl={res.url} originalLabel={t('pages.colorAdjust.original')} processedLabel={t('pages.colorAdjust.adjusted')} fileName={active.name} dimensions={`${active.w} × ${active.h}`} fileSize={fm(active.size)} className="h-full w-full"/>:<div className="flex-1 flex items-center justify-center bg-white"><img src={active.url} className="max-w-full max-h-full object-contain p-4" alt=""/></div>}</div>{imgs.length>1&&<div className="flex items-center gap-2 px-4 py-1.5 bg-white/80 dark:bg-black/50 backdrop-blur border-t border-border-default text-[10px] text-secondary"><span>{imgs.length} {t('pages.compress.images', 'files')}</span><button onClick={downloadAll} disabled={proc} className="ml-auto text-blue font-medium hover:underline text-[10px]">{t('pages.compress.downloadAll')}</button></div>}</div>):(<div className="flex-1 flex items-center justify-center p-8"><div onClick={()=>fr.current?.click()} className="w-full max-w-lg border-2 border-dashed border-border-default hover:border-blue/50 rounded-3xl flex flex-col items-center justify-center py-16 px-8 cursor-pointer bg-white dark:bg-bg-surface shadow-sm hover:shadow-md"><Upload size={28} className="text-blue mb-4"/><h3 className="text-lg font-bold text-primary">{t('pages.compress.uploadHint')}</h3></div></div>)}
      </div>
      <div className="md:hidden flex flex-col bg-white dark:bg-bg-surface border-t border-border-default shrink-0 max-h-[45vh]">{imgs.length>1&&<div className="border-b border-border-default overflow-x-auto scrollbar-hide shrink-0"><div className="flex gap-1.5 p-2">{imgs.map((img,i)=><div key={img.id} onClick={()=>setAi(i)} className={cn("shrink-0 w-10 h-10 rounded-lg overflow-hidden border-2 cursor-pointer",i===ai?"border-blue":"border-transparent opacity-60")}><img src={img.url} className="w-full h-full object-cover" alt=""/></div>)}</div></div>}{sb}</div>
    </div>
  )
}
