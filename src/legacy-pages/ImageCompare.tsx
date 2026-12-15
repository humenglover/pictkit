"use client";

import { useState, useRef, useEffect, useCallback } from "react"
import { useTranslation } from "react-i18next"
import {
  Upload, Columns2, GripHorizontal, Zap, ArrowLeftRight,
  ZoomIn, ZoomOut, RotateCcw, Download, Maximize2,
  HelpCircle, FileImage, HardDrive, X
} from "lucide-react"
import { cn } from "@/utils"
import { useTheme } from "@/contexts/ThemeContext"
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog"

type CompareMode = "side-by-side" | "slider" | "flicker"
type AlignMode = "fit" | "original" | "synced"

/** Unified per-image state — no more state+ref split */
interface ImageSlot {
  info: {
    file: File | null
    width: number
    height: number
    size: number
    format: string
  }
  /** Preview blob URL (retained until replaced) */
  previewUrl: string
  /** Loaded HTMLImageElement ready for canvas */
  img: HTMLImageElement
}

const MAX_FILE_SIZE = 50 * 1024 * 1024 // 50 MB
const MAX_PIXELS = 80_000_000 // 80 MP

export default function ImageCompare() {
  const { t } = useTranslation()
  const { theme } = useTheme()
  const [showArticle, setShowArticle] = useState(false)

  const [slotA, setSlotA] = useState<ImageSlot | null>(null)
  const [slotB, setSlotB] = useState<ImageSlot | null>(null)

  const [mode, setMode] = useState<CompareMode>("slider")
  const [alignMode, setAlignMode] = useState<AlignMode>("fit")
  const [sliderPos, setSliderPos] = useState(50)
  const [dragging, setDragging] = useState(false)
  const [exportDir, setExportDir] = useState<"horizontal" | "vertical">("horizontal")

  const [flickerShow, setFlickerShow] = useState(false)
  const [flickerSpeed, setFlickerSpeed] = useState(500)
  const flickerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const [zoom, setZoom] = useState(1)
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 })
  const [activeTab, setActiveTab] = useState<"upload" | "settings" | "info">("upload")

  // Pinch state — stores starting values for smooth zoom toward center
  const pinchRef = useRef({ active: false, dist0: 0, zoom0: 1, midX: 0, midY: 0, panX0: 0, panY0: 0 })
  const panRef = useRef({ active: false, lastX: 0, lastY: 0 })

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const renderCanvasRef = useRef<() => void>(() => { })
  const fileInputARef = useRef<HTMLInputElement>(null)
  const fileInputBRef = useRef<HTMLInputElement>(null)

  // ---- Cleanup on unmount ----
  useEffect(() => {
    return () => {
      if (slotA?.previewUrl) URL.revokeObjectURL(slotA.previewUrl)
      if (slotB?.previewUrl) URL.revokeObjectURL(slotB.previewUrl)
      if (flickerRef.current) clearInterval(flickerRef.current)
    }
  }, [])

  // ---- Flicker interval (defensive) ----
  useEffect(() => {
    if (flickerRef.current) clearInterval(flickerRef.current)
    if (mode === "flicker" && slotA && slotB) {
      flickerRef.current = setInterval(() => setFlickerShow(p => !p), flickerSpeed)
    }
    if (mode !== "flicker") setFlickerShow(false)
    return () => { if (flickerRef.current) clearInterval(flickerRef.current) }
  }, [mode, flickerSpeed, slotA, slotB])

  // ---- Image loading (with EXIF fix via createImageBitmap) ----
  const loadImage = useCallback(async (file: File, side: "A" | "B") => {
    // Size guard
    if (file.size > MAX_FILE_SIZE) { alert(t("pages.imageCompare.fileTooBig", "File too large. Please select an image under 50MB")); return }
    const previewUrl = URL.createObjectURL(file)
    const img = new Image()
    try {
      // Use createImageBitmap for correct EXIF orientation
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image", premultiplyAlpha: "premultiply" })
      // Also load the blob URL for preview display
      await new Promise<void>((resolve, reject) => { img.onload = () => resolve(); img.onerror = reject; img.src = previewUrl })
      // Pixel guard
      if (bitmap.width * bitmap.height > MAX_PIXELS) { alert(t("pages.imageCompare.imageTooBig", "Image resolution too high. Please use an image under 80 MP")); bitmap.close(); URL.revokeObjectURL(previewUrl); return }
      bitmap.close()
      const newSlot: ImageSlot = {
        info: { file, width: img.width, height: img.height, size: file.size, format: file.type.replace("image/", "").toUpperCase() || "PNG" },
        previewUrl,
        img,
      }
      const setSlot = side === "A" ? setSlotA : setSlotB
      setSlot((prev) => { if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl); return newSlot })
    } catch { URL.revokeObjectURL(previewUrl) }
  }, [t])

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>, side: "A" | "B") => {
    if (e.target.files?.[0]) loadImage(e.target.files[0], side)
    e.target.value = ""
  }

  // Paste
  useEffect(() => {
    const h = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items; if (!items) return
      for (let i = 0; i < items.length; i++) { if (items[i].type.startsWith("image")) { const f = items[i].getAsFile(); if (f) { if (!slotA) loadImage(f, "A"); else if (!slotB) loadImage(f, "B"); } break } }
    }
    window.addEventListener("paste", h); return () => window.removeEventListener("paste", h)
  }, [slotA, slotB, loadImage])

  // Swap — atomic (both state + refs update together now)
  const swap = () => { setSlotA(slotB); setSlotB(slotA) }
  const clearA = () => { if (slotA?.previewUrl) URL.revokeObjectURL(slotA.previewUrl); setSlotA(null) }
  const clearB = () => { if (slotB?.previewUrl) URL.revokeObjectURL(slotB.previewUrl); setSlotB(null) }

  // ---- Canvas rendering ----
  const drawImgFit = useCallback((ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, cw: number, ch: number, z: number) => {
    const iw = img.width; const ih = img.height
    let scale: number
    if (alignMode === "synced") {
      // Use the smaller of the two images as the reference scale
      const refW = slotA && slotB ? Math.min(slotA.info.width, slotB.info.width) : iw
      const refH = slotA && slotB ? Math.min(slotA.info.height, slotB.info.height) : ih
      const s = Math.min(cw / refW, ch / refH) * z
      scale = s
      const dw = iw * scale; const dh = ih * scale
      ctx.drawImage(img, x + (cw - dw) / 2 + panRef2.current.x, y + (ch - dh) / 2 + panRef2.current.y, dw, dh)
    } else if (alignMode === "original") {
      scale = z
      ctx.drawImage(img, x + (cw - iw * z) / 2 + panOffset.x, y + (ch - ih * z) / 2 + panOffset.y, iw * z, ih * z)
    } else {
      // "fit" — each image fills its area independently
      scale = Math.min(cw / iw, ch / ih) * z
      const dw = iw * scale, dh = ih * scale
      ctx.drawImage(img, x + (cw - dw) / 2 + panRef2.current.x, y + (ch - dh) / 2 + panRef2.current.y, dw, dh)
    }
  }, [alignMode, slotA, slotB])

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return
    const rect = container.getBoundingClientRect()
    const w = rect.width; const h = rect.height
    if (w <= 0 || h <= 0) return
    const dpr = window.devicePixelRatio || 1
    canvas.width = w * dpr; canvas.height = h * dpr
    canvas.style.width = w + "px"; canvas.style.height = h + "px"
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    // Checkerboard bg for transparent images — adapts to dark mode
    const bgColor = theme === "dark" ? "#1a1a2e" : "#f0f0f0"
    ctx.fillStyle = bgColor; ctx.fillRect(0, 0, w, h)
    const tileSize = 14
    const light = theme === "dark" ? "#252540" : "#e8e8e8"
    const dark = theme === "dark" ? "#1e1e35" : "#d4d4d4"
    for (let y = 0; y < h; y += tileSize)
      for (let x = 0; x < w; x += tileSize)
        ctx.fillStyle = ((x / tileSize | 0) + (y / tileSize | 0)) % 2 === 0 ? light : dark,
          ctx.fillRect(x, y, tileSize, tileSize)

    if (!slotA || !slotB) return

    if (mode === "side-by-side") {
      const halfW = w / 2
      ctx.fillStyle = "#cbd5e1"; ctx.fillRect(halfW - 1, 0, 2, h)
      ctx.font = "bold 11px system-ui, sans-serif"; ctx.fillStyle = "rgba(0,0,0,0.4)"; ctx.textAlign = "center"
      const labelA = slotA.info.file?.name ? (slotA.info.file.name.length > 24 ? slotA.info.file.name.slice(0, 22) + "…" : slotA.info.file.name) : "A"
      const labelB = slotB.info.file?.name ? (slotB.info.file.name.length > 24 ? slotB.info.file.name.slice(0, 22) + "…" : slotB.info.file.name) : "B"
      ctx.fillText(labelA, halfW / 2, 22)
      ctx.fillText(labelB, halfW + halfW / 2, 22)
      drawImgFit(ctx, slotA.img, 0, 0, halfW, h, zoom)
      drawImgFit(ctx, slotB.img, halfW, 0, halfW, h, zoom)
    } else if (mode === "slider") {
      drawImgFit(ctx, slotB.img, 0, 0, w, h, zoom)
      const clipX = (sliderPos / 100) * w
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, clipX, h); ctx.clip()
      drawImgFit(ctx, slotA.img, 0, 0, w, h, zoom)
      ctx.restore()
      ctx.strokeStyle = "#3b82f6"; ctx.lineWidth = 2
      ctx.beginPath(); ctx.moveTo(clipX, 0); ctx.lineTo(clipX, h); ctx.stroke()
      const r = 13
      ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.arc(clipX, h / 2, r + 2, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(clipX, h / 2, r, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = "#3b82f6"; ctx.beginPath(); ctx.arc(clipX, h / 2, 6, 0, Math.PI * 2); ctx.fill()
    } else if (mode === "flicker") {
      drawImgFit(ctx, flickerShow ? slotB.img : slotA.img, 0, 0, w, h, zoom)
    }
  }, [slotA, slotB, mode, sliderPos, zoom, flickerShow, alignMode, drawImgFit, theme])

  useEffect(() => { renderCanvasRef.current = renderCanvas; renderCanvas() }, [renderCanvas])
  useEffect(() => {
    const ro = new ResizeObserver(() => renderCanvas())
    const el = containerRef.current
    if (el) ro.observe(el)
    window.addEventListener("resize", renderCanvas)
    return () => { ro.disconnect(); window.removeEventListener("resize", renderCanvas) }
  }, [renderCanvas])

  // ---- Touch & Pointer events ----
  const getTouchDist = (t1: Touch, t2: Touch) => { const dx = t1.clientX - t2.clientX; const dy = t1.clientY - t2.clientY; return Math.sqrt(dx * dx + dy * dy) }

  // Wheel: only prevent default when zooming (Ctrl key)
  useEffect(() => {
    const el = containerRef.current; if (!el) return
    const handler = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) { e.preventDefault(); setZoom(z => Math.max(0.1, Math.min(8, z + (e.deltaY > 0 ? -0.1 : 0.1)))) }
    }
    el.addEventListener("wheel", handler, { passive: false })
    return () => el.removeEventListener("wheel", handler)
  }, [])

  // Touch: slider drag + pinch zoom + pan
  // Use refs to keep current values accessible in stable event listener callbacks
  const zoomRef = useRef(zoom); zoomRef.current = zoom
  const panRef2 = useRef(panOffset); panRef2.current = panOffset
  const modeRef = useRef(mode); modeRef.current = mode
  const slotARef = useRef(slotA); slotARef.current = slotA
  const slotBRef = useRef(slotB); slotBRef.current = slotB
  const touchSliderRef = useRef(false)

  // Stable touch listener that's attached once, reads latest values via refs
  useEffect(() => {
    const el = containerRef.current; if (!el) return
    const onTouchStart = (e: TouchEvent) => {
      // Only handle touches when both images are loaded
      if (!slotARef.current || !slotBRef.current) return
      if (e.touches.length === 2) {
        const t0 = e.touches[0], t1 = e.touches[1]
        const rect = el.getBoundingClientRect()
        const mx = (t0.clientX + t1.clientX) / 2 - rect.left
        const my = (t0.clientY + t1.clientY) / 2 - rect.top
        pinchRef.current = {
          active: true,
          dist0: getTouchDist(t0, t1),
          zoom0: zoomRef.current,
          midX: mx, midY: my,
          panX0: panRef2.current.x, panY0: panRef2.current.y,
        }
        e.preventDefault()
        return
      }
      if (e.touches.length === 1) {
        if (modeRef.current === "slider") {
          const rect = el.getBoundingClientRect()
          const x = e.touches[0].clientX - rect.left
          setSliderPos(Math.max(0, Math.min(100, (x / rect.width) * 100)))
          touchSliderRef.current = true
          e.preventDefault()
          return
        }
        panRef.current = { active: true, lastX: e.touches[0].clientX, lastY: e.touches[0].clientY }
      }
    }
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchRef.current.active) {
        const p = pinchRef.current
        const d = getTouchDist(e.touches[0], e.touches[1])
        const newZoom = Math.max(0.1, Math.min(8, p.zoom0 * (d / p.dist0)))
        // Zoom toward the midpoint — keep the point under fingers stationary
        const ratio = newZoom / p.zoom0
        const rect = el.getBoundingClientRect()
        const newPanX = p.panX0 + (p.midX - rect.width / 2) * (1 - ratio)
        const newPanY = p.panY0 + (p.midY - rect.height / 2) * (1 - ratio)
        setZoom(newZoom)
        panRef2.current = { x: newPanX, y: newPanY } // direct update for smoothness
        setPanOffset({ x: newPanX, y: newPanY })     // sync to state
        e.preventDefault()
        return
      }
      if (touchSliderRef.current && e.touches.length === 1) {
        const rect = el.getBoundingClientRect()
        const x = e.touches[0].clientX - rect.left
        setSliderPos(Math.max(0, Math.min(100, (x / rect.width) * 100)))
        e.preventDefault()
        return
      }
      if (e.touches.length === 1 && panRef.current.active) {
        panRef2.current = {
          x: panRef2.current.x + e.touches[0].clientX - panRef.current.lastX,
          y: panRef2.current.y + e.touches[0].clientY - panRef.current.lastY,
        }
        panRef.current.lastX = e.touches[0].clientX; panRef.current.lastY = e.touches[0].clientY
        renderCanvasRef.current()
      }
    }
    const onTouchEnd = () => {
      pinchRef.current.active = false; panRef.current.active = false; touchSliderRef.current = false
      setPanOffset({ ...panRef2.current }) // sync final position to state
    }
    el.addEventListener("touchstart", onTouchStart, { passive: false })
    el.addEventListener("touchmove", onTouchMove, { passive: false })
    el.addEventListener("touchend", onTouchEnd)
    return () => { el.removeEventListener("touchstart", onTouchStart); el.removeEventListener("touchmove", onTouchMove); el.removeEventListener("touchend", onTouchEnd) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!slotA && !!slotB]) // re-attach when container mounts/unmounts (hasImages changes)

  // Pointer: slider drag + mouse pan (Shift+drag)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return // handled by touch events
    const rect = (e.target as HTMLElement).closest("canvas")?.getBoundingClientRect()
    if (!rect) return
    if (e.shiftKey) { panRef.current = { active: true, lastX: e.clientX, lastY: e.clientY }; (e.target as HTMLElement).setPointerCapture(e.pointerId); return }
    if (mode === "slider") { const x = e.clientX - rect.left; setSliderPos(Math.max(0, Math.min(100, (x / rect.width) * 100))); setDragging(true); (e.target as HTMLElement).setPointerCapture(e.pointerId) }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (dragging && mode === "slider") { const rect = (e.target as HTMLElement).closest("canvas")?.getBoundingClientRect(); if (rect) setSliderPos(Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100))) }
    if (panRef.current.active) {
      panRef2.current = { x: panRef2.current.x + e.clientX - panRef.current.lastX, y: panRef2.current.y + e.clientY - panRef.current.lastY }
      panRef.current.lastX = e.clientX; panRef.current.lastY = e.clientY
      setPanOffset({ ...panRef2.current })
    }
  }
  const onPointerUp = () => { setDragging(false); panRef.current.active = false }

  // ---- Export ----
  const exportComparison = useCallback(() => {
    if (!slotA || !slotB) return
    const iA = slotA.img, iB = slotB.img
    const maxDim = 8192
    try {
      let cw: number, ch: number, drawA: () => void, drawB: () => void
      if (exportDir === "horizontal") {
        const h = Math.min(Math.max(iA.height, iB.height), maxDim)
        const scaleA = h / Math.max(iA.height, 1)
        const scaleB = h / Math.max(iB.height, 1)
        const wA = Math.min(iA.width * scaleA, maxDim)
        const wB = Math.min(iB.width * scaleB, maxDim)
        cw = wA + wB; ch = h
        drawA = () => { ctx!.drawImage(iA, 0, 0, wA, h) }
        drawB = () => { ctx!.drawImage(iB, wA, 0, wB, h) }
      } else {
        const w = Math.min(Math.max(iA.width, iB.width), maxDim)
        const scaleA = w / Math.max(iA.width, 1)
        const scaleB = w / Math.max(iB.width, 1)
        const hA = Math.min(iA.height * scaleA, maxDim)
        const hB = Math.min(iB.height * scaleB, maxDim)
        cw = w; ch = hA + hB
        drawA = () => { ctx!.drawImage(iA, 0, 0, w, hA) }
        drawB = () => { ctx!.drawImage(iB, 0, hA, w, hB) }
      }
      const c = document.createElement("canvas"); c.width = cw; c.height = ch
      const ctx = c.getContext("2d")!; ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cw, ch)
      drawA(); drawB()
      c.toBlob(b => {
        if (b) { const u = URL.createObjectURL(b); const a = document.createElement("a"); a.href = u; a.download = `comparison_${exportDir}.png`; a.click(); URL.revokeObjectURL(u) }
      }, "image/png")
    } catch (_) { /* silently fail */ }
  }, [slotA, slotB, exportDir])

  const fmt = (b: number) => { if (b === 0) return "0 B"; const k = 1024, s = ["B", "KB", "MB", "GB"]; const i = Math.floor(Math.log(b) / Math.log(k)); return parseFloat((b / Math.pow(k, i)).toFixed(2)) + " " + s[i] }
  const sizeDiff = slotA && slotB && slotA.info.size > 0 ? ((slotB.info.size - slotA.info.size) / slotA.info.size * 100) : null

  // ---- Sub-components ----
  const UploadSlot = ({ side, slot }: { side: "A" | "B", slot: ImageSlot | null }) => {
    const isA = side === "A"; const ref = isA ? fileInputARef : fileInputBRef
    return (
      <div className="flex-1 w-full">
        <div onClick={() => ref.current?.click()} className={cn("border-2 border-dashed rounded-2xl p-4 sm:p-5 text-center cursor-pointer transition-all group h-full flex flex-col items-center justify-center gap-2 sm:gap-3 min-h-[110px]", slot ? isA ? "border-green-200 bg-green-50/40 dark:bg-green-900/10" : "border-blue-200 bg-blue-50/40 dark:bg-blue-900/10" : "border-border-default hover:border-blue/50 hover:bg-bg-subtle bg-white dark:bg-bg-surface")}>
          {slot ? (
            <div className="flex flex-col gap-1.5 w-full">
              <div className="relative w-full h-16 sm:h-20 rounded-lg overflow-hidden bg-white dark:bg-bg-surface border border-border-subtle">
                <img src={slot.previewUrl} alt="" className="w-full h-full object-contain" />
                <button onClick={(ev) => { ev.stopPropagation(); isA ? clearA() : clearB() }} className="absolute top-1 right-1 w-5 h-5 bg-black/40 text-white rounded-full flex items-center justify-center hover:bg-red-500 transition-colors"><X size={10} /></button>
              </div>
              <p className={cn("text-[11px] font-bold truncate max-w-[160px] sm:max-w-[200px] mx-auto", isA ? "text-green-600 dark:text-green-400" : "text-blue-600 dark:text-blue-400")} title={slot.info.file?.name}>{slot.info.file?.name}</p>
              <p className="text-[10px] text-secondary">{slot.info.width}×{slot.info.height} · {fmt(slot.info.size)}</p>
            </div>
          ) : (
            <>
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-bg-subtle flex items-center justify-center group-hover:scale-110 transition-transform text-secondary group-hover:text-blue"><Upload size={22} className="sm:w-6 sm:h-6" /></div>
              <div><p className="text-xs sm:text-sm font-bold text-primary">{t("pages.imageCompare." + (isA ? "uploadA" : "uploadB"))}</p>
                <p className="text-[10px] sm:text-xs text-secondary mt-0.5">{t("pages.imageCompare.uploadDesc")}</p></div>
            </>
          )}
        </div>
        <input type="file" ref={ref} accept="image/jpeg,image/png,image/webp,image/gif,image/avif" className="hidden" onChange={e => handleFile(e, side)} />
      </div>
    )
  }

  const ModeButtons = () => (
    <div>
      <label className="text-[10px] sm:text-xs font-bold text-secondary uppercase tracking-wider mb-1.5 block">{t("pages.imageCompare.modeSideBySide", "Compare Mode")}</label>
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
        {[
          { id: "side-by-side" as CompareMode, icon: Columns2, label: t("pages.imageCompare.modeSideBySide") },
          { id: "slider" as CompareMode, icon: GripHorizontal, label: t("pages.imageCompare.modeSlider") },
          { id: "flicker" as CompareMode, icon: Zap, label: t("pages.imageCompare.modeFlicker") },
        ].map(m => (
          <button key={m.id} onClick={() => setMode(m.id)} className={cn("py-2 flex flex-col items-center gap-0.5 rounded-xl border text-[10px] sm:text-[11px] font-bold transition-all", mode === m.id ? "bg-white dark:bg-bg-surface text-primary border-primary shadow-sm" : "bg-bg-subtle text-secondary border-transparent hover:border-border-strong")}><m.icon size={15} className={mode === m.id ? "opacity-100" : "opacity-50"} /> {m.label}</button>
        ))}
      </div>
    </div>
  )

  const SettingsContent = () => (
    <div className="space-y-4">
      {slotA && slotB && (
        <button onClick={swap} className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-bg-subtle border border-border-default text-secondary hover:text-primary hover:border-border-strong font-bold text-xs transition-all"><ArrowLeftRight size={14} /> {t("pages.imageCompare.swapImages", "Swap Images")}</button>
      )}
      <ModeButtons />
      <div>
        <label className="text-[10px] sm:text-xs font-bold text-secondary uppercase tracking-wider mb-1.5 block">{t("pages.imageCompare.modeSlider", "Align")}</label>
        <div className="flex gap-1.5">
          {[{ k: "fit" as AlignMode, l: "Fit" }, { k: "original" as AlignMode, l: "1:1" }, { k: "synced" as AlignMode, l: "Sync" }].map(m => (
            <button key={m.k} onClick={() => setAlignMode(m.k)} className={cn("flex-1 py-1.5 rounded-lg text-[10px] font-bold transition-all border", alignMode === m.k ? "bg-white dark:bg-bg-surface text-primary border-primary" : "bg-bg-subtle text-secondary border-transparent hover:border-border-strong")}>{m.l}</button>
          ))}
        </div>
      </div>
      {mode === "flicker" && (
        <div>
          <label className="text-[10px] sm:text-xs font-bold text-secondary uppercase tracking-wider mb-1.5 block">{t("pages.imageCompare.flickerSpeed")}</label>
          <div className="flex gap-1.5 sm:gap-2">
            {[{ l: t("pages.imageCompare.slow"), ms: 2000 }, { l: t("pages.imageCompare.normal"), ms: 500 }, { l: t("pages.imageCompare.fast"), ms: 200 }].map(s => (
              <button key={s.ms} onClick={() => setFlickerSpeed(s.ms)} className={cn("flex-1 py-1.5 rounded-lg text-[10px] sm:text-[11px] font-bold border transition-all", flickerSpeed === s.ms ? "bg-white dark:bg-bg-surface text-primary border-primary" : "bg-bg-subtle text-secondary border-transparent hover:border-border-strong")}>{s.l}</button>
            ))}
          </div>
        </div>
      )}
      <div>
        <label className="text-[10px] sm:text-xs font-bold text-secondary uppercase tracking-wider mb-1.5 block">{t("pages.imageCompare.zoomIn", "Zoom")}</label>
        <div className="flex gap-1.5 sm:gap-2">
          <button onClick={() => setZoom(z => Math.max(0.1, z - 0.25))} className="flex-1 py-1.5 sm:py-2 bg-bg-subtle text-secondary hover:text-primary rounded-lg font-bold text-xs border border-border-default flex items-center justify-center gap-1"><ZoomOut size={13} /></button>
          <span className="px-2 py-1.5 sm:py-2 bg-white dark:bg-bg-surface border border-border-default rounded-lg text-xs font-mono font-bold text-primary min-w-[44px] text-center">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom(z => Math.min(8, z + 0.25))} className="flex-1 py-1.5 sm:py-2 bg-bg-subtle text-secondary hover:text-primary rounded-lg font-bold text-xs border border-border-default flex items-center justify-center gap-1"><ZoomIn size={13} /></button>
        </div>
        <button onClick={() => { setZoom(1); setPanOffset({ x: 0, y: 0 }) }} className="w-full mt-1.5 py-1.5 sm:py-2 rounded-lg bg-bg-subtle border border-border-default text-secondary hover:text-primary font-bold text-xs flex items-center justify-center gap-1"><RotateCcw size={12} /> {t("pages.imageCompare.zoomReset")}</button>
      </div>
      <div>
        <label className="text-[10px] sm:text-xs font-bold text-secondary uppercase tracking-wider mb-1.5 block">{t("pages.imageCompare.exportComparison")}</label>
        <div className="flex gap-1.5 sm:gap-2 mb-1.5">
          <button onClick={() => setExportDir("horizontal")} className={cn("flex-1 py-1.5 rounded-lg text-[10px] sm:text-xs font-bold border transition-all", exportDir === "horizontal" ? "bg-white dark:bg-bg-surface text-primary border-primary" : "bg-bg-subtle text-secondary border-transparent")}>{t("pages.imageCompare.horizontal")}</button>
          <button onClick={() => setExportDir("vertical")} className={cn("flex-1 py-1.5 rounded-lg text-[10px] sm:text-xs font-bold border transition-all", exportDir === "vertical" ? "bg-white dark:bg-bg-surface text-primary border-primary" : "bg-bg-subtle text-secondary border-transparent")}>{t("pages.imageCompare.vertical")}</button>
        </div>
        <button disabled={!slotA || !slotB} onClick={exportComparison} className={cn("w-full py-2 sm:py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all", slotA && slotB ? "bg-primary text-white hover:opacity-90" : "bg-bg-muted text-secondary cursor-not-allowed")}><Download size={14} /> {t("pages.imageCompare.exportComparison")}</button>
      </div>
    </div>
  )

  const InfoContent = () => (
    slotA && slotB ? (
      <div className="space-y-1.5 text-[10px]">
        <div className="grid grid-cols-3 text-secondary font-semibold px-1.5 pb-1"><span /><span className="text-green-600 dark:text-green-400">{t("pages.imageCompare.originalImage")}</span><span className="text-blue-600 dark:text-blue-400">{t("pages.imageCompare.compareImage")}</span></div>
        {[
          { k: "dimensions" as const, icon: Maximize2, a: `${slotA.info.width}×${slotA.info.height}`, b: `${slotB.info.width}×${slotB.info.height}` },
          { k: "fileSize" as const, icon: HardDrive, a: fmt(slotA.info.size), b: fmt(slotB.info.size) },
          { k: "format" as const, icon: FileImage, a: slotA.info.format, b: slotB.info.format },
        ].map(r => (
          <div key={r.k} className="grid grid-cols-3 items-center px-2 py-1.5 rounded-lg bg-bg-subtle">
            <span className="text-secondary font-medium flex items-center gap-1"><r.icon size={9} />{t("pages.imageCompare." + r.k)}</span>
            <span className="text-primary font-mono font-bold truncate text-[10px]">{r.a}</span>
            <span className="text-primary font-mono font-bold truncate text-[10px]">{r.b}</span>
          </div>
        ))}
        {sizeDiff !== null && (
          <div className={cn("mt-2 p-2.5 rounded-xl text-center text-[11px] font-bold", sizeDiff < -1 ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400" : sizeDiff > 1 ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400" : "bg-bg-subtle text-secondary")}>
            {sizeDiff < -1 ? `↓ ${Math.abs(sizeDiff).toFixed(1)}%` : sizeDiff > 1 ? `↑ ${sizeDiff.toFixed(1)}%` : t("pages.imageCompare.noChange")}
          </div>
        )}
      </div>
    ) : <div className="p-6 text-center text-xs text-secondary">{t("pages.imageCompare.selectBoth", "Please upload two images")}</div>
  )

  // Regular function component — NOT memoized, always reflects latest state
  const renderMobileTabs = () => {
    const tabs = [
      { k: "upload" as const, l: t("pages.imageCompare.tabUpload", "Upload") },
      { k: "settings" as const, l: t("pages.imageCompare.tabSettings", "Settings") },
      { k: "info" as const, l: t("pages.imageCompare.tabInfo", "Info") },
    ]
    return (
      <div className="md:hidden flex flex-col bg-white dark:bg-bg-surface border-t border-border-default shrink-0 z-20 h-[35vh]">
        <div className="flex-1 overflow-y-auto custom-scrollbar" key="mobile-scroll-area">
          {activeTab === "upload" && <div className="p-3 flex gap-3"><UploadSlot side="A" slot={slotA} /><UploadSlot side="B" slot={slotB} /></div>}
          {activeTab === "settings" && <div className="p-3"><SettingsContent /></div>}
          {activeTab === "info" && <div className="p-3"><InfoContent /></div>}
        </div>
        <div className="flex gap-1 p-2 border-t border-border-default shrink-0 bg-white dark:bg-bg-surface">
          {tabs.map(tb => (
            <button key={tb.k} onClick={() => setActiveTab(tb.k)} className={cn("flex-1 py-2 rounded-lg text-[11px] font-bold transition-all", activeTab === tb.k ? "bg-primary text-white shadow-sm" : "text-secondary hover:text-primary hover:bg-bg-subtle")}>{tb.l}</button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden theme-transition w-full">
      {/* Mobile Header */}
      <div className="md:hidden px-4 py-3 border-b border-border-default flex items-center justify-between shrink-0 bg-white dark:bg-bg-surface z-20 shadow-sm">
        <h2 className="text-sm font-bold text-primary flex items-center gap-2">
          <ArrowLeftRight size={16} className="text-blue" />
          {t("pages.imageCompare.title", "Image Compare")}
        </h2>
        <button onClick={() => setShowArticle(true)} className="p-1.5 text-tertiary hover:text-blue transition-colors rounded-full bg-bg-muted">
          <HelpCircle size={15} />
        </button>
      </div>

      {/* Desktop Left Sidebar */}
      <div className="hidden md:flex flex-col w-[280px] lg:w-[320px] shrink-0 bg-white dark:bg-bg-surface border-r border-border-default z-10">
        <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col">
          <div className="p-5 space-y-5">
            <UploadSlot side="A" slot={slotA} />
            <UploadSlot side="B" slot={slotB} />
            <SettingsContent />
            <InfoContent />
          </div>
        </div>
      </div>

      {/* Main Canvas */}
      <div className="flex-1 flex flex-col relative bg-bg-base min-h-0 z-0">
        <button onClick={() => setShowArticle(true)} className="hidden md:flex absolute top-3 right-3 sm:top-4 sm:right-4 z-[100] items-center justify-center w-8 h-8 sm:w-9 sm:h-9 bg-white/90 dark:bg-[#1a1a1a]/90 backdrop-blur-md text-secondary hover:text-primary rounded-full border border-border-default shadow-md transition-all"><HelpCircle size={18} className="sm:w-5 sm:h-5" /></button>
        {slotA && slotB ? (
          <div ref={containerRef} className="flex-1 relative overflow-hidden min-h-0" style={{ touchAction: "none" }}
            onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
            <canvas ref={canvasRef} className="absolute inset-0" />
            {zoom !== 1 && <div className="absolute bottom-3 left-3 bg-black/60 text-white px-2.5 py-1 rounded-full text-[11px] font-mono font-bold backdrop-blur-sm">{Math.round(zoom * 100)}%</div>}
            <div className="absolute top-3 left-3 bg-black/50 text-white px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold backdrop-blur-sm">{mode === "slider" ? "◀ A | B ▶" : mode === "flicker" ? "⚡ Flicker" : "|| Side/Side"}</div>
          </div>
        ) : (
          <div className="absolute inset-0 z-10 overflow-y-auto custom-scrollbar flex flex-col items-center bg-bg-base">
            <div className="w-full max-w-4xl px-4 pt-12 pb-16 mx-auto flex flex-col items-center">
              <h3 className="text-xl font-bold text-primary mb-2 text-center">{t("pages.imageCompare.empty.title", "Image Compare")}</h3>
              <p className="text-sm text-secondary text-center max-w-sm mb-8">{t("pages.imageCompare.empty.desc", "Upload two images to visually compare their quality, dimensions, and colors entirely locally.")}</p>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 lg:gap-6 w-full max-w-lg lg:max-w-2xl mb-12">
                <UploadSlot side="A" slot={slotA} />
                <div className="hidden sm:flex items-center shrink-0"><ArrowLeftRight size={22} className="text-secondary/30" /></div>
                <UploadSlot side="B" slot={slotB} />
              </div>

              <ToolArticleBody toolKey="imageCompare" />
            </div>
          </div>
        )}
        {slotA && slotB && (
          <div className="hidden md:flex shrink-0 border-t border-border-default bg-white dark:bg-bg-surface px-4 py-2 text-[11px] gap-4 items-center flex-wrap">
            <span className="text-secondary font-semibold flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />{slotA.info.width}×{slotA.info.height} · {fmt(slotA.info.size)} · {slotA.info.format}</span>
            <span className="text-border-default">|</span>
            <span className="text-secondary font-semibold flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />{slotB.info.width}×{slotB.info.height} · {fmt(slotB.info.size)} · {slotB.info.format}</span>
            {sizeDiff !== null && <><span className="text-border-default">|</span><span className={cn("font-bold", sizeDiff < -1 ? "text-green-600" : sizeDiff > 1 ? "text-red-600" : "text-secondary")}>{sizeDiff < -1 ? `↓ ${Math.abs(sizeDiff).toFixed(1)}%` : `↑ ${sizeDiff.toFixed(1)}%`}</span></>}
          </div>
        )}
      </div>

      {slotA && slotB && renderMobileTabs()}
      <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="imageCompare" />
    </div>
  )
}
