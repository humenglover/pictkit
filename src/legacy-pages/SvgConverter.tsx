"use client";

import { useState, useRef, useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useDropzone } from 'react-dropzone'
import Editor from 'react-simple-code-editor'
import Prism from 'prismjs'
import 'prismjs/components/prism-markup'
import 'prismjs/themes/prism-tomorrow.css'
// @ts-ignore
import svgpath from 'svgpath'
import { sanitizeSVG, loadRemoteSVG, getSVGDimensions } from '@/utils/svgSecurity'

import {
  Upload, Link as LinkIcon, Library, Maximize2, SplitSquareHorizontal,
  Code2, Eye, Undo2, Redo2, ZoomIn, ZoomOut, Maximize,
  Grid, Sun, Moon, Keyboard, RotateCw, FlipHorizontal, FlipVertical,
  CheckCircle, X, Plus, Minus, Heart, Star, Home, User, Settings, Search, Camera, Bell,
  ChevronDown, ChevronUp, HelpCircle
} from 'lucide-react'
import { cn } from '@/utils'
import toast, { Toaster } from 'react-hot-toast'
import { ToolArticleDialog, ToolArticleBody } from '@/components/ToolArticleDialog'

type MobileTab = 'canvas' | 'transform' | 'optimize' | 'export'
type ViewMode = 'split' | 'preview' | 'code'

const PRESET_ICONS = [
  { id: 'check', icon: CheckCircle }, // Replaced check-circle with check which works
  { id: 'x', icon: X },
  { id: 'plus', icon: Plus },
  { id: 'minus', icon: Minus },
  { id: 'heart', icon: Heart },
  { id: 'star', icon: Star },
  { id: 'home', icon: Home },
  { id: 'user', icon: User },
  { id: 'settings', icon: Settings },
  { id: 'search', icon: Search },
  { id: 'camera', icon: Camera },
  { id: 'bell', icon: Bell },
]

const POPULAR_ICONS = [
  'activity', 'align-center', 'align-justify', 'align-left', 'align-right', 'anchor', 'aperture', 'archive', 'arrow-down', 'arrow-left', 'arrow-right', 'arrow-up', 'at-sign', 'award', 'bar-chart', 'battery', 'bell', 'bluetooth', 'bold', 'book', 'bookmark', 'box', 'briefcase', 'calendar', 'camera', 'cast', 'check', 'chevron-down', 'chevron-left', 'chevron-right', 'chevron-up', 'chrome', 'circle', 'clipboard', 'clock', 'cloud', 'code', 'coffee', 'command', 'compass', 'copy', 'cpu', 'credit-card', 'crop', 'crosshair', 'database', 'delete', 'disc', 'dollar-sign', 'download', 'droplet', 'eye-off', 'eye', 'facebook', 'feather', 'figma', 'file', 'film', 'filter', 'flag', 'folder', 'framer', 'frown', 'gift', 'github', 'gitlab', 'globe', 'hard-drive', 'hash', 'headphones', 'heart', 'hexagon', 'home', 'image', 'inbox', 'info', 'instagram', 'italic', 'key', 'layers', 'life-buoy', 'link', 'linkedin', 'list', 'loader', 'lock', 'log-in', 'log-out', 'mail', 'map-pin', 'map', 'maximize', 'menu', 'message-circle', 'message-square', 'mic', 'minimize', 'minus', 'monitor', 'moon', 'mouse-pointer', 'move', 'music', 'navigation', 'octagon', 'package', 'paperclip', 'pause', 'percent', 'phone', 'pie-chart', 'play', 'plus', 'pocket', 'power', 'printer', 'radio', 'refresh-ccw', 'refresh-cw', 'repeat', 'rewind', 'save', 'scissors', 'search', 'send', 'server', 'settings', 'share-2', 'share', 'shield', 'shopping-bag', 'shopping-cart', 'shuffle', 'skip-back', 'skip-forward', 'slack', 'slash', 'smartphone', 'smile', 'speaker', 'square', 'star', 'sun', 'tablet', 'tag', 'target', 'terminal', 'thermometer', 'thumbs-down', 'thumbs-up', 'trash-2', 'trash', 'trello', 'trending-down', 'trending-up', 'triangle', 'truck', 'tv', 'twitch', 'twitter', 'type', 'umbrella', 'underline', 'upload', 'user', 'users', 'video', 'voicemail', 'volume-2', 'volume-x', 'volume', 'watch', 'wifi', 'wind', 'x', 'youtube', 'zap', 'zoom-in', 'zoom-out'
]

