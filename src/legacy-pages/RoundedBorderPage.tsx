"use client";

import { useState, useRef, useCallback, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Upload, Download, X, Trash2, Info, Image, Zap, Archive, HelpCircle } from "lucide-react"
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog"
import { cn } from "@/utils"
import { saveAs } from "file-saver"
import JSZip from "jszip"

// ── Types ──
interface ImageFile { id: string; file: File; url: string; name: string; w: number; h: number; size: number; type: string }
interface RoundedResult { id: string; blob: Blob; url: string; w: number; h: number }
type OutputFormat = 'auto' | 'image/png' | 'image/jpeg' | 'image/webp'
type CornerMode = 'unified' | 'independent'
type BorderStyle = 'solid' | 'dashed' | 'dotted' | 'double'
type BorderPos = 'inside' | 'outside'

interface CornerState {
  mode: CornerMode
  unified: number
  tl: number; tr: number; br: number; bl: number
}
interface ShadowState { enabled: boolean; blur: number; offsetX: number; offsetY: number; color: string }

const FORMATS = [
  { key: 'auto' as const, lk: 'pages.compress.formatAuto', ext: '' },
  { key: 'image/png' as const, lk: 'pages.compress.formatPNG', ext: 'png' },
  { key: 'image/jpeg' as const, lk: 'pages.compress.formatJPEG', ext: 'jpg' },
  { key: 'image/webp' as const, lk: 'pages.compress.formatWebP', ext: 'webp' },
]
const BORDER_STYLES: { key: BorderStyle; label: string }[] = [
  { key: 'solid', label: '───' },
  { key: 'dashed', label: '- - -' },
  { key: 'dotted', label: '···' },
  { key: 'double', label: '═══' },
]
const fmt = (b: number) => b > 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b > 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`

// ── Canvas Rendering ──
function drawRoundedPath(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: { tl: number; tr: number; br: number; bl: number }) {
  const clamp = (v: number) => Math.max(0, Math.min(v, w / 2, h / 2))
  const rt = clamp(r.tl), rtr = clamp(r.tr), rbr = clamp(r.br), rbl = clamp(r.bl)
  ctx.beginPath()
  ctx.moveTo(x + rt, y)
  ctx.lineTo(x + w - rtr, y); ctx.arcTo(x + w, y, x + w, y + rtr, rtr)
  ctx.lineTo(x + w, y + h - rbr); ctx.arcTo(x + w, y + h, x + w - rbr, y + h, rbr)
  ctx.lineTo(x + rbl, y + h); ctx.arcTo(x, y + h, x, y + h - rbl, rbl)
  ctx.lineTo(x, y + rt); ctx.arcTo(x, y, x + rt, y, rt)
  ctx.closePath()
}

async function renderImage(img: ImageFile, corners: CornerState, bw: number, bs: BorderStyle, bc: string, bpos: BorderPos, pad: number, bg: string, shadow: ShadowState, fmtStr: string): Promise<RoundedResult> {
  const bmp = await createImageBitmap(img.file)
  const iw = bmp.width; const ih = bmp.height
  const r = corners.mode === 'unified'
    ? { tl: corners.unified, tr: corners.unified, br: corners.unified, bl: corners.unified }
    : { tl: corners.tl, tr: corners.tr, br: corners.br, bl: corners.bl }

  const totalPad = pad + (bpos === 'outside' ? bw : 0)
  const shadowExt = shadow.enabled ? Math.max(Math.abs(shadow.offsetX), Math.abs(shadow.offsetY)) + shadow.blur * 2 + 4 : 0
  const cw = Math.ceil(iw + totalPad * 2 + shadowExt)
  const ch = Math.ceil(ih + totalPad * 2 + shadowExt)
  const offX = shadowExt / 2; const offY = shadowExt / 2

  const hasOffscreen = typeof OffscreenCanvas !== 'undefined'
  const c: any = hasOffscreen ? new OffscreenCanvas(cw, ch) : Object.assign(document.createElement('canvas'), { width: cw, height: ch })
  const ctx = c.getContext('2d')!

  // Shadow
  if (shadow.enabled) {
    ctx.shadowColor = shadow.color; ctx.shadowBlur = shadow.blur
    ctx.shadowOffsetX = shadow.offsetX; ctx.shadowOffsetY = shadow.offsetY
    const sx = offX + (bpos === 'outside' ? bw : 0) + pad
    const sy = offY + (bpos === 'outside' ? bw : 0) + pad
    drawRoundedPath(ctx, sx, sy, iw, ih, r)
    ctx.fillStyle = '#000'; ctx.fill()
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0
  }

  // Canvas background
  if (bg !== 'transparent') { ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch) }

  // Image area with rounded clip
  const ix = offX + (bpos === 'outside' ? bw : 0) + pad
  const iy = offY + (bpos === 'outside' ? bw : 0) + pad
  ctx.save()
  drawRoundedPath(ctx, ix, iy, iw, ih, r); ctx.clip()
  ctx.drawImage(bmp, ix, iy, iw, ih); bmp.close()
  ctx.restore()

  // Border
  if (bw > 0) {
    const bx = offX + pad + bw / 2
    const by = offY + pad + bw / 2
    const borderW = bpos === 'inside' ? iw : (iw + pad * 2)
    const borderH = bpos === 'inside' ? ih : (ih + pad * 2)
    // Border corner radius = image radius + distance from image edge (pad + bw/2 for outside)
    const borderDist = bpos === 'inside' ? 0 : pad + bw / 2
    const add = (v: number) => Math.max(0, v + borderDist)
    const borderR = corners.mode === 'unified'
      ? { tl: add(corners.unified), tr: add(corners.unified), br: add(corners.unified), bl: add(corners.unified) }
      : { tl: add(corners.tl), tr: add(corners.tr), br: add(corners.br), bl: add(corners.bl) }

    ctx.save()
    drawRoundedPath(ctx, bx, by, borderW, borderH, borderR)
    ctx.lineWidth = bw; ctx.strokeStyle = bc
    if (bs === 'dashed') ctx.setLineDash([bw * 2, bw * 1.5])
    else if (bs === 'dotted') ctx.setLineDash([bw * 0.5, bw * 1.5])
    else if (bs === 'double') { ctx.stroke(); ctx.lineWidth = bw / 3; ctx.setLineDash([]) }
    else ctx.setLineDash([])
    ctx.stroke()
    ctx.restore()
  }

  const blob = await (hasOffscreen ? c.convertToBlob({ type: fmtStr, quality: fmtStr === 'image/png' ? undefined : 0.92 }) : new Promise<Blob>(r => (c as HTMLCanvasElement).toBlob(b => r(b!), fmtStr, 0.92)))
  return { id: img.id, blob: blob || new Blob(), url: '', w: cw, h: ch }
}

// ── Component ──
export default function RoundedBorderPage() {
  const { t } = useTranslation()
  const fr = useRef<HTMLInputElement>(null)
  const [images, setImgs] = useState<ImageFile[]>([]); const [activeIdx, setActiveIdx] = useState(0)
  const [corners, setCorners] = useState<CornerState>({ mode: 'unified', unified: 20, tl: 20, tr: 20, br: 20, bl: 20 })
  const [bw, setBw] = useState(0); const [bs, setBs] = useState<BorderStyle>('solid'); const [bc, setBc] = useState('#000000'); const [bpos, setBpos] = useState<BorderPos>('outside')
  const [pad, setPad] = useState(0); const [padColor, setPadColor] = useState('#ffffff'); const [bg, setBg] = useState('transparent')
  const [shadow, setShadow] = useState<ShadowState>({ enabled: false, blur: 10, offsetX: 3, offsetY: 3, color: '#00000040' })
  const [format, setFormat] = useState<OutputFormat>('auto')
  const [results, setResults] = useState<Map<string, RoundedResult>>(new Map())
  const [proc, setProc] = useState(false); const [dragOver, setDragOver] = useState(false); const [progress, setProgress] = useState(''); const [showArticle, setShowArticle] = useState(false)
  const lastKey = useRef(''); const active = images[activeIdx]; const result = active ? results.get(active.id) : null
  const imagesRef = useRef(images); imagesRef.current = images

  useEffect(() => { return () => { images.forEach(i => URL.revokeObjectURL(i.url)); results.forEach(r => { if (r.url) URL.revokeObjectURL(r.url) }) } }, [])

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files).filter(f => f.type.startsWith('image/')).slice(0, 20)
    const newImgs = (await Promise.all(arr.map(async f => { let u = ''; try { u = URL.createObjectURL(f); const b = await createImageBitmap(f); const img: ImageFile = { id: crypto.randomUUID(), file: f, url: u, name: f.name, w: b.width, h: b.height, size: f.size, type: f.type }; b.close(); return img } catch { if (u) URL.revokeObjectURL(u); return null } }))).filter((x): x is ImageFile => x !== null)
    setImgs(p => { const all = [...p, ...newImgs].slice(0, 20); [...p, ...newImgs].slice(20).forEach(i => URL.revokeObjectURL(i.url)); return all })
    if (!imagesRef.current.length) setActiveIdx(0)
  }, [])

  useEffect(() => { const h = (e: ClipboardEvent) => { const it = e.clipboardData?.items; if (!it) return; const fs: File[] = []; for (const x of Array.from(it)) if (x.type.startsWith('image/')) { const f = x.getAsFile(); if (f) fs.push(f) }; if (fs.length) { e.preventDefault(); addFiles(fs) } }; window.addEventListener('paste', h); return () => window.removeEventListener('paste', h) }, [addFiles])

  // Auto-render on param change
  useEffect(() => {
    if (!active) return
    const tf = format === 'auto' ? 'image/png' : format
    const key = `${active.id}|${JSON.stringify(corners)}|${bw}|${bs}|${bc}|${bpos}|${pad}|${padColor}|${bg}|${JSON.stringify(shadow)}|${tf}`
    if (key === lastKey.current) return; lastKey.current = key
    setProc(true)
    let cancelled = false
    const t = setTimeout(async () => {
      try {
        const r = await renderImage(active, corners, bw, bs, bc, bpos, pad, bg, shadow, tf)
        if (cancelled) return; const url = URL.createObjectURL(r.blob); r.url = url
        setResults(p => { const m = new Map(p); const o = m.get(active.id); if (o?.url) URL.revokeObjectURL(o.url); m.set(active.id, r); return m })
      } catch { /* ignore */ }
      if (!cancelled) setProc(false)
    }, 250)
    return () => { cancelled = true; clearTimeout(t) }
  }, [active?.id, corners, bw, bs, bc, bpos, pad, padColor, bg, shadow, format])

  const downloadOne = () => { if (!result || !result.blob.size) return; saveAs(result.blob, `${active!.name.replace(/\.[^.]+$/, '')}_styled.${FORMATS.find(f => f.key === format)?.ext || 'png'}`) }
  const downloadAll = async () => {
    if (images.length === 1) return downloadOne()
    setProgress(`0/${images.length}`)
    const zip = new JSZip()
    const tf = format === 'auto' ? 'image/png' : format
    let done = 0
    for (const img of images) {
      try { const r = await renderImage(img, corners, bw, bs, bc, bpos, pad, bg, shadow, tf); zip.file(`${img.name.replace(/\.[^.]+$/, '')}_styled.${FORMATS.find(f => f.key === format)?.ext || 'png'}`, r.blob) } catch {}
      done++; setProgress(`${done}/${images.length}`)
    }
    saveAs(await zip.generateAsync({ type: 'blob' }), 'styled_images.zip'); setProgress('')
  }
  const clearAll = () => { images.forEach(i => URL.revokeObjectURL(i.url)); results.forEach(r => { if (r.url) URL.revokeObjectURL(r.url) }); setImgs([]); setResults(new Map()); setActiveIdx(0) }
  const removeImg = (id: string) => { const idx = images.findIndex(i => i.id === id); const img = images[idx]; if (img) URL.revokeObjectURL(img.url); setImgs(p => p.filter(i => i.id !== id)); setResults(p => { const m = new Map(p); const o = m.get(id); if (o?.url) URL.revokeObjectURL(o.url); m.delete(id); return m }); if (active?.id === id) setActiveIdx(Math.max(0, Math.min(idx, images.length - 2))) }

  const setCR = (key: keyof CornerState, val: any) => setCorners(p => ({ ...p, [key]: val }))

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
        </div>
      )}

      {/* Corners */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-[11px] font-bold text-secondary uppercase tracking-wider">{t('pages.roundedBorder.radius')}</label>
          <button onClick={() => setCR('mode', corners.mode === 'unified' ? 'independent' : 'unified')}
            className="text-[10px] text-blue font-medium hover:underline">{corners.mode === 'unified' ? t('pages.roundedBorder.independent') : t('pages.roundedBorder.unified')}</button>
        </div>
        {corners.mode === 'unified' ? (
          <div className="flex items-center gap-2">
            <input type="range" min="0" max="300" value={corners.unified} onChange={e => setCR('unified', +e.target.value)} className="flex-1 accent-blue h-1.5" />
            <span className="text-[11px] font-bold text-blue w-8 text-right">{corners.unified}</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-1.5">
            {(['tl','tr','br','bl'] as const).map(k => (
              <div key={k} className="flex items-center gap-1">
                <span className="text-[9px] text-tertiary w-5">{k.toUpperCase()}</span>
                <input type="range" min="0" max="300" value={corners[k]} onChange={e => setCR(k, +e.target.value)} className="flex-1 accent-blue h-1" />
                <span className="text-[10px] font-bold text-blue w-6 text-right">{corners[k]}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Border */}
      <div>
        <div className="flex justify-between text-[11px] mb-1.5"><span className="font-semibold text-secondary">{t('pages.roundedBorder.borderWidth')}</span><span className="font-bold text-blue">{bw}px</span></div>
        <input type="range" min="0" max="200" value={bw} onChange={e => setBw(+e.target.value)} className="w-full accent-blue h-1.5" />
        {bw > 0 && (
          <div className="mt-2 space-y-2">
            <div className="flex gap-1">
              {BORDER_STYLES.map(s => (
                <button key={s.key} onClick={() => setBs(s.key)}
                  className={cn("flex-1 py-1 text-[10px] font-medium rounded border", bs === s.key ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{s.label}</button>
              ))}
            </div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-1">
                {(['outside','inside'] as BorderPos[]).map(p => (
                  <button key={p} onClick={() => setBpos(p)}
                    className={cn("px-2 py-1 text-[10px] rounded border", bpos === p ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary")}>{t(`pages.roundedBorder.${p}`)}</button>
                ))}
              </div>
              <input type="color" value={bc} onChange={e => setBc(e.target.value)} className="w-7 h-7 rounded cursor-pointer border-0 p-0" />
            </div>
          </div>
        )}
      </div>

      {/* Padding */}
      <div>
        <div className="flex justify-between text-[11px] mb-1.5"><span className="font-semibold text-secondary">{t('pages.roundedBorder.padding')}</span><span className="font-bold text-blue">{pad}px</span></div>
        <input type="range" min="0" max="100" value={pad} onChange={e => setPad(+e.target.value)} className="w-full accent-blue h-1.5" />
        {pad > 0 && <div className="flex items-center justify-end gap-2 mt-1"><span className="text-[10px] text-tertiary">{t('pages.roundedBorder.paddingColor')}</span><input type="color" value={padColor} onChange={e => setPadColor(e.target.value)} className="w-6 h-6 rounded cursor-pointer border-0 p-0" /></div>}
      </div>

      {/* Background */}
      <div>
        <span className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-1.5 block">{t('pages.transform.canvasColor')}</span>
        <div className="flex gap-2">
          {[{ k: 'transparent', l: t('pages.transform.bgTransparent', 'None') }, { k: '#ffffff', l: t('pages.transform.bgWhite', 'White') }, { k: '#000000', l: t('pages.transform.bgBlack', 'Black') }].map(o => (
            <button key={o.k} onClick={() => setBg(o.k)}
              className={cn("flex-1 py-1 text-[10px] rounded border", bg === o.k ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{o.l}</button>
          ))}
        </div>
      </div>

      {/* Shadow */}
      <div>
        <label className="flex items-center gap-2 text-[11px] cursor-pointer mb-1.5">
          <input type="checkbox" checked={shadow.enabled} onChange={e => setShadow(s => ({ ...s, enabled: e.target.checked }))} className="rounded text-blue" />
          <span className="font-semibold text-secondary">{t('pages.roundedBorder.shadow')}</span>
        </label>
        {shadow.enabled && (
          <div className="space-y-1.5 pl-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-tertiary w-8">{t('pages.roundedBorder.shadowBlur')}</span>
              <input type="range" min="0" max="50" value={shadow.blur} onChange={e => setShadow(s => ({ ...s, blur: +e.target.value }))} className="flex-1 accent-blue h-1" />
              <span className="text-[10px] font-bold text-blue w-6">{shadow.blur}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-tertiary w-8">{t('pages.roundedBorder.shadowOffsetX')}</span>
              <input type="range" min="-30" max="30" value={shadow.offsetX} onChange={e => setShadow(s => ({ ...s, offsetX: +e.target.value }))} className="flex-1 accent-blue h-1" />
              <span className="text-[10px] font-bold text-blue w-6">{shadow.offsetX}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-tertiary w-8">{t('pages.roundedBorder.shadowOffsetY')}</span>
              <input type="range" min="-30" max="30" value={shadow.offsetY} onChange={e => setShadow(s => ({ ...s, offsetY: +e.target.value }))} className="flex-1 accent-blue h-1" />
              <span className="text-[10px] font-bold text-blue w-6">{shadow.offsetY}</span>
            </div>
            <div className="flex items-center gap-2"><span className="text-[10px] text-tertiary">{t('pages.roundedBorder.shadowColor')}</span><input type="color" value={shadow.color} onChange={e => setShadow(s => ({ ...s, color: e.target.value }))} className="w-6 h-6 rounded cursor-pointer border-0 p-0" /></div>
          </div>
        )}
      </div>

      {/* Output format */}
      <div>
        <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.compress.outputFormat')}</label>
        <div className="grid grid-cols-2 gap-1">
          {FORMATS.filter(f => f.key !== 'auto').map(f => (
            <button key={f.key} onClick={() => setFormat(f.key)}
              className={cn("py-1.5 text-[10px] font-semibold rounded-lg border transition-colors", format === f.key ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{t(f.lk)}</button>
          ))}
        </div>
      </div>

    </div>
  )

  const sidebarFooter = (
    <div className="p-3 md:p-4 border-t border-border-default bg-white dark:bg-bg-surface shrink-0 z-10 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
      <div className="flex gap-2">
        <button onClick={downloadOne} disabled={!result || !result.blob.size} className="flex-1 py-2.5 bg-blue hover:opacity-90 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-sm flex items-center justify-center gap-1.5"><Download size={14} /> {t('pages.compress.download')}</button>
        {images.length > 1 && <button onClick={downloadAll} disabled={proc} className="flex-1 py-2.5 border border-border-default hover:bg-bg-subtle text-secondary font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5"><Archive size={14} /> {t('pages.compress.downloadAll')}</button>}
        <button onClick={clearAll} className="py-2.5 px-3 border border-border-default hover:bg-bg-subtle text-secondary rounded-xl flex items-center justify-center gap-1 shrink-0"><Trash2 size={14} /></button>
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
          <h2 className="text-sm font-bold text-primary flex items-center gap-2">
            <Image size={16} className="text-blue" />
            {t('tools.roundedBorder')}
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
                <Image size={16} className="text-blue" />
                {t('tools.roundedBorder')}
              </h2>
              <button onClick={() => setShowArticle(true)} className="p-1.5 text-tertiary hover:text-blue transition-colors rounded-full bg-bg-muted"><HelpCircle size={15} /></button>
            </div>
            {proc && <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 bg-white/90 backdrop-blur rounded-full shadow text-xs text-secondary flex items-center gap-2"><Zap size={12} className="text-blue animate-pulse" /> {progress || t('pages.compress.processing')}</div>}
            <div className="flex-1 min-h-0 flex items-center justify-center p-4">
              {result ? (
                <img src={result.url} className="max-w-full max-h-full object-contain" alt="" />
              ) : (
                <img src={active.url} className="max-w-full max-h-full object-contain" alt="" />
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col items-center">
            <div className="w-full max-w-4xl px-4 pt-12 pb-16 flex flex-col items-center">
              <div onClick={() => fr.current?.click()} className="w-full border-2 border-dashed border-border-default hover:border-blue/50 rounded-3xl flex flex-col items-center justify-center py-16 px-8 cursor-pointer bg-white dark:bg-bg-surface shadow-sm hover:shadow-md mb-16 transition-all group">
                <Upload size={32} className="text-blue mb-4 group-hover:-translate-y-1 transition-transform" />
                <h3 className="text-xl font-bold text-primary mb-2">{t('pages.compress.dropHere')}</h3>
                <p className="text-sm text-tertiary text-center">{t('pages.compress.uploadHint')}</p>
              </div>
              <ToolArticleBody toolKey="roundedBorder" />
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
    {showArticle && <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="roundedBorder" />}
    </>
  )
}
