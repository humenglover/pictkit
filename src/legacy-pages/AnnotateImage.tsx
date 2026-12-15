"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import {
  Upload,
  Download,
  Undo2,
  Redo2,
  Trash2,
  MousePointer2,
  Pencil,
  Type,
  ArrowUpRight,
  Square,
  Circle,
  Minus,
  ZoomIn,
  ZoomOut,
  HelpCircle,
  Palette,
  Bold,
  X,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
} from "lucide-react";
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
} from "fabric";
import { cn } from "@/utils";
import { useTheme } from "@/contexts/ThemeContext";
import { ToolArticleDialog, ToolArticleBody } from "@/components/ToolArticleDialog";

type ToolType = "select" | "brush" | "text" | "arrow" | "rect" | "circle" | "line";

interface ToolConfig {
  color: string;
  fillColor: string;
  strokeWidth: number;
  fontSize: number;
  bold: boolean;
  opacity: number;
}

interface BgBounds {
  left: number;
  top: number;
  width: number;
  height: number;
  scale: number;
  natW: number;
  natH: number;
}

const DEFAULT_CONFIG: ToolConfig = {
  color: "#ef4444",
  fillColor: "transparent",
  strokeWidth: 4,
  fontSize: 28,
  bold: false,
  opacity: 1,
};

const QUICK_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#1d1d1f", "#ffffff"];
const ALL_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6", "#8b5cf6", "#1d1d1f", "#ffffff"];
const STROKE_PRESETS = [2, 5, 10];
const FONT_PRESETS = [20, 32, 48];

const MAX_FILE_SIZE = 30 * 1024 * 1024; // 30 MB
const MAX_PIXELS = 50_000_000; // 50 MP
const uid = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

function applyControlStyle(obj: any) {
  if (!obj) return;
  obj.set({
    cornerSize: 14,
    touchCornerSize: 28,
    cornerStyle: "circle",
    transparentCorners: false,
    cornerColor: "#ffffff",
    cornerStrokeColor: "#1d1d1f",
    borderColor: "#1d1d1f",
    borderScaleFactor: 1.5,
    padding: 6,
  });
}

function getScenePointSafe(fc: FabricCanvas, opt: any): { x: number; y: number } {
  if (typeof (fc as any).getScenePoint === "function") {
    const p = (fc as any).getScenePoint(opt.e);
    return { x: p.x, y: p.y };
  }
  if (typeof (fc as any).getPointer === "function") {
    const p = (fc as any).getPointer(opt.e);
    return { x: p.x, y: p.y };
  }
  return { x: 0, y: 0 };
}

function buildArrowGroup(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  strokeWidth: number,
  opacity: number,
  id: string
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  const headWidth = Math.max(12, strokeWidth * 3.8);
  const headHeight = Math.max(16, strokeWidth * 4.8);
  const len = Math.hypot(dx, dy);
  const shorten = Math.min(len * 0.4, headHeight * 0.65);
  const ux = len > 0 ? dx / len : 1;
  const uy = len > 0 ? dy / len : 0;

  const line = new FabricLine([x1, y1, x2 - ux * shorten, y2 - uy * shorten], {
    stroke: color,
    strokeWidth,
    strokeLineCap: "round",
  });
  const head = new FabricTriangle({
    left: x2,
    top: y2,
    width: headWidth,
    height: headHeight,
    fill: color,
    angle: angleDeg,
    originX: "center",
    originY: "center",
  });
  const grp = new FabricGroup([line, head], {
    opacity,
  });
  (grp as any).id = id;
  (grp as any).toolType = "arrow";
  (grp as any).stroke = color;
  (grp as any).strokeWidth = strokeWidth;
  applyControlStyle(grp);
  return grp;
}

