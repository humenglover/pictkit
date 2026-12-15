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
    <div className="space-y-3.5">
      <div className="space-y-1.5">
        <span className="text-[11.5px] font-medium text-secondary">{t("pages.annotateImage.color", "颜色")}</span>
        <div className="flex gap-1.5 items-center flex-wrap">
          {["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#8b5cf6", "#1d1d1f", "#ffffff"].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setConfig((p) => ({ ...p, color: c }))}
              className={cn(
                "w-6 h-6 rounded-full border border-black/15 transition-transform",
                config.color.toLowerCase() === c && "ring-2 ring-offset-1 ring-[#1d1d1f] dark:ring-white scale-105"
              )}
              style={{ backgroundColor: c }}
              aria-label={c}
            />
          ))}
          <label className="w-6 h-6 rounded-full border border-dashed border-black/25 dark:border-white/25 flex items-center justify-center text-[11px] cursor-pointer relative overflow-hidden">
            +
            <input
              type="color"
              value={config.color}
              onChange={(e) => setConfig((p) => ({ ...p, color: e.target.value }))}
              className="opacity-0 absolute inset-0 cursor-pointer"
            />
          </label>
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-[11.5px]">
          <span className="text-secondary">{t("pages.annotateImage.strokeWidth")}</span>
          <span className="font-semibold tabular-nums text-[#1d1d1f] dark:text-white">{config.strokeWidth}px</span>
        </div>
        <input
          type="range"
          min="1"
          max="20"
          value={config.strokeWidth}
          onChange={(e) => setConfig((p) => ({ ...p, strokeWidth: Math.max(1, Number(e.target.value) || 1) }))}
          className="w-full h-1.5 accent-[#1d1d1f] dark:accent-white cursor-pointer"
        />
      </div>

      {(tool === "text" || activeToolType === "text") && (
        <div className="space-y-2.5">
          <div className="space-y-1">
            <div className="flex justify-between text-[11.5px]">
              <span className="text-secondary">{t("pages.annotateImage.fontSize")}</span>
              <span className="font-semibold tabular-nums text-[#1d1d1f] dark:text-white">{config.fontSize}px</span>
            </div>
            <input
              type="range"
              min="12"
              max="72"
              value={config.fontSize}
              onChange={(e) => setConfig((p) => ({ ...p, fontSize: Number(e.target.value) }))}
              className="w-full h-1.5 accent-[#1d1d1f] dark:accent-white cursor-pointer"
            />
          </div>
          <button
            type="button"
            onClick={() => setConfig((p) => ({ ...p, bold: !p.bold }))}
            className={cn(
              "w-full h-8 rounded-xl text-[12px] font-medium flex items-center justify-center gap-1.5 transition-colors",
              config.bold
                ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary hover:text-primary"
            )}
          >
            <Bold size={13} />
            <span>{t("pages.annotateImage.bold")}</span>
          </button>
        </div>
      )}

      {(tool === "rect" || tool === "circle" || activeToolType === "rect" || activeToolType === "circle") && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11.5px] text-secondary">{t("pages.annotateImage.fillColor")}</span>
          <div className="flex items-center gap-1.5">
            <label className="w-6 h-6 rounded-full border border-black/15 cursor-pointer relative overflow-hidden">
              <span
                className="block w-full h-full"
                style={{ backgroundColor: config.fillColor === "transparent" ? "#ffffff" : config.fillColor }}
              />
              <input
                type="color"
                value={config.fillColor === "transparent" ? "#ffffff" : config.fillColor}
                onChange={(e) => setConfig((p) => ({ ...p, fillColor: e.target.value }))}
                className="opacity-0 absolute inset-0 cursor-pointer"
              />
            </label>
            <button
              type="button"
              onClick={() => setConfig((p) => ({ ...p, fillColor: "transparent" }))}
              className={cn(
                "h-6 px-2.5 rounded-full text-[11px] font-medium transition-colors",
                config.fillColor === "transparent"
                  ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                  : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary"
              )}
            >
              无填充
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col flex-1 w-full min-h-0 overflow-hidden bg-bg-base">
      <input
        type="file"
        ref={fileInputRef}
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) loadImage(e.target.files[0]);
          e.target.value = "";
        }}
      />

      {/* Mobile Top Strip (h-11, only when image loaded) */}
      {image && (
        <div className="md:hidden h-11 shrink-0 px-3 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-2 bg-bg-base">
          <span className="text-[12px] font-semibold text-[#1d1d1f] dark:text-white truncate max-w-[140px]">
            {imageName || t("pages.annotateImage.title")}
          </span>
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary"
              aria-label="Upload"
            >
              <Upload className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={undo}
              disabled={!canUndo}
              className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary disabled:opacity-30"
              aria-label="Undo"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!canRedo}
              className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary disabled:opacity-30"
              aria-label="Redo"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={deleteSelected}
              disabled={!hasSelection}
              className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-red disabled:opacity-30"
              aria-label="Delete"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-red"
              aria-label="Clear"
            >
              <X className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowArticle(true)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-secondary hover:text-primary"
              aria-label="Help"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main 2-Column Layout (LEFT 296px macOS Inspector always visible on md+) */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
        {/* LEFT Desktop Apple macOS Inspector */}
        <aside className="hidden md:flex w-[296px] lg:w-[312px] shrink-0 flex-col border-r border-black/[0.06] dark:border-white/[0.08] bg-bg-base">
          <div className="h-12 px-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between shrink-0">
            <span className="text-[14px] font-semibold text-[#1d1d1f] dark:text-white truncate">
              {imageName || t("tools.annotateImage", t("pages.annotateImage.title"))}
            </span>
            <div className="flex items-center gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
                title={t("pages.annotateImage.uploadHint")}
              >
                <Upload className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={undo}
                disabled={!canUndo}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
                title={t("pages.annotateImage.undo")}
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={redo}
                disabled={!canRedo}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
                title={t("pages.annotateImage.redo")}
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
              {image && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-red hover:bg-black/5 dark:hover:bg-white/10"
                  title={t("pages.annotateImage.clear")}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowArticle(true)}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
                title="Help"
              >
                <HelpCircle className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
            {/* Annotation Tools Grid */}
            <div className="space-y-2">
              <span className="text-[12px] font-medium text-secondary">
                {t("pages.annotateImage.moreTools", "标注工具")}
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {tools.map((item) => {
                  const active = tool === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleTool(item.id)}
                      disabled={!hasImage}
                      className={cn(
                        "h-8 px-2.5 rounded-xl text-[12px] font-medium flex items-center gap-2 transition-colors",
                        active
                          ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                          : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary hover:text-primary",
                        !hasImage && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      <item.icon size={14} className="shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Properties */}
            <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-4">
              <PropertyPanel />
            </div>

            {/* Zoom Controls */}
            {image && (
              <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-4 space-y-2">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-secondary">缩放</span>
                  <span className="font-semibold tabular-nums">{Math.round(zoom * 100)}%</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => zoomTo(zoom - 0.2)}
                    className="h-8 flex-1 rounded-lg bg-[#f5f5f7] dark:bg-white/[0.06] flex items-center justify-center text-secondary hover:text-primary"
                  >
                    <ZoomOut size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => zoomTo(1)}
                    className="h-8 flex-1 rounded-lg bg-[#f5f5f7] dark:bg-white/[0.06] text-[11.5px] font-medium text-secondary hover:text-primary"
                  >
                    100%
                  </button>
                  <button
                    type="button"
                    onClick={() => zoomTo(zoom + 0.2)}
                    className="h-8 flex-1 rounded-lg bg-[#f5f5f7] dark:bg-white/[0.06] flex items-center justify-center text-secondary hover:text-primary"
                  >
                    <ZoomIn size={14} />
                  </button>
                </div>
              </div>
            )}

            {/* Layers */}
            {layers.length > 0 && (
              <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-4 space-y-2">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-medium text-secondary">
                    {t("pages.annotateImage.layers")} ({layers.length})
                  </span>
                  {hasSelection && (
                    <button
                      type="button"
                      onClick={deleteSelected}
                      className="text-[11px] text-red hover:underline"
                    >
                      {t("pages.annotateImage.delete")}
                    </button>
                  )}
                </div>
                <div className="space-y-1">
                  {[...layers].reverse().map((l, i) => (
                    <div
                      key={l.id}
                      onClick={() => {
                        const fc = fabricRef.current;
                        if (!fc) return;
                        const obj = fc.getObjects().find((o: any) => o.id === l.id);
                        if (obj) {
                          setToolMode("select", true);
                          fc.setActiveObject(obj);
                          fc.renderAll();
                          setSelectedLayerId(l.id);
                          setHasSelection(true);
                        }
                      }}
                      className={cn(
                        "group flex items-center gap-2 px-2.5 py-1.5 rounded-xl cursor-pointer transition-colors",
                        selectedLayerId === l.id
                          ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                          : "bg-[#f5f5f7] dark:bg-white/[0.06] text-primary hover:bg-black/[0.06]"
                      )}
                    >
                      <span className="text-[10px] font-mono opacity-70 w-4">{layers.length - i}</span>
                      <span className="flex-1 text-[11.5px] font-medium truncate">{l.label || l.type}</span>
                      <div className="flex gap-0.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => layerAction("up", l.id)}
                          className="w-5 h-5 rounded flex items-center justify-center opacity-70 hover:opacity-100"
                        >
                          <ChevronUp size={11} />
                        </button>
                        <button
                          type="button"
                          onClick={() => layerAction("down", l.id)}
                          className="w-5 h-5 rounded flex items-center justify-center opacity-70 hover:opacity-100"
                        >
                          <ChevronDown size={11} />
                        </button>
                        <button
                          type="button"
                          onClick={() => layerAction("delete", l.id)}
                          className="w-5 h-5 rounded flex items-center justify-center opacity-70 hover:opacity-100"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Desktop Action Footer (only when image loaded) */}
          {image && (
            <div className="p-4 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2 shrink-0">
              <button
                type="button"
                onClick={() => exportImage("png", 1)}
                className="w-full h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13px] font-semibold flex items-center justify-center gap-2 hover:opacity-90"
              >
                <Download className="w-4 h-4" />
                <span>{t("pages.annotateImage.pngOriginal")}</span>
              </button>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => exportImage("png", 2)}
                  className="h-8 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[11.5px] font-medium text-[#1d1d1f] dark:text-white hover:bg-black/10"
                >
                  PNG 2x
                </button>
                <button
                  type="button"
                  onClick={() => exportImage("jpg", 1, 0.92)}
                  className="h-8 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[11.5px] font-medium text-[#1d1d1f] dark:text-white hover:bg-black/10"
                >
                  JPG 92%
                </button>
              </div>
            </div>
          )}
        </aside>

        {/* RIGHT Main Canvas Stage */}
        <div
          className="flex-1 min-h-0 relative bg-[#f5f5f7] dark:bg-[#121214] overflow-hidden"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files[0];
            if (f) loadImage(f);
          }}
        >
          {toast && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-[#1c1c1e] ring-1 ring-black/10 shadow-lg text-xs font-medium text-primary">
              <AlertTriangle size={14} className="text-amber-500 shrink-0" />
              <span>{toast}</span>
              <button type="button" onClick={() => setToast(null)} className="text-secondary hover:text-primary">
                <X size={12} />
              </button>
            </div>
          )}

          <div ref={containerRef} className="w-full h-full flex items-center justify-center p-2">
            <canvas
              ref={canvasRef}
              style={{ display: "block", maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
            />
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
                    {t("pages.annotateImage.empty.title", "图片标注")}
                  </div>
                  <div className="text-[12.5px] text-secondary max-w-sm">
                    {t("pages.annotateImage.empty.desc", "选择或拖入图片，本地添加箭头、方框、画笔与文字标注")}
                  </div>
                </button>
                <ToolArticleBody toolKey="annotateImage" />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Fixed-Height Bottom Dock (0px jitter!) */}
      {image && (
        <div className="md:hidden shrink-0 border-t border-black/[0.08] dark:border-white/[0.08] bg-bg-base px-3 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))] space-y-2">
          {/* Row 1: 1-tap Annotation Tools (always h-9) */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar h-9">
            {tools.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTool(item.id)}
                className={cn(
                  "h-8 px-3 rounded-full text-[12px] font-medium shrink-0 flex items-center gap-1.5 transition-colors",
                  tool === item.id
                    ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                    : "bg-[#f5f5f7] dark:bg-white/[0.08] text-secondary"
                )}
              >
                <item.icon size={13} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          {/* Row 2: Style/Layers Sheet + Export (always h-11) */}
          <div className="flex items-center gap-2 h-11">
            <button
              type="button"
              onClick={() => {
                setMobileTab("tools");
                setMobileToolsOpen(true);
              }}
              className="h-10 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[13px] font-medium flex items-center gap-1.5 shrink-0"
            >
              <Palette className="w-3.5 h-3.5" />
              <span>{t("pages.annotateImage.properties")}</span>
            </button>
            <button
              type="button"
              onClick={() => exportImage("png", 1)}
              className="flex-1 h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13.5px] font-semibold flex items-center justify-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>{t("pages.annotateImage.exportImage")}</span>
            </button>
          </div>
        </div>
      )}

      {/* Mobile Properties & Layers Bottom Sheet (SOLID OPAQUE) */}
      {mobileToolsOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/45 flex items-end"
          onClick={() => setMobileToolsOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white dark:bg-[#1c1c1e] text-[#1d1d1f] dark:text-white shadow-[0_-8px_32px_rgba(0,0,0,0.2)] px-5 pt-4 pb-[max(20px,env(safe-area-inset-bottom))] space-y-4 max-h-[80dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {(
                  [
                    { id: "tools" as const, label: t("pages.annotateImage.properties") },
                    { id: "layers" as const, label: `${t("pages.annotateImage.layers")} (${layers.length})` },
                    { id: "download" as const, label: t("pages.annotateImage.downloadTab") },
                  ]
                ).map((tb) => (
                  <button
                    key={tb.id}
                    type="button"
                    onClick={() => setMobileTab(tb.id)}
                    className={cn(
                      "h-7 px-3 rounded-full text-[12px] font-medium transition-colors",
                      mobileTab === tb.id
                        ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                        : "bg-[#f5f5f7] dark:bg-white/10 text-secondary"
                    )}
                  >
                    {tb.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setMobileToolsOpen(false)}
                className="w-8 h-8 rounded-full bg-[#f5f5f7] dark:bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {mobileTab === "tools" && <PropertyPanel />}

            {mobileTab === "layers" && (
              <div className="space-y-1.5">
                {layers.length === 0 ? (
                  <p className="text-[12px] text-secondary text-center py-6">
                    {t("pages.annotateImage.noAnnotations")}
                  </p>
                ) : (
                  [...layers].reverse().map((l, i) => (
                    <div
                      key={l.id}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06]"
                    >
                      <span className="text-[11px] font-mono text-secondary w-5">{layers.length - i}</span>
                      <span className="flex-1 text-[12.5px] font-medium truncate">{l.label || l.type}</span>
                      <button
                        type="button"
                        onClick={() => layerAction("delete", l.id)}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-secondary hover:text-red"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {mobileTab === "download" && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => exportImage("png", 1)}
                  className="w-full h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13px] font-semibold"
                >
                  {t("pages.annotateImage.pngOriginal")}
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => exportImage("png", 2)}
                    className="h-9 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[12.5px] font-medium"
                  >
                    PNG 2x
                  </button>
                  <button
                    type="button"
                    onClick={() => exportImage("jpg", 1, 0.92)}
                    className="h-9 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[12.5px] font-medium"
                  >
                    JPG 92%
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="annotateImage" />
    </div>
  );
}
