"use client";

import { useState, useRef, useEffect, useCallback } from "react"
import { useTranslation } from "react-i18next"
import {
  Upload, Download, Undo2, Redo2, Trash2, MousePointer2,
  Pencil, Type, ArrowUpRight, Square, Circle, Minus,
  ZoomIn, ZoomOut, RotateCcw, HelpCircle, Palette,
  Bold, X, ChevronDown, ChevronUp, AlertTriangle
} from "lucide-react"
import {
  Canvas as FabricCanvas,
  Image as FabricImage,
  Rect as FabricRect,
  Circle as FabricCircle,
  Line as FabricLine,
  Triangle as FabricTriangle,
  Group as FabricGroup,
  IText,
  PencilBrush,
  util as fabricUtil,
} from "fabric"
import { cn } from "@/utils"
import { useTheme } from "@/contexts/ThemeContext"
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog"

type ToolType = "select" | "brush" | "text" | "arrow" | "rect" | "circle" | "line"

interface ToolConfig {
  color: string
  fillColor: string
  strokeWidth: number
  fontSize: number
  bold: boolean
  opacity: number
}

const DEFAULT_CONFIG: ToolConfig = {
  color: "#ef4444",
  fillColor: "transparent",
  strokeWidth: 3,
  fontSize: 24,
  bold: false,
  opacity: 1,
}

