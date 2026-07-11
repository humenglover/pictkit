import { useState, useRef, useCallback, useMemo, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Download, HelpCircle, Upload, X, Search, Undo2, ChevronUp, ChevronDown } from "lucide-react"
// Fabric.js not needed — native Canvas API used for export, CSS for preview
import { cn } from "@/utils"
import { ToolArticleDialog } from "@/components/ToolArticleDialog"
import { photoCardTemplates, frameCategories, type PhotoCardTemplate } from "@/data/photoFrameTemplates"

const MAX_FILE_SIZE = 30 * 1024 * 1024

const categoryArtwork: Record<PhotoCardTemplate["category"], { ink: string; accent: string; pattern: string }> = {
  minimal: { ink: "#20242b", accent: "#c7ced8", pattern: "linear-gradient(135deg, transparent 49.5%, rgba(30,35,42,.12) 50%, transparent 50.5%)" },
  blur: { ink: "#fff", accent: "rgba(255,255,255,.74)", pattern: "radial-gradient(circle at 20% 20%, rgba(255,255,255,.45), transparent 28%), radial-gradient(circle at 80% 80%, rgba(255,255,255,.28), transparent 30%)" },
  wedding: { ink: "#9b763d", accent: "#d6b574", pattern: "radial-gradient(ellipse at 50% 0%, rgba(214,181,116,.22), transparent 45%)" },
  travel: { ink: "#264c5f", accent: "#c88242", pattern: "repeating-linear-gradient(135deg, transparent 0 9px, rgba(38,76,95,.1) 9px 10px)" },
  vintage: { ink: "#573b2b", accent: "#b77a47", pattern: "repeating-linear-gradient(90deg, rgba(87,59,43,.07) 0 1px, transparent 1px 5px)" },
  bw: { ink: "#fff", accent: "#9ea3aa", pattern: "linear-gradient(90deg, transparent 47%, rgba(255,255,255,.24) 47% 53%, transparent 53%)" },
  baby: { ink: "#8d6f82", accent: "#e7b8c8", pattern: "radial-gradient(circle, rgba(231,184,200,.32) 0 2px, transparent 2.5px) 0 0/16px 16px" },
  holiday: { ink: "#b74450", accent: "#e1ad52", pattern: "radial-gradient(circle at 20% 20%, rgba(225,173,82,.35) 0 2px, transparent 3px) 0 0/21px 21px" },
}

function TemplateDecorations({ template, compact = false }: { template: PhotoCardTemplate; compact?: boolean }) {
  const art = categoryArtwork[template.category]
  const pad = compact ? "7%" : "5%"
  return <>
    <div className="absolute inset-0 pointer-events-none" style={{ background: art.pattern, opacity: template.category === "blur" ? .85 : .7 }} />
    {template.category === "wedding" && <><div className="absolute left-[8%] top-[9%] h-7 w-7 rounded-full border border-[#d6b574]/70" /><div className="absolute right-[8%] bottom-[10%] h-10 w-10 rounded-full border border-[#d6b574]/60" /></>}
    {template.category === "travel" && <div className="absolute left-[7%] right-[7%] bottom-[7%] border-t border-dashed border-[#c88242]" />}
    {template.category === "vintage" && <><div className="absolute left-0 right-0 top-[7%] h-2 bg-[#573b2b]/80" /><div className="absolute left-0 right-0 bottom-[7%] h-2 bg-[#573b2b]/80" /></>}
    {template.category === "bw" && <div className="absolute right-[7%] top-[7%] text-[7px] tracking-[.24em] text-white/70">ARCHIVE</div>}
    {template.category === "minimal" && <div className="absolute" style={{ left: pad, right: pad, bottom: pad, height: 1, background: art.accent }} />}
  </>
}

