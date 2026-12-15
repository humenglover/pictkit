"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react"
import { useTranslation } from "react-i18next"
import {
  Undo2, Redo2, Download, Trash2, Type, Sticker,
  Layers3, ImagePlus, HelpCircle, ChevronUp, ChevronDown,
  Bold, Upload, X, Search, Grid3X3
} from "lucide-react"
import {
  Canvas as FabricCanvas,
  Image as FabricImage,
  IText,
} from "fabric"
import { cn } from "@/utils"
import { useTheme } from "@/contexts/ThemeContext"
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog"
import { memeTemplates, templateCategories } from "@/data/memeTemplates"
import { stickers } from "@/data/stickers"

const FONTS = ["Impact", "Arial", "Comic Sans MS", "Helvetica", "Roboto"]
const MAX_FILE_SIZE = 30 * 1024 * 1024
const MAX_HISTORY = 50
const CUSTOM_PROPS = ["id", "isSticker"]
const uid = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`

export default function MemeGenerator() {
  const { t } = useTranslation()
  const { theme } = useTheme()
  const [showArticle, setShowArticle] = useState(false)

  // ---- Canvas refs ----
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const fabricRef = useRef<FabricCanvas | null>(null)

  // ---- Panel / tab state ----
  const [activeTab, setActiveTab] = useState<'templates' | 'text' | 'stickers' | 'layers'>('templates')
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false)

  // ---- Image ----
  const [hasBgImage, setHasBgImage] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // ---- Text state ----
  const [topText, setTopText] = useState("")
  const [bottomText, setBottomText] = useState("")
  const [fontFamily, setFontFamily] = useState("Impact")
  const [fontSize, setFontSize] = useState(48)
  const [textColor, setTextColor] = useState("#ffffff")
  const [strokeColor, setStrokeColor] = useState("#000000")
  const [strokeWidth, setStrokeWidth] = useState(3)
  const [isBold, setIsBold] = useState(false)

  // ---- Selection ----
  const [hasSelection, setHasSelection] = useState(false)
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null)

  // ---- History ----
  const historyRef = useRef<{ undo: string[]; redo: string[] }>({ undo: [], redo: [] })
  const isRestoringRef = useRef(false)
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)

  // ---- Layers ----
  const [layers, setLayers] = useState<{ id: string; type: string; label: string }[]>([])

  // ---- Template search ----
  const [templateSearch, setTemplateSearch] = useState("")
  const [templateCategory, setTemplateCategory] = useState<string>("all")

  // ---- Export state ----
  const [exportBg, setExportBg] = useState<"transparent" | "white">("white")
  const [toast, setToast] = useState<string | null>(null)

  // ==================== Canvas size ====================
  const getCanvasSize = useCallback(() => {
    const c = containerRef.current; if (!c) return { w: 600, h: 500 }
    const w = c.clientWidth; if (w > 0) return { w, h: Math.round(w * 5 / 6) }
    return { w: 600, h: 500 }
  }, [])

  // ==================== Fabric Initialization ====================
  useEffect(() => {
    if (!canvasRef.current || fabricRef.current) return
    const container = containerRef.current
    if (!container) return
    const { w, h } = getCanvasSize()
    const fc = new FabricCanvas(canvasRef.current, {
      width: w, height: h,
      backgroundColor: theme === "dark" ? "#1a1a2e" : "#ffffff",
      selection: true,
      preserveObjectStacking: true,
      allowTouchScrolling: true,
    })
    fabricRef.current = fc

    // History: save on every object mutation (dedup check in saveHistory prevents duplicates)
    const onMutate = () => { if (!isRestoringRef.current) saveHistory() }
    fc.on("object:added", onMutate)
    fc.on("object:removed", onMutate)
    fc.on("object:modified", onMutate)
    const onSelect = () => {
      setHasSelection(true)
      const sel = fc.getActiveObject()
      setSelectedLayerId((sel as any)?.id ?? null)
    }
    fc.on("selection:created", onSelect)
    fc.on("selection:cleared", () => { setHasSelection(false); setSelectedLayerId(null) })
    fc.on("selection:updated", onSelect)

    // Responsive resize
    const ro = new ResizeObserver(() => {
      const c = containerRef.current; const f = fabricRef.current
      if (!c || !f) return
      const { w: nw, h: nh } = getCanvasSize()
      if (nw > 0 && nh > 0 && (Math.abs(f.getWidth() - nw) > 1 || Math.abs(f.getHeight() - nh) > 1)) {
        try { (f as any).setWidth(nw); (f as any).setHeight(nh); f.renderAll() } catch (_) { }
      }
    })
    ro.observe(container)
    return () => { ro.disconnect(); fabricRef.current = null; fc.dispose() }
  }, [])

  useEffect(() => {
    if (fabricRef.current) {
      fabricRef.current.backgroundColor = theme === "dark" ? "#1a1a2e" : "#ffffff"
      fabricRef.current.renderAll()
    }
  }, [theme])

  // ==================== History: full canvas JSON snapshots ====================
  const saveHistory = useCallback(() => {
    if (isRestoringRef.current) return
    const fc = fabricRef.current; if (!fc) return
    const json = JSON.stringify((fc as any).toJSON(CUSTOM_PROPS))
    const last = historyRef.current.undo[historyRef.current.undo.length - 1]
    if (last === json) return
    historyRef.current.undo.push(json)
    if (historyRef.current.undo.length > MAX_HISTORY) historyRef.current.undo.shift()
    historyRef.current.redo = []
    setCanUndo(historyRef.current.undo.length > 1)
    setCanRedo(false)
  }, [])

  // ==================== Layer panel ====================
  const refreshLayers = useCallback(() => {
    const fc = fabricRef.current; if (!fc) return
    const objs = fc.getObjects()
    setLayers(objs.map((o: any, i: number) => {
      const objType = o instanceof IText ? ((o as any).isSticker ? "sticker" : "text") : "image"
      const label = objType === "text" ? (o.text?.slice(0, 12) || "Text")
        : objType === "sticker" ? (o.text?.slice(0, 8) || "Sticker") : "Image"
      return { id: o.id || `${i}`, type: objType, label }
    }).reverse())
  }, [])

  useEffect(() => {
    const fc = fabricRef.current; if (!fc) return
    const handlers = { "object:added": refreshLayers, "object:removed": refreshLayers, "object:modified": refreshLayers }
    Object.entries(handlers).forEach(([k, v]) => fc.on(k as any, v))
    return () => { if (fc) Object.entries(handlers).forEach(([k, v]) => fc.off(k as any, v)) }
  }, [refreshLayers])

  const applyState = useCallback(async (json: string) => {
    const fc = fabricRef.current; if (!fc) return
    isRestoringRef.current = true
    try {
      await (fc as any).loadFromJSON(JSON.parse(json))
      fc.renderAll()
    } finally {
      isRestoringRef.current = false
      setCanUndo(historyRef.current.undo.length > 1)
      setCanRedo(historyRef.current.redo.length > 0)
      refreshLayers()
    }
  }, [refreshLayers])

  const undo = () => {
    const { undo, redo } = historyRef.current
    if (undo.length <= 1) return
    redo.push(undo.pop()!)
    applyState(undo[undo.length - 1])
  }

  const redo = () => {
    const { undo, redo } = historyRef.current
    if (redo.length === 0) return
    const state = redo.pop()!
    undo.push(state)
    applyState(state)
  }

  const deleteSelected = () => {
    const fc = fabricRef.current; if (!fc) return
    const obj = fc.getActiveObject()
    if (obj) { fc.remove(obj); fc.discardActiveObject(); fc.renderAll() }
  }

  // Keyboard shortcuts (Windows + Mac)
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      const mod = e.ctrlKey || e.metaKey
      if (mod && e.key === "z" && !e.shiftKey) { e.preventDefault(); undo() }
      if (mod && e.key === "z" && e.shiftKey) { e.preventDefault(); redo() }
      if (mod && e.key === "Z") { e.preventDefault(); redo() }
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); deleteSelected() }
    }
    window.addEventListener("keydown", h)
    return () => window.removeEventListener("keydown", h)
  }, [])

  const layerAction = useCallback((action: 'up' | 'down' | 'top' | 'bottom' | 'delete', layerId: string) => {
    const fc = fabricRef.current; if (!fc) return
    const arr = (fc as any)._objects as any[]
    const idx = arr.findIndex((o: any) => o.id === layerId)
    if (idx < 0) return
    const obj = arr[idx]

    if (action === 'delete') {
      fc.remove(obj); fc.discardActiveObject()
      setSelectedLayerId(null); setHasSelection(false)
      if (obj instanceof IText && !(obj as any).isSticker) {
        const txt = (obj as IText).text || ""
        if (txt === topText || (topText && txt.includes(topText))) { setTopText("") }
        if (txt === bottomText || (bottomText && txt.includes(bottomText))) { setBottomText("") }
      }
    } else {
      if (action === 'top' && idx < arr.length - 1) {
        arr.splice(idx, 1); arr.push(obj)
      } else if (action === 'bottom' && idx > 0) {
        arr.splice(idx, 1); arr.unshift(obj)
      } else if (action === 'up' && idx < arr.length - 1) {
        arr[idx] = arr[idx + 1]; arr[idx + 1] = obj
      } else if (action === 'down' && idx > 0) {
        arr[idx] = arr[idx - 1]; arr[idx - 1] = obj
      } else {
        return // nothing changed
      }
      fc.setActiveObject(obj)
    }
    fc.renderAll()
    refreshLayers()
    saveHistory()
  }, [refreshLayers, topText, bottomText, saveHistory])

  // ==================== Load background image ====================
  const loadBackgroundImage = useCallback((src: string) => {
    const fc = fabricRef.current; if (!fc) return
    // Remove existing text refs when loading new background
    setTopText(""); setBottomText("")
    FabricImage.fromURL(src, { crossOrigin: "anonymous" }).then((fImg) => {
      if (!fabricRef.current) return
      const cw = fc.getWidth(), ch = fc.getHeight()
      const s = Math.min((cw - 20) / (fImg.width || 600), (ch - 20) / (fImg.height || 500), 3)
      fImg.set({
        left: cw / 2, top: ch / 2,
        originX: "center", originY: "center",
        scaleX: s, scaleY: s,
        selectable: false, evented: false,
      })
      fc.set("backgroundImage", fImg)
      fc.renderAll()
      setHasBgImage(true)
      isRestoringRef.current = true
      historyRef.current = { undo: [], redo: [] }
      isRestoringRef.current = false
      saveHistory()
      refreshLayers()
    }).catch(() => showToast(t("pages.memeGenerator.uploadFailed")))
  }, [])

  const handleFileUpload = useCallback((file: File) => {
    if (file.size > MAX_FILE_SIZE) { showToast(t("pages.memeGenerator.fileTooBig")); return }
    const reader = new FileReader()
    reader.onload = (e) => { loadBackgroundImage(e.target?.result as string) }
    reader.readAsDataURL(file)
  }, [loadBackgroundImage])

  useEffect(() => {
    const h = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items; if (!items) return
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image")) { const f = items[i].getAsFile(); if (f) handleFileUpload(f); break }
      }
    }
    window.addEventListener("paste", h)
    return () => window.removeEventListener("paste", h)
  }, [handleFileUpload])

  const pickTemplate = useCallback((tmpl: typeof memeTemplates[0]) => {
    loadBackgroundImage(tmpl.image)
  }, [loadBackgroundImage])

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000) }

  // ==================== Text objects (lazy creation) ====================
  const updateOrCreateText = useCallback((textValue: string, position: 'top' | 'bottom') => {
    const fc = fabricRef.current; if (!fc) return
    const cw = fc.getWidth(), ch = fc.getHeight()
    const existing = fc.getObjects().find((o: any) => o instanceof IText && !(o as any).isSticker && (o as any).id === `meme-${position}`)

    if (!textValue.trim()) {
      // Remove if empty
      if (existing) { fc.remove(existing as any); fc.renderAll() }
      return
    }

    if (existing) {
      (existing as IText).set("text", textValue)
    } else {
      const isTop = position === 'top'
      const txt = new IText(textValue, {
        left: cw / 2,
        top: isTop ? 30 : ch - 40,
        originX: "center",
        originY: isTop ? "top" : "bottom",
        fontFamily, fontSize, fill: textColor,
        stroke: strokeColor, strokeWidth,
        fontWeight: isBold ? "bold" : "normal",
        textAlign: "center",
      })
      ;(txt as any).id = `meme-${position}`
      ;(txt as any).isSticker = false
      fc.add(txt)
      fc.setActiveObject(txt)
    }
    fc.renderAll()
    refreshLayers()
  }, [fontFamily, fontSize, textColor, strokeColor, strokeWidth, isBold, refreshLayers])

  // Sync text content → canvas (debounced)
  const textTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => {
    if (!hasBgImage) return
    if (textTimerRef.current) clearTimeout(textTimerRef.current)
    textTimerRef.current = setTimeout(() => updateOrCreateText(topText, 'top'), 200)
    return () => { if (textTimerRef.current) clearTimeout(textTimerRef.current) }
  }, [topText, hasBgImage, updateOrCreateText])

  useEffect(() => {
    if (!hasBgImage) return
    if (textTimerRef.current) clearTimeout(textTimerRef.current)
    textTimerRef.current = setTimeout(() => updateOrCreateText(bottomText, 'bottom'), 200)
    return () => { if (textTimerRef.current) clearTimeout(textTimerRef.current) }
  }, [bottomText, hasBgImage, updateOrCreateText])

  // Sync text style to existing text objects
  useEffect(() => {
    const fc = fabricRef.current; if (!fc || !hasBgImage) return
    let changed = false
    fc.getObjects().forEach((o: any) => {
      if (o instanceof IText && !(o as any).isSticker) {
        o.set({ fontFamily, fontSize, fill: textColor, stroke: strokeColor, strokeWidth, fontWeight: isBold ? "bold" : "normal" })
        changed = true
      }
    })
    if (changed) { fc.renderAll(); saveHistory() }
  }, [fontFamily, fontSize, textColor, strokeColor, strokeWidth, isBold, hasBgImage, saveHistory])

  // ==================== Stickers ====================
  const addSticker = useCallback((emoji: string) => {
    const fc = fabricRef.current; if (!fc) return
    const cx = fc.getWidth() / 2 + (Math.random() - 0.5) * 100
    const cy = fc.getHeight() / 2 + (Math.random() - 0.5) * 100
    const txt = new IText(emoji, {
      left: cx, top: cy, originX: "center", originY: "center",
      fontSize: 60, fontFamily: "sans-serif",
      fill: "#000000", stroke: "transparent", strokeWidth: 0,
    })
    ;(txt as any).isSticker = true
    ;(txt as any).id = uid()
    fc.add(txt)
    fc.setActiveObject(txt)
    fc.renderAll()
    refreshLayers()
  }, [refreshLayers])

  // ==================== Export ====================
  const exportImage = useCallback((fmt: "png" | "jpg") => {
    const fc = fabricRef.current; if (!fc) return
    const ext = fmt === "jpg" ? "jpeg" : "png"
    const dataUrl = fc.toDataURL({
      format: ext as "png" | "jpeg",
      multiplier: 2,
      ...(fmt === "jpg" ? {} : { enableRetinaScaling: true }),
    } as any)
    if (!dataUrl) return

    if (fmt === "jpg" || exportBg === "white") {
      // Composite onto white background
      const img = new window.Image()
      img.onload = () => {
        const c = document.createElement("canvas")
        c.width = img.width; c.height = img.height
        const ctx = c.getContext("2d")!
        ctx.fillStyle = "#ffffff"
        ctx.fillRect(0, 0, c.width, c.height)
        ctx.drawImage(img, 0, 0)
        c.toBlob(b => { if (b) downloadBlob(b, `meme-${Date.now()}.${fmt}`) }, `image/${ext}`)
      }
      img.src = dataUrl
    } else {
      // PNG transparent — decode base64 to blob
      fetch(dataUrl).then(r => r.blob()).then(b => downloadBlob(b, `meme-${Date.now()}.png`))
    }
  }, [exportBg])

  const downloadBlob = (blob: Blob, filename: string) => {
    const u = URL.createObjectURL(blob)
    const a = document.createElement("a"); a.href = u; a.download = filename; a.click()
    URL.revokeObjectURL(u)
  }

  const handleClear = () => {
    const fc = fabricRef.current; if (!fc) return
    fc.clear()
    fc.set("backgroundImage", undefined as any)
    fc.backgroundColor = theme === "dark" ? "#1a1a2e" : "#ffffff"
    setTopText(""); setBottomText("")
    setHasBgImage(false)
    fc.renderAll()
    isRestoringRef.current = true
    historyRef.current = { undo: [], redo: [] }
    isRestoringRef.current = false
    setCanUndo(false); setCanRedo(false)
    setLayers([])
  }

  // ==================== Template filtering ====================
  const filteredTemplates = useMemo(() => {
    let list = memeTemplates
    if (templateCategory !== "all") list = list.filter(t => t.category === templateCategory)
    if (templateSearch) {
      const q = templateSearch.toLowerCase()
      list = list.filter(t => t.name.toLowerCase().includes(q) || t.category.includes(q))
    }
    return list
  }, [templateSearch, templateCategory])

  // ==================== RENDER ====================
  const tabIcons: Record<string, any> = { templates: Grid3X3, text: Type, stickers: Sticker, layers: Layers3 }

  const renderLayerIcon = (ltype: string) => {
    if (ltype === "text") return <Type size={12} />
    if (ltype === "sticker") return <Sticker size={12} />
    return <ImagePlus size={12} />
  }

  const renderSidebar = () => (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Tab bar */}
      <div className="flex shrink-0 border-b border-border-default">
        {(["templates", "text", "stickers", "layers"] as const).map(tab => {
          const Icon = tabIcons[tab]
          const disabled = tab !== 'templates' && !hasBgImage
          return (
            <button key={tab}
              onClick={() => { if (!disabled) setActiveTab(tab) }}
              disabled={disabled}
              className={cn(
                "flex-1 flex flex-col items-center justify-center py-2 text-[10px] font-bold transition-all gap-0.5 border-b-2",
                disabled && "opacity-30 cursor-not-allowed",
                !disabled && activeTab === tab ? "text-blue border-blue bg-blue-muted/30"
                  : !disabled && "text-secondary border-transparent hover:text-primary hover:bg-bg-subtle"
              )}
            >
              <Icon size={16} />
              {t(`pages.memeGenerator.${tab}`)}
            </button>
          )
        })}
      </div>

      {/* Panel content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3">
        {/* Templates */}
        {activeTab === 'templates' && (
          <div className="space-y-3">
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-2.5 text-secondary" />
              <input type="text" value={templateSearch} onChange={e => setTemplateSearch(e.target.value)}
                placeholder={t("pages.memeGenerator.searchTemplates")}
                className="w-full pl-8 pr-3 py-2 text-xs bg-white dark:bg-bg-surface border border-border-default rounded-lg text-primary focus:outline-none focus:ring-1 focus:ring-blue"
              />
            </div>
            <div className="flex gap-1 flex-wrap">
              {templateCategories.map(cat => (
                <button key={cat.id} onClick={() => setTemplateCategory(cat.id)}
                  className={cn("px-2.5 py-1 rounded-full text-[10px] font-bold transition-all",
                    templateCategory === cat.id ? "bg-blue text-white" : "bg-bg-subtle text-secondary hover:text-primary hover:bg-bg-muted")}
                >{t(`pages.memeGenerator.${cat.key}`)}</button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {filteredTemplates.slice(0, 12).map(tmpl => (
                <button key={tmpl.id} onClick={() => pickTemplate(tmpl)}
                  className="flex flex-col rounded-xl overflow-hidden border border-border-default hover:border-blue/50 hover:shadow-sm transition-all bg-white dark:bg-bg-surface"
                >
                  <div className="aspect-[6/5] bg-bg-subtle overflow-hidden">
                    <img src={tmpl.image} alt={tmpl.name} className="w-full h-full object-cover" loading="lazy" crossOrigin="anonymous" />
                  </div>
                  <span className="text-[10px] font-medium text-secondary px-2 py-1.5 truncate">{tmpl.name}</span>
                </button>
              ))}
            </div>
            <button onClick={() => fileInputRef.current?.click()}
              className="w-full py-2.5 rounded-xl border-2 border-dashed border-border-default hover:border-blue/50 text-secondary hover:text-blue font-bold text-xs flex items-center justify-center gap-2 transition-all"
            >
              <Upload size={14} />{t("pages.memeGenerator.upload")}
            </button>
          </div>
        )}

        {/* Text */}
        {activeTab === 'text' && (!hasBgImage ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-[11px] text-secondary/50 text-center">{t("pages.memeGenerator.canvasEmpty")}</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="text-[11px] font-bold text-secondary mb-1 block">{t("pages.memeGenerator.topText")}</label>
              <input type="text" value={topText} onChange={e => setTopText(e.target.value)}
                placeholder={t("pages.memeGenerator.topTextPlaceholder")}
                className="w-full px-3 py-2 text-xs bg-white dark:bg-bg-surface border border-border-default rounded-lg text-primary focus:outline-none focus:ring-1 focus:ring-blue" />
            </div>
            <div>
              <label className="text-[11px] font-bold text-secondary mb-1 block">{t("pages.memeGenerator.bottomText")}</label>
              <input type="text" value={bottomText} onChange={e => setBottomText(e.target.value)}
                placeholder={t("pages.memeGenerator.bottomTextPlaceholder")}
                className="w-full px-3 py-2 text-xs bg-white dark:bg-bg-surface border border-border-default rounded-lg text-primary focus:outline-none focus:ring-1 focus:ring-blue" />
            </div>
            <div>
              <label className="text-[11px] font-bold text-secondary mb-1 block">{t("pages.memeGenerator.font")}</label>
              <select value={fontFamily} onChange={e => setFontFamily(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white dark:bg-bg-surface border border-border-default rounded-lg text-primary focus:outline-none focus:ring-1 focus:ring-blue">
                {FONTS.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div>
              <div className="flex justify-between mb-1"><span className="text-[11px] font-bold text-secondary">{t("pages.memeGenerator.fontSize")}</span><span className="text-[11px] font-mono text-blue">{fontSize}px</span></div>
              <input type="range" min="12" max="120" value={fontSize} onChange={e => setFontSize(Number(e.target.value))} className="w-full accent-blue" />
            </div>
            <button onClick={() => setIsBold(!isBold)}
              className={cn("w-full py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 border transition-all",
                isBold ? "bg-blue text-white border-blue" : "bg-bg-subtle text-secondary border-border-default")}>
              <Bold size={14} />{t("pages.memeGenerator.bold")}
            </button>
            <div className="flex items-center justify-between"><span className="text-[11px] font-bold text-secondary">{t("pages.memeGenerator.textColor")}</span><input type="color" value={textColor} onChange={e => setTextColor(e.target.value)} className="w-7 h-7 rounded-full cursor-pointer border border-border-default p-0" /></div>
            <div className="flex items-center justify-between"><span className="text-[11px] font-bold text-secondary">{t("pages.memeGenerator.strokeColor")}</span><input type="color" value={strokeColor} onChange={e => setStrokeColor(e.target.value)} className="w-7 h-7 rounded-full cursor-pointer border border-border-default p-0" /></div>
            <div>
              <div className="flex justify-between mb-1"><span className="text-[11px] font-bold text-secondary">{t("pages.memeGenerator.strokeWidth")}</span><span className="text-[11px] font-mono text-blue">{strokeWidth}px</span></div>
              <input type="range" min="0" max="10" value={strokeWidth} onChange={e => setStrokeWidth(Number(e.target.value))} className="w-full accent-blue" />
            </div>
          </div>
        ))}

        {/* Stickers */}
        {activeTab === 'stickers' && (!hasBgImage ? (
          <div className="flex items-center justify-center py-8"><p className="text-[11px] text-secondary/50 text-center">{t("pages.memeGenerator.canvasEmpty")}</p></div>
        ) : (
          <div>
            <p className="text-[10px] text-secondary mb-3">{t("pages.memeGenerator.addSticker")}</p>
            <div className="grid grid-cols-6 gap-2">
              {stickers.map(s => (
                <button key={s.id} onClick={() => addSticker(s.emoji)}
                  style={{ touchAction: 'manipulation' }}
                  className="aspect-square rounded-xl bg-bg-subtle hover:bg-blue-muted active:bg-blue-muted active:scale-95 transition-all flex items-center justify-center text-2xl border border-border-default hover:border-blue/30"
                  title={s.label}>{s.emoji}</button>
              ))}
            </div>
          </div>
        ))}

        {/* Layers */}
        {activeTab === 'layers' && (!hasBgImage ? (
          <div className="flex items-center justify-center py-8"><p className="text-[11px] text-secondary/50 text-center">{t("pages.memeGenerator.canvasEmpty")}</p></div>
        ) : (
          <div className="space-y-1">
            {layers.length === 0 ? (
              <p className="text-[11px] text-secondary/50 text-center py-4">{t("pages.memeGenerator.noLayers")}</p>
            ) : (
              layers.map((l) => (
                <div key={l.id} className={cn("flex items-center gap-2 px-2 py-1.5 rounded-lg transition-all group",
                  selectedLayerId === l.id ? "bg-blue-muted/40 border border-blue/20" : "bg-bg-subtle hover:bg-bg-muted"
                )}>
                  <span className={cn("w-5 h-5 rounded flex items-center justify-center shrink-0 text-[9px] font-bold",
                    selectedLayerId === l.id ? "bg-blue text-white" : "bg-blue/10 text-blue"
                  )}>{renderLayerIcon(l.type)}</span>
                  <span className="flex-1 text-[11px] font-medium text-primary truncate cursor-pointer hover:text-blue"
                    onClick={() => {
                      const fc = fabricRef.current; if (!fc) return
                      const obj = fc.getObjects().find((o: any) => o.id === l.id)
                      if (obj) { fc.setActiveObject(obj); fc.renderAll(); setSelectedLayerId(l.id); setHasSelection(true) }
                    }}>{l.label}</span>
                  <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => layerAction('up', l.id)} className="w-5 h-5 rounded text-secondary hover:text-primary hover:bg-bg-muted flex items-center justify-center" title={t("pages.memeGenerator.moveUp")}><ChevronUp size={10} /></button>
                    <button onClick={() => layerAction('down', l.id)} className="w-5 h-5 rounded text-secondary hover:text-primary hover:bg-bg-muted flex items-center justify-center" title={t("pages.memeGenerator.moveDown")}><ChevronDown size={10} /></button>
                    <button onClick={() => layerAction('top', l.id)} className="w-5 h-5 rounded text-secondary hover:text-blue hover:bg-bg-muted flex items-center justify-center text-[8px] font-bold" title={t("pages.memeGenerator.moveTop")}>↑↑</button>
                    <button onClick={() => layerAction('bottom', l.id)} className="w-5 h-5 rounded text-secondary hover:text-blue hover:bg-bg-muted flex items-center justify-center text-[8px] font-bold" title={t("pages.memeGenerator.moveBottom")}>↓↓</button>
                    <button onClick={() => layerAction('delete', l.id)} className="w-5 h-5 rounded text-secondary hover:text-red hover:bg-red/10 flex items-center justify-center" title={t("pages.memeGenerator.deleteLayer")}><Trash2 size={10} /></button>
                  </div>
                </div>
              ))
            )}
          </div>
        ))}
      </div>
    </div>
  )

  // ==================== MAIN LAYOUT ====================
  return (
    <div className="flex-1 flex flex-col min-h-0 min-w-0 bg-bg-base overflow-hidden theme-transition w-full">
      <input type="file" ref={fileInputRef} accept="image/jpeg,image/png,image/webp" className="hidden"
        onChange={e => { if (e.target.files?.[0]) handleFileUpload(e.target.files[0]); e.target.value = "" }} />

      {/* Mobile Header (Always Top) */}
      <div className="md:hidden px-4 py-3 border-b border-border-default flex items-center justify-between shrink-0 bg-white dark:bg-bg-surface z-20 shadow-sm">
        <h2 className="text-sm font-bold text-primary flex items-center gap-2">
          <ImagePlus size={16} className="text-blue" />
          {t("pages.memeGenerator.title")}
        </h2>
        <button onClick={() => setShowArticle(true)} className="p-1.5 text-tertiary hover:text-blue transition-colors rounded-full bg-bg-muted">
          <HelpCircle size={15} />
        </button>
      </div>

      {/* Desktop Top Bar */}
      <div className="hidden md:flex h-10 shrink-0 border-b border-border-default bg-white dark:bg-bg-surface px-3 items-center justify-between">
        <span className="text-[12px] font-bold text-primary">{t("pages.memeGenerator.title")}</span>
        <div className="flex items-center gap-1">
          <button onClick={undo} disabled={!canUndo} className="px-2 py-1 rounded text-[10px] font-bold text-secondary hover:text-primary hover:bg-bg-subtle disabled:opacity-30 flex items-center gap-0.5"><Undo2 size={12} />{t("pages.memeGenerator.undo")}</button>
          <button onClick={redo} disabled={!canRedo} className="px-2 py-1 rounded text-[10px] font-bold text-secondary hover:text-primary hover:bg-bg-subtle disabled:opacity-30 flex items-center gap-0.5"><Redo2 size={12} />{t("pages.memeGenerator.redo")}</button>
          <button onClick={deleteSelected} disabled={!hasSelection} className="px-2 py-1 rounded text-[10px] font-bold text-secondary hover:text-red hover:bg-red/10 disabled:opacity-30 flex items-center gap-0.5"><Trash2 size={12} />{t("pages.memeGenerator.deleteLayer")}</button>
          <span className="w-px h-3 bg-border-default mx-1" />
          <button onClick={() => setExportBg(exportBg === "white" ? "transparent" : "white")} className="px-2 py-1 rounded text-[10px] font-bold text-secondary hover:text-primary hover:bg-bg-subtle">{exportBg === "white" ? t("pages.memeGenerator.whiteBg") : t("pages.memeGenerator.transparentBg")}</button>
          <button onClick={() => exportImage("png")} className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] hover:opacity-90 flex items-center gap-1"><Download size={12} />{t("pages.memeGenerator.exportPng")}</button>
          <span className="w-px h-3 bg-border-default mx-0.5" />
          <button onClick={handleClear} className="px-2 py-1 rounded text-[10px] font-bold text-secondary hover:text-red hover:bg-red/10 flex items-center gap-1"><X size={11} />{t("pages.memeGenerator.clear")}</button>
          <button onClick={() => setShowArticle(true)} className="ml-0.5 w-6 h-6 rounded-full flex items-center justify-center text-secondary hover:text-primary"><HelpCircle size={14} /></button>
        </div>
      </div>

      {/* Main content row */}
      <div className="flex-1 flex flex-row min-h-0">
        <div className="hidden md:flex flex-col w-[296px] lg:w-[312px] shrink-0 bg-bg-base border-r border-black/[0.06] dark:border-white/[0.08] z-10">{renderSidebar()}</div>

        {/* Canvas Area */}
        <div className="flex-1 flex flex-col min-h-0 relative bg-bg-base">
          {toast && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 bg-white dark:bg-bg-surface border border-border-default rounded-xl shadow-lg text-xs font-bold text-primary animate-in fade-in slide-in-from-top-2">{toast}<button onClick={() => setToast(null)} className="ml-2 text-secondary hover:text-primary"><X size={12} className="inline" /></button></div>
          )}
          <div className="flex-1 flex items-center justify-center p-4 bg-[#F9FAFB] dark:bg-[#1a1a2e] overflow-hidden relative"
            onDragOver={e => e.preventDefault()}
            onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) handleFileUpload(f) }}>
            <div ref={containerRef} className="w-full max-w-[640px] aspect-[6/5] bg-white dark:bg-bg-surface border border-border-default rounded-xl shadow-sm overflow-hidden">
              <canvas ref={canvasRef} style={{ display: 'block' }} />
            </div>
            {!hasBgImage && (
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
                      {t("pages.memeGenerator.empty.title", "Meme Generator")}
                    </div>
                    <div className="text-[12.5px] text-secondary max-w-sm">
                      {t("pages.memeGenerator.empty.desc", "Upload an image or pick a template from the left to quickly create memes locally.")}
                    </div>
                  </button>
                  <ToolArticleBody toolKey="memeGenerator" />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Bar */}
      <div className="md:hidden flex flex-col bg-white dark:bg-bg-surface border-t border-border-default shrink-0 z-20">
        <div className="flex items-center px-3 py-1.5 justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => fileInputRef.current?.click()} className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-bg-subtle"><Upload size={16} /></button>
            <button onClick={undo} disabled={!canUndo} className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-secondary disabled:opacity-30 hover:text-primary"><Undo2 size={15} /></button>
            <button onClick={redo} disabled={!canRedo} className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-secondary disabled:opacity-30 hover:text-primary"><Redo2 size={15} /></button>
            <button onClick={deleteSelected} disabled={!hasSelection} className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-secondary hover:text-red hover:bg-red/10 disabled:opacity-30"><Trash2 size={14} /></button>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => exportImage("png")} className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-primary hover:bg-blue/10"><Download size={15} /></button>
            <button onClick={() => setMobilePanelOpen(!mobilePanelOpen)}
              className={cn("shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all", mobilePanelOpen ? "bg-primary text-white" : "text-secondary hover:text-primary hover:bg-bg-subtle")}>
              {mobilePanelOpen ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
            </button>
          </div>
        </div>
        {mobilePanelOpen && (<div className="max-h-[35vh] overflow-y-auto custom-scrollbar border-t border-border-default/40">{renderSidebar()}</div>)}
      </div>

      <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="memeGenerator" />
    </div>
  )
}
