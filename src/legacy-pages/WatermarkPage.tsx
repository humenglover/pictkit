"use client";

import { useState, useRef, useCallback, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Upload, Download, X, Trash2, Archive, Zap, Columns, AlertTriangle, Type, Image as ImageIcon, Plus, HelpCircle } from "lucide-react"
import { cn } from "@/utils"
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog"
import { saveAs } from "file-saver"
import JSZip from "jszip"

// ── Types ──
interface ImageFile { id: string; file: File; url: string; name: string; w: number; h: number; size: number; type: string }
interface WmResult { id: string; blob: Blob; url: string; w: number; h: number }
type OutputFormat = 'auto' | 'image/png' | 'image/jpeg' | 'image/webp'
type WmType = 'text' | 'image'
type Position = 'topLeft' | 'topCenter' | 'topRight' | 'centerLeft' | 'center' | 'centerRight' | 'bottomLeft' | 'bottomCenter' | 'bottomRight' | 'tile'

interface WmConfig {
  type: WmType
  // Text
  text: string; fontFamily: string; fontSize: number; fontWeight: string; fontStyle: string; color: string; letterSpacing: number
  // Image
  logoUrl: string | null; logoScale: number
  // Common
  position: Position; offsetX: number; offsetY: number; rotation: number; opacity: number; tileSpacing: number
  // Style
  stroke: boolean; strokeColor: string; strokeWidth: number
  bgPanel: boolean; bgColor: string; bgPadding: number; bgRadius: number
  shadow: boolean; shadowColor: string; shadowBlur: number; shadowX: number; shadowY: number
}

const D: WmConfig = {
  type: 'text', text: 'Watermark', fontFamily: 'Arial, sans-serif', fontSize: 40, fontWeight: 'normal', fontStyle: 'normal', color: 'rgba(255,255,255,0.7)', letterSpacing: 0,
  logoUrl: null, logoScale: 0.3, position: 'bottomRight', offsetX: 20, offsetY: 20, rotation: 0, opacity: 0.7, tileSpacing: 120,
  stroke: false, strokeColor: '#000000', strokeWidth: 2,
  bgPanel: false, bgColor: 'rgba(0,0,0,0.5)', bgPadding: 8, bgRadius: 4,
  shadow: false, shadowColor: 'rgba(0,0,0,0.4)', shadowBlur: 4, shadowX: 2, shadowY: 2,
}

const POS_KEYS: Position[] = ['topLeft', 'topCenter', 'topRight', 'centerLeft', 'center', 'centerRight', 'bottomLeft', 'bottomCenter', 'bottomRight']
const posKey = (k: Position) => 'pages.watermark.pos' + k.charAt(0).toUpperCase() + k.slice(1)

const FORMATS = [
  { key: 'auto' as const, lk: 'pages.compress.formatAuto', ext: '' },
  { key: 'image/png' as const, lk: 'pages.compress.formatPNG', ext: 'png' },
  { key: 'image/jpeg' as const, lk: 'pages.compress.formatJPEG', ext: 'jpg' },
  { key: 'image/webp' as const, lk: 'pages.compress.formatWebP', ext: 'webp' },
]
const fmt = (b: number) => b > 1e6 ? `${(b / 1e6).toFixed(2)} MB` : b > 1e3 ? `${(b / 1e3).toFixed(1)} KB` : `${b} B`
const hasOffscreen = typeof OffscreenCanvas !== 'undefined'
const stripExt = (n: string) => { const i = n.lastIndexOf('.'); return i > 0 ? n.substring(0, i) : n }
const ge = (f: OutputFormat, t: string) => f === 'auto' ? ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[t] || 'png') : (FORMATS.find(x => x.key === f)?.ext || 'img')