function drawDesignMarks(ctx: CanvasRenderingContext2D, template: PhotoCardTemplate, w: number, h: number) {
  const art = categoryArtwork[template.category]
  ctx.save()
  if (template.category === "minimal") {
    ctx.strokeStyle = art.accent; ctx.lineWidth = 2; ctx.strokeRect(w * .055, h * .055, w * .89, h * .89)
    ctx.fillStyle = art.ink; ctx.fillRect(w * .1, h * .12, w * .09, 3)
  } else if (template.category === "blur") {
    const gradient = ctx.createRadialGradient(w * .2, h * .15, 0, w * .2, h * .15, w * .42)
    gradient.addColorStop(0, "rgba(255,255,255,.32)"); gradient.addColorStop(1, "rgba(255,255,255,0)")
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = "rgba(255,255,255,.48)"; ctx.lineWidth = 2; ctx.strokeRect(w * .06, h * .06, w * .88, h * .88)
  } else if (template.category === "wedding") {
    ctx.strokeStyle = art.accent; ctx.lineWidth = 3; ctx.strokeRect(w * .055, h * .055, w * .89, h * .89)
    ctx.beginPath(); ctx.arc(w * .12, h * .12, 20, 0, Math.PI * 2); ctx.arc(w * .88, h * .88, 28, 0, Math.PI * 2); ctx.stroke()
  } else if (template.category === "travel") {
    ctx.strokeStyle = art.accent; ctx.setLineDash([12, 9]); ctx.lineWidth = 3; ctx.strokeRect(w * .06, h * .06, w * .88, h * .88); ctx.setLineDash([])
    ctx.fillStyle = art.ink; ctx.fillRect(w * .08, h * .88, w * .18, 5)
  } else if (template.category === "vintage") {
    ctx.fillStyle = "rgba(70,45,30,.78)"; ctx.fillRect(0, h * .055, w, 16); ctx.fillRect(0, h * .93, w, 16)
    ctx.fillStyle = template.frame.color; for (let x = 22; x < w; x += 55) { ctx.fillRect(x, h * .055, 25, 16); ctx.fillRect(x, h * .93, 25, 16) }
  } else if (template.category === "bw") {
    ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 2; ctx.strokeRect(w * .06, h * .06, w * .88, h * .88)
    ctx.fillStyle = art.accent; ctx.fillRect(w * .08, h * .1, w * .18, 4); ctx.fillRect(w * .74, h * .9, w * .18, 4)
  } else if (template.category === "baby" || template.category === "holiday") {
    ctx.fillStyle = art.accent; for (let x = w * .09; x < w * .94; x += 70) for (let y = h * .08; y < h * .92; y += 70) { ctx.globalAlpha = .45; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill() }
    ctx.globalAlpha = 1; ctx.strokeStyle = art.accent; ctx.lineWidth = 3; ctx.strokeRect(w * .06, h * .06, w * .88, h * .88)
  }
  ctx.restore()
}