export default function AnnotateImage() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [showArticle, setShowArticle] = useState(false);

  const [image, setImage] = useState<string | null>(null);
  const [imageName, setImageName] = useState("");
  const [tool, setTool] = useState<ToolType>("select");
  const [config, setConfig] = useState<ToolConfig>(() => ({ ...DEFAULT_CONFIG }));
  const [zoom, setZoom] = useState(1);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<"tools" | "layers" | "download">("tools");
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [hasSelection, setHasSelection] = useState(false);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [activeToolType, setActiveToolType] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [layers, setLayers] = useState<{ id: string; type: string; label: string }[]>([]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fabricRef = useRef<FabricCanvas | null>(null);
  const historyRef = useRef<{ undo: string[]; redo: string[] }>({ undo: ["[]"], redo: [] });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgBoundsRef = useRef<BgBounds | null>(null);
  const loadedImgRef = useRef<HTMLImageElement | null>(null);
  const isRestoringRef = useRef(false);
  const isDrawingShapeRef = useRef(false);
  const lastContainerSizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const toolRef = useRef<ToolType>(tool);
  const configRef = useRef<ToolConfig>(config);
  const hasImageRef = useRef<boolean>(false);

  toolRef.current = tool;
  configRef.current = config;
  hasImageRef.current = !!image;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  const updateUndoRedo = useCallback(() => {
    setCanUndo(historyRef.current.undo.length > 1);
    setCanRedo(historyRef.current.redo.length > 0);
  }, []);

  const refreshLayers = useCallback(() => {
    const fc = fabricRef.current;
    if (!fc) return;
    const objs = fc.getObjects().filter((o: any) => o.toolType && o.toolType !== "image");
    setLayers(
      objs.map((o: any, i: number) => ({
        id: o.id || String(i),
        type: o.toolType || "unknown",
        label:
          o.toolType === "text" || o.type === "i-text" || o.type === "itext"
            ? (o.text || "").slice(0, 12) || "Text"
            : o.toolType || "Object",
      }))
    );
  }, []);

  const saveHistory = useCallback(() => {
    const fc = fabricRef.current;
    if (!fc || isRestoringRef.current || isDrawingShapeRef.current) return;
    const objs = fc.getObjects().filter((o: any) => o.toolType && o.toolType !== "image");
    const serialized = objs.map((o: any) => {
      const raw = typeof o.toObject === "function" ? o.toObject(["id", "toolType"]) : o.toJSON();
      return { ...raw, id: o.id, toolType: o.toolType };
    });
    const json = JSON.stringify(serialized);
    const { undo } = historyRef.current;
    if (undo.length > 0 && undo[undo.length - 1] === json) return;
    undo.push(json);
    if (undo.length > 50) undo.shift();
    historyRef.current.redo = [];
    updateUndoRedo();
    refreshLayers();
  }, [updateUndoRedo, refreshLayers]);

  const setToolMode = useCallback((t: ToolType, keepSelection = false) => {
    setTool(t);
    const fc = fabricRef.current;
    if (!fc) return;
    fc.isDrawingMode = false;
    fc.selection = t === "select";
    fc.defaultCursor = t === "select" ? "default" : "crosshair";
    fc.getObjects().forEach((o: any) => {
      if (o.toolType && o.toolType !== "image") {
        o.selectable = t === "select";
        o.evented = t === "select";
      }
    });
    if (t === "brush") {
      fc.isDrawingMode = true;
      const brush = new PencilBrush(fc);
      brush.color = configRef.current.color;
      brush.width = Math.max(1, configRef.current.strokeWidth);
      fc.freeDrawingBrush = brush;
      fc.selection = false;
    }
    if (!keepSelection) fc.discardActiveObject();
    fc.requestRenderAll();
  }, []);

  // ---- Init Fabric Canvas ----
  useEffect(() => {
    if (!canvasRef.current || fabricRef.current) return;
    const container = containerRef.current;
    if (!container) return;
    const cw = Math.max(container.clientWidth, 300);
    const ch = Math.max(container.clientHeight, 300);
    lastContainerSizeRef.current = { w: cw, h: ch };

    const fc = new FabricCanvas(canvasRef.current, {
      width: cw,
      height: ch,
      backgroundColor: theme === "dark" ? "#121214" : "#f5f5f7",
      selection: true,
      preserveObjectStacking: true,
    });
    fabricRef.current = fc;

    // Prevent mobile browser page scroll/bounce when drawing with finger
    if (fc.upperCanvasEl) {
      fc.upperCanvasEl.style.touchAction = "none";
    }
    if (fc.lowerCanvasEl) {
      fc.lowerCanvasEl.style.touchAction = "none";
    }

    fc.on("path:created", (e: any) => {
      const path = e.path;
      if (path) {
        (path as any).toolType = "brush";
        (path as any).id = uid();
        applyControlStyle(path);
        path.set({ selectable: toolRef.current === "select", evented: toolRef.current === "select" });
        saveHistory();
      }
    });

    fc.on("object:modified", () => saveHistory());
    fc.on("object:added", () => {
      if (!isRestoringRef.current && !isDrawingShapeRef.current) {
        refreshLayers();
      }
    });
    fc.on("object:removed", () => {
      if (!isRestoringRef.current && !isDrawingShapeRef.current) {
        refreshLayers();
      }
    });

    // ResizeObserver: resize canvas cleanly & keep image + annotations centered
    const ro = new ResizeObserver(() => {
      const c = containerRef.current;
      const f = fabricRef.current;
      if (!c || !f) return;
      const nw = c.clientWidth;
      const nh = c.clientHeight;
      if (nw < 10 || nh < 10) return;
      const prev = lastContainerSizeRef.current;
      if (nw === prev.w && nh === prev.h) return;
      const dx = (nw - prev.w) / 2;
      const dy = (nh - prev.h) / 2;
      lastContainerSizeRef.current = { w: nw, h: nh };

      try {
        f.setDimensions({ width: nw, height: nh });
        f.getObjects().forEach((obj: any) => {
          obj.set({ left: (obj.left || 0) + dx, top: (obj.top || 0) + dy });
          obj.setCoords();
        });
        if (bgBoundsRef.current) {
          bgBoundsRef.current = {
            ...bgBoundsRef.current,
            left: bgBoundsRef.current.left + dx,
            top: bgBoundsRef.current.top + dy,
          };
        }
        f.requestRenderAll();
      } catch {
        // ignore disposed canvas errors
      }
    });
    ro.observe(container);

    return () => {
      ro.disconnect();
      fabricRef.current = null;
      fc.dispose();
    };
  }, [saveHistory, refreshLayers]);

  // Sync canvas backdrop color with theme
  useEffect(() => {
    if (fabricRef.current) {
      fabricRef.current.backgroundColor = theme === "dark" ? "#121214" : "#f5f5f7";
      fabricRef.current.requestRenderAll();
    }
  }, [theme]);

  // ---- Place & fit background image after layout settles ----
  const placeBackgroundImage = useCallback(
    (img: HTMLImageElement) => {
      const fc = fabricRef.current;
      const c = containerRef.current;
      if (!fc || !c) return;
      const cw = Math.max(c.clientWidth, 300);
      const ch = Math.max(c.clientHeight, 300);
      lastContainerSizeRef.current = { w: cw, h: ch };
      fc.setDimensions({ width: cw, height: ch });

      // Leave breathing room on mobile so floating pill & edges feel crisp
      const padX = cw < 640 ? 20 : 40;
      const padY = cw < 640 ? 24 : 40;
      const availW = Math.max(100, cw - padX);
      const availH = Math.max(100, ch - padY);
      const s = Math.min(availW / img.width, availH / img.height, 2);

      const fImg = new FabricImage(img, {
        left: cw / 2,
        top: ch / 2,
        originX: "center",
        originY: "center",
        scaleX: s,
        scaleY: s,
        selectable: false,
        evented: false,
      });
      (fImg as any).id = "bg";
      (fImg as any).toolType = "image";

      isRestoringRef.current = true;
      fc.clear();
      fc.backgroundColor = theme === "dark" ? "#121214" : "#f5f5f7";
      fc.add(fImg);
      fc.setZoom(1);
      fc.setViewportTransform([1, 0, 0, 1, 0, 0]);
      fc.requestRenderAll();
      isRestoringRef.current = false;

      bgBoundsRef.current = {
        left: cw / 2 - (img.width * s) / 2,
        top: ch / 2 - (img.height * s) / 2,
        width: img.width * s,
        height: img.height * s,
        scale: s,
        natW: img.width,
        natH: img.height,
      };
      setZoom(1);
      historyRef.current = { undo: ["[]"], redo: [] };
      updateUndoRedo();
      setLayers([]);
      setHasSelection(false);
      setSelectedLayerId(null);
      setActiveToolType(null);
    },
    [theme, updateUndoRedo]
  );

  // ---- Load image ----
  const loadImage = useCallback(
    (file: File) => {
      if (file.size > MAX_FILE_SIZE) {
        showToast(t("pages.annotateImage.fileTooBig"));
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        const img = new window.Image();
        img.onload = () => {
          if (img.width * img.height > MAX_PIXELS) {
            showToast(t("pages.annotateImage.imageTooBig"));
            return;
          }
          loadedImgRef.current = img;
          setImage(dataUrl);
          setImageName(file.name);
          // Wait 2 animation frames so mobile top strip + bottom dock finish mounting
          // and containerRef has its exact final height before fitting the image!
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              placeBackgroundImage(img);
            });
          });
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    },
    [placeBackgroundImage, showToast, t]
  );

  useEffect(() => {
    const h = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image")) {
          const f = items[i].getAsFile();
          if (f) loadImage(f);
          break;
        }
      }
    };
    window.addEventListener("paste", h);
    return () => window.removeEventListener("paste", h);
  }, [loadImage]);

  // ---- Selection -> Config reverse sync ----
  useEffect(() => {
    const fc = fabricRef.current;
    if (!fc) return;
    const syncSelection = () => {
      const obj = fc.getActiveObject();
      if (!obj) {
        setHasSelection(false);
        setSelectedLayerId(null);
        setActiveToolType(null);
        return;
      }
      const type = ((obj as any).type || "").toLowerCase();
      if (type === "activeselection") {
        const items = (obj as any)._objects || (obj as any).getObjects?.() || [];
        setHasSelection(items.length > 0);
        return;
      }
      const rawType = (obj as any).toolType as string | undefined;
      const valid = !!rawType && rawType !== "image";
      setHasSelection(valid);
      setSelectedLayerId(valid ? (obj as any).id || null : null);
      if (valid) setActiveToolType(rawType!);
      const tt = rawType as ToolType;
      const stroke = (obj as any).stroke || (tt === "text" ? (obj as any).fill : undefined);
      const sw = (obj as any).strokeWidth;
      const fill = (obj as any).fill;
      setConfig((prev) => ({
        ...prev,
        color: typeof stroke === "string" && stroke !== "transparent" ? stroke : prev.color,
        strokeWidth: typeof sw === "number" && sw > 0 ? sw : prev.strokeWidth,
        fillColor:
          tt === "rect" || tt === "circle"
            ? typeof fill === "string" && fill !== "rgba(0,0,0,0.01)" && fill !== "transparent"
              ? fill
              : "transparent"
            : prev.fillColor,
        ...(tt === "text"
          ? {
              fontSize: (obj as any).fontSize ?? prev.fontSize,
              bold: (obj as any).fontWeight === "bold",
            }
          : {}),
      }));
    };
    const clearSel = () => {
      setHasSelection(false);
      setSelectedLayerId(null);
      setActiveToolType(null);
    };
    fc.on("selection:created", syncSelection);
    fc.on("selection:updated", syncSelection);
    fc.on("selection:cleared", clearSel);
    return () => {
      fc.off("selection:created", syncSelection);
      fc.off("selection:updated", syncSelection);
      fc.off("selection:cleared", clearSel);
    };
  }, []);

  // ---- Config -> active object / brush sync ----
  useEffect(() => {
    const fc = fabricRef.current;
    if (!fc) return;
    if (fc.freeDrawingBrush) {
      fc.freeDrawingBrush.color = config.color;
      fc.freeDrawingBrush.width = Math.max(1, config.strokeWidth);
    }
    const obj = fc.getActiveObject();
    if (!obj) return;
    const rawType = (obj as any).toolType as string | undefined;
    if (!rawType || rawType === "image") return;
    const tt = rawType as ToolType;

    if (tt === "text") {
      obj.set({
        fill: config.color,
        fontSize: config.fontSize,
        fontWeight: config.bold ? "bold" : "normal",
        opacity: config.opacity,
      });
    } else if (tt === "rect" || tt === "circle") {
      obj.set({
        stroke: config.color,
        strokeWidth: Math.max(1, config.strokeWidth),
        fill: config.fillColor === "transparent" ? "rgba(0,0,0,0.01)" : config.fillColor,
        opacity: config.opacity,
      });
    } else if (tt === "line") {
      obj.set({
        stroke: config.color,
        strokeWidth: Math.max(1, config.strokeWidth),
        opacity: config.opacity,
      });
    } else if (tt === "arrow") {
      (obj as any).stroke = config.color;
      (obj as any).strokeWidth = Math.max(1, config.strokeWidth);
      obj.set({ opacity: config.opacity });
      const children = (obj as any)._objects || (obj as any).getObjects?.() || [];
      children.forEach((child: any) => {
        const ctype = (child.type || "").toLowerCase();
        if (ctype === "line") child.set({ stroke: config.color, strokeWidth: Math.max(1, config.strokeWidth) });
        else if (ctype === "triangle") child.set({ fill: config.color });
      });
    } else if (tt === "brush") {
      obj.set({ stroke: config.color, strokeWidth: Math.max(1, config.strokeWidth), opacity: config.opacity });
    }
    fc.requestRenderAll();
  }, [config]);

  // ---- Unified Drag-to-Draw Handler (Mouse + Touch via Fabric events ONLY — zero duplicate creation!) ----
  useEffect(() => {
    const fc = fabricRef.current;
    if (!fc) return;

    let startPt: { x: number; y: number } | null = null;
    let draftObj: any = null;
    let draftHead: any = null;

    const onMouseDown = (opt: any) => {
      if (!hasImageRef.current) return;
      const curTool = toolRef.current;
      if (curTool === "select" || curTool === "brush") return;

      const pt = getScenePointSafe(fc, opt);
      const cfg = configRef.current;
      const id = uid();

      if (curTool === "text") {
        const txt = new IText(t("pages.annotateImage.defaultText", "点击输入文字"), {
          left: pt.x,
          top: pt.y,
          originX: "left",
          originY: "top",
          fontSize: cfg.fontSize,
          fontWeight: cfg.bold ? "bold" : "normal",
          fill: cfg.color,
          opacity: cfg.opacity,
        });
        (txt as any).id = id;
        (txt as any).toolType = "text";
        applyControlStyle(txt);
        fc.add(txt);
        setToolMode("select", true);
        fc.setActiveObject(txt);
        fc.requestRenderAll();
        txt.enterEditing();
        txt.selectAll();
        txt.once("editing:exited", () => {
          if (!txt.text?.trim()) {
            fc.remove(txt);
            fc.requestRenderAll();
          } else {
            saveHistory();
          }
        });
        saveHistory();
        return;
      }

      startPt = pt;
      isDrawingShapeRef.current = true;
      const sw = Math.max(1, cfg.strokeWidth);
      const fillVal = cfg.fillColor === "transparent" ? "rgba(0,0,0,0.01)" : cfg.fillColor;

      if (curTool === "rect") {
        draftObj = new FabricRect({
          left: pt.x,
          top: pt.y,
          originX: "left",
          originY: "top",
          width: 1,
          height: 1,
          rx: 4,
          ry: 4,
          stroke: cfg.color,
          strokeWidth: sw,
          fill: fillVal,
          opacity: cfg.opacity,
          selectable: false,
          evented: false,
        });
        (draftObj as any).id = id;
        (draftObj as any).toolType = "rect";
        fc.add(draftObj);
      } else if (curTool === "circle") {
        draftObj = new FabricCircle({
          left: pt.x,
          top: pt.y,
          originX: "center",
          originY: "center",
          radius: 1,
          stroke: cfg.color,
          strokeWidth: sw,
          fill: fillVal,
          opacity: cfg.opacity,
          selectable: false,
          evented: false,
        });
        (draftObj as any).id = id;
        (draftObj as any).toolType = "circle";
        fc.add(draftObj);
      } else if (curTool === "line") {
        draftObj = new FabricLine([pt.x, pt.y, pt.x, pt.y], {
          stroke: cfg.color,
          strokeWidth: sw,
          strokeLineCap: "round",
          opacity: cfg.opacity,
          selectable: false,
          evented: false,
        });
        (draftObj as any).id = id;
        (draftObj as any).toolType = "line";
        fc.add(draftObj);
      } else if (curTool === "arrow") {
        draftObj = new FabricLine([pt.x, pt.y, pt.x, pt.y], {
          stroke: cfg.color,
          strokeWidth: sw,
          strokeLineCap: "round",
          opacity: cfg.opacity,
          selectable: false,
          evented: false,
        });
        const headW = Math.max(12, sw * 3.8);
        const headH = Math.max(16, sw * 4.8);
        draftHead = new FabricTriangle({
          left: pt.x,
          top: pt.y,
          width: headW,
          height: headH,
          fill: cfg.color,
          opacity: cfg.opacity,
          originX: "center",
          originY: "center",
          angle: 90,
          selectable: false,
          evented: false,
        });
        fc.add(draftObj, draftHead);
      }
      fc.requestRenderAll();
    };

    const onMouseMove = (opt: any) => {
      if (!isDrawingShapeRef.current || !startPt || !draftObj) return;
      const pt = getScenePointSafe(fc, opt);
      const curTool = toolRef.current;

      if (curTool === "rect") {
        const left = Math.min(startPt.x, pt.x);
        const top = Math.min(startPt.y, pt.y);
        const width = Math.max(2, Math.abs(pt.x - startPt.x));
        const height = Math.max(2, Math.abs(pt.y - startPt.y));
        draftObj.set({ left, top, width, height });
      } else if (curTool === "circle") {
        const cx = (startPt.x + pt.x) / 2;
        const cy = (startPt.y + pt.y) / 2;
        const r = Math.max(2, Math.hypot(pt.x - startPt.x, pt.y - startPt.y) / 2);
        draftObj.set({ left: cx, top: cy, radius: r });
      } else if (curTool === "line") {
        draftObj.set({ x2: pt.x, y2: pt.y });
      } else if (curTool === "arrow" && draftHead) {
        const dx = pt.x - startPt.x;
        const dy = pt.y - startPt.y;
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
        draftObj.set({ x2: pt.x, y2: pt.y });
        draftHead.set({ left: pt.x, top: pt.y, angle });
      }
      fc.requestRenderAll();
    };

    const onMouseUp = (opt: any) => {
      if (!isDrawingShapeRef.current || !startPt) return;
      const pt = getScenePointSafe(fc, opt);
      const curTool = toolRef.current;
      const cfg = configRef.current;
      const dist = Math.hypot(pt.x - startPt.x, pt.y - startPt.y);
      const sw = Math.max(1, cfg.strokeWidth);

      let finalObj: any = draftObj;

      if (curTool === "rect" && draftObj) {
        if (dist < 8) {
          draftObj.set({ left: startPt.x - 60, top: startPt.y - 40, width: 120, height: 80 });
        }
        applyControlStyle(draftObj);
        draftObj.set({ selectable: true, evented: true });
        draftObj.setCoords();
      } else if (curTool === "circle" && draftObj) {
        if (dist < 8) {
          draftObj.set({ left: startPt.x, top: startPt.y, radius: 48 });
        }
        applyControlStyle(draftObj);
        draftObj.set({ selectable: true, evented: true });
        draftObj.setCoords();
      } else if (curTool === "line" && draftObj) {
        if (dist < 8) {
          draftObj.set({ x1: startPt.x - 55, y1: startPt.y, x2: startPt.x + 55, y2: startPt.y });
        }
        applyControlStyle(draftObj);
        draftObj.set({ selectable: true, evented: true });
        draftObj.setCoords();
      } else if (curTool === "arrow") {
        if (draftObj) fc.remove(draftObj);
        if (draftHead) fc.remove(draftHead);
        const x1 = dist < 8 ? startPt.x - 55 : startPt.x;
        const y1 = dist < 8 ? startPt.y : startPt.y;
        const x2 = dist < 8 ? startPt.x + 55 : pt.x;
        const y2 = dist < 8 ? startPt.y : pt.y;
        finalObj = buildArrowGroup(x1, y1, x2, y2, cfg.color, sw, cfg.opacity, uid());
        fc.add(finalObj);
      }

      startPt = null;
      draftObj = null;
      draftHead = null;
      isDrawingShapeRef.current = false;

      if (finalObj) {
        // Auto-switch to select mode after placing shape/arrow (iOS Markup ergonomics!)
        setToolMode("select", true);
        fc.setActiveObject(finalObj);
        fc.requestRenderAll();
        saveHistory();
      }
    };

    fc.on("mouse:down", onMouseDown);
    fc.on("mouse:move", onMouseMove);
    fc.on("mouse:up", onMouseUp);
    return () => {
      fc.off("mouse:down", onMouseDown);
      fc.off("mouse:move", onMouseMove);
      fc.off("mouse:up", onMouseUp);
    };
  }, [setToolMode, saveHistory, t]);

  const handleTool = (t: ToolType) => {
    if (!image) return;
    setToolMode(t, t === "select");
    if (t === "select") {
      const active = fabricRef.current?.getActiveObject();
      const tt = (active as any)?.toolType;
      setActiveToolType(tt && tt !== "image" ? tt : null);
    } else if (t === "brush") {
      setActiveToolType("brush");
    } else {
      setActiveToolType(t);
    }
  };

  // ---- History (Fabric v7 Promise-based enlivenObjects) ----
  const restoreAnnotations = useCallback(
    async (json: string) => {
      const fc = fabricRef.current;
      if (!fc) return;
      isRestoringRef.current = true;
      try {
        const annots = fc.getObjects().filter((o: any) => o.toolType && o.toolType !== "image");
        annots.forEach((o) => fc.remove(o));
        const saved = JSON.parse(json) as any[];
        if (saved.length > 0) {
          const objs: any[] = await (fabricUtil as any).enlivenObjects(saved);
          objs.forEach((o: any, i: number) => {
            o.id = saved[i]?.id || uid();
            o.toolType = saved[i]?.toolType || "brush";
            applyControlStyle(o);
            o.selectable = toolRef.current === "select";
            o.evented = toolRef.current === "select";
            fc.add(o);
          });
        }
        fc.discardActiveObject();
        fc.requestRenderAll();
      } finally {
        isRestoringRef.current = false;
        setHasSelection(false);
        setSelectedLayerId(null);
        setActiveToolType(null);
        updateUndoRedo();
        refreshLayers();
      }
    },
    [updateUndoRedo, refreshLayers]
  );

  const undo = useCallback(() => {
    const { undo: u, redo: r } = historyRef.current;
    if (u.length <= 1) return;
    r.push(u.pop()!);
    restoreAnnotations(u[u.length - 1]);
  }, [restoreAnnotations]);

  const redo = useCallback(() => {
    const { undo: u, redo: r } = historyRef.current;
    if (r.length === 0) return;
    u.push(r.pop()!);
    restoreAnnotations(u[u.length - 1]);
  }, [restoreAnnotations]);

  const deleteSelected = useCallback(() => {
    const fc = fabricRef.current;
    if (!fc) return;
    const active = fc.getActiveObject();
    if (!active) return;
    const selType = ((active as any).type || "").toLowerCase();
    if (selType === "activeselection") {
      ((active as any)._objects || []).forEach((o: any) => {
        if (o.toolType !== "image") fc.remove(o);
      });
      fc.discardActiveObject();
    } else if ((active as any).toolType !== "image") {
      fc.remove(active);
      fc.discardActiveObject();
    }
    fc.requestRenderAll();
    setHasSelection(false);
    setSelectedLayerId(null);
    setActiveToolType(null);
    saveHistory();
  }, [saveHistory]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const active = fabricRef.current?.getActiveObject() as any;
      if (active?.isEditing) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        e.shiftKey ? redo() : undo();
      }
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        deleteSelected();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [undo, redo, deleteSelected]);

  // ---- Clean Tight Export (crops strictly to background image bounds at full original resolution!) ----
  const exportImage = (fmt: "png" | "jpg", scale: number = 1, quality: number = 0.95) => {
    const fc = fabricRef.current;
    if (!fc) return;
    fc.discardActiveObject();
    const prevZoom = fc.getZoom();
    const prevVpt = [...(fc.viewportTransform || [1, 0, 0, 1, 0, 0])];
    fc.setZoom(1);
    fc.setViewportTransform([1, 0, 0, 1, 0, 0]);
    fc.renderAll();

    const bounds = bgBoundsRef.current;
    const mime = fmt === "jpg" ? "jpeg" : "png";
    const multiplier = bounds ? Math.min(4, Math.max(1, scale / bounds.scale)) : scale;

    const dataUrl = fc.toDataURL({
      format: mime,
      quality,
      multiplier,
      ...(bounds
        ? {
            left: bounds.left,
            top: bounds.top,
            width: bounds.width,
            height: bounds.height,
          }
        : {}),
    } as any);

    fc.setZoom(prevZoom);
    fc.setViewportTransform(prevVpt as any);
    fc.requestRenderAll();

    if (!dataUrl) return;
    const a = document.createElement("a");
    a.href = dataUrl;
    const baseName = imageName ? imageName.replace(/\.[^.]+$/, "") : "annotated";
    a.download = `${baseName}_annotated${scale > 1 ? `_${scale}x` : ""}.${fmt}`;
    a.click();
    setMobileToolsOpen(false);
  };

  const handleClear = () => {
    const fc = fabricRef.current;
    if (!fc) return;
    setImage(null);
    setImageName("");
    loadedImgRef.current = null;
    bgBoundsRef.current = null;
    isRestoringRef.current = true;
    fc.clear();
    fc.setZoom(1);
    isRestoringRef.current = false;
    setZoom(1);
    setLayers([]);
    setHasSelection(false);
    setSelectedLayerId(null);
    setActiveToolType(null);
    setTool("select");
    historyRef.current = { undo: ["[]"], redo: [] };
    updateUndoRedo();
  };

  // ---- Layer actions ----
  const layerAction = useCallback(
    (action: "up" | "down" | "delete", layerId: string) => {
      const fc = fabricRef.current;
      if (!fc) return;
      const arr = (fc as any)._objects as any[];
      const idx = arr.findIndex((o: any) => o.id === layerId);
      if (idx < 0) return;
      const obj = arr[idx];

      if (action === "delete") {
        fc.remove(obj);
        fc.discardActiveObject();
        setHasSelection(false);
        setSelectedLayerId(null);
      } else if (action === "up" && idx < arr.length - 1) {
        arr[idx] = arr[idx + 1];
        arr[idx + 1] = obj;
      } else if (action === "down" && idx > 1) {
        // Keep index 0 reserved for background image
        arr[idx] = arr[idx - 1];
        arr[idx - 1] = obj;
      } else {
        return;
      }
      fc.requestRenderAll();
      saveHistory();
    },
    [saveHistory]
  );

  const zoomTo = (z: number) => {
    const fc = fabricRef.current;
    if (!fc) return;
    const nz = Math.max(0.25, Math.min(4, z));
    setZoom(nz);
    const center = fc.getCenterPoint();
    fc.zoomToPoint(center, nz);
    fc.requestRenderAll();
  };

  const tools: { id: ToolType; icon: any; label: string }[] = [
    { id: "select", icon: MousePointer2, label: t("pages.annotateImage.select") },
    { id: "arrow", icon: ArrowUpRight, label: t("pages.annotateImage.arrow") },
    { id: "rect", icon: Square, label: t("pages.annotateImage.rect") },
    { id: "brush", icon: Pencil, label: t("pages.annotateImage.brush") },
    { id: "text", icon: Type, label: t("pages.annotateImage.text") },
    { id: "circle", icon: Circle, label: t("pages.annotateImage.circle") },
    { id: "line", icon: Minus, label: t("pages.annotateImage.line") },
  ];

  const showMobileQuickPill = !!image && (tool !== "select" || hasSelection);
  const isTextActive = tool === "text" || activeToolType === "text";

  const PropertyPanel = () => (
    <div className="space-y-3.5">
      <div className="space-y-1.5">
        <span className="text-[11.5px] font-medium text-secondary">
          {t("pages.annotateImage.color", "颜色")}
        </span>
        <div className="flex gap-2 items-center flex-wrap px-0.5 py-0.5">
          {ALL_COLORS.map((c) => (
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

      {isTextActive && (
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
          <span className="text-[12px] font-semibold text-[#1d1d1f] dark:text-white truncate max-w-[130px]">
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
                      disabled={!image}
                      className={cn(
                        "h-8 px-2.5 rounded-xl text-[12px] font-medium flex items-center gap-2 transition-colors",
                        active
                          ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                          : "bg-[#f5f5f7] dark:bg-white/[0.06] text-secondary hover:text-primary",
                        !image && "opacity-50 cursor-not-allowed"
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
                    onClick={() => zoomTo(zoom - 0.25)}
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
                    onClick={() => zoomTo(zoom + 0.25)}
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
                          fc.requestRenderAll();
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

          {/* Fabric Canvas Container (touch-none prevents mobile page scroll during drawing) */}
          <div ref={containerRef} className="w-full h-full touch-none select-none overflow-hidden">
            <canvas ref={canvasRef} className="block" />
          </div>

          {/* Mobile Quick Floating Pill (Color + Size + 1-tap Delete — SOLID OPAQUE, zero dock jitter) */}
          {showMobileQuickPill && (
            <div className="md:hidden absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between gap-2 px-3 py-2 rounded-full bg-white dark:bg-[#1c1c1e] shadow-[0_4px_18px_rgba(0,0,0,0.14)] ring-1 ring-black/[0.08] dark:ring-white/[0.12]">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar px-1 py-0.5">
                {QUICK_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setConfig((p) => ({ ...p, color: c }))}
                    className={cn(
                      "w-5 h-5 rounded-full shrink-0 border border-black/15 transition-transform",
                      config.color.toLowerCase() === c && "ring-2 ring-offset-1 ring-[#1d1d1f] dark:ring-white scale-110"
                    )}
                    style={{ backgroundColor: c }}
                    aria-label={c}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1 shrink-0 border-l border-black/[0.08] dark:border-white/[0.12] pl-2">
                {isTextActive
                  ? FONT_PRESETS.map((fs, idx) => (
                      <button
                        key={fs}
                        type="button"
                        onClick={() => setConfig((p) => ({ ...p, fontSize: fs }))}
                        className={cn(
                          "w-6 h-6 rounded-full text-[11px] font-semibold flex items-center justify-center transition-colors",
                          Math.abs(config.fontSize - fs) <= 6
                            ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                            : "text-secondary"
                        )}
                      >
                        {idx === 0 ? "小" : idx === 1 ? "中" : "大"}
                      </button>
                    ))
                  : STROKE_PRESETS.map((sw) => (
                      <button
                        key={sw}
                        type="button"
                        onClick={() => setConfig((p) => ({ ...p, strokeWidth: sw }))}
                        className={cn(
                          "w-6 h-6 rounded-full flex items-center justify-center transition-colors",
                          config.strokeWidth === sw
                            ? "bg-[#1d1d1f] dark:bg-white"
                            : "bg-transparent hover:bg-black/5"
                        )}
                        aria-label={`${sw}px`}
                      >
                        <span
                          className={cn(
                            "rounded-full",
                            config.strokeWidth === sw ? "bg-white dark:bg-[#1d1d1f]" : "bg-[#1d1d1f] dark:bg-white"
                          )}
                          style={{ width: sw + 3, height: sw + 3 }}
                        />
                      </button>
                    ))}

                {hasSelection && (
                  <button
                    type="button"
                    onClick={deleteSelected}
                    className="w-7 h-7 ml-0.5 rounded-full bg-red/10 text-red flex items-center justify-center shrink-0"
                    aria-label="Delete selected"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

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
                      onClick={() => {
                        const fc = fabricRef.current;
                        if (!fc) return;
                        const obj = fc.getObjects().find((o: any) => o.id === l.id);
                        if (obj) {
                          setToolMode("select", true);
                          fc.setActiveObject(obj);
                          fc.requestRenderAll();
                          setSelectedLayerId(l.id);
                          setHasSelection(true);
                          setMobileToolsOpen(false);
                        }
                      }}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] cursor-pointer"
                    >
                      <span className="text-[11px] font-mono text-secondary w-5">{layers.length - i}</span>
                      <span className="flex-1 text-[12.5px] font-medium truncate">{l.label || l.type}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          layerAction("delete", l.id);
                        }}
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