const MAX_FILE_SIZE = 30 * 1024 * 1024  // 30 MB
const MAX_PIXELS   = 50_000_000         // 50 MP
const uid = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`

export default function AnnotateImage() {
  const { t } = useTranslation()
  const { theme } = useTheme()
  const [showArticle, setShowArticle] = useState(false)

  const [image, setImage] = useState<string | null>(null)
  const [imageName, setImageName] = useState("")
  const [tool, setTool] = useState<ToolType>("select")
  const [config, setConfig] = useState<ToolConfig>(() => ({ ...DEFAULT_CONFIG, strokeWidth: Math.max(1, DEFAULT_CONFIG.strokeWidth) }))
  const [zoom, setZoom] = useState(1)
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false)
  const [mobileTab, setMobileTab] = useState<'tools' | 'layers' | 'download'>('tools')
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)
  const [hasSelection, setHasSelection] = useState(false)
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null)
  const [activeToolType, setActiveToolType] = useState<string | null>(null)
  const [showExport, setShowExport] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const fabricRef = useRef<FabricCanvas | null>(null)
  const historyRef = useRef<{ undo: string[]; redo: string[] }>({ undo: [], redo: [] })
  const fileInputRef = useRef<HTMLInputElement>(null)

  // ---- Init Fabric ----
  useEffect(() => {
    if (!canvasRef.current || fabricRef.current) return
    const container = containerRef.current
    if (!container) return
    const cw = container.clientWidth || 800
    const ch = container.clientHeight || 600
    const fc = new FabricCanvas(canvasRef.current, {
      width: cw, height: ch,
      backgroundColor: theme === "dark" ? "#1a1a2e" : "#ffffff",
      selection: true,
      preserveObjectStacking: true,
    })
    fabricRef.current = fc

    const saveHistory = () => {
      // Only save annotation objects — skip background image to keep memory low
      const objs = fc.getObjects().filter((o: any) => o.toolType && o.toolType !== "image")
      const json = JSON.stringify(objs.map((o: any) => o.toJSON(["id", "toolType"])))
      historyRef.current.undo.push(json)
      if (historyRef.current.undo.length > 50) historyRef.current.undo.shift()
      historyRef.current.redo = []
      updateUndoRedo()
    }
    // Tag brush strokes with toolType+id so they appear in history & properties
    fc.on("path:created", (e: any) => {
      const path = e.path
      if (path) { (path as any).toolType = "brush"; (path as any).id = uid() }
    })
    fc.on("object:modified", saveHistory)
    fc.on("object:added", saveHistory)
    fc.on("object:removed", saveHistory)

    const resize = () => {
      const c = containerRef.current; const f = fabricRef.current
      if (!c || !f) return
      try { (f as any).setWidth(c.clientWidth); (f as any).setHeight(c.clientHeight); f.renderAll() } catch (_) {}
    }
    const ro = new ResizeObserver(resize)
    ro.observe(container)
    return () => { ro.disconnect(); fabricRef.current = null; fc.dispose() }
  }, [])

  // Resize canvas when mobile panel opens/closes
  useEffect(() => {
    if (!fabricRef.current || !containerRef.current) return
    setTimeout(() => {
      const c = containerRef.current!
      const f = fabricRef.current!
      try { (f as any).setWidth(c.clientWidth); (f as any).setHeight(c.clientHeight); f.renderAll() } catch (_) {}
    }, 350) // wait for CSS transition
  }, [mobileToolsOpen])

  useEffect(() => {
    if (fabricRef.current) {
      fabricRef.current.backgroundColor = theme === "dark" ? "#1a1a2e" : "#ffffff"
      fabricRef.current.renderAll()
    }
  }, [theme])

  const updateUndoRedo = () => {
    setCanUndo(historyRef.current.undo.length > 1)
    setCanRedo(historyRef.current.redo.length > 0)
  }

  // ---- Load image ----
  const loadImage = useCallback((file: File) => {
    if (file.size > MAX_FILE_SIZE) { showToast(t("pages.annotateImage.fileTooBig")); return }
    const reader = new FileReader()
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string
      setImage(dataUrl); setImageName(file.name)
      const fc = fabricRef.current
      if (!fc) { console.warn("No fabric canvas"); return }
      const img = new window.Image()
      img.onload = () => {
        if (img.width * img.height > MAX_PIXELS) { showToast(t("pages.annotateImage.imageTooBig")); return }
        const cw = fc.getWidth(), ch = fc.getHeight()
        const s = Math.min(cw / img.width, ch / img.height, 5)
        const fImg = new FabricImage(img, {
          left: cw / 2, top: ch / 2, originX: "center", originY: "center",
          scaleX: s, scaleY: s,
        })
        fImg.set({ id: "bg", toolType: "image", selectable: false, evented: false })
        fc.clear(); fc.add(fImg); fc.renderAll()
        historyRef.current = { undo: [], redo: [] }; updateUndoRedo()
        setZoom(1); fc.setZoom(1)
      }
      img.onerror = (err) => console.error("Failed to load image:", err)
      img.src = dataUrl
    }
    reader.readAsDataURL(file)
  }, [])

  useEffect(() => {
    const h = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items; if (!items) return
      for (let i = 0; i < items.length; i++) { if (items[i].type.startsWith("image")) { const f = items[i].getAsFile(); if (f) loadImage(f); break } }
    }
    window.addEventListener("paste", h); return () => window.removeEventListener("paste", h)
  }, [loadImage])

  // ---- Selection → Config reverse sync (read object props into config) ----
  useEffect(() => {
    const fc = fabricRef.current; if (!fc) return
    const syncSelection = () => {
      const obj = fc.getActiveObject()
      if (!obj) { setHasSelection(false); return }
      // Handle multi-selection — check type (both camelCase and lowercase)
      const type = (obj as any).type || ''
      if (type === 'activeselection' || type === 'activeSelection') {
        const items = (obj as any)._objects || (obj as any).getObjects?.() || []
        setHasSelection(items.length > 0)
        return
      }
      const rawType = (obj as any).toolType as string | undefined
      const valid = !!rawType && rawType !== "image"
      setHasSelection(valid)
      setSelectedLayerId(valid ? ((obj as any).id || null) : null)
      if (valid) setActiveToolType(rawType!)
      const t = rawType as ToolType
      // Read object properties back into config
      const stroke = (obj as any).stroke || config.color
      const sw = (obj as any).strokeWidth || config.strokeWidth
      const fill = (obj as any).fill || config.fillColor
      setConfig(prev => ({
        ...prev,
        color: stroke === "transparent" ? prev.color : stroke as string,
        strokeWidth: (typeof sw === 'number' && sw > 0) ? sw : Math.max(1, prev.strokeWidth),
        fillColor: (typeof fill === 'string' && fill !== "rgba(0,0,0,0.05)") ? fill : "transparent",
        ...(t === "text" ? {
          fontSize: (obj as any).fontSize ?? prev.fontSize,
          bold: (obj as any).fontWeight === "bold",
        } : {}),
      }))
    }
    fc.on("selection:created", syncSelection)
    fc.on("selection:updated", syncSelection)
    fc.on("selection:cleared", () => { setHasSelection(false); setSelectedLayerId(null); setActiveToolType(null) })
    return () => { fc.off("selection:created", syncSelection); fc.off("selection:updated", syncSelection); fc.off("selection:cleared", () => setHasSelection(false)) }
  }, [])

  // ---- Config → active object / brush sync ----
  useEffect(() => {
    const fc = fabricRef.current; if (!fc) return
    // Always keep freeDrawingBrush in sync (for brush tool)
    if (fc.freeDrawingBrush) {
      fc.freeDrawingBrush.color = config.color
      fc.freeDrawingBrush.width = Math.max(1, config.strokeWidth)
    }
    // Update the active selected object if any
    const obj = fc.getActiveObject(); if (!obj) return
    const rawType = (obj as any).toolType as string | undefined
    if (!rawType || rawType === "image") return
    const t = rawType as ToolType

    if (t === "text") {
      obj.set({ fill: config.color, fontSize: config.fontSize, fontWeight: config.bold ? "bold" : "normal", opacity: config.opacity })
    } else if (t === "rect" || t === "circle") {
      obj.set({ stroke: config.color, strokeWidth: Math.max(1, config.strokeWidth), fill: config.fillColor === "transparent" ? "rgba(0,0,0,0.05)" : config.fillColor, opacity: config.opacity })
    } else if (t === "line") {
      obj.set({ stroke: config.color, strokeWidth: Math.max(1, config.strokeWidth), opacity: config.opacity })
    } else if (t === "arrow") {
      obj.set({ stroke: config.color, strokeWidth: Math.max(1, config.strokeWidth), opacity: config.opacity })
      // Update arrow children (line + triangle head)
      const children = (obj as any)._objects || (obj as any).getObjects?.() || []
      children.forEach((child: any) => {
        if (child.type === 'line') child.set({ stroke: config.color, strokeWidth: Math.max(1, config.strokeWidth) })
        else if (child.type === 'triangle') child.set({ fill: config.color })
      })
    } else if (t === "brush") {
      // brush path – update stroke color/width for selected path
      (obj as any).set?.({ stroke: config.color, strokeWidth: config.strokeWidth, opacity: config.opacity })
    }
    fc.renderAll()
  }, [config])

  // ---- Tool switching ----
  const setToolMode = (t: ToolType, keepSelection = false) => {
    setTool(t)
    const fc = fabricRef.current; if (!fc) return
    fc.isDrawingMode = false
    fc.selection = t === "select"
    fc.getObjects().forEach((o: any) => { if (o.toolType && o.toolType !== "image") { o.selectable = t === "select"; o.evented = true } })
    if (t === "brush") {
      fc.isDrawingMode = true
      fc.freeDrawingBrush = new PencilBrush(fc)
      fc.freeDrawingBrush.color = config.color
      fc.freeDrawingBrush.width = Math.max(1, config.strokeWidth)
      fc.selection = false
    }
    if (!keepSelection) fc.discardActiveObject()
    fc.renderAll()
  }

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000) }
  const hasImage = !!image
  const createObjectAt = (t: ToolType, x: number, y: number) => {
    const fc = fabricRef.current; if (!fc) return
    const id = uid()
    if (t === "text") {
      const txt = new IText("", { left: x, top: y, fontSize: config.fontSize, fontWeight: config.bold ? "bold" : "normal",
        fill: config.color, opacity: config.opacity, id, toolType: t })
      fc.add(txt); fc.setActiveObject(txt); fc.renderAll()
      txt.enterEditing()
      txt.once('editing:exited', () => { if (!txt.text) fc.remove(txt) })
    } else if (t === "rect") {
      const r = new FabricRect({ left: x, top: y,
        width: 150, height: 100, rx: 4, ry: 4,
        stroke: config.color, strokeWidth: Math.max(1, config.strokeWidth),
        fill: config.fillColor === "transparent" ? "rgba(0,0,0,0.05)" : config.fillColor, opacity: config.opacity, id, toolType: t })
      fc.add(r); fc.setActiveObject(r); fc.renderAll()
    } else if (t === "circle") {
      const c = new FabricCircle({ left: x, top: y,
        radius: 60, stroke: config.color, strokeWidth: Math.max(1, config.strokeWidth),
        fill: config.fillColor === "transparent" ? "rgba(0,0,0,0.05)" : config.fillColor, opacity: config.opacity, id, toolType: t })
      fc.add(c); fc.setActiveObject(c); fc.renderAll()
    } else if (t === "line") {
      const l = new FabricLine([x, y, x + 160, y], {
        stroke: config.color, strokeWidth: Math.max(1, config.strokeWidth), opacity: config.opacity, id, toolType: t })
      fc.add(l); fc.setActiveObject(l); fc.renderAll()
    } else if (t === "arrow") {
      const sw = config.strokeWidth
      const line = new FabricLine([x, y, x + 110, y], { stroke: config.color, strokeWidth: sw })
      const headLen = sw * 5 + 2
      const head = new (FabricTriangle as any)({ left: x + 110, top: y, width: headLen, height: headLen * 1.6, fill: config.color, angle: 90, originX: "center", originY: "center" })
      const grp = new (FabricGroup as any)([line, head], { id, toolType: t, opacity: config.opacity, stroke: config.color, strokeWidth: sw })
      fc.add(grp); fc.setActiveObject(grp); fc.renderAll()
    }
  }

  // Canvas click/drag handler — Fabric events (desktop) + native touch (mobile)
  useEffect(() => {
    const fc = fabricRef.current
    const el = canvasRef.current
    if (!fc || !el) return

    const getPtr = (e: any) => {
      const rect = el.getBoundingClientRect()
      // Handle both Fabric event wrapper and native events
      const raw = e.touches?.[0] || e.changedTouches?.[0] || e.e?.touches?.[0] || e.e?.changedTouches?.[0] || e.e || e
      return { x: (raw.clientX || 0) - rect.left, y: (raw.clientY || 0) - rect.top }
    }

    const doAction = (e: any) => {
      if (!hasImage) return
      if (tool === "select" || tool === "brush") return
      if (e.target && (e.target as any) !== el) return
      const ptr = getPtr(e)
      createObjectAt(tool, ptr.x, ptr.y)
    }

    fc.on("mouse:down", doAction)
    el.addEventListener("touchstart", doAction, { passive: false })

    return () => {
      fc.off("mouse:down", doAction)
      el.removeEventListener("touchstart", doAction)
    }
  }, [tool, hasImage, config])

  const handleTool = (t: ToolType) => {
    if (!hasImage) return
    if (tool === t) {
      const fc = fabricRef.current
      if (fc) {
        if (!fc.getActiveObject()) {
          const last = [...fc.getObjects()].reverse().find((o: any) => o.toolType === t)
          if (last) { fc.setActiveObject(last as any); fc.renderAll() }
        }
      }
      return
    }
    setTool(t)
    const hadActive = !!fabricRef.current?.getActiveObject()
    if (t === "select" || t === "brush") { setToolMode(t, hadActive) } // keep selection if switching to select
    if (t === "select") {
      // Refresh activeToolType from still-selected object
      const active = fabricRef.current?.getActiveObject()
      const tt = (active as any)?.toolType
      setActiveToolType((tt && tt !== "image") ? tt : null)
    } else if (t === "brush") {
      setActiveToolType(null)
    } else {
      setActiveToolType(t)
    }
    if (t === "select" || t === "brush") return
    // For shape/text tools: highlight tool, wait for canvas click
    const fc = fabricRef.current; if (!fc) return
    fc.isDrawingMode = false
    fc.selection = false
    fc.discardActiveObject()
    fc.renderAll()
  }

  // ---- Mosaic (true pixel processing) ----
  // ---- History ----
  const undo = () => {
    const fc = fabricRef.current; if (!fc) return
    const { undo, redo } = historyRef.current
    if (undo.length <= 1) return
    redo.push(undo.pop()!)
    restoreAnnotations(undo[undo.length - 1])
  }
  const redo = () => {
    const fc = fabricRef.current; if (!fc) return
    const { undo, redo } = historyRef.current
    if (redo.length === 0) return
    undo.push(redo.pop()!)
    restoreAnnotations(undo[undo.length - 1])
  }
  const restoreAnnotations = (json: string) => {
    const fc = fabricRef.current; if (!fc) return
    // Remove all annotations, reload from saved JSON
    const annots = fc.getObjects().filter((o: any) => o.toolType && o.toolType !== "image")
    annots.forEach(o => fc.remove(o))
    const saved = JSON.parse(json)
    ;(fabricUtil as any).enlivenObjects(saved, (objs: any[]) => {
      objs.forEach((o: any) => fc.add(o))
      fc.renderAll(); updateUndoRedo()
    })
  }
  const deleteSelected = () => {
    const fc = fabricRef.current; if (!fc) return
    const active = fc.getActiveObject()
    if (!active) return
    const selType = (active as any).type || ''
    if (selType === 'activeselection' || selType === 'activeSelection') {
      ;((active as any)._objects || []).forEach((o: any) => { if (o.toolType !== 'image') fc.remove(o) })
      fc.discardActiveObject()
    } else if ((active as any).toolType !== 'image') {
      fc.remove(active); fc.discardActiveObject()
    }
    fc.renderAll(); setHasSelection(false); setSelectedLayerId(null); setActiveToolType(null)
  }

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.ctrlKey && e.key === "z") { e.preventDefault(); e.shiftKey ? redo() : undo() }
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); deleteSelected() }
    }
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h)
  }, [])

  // ---- Export (uses Blob, avoids memory explosion from toDataURL) ----
  const exportImage = (fmt: "png" | "jpg", scale: number = 1, quality: number = 0.95) => {
    const fc = fabricRef.current; if (!fc) return
    const bg = theme === "dark" ? "#1a1a2e" : "#ffffff"
    const mime = fmt === "jpg" ? "jpeg" : "png"
    const ext = fmt
    const dataUrl = fc.toDataURL({ format: mime, quality, multiplier: scale } as any)
    if (!dataUrl) return
    if (fmt === "png") {
      const img = new window.Image()
      img.onload = () => {
        const c = document.createElement("canvas"); c.width = img.width; c.height = img.height
        const ctx = c.getContext("2d")!; ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height)
        ctx.drawImage(img, 0, 0)
        c.toBlob(b => { if (b) { const u = URL.createObjectURL(b); const a = document.createElement("a"); a.href = u; a.download = `annotated_${scale}x.${ext}`; a.click(); URL.revokeObjectURL(u) } }, `image/${mime}`)
      }
      img.src = dataUrl
    } else {
      const a = document.createElement("a"); a.href = dataUrl; a.download = `annotated.${ext}`; a.click()
    }
    setShowExport(false)
  }

  const handleClear = () => {
    const fc = fabricRef.current; if (!fc) return
    setImage(null); setImageName(""); fc.clear(); fc.setZoom(1); setZoom(1); setLayers([])
    historyRef.current = { undo: [], redo: [] }; updateUndoRedo()
  }

  const [layers, setLayers] = useState<{ id: string; type: string; label: string }[]>([])

  const refreshLayers = () => {
    const fc = fabricRef.current; if (!fc) return
    const objs = fc.getObjects().filter((o: any) => o.toolType && o.toolType !== "image")
    setLayers(objs.map((o: any, i: number) => ({ id: o.id || String(i), type: o.toolType || "unknown", label: o.type === "itext" ? (o as any).text?.slice(0, 12) || "Text" : o.toolType || "Objects" })))
  }

  // Refresh layers when canvas changes
  useEffect(() => {
    const fc = fabricRef.current; if (!fc) return
    const handlers = { "object:added": refreshLayers, "object:removed": refreshLayers, "object:modified": refreshLayers }
    Object.entries(handlers).forEach(([k, v]) => fc.on(k as any, v))
    return () => { if (fc) Object.entries(handlers).forEach(([k, v]) => fc.off(k as any, v)) }
  }, [])

  // ---- Layer actions (up/down/top/bottom/delete) ----
  const layerAction = useCallback((action: 'up' | 'down' | 'top' | 'bottom' | 'delete', layerId: string) => {
    const fc = fabricRef.current; if (!fc) return
    const arr = (fc as any)._objects as any[]
    const idx = arr.findIndex((o: any) => o.id === layerId)
    if (idx < 0) return
    const obj = arr[idx]

    if (action === 'delete') {
      fc.remove(obj); fc.discardActiveObject(); setHasSelection(false)
    } else if (action === 'top') {
      arr.splice(idx, 1); arr.push(obj)
    } else if (action === 'bottom') {
      arr.splice(idx, 1); arr.unshift(obj)
    } else if (action === 'up' && idx < arr.length - 1) {
      arr[idx] = arr[idx + 1]; arr[idx + 1] = obj
    } else if (action === 'down' && idx > 0) {
      arr[idx] = arr[idx - 1]; arr[idx - 1] = obj
    } else {
      return
    }
    fc.setActiveObject(obj)
    fc.renderAll()
    refreshLayers()
  }, [refreshLayers])

  const zoomTo = (z: number) => {
    const fc = fabricRef.current; if (!fc) return
    const nz = Math.max(0.1, Math.min(5, z)); setZoom(nz); fc.setZoom(nz); fc.renderAll()
  }

  const tools: { id: ToolType; icon: any; label: string }[] = [
    { id: "select", icon: MousePointer2, label: t("pages.annotateImage.select") },
    { id: "brush", icon: Pencil, label: t("pages.annotateImage.brush") },
    { id: "text", icon: Type, label: t("pages.annotateImage.text") },
    { id: "arrow", icon: ArrowUpRight, label: t("pages.annotateImage.arrow") },
    { id: "rect", icon: Square, label: t("pages.annotateImage.rect") },
    { id: "circle", icon: Circle, label: t("pages.annotateImage.circle") },
    { id: "line", icon: Minus, label: t("pages.annotateImage.line") },
  ]

  const PropertyPanel = () => (
    <div className="space-y-3">
      <div className="flex gap-1.5 items-center flex-wrap">
        {["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#8b5cf6", "#000000", "#ffffff"].map(c => (
          <button key={c} onClick={() => setConfig(p => ({ ...p, color: c }))}
            className={cn("w-6 h-6 rounded-full border-2 transition-all", config.color === c ? "border-primary scale-110" : "border-border-default")}
            style={{ backgroundColor: c }} />
        ))}
        <input type="color" value={config.color} onChange={e => setConfig(p => ({ ...p, color: e.target.value }))} className="w-6 h-6 rounded-full cursor-pointer border border-border-default p-0" />
      </div>
      <div className="flex gap-2 items-center text-[10px]">
        <span className="font-bold text-secondary w-10">{t("pages.annotateImage.strokeWidth")}</span>
        <input type="range" min="1" max="20" value={config.strokeWidth} onChange={e => setConfig(p => ({ ...p, strokeWidth: Math.max(1, Number(e.target.value) || 1) }))} className="flex-1 accent-blue" />
        <span className="font-mono w-5 text-right">{config.strokeWidth}</span>
      </div>
      {(tool === "text" || activeToolType === "text") && <><div className="flex gap-2 items-center text-[10px]">
        <span className="font-bold text-secondary w-10">{t("pages.annotateImage.fontSize")}</span>
        <input type="range" min="12" max="72" value={config.fontSize} onChange={e => setConfig(p => ({ ...p, fontSize: Number(e.target.value) }))} className="flex-1 accent-blue" />
        <span className="font-mono w-6 text-right">{config.fontSize}</span>
      </div>
      <button onClick={() => setConfig(p => ({ ...p, bold: !p.bold }))} className={cn("w-full py-1.5 rounded-lg text-[10px] font-bold border flex items-center justify-center gap-1", config.bold ? "bg-primary text-white border-primary" : "bg-bg-subtle text-secondary border-border-default")}><Bold size={12} /> {t("pages.annotateImage.bold")}</button></>}
      {(tool === "rect" || tool === "circle" || activeToolType === "rect" || activeToolType === "circle") && <div className="flex gap-2 items-center text-[10px]">
        <span className="font-bold text-secondary w-10">{t("pages.annotateImage.fillColor")}</span>
        <input type="color" value={config.fillColor === "transparent" ? "#ffffff" : config.fillColor} onChange={e => setConfig(p => ({ ...p, fillColor: e.target.value }))} className="w-6 h-6 rounded-full cursor-pointer border border-border-default p-0" />
        <button onClick={() => setConfig(p => ({ ...p, fillColor: "transparent" }))} className={cn("px-2 py-0.5 rounded text-[10px] border", config.fillColor === "transparent" ? "bg-primary text-white" : "bg-bg-subtle text-secondary")}>None</button>
      </div>}

      {/* mosaic removed */}
    </div>
  )

  return (
    <div className="flex-1 flex flex-col min-h-0 min-w-0 bg-bg-base theme-transition w-full">
      <input type="file" ref={fileInputRef} accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e => { if (e.target.files?.[0]) loadImage(e.target.files[0]); e.target.value = "" }} />

      {/* Mobile Header (Always Top) */}
      <div className="md:hidden px-4 py-3 border-b border-border-default flex items-center justify-between shrink-0 bg-white dark:bg-bg-surface z-20 shadow-sm">
        <h2 className="text-sm font-bold text-primary flex items-center gap-2">
          <Pencil size={16} className="text-blue" />
          {t("pages.annotateImage.title")}
        </h2>
        <button onClick={() => setShowArticle(true)} className="p-1.5 text-tertiary hover:text-blue transition-colors rounded-full bg-bg-muted">
          <HelpCircle size={15} />
        </button>
      </div>

      {/* Desktop Top Bar — full width above sidebar + canvas */}
      <div className="hidden md:flex h-9 shrink-0 border-b border-border-default bg-white dark:bg-bg-surface px-3 items-center justify-between">
        <span className="text-[11px] font-bold text-primary flex items-center gap-2">
          {t("pages.annotateImage.title")}
          {imageName && <span className="text-secondary font-normal truncate max-w-[120px] text-[10px]" title={imageName}>{imageName}</span>}
        </span>
        <div className="flex items-center gap-1">
          <button onClick={undo} disabled={!canUndo} className="px-2 py-1 rounded text-[10px] font-bold text-secondary hover:text-primary hover:bg-bg-subtle disabled:opacity-30 flex items-center gap-0.5"><Undo2 size={12} /> {t("pages.annotateImage.undo")}</button>
          <button onClick={redo} disabled={!canRedo} className="px-2 py-1 rounded text-[10px] font-bold text-secondary hover:text-primary hover:bg-bg-subtle disabled:opacity-30 flex items-center gap-0.5"><Redo2 size={12} /> {t("pages.annotateImage.redo")}</button>
          <button onClick={deleteSelected} disabled={!hasSelection} className="px-2 py-1 rounded text-[10px] font-bold text-secondary hover:text-red hover:bg-red/10 disabled:opacity-30 flex items-center gap-0.5"><Trash2 size={12} /> {t("pages.annotateImage.delete")}</button>
          <div className="relative">
            <button onClick={(e) => { e.stopPropagation(); setShowExport(!showExport) }} className="px-2 py-1 rounded text-[10px] font-bold bg-primary text-white hover:opacity-90 flex items-center gap-0.5"><Download size={12} /> {t("pages.annotateImage.exportImage")}</button>
            {showExport && <>
              <div className="fixed inset-0 z-[9998]" onClick={() => setShowExport(false)} />
              <div className="absolute right-0 md:top-full md:mt-1 bottom-full mb-1 md:bottom-auto md:mb-0 w-48 bg-white dark:bg-bg-surface border border-border-default rounded-xl shadow-lg z-[9999] p-2 space-y-1" onClick={e => e.stopPropagation()}>
                <button onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); exportImage("png", 1) }} className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium hover:bg-bg-subtle">{t("pages.annotateImage.pngOriginal")}</button>
                <button onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); exportImage("png", 2) }} className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium hover:bg-bg-subtle">{t("pages.annotateImage.png2x")}</button>
                <button onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); exportImage("png", 3) }} className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium hover:bg-bg-subtle">{t("pages.annotateImage.png3x")}</button>
                <div className="h-px bg-border-default my-1" />
                <button onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); exportImage("jpg", 1, 0.92) }} className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium hover:bg-bg-subtle">{t("pages.annotateImage.jpegHigh")}</button>
                <button onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); exportImage("jpg", 1, 0.7) }} className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium hover:bg-bg-subtle">{t("pages.annotateImage.jpegSmall")}</button>
              </div>
            </>}
          </div>
          <span className="w-px h-3 bg-border-default mx-1" />
          <button onClick={() => zoomTo(zoom - 0.2)} className="px-1.5 py-1 rounded text-[10px] font-bold text-secondary hover:text-primary hover:bg-bg-subtle"><ZoomOut size={13} /></button>
          <span className="text-[10px] font-mono w-8 text-center">{Math.round(zoom * 100)}%</span>
          <button onClick={() => zoomTo(zoom + 0.2)} className="px-1.5 py-1 rounded text-[10px] font-bold text-secondary hover:text-primary hover:bg-bg-subtle"><ZoomIn size={13} /></button>
          <button onClick={() => zoomTo(1)} className="px-1.5 py-1 rounded text-[10px] font-bold text-secondary hover:text-primary hover:bg-bg-subtle"><RotateCcw size={13} /></button>
          <span className="w-px h-3 bg-border-default mx-0.5" />
          <button onClick={handleClear} className="px-2 py-1 rounded text-[10px] font-bold text-secondary hover:text-red hover:bg-red/10 flex items-center gap-1"><X size={11} />{t("pages.annotateImage.clear")}</button>
          <button onClick={() => setShowArticle(true)} className="ml-0.5 w-6 h-6 rounded-full flex items-center justify-center text-secondary hover:text-primary"><HelpCircle size={14} /></button>
        </div>
      </div>

      <div className="flex-1 flex flex-row min-h-0 min-w-0">
      {/* Desktop Left Toolbar */}
      <div className="hidden md:flex flex-col w-[56px] shrink-0 bg-white dark:bg-bg-surface border-r border-border-default z-10 py-2 gap-0.5 items-center">
        <button onClick={() => fileInputRef.current?.click()} className="w-10 h-10 rounded-xl flex items-center justify-center text-secondary hover:text-primary hover:bg-bg-subtle transition-all" title={t("pages.annotateImage.uploadHint")}><Upload size={18} /></button>
        <div className="w-8 h-px bg-border-default my-1" />
        {tools.map(t => (
          <button key={t.id} onClick={() => handleTool(t.id)} disabled={!hasImage}
            className={cn("w-10 h-10 rounded-xl flex items-center justify-center transition-all", tool === t.id ? "bg-blue/10 text-blue" : "text-secondary hover:text-primary hover:bg-bg-subtle", !hasImage && "opacity-30 cursor-not-allowed")}
            title={t.label}><t.icon size={18} /></button>
        ))}
        <div className="w-8 h-px bg-border-default my-1" />
      </div>

      {/* Desktop Right Panel */}
      <div className="hidden md:flex flex-col w-[220px] shrink-0 bg-white dark:bg-bg-surface border-l border-border-default z-10 overflow-y-auto custom-scrollbar">
        {/* Layers */}
        {layers.length > 0 && (
          <div className="p-3 border-b border-border-default">
            <h3 className="text-[10px] font-bold text-secondary uppercase tracking-wider mb-2">{t("pages.annotateImage.layers")} ({layers.length})</h3>
            <div className="space-y-0.5 max-h-[40vh] overflow-y-auto custom-scrollbar">
              {[...layers].reverse().map((l, i) => (
                <div
                  key={l.id}
                  className="group flex items-center gap-1 px-2 py-1.5 rounded-lg hover:bg-bg-subtle transition-all cursor-pointer"
                  onClick={() => {
                    const fc = fabricRef.current; if (!fc) return
                    const obj = fc.getObjects().find((o: any) => o.id === l.id)
                    if (obj) { setToolMode("select", true); fc.setActiveObject(obj); fc.renderAll(); setSelectedLayerId(l.id); setHasSelection(true) }
                  }}
                >
                  <span className="w-5 h-5 rounded bg-blue/10 text-blue flex items-center justify-center shrink-0 text-[9px] font-bold">{layers.length - i}</span>
                  <span className="flex-1 text-[11px] font-medium text-secondary truncate">{l.type === "text" ? "Text" : l.type === "rect" ? "Rectangle" : l.type === "circle" ? "Circle" : l.type === "line" ? "Line" : l.type === "arrow" ? "Arrow" : l.type === "mosaic" ? "Mosaic" : l.type === "brush" ? "Brush" : l.type}</span>
                  <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                    <button onClick={() => layerAction('up', l.id)} className="w-4 h-4 rounded text-secondary hover:text-primary hover:bg-bg-muted flex items-center justify-center" title="Move Up"><ChevronUp size={9} /></button>
                    <button onClick={() => layerAction('down', l.id)} className="w-4 h-4 rounded text-secondary hover:text-primary hover:bg-bg-muted flex items-center justify-center" title="Move Down"><ChevronDown size={9} /></button>
                    <button onClick={() => layerAction('top', l.id)} className="w-4 h-4 rounded text-secondary hover:text-blue hover:bg-bg-muted flex items-center justify-center text-[7px] font-bold" title="Bring to Front">↑↑</button>
                    <button onClick={() => layerAction('bottom', l.id)} className="w-4 h-4 rounded text-secondary hover:text-blue hover:bg-bg-muted flex items-center justify-center text-[7px] font-bold" title="Send to Back">↓↓</button>
                    <button onClick={() => layerAction('delete', l.id)} className="w-4 h-4 rounded text-secondary hover:text-red hover:bg-red/10 flex items-center justify-center" title="Delete"><Trash2 size={9} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {/* Properties — show when any non-select tool is active, OR when select tool has a selected annotation */}
        {(tool !== "select" || hasSelection) && (
          <div className="p-3">
            <h3 className="text-[10px] font-bold text-secondary uppercase tracking-wider mb-2 flex items-center gap-1"><Palette size={12} /> {t("pages.annotateImage.properties")}</h3>
            <PropertyPanel />
          </div>
        )}
        {tool === "select" && !hasSelection && layers.length === 0 && (
          <div className="flex-1 flex items-center justify-center p-4">
            <p className="text-[10px] text-secondary/50 text-center">{t("pages.annotateImage.noAnnotations")}</p>
          </div>
        )}
      </div>

      {/* Main Canvas */}
      <div className="flex-1 flex flex-col min-h-0 min-w-0 relative bg-bg-base z-0">
        {image && (
          <div className="md:hidden flex h-10 shrink-0 border-b border-border-default bg-white dark:bg-bg-surface px-3 items-center justify-between">
            <span className="text-[11px] font-medium text-secondary truncate max-w-[140px]" title={imageName || undefined}>{imageName}</span>
            <div className="flex items-center gap-1">
              <button onClick={() => zoomTo(zoom - 0.2)} className="px-1.5 py-1 rounded text-secondary hover:text-primary bg-bg-subtle"><ZoomOut size={14} /></button>
              <span className="text-[10px] font-mono w-9 text-center">{Math.round(zoom * 100)}%</span>
              <button onClick={() => zoomTo(zoom + 0.2)} className="px-1.5 py-1 rounded text-secondary hover:text-primary bg-bg-subtle"><ZoomIn size={14} /></button>
              <button onClick={() => zoomTo(1)} className="px-1.5 py-1 rounded text-secondary hover:text-primary bg-bg-subtle"><RotateCcw size={13} /></button>
            </div>
          </div>
        )}
        <div className="flex-1 bg-[#F9FAFB] dark:bg-[#1a1a2e] overflow-hidden relative"
          style={image ? { height: mobileToolsOpen ? 'calc(100dvh - 36px - 44px - 22vh)' : 'calc(100dvh - 36px - 44px)' } : undefined}
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) loadImage(f) }}>
          {toast && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-bg-surface border border-border-default rounded-xl shadow-lg text-xs font-bold text-primary animate-in slide-in-from-top-2 transition-all">
              <AlertTriangle size={14} className="text-amber-500 shrink-0" />
              {toast}
              <button onClick={() => setToast(null)} className="ml-1 text-secondary hover:text-primary"><X size={12} /></button>
            </div>
          )}
          <div ref={containerRef} className="w-full h-full flex items-center justify-center p-1">
            <canvas ref={canvasRef} style={{ display: 'block', maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
          </div>
          {!image && (
            <div className="absolute inset-0 z-10 overflow-y-auto px-4 pt-8 pb-16 sm:pt-12 bg-bg-base">
              <div className="w-full max-w-2xl mx-auto">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="emil-press w-full rounded-[24px] bg-[#f5f5f7] dark:bg-white/[0.05] hover:bg-[#ededf2] dark:hover:bg-white/[0.08] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] py-14 sm:py-16 px-6 flex flex-col items-center justify-center text-center transition-colors duration-150 group mb-12"
                >
                  <div className="w-12 h-12 rounded-[14px] bg-[#1d1d1f]/8 dark:bg-white/10 text-primary flex items-center justify-center mb-4 transition-transform duration-200 group-hover:-translate-y-0.5">
                    <Upload size={22} strokeWidth={1.85} />
                  </div>
                  <div className="text-[16px] font-semibold text-primary tracking-[-0.015em] mb-1">
                    {t("pages.annotateImage.empty.title", "Image Annotation")}
                  </div>
                  <div className="text-[12.5px] text-secondary max-w-sm">
                    {t("pages.annotateImage.empty.desc", "Drag your images here to add arrows, shapes, text, and redactions locally.")}
                  </div>
                </button>
                <ToolArticleBody toolKey="annotateImage" />
              </div>
            </div>
          )}
        </div>
      </div>
      </div> {/* close inner flex row */}

      {/* Mobile bottom bar — flex item, pushes canvas up naturally */}
      {image && (
      <div className="md:hidden flex flex-col bg-white dark:bg-bg-surface border-t border-border-default shrink-0 z-20">
        {/* Toggle bar */}
        <div className="flex items-center px-3 py-1.5 gap-2">
          <button onClick={() => fileInputRef.current?.click()} className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-bg-subtle"><Upload size={16} /></button>
          <button onClick={undo} disabled={!canUndo} className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-secondary disabled:opacity-30 hover:text-primary"><Undo2 size={15} /></button>
          <button onClick={redo} disabled={!canRedo} className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-secondary disabled:opacity-30 hover:text-primary"><Redo2 size={15} /></button>
          <button onClick={deleteSelected} disabled={!hasSelection} className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-secondary hover:text-red hover:bg-red/10 disabled:opacity-30"><Trash2 size={14} /></button>
          <span className="text-[10px] font-bold text-primary truncate flex-1 text-center">
            <span className="truncate max-w-[140px]">{imageName || t("pages.annotateImage.title")}</span>
          </span>
          <button
            onClick={() => setMobileToolsOpen(!mobileToolsOpen)}
            className={cn("shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all",
              mobileToolsOpen ? "bg-primary text-white" : "text-secondary hover:text-primary hover:bg-bg-subtle")}>
            {mobileToolsOpen ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
          </button>
        </div>
        {/* Expandable panel with tabs */}
        {mobileToolsOpen && (
          <div className="border-t border-border-default/40">
            {/* Tab bar */}
            <div className="flex border-b border-border-default/40 px-3">
              {([
                { id: 'tools' as const, label: t("pages.annotateImage.moreTools") },
                { id: 'layers' as const, label: `${t("pages.annotateImage.layers")} (${layers.length})` + (selectedLayerId ? ' ●' : '') },
                { id: 'download' as const, label: t("pages.annotateImage.downloadTab") },
              ]).map(tab => (
                <button key={tab.id} onClick={() => setMobileTab(tab.id)}
                  className={cn("flex-1 py-2 text-[11px] font-bold border-b-2 transition-all",
                    mobileTab === tab.id ? "text-blue border-blue" : "text-secondary border-transparent"
                  )}>{tab.label}</button>
              ))}
            </div>
            {/* Tab content */}
            <div className={cn("overflow-y-auto custom-scrollbar", mobileToolsOpen ? "h-[22vh]" : "")}>
              {mobileTab === 'layers' && (
                <div className="px-3 py-2">
                  {layers.length === 0 ? (
                    <p className="text-[11px] text-secondary/50 text-center py-4">{t("pages.annotateImage.noAnnotations")}</p>
                  ) : (
                    <div className="space-y-0.5">
                      {[...layers].reverse().map((l, i) => (
                        <div
                          key={l.id}
                          className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-bg-subtle hover:bg-bg-muted transition-all group"
                        >
                          <span className="w-5 h-5 rounded bg-blue/10 text-blue flex items-center justify-center shrink-0 text-[9px] font-bold cursor-pointer"
                            onClick={() => {
                              const fc = fabricRef.current; if (!fc) return
                              const obj = fc.getObjects().find((o: any) => o.id === l.id)
                              if (obj) { setToolMode("select", true); fc.setActiveObject(obj); fc.renderAll(); setSelectedLayerId(l.id); setHasSelection(true) }
                            }}
                          >{layers.length - i}</span>
                          <span className="flex-1 text-[11px] font-medium text-primary truncate cursor-pointer"
                            onClick={() => {
                              const fc = fabricRef.current; if (!fc) return
                              const obj = fc.getObjects().find((o: any) => o.id === l.id)
                              if (obj) { setToolMode("select", true); fc.setActiveObject(obj); fc.renderAll(); setSelectedLayerId(l.id); setHasSelection(true) }
                            }}
                          >{l.type === "text" ? "Text" : l.type === "rect" ? "Rectangle" : l.type === "circle" ? "Circle" : l.type === "line" ? "Line" : l.type === "arrow" ? "Arrow" : l.type === "mosaic" ? "Mosaic" : l.type === "brush" ? "Brush" : l.type}</span>
                          <div className="flex gap-0.5" onClick={e => e.stopPropagation()}>
                            <button onClick={() => layerAction('up', l.id)} className="w-5 h-5 rounded text-secondary hover:text-primary hover:bg-bg-muted flex items-center justify-center"><ChevronUp size={10} /></button>
                            <button onClick={() => layerAction('down', l.id)} className="w-5 h-5 rounded text-secondary hover:text-primary hover:bg-bg-muted flex items-center justify-center"><ChevronDown size={10} /></button>
                            <button onClick={() => layerAction('delete', l.id)} className="w-5 h-5 rounded text-secondary hover:text-red hover:bg-red/10 flex items-center justify-center"><Trash2 size={10} /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {mobileTab === 'download' && (
                <div className="px-3 py-3 space-y-2">
                  <p className="text-[10px] font-bold text-secondary uppercase tracking-wider">PNG</p>
                  <button onClick={() => exportImage("png", 1)} className="w-full py-2.5 rounded-lg bg-bg-subtle hover:bg-bg-muted text-xs font-medium text-primary transition-all">{t("pages.annotateImage.pngOriginal")}</button>
                  <button onClick={() => exportImage("png", 2)} className="w-full py-2.5 rounded-lg bg-bg-subtle hover:bg-bg-muted text-xs font-medium text-primary transition-all">{t("pages.annotateImage.png2x")}</button>
                  <button onClick={() => exportImage("png", 3)} className="w-full py-2.5 rounded-lg bg-bg-subtle hover:bg-bg-muted text-xs font-medium text-primary transition-all">{t("pages.annotateImage.png3x")}</button>
                  <div className="h-px bg-border-default my-1" />
                  <p className="text-[10px] font-bold text-secondary uppercase tracking-wider">JPEG</p>
                  <button onClick={() => exportImage("jpg", 1, 0.92)} className="w-full py-2.5 rounded-lg bg-bg-subtle hover:bg-bg-muted text-xs font-medium text-primary transition-all">{t("pages.annotateImage.jpegHigh")}</button>
                  <button onClick={() => exportImage("jpg", 1, 0.7)} className="w-full py-2.5 rounded-lg bg-bg-subtle hover:bg-bg-muted text-xs font-medium text-primary transition-all">{t("pages.annotateImage.jpegSmall")}</button>
                </div>
              )}
              {mobileTab === 'tools' && (
                <>
                  <div className="grid grid-cols-5 gap-0.5 px-2 pt-1 pb-1">
                    {tools.map(t => (
                      <button key={t.id} onClick={() => handleTool(t.id)} disabled={!hasImage}
                        className={cn("flex flex-col items-center justify-center py-1.5 rounded-lg transition-all gap-0.5",
                          tool === t.id ? "bg-blue/10 text-blue font-bold" : "text-secondary hover:text-primary hover:bg-bg-subtle",
                          !hasImage && "opacity-30")}>
                        <t.icon size={17} /><span className="text-[8px] leading-none">{t.label}</span>
                      </button>
                    ))}
                  </div>
                  {(tool !== "select" || hasSelection) && (
                    <div className="px-3 pb-2.5 pt-0.5 border-t border-border-default/40">
                      <PropertyPanel />
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
      )}

      <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="annotateImage" />
    </div>
  )
}