export default function PhotoFrame() {
  const { t } = useTranslation()
  const [showArticle, setShowArticle] = useState(false)

  const [template, setTemplate] = useState(photoCardTemplates[0])
  const [photoSrc, setPhotoSrc] = useState<string | null>(null)
  const [adjustFrameWidth, setAdjustFrameWidth] = useState(-1) // -1 = use template default
  const frameW = adjustFrameWidth >= 0 ? adjustFrameWidth : template.frame.width
  const fileInputRef = useRef<HTMLInputElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)

  // Text values for editable text slots
  const [textValues, setTextValues] = useState<string[]>([])
  useEffect(() => { setTextValues(template.elements.filter(e => e.type === 'text').map(e => e.default || '')) }, [template])

  // Photo history for undo
  const photoHistoryRef = useRef<string[]>([])
  const [canUndo, setCanUndo] = useState(false)

  // UI
  const [activeTab, setActiveTab] = useState<'frames' | 'settings'>('frames')
  const [templateSearch, setTemplateSearch] = useState("")
  const [templateCategory, setTemplateCategory] = useState<string>("all")
  const [toast, setToast] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [mobileTab, setMobileTab] = useState<'frames' | 'settings'>('frames')
  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000) }

  const textSlots = template.elements.filter(e => e.type === 'text')
  const imageSlot = template.elements.find(e => e.type === 'image')

  // === Photo ===
  const handleFileUpload = useCallback((file: File) => {
    if (file.size > MAX_FILE_SIZE) { showToast(t("pages.photoFrame.fileTooBig")); return }
    if (photoSrc) { photoHistoryRef.current.push(photoSrc); setCanUndo(true) }
    const r = new FileReader(); r.onload = e => setPhotoSrc(e.target?.result as string); r.readAsDataURL(file)
  }, [photoSrc])
  const handleClear = () => { setPhotoSrc(null); setTextValues(template.elements.filter(e => e.type === 'text').map(e => e.default || '')); photoHistoryRef.current = []; setCanUndo(false) }
  const undo = () => { if (photoHistoryRef.current.length === 0) return; setPhotoSrc(photoHistoryRef.current.pop()!); setCanUndo(photoHistoryRef.current.length > 0) }
  useEffect(() => { const h = (e: KeyboardEvent) => { if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return; if ((e.ctrlKey || e.metaKey) && e.key === "z") { e.preventDefault(); undo() } }; window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h) }, [photoSrc])

  // === Template ===
  const selectTemplate = useCallback((t2: typeof photoCardTemplates[0]) => { setTemplate(t2); setAdjustFrameWidth(-1); photoHistoryRef.current = []; setCanUndo(false) }, [])

  // === Export ===
  const doExport = useCallback(async (fmt: "png" | "jpg") => {
    const w = template.width; const h = template.height; const fw = frameW
    const cvs = document.createElement("canvas"); cvs.width = w; cvs.height = h
    const ctx = cvs.getContext("2d")!; if (!ctx) return

    // 1. Background fill
    ctx.fillStyle = template.frame.color; ctx.fillRect(0, 0, w, h)

    // 2. Optional shadow (drawn as outset box)
    if (template.frame.shadow) {
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = template.frame.shadowBlur * 2
      ctx.shadowOffsetX = 0; ctx.shadowOffsetY = template.frame.shadowBlur
      // Draw a rounded rect behind the frame
      const r2 = template.frame.radius + fw
      ctx.beginPath(); ctx.moveTo(r2, 0); ctx.lineTo(w - r2, 0); ctx.quadraticCurveTo(w, 0, w, r2); ctx.lineTo(w, h - r2); ctx.quadraticCurveTo(w, h, w - r2, h); ctx.lineTo(r2, h); ctx.quadraticCurveTo(0, h, 0, h - r2); ctx.lineTo(0, r2); ctx.quadraticCurveTo(0, 0, r2, 0); ctx.closePath()
      ctx.fillStyle = 'transparent'; ctx.fill(); ctx.restore()
    }

    // 3. Blur background
    if (template.blurBackground && photoSrc) {
      try { const bg = await new Promise<HTMLImageElement>(r => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => r(i); i.onerror = () => r(null as any); i.src = photoSrc }); if (bg) { ctx.save(); ctx.filter = 'blur(30px) brightness(0.6)'; ctx.globalAlpha = 0.55; ctx.drawImage(bg, -w * 0.1, -h * 0.1, w * 1.2, h * 1.2); ctx.restore() } } catch (_) { }
    }
    // 3.5. Category artwork makes each template feel like a finished design,
    // while still leaving the photo and editable copy as the visual focus.
    drawDesignMarks(ctx, template, w, h)

    // 4. Inner clip (rounded corners for content)
    const ix = fw; const iy = fw; const iw = w - fw * 2; const ih = h - fw * 2; const r = template.frame.radius
    ctx.save()
    ctx.beginPath(); ctx.moveTo(ix + r, iy); ctx.lineTo(ix + iw - r, iy); ctx.quadraticCurveTo(ix + iw, iy, ix + iw, iy + r); ctx.lineTo(ix + iw, iy + ih - r); ctx.quadraticCurveTo(ix + iw, iy + ih, ix + iw - r, iy + ih); ctx.lineTo(ix + r, iy + ih); ctx.quadraticCurveTo(ix, iy + ih, ix, iy + ih - r); ctx.lineTo(ix, iy + r); ctx.quadraticCurveTo(ix, iy, ix + r, iy); ctx.closePath(); ctx.clip()

    // 5. Photo (contain within slot)
    if (photoSrc && imageSlot) {
      try { const img = await new Promise<HTMLImageElement>(r => { const i2 = new Image(); i2.crossOrigin = 'anonymous'; i2.onload = () => r(i2); i2.onerror = () => r(null as any); i2.src = photoSrc }); if (img) { const sx = ix + (imageSlot.x / w) * iw; const sy = iy + (imageSlot.y / h) * ih; const sw = (imageSlot.width / w) * iw; const sh = (imageSlot.height / h) * ih; const sc = Math.min(sw / img.width, sh / img.height); const pw = img.width * sc; const ph = img.height * sc; ctx.drawImage(img, sx + (sw - pw) / 2, sy + (sh - ph) / 2, pw, ph) } } catch (_) { }
    }

    // 6. Texts
    template.elements.filter(e => e.type === 'text').forEach((el, i) => {
      const val = textValues[i]; if (!val) return
      const st = el.style!; const tx = ix + (el.x / w) * iw; const ty = iy + (el.y / h) * ih
      ctx.font = `600 ${st.fontSize}px ${st.fontFamily}`; ctx.fillStyle = st.color; ctx.textAlign = (st.align || 'center') as CanvasTextAlign; ctx.textBaseline = 'middle'
      ctx.fillText(val, tx, ty)
    })

    ctx.restore() // remove clip

    // 7. Output
    cvs.toBlob(blob => { if (blob) { const u = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = u; a.download = `photo-card-${Date.now()}.${fmt}`; a.click(); URL.revokeObjectURL(u) } }, `image/${fmt === "jpg" ? "jpeg" : "png"}`, 0.95)
  }, [template, photoSrc, textValues, imageSlot, frameW])

  // === Filtered ===
  const filtered = useMemo(() => {
    let l = photoCardTemplates; if (templateCategory !== "all") l = l.filter(t2 => t2.category === templateCategory)
    if (templateSearch) { const q = templateSearch.toLowerCase(); l = l.filter(t2 => t2.name.toLowerCase().includes(q)) }
    return l
  }, [templateSearch, templateCategory])

  // === Preview (pure CSS) ===
  const aspectRatio = template.width / template.height
  const Preview = () => (
    <div ref={previewRef} className="w-full h-full relative overflow-hidden" style={{ backgroundColor: template.frame.color, padding: frameW, borderRadius: `${template.frame.radius + frameW}px`, boxShadow: template.frame.shadow ? `0 ${template.frame.shadowBlur * 2}px ${template.frame.shadowBlur * 4}px rgba(0,0,0,0.25)` : undefined }}>
      {template.blurBackground && (
        <div className="absolute inset-0 overflow-hidden" style={{ borderRadius: `${template.frame.radius}px` }}>
          <div className="w-full h-full" style={{ background: `linear-gradient(135deg, ${template.previewBg}, ${template.frame.color}, ${template.previewBg})`, filter: 'blur(20px)' }} />
          {photoSrc && <img src={photoSrc} alt="" className="absolute inset-0 w-full h-full object-cover scale-110 opacity-60" style={{ filter: 'blur(30px)' }} crossOrigin="anonymous" />}
        </div>
      )}
      <div className="relative h-full w-full" style={{ borderRadius: template.frame.radius, overflow: 'hidden', backgroundColor: template.blurBackground ? 'transparent' : template.frame.color }}>
        <TemplateDecorations template={template} />
        {template.blurBackground && (
          <div className="absolute" style={{ left: 18, top: 18, right: 18, bottom: 18, backgroundColor: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: Math.max(0, template.frame.radius - 4) }} />
        )}
        {imageSlot && (
          <div className="absolute overflow-hidden bg-gray-200/50 flex items-center justify-center" style={{ left: `${(imageSlot.x / template.width) * 100}%`, top: `${(imageSlot.y / template.height) * 100}%`, width: `${(imageSlot.width / template.width) * 100}%`, height: `${(imageSlot.height / template.height) * 100}%`, borderRadius: template.blurBackground ? 16 : 4, boxShadow: template.blurBackground ? '0 8px 32px rgba(0,0,0,0.2)' : undefined }}>
            {photoSrc ? <img src={photoSrc} alt="" className="w-full h-full object-contain" crossOrigin="anonymous" /> : <span className="text-gray-400 text-xs">{t("pages.photoFrame.upload")}</span>}
          </div>
        )}
        {template.elements.filter(e => e.type === 'text').map((el, i) => {
          const s = el.style!; const val = textValues[i]
          return (
            <div key={i} className="absolute pointer-events-none" style={{ left: `${(el.x / template.width) * 100}%`, top: `${(el.y / template.height) * 100}%`, transform: 'translate(-50%, -50%)', textAlign: (s.align || 'center') as any, maxWidth: `${(el.width / template.width) * 100}%`, textShadow: template.blurBackground ? '0 2px 8px rgba(0,0,0,0.3)' : undefined }}>
              <span style={{ fontFamily: s.fontFamily, fontSize: `clamp(10px, ${(s.fontSize / template.width) * 100}vw, ${s.fontSize * 0.7}px)`, color: s.color, fontWeight: 600, wordBreak: 'break-word' }}>{val}</span>
            </div>
          )
        })}
      </div>
    </div>
  )

  return (
    <div className="flex-1 flex flex-col min-h-0 min-w-0 bg-bg-base theme-transition w-full overflow-hidden">
      <input type="file" ref={fileInputRef} accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e => { if (e.target.files?.[0]) handleFileUpload(e.target.files[0]); e.target.value = "" }} />
      {/* Top Bar */}
      <div className="flex h-10 shrink-0 border-b border-border-default bg-white dark:bg-bg-surface px-3 items-center justify-between">
        <span className="text-[12px] font-bold text-primary truncate">{template.name}</span>
        <div className="flex items-center gap-1">
          {photoSrc && <button onClick={undo} disabled={!canUndo} className="px-2 py-1 rounded text-[10px] font-bold text-secondary hover:text-primary hover:bg-bg-subtle disabled:opacity-30 flex items-center gap-0.5"><Undo2 size={12} />{t("pages.photoFrame.undo")}</button>}
          <button onClick={() => doExport("png")} className="px-2 py-1 rounded text-[10px] font-bold bg-primary text-white hover:opacity-90 flex items-center gap-0.5"><Download size={12} />PNG</button>
          <button onClick={() => doExport("jpg")} className="px-2 py-1 rounded text-[10px] font-bold text-secondary hover:text-primary hover:bg-bg-subtle">JPG</button>
          <span className="w-px h-3 bg-border-default mx-0.5" />
          <button onClick={handleClear} className="px-2 py-1 rounded text-[10px] font-bold text-secondary hover:text-red hover:bg-red/10 flex items-center gap-1"><X size={11} />{t("pages.photoFrame.clear")}</button>
          <button onClick={() => setShowArticle(true)} className="ml-0.5 w-6 h-6 rounded-full flex items-center justify-center text-secondary hover:text-primary"><HelpCircle size={14} /></button>
        </div>
      </div>
      {/* Main Body */}
      <div className="flex-1 flex flex-row min-h-0">
        {/* Desktop Sidebar */}
        <div className="hidden md:flex flex-col w-[280px] shrink-0 bg-white dark:bg-bg-surface border-r border-border-default">
          <div className="shrink-0 px-3 py-2.5 border-b border-border-default space-y-2">
            <button onClick={() => fileInputRef.current?.click()} className="w-full py-2.5 rounded-xl bg-blue text-white font-bold text-xs flex items-center justify-center gap-2 hover:opacity-90"><Upload size={14} />{photoSrc ? t("pages.photoFrame.changePhoto") : t("pages.photoFrame.upload")}</button>
            <div className="flex gap-1">{!photoSrc && <><button onClick={() => doExport("png")} className="flex-1 py-2 rounded-lg bg-bg-subtle hover:bg-bg-muted text-[11px] font-medium text-primary">PNG</button><button onClick={() => doExport("jpg")} className="flex-1 py-2 rounded-lg bg-bg-subtle hover:bg-bg-muted text-[11px] font-medium text-primary">JPG</button></>}</div>
          </div>
          <div className="flex shrink-0 border-b border-border-default">
            {[{ id: 'frames' as const, label: t("pages.photoFrame.tabFrames") }, { id: 'settings' as const, label: t("pages.photoFrame.tabSettings") }].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={cn("flex-1 py-2 text-[10px] font-bold border-b-2 transition-all", activeTab === tab.id ? "text-blue border-blue" : "text-secondary border-transparent hover:text-primary hover:bg-bg-subtle")}>{tab.label}</button>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar p-3">
            {/* Templates */}
            {activeTab === 'frames' && <div className="space-y-3">
              <div className="relative"><Search size={14} className="absolute left-2.5 top-2.5 text-secondary" /><input type="text" value={templateSearch} onChange={e => setTemplateSearch(e.target.value)} placeholder={t("pages.photoFrame.searchTemplates")} className="w-full pl-8 pr-3 py-2 text-xs bg-white dark:bg-bg-surface border border-border-default rounded-lg text-primary focus:outline-none focus:ring-1 focus:ring-blue" /></div>
              <div className="flex gap-1 flex-wrap">{frameCategories.map(c => <button key={c.id} onClick={() => setTemplateCategory(c.id)} className={cn("px-2.5 py-1 rounded-full text-[10px] font-bold", templateCategory === c.id ? "bg-blue text-white" : "bg-bg-subtle text-secondary hover:text-primary hover:bg-bg-muted")}>{t(`pages.photoFrame.${c.key}`)}</button>)}</div>
              <div className="grid grid-cols-2 gap-2">
                {filtered.map(t2 => (
                  <button key={t2.id} onClick={() => selectTemplate(t2)} className={cn("flex flex-col rounded-xl overflow-hidden border-2 transition-all duration-200 hover:scale-[1.02] hover:shadow-lg", template.id === t2.id ? "border-blue shadow-md ring-1 ring-blue/20" : "border-transparent hover:border-blue/30")}>
                    <div style={{ aspectRatio: `${t2.width / t2.height}`, backgroundColor: t2.previewBg, padding: '4px' }}>
                      <div className="relative w-full h-full overflow-hidden rounded-lg" style={{ backgroundColor: t2.frame.color, boxShadow: t2.frame.shadow ? `0 ${t2.frame.shadowBlur * 0.5}px ${t2.frame.shadowBlur}px rgba(0,0,0,0.15)` : undefined }}>
                        {t2.blurBackground && <div className="absolute inset-0 opacity-50" style={{ background: `linear-gradient(135deg, ${t2.previewBg} 0%, ${t2.frame.color} 100%)` }} />}
                        <TemplateDecorations template={t2} compact />
                        <div className="absolute overflow-hidden" style={{ left: `${(t2.elements.find(e => e.type === 'image')?.x || 200) / t2.width * 100}%`, top: `${(t2.elements.find(e => e.type === 'image')?.y || 200) / t2.height * 100}%`, width: `${(t2.elements.find(e => e.type === 'image')?.width || 600) / t2.width * 100}%`, height: `${(t2.elements.find(e => e.type === 'image')?.height || 600) / t2.height * 100}%`, background: 'linear-gradient(145deg, #8793a1, #d9c7ad 48%, #58616d)', borderRadius: t2.blurBackground ? '8px' : '2px', boxShadow: '0 3px 10px rgba(0,0,0,.16)' }}><div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/30 to-transparent" /></div>
                      </div>
                    </div>
                    <span className="text-[10px] font-medium text-secondary px-2 py-1.5 truncate text-center bg-white dark:bg-bg-surface">{t2.name}</span>
                  </button>
                ))}
              </div>
            </div>}
            {activeTab === 'settings' && <div className="space-y-4">
              {textSlots.length > 0 && <div className="space-y-3">
                <p className="text-[10px] font-bold text-secondary uppercase tracking-wider">{t("pages.photoFrame.tabText")}</p>
                {textSlots.map((el, i) => (
                  <div key={i}>
                    <label className="text-[10px] font-bold text-secondary mb-1 block">{`${t("pages.photoFrame.tabText")} ${i + 1}`}</label>
                    <input type="text" value={textValues[i] || ''} onChange={e => { const nv = [...textValues]; nv[i] = e.target.value; setTextValues(nv) }} placeholder={el.default || t("pages.photoFrame.inputPlaceholder")!} className="w-full px-3 py-2 text-xs bg-white dark:bg-bg-surface border border-border-default rounded-lg text-primary focus:outline-none focus:ring-1 focus:ring-blue" />
                    {el.style && <p className="text-[9px] text-secondary/60 mt-0.5">{el.style.fontFamily} · {el.style.fontSize}px</p>}
                  </div>
                ))}
              </div>}
              <div className="h-px bg-border-default" />
              <div>
                <div className="flex justify-between mb-1"><span className="text-[11px] font-bold text-secondary">{t("pages.photoFrame.frameWidthLabel")}</span><span className="text-[11px] font-mono text-blue">{frameW}px</span></div>
                <input type="range" min={0} max={120} value={frameW} onChange={e => setAdjustFrameWidth(Number(e.target.value))} className="w-full accent-blue" />
                {adjustFrameWidth >= 0 && <button onClick={() => setAdjustFrameWidth(-1)} className="text-[10px] text-blue mt-1">{t("pages.photoFrame.resetDefault")}</button>}
              </div>
              <div className="h-px bg-border-default" />
              <p className="text-[10px] text-secondary"><span className="font-bold text-primary">{template.name}</span> · {template.width}×{template.height} · {template.blurBackground ? t("pages.photoFrame.typeBlur") : t("pages.photoFrame.typeStandard")} · {textSlots.length}{t("pages.photoFrame.textCount")}</p>
            </div>}
          </div>
        </div>

        {/* Preview Area */}
        <div className="flex-1 flex flex-col min-h-0 bg-bg-base">
          {toast && <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 bg-white dark:bg-bg-surface border border-border-default rounded-xl shadow-lg text-xs font-bold text-primary animate-in fade-in">{toast}<button onClick={() => setToast(null)} className="ml-2 text-secondary hover:text-primary"><X size={12} className="inline" /></button></div>}
          <div className="flex-1 flex items-center justify-center p-1 sm:p-3 md:p-6 bg-[#F9FAFB] dark:bg-[#1a1a2e] overflow-hidden">
            <div className="w-full max-w-full sm:max-w-[480px] md:max-w-[540px] max-h-full" style={{ aspectRatio: `${aspectRatio}` }}>
              <Preview />
            </div>
            {!photoSrc && <div onClick={() => fileInputRef.current?.click()} className="absolute inset-0 flex items-center justify-center cursor-pointer bg-[#F9FAFB] dark:bg-[#1a1a2e] z-10"><div className="border-2 border-dashed border-border-default hover:border-blue/50 rounded-2xl p-8 sm:p-12 flex flex-col items-center gap-4 transition-all group bg-white dark:bg-bg-surface shadow-sm mx-4 max-w-md w-[90%]"><div className="w-16 h-16 bg-bg-subtle rounded-2xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform"><Upload size={30} /></div><h3 className="text-lg sm:text-xl font-bold text-primary text-center">{t("pages.photoFrame.uploadHint")}</h3><p className="text-xs sm:text-sm text-secondary text-center">{t("pages.photoFrame.uploadDesc")}</p></div></div>}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Bar */}
      <div className="md:hidden flex flex-col bg-white dark:bg-bg-surface border-t border-border-default shrink-0 z-20">
        {!photoSrc ? (
          <div className="px-3 py-2">
            <button onClick={() => fileInputRef.current?.click()} className="w-full py-3 rounded-xl bg-blue text-white font-bold text-sm flex items-center justify-center gap-2"><Upload size={18} />{t("pages.photoFrame.upload")}</button>
          </div>
        ) : (
          <>
        <div className="flex items-center px-3 py-1.5 gap-2">
          <button onClick={() => fileInputRef.current?.click()} className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-bg-subtle"><Upload size={16} /></button>
          <button onClick={undo} disabled={!canUndo} className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-secondary disabled:opacity-30 hover:text-primary"><Undo2 size={15} /></button>
          <span className="text-[10px] font-medium text-primary truncate flex-1 text-center">{template.name}</span>
          <button onClick={() => doExport("png")} className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-primary hover:bg-blue/10"><Download size={15} /></button>
          <button onClick={() => setMobileOpen(!mobileOpen)} className={cn("shrink-0 w-8 h-8 rounded-lg flex items-center justify-center", mobileOpen ? "bg-primary text-white" : "text-secondary hover:text-primary hover:bg-bg-subtle")}>{mobileOpen ? <ChevronDown size={16} /> : <ChevronUp size={16} />}</button>
        </div>
        {mobileOpen && (
          <div className="border-t border-border-default/40">
            <div className="flex border-b border-border-default/40 px-3">
              {([{ id: 'frames' as const, label: t("pages.photoFrame.tabFrames") }, { id: 'settings' as const, label: t("pages.photoFrame.tabSettings") }]).map(t => (
                <button key={t.id} onClick={() => setMobileTab(t.id)} className={cn("flex-1 py-2 text-[11px] font-bold border-b-2 transition-all", mobileTab === t.id ? "text-blue border-blue" : "text-secondary border-transparent")}>{t.label}</button>
              ))}
            </div>
            <div className="h-[28vh] overflow-y-auto custom-scrollbar p-3">
              {mobileTab === 'frames' && <div className="grid grid-cols-3 gap-2">{filtered.map(t2 => (
                <button key={t2.id} onClick={() => { selectTemplate(t2); setMobileOpen(false) }} className={cn("flex flex-col rounded-xl overflow-hidden border-2", template.id === t2.id ? "border-blue shadow-sm" : "border-transparent")}>
                  <div className="relative overflow-hidden" style={{ aspectRatio: `${t2.width / t2.height}`, backgroundColor: t2.previewBg, padding: '3px' }}><div className="relative overflow-hidden" style={{ backgroundColor: t2.frame.color, width: '100%', height: '100%', borderRadius: `${t2.frame.radius * 0.2}px` }}><TemplateDecorations template={t2} compact /><div className="absolute" style={{ left: `${(t2.elements.find(e => e.type === 'image')?.x || 200) / t2.width * 100}%`, top: `${(t2.elements.find(e => e.type === 'image')?.y || 200) / t2.height * 100}%`, width: `${(t2.elements.find(e => e.type === 'image')?.width || 600) / t2.width * 100}%`, height: `${(t2.elements.find(e => e.type === 'image')?.height || 600) / t2.height * 100}%`, background: 'linear-gradient(145deg, #8793a1, #d9c7ad 48%, #58616d)', borderRadius: '2px' }} /></div></div>
                  <span className="text-[9px] text-secondary px-1.5 py-1 truncate text-center bg-white dark:bg-bg-surface">{t2.name}</span>
                </button>
              ))}</div>}
              {mobileTab === 'settings' && <div className="space-y-2">
                {textSlots.length > 0 && textSlots.map((el, i) => (
                  <input key={i} type="text" value={textValues[i] || ''} onChange={e => { const nv = [...textValues]; nv[i] = e.target.value; setTextValues(nv) }} placeholder={el.default || t("pages.photoFrame.inputPlaceholder")!} className="w-full px-3 py-2 text-xs bg-white dark:bg-bg-surface border border-border-default rounded-lg text-primary focus:outline-none focus:ring-1 focus:ring-blue" />
                ))}
                <div><div className="flex justify-between mb-1"><span className="text-[10px] font-bold text-secondary">{t("pages.photoFrame.frameWidthLabel")}: {frameW}px</span></div><input type="range" min={0} max={120} value={frameW} onChange={e => setAdjustFrameWidth(Number(e.target.value))} className="w-full accent-blue" /></div>
              </div>}
            </div>
          </div>
        )}
        </>
        )}
      </div>
      <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="photoFrame" />
    </div>
  )
}