// ── Canvas rendering ──
function getPos(cw: number, ch: number, wmW: number, wmH: number, cfg: WmConfig): { x: number; y: number } {
  const { position, offsetX, offsetY } = cfg
  let x = offsetX, y = offsetY
  switch (position) {
    case 'topLeft': x = offsetX; y = offsetY; break
    case 'topCenter': x = cw / 2 - wmW / 2 + offsetX; y = offsetY; break
    case 'topRight': x = cw - wmW - offsetX; y = offsetY; break
    case 'centerLeft': x = offsetX; y = ch / 2 - wmH / 2 + offsetY; break
    case 'center': x = cw / 2 - wmW / 2 + offsetX; y = ch / 2 - wmH / 2 + offsetY; break
    case 'centerRight': x = cw - wmW - offsetX; y = ch / 2 - wmH / 2 + offsetY; break
    case 'bottomLeft': x = offsetX; y = ch - wmH - offsetY; break
    case 'bottomCenter': x = cw / 2 - wmW / 2 + offsetX; y = ch - wmH - offsetY; break
    case 'bottomRight': x = cw - wmW - offsetX; y = ch - wmH - offsetY; break
    default: x = offsetX; y = offsetY
  }
  return { x: Math.round(x), y: Math.round(y) }
}

function drawRoundedRect(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2)
  ctx.beginPath(); ctx.moveTo(x + rr, y); ctx.lineTo(x + w - rr, y); ctx.arcTo(x + w, y, x + w, y + rr, rr)
  ctx.lineTo(x + w, y + h - rr); ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr)
  ctx.lineTo(x + rr, y + h); ctx.arcTo(x, y + h, x, y + h - rr, rr); ctx.lineTo(x, y + rr); ctx.arcTo(x, y, x + rr, y, rr)
  ctx.closePath()
}

function drawWm(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D, cfg: WmConfig, logo?: HTMLImageElement | null): { w: number; h: number } {
  ctx.save()
  ctx.globalAlpha = cfg.opacity
  if (cfg.rotation) { ctx.rotate(cfg.rotation * Math.PI / 180) }

  let w = 0, h = 0

  if (cfg.type === 'text') {
    const fw = cfg.fontStyle === 'italic' ? 'italic ' : ''
    ctx.font = `${fw}${cfg.fontWeight} ${cfg.fontSize}px ${cfg.fontFamily}`
    const lines = cfg.text.split('\n')
    const lineH = cfg.fontSize * 1.3
    h = lines.length * lineH
    for (const line of lines) { const m = ctx.measureText(line); w = Math.max(w, m.width) }
    // Background panel
    if (cfg.bgPanel) {
      const bx = -cfg.bgPadding, by = -cfg.bgPadding, bw = w + cfg.bgPadding * 2, bh = h + cfg.bgPadding * 2
      ctx.fillStyle = cfg.bgColor
      if (cfg.bgRadius > 0) drawRoundedRect(ctx, bx, by, bw, bh, cfg.bgRadius)
      else ctx.fillRect(bx, by, bw, bh)
    }
    // Shadow
    if (cfg.shadow) { ctx.shadowColor = cfg.shadowColor; ctx.shadowBlur = cfg.shadowBlur; ctx.shadowOffsetX = cfg.shadowX; ctx.shadowOffsetY = cfg.shadowY }
    ctx.fillStyle = cfg.color
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    // Stroke
    if (cfg.stroke) { ctx.strokeStyle = cfg.strokeColor; ctx.lineWidth = cfg.strokeWidth; lines.forEach((l, i) => ctx.strokeText(l, 0, i * lineH + lineH / 2)) }
    lines.forEach((l, i) => ctx.fillText(l, 0, i * lineH + lineH / 2))
    if (cfg.shadow) { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0 }
  } else if (cfg.type === 'image' && logo) {
    const sw = logo.width * cfg.logoScale, sh = logo.height * cfg.logoScale
    if (cfg.bgPanel) {
      const bx = -cfg.bgPadding, by = -cfg.bgPadding, bw = sw + cfg.bgPadding * 2, bh = sh + cfg.bgPadding * 2
      ctx.fillStyle = cfg.bgColor
      if (cfg.bgRadius > 0) drawRoundedRect(ctx, bx, by, bw, bh, cfg.bgRadius)
      else ctx.fillRect(bx, by, bw, bh)
    }
    if (cfg.shadow) { ctx.shadowColor = cfg.shadowColor; ctx.shadowBlur = cfg.shadowBlur; ctx.shadowOffsetX = cfg.shadowX; ctx.shadowOffsetY = cfg.shadowY }
    ctx.drawImage(logo, 0, 0, sw, sh)
    if (cfg.shadow) { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0 }
    w = sw; h = sh
  }
  ctx.restore()
  return { w, h }
}