export default function SvgConverter() {
  const { t } = useTranslation()
  const [showArticle, setShowArticle] = useState(false)
  const [mobileTab, setMobileTab] = useState<MobileTab>('canvas')
  
  // App State
  const [svgCode, setSvgCode] = useState<string>('')
  const [originalSvg, setOriginalSvg] = useState<string>('') // Save original SVG
  const [viewMode, setViewMode] = useState<ViewMode>('split')
  const [zoom, setZoom] = useState<number>(150) // Default 150% for larger display
  const [bgMode, setBgMode] = useState<'grid' | 'light' | 'dark'>('grid')
  const [exportScale, setExportScale] = useState<number>(1)
  const [exportBg, setExportBg] = useState<string>('transparent')
  
  // Loading States
  const [isLoading, setIsLoading] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [isOptimizing, setIsOptimizing] = useState(false)
  
  // History State
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState<number>(-1)
  const MAX_HISTORY = 200 // Limit history count

  const pushToHistory = (code: string) => {
    if (history[historyIndex] === code) return
    let newHistory = history.slice(0, historyIndex + 1)
    newHistory.push(code)
    
    // Limit history count
    if (newHistory.length > MAX_HISTORY) {
      newHistory = newHistory.slice(newHistory.length - MAX_HISTORY)
    }
    
    setHistory(newHistory)
    setHistoryIndex(newHistory.length - 1)
  }

  const handleLoadNewSvg = (code: string) => {
    // Safely sanitize SVG
    const cleanCode = sanitizeSVG(code)
    
    setSvgCode(cleanCode)
    setOriginalSvg(cleanCode) // Save original SVG
    setOptimizedCode('') // Reset optimization state
    pushToHistory(cleanCode)
  }

  useEffect(() => {
    if (svgCode && svgCode !== history[historyIndex]) {
      const timer = setTimeout(() => {
        pushToHistory(svgCode)
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [svgCode, history, historyIndex])

  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1
      setHistoryIndex(newIndex)
      setSvgCode(history[newIndex])
    }
  }

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1
      setHistoryIndex(newIndex)
      setSvgCode(history[newIndex])
    }
  }

  // Zoom control function
  const handleZoomIn = () => {
    if (svgCode) setZoom(Math.min(500, zoom + 20))
  }

  const handleZoomOut = () => {
    if (svgCode) setZoom(Math.max(10, zoom - 20))
  }

  const handleZoomReset = () => {
    if (svgCode) setZoom(150) // Reset to 150%
  }

  // Mouse wheel zoom
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (!svgCode) return
      
      // Ctrl/Cmd + scroll wheel zoom
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault()
        const delta = e.deltaY > 0 ? -20 : 20
        setZoom(prev => Math.max(10, Math.min(500, prev + delta)))
      }
    }

    window.addEventListener('wheel', handleWheel, { passive: false })
    return () => window.removeEventListener('wheel', handleWheel)
  }, [svgCode])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!svgCode) return

      // Ctrl/Cmd + Plus/Equals zoom in
      if ((e.ctrlKey || e.metaKey) && (e.key === '+' || e.key === '=')) {
        e.preventDefault()
        handleZoomIn()
      }
      // Ctrl/Cmd + Minus zoom out
      else if ((e.ctrlKey || e.metaKey) && e.key === '-') {
        e.preventDefault()
        handleZoomOut()
      }
      // Ctrl/Cmd + 0 reset
      else if ((e.ctrlKey || e.metaKey) && e.key === '0') {
        e.preventDefault()
        handleZoomReset()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [svgCode, zoom])

  const [_reactComponentName, _setReactComponentName] = useState<string>('SvgIcon')
  
  // Optimization States
  const [optimizedCode, setOptimizedCode] = useState<string>('')
  const [optimizeMode, setOptimizeMode] = useState<'safe' | 'aggressive'>('safe')
  
  // Library Modal State
  const [showLibrary, setShowLibrary] = useState(false)
  const [librarySearch, setLibrarySearch] = useState('')
  const [libraryLimit, setLibraryLimit] = useState(30)
  
  // URL Prompt State
  const [showUrlPrompt, setShowUrlPrompt] = useState(false)
  const [urlInput, setUrlInput] = useState('')
  
  // Ref
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Use memo to cache sanitized SVG, prevent XSS
  const sanitizedSVG = useMemo(() => {
    if (!svgCode) return ''
    return sanitizeSVG(svgCode)
  }, [svgCode])

  // Dropzone
  const onDrop = (acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      const file = acceptedFiles[0]
      const reader = new FileReader()
      reader.onload = (e) => {
        const text = e.target?.result as string
        if (text && text.includes('<svg')) {
           handleLoadNewSvg(text)
        } else {
           alert('Please upload a valid SVG file.')
        }
      }
      reader.readAsText(file)
    }
  }

  const { getRootProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/svg+xml': ['.svg'] },
    noClick: true // We use custom buttons
  })

  const handleLoadPreset = async (id: string) => {
    try {
      const res = await fetch(`/icons/svg/${id}.svg`)
      if (res.ok) {
        const text = await res.text()
        if (text.includes('<svg')) {
          handleLoadNewSvg(text)
          setShowLibrary(false)
        } else {
          toast.error(`Failed to load preset icon: ${id}.svg is corrupted`)
        }
      } else {
        toast.error(t('pages.svgConverter.optimize.optimizeFailed'))
      }
    } catch(e) {
      console.error(e)
    }
  }

  const handleLoadFromURL = async () => {
    if (!urlInput) return
    
    setIsLoading(true)
    
    try {
      const result = await loadRemoteSVG(urlInput)
      
      if (result.success && result.data) {
        handleLoadNewSvg(result.data)
        setShowUrlPrompt(false)
        setUrlInput('')
        toast.success(t('pages.svgConverter.urlModal.loadSuccess') || 'SVG loaded successfully')
      } else {
        toast.error(result.error || 'Failed to load SVG')
      }
    } catch (e: any) {
      toast.error(e.message || 'Failed to load SVG')
    } finally {
      setIsLoading(false)
    }
  }

  // SVG optimization function
  const optimizeSVG = (code: string, mode: 'safe' | 'aggressive'): string => {
    try {
      const parser = new DOMParser()
      const doc = parser.parseFromString(code, 'image/svg+xml')
      const svgEl = doc.querySelector('svg')
      
      if (!svgEl) return code

      // 1. Remove comments
      const removeComments = (node: Node) => {
        const comments: Node[] = []
        const walker = document.createTreeWalker(node, NodeFilter.SHOW_COMMENT)
        let comment
        while (comment = walker.nextNode()) {
          comments.push(comment)
        }
        comments.forEach(c => c.parentNode?.removeChild(c))
      }
      removeComments(doc)

      // 2. Remove useless attributes
      const uselessAttrs = ['id', 'data-name', 'data-*']
      const removeUselessAttrs = (el: Element) => {
        if (mode === 'aggressive') {
          // Aggressive mode: remove more attributes
          uselessAttrs.forEach(attr => {
            if (attr.includes('*')) {
              const prefix = attr.replace('*', '')
              Array.from(el.attributes).forEach(a => {
                if (a.name.startsWith(prefix)) el.removeAttribute(a.name)
              })
            } else {
              el.removeAttribute(attr)
            }
          })
        }
      }

      // 3. Simplify path data
      const optimizePath = (d: string): string => {
        return d
          .replace(/\s+/g, ' ') // Collapse multiple spaces
          .replace(/(\d)\s*-/g, '$1-') // Remove space before minus sign
          .replace(/\s*,\s*/g, ',') // Remove spaces around commas
          .replace(/([A-Za-z])\s*/g, '$1') // Remove space after command letter
          .replace(/\s+([A-Za-z])/g, '$1') // Remove space before command letter
          .trim()
      }

      // 4. Process all elements
      const processElement = (el: Element) => {
        removeUselessAttrs(el)
        
        // Optimize path d attribute
        if (el.tagName.toLowerCase() === 'path') {
          const d = el.getAttribute('d')
          if (d) {
            el.setAttribute('d', optimizePath(d))
          }
        }

        // Recursively process child elements
        Array.from(el.children).forEach(child => processElement(child))
      }

      processElement(svgEl)

      // 5. Remove empty g tags
      if (mode === 'aggressive') {
        const emptyGs = Array.from(doc.querySelectorAll('g')).filter(g => 
          !g.hasAttributes() && g.children.length === 0
        )
        emptyGs.forEach(g => g.parentNode?.removeChild(g))
      }

      // 6. Serialize and clean
      const serializer = new XMLSerializer()
      let optimized = serializer.serializeToString(doc)
      
      // Remove redundant xmlns
      optimized = optimized.replace(/xmlns="http:\/\/www\.w3\.org\/1999\/xhtml"/g, '')
      
      // Compress whitespace
      if (mode === 'aggressive') {
        optimized = optimized
          .replace(/>\s+</g, '><') // Remove whitespace between tags
          .replace(/\s+/g, ' ') // Collapse multiple spaces
          .trim()
      }

      return optimized
    } catch (e) {
      console.error('SVG optimization failed:', e)
      toast.error(t('pages.svgConverter.optimize.optimizeFailed'))
      return code
    }
  }

  const handleOptimize = () => {
    if (!svgCode) return
    
    setIsOptimizing(true)
    
    try {
      const optimized = optimizeSVG(svgCode, optimizeMode)
      setOptimizedCode(optimized)
      setSvgCode(optimized)
      pushToHistory(optimized)
      
      const originalLength = originalSvg.length || svgCode.length
      const savedBytes = originalLength - optimized.length
      const percentage = ((savedBytes / originalLength) * 100).toFixed(1)
      
      if (savedBytes > 0) {
        toast.success(t('pages.svgConverter.optimize.optimizeSuccess', { bytes: savedBytes, percent: percentage }))
      } else {
        toast.success(t('pages.svgConverter.optimize.alreadyOptimized'))
      }
    } catch (e) {
      toast.error(t('pages.svgConverter.optimize.optimizeFailed'))
    } finally {
      setIsOptimizing(false)
    }
  }

  const handleCopySVG = async () => {
    if (!svgCode) return
    try {
      await navigator.clipboard.writeText(svgCode)
      toast.success(t('pages.svgConverter.optimize.copied'))
    } catch(e) {
      toast.error(t('pages.svgConverter.optimize.optimizeFailed'))
    }
  }

  const handleDownloadSVG = () => {
    if (!svgCode) return
    const blob = new Blob([svgCode], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'icon.svg'
    a.click()
    URL.revokeObjectURL(url)
    toast.success(t('pages.svgConverter.export.downloading'))
  }

  const handleTransform = (type: 'rotate90' | 'rotate180' | 'rotate270' | 'flipH' | 'flipV') => {
    if (!svgCode) return
    const parser = new DOMParser()
    const doc = parser.parseFromString(svgCode, 'image/svg+xml')
    const svgEl = doc.querySelector('svg')
    if (!svgEl) return

    let vbStr = svgEl.getAttribute('viewBox')
    let wStr = svgEl.getAttribute('width')
    let hStr = svgEl.getAttribute('height')

    let cx = 512, cy = 512
    if (vbStr) {
      const parts = vbStr.trim().split(/[\s,]+/).map(parseFloat)
      if (parts.length === 4) {
        cx = parts[0] + parts[2] / 2
        cy = parts[1] + parts[3] / 2
      }
    } else if (wStr && hStr) {
      cx = (parseFloat(wStr) || 1024) / 2
      cy = (parseFloat(hStr) || 1024) / 2
    }

    const paths = doc.querySelectorAll('path')
    const svgpathFn = (svgpath as any).default || svgpath

    paths.forEach(p => {
      const d = p.getAttribute('d')
      if (d) {
        let pathObj = svgpathFn(d)
        if (type === 'rotate90') pathObj = pathObj.rotate(90, cx, cy)
        else if (type === 'rotate180') pathObj = pathObj.rotate(180, cx, cy)
        else if (type === 'rotate270') pathObj = pathObj.rotate(270, cx, cy)
        else if (type === 'flipH') pathObj = pathObj.translate(-cx, -cy).scale(-1, 1).translate(cx, cy)
        else if (type === 'flipV') pathObj = pathObj.translate(-cx, -cy).scale(1, -1).translate(cx, cy)
        
        p.setAttribute('d', pathObj.round(4).toString())
      }
    })

    const serializer = new XMLSerializer()
    let newCode = serializer.serializeToString(doc)
    newCode = newCode.replace(/xmlns="http:\/\/www.w3.org\/1999\/xhtml"/g, '')
    
    setSvgCode(newCode)
    pushToHistory(newCode)
  }

  const handleExportPNG = () => {
    if (!svgCode) return
    
    setIsExporting(true)
    
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      toast.error('Canvas not supported')
      setIsExporting(false)
      return
    }
    
    try {
      const parser = new DOMParser()
      const doc = parser.parseFromString(svgCode, 'image/svg+xml')
      const svgEl = doc.querySelector('svg')
      
      if (!svgEl) {
        toast.error('Invalid SVG')
        setIsExporting(false)
        return
      }
      
      // Use safe dimension retrieval
      const { width, height } = getSVGDimensions(svgEl as SVGSVGElement)
      
      canvas.width = width * exportScale
      canvas.height = height * exportScale
      
      // Settings background
      if (exportBg === 'white') {
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      } else if (exportBg === 'black') {
        ctx.fillStyle = '#000000'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      }
      
      const img = new Image()
      const uri = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgCode)))}`
      
      // Add timeout protection
      const timeout = setTimeout(() => {
        setIsExporting(false)
        toast.error('Export timeout')
      }, 30000)
      
      img.onload = () => {
        clearTimeout(timeout)
        try {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
          const a = document.createElement('a')
          a.href = canvas.toDataURL('image/png')
          a.download = 'icon.png'
          a.click()
          toast.success(t('pages.svgConverter.export.exported'))
        } catch (e) {
          toast.error('Failed to export PNG')
        } finally {
          setIsExporting(false)
        }
      }
      
      img.onerror = () => {
        clearTimeout(timeout)
        toast.error('Failed to load SVG for export')
        setIsExporting(false)
      }
      
      img.src = uri
    } catch (e) {
      toast.error('Export failed')
      setIsExporting(false)
    }
  }

  const [mobileSheetOpen, setMobileSheetOpen] = useState(false)

  const renderTopToolbar = () => (
    <div className="h-11 shrink-0 px-3 border-b border-black/[0.06] dark:border-white/[0.08] bg-bg-base flex items-center justify-between gap-2">
      {/* View Mode Segmented Control */}
      <div className="flex items-center p-0.5 rounded-lg bg-[#f5f5f7] dark:bg-white/[0.06] shrink-0">
        {(
          [
            { id: 'preview' as const, icon: Eye, label: t('pages.svgConverter.toolbar.preview') },
            { id: 'split' as const, icon: SplitSquareHorizontal, label: t('pages.svgConverter.toolbar.split') },
            { id: 'code' as const, icon: Code2, label: t('pages.svgConverter.toolbar.code') },
          ]
        ).map((vm) => (
          <button
            key={vm.id}
            type="button"
            disabled={!svgCode}
            onClick={() => setViewMode(vm.id)}
            className={cn(
              "h-7 px-2.5 rounded-md text-[11.5px] font-medium flex items-center gap-1 transition-all",
              !svgCode
                ? "opacity-30 cursor-not-allowed"
                : viewMode === vm.id
                ? "bg-white dark:bg-[#1c1c1e] text-[#1d1d1f] dark:text-white shadow-sm"
                : "text-secondary hover:text-primary"
            )}
          >
            <vm.icon size={13} />
            <span className="hidden sm:inline">{vm.label}</span>
          </button>
        ))}
      </div>

      {/* History + Zoom + Background */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={handleUndo}
          disabled={historyIndex <= 0}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary disabled:opacity-30"
          aria-label="Undo"
        >
          <Undo2 size={14} />
        </button>
        <button
          type="button"
          onClick={handleRedo}
          disabled={historyIndex >= history.length - 1}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary disabled:opacity-30"
          aria-label="Redo"
        >
          <Redo2 size={14} />
        </button>

        <div className="hidden sm:flex items-center gap-0.5 border-l border-black/[0.08] dark:border-white/[0.1] pl-1.5 ml-1">
          <button
            type="button"
            disabled={!svgCode}
            onClick={handleZoomOut}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary disabled:opacity-30"
          >
            <ZoomOut size={14} />
          </button>
          <span className="text-[11.5px] font-medium tabular-nums w-9 text-center text-secondary">
            {zoom}%
          </span>
          <button
            type="button"
            disabled={!svgCode}
            onClick={handleZoomIn}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary disabled:opacity-30"
          >
            <ZoomIn size={14} />
          </button>
          <button
            type="button"
            disabled={!svgCode}
            onClick={handleZoomReset}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary disabled:opacity-30"
            title={t('pages.svgConverter.toolbar.reset')}
          >
            <Maximize size={13} />
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-0.5 border-l border-black/[0.08] dark:border-white/[0.1] pl-1.5 ml-1">
          {(
            [
              { id: 'grid' as const, icon: Grid },
              { id: 'light' as const, icon: Sun },
              { id: 'dark' as const, icon: Moon },
            ]
          ).map((bg) => (
            <button
              key={bg.id}
              type="button"
              disabled={!svgCode}
              onClick={() => setBgMode(bg.id)}
              className={cn(
                "w-7 h-7 rounded-lg flex items-center justify-center transition-colors disabled:opacity-30",
                bgMode === bg.id
                  ? "bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]"
                  : "text-secondary hover:text-primary"
              )}
            >
              <bg.icon size={13} />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowArticle(true)}
          className="md:hidden w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary"
          aria-label="Help"
        >
          <HelpCircle size={15} />
        </button>
      </div>
    </div>
  )

  const renderEmptyState = () => (
    <div className="flex-1 overflow-y-auto px-4 pt-8 pb-16 sm:pt-12 bg-bg-base">
      <div className="w-full max-w-2xl mx-auto">
        <div
          onClick={() => fileInputRef.current?.click()}
          className="emil-press w-full rounded-[24px] bg-[#f5f5f7] dark:bg-white/[0.05] hover:bg-[#ededf2] dark:hover:bg-white/[0.08] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] py-14 sm:py-16 px-6 flex flex-col items-center justify-center text-center cursor-pointer transition-colors duration-150 group mb-12"
        >
          <div className="w-12 h-12 rounded-[14px] bg-[#1d1d1f]/8 dark:bg-white/10 text-primary flex items-center justify-center mb-4 transition-transform duration-200 group-hover:-translate-y-0.5">
            <Code2 size={22} strokeWidth={1.85} />
          </div>
          <div className="text-[16px] font-semibold text-primary tracking-[-0.015em] mb-1">
            {t('pages.svgConverter.upload')} / URL / {t('pages.svgConverter.library')}
          </div>
          <div className="text-[12.5px] text-secondary max-w-sm mb-5">
            {t('pages.svgConverter.empty.desc')}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowUrlPrompt(true);
              }}
              className="h-9 px-4 rounded-full bg-white dark:bg-[#1c1c1e] text-[#1d1d1f] dark:text-white text-[12.5px] font-medium shadow-sm ring-1 ring-black/[0.08] dark:ring-white/[0.12] flex items-center gap-1.5 hover:opacity-85"
            >
              <LinkIcon size={14} /> URL
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowLibrary(true);
              }}
              className="h-9 px-4 rounded-full bg-white dark:bg-[#1c1c1e] text-[#1d1d1f] dark:text-white text-[12.5px] font-medium shadow-sm ring-1 ring-black/[0.08] dark:ring-white/[0.12] flex items-center gap-1.5 hover:opacity-85"
            >
              <Library size={14} /> {t('pages.svgConverter.library')}
            </button>
          </div>
        </div>

        <ToolArticleBody toolKey="svgConverter" />
      </div>
    </div>
  )

  const ControlsContent = () => (
    <div className="space-y-5">
      {/* Quick Sources */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="h-8 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] text-[12px] font-medium text-primary hover:bg-black/10 flex items-center justify-center gap-1"
        >
          <Upload size={13} />
          <span>上传</span>
        </button>
        <button
          type="button"
          onClick={() => setShowUrlPrompt(true)}
          className="h-8 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] text-[12px] font-medium text-primary hover:bg-black/10 flex items-center justify-center gap-1"
        >
          <LinkIcon size={13} />
          <span>URL</span>
        </button>
        <button
          type="button"
          onClick={() => setShowLibrary(true)}
          className="h-8 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] text-[12px] font-medium text-primary hover:bg-black/10 flex items-center justify-center gap-1"
        >
          <Library size={13} />
          <span>图标库</span>
        </button>
      </div>

      {/* Transform */}
      <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-4 space-y-3">
        <span className="text-[12px] font-medium text-secondary block">
          {t('pages.svgConverter.transform.title')}
        </span>
        <div className="grid grid-cols-3 gap-1.5">
          {(['rotate90', 'rotate180', 'rotate270'] as const).map((op, i) => (
            <button
              key={op}
              type="button"
              disabled={!svgCode}
              onClick={() => handleTransform(op)}
              className="h-8 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] text-[12px] font-medium text-primary hover:bg-black/10 disabled:opacity-40 flex items-center justify-center gap-1"
            >
              <RotateCw size={12} /> {(i + 1) * 90}°
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            disabled={!svgCode}
            onClick={() => handleTransform('flipH')}
            className="h-8 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] text-[12px] font-medium text-primary hover:bg-black/10 disabled:opacity-40 flex items-center justify-center gap-1"
          >
            <FlipHorizontal size={12} /> {t('pages.svgConverter.transform.flipH')}
          </button>
          <button
            type="button"
            disabled={!svgCode}
            onClick={() => handleTransform('flipV')}
            className="h-8 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] text-[12px] font-medium text-primary hover:bg-black/10 disabled:opacity-40 flex items-center justify-center gap-1"
          >
            <FlipVertical size={12} /> {t('pages.svgConverter.transform.flipV')}
          </button>
        </div>
      </div>

      {/* Optimize */}
      <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-4 space-y-3">
        <div className="flex items-center justify-between text-[12px]">
          <span className="font-medium text-secondary">{t('pages.svgConverter.optimize.title')}</span>
          <span className="font-mono text-[11.5px] text-primary">
            {svgCode.length} B
            {optimizedCode && originalSvg && optimizedCode.length < originalSvg.length && (
              <span className="ml-1 text-green-600">
                (-{((1 - svgCode.length / originalSvg.length) * 100).toFixed(0)}%)
              </span>
            )}
          </span>
        </div>
        <div className="grid grid-cols-2 p-1 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06]">
          <button
            type="button"
            onClick={() => setOptimizeMode('safe')}
            className={cn(
              "h-7 rounded-lg text-[11.5px] font-medium transition-all",
              optimizeMode === 'safe'
                ? "bg-white dark:bg-[#1c1c1e] text-[#1d1d1f] dark:text-white shadow-sm"
                : "text-secondary"
            )}
          >
            {t('pages.svgConverter.optimize.modeSafe')}
          </button>
          <button
            type="button"
            onClick={() => setOptimizeMode('aggressive')}
            className={cn(
              "h-7 rounded-lg text-[11.5px] font-medium transition-all",
              optimizeMode === 'aggressive'
                ? "bg-white dark:bg-[#1c1c1e] text-[#1d1d1f] dark:text-white shadow-sm"
                : "text-secondary"
            )}
          >
            {t('pages.svgConverter.optimize.modeAggressive')}
          </button>
        </div>
        <button
          type="button"
          disabled={!svgCode || isOptimizing}
          onClick={handleOptimize}
          className="w-full h-9 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[12.5px] font-semibold disabled:opacity-40 flex items-center justify-center gap-1.5"
        >
          <CheckCircle size={13} />
          {isOptimizing ? '优化中...' : t('pages.svgConverter.optimize.btnOptimize')}
        </button>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            disabled={!svgCode}
            onClick={handleCopySVG}
            className="h-8 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] text-[11.5px] font-medium text-primary disabled:opacity-40"
          >
            {t('pages.svgConverter.optimize.copySvg')}
          </button>
          <button
            type="button"
            disabled={!svgCode || !optimizedCode || !originalSvg}
            onClick={() => {
              if (originalSvg) {
                setSvgCode(originalSvg);
                setOptimizedCode('');
                pushToHistory(originalSvg);
                toast.success(t('pages.svgConverter.optimize.restored'));
              }
            }}
            className="h-8 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] text-[11.5px] font-medium text-primary disabled:opacity-40"
          >
            还原原码
          </button>
        </div>
      </div>

      {/* Export PNG */}
      <div className="border-t border-black/[0.06] dark:border-white/[0.08] pt-4 space-y-2.5">
        <span className="text-[12px] font-medium text-secondary block">
          {t('pages.svgConverter.export.exportPng')}
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          <select
            value={exportScale}
            onChange={(e) => setExportScale(Number(e.target.value))}
            className="h-8 px-2.5 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] text-[12px] text-primary outline-none"
          >
            <option value={1}>1x</option>
            <option value={2}>2x</option>
            <option value={4}>4x</option>
          </select>
          <select
            value={exportBg}
            onChange={(e) => setExportBg(e.target.value)}
            className="h-8 px-2.5 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.06] text-[12px] text-primary outline-none"
          >
            <option value="transparent">{t('pages.svgConverter.export.bgTransparent')}</option>
            <option value="white">{t('pages.svgConverter.export.bgWhite')}</option>
            <option value="black">{t('pages.svgConverter.export.bgBlack')}</option>
          </select>
        </div>
        <button
          type="button"
          onClick={handleExportPNG}
          disabled={!svgCode || isExporting}
          className="w-full h-9 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[12.5px] font-medium text-primary hover:bg-black/10 disabled:opacity-40 flex items-center justify-center gap-1.5"
        >
          <Upload size={13} className="rotate-180" />
          {isExporting ? '导出中...' : t('pages.svgConverter.export.btnExportPng')}
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden w-full">
      <Toaster position="top-center" />
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => {
          if (e.target.files) onDrop(Array.from(e.target.files))
        }}
        accept=".svg"
        className="hidden"
      />

      {/* LEFT Desktop Apple macOS Inspector */}
      <aside className="hidden md:flex w-[296px] lg:w-[312px] shrink-0 flex-col border-r border-black/[0.06] dark:border-white/[0.08] bg-bg-base">
        <div className="h-12 px-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between shrink-0">
          <span className="text-[14px] font-semibold text-[#1d1d1f] dark:text-white truncate">
            {t('tools.svgConverter', 'SVG 编辑器')}
          </span>
          <button
            type="button"
            onClick={() => setShowArticle(true)}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/10"
            title="Help"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          <ControlsContent />
        </div>

        {svgCode && (
          <div className="p-4 border-t border-black/[0.06] dark:border-white/[0.08] shrink-0">
            <button
              type="button"
              onClick={handleDownloadSVG}
              className="w-full h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13px] font-semibold flex items-center justify-center gap-2 hover:opacity-90"
            >
              <Upload size={15} className="rotate-180" />
              <span>{t('pages.svgConverter.export.downloadSvg')}</span>
            </button>
          </div>
        )}
      </aside>

      {/* RIGHT Main Workspace */}
      <div
        {...getRootProps()}
        className={cn(
          "flex-1 flex flex-col relative bg-bg-base overflow-hidden outline-none min-h-0 min-w-0",
          isDragActive && "ring-2 ring-inset ring-[#1d1d1f]"
        )}
      >
        {svgCode && renderTopToolbar()}

        <div className="flex-1 flex overflow-hidden relative min-h-0">
          {svgCode ? (
            <div className="flex-1 flex w-full h-full min-h-0">
              {(viewMode === 'split' || viewMode === 'code') && (
                <div
                  className={cn(
                    "flex flex-col border-r border-black/[0.08] bg-[#1e1e1e] text-[#d4d4d4] font-mono text-sm overflow-hidden",
                    viewMode === 'split' ? "w-1/2" : "w-full"
                  )}
                >
                  <div className="flex items-center justify-between px-4 py-2 border-b border-[#2d2d2d] bg-[#252526]">
                    <span className="text-xs font-medium text-white/70">SVG Source</span>
                    <button
                      type="button"
                      onClick={handleCopySVG}
                      className="text-xs text-white/60 hover:text-white transition-colors flex items-center gap-1"
                    >
                      <Code2 size={12} /> {t('pages.svgConverter.code.copy')}
                    </button>
                  </div>
                  <div className="flex-1 w-full h-full bg-[#1e1e1e] overflow-auto relative">
                    <Editor
                      value={svgCode}
                      onValueChange={(code) => {
                        setSvgCode(code)
                        if (optimizedCode) setOptimizedCode('')
                      }}
                      highlight={(code) => Prism.highlight(code, Prism.languages.markup, 'markup')}
                      padding={16}
                      className="font-mono text-sm min-h-full"
                      style={{
                        fontFamily: '"Fira Code", "JetBrains Mono", monospace',
                        minHeight: '100%',
                        width: '100%',
                      }}
                    />
                  </div>
                </div>
              )}

              {(viewMode === 'split' || viewMode === 'preview') && (
                <div
                  className={cn(
                    "flex-1 flex flex-col items-center justify-center overflow-auto relative p-4",
                    bgMode === 'light' ? "bg-white" : bgMode === 'dark' ? "bg-[#121214]" : "bg-[#f5f5f7] dark:bg-[#121214]"
                  )}
                  style={
                    bgMode === 'grid'
                      ? {
                          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Cpath fill='%23000' fill-opacity='0.04' d='M0 0h16v16H0z'/%3E%3Cpath fill='%23000' fill-opacity='0.08' d='M0 0h1v16H0zm0 0h16v1H0z'/%3E%3C/svg%3E")`,
                        }
                      : {}
                  }
                >
                  <div
                    className="transition-transform origin-center flex items-center justify-center text-primary"
                    style={{ transform: `scale(${zoom / 100})` }}
                    dangerouslySetInnerHTML={{ __html: sanitizedSVG }}
                  />
                </div>
              )}
            </div>
          ) : (
            renderEmptyState()
          )}
        </div>

        {/* Mobile Fixed-Height Bottom Dock */}
        {svgCode && (
          <div className="md:hidden shrink-0 border-t border-black/[0.08] dark:border-white/[0.08] bg-bg-base px-3 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))]">
            <div className="flex items-center gap-2 h-11">
              <button
                type="button"
                onClick={() => setMobileSheetOpen(true)}
                className="h-10 px-3.5 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-[#1d1d1f] dark:text-white text-[13px] font-medium flex items-center gap-1.5 shrink-0"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>工具与优化</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadSVG}
                className="flex-1 h-10 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13.5px] font-semibold flex items-center justify-center gap-1.5"
              >
                <Upload size={15} className="rotate-180" />
                <span>{t('pages.svgConverter.export.downloadSvg')}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Solid Opaque Controls Sheet */}
      {mobileSheetOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/45 flex items-end"
          onClick={() => setMobileSheetOpen(false)}
        >
          <div
            className="w-full rounded-t-3xl bg-white dark:bg-[#1c1c1e] text-[#1d1d1f] dark:text-white shadow-[0_-8px_32px_rgba(0,0,0,0.2)] px-5 pt-4 pb-[max(20px,env(safe-area-inset-bottom))] space-y-4 max-h-[82dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-semibold">{t('tools.svgConverter', 'SVG 工具')}</span>
              <button
                type="button"
                onClick={() => setMobileSheetOpen(false)}
                className="w-8 h-8 rounded-full bg-[#f5f5f7] dark:bg-white/10 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <ControlsContent />
          </div>
        </div>
      )}

      <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="svgConverter" />

      {/* Icon Library Modal (SOLID OPAQUE) */}
      {showLibrary && (
        <div
          className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setShowLibrary(false)}
        >
          <div
            className="w-full max-w-4xl max-h-[85vh] bg-white dark:bg-[#1c1c1e] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-black/[0.06] dark:border-white/[0.08] shrink-0">
              <div className="flex items-center gap-2 text-primary font-semibold text-[15px]">
                <Grid size={17} /> {t('pages.svgConverter.libraryModal.title')}
              </div>
              <button
                type="button"
                onClick={() => setShowLibrary(false)}
                className="w-8 h-8 rounded-full bg-[#f5f5f7] dark:bg-white/10 flex items-center justify-center text-secondary"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-4 border-b border-black/[0.06] dark:border-white/[0.08] shrink-0">
              <div className="relative">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-secondary" />
                <input
                  type="text"
                  value={librarySearch}
                  onChange={(e) => {
                    setLibrarySearch(e.target.value)
                    setLibraryLimit(30)
                  }}
                  placeholder={t('pages.svgConverter.libraryModal.search')}
                  className="w-full pl-9 pr-4 py-2.5 bg-[#f5f5f7] dark:bg-white/[0.06] rounded-full text-sm outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5">
                {POPULAR_ICONS.filter((name) => name.includes(librarySearch.toLowerCase()))
                  .slice(0, libraryLimit)
                  .map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => handleLoadPreset(name)}
                      className="flex flex-col items-center justify-center gap-2 aspect-square rounded-2xl bg-[#f5f5f7] dark:bg-white/[0.05] hover:bg-black/10 dark:hover:bg-white/10 text-primary transition-colors"
                    >
                      <img
                        src={`/icons/svg/${name}.svg`}
                        alt={name}
                        className="w-6 h-6 opacity-80"
                        style={{ filter: 'var(--tw-invert, invert(0))' }}
                      />
                      <span className="text-[10px] text-secondary text-center px-1 truncate w-full">
                        {name}
                      </span>
                    </button>
                  ))}
              </div>

              {POPULAR_ICONS.filter((name) => name.includes(librarySearch.toLowerCase())).length > libraryLimit && (
                <div className="py-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setLibraryLimit((l) => l + 30)}
                    className="h-9 px-6 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[12.5px] font-semibold"
                  >
                    {t('pages.svgConverter.libraryModal.loadMore')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* URL Input Modal (SOLID OPAQUE) */}
      {showUrlPrompt && (
        <div
          className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4"
          onClick={() => setShowUrlPrompt(false)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#1c1c1e] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-black/[0.06] dark:border-white/[0.08]">
              <div className="flex items-center gap-2 text-primary font-semibold text-[15px]">
                <LinkIcon size={17} /> {t('pages.svgConverter.urlModal.title')}
              </div>
              <button
                type="button"
                onClick={() => setShowUrlPrompt(false)}
                className="w-8 h-8 rounded-full bg-[#f5f5f7] dark:bg-white/10 flex items-center justify-center text-secondary"
              >
                <X size={16} />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-[13px] text-secondary">{t('pages.svgConverter.urlModal.desc')}</p>
              <input
                type="text"
                autoFocus
                placeholder={t('pages.svgConverter.urlModal.placeholder')}
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleLoadFromURL()
                }}
                className="w-full px-4 py-2.5 bg-[#f5f5f7] dark:bg-white/[0.06] rounded-xl text-sm outline-none"
              />
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowUrlPrompt(false)}
                  className="h-9 px-4 rounded-full bg-[#f5f5f7] dark:bg-white/10 text-[13px] font-medium text-secondary"
                >
                  {t('pages.svgConverter.urlModal.cancel')}
                </button>
                <button
                  type="button"
                  onClick={handleLoadFromURL}
                  disabled={!urlInput || isLoading}
                  className="h-9 px-5 rounded-full bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f] text-[13px] font-semibold disabled:opacity-40"
                >
                  {isLoading ? '加载中...' : t('pages.svgConverter.urlModal.load')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
