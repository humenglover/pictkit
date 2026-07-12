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
import { ToolArticleDialog } from '@/components/ToolArticleDialog'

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

  // UI Components
  const renderTopToolbar = () => (
    <div className="flex flex-wrap items-center justify-between p-2 border-b border-border-default bg-white dark:bg-bg-surface shrink-0 gap-2">
      
      {/* Group 1: Actions - Simplified for mobile */}
      <div className="flex items-center gap-1 md:gap-1.5 shrink-0">
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center justify-center p-2 md:px-3 md:py-1.5 bg-blue hover:opacity-90 text-white text-xs md:text-sm font-bold rounded-lg transition-all shadow-sm"
        >
          <Upload size={14} className="md:w-4 md:h-4" /> 
          <span className="hidden sm:inline ml-1 md:ml-1.5">{t('pages.svgConverter.upload')}</span>
        </button>
                <button onClick={() => setShowUrlPrompt(true)} disabled={isLoading} className={cn(
                  "flex items-center justify-center p-2 md:px-3 md:py-1.5 bg-white dark:bg-bg-surface border border-border-default text-primary text-xs md:text-sm font-medium rounded-lg transition-colors shadow-sm",
                  isLoading ? "opacity-50 cursor-not-allowed" : "hover:bg-bg-subtle"
                )}>
                  <LinkIcon size={14} className="md:w-4 md:h-4" /> 
                  <span className="hidden sm:inline ml-1 md:ml-1.5">{isLoading ? 'Loading...' : 'URL'}</span>
                </button>
        <button 
          onClick={() => setShowLibrary(true)} 
          className="flex items-center justify-center p-2 md:px-3 md:py-1.5 bg-white dark:bg-bg-surface border border-border-default hover:bg-bg-subtle text-primary text-xs md:text-sm font-medium rounded-lg transition-colors shadow-sm"
        >
          <Library size={14} className="md:w-4 md:h-4" /> 
          <span className="hidden sm:inline ml-1 md:ml-1.5">{t('pages.svgConverter.library')}</span>
        </button>
        <button onClick={() => setShowArticle(true)} className="flex items-center justify-center p-2 md:px-3 md:py-1.5 bg-white dark:bg-bg-surface border border-border-default hover:bg-bg-subtle text-tertiary hover:text-blue text-xs md:text-sm rounded-lg transition-colors shadow-sm"><HelpCircle size={14} /></button>
      </div>

      {/* Group 2: View Modes - Hidden on mobile */}
      <div className="hidden md:flex items-center bg-bg-muted rounded-lg p-1 shrink-0">
        <button 
          disabled={!svgCode} 
          onClick={() => setViewMode('preview')}
          className={cn("flex items-center justify-center p-1.5 md:px-3 md:py-1 rounded-md text-xs font-bold transition-all", !svgCode ? "opacity-30 cursor-not-allowed" : viewMode === 'preview' ? "bg-white shadow-sm text-primary" : "text-secondary hover:text-primary")}
        >
          <Eye size={14} /> <span className="hidden md:inline ml-1.5">{t('pages.svgConverter.toolbar.preview')}</span>
        </button>
        <button 
          disabled={!svgCode} 
          onClick={() => setViewMode('split')}
          className={cn("flex items-center justify-center p-1.5 md:px-3 md:py-1 rounded-md text-xs font-bold transition-all", !svgCode ? "opacity-30 cursor-not-allowed" : viewMode === 'split' ? "bg-white shadow-sm text-primary" : "text-secondary hover:text-primary")}
        >
          <SplitSquareHorizontal size={14} /> <span className="hidden md:inline ml-1.5">{t('pages.svgConverter.toolbar.split')}</span>
        </button>
        <button 
          disabled={!svgCode} 
          onClick={() => setViewMode('code')}
          className={cn("flex items-center justify-center p-1.5 md:px-3 md:py-1 rounded-md text-xs font-bold transition-all", !svgCode ? "opacity-30 cursor-not-allowed" : viewMode === 'code' ? "bg-white shadow-sm text-primary" : "text-secondary hover:text-primary")}
        >
          <Code2 size={14} /> <span className="hidden md:inline ml-1.5">{t('pages.svgConverter.toolbar.code')}</span>
        </button>
      </div>

      {/* Group 3: History & Zoom & BG - Simplified for mobile */}
      <div className="flex items-center justify-between w-full md:w-auto shrink-0 ml-auto gap-1 md:gap-2">
        <div className="flex items-center gap-0.5 md:gap-1">
          <button onClick={handleUndo} disabled={historyIndex <= 0} className={cn("p-1 md:p-1.5 rounded-md transition-colors", historyIndex <= 0 ? "opacity-30 cursor-not-allowed text-secondary" : "text-secondary hover:text-primary hover:bg-bg-subtle")}><Undo2 size={14} className="md:w-4 md:h-4" /></button>
          <button onClick={handleRedo} disabled={historyIndex >= history.length - 1} className={cn("p-1 md:p-1.5 rounded-md transition-colors", historyIndex >= history.length - 1 ? "opacity-30 cursor-not-allowed text-secondary" : "text-secondary hover:text-primary hover:bg-bg-subtle")}><Redo2 size={14} className="md:w-4 md:h-4" /></button>
        </div>
        
        <div className="flex items-center gap-0.5 md:gap-1">
          <button disabled={!svgCode} onClick={handleZoomOut} className={cn("p-1 md:p-1.5 rounded-md transition-colors", !svgCode ? "opacity-30 cursor-not-allowed text-secondary" : "text-secondary hover:text-primary hover:bg-bg-subtle")}><ZoomOut size={14} className="md:w-4 md:h-4" /></button>
          <span className={cn("text-[10px] md:text-xs font-medium w-8 md:w-10 text-center", !svgCode && "opacity-30")}>{zoom}%</span>
          <button disabled={!svgCode} onClick={handleZoomIn} className={cn("p-1 md:p-1.5 rounded-md transition-colors", !svgCode ? "opacity-30 cursor-not-allowed text-secondary" : "text-secondary hover:text-primary hover:bg-bg-subtle")}><ZoomIn size={14} className="md:w-4 md:h-4" /></button>
          <button disabled={!svgCode} onClick={handleZoomReset} className={cn("p-1 md:p-1.5 rounded-md transition-colors hidden sm:block", !svgCode ? "opacity-30 cursor-not-allowed text-secondary" : "text-secondary hover:text-primary hover:bg-bg-subtle")} title={t('pages.svgConverter.toolbar.reset')}><Maximize size={14} className="md:w-4 md:h-4" /></button>
        </div>
        
        <div className="hidden sm:flex items-center gap-1">
          <button disabled={!svgCode} onClick={() => setBgMode('grid')} className={cn("p-1 md:p-1.5 rounded-md transition-colors", !svgCode ? "opacity-30 cursor-not-allowed text-secondary" : bgMode === 'grid' ? "text-blue bg-blue/10" : "text-secondary hover:text-primary hover:bg-bg-subtle")}><Grid size={14} className="md:w-4 md:h-4" /></button>
          <button disabled={!svgCode} onClick={() => setBgMode('light')} className={cn("p-1 md:p-1.5 rounded-md transition-colors", !svgCode ? "opacity-30 cursor-not-allowed text-secondary" : bgMode === 'light' ? "text-blue bg-blue/10" : "text-secondary hover:text-primary hover:bg-bg-subtle")}><Sun size={14} className="md:w-4 md:h-4" /></button>
          <button disabled={!svgCode} onClick={() => setBgMode('dark')} className={cn("p-1 md:p-1.5 rounded-md transition-colors", !svgCode ? "opacity-30 cursor-not-allowed text-secondary" : bgMode === 'dark' ? "text-blue bg-blue/10" : "text-secondary hover:text-primary hover:bg-bg-subtle")}><Moon size={14} className="md:w-4 md:h-4" /></button>
        </div>
      </div>
    </div>
  )

  const renderEmptyState = () => (
    <div className="flex-1 overflow-y-auto custom-scrollbar bg-transparent">
      <div className="w-full max-w-2xl mx-auto p-4 md:p-8 space-y-4 md:space-y-6">
        {/* Title area - Simplified for mobile */}
        <div className="space-y-2 text-center">
          <h2 className="text-lg md:text-xl font-bold text-primary">{t('pages.svgConverter.empty.welcome')}</h2>
          <p className="text-xs md:text-sm text-secondary hidden md:block">{t('pages.svgConverter.empty.desc')}</p>
          <p className="text-xs text-secondary md:hidden">
            {t('pages.svgConverter.upload')} / URL / {t('pages.svgConverter.library')}
          </p>
        </div>
        
        {/* Action buttons - responsive layout */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-2 md:gap-3">
          {/* First row：Upload + URL (mobile) / standalone (PC端) */}
          <div className="flex items-stretch gap-2 w-full md:w-auto">
            <button 
              onClick={() => fileInputRef.current?.click()} 
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 md:px-5 py-3 md:py-2.5 bg-blue hover:opacity-90 text-white text-sm md:text-base font-bold rounded-xl shadow-lg shadow-blue/20 transition-all"
            >
              <Upload size={16} className="md:w-[18px] md:h-[18px]" /> 
              {t('pages.svgConverter.upload')}
            </button>
            <button 
              onClick={() => setShowUrlPrompt(true)} 
              disabled={isLoading}
              className={cn(
                "flex-1 md:flex-none flex items-center justify-center gap-2 px-4 md:px-5 py-3 md:py-2.5 bg-white dark:bg-bg-surface border border-border-default text-primary text-sm md:text-base font-bold rounded-xl shadow-sm transition-all",
                isLoading ? "opacity-50 cursor-not-allowed" : "hover:bg-bg-subtle"
              )}
            >
              <LinkIcon size={16} className="md:w-[18px] md:h-[18px]" /> 
              {isLoading ? 'Loading...' : 'URL'}
            </button>
          </div>
          
          {/* Second row：Icon Library (mobile) / standalone (PC端) */}
          <button 
            onClick={() => setShowLibrary(true)} 
            className="w-full md:w-auto flex items-center justify-center gap-2 px-4 md:px-5 py-3 md:py-2.5 bg-white dark:bg-bg-surface border border-border-default hover:bg-bg-subtle text-primary text-sm md:text-base font-bold rounded-xl shadow-sm transition-all"
          >
            <Library size={16} className="md:w-[18px] md:h-[18px]" /> 
            {t('pages.svgConverter.library')}
          </button>
        </div>

        {/* Shortcut hint - desktop only */}
        <p className="text-xs text-secondary/70 items-center justify-center gap-1 pt-1 hidden md:flex">
          <Keyboard size={12} />
          {t('pages.svgConverter.empty.keyboardHint')}
        </p>

        {/* Example icons - optimized mobile layout */}
        <div className="bg-white dark:bg-bg-surface rounded-xl md:rounded-2xl border border-border-default p-4 md:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4 md:mb-6">
            <div className="text-left">
              <h3 className="text-xs md:text-sm font-bold text-primary">{t('pages.svgConverter.empty.startFromExample')}</h3>
              <p className="text-[10px] md:text-xs text-secondary mt-0.5 md:mt-1">{t('pages.svgConverter.empty.startFromExampleDesc')}</p>
            </div>
            <button 
              onClick={() => setShowLibrary(true)} 
              className="text-[10px] md:text-xs font-bold text-blue hover:text-blue/80 transition-colors whitespace-nowrap"
            >
              {t('pages.svgConverter.libraryModal.moreIcons')}
            </button>
          </div>
          
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 md:gap-3">
            {PRESET_ICONS.map((preset) => {
              const Icon = preset.icon
              return (
                <button 
                  key={preset.id}
                  onClick={() => handleLoadPreset(preset.id)}
                  className="flex flex-col items-center justify-center gap-1 md:gap-2 aspect-square rounded-lg md:rounded-xl border border-border-default hover:border-blue hover:text-blue text-primary bg-bg-base transition-all group"
                >
                  <Icon size={20} className="md:w-6 md:h-6 group-hover:scale-110 transition-transform" />
                  <span className="text-[9px] md:text-[10px] text-secondary group-hover:text-blue truncate w-full px-1">{preset.id}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Bottom padding to avoid nav overlap */}
        <div className="h-4 md:hidden" />
      </div>
    </div>
  )

  // Sidebar States
  const [activePanels, setActivePanels] = useState<string[]>(['transform', 'optimize', 'export'])
  const togglePanel = (panel: string) => {
    setActivePanels(prev => prev.includes(panel) ? prev.filter(p => p !== panel) : [...prev, panel])
  }

  // Transform States
  const renderSidebarContent = () => (
    <div className="flex-1 flex flex-col h-full bg-[#FAFAFA] dark:bg-bg-surface">
      {/* Transform Panel */}
      <div className="border-b border-border-default">
        <button 
          onClick={() => togglePanel('transform')}
          className="flex items-center justify-between w-full p-4 hover:bg-bg-subtle transition-colors group"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-primary">
            <Settings size={16} /> {t('pages.svgConverter.transform.title')}
          </div>
          <span className="text-secondary opacity-50 group-hover:opacity-100 transition-opacity">
            {activePanels.includes('transform') ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
        </button>
        {activePanels.includes('transform') && (
          <div className="px-4 pb-4 space-y-4">
            <div className="space-y-2">
              <label className="text-xs text-secondary">{t('pages.svgConverter.transform.rotate')}</label>
              <div className="grid grid-cols-3 gap-2">
                <button disabled={!svgCode} onClick={() => handleTransform('rotate90')} className={cn("py-1.5 bg-white dark:bg-bg-base border rounded-lg text-xs transition-colors flex items-center justify-center gap-1", !svgCode ? "opacity-50 cursor-not-allowed border-border-default text-secondary" : "border-border-default hover:border-blue hover:text-blue")}><RotateCw size={12}/> 90°</button>
                <button disabled={!svgCode} onClick={() => handleTransform('rotate180')} className={cn("py-1.5 bg-white dark:bg-bg-base border rounded-lg text-xs transition-colors flex items-center justify-center gap-1", !svgCode ? "opacity-50 cursor-not-allowed border-border-default text-secondary" : "border-border-default hover:border-blue hover:text-blue")}>180°</button>
                <button disabled={!svgCode} onClick={() => handleTransform('rotate270')} className={cn("py-1.5 bg-white dark:bg-bg-base border rounded-lg text-xs transition-colors flex items-center justify-center gap-1", !svgCode ? "opacity-50 cursor-not-allowed border-border-default text-secondary" : "border-border-default hover:border-blue hover:text-blue")}>270°</button>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs text-secondary">{t('pages.svgConverter.transform.flip')}</label>
              <div className="grid grid-cols-2 gap-2">
                <button disabled={!svgCode} onClick={() => handleTransform('flipH')} className={cn("py-1.5 border rounded-lg text-xs transition-colors flex items-center justify-center gap-1", !svgCode ? "opacity-50 cursor-not-allowed border-border-default text-secondary" : "bg-white dark:bg-bg-base border-border-default hover:border-blue hover:text-blue")}><FlipHorizontal size={12}/> {t('pages.svgConverter.transform.flipH')}</button>
                <button disabled={!svgCode} onClick={() => handleTransform('flipV')} className={cn("py-1.5 border rounded-lg text-xs transition-colors flex items-center justify-center gap-1", !svgCode ? "opacity-50 cursor-not-allowed border-border-default text-secondary" : "bg-white dark:bg-bg-base border-border-default hover:border-blue hover:text-blue")}><FlipVertical size={12}/> {t('pages.svgConverter.transform.flipV')}</button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Optimize Panel */}
      <div className="border-b border-border-default">
        <button 
          onClick={() => togglePanel('optimize')}
          className="flex items-center justify-between w-full p-4 hover:bg-bg-subtle transition-colors group"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-primary">
            <CheckCircle size={16} /> {t('pages.svgConverter.optimize.title')}
          </div>
          <span className="text-secondary opacity-50 group-hover:opacity-100 transition-opacity">
            {activePanels.includes('optimize') ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
        </button>
        {activePanels.includes('optimize') && (
          <div className="px-4 pb-4 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-secondary">{t('pages.svgConverter.optimize.original')}</span>
              <span className="text-primary font-mono">{originalSvg.length || svgCode.length} B</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-secondary">{t('pages.svgConverter.optimize.current')}</span>
              <span className={cn("font-mono font-medium", optimizedCode && originalSvg && optimizedCode.length < originalSvg.length ? "text-green-500" : "text-primary")}>
                {svgCode.length} B
                {optimizedCode && originalSvg && optimizedCode.length < originalSvg.length && (
                  <span className="ml-2 text-green-500">
                    (-{((1 - svgCode.length / originalSvg.length) * 100).toFixed(1)}%)
                  </span>
                )}
              </span>
            </div>
            
            <div className="space-y-2 pt-2">
              <label className="text-xs text-secondary">{t('pages.svgConverter.optimize.mode')}</label>
              <div className="flex gap-2">
                <button 
                  onClick={() => setOptimizeMode('safe')}
                  className={cn(
                    "flex-1 py-1.5 px-3 border rounded-lg text-xs font-medium transition-colors",
                    optimizeMode === 'safe' 
                      ? "bg-blue/10 text-blue border-blue/20" 
                      : "bg-white dark:bg-bg-base border-border-default hover:bg-bg-subtle"
                  )}
                >
                  {t('pages.svgConverter.optimize.modeSafe')}
                </button>
                <button 
                  onClick={() => setOptimizeMode('aggressive')}
                  className={cn(
                    "flex-1 py-1.5 px-3 border rounded-lg text-xs font-medium transition-colors",
                    optimizeMode === 'aggressive' 
                      ? "bg-blue/10 text-blue border-blue/20" 
                      : "bg-white dark:bg-bg-base border-border-default hover:bg-bg-subtle"
                  )}
                >
                  {t('pages.svgConverter.optimize.modeAggressive')}
                </button>
              </div>
            </div>
            
            <button 
              disabled={!svgCode}
              onClick={handleOptimize}
              className={cn(
                "w-full py-2 rounded-lg text-sm font-bold shadow-sm flex justify-center items-center gap-2 transition-all",
                !svgCode 
                  ? "bg-bg-muted text-secondary cursor-not-allowed" 
                  : isOptimizing
                  ? "bg-blue/70 text-white cursor-wait"
                  : "bg-blue hover:opacity-90 text-white"
              )}
            >
              <CheckCircle size={14} /> 
              {isOptimizing ? 'Optimizing...' : t('pages.svgConverter.optimize.btnOptimize')}
            </button>
            
            <div className="grid grid-cols-2 gap-2 pt-4 border-t border-border-default">
              <button 
                disabled={!svgCode}
                onClick={handleCopySVG} 
                className={cn(
                  "py-2 border rounded-lg text-xs font-medium transition-colors flex justify-center items-center gap-2",
                  !svgCode
                    ? "bg-bg-muted text-secondary border-border-default cursor-not-allowed"
                    : "bg-white dark:bg-bg-base border-border-default hover:bg-bg-subtle"
                )}
              >
                <Code2 size={12} /> {optimizedCode ? 'Copy optimized' : t('pages.svgConverter.optimize.copySvg')}
              </button>
              <button 
                disabled={!svgCode || !optimizedCode || !originalSvg}
                onClick={() => {
                  if (originalSvg) {
                    setSvgCode(originalSvg)
                    setOptimizedCode('')
                    pushToHistory(originalSvg)
                    toast.success(t('pages.svgConverter.optimize.restored'))
                  }
                }}
                className={cn(
                  "py-2 border rounded-lg text-xs font-medium transition-colors flex justify-center items-center gap-2",
                  (!svgCode || !optimizedCode || !originalSvg)
                    ? "bg-bg-muted text-secondary border-border-default cursor-not-allowed"
                    : "bg-white dark:bg-bg-base border-border-default hover:bg-bg-subtle"
                )}
              >
                {t('pages.svgConverter.optimize.copyOriginal')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Export Panel */}
      <div className="border-b border-border-default">
        <button 
          onClick={() => togglePanel('export')}
          className="flex items-center justify-between w-full p-4 hover:bg-bg-subtle transition-colors group"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-primary">
            <Upload size={16} className="rotate-180" /> {t('pages.svgConverter.export.title')}
          </div>
          <span className="text-secondary opacity-50 group-hover:opacity-100 transition-opacity">
            {activePanels.includes('export') ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
        </button>
        {activePanels.includes('export') && (
          <div className="px-4 pb-4 space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-secondary">{t('pages.svgConverter.export.exportPng')}</label>
              <div className="flex gap-2">
                <select value={exportScale} onChange={(e) => setExportScale(Number(e.target.value))} className="flex-1 text-xs p-2 bg-white dark:bg-bg-base border border-border-default rounded-lg outline-none focus:border-blue">
                  <option value={1}>1x</option>
                  <option value={2}>2x</option>
                  <option value={4}>4x</option>
                </select>
                <select value={exportBg} onChange={(e) => setExportBg(e.target.value)} className="flex-1 text-xs p-2 bg-white dark:bg-bg-base border border-border-default rounded-lg outline-none focus:border-blue">
                  <option value="transparent">{t('pages.svgConverter.export.bgTransparent')}</option>
                  <option value="white">{t('pages.svgConverter.export.bgWhite')}</option>
                  <option value="black">{t('pages.svgConverter.export.bgBlack')}</option>
                </select>
              </div>
              <button onClick={handleExportPNG} disabled={!svgCode || isExporting} className={cn(
                "w-full py-2 border rounded-lg text-sm font-medium transition-colors flex justify-center items-center gap-2",
                !svgCode || isExporting
                  ? "bg-bg-muted text-secondary border-border-default cursor-not-allowed"
                  : "bg-white dark:bg-bg-base border-border-strong hover:border-blue hover:text-blue"
              )}>
                <Upload size={14} className="rotate-180" /> 
                {isExporting ? 'Exporting...' : t('pages.svgConverter.export.btnExportPng')}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 mt-auto">
        <button disabled={!svgCode} onClick={handleDownloadSVG} className="w-full py-3 bg-blue hover:opacity-90 disabled:bg-bg-muted disabled:text-secondary text-white font-bold rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2">
          <Upload size={16} className="rotate-180" /> {t('pages.svgConverter.export.downloadSvg')}
        </button>
      </div>
    </div>
  )

  return (
    <div className="absolute inset-0 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden w-full">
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

      <div 
        {...getRootProps()}
        className={cn(
          "flex-1 flex flex-col relative bg-white dark:bg-bg-surface overflow-hidden outline-none transition-all",
          isDragActive && "ring-4 ring-blue-500 ring-opacity-50 bg-blue-50 dark:bg-blue-950"
        )}
      >
        {renderTopToolbar()}

        <div className="flex-1 flex overflow-hidden relative">
           {svgCode ? (
             <div className="flex-1 flex w-full h-full">
                {/* SVG Code View */}
                {(viewMode === 'split' || viewMode === 'code') && (
                  <div className={cn("flex flex-col border-r border-border-default bg-[#1e1e1e] text-[#d4d4d4] font-mono text-sm overflow-hidden", viewMode === 'split' ? "w-1/2" : "w-full")}>
                    <div className="flex items-center justify-between px-4 py-2 border-b border-[#2d2d2d] bg-[#252526]">
                      <span className="text-xs font-medium text-white/70">SVG Source</span>
                      <div className="flex gap-2">
                        <button className="text-xs text-white/50 hover:text-white transition-colors flex items-center gap-1">
                          <Code2 size={12} /> {t('pages.svgConverter.code.copy')}
                        </button>
                      </div>
                    </div>
                    <div className="flex-1 w-full h-full bg-[#1e1e1e] overflow-auto custom-scrollbar relative">
                      <Editor
                        value={svgCode}
                        onValueChange={(code) => {
                          setSvgCode(code)
                          // Clear optimization state on edit
                          if (optimizedCode) {
                            setOptimizedCode('')
                          }
                        }}
                        highlight={code => Prism.highlight(code, Prism.languages.markup, 'markup')}
                        padding={16}
                        className="font-mono text-sm min-h-full"
                        style={{
                          fontFamily: '"Fira Code", "JetBrains Mono", monospace',
                          minHeight: '100%',
                          width: '100%'
                        }}
                      />
                    </div>
                  </div>
                )}
                
                {/* Visual Preview View */}
                {(viewMode === 'split' || viewMode === 'preview') && (
                  <div className={cn(
                    "flex-1 flex flex-col items-center justify-center overflow-auto relative p-4 custom-scrollbar",
                    bgMode === 'light' ? "bg-white" : bgMode === 'dark' ? "bg-black" : ""
                  )}
                  style={bgMode === 'grid' ? {
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Cpath fill='%23000' fill-opacity='0.05' d='M0 0h16v16H0z'/%3E%3Cpath fill='%23000' fill-opacity='0.1' d='M0 0h1v16H0zm0 0h16v1H0z'/%3E%3C/svg%3E")`
                  } : {}}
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
      </div>

      {/* Desktop Right Sidebar */}
      <div className="hidden md:flex flex-col w-[260px] lg:w-[320px] shrink-0 bg-white dark:bg-bg-surface border-l border-border-default z-10">
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {renderSidebarContent()}
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden flex flex-col bg-white dark:bg-bg-surface border-t border-border-default shrink-0 z-20">
        {mobileTab !== 'canvas' && (
          <div className="overflow-y-auto custom-scrollbar" style={{ maxHeight: 'calc(60vh - 64px)' }}>
            {mobileTab === 'transform' && (
              <div className="p-4 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-primary mb-4">
                  <Settings size={16} /> {t('pages.svgConverter.transform.title')}
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-secondary">{t('pages.svgConverter.transform.rotate')}</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button disabled={!svgCode} onClick={() => handleTransform('rotate90')} className={cn("py-2 bg-white dark:bg-bg-base border rounded-lg text-xs transition-colors flex items-center justify-center gap-1", !svgCode ? "opacity-50 cursor-not-allowed border-border-default text-secondary" : "border-border-default hover:border-blue hover:text-blue")}><RotateCw size={12}/> 90°</button>
                    <button disabled={!svgCode} onClick={() => handleTransform('rotate180')} className={cn("py-2 bg-white dark:bg-bg-base border rounded-lg text-xs transition-colors flex items-center justify-center gap-1", !svgCode ? "opacity-50 cursor-not-allowed border-border-default text-secondary" : "border-border-default hover:border-blue hover:text-blue")}>180°</button>
                    <button disabled={!svgCode} onClick={() => handleTransform('rotate270')} className={cn("py-2 bg-white dark:bg-bg-base border rounded-lg text-xs transition-colors flex items-center justify-center gap-1", !svgCode ? "opacity-50 cursor-not-allowed border-border-default text-secondary" : "border-border-default hover:border-blue hover:text-blue")}>270°</button>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs text-secondary">{t('pages.svgConverter.transform.flip')}</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button disabled={!svgCode} onClick={() => handleTransform('flipH')} className={cn("py-2 border rounded-lg text-xs transition-colors flex items-center justify-center gap-1", !svgCode ? "opacity-50 cursor-not-allowed border-border-default text-secondary" : "bg-white dark:bg-bg-base border-border-default hover:border-blue hover:text-blue")}><FlipHorizontal size={12}/> {t('pages.svgConverter.transform.flipH')}</button>
                    <button disabled={!svgCode} onClick={() => handleTransform('flipV')} className={cn("py-2 border rounded-lg text-xs transition-colors flex items-center justify-center gap-1", !svgCode ? "opacity-50 cursor-not-allowed border-border-default text-secondary" : "bg-white dark:bg-bg-base border-border-default hover:border-blue hover:text-blue")}><FlipVertical size={12}/> {t('pages.svgConverter.transform.flipV')}</button>
                  </div>
                </div>
              </div>
            )}
            {mobileTab === 'optimize' && (
              <div className="p-4 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-primary mb-4">
                  <CheckCircle size={16} /> {t('pages.svgConverter.optimize.title')}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-secondary">{t('pages.svgConverter.optimize.original')}</span>
                  <span className="text-primary font-mono">{originalSvg.length || svgCode.length} B</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-secondary">{t('pages.svgConverter.optimize.current')}</span>
                  <span className={cn("font-mono font-medium", optimizedCode && originalSvg && optimizedCode.length < originalSvg.length ? "text-green-500" : "text-primary")}>
                    {svgCode.length} B
                    {optimizedCode && originalSvg && optimizedCode.length < originalSvg.length && (
                      <span className="ml-2 text-green-500">
                        (-{((1 - svgCode.length / originalSvg.length) * 100).toFixed(1)}%)
                      </span>
                    )}
                  </span>
                </div>
                
                <div className="pt-4 space-y-3 border-t border-border-default">
                  <label className="text-xs text-secondary">{t('pages.svgConverter.optimize.mode')}</label>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setOptimizeMode('safe')}
                      className={cn(
                        "flex-1 py-1.5 px-3 border rounded-lg text-xs font-medium transition-colors",
                        optimizeMode === 'safe' 
                          ? "bg-blue/10 text-blue border-blue/20" 
                          : "bg-white dark:bg-bg-base border-border-default hover:bg-bg-subtle"
                      )}
                    >
                      Standard
                    </button>
                    <button 
                      onClick={() => setOptimizeMode('aggressive')}
                      className={cn(
                        "flex-1 py-1.5 px-3 border rounded-lg text-xs font-medium transition-colors",
                        optimizeMode === 'aggressive' 
                          ? "bg-blue/10 text-blue border-blue/20" 
                          : "bg-white dark:bg-bg-base border-border-default hover:bg-bg-subtle"
                      )}
                    >
                      Aggressive
                    </button>
                  </div>
                </div>
                
              <button 
                disabled={!svgCode}
                onClick={handleOptimize}
                className={cn(
                  "w-full py-2 rounded-lg text-sm font-bold shadow-sm flex justify-center items-center gap-2 transition-all mt-4",
                  !svgCode 
                    ? "bg-bg-muted text-secondary cursor-not-allowed" 
                    : isOptimizing
                    ? "bg-blue/70 text-white cursor-wait"
                    : "bg-blue hover:opacity-90 text-white"
                )}
              >
                <CheckCircle size={14} /> 
                {isOptimizing ? 'Optimizing...' : t('pages.svgConverter.optimize.btnOptimize')}
              </button>
              </div>
            )}
            {mobileTab === 'export' && (
               <div className="p-4 space-y-4">
                 <div className="flex items-center gap-2 text-sm font-bold text-primary mb-4">
                   <Upload size={16} className="rotate-180" /> {t('pages.svgConverter.export.title')}
                 </div>
                 
                 <div className="space-y-3">
                   <label className="text-xs font-bold text-secondary">{t('pages.svgConverter.export.exportPng')}</label>
                   <div className="flex gap-2">
                     <select value={exportScale} onChange={(e) => setExportScale(Number(e.target.value))} className="flex-1 text-xs p-2 bg-white dark:bg-bg-base border border-border-default rounded-lg outline-none focus:border-blue">
                       <option value={1}>1x</option>
                       <option value={2}>2x</option>
                       <option value={4}>4x</option>
                     </select>
                     <select value={exportBg} onChange={(e) => setExportBg(e.target.value)} className="flex-1 text-xs p-2 bg-white dark:bg-bg-base border border-border-default rounded-lg outline-none focus:border-blue">
                       <option value="transparent">{t('pages.svgConverter.export.bgTransparent')}</option>
                       <option value="white">{t('pages.svgConverter.export.bgWhite')}</option>
                       <option value="black">{t('pages.svgConverter.export.bgBlack')}</option>
                     </select>
                   </div>
                   <button onClick={handleExportPNG} disabled={!svgCode || isExporting} className={cn(
                     "w-full py-2 border rounded-lg text-sm font-medium transition-colors flex justify-center items-center gap-2",
                     !svgCode || isExporting
                       ? "bg-bg-muted text-secondary border-border-default cursor-not-allowed"
                       : "bg-white dark:bg-bg-base border-border-strong hover:border-blue hover:text-blue"
                   )}>
                     <Upload size={14} className="rotate-180" /> 
                     {isExporting ? 'Exporting...' : t('pages.svgConverter.export.btnExportPng')}
                   </button>
                 </div>
                 
                 <div className="pt-4 mt-4 border-t border-border-default">
                   <button disabled={!svgCode} onClick={handleDownloadSVG} className="w-full py-3 bg-blue hover:opacity-90 disabled:bg-bg-muted disabled:text-secondary text-white font-bold rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2">
                     <Upload size={16} className="rotate-180" /> {t('pages.svgConverter.export.downloadSvg')}
                   </button>
                 </div>
               </div>
            )}
          </div>
        )}
        
        <div className="flex items-center p-1 border-t border-border-default bg-bg-subtle shrink-0" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
          {[
            { id: 'canvas', icon: Maximize2 },
            { id: 'transform', icon: Settings },
            { id: 'optimize', icon: CheckCircle },
            { id: 'export', icon: Upload },
          ].map(tab => {
            const Icon = tab.icon
            const isActive = mobileTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setMobileTab(tab.id as MobileTab)}
                className={cn(
                  "flex-1 flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors rounded-md",
                  isActive ? "text-blue bg-white dark:bg-bg-surface shadow-sm" : "text-secondary hover:text-primary"
                )}
              >
                <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              </button>
            )
          })}
        </div>
      </div>

      <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="svgConverter" />

      {/* Icon Library Modal */}
      {showLibrary && (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-4xl max-h-[85vh] bg-[#f8f9fa] dark:bg-bg-base rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between p-4 bg-white dark:bg-bg-surface border-b border-border-default shrink-0">
              <div className="flex items-center gap-2 text-primary font-bold">
                <Grid size={18} /> {t('pages.svgConverter.libraryModal.title')}
              </div>
              <button onClick={() => setShowLibrary(false)} className="p-1.5 text-secondary hover:text-primary rounded-lg hover:bg-bg-subtle transition-colors">
                <X size={18} />
              </button>
            </div>
            
            <div className="p-4 bg-white dark:bg-bg-surface border-b border-border-default shrink-0">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" />
                <input 
                  type="text" 
                  value={librarySearch}
                  onChange={(e) => {
                    setLibrarySearch(e.target.value)
                    setLibraryLimit(30)
                  }}
                  placeholder={t('pages.svgConverter.libraryModal.search')} 
                  className="w-full pl-9 pr-4 py-2.5 bg-bg-subtle border border-border-default rounded-xl text-sm outline-none focus:border-blue transition-colors" 
                />
              </div>
              <div className="text-right text-xs text-secondary mt-2">
                {t('pages.svgConverter.libraryModal.results', { count: POPULAR_ICONS.filter(name => name.includes(librarySearch.toLowerCase())).length })}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
                {POPULAR_ICONS
                  .filter(name => name.includes(librarySearch.toLowerCase()))
                  .slice(0, libraryLimit)
                  .map(name => (
                  <button
                    key={name}
                    onClick={() => handleLoadPreset(name)}
                    className="flex flex-col items-center justify-center gap-2 aspect-square rounded-xl bg-white dark:bg-bg-surface border border-border-default hover:border-blue hover:text-blue text-primary transition-all group shadow-sm hover:shadow-md"
                  >
                    <img src={`/icons/svg/${name}.svg`} alt={name} className="w-6 h-6 opacity-80 group-hover:opacity-100 transition-opacity" style={{ filter: 'var(--tw-invert, invert(0))' }} />
                    <span className="text-[10px] text-secondary group-hover:text-blue text-center px-1 truncate w-full">{name}</span>
                  </button>
                ))}
              </div>
              
              {POPULAR_ICONS.filter(name => name.includes(librarySearch.toLowerCase())).length > libraryLimit && (
                <div className="py-8 flex justify-center">
                  <button 
                    onClick={() => setLibraryLimit(l => l + 30)}
                    className="px-6 py-2 bg-white dark:bg-bg-surface border border-border-default rounded-full text-sm font-bold text-primary hover:text-blue hover:border-blue shadow-sm transition-all"
                  >
                    {t('pages.svgConverter.libraryModal.loadMore')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* URL Input Modal */}
      {showUrlPrompt && (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white dark:bg-bg-surface rounded-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-border-default">
              <div className="flex items-center gap-2 text-primary font-bold">
                <LinkIcon size={18} /> {t('pages.svgConverter.urlModal.title')}
              </div>
              <button onClick={() => setShowUrlPrompt(false)} className="p-1.5 text-secondary hover:text-primary rounded-lg hover:bg-bg-subtle transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-secondary">
                {t('pages.svgConverter.urlModal.desc')}
              </p>
              <input
                type="text"
                autoFocus
                placeholder={t('pages.svgConverter.urlModal.placeholder')}
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleLoadFromURL() }}
                className="w-full px-4 py-3 bg-bg-subtle border border-border-default rounded-xl text-sm outline-none focus:border-blue focus:ring-2 focus:ring-blue/20 transition-all"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setShowUrlPrompt(false)} className="px-5 py-2 text-sm font-medium text-secondary hover:bg-bg-subtle rounded-xl transition-colors">
                  {t('pages.svgConverter.urlModal.cancel')}
                </button>
                <button 
                  onClick={handleLoadFromURL} 
                  disabled={!urlInput || isLoading}
                  className={cn(
                    "px-5 py-2 text-sm font-bold rounded-xl transition-colors shadow-sm",
                    !urlInput || isLoading
                      ? "bg-blue/50 text-white cursor-not-allowed"
                      : "bg-blue hover:opacity-90 text-white"
                  )}
                >
                  {isLoading ? 'Loading...' : t('pages.svgConverter.urlModal.load')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