// Measure watermark dimensions without drawing (uses offscreen canvas)
function measureWm(cfg: WmConfig, logo?: HTMLImageElement | null): { w: number; h: number } {
  const c = new OffscreenCanvas(1, 1); const ctx = c.getContext('2d')!
  return drawWm(ctx, cfg, logo)
}

async function renderWatermark(img: ImageFile, cfg: WmConfig, fmtStr: string, quality: number, logo?: HTMLImageElement | null): Promise<WmResult> {
  const bmp = await createImageBitmap(img.file); const cw = bmp.width, ch = bmp.height
  const c: any = hasOffscreen ? new OffscreenCanvas(cw, ch) : Object.assign(document.createElement('canvas'), { width: cw, height: ch })
  const ctx = c.getContext('2d')!; ctx.drawImage(bmp, 0, 0); bmp.close()

  if (cfg.position === 'tile') {
    const { w: wmW, h: wmH } = measureWm(cfg, logo)
    const spacing = cfg.tileSpacing
    for (let y = -wmH - spacing; y < ch + wmH + spacing; y += wmH + spacing) {
      for (let x = -wmW - spacing; x < cw + wmW + spacing; x += wmW + spacing) {
        ctx.save(); ctx.translate(x + wmW / 2, y + wmH / 2); drawWm(ctx, cfg, logo); ctx.restore()
      }
    }
  } else {
    const { w: wmW, h: wmH } = measureWm(cfg, logo)
    const { x, y } = getPos(cw, ch, wmW, wmH, cfg)
    ctx.save(); ctx.translate(x + wmW / 2, y + wmH / 2); drawWm(ctx, cfg, logo); ctx.restore()
  }

  const q = fmtStr === 'image/png' ? undefined : quality / 100
  const blob: Blob = await (hasOffscreen ? c.convertToBlob({ type: fmtStr, quality: q }) : new Promise(r => (c as HTMLCanvasElement).toBlob(b => r(b!), fmtStr, q)))
  return { id: img.id, blob: blob || new Blob(), url: '', w: cw, h: ch }
}

