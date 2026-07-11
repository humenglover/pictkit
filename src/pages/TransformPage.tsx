import { useState, useRef, useCallback, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Upload, Download, X, Trash2, Info, Archive, RotateCcw, RotateCw, FlipHorizontal, FlipVertical, Crop, Undo, Redo, RefreshCw, ZoomIn, ZoomOut, Maximize } from "lucide-react"
import { CropOverlay, type CropRect } from "@/components/CropOverlay"
import { cn } from "@/utils"
import { saveAs } from "file-saver"
import JSZip from "jszip"

interface ImageFile { id: string; file: File; url: string; name: string; w: number; h: number; size: number; type: string }
type OutputFormat = 'auto' | 'image/jpeg' | 'image/png' | 'image/webp' | 'image/avif'

interface TransformState { rotate: number; flipH: boolean; flipV: boolean; transpose: boolean; crop: CropRect | null }

const FORMATS: { key: OutputFormat; labelKey: string; ext: string }[] = [
  { key: 'auto', labelKey: 'pages.compress.formatAuto', ext: '' }, { key: 'image/webp', labelKey: 'pages.compress.formatWebP', ext: 'webp' }, { key: 'image/jpeg', labelKey: 'pages.compress.formatJPEG', ext: 'jpg' }, { key: 'image/png', labelKey: 'pages.compress.formatPNG', ext: 'png' },
]
const CROP_RATIOS = [{ key: 'free', w: 0, h: 0 }, { key: '1:1', w: 1, h: 1 }, { key: '4:3', w: 4, h: 3 }, { key: '16:9', w: 16, h: 9 }, { key: '3:2', w: 3, h: 2 }, { key: '2:3', w: 2, h: 3 }, { key: '9:16', w: 9, h: 16 }]
const SNAP_ANGLES = [0, 90, 180, 270]
const ANCHORS = [{ key: 'center', lk: 'pages.transform.anchorCenter' }, { key: 'tl', lk: 'pages.transform.anchorTL' }, { key: 'tr', lk: 'pages.transform.anchorTR' }, { key: 'bl', lk: 'pages.transform.anchorBL' }, { key: 'br', lk: 'pages.transform.anchorBR' }, { key: 'top', lk: 'pages.transform.anchorTop' }, { key: 'bottom', lk: 'pages.transform.anchorBottom' }, { key: 'left', lk: 'pages.transform.anchorLeft' }, { key: 'right', lk: 'pages.transform.anchorRight' }]
const MIME_EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/bmp': 'bmp' }
const getExt = (fmt: OutputFormat, ft: string) => fmt === 'auto' ? (MIME_EXT[ft] || 'png') : (FORMATS.find(f => f.key === fmt)?.ext || 'img')
const fmt = (b: number) => b > 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b > 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`
const DEFAULT_STATE: TransformState = { rotate: 0, flipH: false, flipV: false, transpose: false, crop: null }

const hasOffscreen = typeof OffscreenCanvas !== 'undefined'
const mkCanvas = (w: number, h: number) => hasOffscreen ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h })
const c2b = (c: any, t: string, q?: number) => hasOffscreen ? c.convertToBlob({ type: t, quality: q }) : new Promise<Blob>(r => c.toBlob((b: Blob) => r(b), t, q))

async function renderFinal(file: File, ts: TransformState, fmtStr: string): Promise<{ blob: Blob; w: number; h: number }> {
  const bmp = await createImageBitmap(file); const w = bmp.width, h = bmp.height
  const rad = (ts.rotate * Math.PI) / 180; const ac = Math.abs(Math.cos(rad)); const as = Math.abs(Math.sin(rad))
  const rw = Math.round(w * ac + h * as); const rh = Math.round(w * as + h * ac)
  const cw = ts.rotate % 90 !== 0 ? rw : w; const ch = ts.rotate % 90 !== 0 ? rh : h
  const c = mkCanvas(cw, ch); const ctx = (c as any).getContext('2d')!
  ctx.save(); ctx.translate(cw / 2, ch / 2); ctx.rotate(rad)
  if (ts.flipH) ctx.scale(-1, 1); if (ts.flipV) ctx.scale(1, -1)
  if (ts.transpose) { ctx.scale(1, -1); ctx.rotate(Math.PI / 2) }
  ctx.drawImage(bmp, -w / 2, -h / 2, w, h); ctx.restore(); bmp.close()
  if (ts.crop) { const cr = ts.crop; const cx = Math.round(cr.x / 100 * cw); const cy = Math.round(cr.y / 100 * ch); const fw = Math.round(cr.w / 100 * cw); const fh = Math.round(cr.h / 100 * ch); const cc = mkCanvas(fw, fh); const cctx = (cc as any).getContext('2d')!; cctx.drawImage(c, cx, cy, fw, fh, 0, 0, fw, fh); const blob = await c2b(cc, fmtStr, 0.92); return { blob, w: fw, h: fh } }
  const blob = await c2b(c, fmtStr, 0.92); return { blob, w: cw, h: ch }
}

export default function TransformPage() {
  const { t } = useTranslation()
  const fileRef = useRef<HTMLInputElement>(null); const imgRef = useRef<HTMLDivElement>(null)
  const [images, setImgs] = useState<ImageFile[]>([]); const [activeIdx, setActiveIdx] = useState(0)
  const [format, setFormat] = useState<OutputFormat>('auto')
  const [cropRatio, setCropRatio] = useState(CROP_RATIOS[0]); const [cropMode, setCropMode] = useState(false)
  const [canvasColor, setCanvasColor] = useState('transparent'); const [expandCanvas, setExpandCanvas] = useState(true)
  const [anchor, setAnchor] = useState('center'); const [zoom, setZoom] = useState(1)
  const [processing, setProcessing] = useState(false)
  const [history, setHistory] = useState<TransformState[]>([DEFAULT_STATE]); const [hIdx, setHIdx] = useState(0)
  const [dragOver, setDragOver] = useState(false)

  const active = images[activeIdx]
  const currentState = history[hIdx] || DEFAULT_STATE
  const pushState = (s: TransformState) => { setHistory(p => [...p.slice(0, hIdx + 1), s]); setHIdx(p => p + 1) }
  const undo = () => { if (hIdx > 0) { const i = hIdx - 1; setHIdx(i) } }
  const redo = () => { if (hIdx < history.length - 1) { const i = hIdx + 1; setHIdx(i) } }
  const reset = () => pushState(DEFAULT_STATE)

  const liveTransform = [currentState.transpose ? `rotate(90deg)` : '', `rotate(${currentState.rotate}deg)`, currentState.flipH ? 'scaleX(-1)' : '', currentState.flipV ? 'scaleY(-1)' : ''].filter(Boolean).join(' ')
  const cropClip = currentState.crop ? `inset(${currentState.crop.y}% ${100 - currentState.crop.x - currentState.crop.w}% ${100 - currentState.crop.y - currentState.crop.h}% ${currentState.crop.x}%)` : undefined
  const rotatedSize = (() => { if (!active) return null; const w = active.w, h = active.h; const rad = (currentState.rotate * Math.PI) / 180; const ac = Math.abs(Math.cos(rad)), as = Math.abs(Math.sin(rad)); const rw = Math.round(w * ac + h * as), rh = Math.round(w * as + h * ac); return currentState.rotate % 90 !== 0 ? { w: rw, h: rh } : null })()

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files).filter(f => f.type.startsWith('image/')).slice(0, 50)
    const newImgs = await Promise.all(arr.map(async f => { const url = URL.createObjectURL(f); const bmp = await createImageBitmap(f); const img: ImageFile = { id: crypto.randomUUID(), file: f, url, name: f.name, w: bmp.width, h: bmp.height, size: f.size, type: f.type }; bmp.close(); return img }))
    setImgs(p => { const all = [...p, ...newImgs].slice(0, 50); return all }); if (!images.length) setActiveIdx(0)
  }, [])
  useEffect(() => { const h = (e: ClipboardEvent) => { const items = e.clipboardData?.items; if (!items) return; const fs: File[] = []; for (const it of Array.from(items)) if (it.type.startsWith('image/')) { const f = it.getAsFile(); if (f) fs.push(f) }; if (fs.length) { e.preventDefault(); addFiles(fs) } }; window.addEventListener('paste', h); return () => window.removeEventListener('paste', h) }, [addFiles])

  const downloadOne = async () => { if (!active) return; setProcessing(true); const r = await renderFinal(active.file, currentState, format === 'auto' ? active.type : format); saveAs(r.blob, `${active.name.replace(/\.[^.]+$/, '')}_transformed.${getExt(format, active.type)}`); setProcessing(false) }
  const downloadAll = async () => { setProcessing(true); const zip = new JSZip(); for (const img of images) { const r = await renderFinal(img.file, currentState, format === 'auto' ? 'image/png' : format); zip.file(`${img.name.replace(/\.[^.]+$/, '')}_transformed.${getExt(format, img.type)}`, r.blob) }; saveAs(await zip.generateAsync({ type: 'blob' }), 'transformed_images.zip'); setProcessing(false) }
  const clearAll = () => { images.forEach(i => URL.revokeObjectURL(i.url)); setImgs([]); setActiveIdx(0) }
  const removeImg = (id: string) => { const idx = images.findIndex(i => i.id === id); const img = images[idx]; if (img) URL.revokeObjectURL(img.url); setImgs(p => p.filter(i => i.id !== id)); if (active?.id === id) setActiveIdx(Math.min(idx, images.length - 2)) }

  const IR = ({ l, v, hl }: { l: string; v: string; hl?: boolean }) => (<div className="flex justify-between text-[11px]"><span className="text-secondary">{l}</span><span className={cn("font-semibold text-right ml-2", hl ? "text-blue" : "text-primary")}>{v}</span></div>)

  const sidebar = (
    <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-3 p-4">
      {active && <div className="bg-bg-subtle dark:bg-bg-raised rounded-xl p-3 space-y-1.5"><h4 className="text-[11px] font-bold text-primary mb-1 flex items-center gap-1.5"><Info size={12} /> {t('pages.compress.info')}</h4><IR l={t('pages.convert.labelFormat')} v={active.type.split('/')[1]?.toUpperCase()} /><IR l={t('pages.convert.labelSize')} v={fmt(active.size)} /><IR l={t('pages.convert.labelResolution')} v={`${active.w} × ${active.h}`} /></div>}
      <div className="flex gap-1"><button onClick={undo} disabled={hIdx === 0} className="flex-1 py-1.5 text-[10px] font-medium bg-white dark:bg-bg-surface border border-border-default rounded-lg disabled:opacity-30 flex items-center justify-center gap-1"><Undo size={10} /> {t('pages.transform.undo')}</button><button onClick={redo} disabled={hIdx >= history.length - 1} className="flex-1 py-1.5 text-[10px] font-medium bg-white dark:bg-bg-surface border border-border-default rounded-lg disabled:opacity-30 flex items-center justify-center gap-1"><Redo size={10} /> {t('pages.transform.redo')}</button><button onClick={reset} className="flex-1 py-1.5 text-[10px] font-medium bg-white dark:bg-bg-surface border border-border-default rounded-lg text-secondary hover:text-primary flex items-center justify-center gap-1"><RefreshCw size={10} /> {t('pages.compress.reset')}</button></div>
      <div><label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.transform.rotate')}</label><div className="flex gap-1.5 mb-2"><button onClick={() => pushState({ ...currentState, rotate: (currentState.rotate - 90) % 360 })} className="flex-1 py-2 bg-white dark:bg-bg-surface border border-border-default rounded-lg flex items-center justify-center hover:bg-bg-subtle"><RotateCcw size={14} /></button><button onClick={() => pushState({ ...currentState, rotate: (currentState.rotate + 90) % 360 })} className="flex-1 py-2 bg-white dark:bg-bg-surface border border-border-default rounded-lg flex items-center justify-center hover:bg-bg-subtle"><RotateCw size={14} /></button><button onClick={() => pushState({ ...currentState, rotate: (currentState.rotate + 180) % 360 })} className="flex-1 py-2 bg-white dark:bg-bg-surface border border-border-default rounded-lg flex items-center justify-center hover:bg-bg-subtle text-[11px] font-medium">180°</button></div><div className="flex items-center gap-3"><input type="range" min="-180" max="180" value={currentState.rotate} onChange={e => pushState({ ...currentState, rotate: +e.target.value })} className="flex-1 accent-blue h-1.5 bg-bg-muted rounded-lg" /><span className="text-xs font-bold text-blue w-10 text-center">{currentState.rotate}°</span></div><div className="flex gap-1 mt-1.5">{SNAP_ANGLES.map(a => <button key={a} onClick={() => pushState({ ...currentState, rotate: a })} className={cn("flex-1 py-1 text-[10px] rounded border transition-colors", currentState.rotate === a ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{a}°</button>)}</div><label className="flex items-center gap-2 mt-2 text-[11px] cursor-pointer"><input type="checkbox" checked={expandCanvas} onChange={e => setExpandCanvas(e.target.checked)} className="rounded text-blue" /><span className="text-secondary">{t('pages.transform.autoExpand')}</span></label></div>
      <div><label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.transform.flip')}</label><div className="grid grid-cols-2 gap-1.5"><button onClick={() => pushState({ ...currentState, flipH: !currentState.flipH })} className={cn("py-2 text-[11px] font-medium rounded-lg border flex items-center justify-center gap-1.5", currentState.flipH ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}><FlipHorizontal size={13} /> {t('pages.transform.flipHorizontal')}</button><button onClick={() => pushState({ ...currentState, flipV: !currentState.flipV })} className={cn("py-2 text-[11px] font-medium rounded-lg border flex items-center justify-center gap-1.5", currentState.flipV ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}><FlipVertical size={13} /> {t('pages.transform.flipVertical')}</button><button onClick={() => pushState({ ...currentState, transpose: !currentState.transpose })} className="col-span-2 py-2 text-[11px] font-medium bg-white dark:bg-bg-surface border border-border-default rounded-lg text-secondary hover:text-primary">{t('pages.transform.transpose')}</button></div></div>
      <div><label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.transform.crop')}</label><div className="grid grid-cols-4 gap-1 mb-2">{CROP_RATIOS.map(r => <button key={r.key} onClick={() => { setCropRatio(r); setCropMode(true) }} className={cn("py-1.5 text-[10px] font-medium rounded-lg border transition-colors", cropRatio.key === r.key && cropMode ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}><Crop size={10} className="inline mr-0.5" />{r.key === 'free' ? t('pages.transform.cropFree') : r.key}</button>)}</div>{currentState.crop && <p className="text-[10px] text-secondary">{t('pages.transform.crop')}: {Math.round(currentState.crop.w)}%×{Math.round(currentState.crop.h)}%<button onClick={() => pushState({ ...currentState, crop: null })} className="ml-2 text-blue hover:underline">{t('pages.compress.clear')}</button></p>}</div>
      <div><label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.transform.canvas')}</label><div className="grid grid-cols-3 gap-1 mb-2">{ANCHORS.map(a => <button key={a.key} onClick={() => setAnchor(a.key)} className={cn("py-1 text-[10px] rounded border transition-colors", anchor === a.key ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{t(a.lk)}</button>)}</div><div className="flex items-center gap-2"><span className="text-[10px] text-secondary">{t('pages.transform.canvasColor')}</span><button onClick={() => setCanvasColor('transparent')} className={cn("w-5 h-5 rounded border-2", canvasColor === 'transparent' ? "border-blue" : "border-border-default")} style={{ background: 'linear-gradient(45deg,#ccc 25%,transparent 25%,transparent 75%,#ccc 75%,#ccc),linear-gradient(45deg,#ccc 25%,#fff 25%,#fff 75%,#ccc 75%,#ccc)', backgroundSize: '8px 8px', backgroundPosition: '0 0,4px 4px' }} /><button onClick={() => setCanvasColor('#ffffff')} className={cn("w-5 h-5 rounded border-2 bg-white", canvasColor === '#ffffff' ? "border-blue" : "border-border-default")} /><button onClick={() => setCanvasColor('#000000')} className={cn("w-5 h-5 rounded border-2 bg-black", canvasColor === '#000000' ? "border-blue" : "border-border-default")} /></div></div>
      <div><label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.compress.outputFormat')}</label><div className="grid grid-cols-4 gap-1">{FORMATS.map(f => <button key={f.key} onClick={() => setFormat(f.key)} className={cn("py-1.5 text-[10px] font-semibold rounded-lg border transition-colors", format === f.key ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{t(f.labelKey)}</button>)}</div></div>
      <div className="flex gap-2 pt-1"><button onClick={downloadOne} disabled={processing} className="flex-1 py-2.5 bg-blue hover:opacity-90 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-sm flex items-center justify-center gap-1.5 transition-all"><Download size={14} /> {t('pages.compress.download')}</button>{images.length > 1 && <button onClick={downloadAll} disabled={processing} className="flex-1 py-2.5 border border-border-default hover:bg-bg-subtle text-secondary font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors"><Archive size={14} /> All</button>}<button onClick={clearAll} className="py-2.5 px-3 border border-border-default hover:bg-bg-subtle text-secondary rounded-xl flex items-center justify-center gap-1 transition-colors shrink-0"><Trash2 size={14} /></button></div>
    </div>
  )

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden" onDragOver={e => { e.preventDefault(); setDragOver(true) }} onDragLeave={() => setDragOver(false)} onDrop={e => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files) }}>
      <input type="file" ref={fileRef} className="hidden" accept="image/*" multiple onChange={e => { if (e.target.files?.length) { addFiles(e.target.files); e.target.value = '' } }} />
      <div className="hidden md:flex flex-col w-[280px] lg:w-[320px] shrink-0 bg-white dark:bg-bg-surface border-r border-border-default z-10"><div className="px-4 py-3 border-b border-border-default shrink-0 flex items-center justify-between"><h2 className="text-sm font-bold text-primary flex items-center gap-2"><RefreshCw size={16} className="text-blue" /> {t('tools.transformImage')}</h2><span className="text-[10px] text-tertiary">{images.length} {t('pages.compress.images', 'files')}</span></div>{images.length > 1 && <div className="border-b border-border-default overflow-x-auto scrollbar-hide shrink-0"><div className="flex gap-1.5 p-2">{images.map((img, i) => <div key={img.id} onClick={() => setActiveIdx(i)} className={cn("shrink-0 w-12 h-12 rounded-lg overflow-visible border-2 transition-all relative cursor-pointer", i === activeIdx ? "border-blue ring-1 ring-blue" : "border-transparent opacity-60 hover:opacity-100")}><img src={img.url} className="w-full h-full object-cover rounded-lg" alt="" /><button onClick={e => { e.stopPropagation(); removeImg(img.id) }} className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center shadow z-10"><X size={8} /></button></div>)}</div></div>}{sidebar}</div>
      <div className="flex-1 flex flex-col bg-white dark:bg-bg-base overflow-hidden relative">
        {dragOver && <div className="absolute inset-0 z-50 bg-blue-muted/50 flex items-center justify-center pointer-events-none"><div className="bg-white dark:bg-bg-surface rounded-2xl shadow-xl px-8 py-6 flex flex-col items-center gap-3"><Upload size={36} className="text-blue" /><span className="text-sm font-bold">{t('pages.compress.dropHere')}</span></div></div>}
        {active ? (
          <div className="flex-1 flex flex-col min-h-0">
            <div className="absolute top-2 right-2 md:top-3 md:right-3 z-30 flex items-center gap-0.5 md:gap-1 bg-white/90 dark:bg-bg-surface/90 backdrop-blur rounded-lg shadow-sm border border-border-default px-1 py-0.5 md:px-1.5 md:py-1"><button onClick={() => setZoom(z => Math.max(0.25, +(z - 0.25).toFixed(2)))} className="p-1 text-secondary hover:text-primary rounded"><ZoomOut size={12} /></button><span className="text-[9px] md:text-[10px] font-mono font-semibold text-primary w-8 md:w-10 text-center">{Math.round(zoom * 100)}%</span><button onClick={() => setZoom(z => Math.min(5, +(z + 0.25).toFixed(2)))} className="p-1 text-secondary hover:text-primary rounded"><ZoomIn size={12} /></button><button onClick={() => setZoom(1)} className="p-1 text-secondary hover:text-primary rounded"><Maximize size={12} /></button></div>
            {cropMode ? (
              <div ref={imgRef} className="flex-1 relative bg-white flex items-center justify-center min-h-0 overflow-hidden">
                <div className="flex items-center justify-center" style={{ transform: liveTransform, width: rotatedSize?.w, height: rotatedSize?.h }}>
                  <img src={active.url} className="max-w-full max-h-[70vh] object-contain" alt="" draggable={false} />
                </div>
                <CropOverlay containerRef={imgRef} aspectRatio={cropRatio.w > 0 ? cropRatio.w / cropRatio.h : undefined} onConfirm={(rect) => { pushState({ ...currentState, crop: rect }); setCropMode(false) }} onCancel={() => { setCropMode(false); setCropRatio(CROP_RATIOS[0]) }} />
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center min-h-0 overflow-hidden bg-bg-subtle dark:bg-black/20" style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}>
                <div className="flex items-center justify-center" style={{ transform: liveTransform, width: rotatedSize?.w, height: rotatedSize?.h, clipPath: cropClip }}>
                  <img src={active.url} className="max-w-full max-h-[70vh] object-contain" alt="" draggable={false} />
                </div>
              </div>
            )}
            <div className="shrink-0 flex items-center gap-2 px-3 py-1.5 bg-white/80 dark:bg-black/50 backdrop-blur border-t border-border-default text-[10px]">
              <button onClick={() => pushState({ ...currentState, rotate: (currentState.rotate - 90) % 360 })} className="p-1.5 hover:bg-bg-muted rounded"><RotateCcw size={13} /></button>
              <button onClick={() => pushState({ ...currentState, rotate: (currentState.rotate + 90) % 360 })} className="p-1.5 hover:bg-bg-muted rounded"><RotateCw size={13} /></button>
              <button onClick={() => pushState({ ...currentState, flipH: !currentState.flipH })} className="p-1.5 hover:bg-bg-muted rounded"><FlipHorizontal size={13} /></button>
              <button onClick={() => pushState({ ...currentState, flipV: !currentState.flipV })} className="p-1.5 hover:bg-bg-muted rounded"><FlipVertical size={13} /></button>
              <button onClick={() => setCropMode(true)} className="p-1.5 hover:bg-bg-muted rounded"><Crop size={13} /></button>
              <span className="text-tertiary">|</span>
              <button onClick={undo} disabled={hIdx === 0} className="p-1.5 hover:bg-bg-muted rounded disabled:opacity-30"><Undo size={13} /></button>
              <button onClick={redo} disabled={hIdx >= history.length - 1} className="p-1.5 hover:bg-bg-muted rounded disabled:opacity-30"><Redo size={13} /></button>
              <button onClick={reset} className="p-1.5 hover:bg-bg-muted rounded"><RefreshCw size={13} /></button>
              <div className="ml-auto flex gap-2">
                <button onClick={downloadOne} disabled={processing} className="px-3 py-1 bg-blue text-white text-[10px] font-semibold rounded-lg hover:opacity-90 flex items-center gap-1"><Download size={11} /> Download</button>
                {images.length > 1 && <button onClick={downloadAll} disabled={processing} className="px-3 py-1 border border-border-default text-secondary text-[10px] font-semibold rounded-lg hover:bg-bg-subtle flex items-center gap-1"><Archive size={11} /> All</button>}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center p-8"><div onClick={() => fileRef.current?.click()} className="w-full max-w-lg border-2 border-dashed border-border-default hover:border-blue/50 rounded-3xl flex flex-col items-center justify-center py-16 px-8 cursor-pointer bg-white dark:bg-bg-surface shadow-sm hover:shadow-md"><Upload size={28} className="text-blue mb-4" /><h3 className="text-lg font-bold text-primary">{t('pages.compress.uploadHint')}</h3></div></div>
        )}
      </div>
      <div className="md:hidden flex flex-col bg-white dark:bg-bg-surface border-t border-border-default shrink-0 max-h-[45vh]">{images.length > 1 && <div className="border-b border-border-default overflow-x-auto scrollbar-hide shrink-0"><div className="flex gap-1.5 p-2">{images.map((img, i) => <div key={img.id} onClick={() => setActiveIdx(i)} className={cn("shrink-0 w-10 h-10 rounded-lg overflow-hidden border-2 cursor-pointer", i === activeIdx ? "border-blue" : "border-transparent opacity-60")}><img src={img.url} className="w-full h-full object-cover" alt="" /></div>)}</div></div>}{sidebar}</div>
    </div>
  )
}