// ── Component ──
export default function WatermarkPage() {
  const { t } = useTranslation()
  const fr = useRef<HTMLInputElement>(null); const logoRef = useRef<HTMLInputElement>(null)
  const [images, setImgs] = useState<ImageFile[]>([]); const [ai, setAi] = useState(0)
  const [cfg, setCfg] = useState<WmConfig>(D)
  const [fmtStr, setFmt] = useState<OutputFormat>('auto'); const [quality, setQuality] = useState(92)
  const [results, setResults] = useState<Map<string, WmResult>>(new Map())
  const [proc, setProc] = useState(false); const [err, setErr] = useState(false); const [compare, setCompare] = useState(false)
  const [dr, setDr] = useState(false); const [showArticle, setShowArticle] = useState(false); const [progress] = useState('')
  const lastKey = useRef(''); const genRef = useRef(0); const active = images[ai]; const result = active ? results.get(active.id) : null
  const logoImgRef = useRef<HTMLImageElement | null>(null)
  const imagesRef = useRef(images); imagesRef.current = images

  useEffect(() => { return () => { images.forEach(i => URL.revokeObjectURL(i.url)); results.forEach(r => { if (r.url) URL.revokeObjectURL(r.url) }); if (cfg.logoUrl) URL.revokeObjectURL(cfg.logoUrl); logoImgRef.current = null } }, [])

  const af = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files).filter(f => f.type.startsWith('image/')).slice(0, 20)
    const ni = (await Promise.all(arr.map(async f => { let u = ''; try { u = URL.createObjectURL(f); const b = await createImageBitmap(f); const img: ImageFile = { id: crypto.randomUUID(), file: f, url: u, name: f.name, w: b.width, h: b.height, size: f.size, type: f.type }; b.close(); return img } catch { if (u) URL.revokeObjectURL(u); return null } }))).filter((x): x is ImageFile => x !== null)
    setImgs(p => { const a = [...p, ...ni].slice(0, 20);[...p, ...ni].slice(20).forEach(i => URL.revokeObjectURL(i.url)); return a })
    if (!imagesRef.current.length) setAi(0)
  }, [])

  useEffect(() => { const h = (e: ClipboardEvent) => { const it = e.clipboardData?.items; if (!it) return; const fs: File[] = []; for (const i of Array.from(it)) if (i.type.startsWith('image/')) { const f = i.getAsFile(); if (f) fs.push(f) }; if (fs.length) { e.preventDefault(); af(fs) } }; window.addEventListener('paste', h); return () => window.removeEventListener('paste', h) }, [af])

  const up = (k: keyof WmConfig, v: any) => setCfg(p => ({ ...p, [k]: v }))

  // Auto-render
  useEffect(() => {
    if (!active) return
    const tf = fmtStr === 'auto' ? active.type : fmtStr
    const key = active.id + '|' + JSON.stringify(cfg) + '|' + tf + '|' + quality
    if (key === lastKey.current) return; lastKey.current = key
    setProc(true); setErr(false); const gen = ++genRef.current; let cancelled = false
    const t = setTimeout(async () => {
      try { const r = await renderWatermark(active, cfg, tf, quality, logoImgRef.current); if (cancelled || gen !== genRef.current) return; const url = URL.createObjectURL(r.blob); r.url = url; setResults(p => { const m = new Map(p); const o = m.get(active.id); if (o?.url) URL.revokeObjectURL(o.url); m.set(active.id, r); return m }); setErr(false) } catch { if (!cancelled && gen === genRef.current) setErr(true) }
      if (!cancelled && gen === genRef.current) setProc(false)
    }, 300)
    return () => { cancelled = true; clearTimeout(t) }
  }, [active?.id, cfg, fmtStr, quality])

  const downloadOne = () => { if (!result || !result.blob.size) return; saveAs(result.blob, stripExt(active!.name) + '_wm.' + ge(fmtStr, active!.type)) }
  const downloadAll = async () => {
    if (images.length === 1) return downloadOne()
    setProc(true); const zip = new JSZip(); let done = 0; const total = images.length
    const ws: Promise<void>[] = []; let cursor = 0
    const q = async (img: ImageFile) => { const tf = fmtStr === 'auto' ? img.type : fmtStr; try { const r = await renderWatermark(img, cfg, tf, quality, logoImgRef.current); zip.file(stripExt(img.name) + '_wm.' + ge(fmtStr, img.type), r.blob) } catch { }; done++ }
    for (let i = 0; i < Math.min(2, total); i++) { const w = async () => { while (cursor < total) await q(images[cursor++]) }; ws.push(w()) }
    await Promise.all(ws); saveAs(await zip.generateAsync({ type: 'blob' }), 'watermarked_images.zip'); setProc(false)
  }
  const cl = () => { genRef.current++; images.forEach(i => URL.revokeObjectURL(i.url)); results.forEach(r => { if (r.url) URL.revokeObjectURL(r.url) }); setImgs([]); setResults(new Map()); setAi(0) }

  const rm = (id: string) => { const idx = images.findIndex(i => i.id === id); const img = images[idx]; if (img) URL.revokeObjectURL(img.url); setImgs(p => p.filter(i => i.id !== id)); setResults(p => { const m = new Map(p); const o = m.get(id); if (o?.url) URL.revokeObjectURL(o.url); m.delete(id); return m }); if (active?.id === id) setAi(Math.max(0, Math.min(idx, images.length - 2))) }

  const handleLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return
    const u = URL.createObjectURL(f)
    const img = new window.Image()
    img.onload = () => { logoImgRef.current = img; if (cfg.logoUrl) URL.revokeObjectURL(cfg.logoUrl); up('logoUrl', u) }
    img.src = u
    e.target.value = ''
  }

  const Sl = ({ label, k, min, max, step = 1, unit = '' }: { label: string; k: keyof WmConfig; min: number; max: number; step?: number; unit?: string }) => (
    <div className="mb-2">
      <div className="flex justify-between text-[10px] mb-0.5"><span className="text-tertiary">{label}</span><span className="font-bold text-blue">{cfg[k] as number}{unit}</span></div>
      <input type="range" min={min} max={max} step={step} value={cfg[k] as number} onChange={e => up(k, +e.target.value)} className="w-full accent-blue h-1.5" />
    </div>
  )

  const sidebar = (
    <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-2.5 p-4">
      {active && <div className="bg-bg-subtle dark:bg-bg-raised rounded-xl p-2.5 text-[10px] text-secondary space-y-0.5"><span className="font-medium text-primary block truncate">{active.name}</span><span>{fmt(active.size)} · {active.w}×{active.h}</span></div>}

      <div className="flex gap-1">
        {(['text', 'image'] as WmType[]).map(tp => (
          <button key={tp} onClick={() => up('type', tp)} className={cn("flex-1 py-1.5 text-[10px] font-medium rounded-lg border transition-colors flex items-center justify-center gap-1", cfg.type === tp ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>
            {tp === 'text' ? <Type size={12} /> : <ImageIcon size={12} />}{t('pages.watermark.' + tp)}
          </button>
        ))}
      </div>

      {cfg.type === 'text' ? (
        <>
          <textarea value={cfg.text} onChange={e => up('text', e.target.value)} rows={3} placeholder={t('pages.watermark.textPlaceholder')} className="w-full text-xs p-2 bg-white dark:bg-bg-surface border border-border-default rounded-lg resize-y min-h-[60px]" />
          <div className="flex gap-1">
            <select value={cfg.fontFamily} onChange={e => up('fontFamily', e.target.value)} className="flex-1 text-[10px] bg-white dark:bg-bg-surface border border-border-default rounded-lg px-1.5 py-1">
              {['Arial, sans-serif', 'Georgia, serif', 'Courier New, monospace', 'Impact, sans-serif', 'Verdana, sans-serif'].map(f => <option key={f} value={f}>{f.split(',')[0]}</option>)}
            </select>
            <button onClick={() => up('fontWeight', cfg.fontWeight === 'bold' ? 'normal' : 'bold')} className={cn("px-2 py-1 text-[10px] rounded border", cfg.fontWeight === 'bold' ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary")}>B</button>
            <button onClick={() => up('fontStyle', cfg.fontStyle === 'italic' ? 'normal' : 'italic')} className={cn("px-2 py-1 text-[10px] rounded border italic", cfg.fontStyle === 'italic' ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary")}>I</button>
          </div>
          <Sl label={t('pages.watermark.fontSize')} k="fontSize" min={12} max={200} unit="px" />
          <div className="flex items-center gap-2"><span className="text-[10px] text-tertiary">{t('pages.watermark.color')}</span><input type="color" value={cfg.color.startsWith('rgba') ? '#ffffff' : cfg.color} onChange={e => up('color', e.target.value)} className="w-6 h-6 rounded cursor-pointer border-0 p-0" /></div>
        </>
      ) : (
        <>
          <button onClick={() => logoRef.current?.click()} className="w-full py-2 text-[10px] font-medium rounded-lg border border-dashed border-border-default text-secondary hover:text-primary flex items-center justify-center gap-1">
            <Plus size={12} />{t(cfg.logoUrl ? 'pages.watermark.changeLogo' : 'pages.watermark.uploadLogo')}
          </button>
          <input type="file" ref={logoRef} className="hidden" accept="image/*" onChange={handleLogo} />
          {cfg.logoUrl && <Sl label={t('pages.watermark.logoScale')} k="logoScale" min={0.05} max={2} step={0.05} />}
        </>
      )}

      <div>
        <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-1.5 block">{t('pages.watermark.position')}</label>
        <div className="grid grid-cols-3 gap-0.5">
          {POS_KEYS.map(pk => <button key={pk} onClick={() => up('position', pk)} className={cn("py-1.5 text-[10px] rounded border", cfg.position === pk ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{t(posKey(pk))}</button>)}
        </div>
        <button onClick={() => up('position', 'tile')} className={cn("w-full mt-0.5 py-1.5 text-[10px] rounded border", cfg.position === 'tile' ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{t('pages.watermark.tile')}</button>
      </div>

      <Sl label={t('pages.watermark.offsetX')} k="offsetX" min={-200} max={200} unit="px" />
      <Sl label={t('pages.watermark.offsetY')} k="offsetY" min={-200} max={200} unit="px" />
      {cfg.position === 'tile' && <Sl label={t('pages.watermark.spacing')} k="tileSpacing" min={20} max={400} unit="px" />}
      <Sl label={t('pages.watermark.rotation')} k="rotation" min={-180} max={180} unit="°" />
      <Sl label={t('pages.watermark.opacity')} k="opacity" min={0.05} max={1} step={0.05} />

      {cfg.type === 'text' && (
        <label className="flex items-center gap-2 text-[10px] cursor-pointer">
          <input type="checkbox" checked={cfg.stroke} onChange={e => up('stroke', e.target.checked)} className="rounded text-blue" /> {t('pages.watermark.stroke')}
        </label>
      )}
      <label className="flex items-center gap-2 text-[10px] cursor-pointer">
        <input type="checkbox" checked={cfg.bgPanel} onChange={e => up('bgPanel', e.target.checked)} className="rounded text-blue" /> {t('pages.watermark.background')}
      </label>

      <div>
        <label className="text-[11px] font-bold text-secondary uppercase tracking-wider mb-2 block">{t('pages.compress.outputFormat')}</label>
        <div className="grid grid-cols-2 gap-1">
          {FORMATS.map(f => <button key={f.key} onClick={() => setFmt(f.key)} className={cn("py-1.5 text-[10px] font-semibold rounded-lg border transition-colors", fmtStr === f.key ? "bg-blue-muted border-blue text-blue" : "bg-white dark:bg-bg-surface border-border-default text-secondary hover:text-primary")}>{t(f.lk)}</button>)}
        </div>
        <div className="flex justify-between text-[10px] mt-1.5"><span className="text-tertiary">{t('pages.watermark.quality')}</span><span className="text-blue font-bold">{quality}%</span></div>
        <input type="range" min="1" max="100" value={quality} onChange={e => setQuality(+e.target.value)} className="w-full accent-blue h-1" />
      </div>

    </div>
  )

  const sidebarFooter = (
    <div className="p-4 border-t border-border-default bg-bg-surface shrink-0 flex flex-col gap-3 relative z-20">
      <div className="flex gap-2">
        <button onClick={downloadOne} disabled={!result || !result.blob.size} className="flex-1 py-2.5 bg-blue hover:opacity-90 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-sm flex items-center justify-center gap-1.5"><Download size={14} />{t('pages.compress.download')}</button>
        {images.length > 1 && <button onClick={downloadAll} disabled={proc} className="flex-1 py-2.5 border border-border-default hover:bg-bg-subtle text-secondary font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5"><Archive size={14} />{t('pages.compress.downloadAll')}</button>}
        <button onClick={cl} className="py-2.5 px-3 border border-border-default hover:bg-bg-subtle text-secondary rounded-xl flex items-center justify-center gap-1 shrink-0"><Trash2 size={14} /></button>
      </div>
    </div>
  )

  return (
    <>
      <div className="flex-1 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden" onDragOver={e => { e.preventDefault(); setDr(true) }} onDragLeave={() => setDr(false)} onDrop={e => { e.preventDefault(); setDr(false); af(e.dataTransfer.files) }}>
        <input type="file" ref={fr} className="hidden" accept="image/*" multiple onChange={e => { if (e.target.files?.length) { af(e.target.files); e.target.value = '' } }} />

        {/* Mobile Header (Always Top) */}
        <div className="md:hidden px-4 py-3 border-b border-border-default flex items-center justify-between shrink-0 bg-white dark:bg-bg-surface z-20 shadow-sm">
          <h2 className="text-sm font-bold text-primary flex items-center gap-2">
            <ImageIcon size={16} className="text-blue" />
            {t('tools.addWatermark', 'Watermark')}
          </h2>
          <button onClick={() => setShowArticle(true)} className="p-1.5 text-tertiary hover:text-blue transition-colors rounded-full bg-bg-muted">
            <HelpCircle size={15} />
          </button>
        </div>

        {/* PC Left Sidebar (Always visible on PC) */}
        <div className="hidden md:flex flex-col w-[280px] lg:w-[320px] shrink-0 bg-white dark:bg-bg-surface border-r border-border-default z-10">
          <h2 className="hidden md:flex p-4 pb-0 text-sm font-bold text-primary items-center justify-between">
            <span className="flex items-center gap-2">
              <ImageIcon size={16} className="text-blue" />
              {t('tools.addWatermark', 'Watermark')}
            </span>
            <button onClick={() => setShowArticle(true)} className="p-1 text-tertiary hover:text-blue transition-colors rounded-full">
              <HelpCircle size={16} />
            </button>
          </h2>
          {images.length > 0 && (
            <>
              <div className="px-4 py-3 shrink-0 flex items-center justify-between"><span className="text-[10px] text-tertiary">{images.length} {t('pages.watermark.files')}</span></div>
              {images.length > 1 && (
                <div className="border-b border-border-default overflow-x-auto scrollbar-hide shrink-0">
                  <div className="flex gap-1.5 p-2 px-4">{images.map((img, i) => (
                    <div key={img.id} onClick={() => setAi(i)} className={cn("shrink-0 w-12 h-12 rounded-lg overflow-visible border-2 transition-all relative cursor-pointer", i === ai ? "border-blue ring-1 ring-blue" : "border-transparent opacity-60 hover:opacity-100")}>
                      <img src={img.url} className="w-full h-full object-cover rounded-lg" alt="" />
                      <button onClick={e => { e.stopPropagation(); rm(img.id) }} className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow z-10"><X size={10} /></button>
                    </div>
                  ))}</div>
                </div>
              )}
            </>
          )}
          <div className="flex-1 flex flex-col min-h-0">
            {sidebar}
            {sidebarFooter}
          </div>
        </div>
        <div className="flex-1 flex flex-col bg-white dark:bg-bg-base overflow-hidden relative">
          {dr && <div className="absolute inset-0 z-50 bg-blue-muted/50 flex items-center justify-center pointer-events-none"><div className="bg-white dark:bg-bg-surface rounded-2xl shadow-xl px-8 py-6 flex flex-col items-center gap-3"><Upload size={36} className="text-blue" /><span className="text-sm font-bold">{t('pages.compress.dropHere')}</span></div></div>}
          {active ? (
            <div className="flex-1 flex flex-col min-h-0">
              {proc && <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 bg-white/90 backdrop-blur rounded-full shadow text-xs text-secondary flex items-center gap-2"><Zap size={12} className="text-blue animate-pulse" /> {progress || t('pages.compress.processing')}</div>}
              {err && <div className="absolute top-12 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 bg-red-50 dark:bg-red-900/20 rounded-full shadow text-xs text-red flex items-center gap-1.5"><AlertTriangle size={11} /> {t('pages.watermark.error')}</div>}
              {result && (
                <button onClick={() => setCompare(!compare)} className={cn("absolute top-3 right-3 z-20 px-2.5 py-1.5 rounded-lg text-[10px] font-medium border transition-colors", compare ? "bg-blue-muted border-blue text-blue" : "bg-white/90 dark:bg-bg-surface/90 border-border-default text-secondary hover:text-primary")}>
                  <Columns size={12} className="inline mr-1" />{t('pages.watermark.compare')}
                </button>
              )}
              <div className="flex-1 min-h-0 p-4 flex items-center justify-center">
                {compare && result ? (
                  <div className="flex gap-4 w-full h-full min-h-0">
                    <div className="flex-1 flex flex-col items-center gap-1 min-h-0"><span className="text-[10px] text-secondary">{t('pages.watermark.original')}</span><div className="flex-1 min-h-0 flex items-center justify-center"><img src={active.url} className="max-w-full max-h-full object-contain" alt="" /></div></div>
                    <div className="flex-1 flex flex-col items-center gap-1 min-h-0"><span className="text-[10px] text-green">{t('pages.watermark.watermarked')}</span><div className="flex-1 min-h-0 flex items-center justify-center"><img src={result.url} className="max-w-full max-h-full object-contain" alt="" /></div></div>
                  </div>
                ) : (
                  <img src={result?.url || active.url} className="max-w-full max-h-full object-contain" alt="" />
                )}
              </div>
              {images.length > 1 && (
                <div className="shrink-0 flex items-center gap-2 px-4 py-1.5 bg-white/80 dark:bg-black/50 backdrop-blur border-t border-border-default text-[10px] text-secondary">
                  <span>{images.length} {t('pages.watermark.files')}</span>
                  <button onClick={downloadAll} disabled={proc} className="ml-auto text-blue font-medium hover:underline text-[10px]">{t('pages.compress.downloadAll')}</button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col items-center">
              <div className="w-full max-w-4xl px-4 pt-12 pb-16 mx-auto flex flex-col items-center">
                <div onClick={() => fr.current?.click()} className="w-full border-2 border-dashed border-border-default hover:border-blue hover:bg-blue/5 transition-all rounded-3xl flex flex-col items-center justify-center py-16 px-8 cursor-pointer bg-white dark:bg-bg-surface shadow-sm mb-8 group">
                  <div className="w-16 h-16 bg-blue/10 text-blue rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Upload size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-primary mb-2">{t('pages.watermark.empty.title', 'Batch Watermark')}</h3>
                  <p className="text-sm text-secondary text-center max-w-sm">{t('pages.watermark.empty.desc', 'Drag your images here to quickly add professional anti-theft watermarks entirely locally.')}</p>
                </div>
                <ToolArticleBody toolKey="watermark" />
              </div>
            </div>
          )}
        </div>

        {images.length > 0 && (
          <div className="md:hidden flex flex-col bg-white dark:bg-bg-surface border-t border-border-default shrink-0 max-h-[50vh]">
            {images.length > 1 && <div className="border-b border-border-default overflow-x-auto scrollbar-hide shrink-0"><div className="flex gap-1.5 p-2 px-4">{images.map((img, i) => <div key={img.id} onClick={() => setAi(i)} className={cn("shrink-0 w-10 h-10 rounded-lg overflow-visible border-2 cursor-pointer", i === ai ? "border-blue" : "border-transparent opacity-60")}><img src={img.url} className="w-full h-full object-cover" alt="" /></div>)}</div></div>}
            {sidebar}
            {sidebarFooter}
          </div>
        )}
      </div>
      {/* Question mark dialog logic handled by ToolArticleDialog natively if we still want it, but we removed the separate PC help button since it's now in the header. We just keep the dialog for Mobile/PC header help clicks. */}
      <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="watermark" />
    </>
  )
}
