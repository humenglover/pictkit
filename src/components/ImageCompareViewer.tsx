import { useState, useRef, useCallback, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Maximize, Minimize, ArrowRight, Settings2, X, ZoomIn, ZoomOut } from "lucide-react"
import { cn } from "@/utils"

interface ImageCompareViewerProps {
  /** 左侧图片 URL（原始） */
  originalUrl?: string
  /** 右侧图片 URL（处理后） */
  processedUrl?: string
  /** 左侧标签，默认 "Original" */
  originalLabel?: string
  originalSize?: string
  processedLabel?: string
  processedSize?: string
  fileName?: string
  fileExtension?: string
  dimensions?: string
  fileSize?: string
  isSelected?: boolean
  className?: string
  onReplace?: () => void
  onDownload?: () => void
}

const ZOOM_STEP = 0.2
const ZOOM_MIN = 0.2
const ZOOM_MAX = 5

export function ImageCompareViewer({
  originalUrl,
  processedUrl,
  originalLabel = "Original",
  originalSize,
  processedLabel = "Processed",
  processedSize,
  fileName,
  fileExtension,
  dimensions,
  fileSize,
  isSelected,
  className,
  onReplace: _onReplace,
  onDownload: _onDownload,
}: ImageCompareViewerProps) {
  const { t } = useTranslation()
  // ── 分隔线位置 (0~1)
  const [sliderPos, setSliderPos] = useState(0.5)
  const isDragging = useRef(false)
  const containerRef = useRef<HTMLDivElement>(null)

  // ── 缩放 & 平移
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const isPanning = useRef(false)
  const panStart = useRef({ x: 0, y: 0, ox: 0, oy: 0 })

  // ── 全屏
  const [isFullscreen, setIsFullscreen] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)

  // ── 模式与详情
  const [viewMode, setViewMode] = useState<'compare' | 'original'>('compare')
  const [showInfo, setShowInfo] = useState(false)

  // ────────────────────────────────────────────────
  // 分隔线拖拽
  // ────────────────────────────────────────────────
  const onSliderMouseDown = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if ('touches' in e) {
      document.body.style.overflow = 'hidden' // prevent scrolling while dragging
    } else {
      e.preventDefault()
    }
    isDragging.current = true
  }, [])

  const onMouseMove = useCallback((e: MouseEvent | TouchEvent) => {
    if (isDragging.current && containerRef.current) {
      if (e.cancelable) e.preventDefault() // prevent scroll on touchmove
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
      const rect = containerRef.current.getBoundingClientRect()
      const pos = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
      setSliderPos(pos)
      return
    }
    if (isPanning.current) {
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY
      const dx = clientX - panStart.current.x
      const dy = clientY - panStart.current.y
      setOffset({ x: panStart.current.ox + dx, y: panStart.current.oy + dy })
    }
  }, [])

  const onMouseUp = useCallback(() => {
    isDragging.current = false
    isPanning.current = false
    document.body.style.overflow = ''
  }, [])

  useEffect(() => {
    window.addEventListener("mousemove", onMouseMove)
    window.addEventListener("mouseup", onMouseUp)
    window.addEventListener("touchmove", onMouseMove, { passive: false })
    window.addEventListener("touchend", onMouseUp)
    window.addEventListener("touchcancel", onMouseUp)
    return () => {
      window.removeEventListener("mousemove", onMouseMove)
      window.removeEventListener("mouseup", onMouseUp)
      window.removeEventListener("touchmove", onMouseMove)
      window.removeEventListener("touchend", onMouseUp)
      window.removeEventListener("touchcancel", onMouseUp)
    }
  }, [onMouseMove, onMouseUp])

  // ────────────────────────────────────────────────
  // 缩放
  // ────────────────────────────────────────────────
  const zoomIn = () => setScale(s => Math.min(ZOOM_MAX, parseFloat((s + ZOOM_STEP).toFixed(2))))
  const zoomOut = () => setScale(s => Math.max(ZOOM_MIN, parseFloat((s - ZOOM_STEP).toFixed(2))))
  const fitView = () => { setScale(1); setOffset({ x: 0, y: 0 }) }

  // 滚轮缩放（native listener，passive:false 才能 preventDefault 阻止页面滚动）
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const handler = (e: WheelEvent) => {
      // Allow standard scroll unless Ctrl/Cmd is pressed
      if (!e.ctrlKey && !e.metaKey) return
      
      e.preventDefault()
      e.stopPropagation()
      const delta = e.deltaY > 0 ? -ZOOM_STEP : ZOOM_STEP
      setScale(s => Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, parseFloat((s + delta).toFixed(2)))))
    }
    el.addEventListener("wheel", handler, { passive: false })
    return () => el.removeEventListener("wheel", handler)
  }, [])

  // 平移（中键/Space+拖拽，这里用右键）
  const onImgMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1 || e.button === 2) {
      e.preventDefault()
      isPanning.current = true
      panStart.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y }
    }
  }

  // ────────────────────────────────────────────────
  // 全屏
  // ────────────────────────────────────────────────
  const toggleFullscreen = async () => {
    if (!document.fullscreenElement && wrapperRef.current) {
      await wrapperRef.current.requestFullscreen()
      setIsFullscreen(true)
    } else {
      await document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener("fullscreenchange", handler)
    return () => document.removeEventListener("fullscreenchange", handler)
  }, [])

  // ────────────────────────────────────────────────
  // 渲染
  // ────────────────────────────────────────────────
  return (
    <div
      ref={wrapperRef}
      className={cn("flex flex-col bg-white dark:bg-bg-surface min-h-0 relative", className, isFullscreen && "fixed inset-0 z-[9999]")}
    >
      {/* 顶部文件信息栏 */}
      {(fileName || dimensions) && (
        <div className="px-3 md:px-4 py-2.5 border-b border-border-default flex flex-wrap items-center justify-between shrink-0 bg-white dark:bg-bg-surface gap-3">
          <div className="flex flex-col min-w-0 shrink-0 max-w-[60%]">
            <div className="flex items-center gap-1.5 md:gap-2 min-w-0">
              <span className="text-sm font-semibold text-primary truncate">{fileName}</span>
              {fileExtension && (
                <span className="px-1.5 py-0.5 bg-bg-muted rounded text-[10px] font-bold uppercase text-secondary shrink-0">
                  {fileExtension}
                </span>
              )}
              {isSelected && <span className="hidden sm:inline-flex px-1.5 py-0.5 bg-blue-muted rounded text-[10px] font-semibold text-blue shrink-0">Selected</span>}
            </div>
            <div className="flex items-center gap-2 mt-0.5 min-w-0 text-xs text-secondary">
              {dimensions && <span className="shrink-0">{dimensions}</span>}
              {dimensions && fileSize && <span className="text-border-strong shrink-0">|</span>}
              {fileSize && <span className="shrink-0">{fileSize}</span>}
              {isSelected && <span className="sm:hidden px-1.5 py-0 bg-blue-muted rounded text-[10px] font-semibold text-blue shrink-0 ml-1">Selected</span>}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 ml-auto">
            <button 
              onClick={() => setViewMode(m => m === 'compare' ? 'original' : 'compare')}
              className={cn(
                "flex justify-center items-center gap-1.5 px-2.5 py-1.5 border rounded-md text-xs font-medium transition-colors",
                viewMode === 'compare' ? "border-border-default text-secondary hover:text-primary hover:bg-bg-muted" : "border-blue text-blue bg-blue-muted/30"
              )}
            >
              <ArrowRight size={13} className={viewMode === 'compare' ? "rotate-90" : ""} /> 
              {viewMode === 'compare' ? t('pages.compress.compare') : t('pages.compress.original')}
            </button>
            <button 
              onClick={() => setShowInfo(true)}
              className="flex justify-center items-center gap-1.5 px-2.5 py-1.5 border border-border-default rounded-md text-xs font-medium text-secondary hover:text-primary hover:bg-bg-muted transition-colors"
            >
              <Settings2 size={13} /> {t('pages.compress.imageDetails')}
            </button>
          </div>
        </div>
      )}

      {/* 标签行 */}
      <div className="flex justify-between items-center px-4 py-1.5 bg-bg-subtle/60 border-b border-border-default shrink-0 select-none">
        <span className="text-xs font-medium text-secondary">
          {originalLabel}
          {originalSize && <span className="text-blue font-semibold ml-1.5">{originalSize}</span>}
        </span>
        <span className="text-xs font-medium text-secondary">
          {processedLabel}
          {processedSize && <span className="text-green font-semibold ml-1.5">{processedSize}</span>}
        </span>
      </div>

      {/* 对比区 */}
      <div
        ref={containerRef}
        className="flex-1 relative bg-[#E5E7EB] dark:bg-black/20 overflow-hidden select-none"
        onContextMenu={e => e.preventDefault()}
      >
        {/* 图片层（缩放 & 平移） */}
        <div
          className={cn("absolute inset-0", !originalUrl && "opacity-50 pointer-events-none grayscale")}
          style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`, transformOrigin: "center center", transition: isDragging.current ? "none" : "transform 0.05s" }}
          onMouseDown={originalUrl ? onImgMouseDown : undefined}
        >
          {/* 左侧（原始） */}
          <div
            className="absolute inset-0 overflow-hidden bg-bg-muted"
            style={{ clipPath: viewMode === 'compare' ? `inset(0 ${(1 - sliderPos) * 100}% 0 0)` : 'none' }}
          >
            {originalUrl && <img src={originalUrl} className="absolute inset-0 w-full h-full object-contain" draggable={false} />}
          </div>

          {/* 右侧（处理后） */}
          {viewMode === 'compare' && (
            <div
              className="absolute inset-0 overflow-hidden bg-bg-subtle"
              style={{ clipPath: `inset(0 0 0 ${sliderPos * 100}%)` }}
            >
              {processedUrl && <img src={processedUrl} className="absolute inset-0 w-full h-full object-contain" draggable={false} />}
            </div>
          )}
        </div>

        {/* 缺省提示文本 */}
        {!originalUrl && (
          <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
             <span className="text-primary text-sm font-medium px-5 py-2.5 bg-bg-surface rounded-full shadow-sm border border-border-default">
               {t('pages.compress.uploadToPreview')}
             </span>
          </div>
        )}

        {/* 分隔线 */}
        {originalUrl && viewMode === 'compare' && (
        <div
          className="absolute top-0 bottom-0 z-10 flex items-center justify-center group touch-none"
          style={{ left: `${sliderPos * 100}%`, transform: "translateX(-50%)", cursor: "ew-resize", padding: '0 20px' }}
          onMouseDown={onSliderMouseDown}
          onTouchStart={onSliderMouseDown}
        >
          {/* 竖线 */}
          <div className="absolute inset-y-0 w-0.5 bg-white shadow-md" style={{ left: "50%", transform: "translateX(-50%)" }} />
          {/* 拖拽圆钮 */}
          <div className="relative w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center z-10 transition-transform group-hover:scale-110 active:scale-95">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M4 7H1M10 7H13M4 7L6 5M4 7L6 9M10 7L8 5M10 7L8 9" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        </div>
        )}
      </div>

      {/* 工具栏 */}
      <div className="px-4 py-2.5 border-t border-border-default flex items-center justify-between shrink-0 bg-bg-base">
        {/* 缩放控件 */}
        <div className="flex items-center gap-1 bg-white dark:bg-bg-surface border border-border-default rounded-lg overflow-hidden px-1 py-1 shadow-sm">
          <button onClick={zoomOut} className="p-1 text-secondary hover:text-primary rounded transition-colors" title={t('pages.compress.zoomOut')}>
            <ZoomOut size={15} />
          </button>
          <span className="px-2 text-xs font-mono font-semibold text-blue min-w-[3rem] text-center">
            {Math.round(scale * 100)}%
          </span>
          <button onClick={zoomIn} className="p-1 text-secondary hover:text-primary rounded transition-colors" title={t('pages.compress.zoomIn')}>
            <ZoomIn size={15} />
          </button>
          <div className="w-px h-4 bg-border-default mx-0.5" />
          <button onClick={fitView} className="px-2 text-xs font-medium text-secondary hover:text-primary rounded transition-colors">
            {t('pages.compress.fit')}
          </button>
          <button onClick={() => setScale(1)} className="p-1 text-secondary hover:text-primary border-l border-border-default ml-0.5 pl-1.5 rounded transition-colors" title={t('pages.compress.reset')}>
            <Maximize size={13} />
          </button>
        </div>

        {/* 全屏按钮 */}
        <button
          onClick={toggleFullscreen}
          className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-bg-surface border border-border-default rounded-lg shadow-sm text-xs font-medium text-secondary hover:text-primary transition-colors"
        >
          {isFullscreen ? <Minimize size={13} /> : <Maximize size={13} />}
          {isFullscreen ? t('pages.compress.exitFullscreen') : t('pages.compress.fullscreen')}
        </button>
      </div>

      {/* 信息弹窗 (Info) */}
      {showInfo && (
        <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-bg-surface w-full max-w-sm rounded-xl shadow-xl flex flex-col overflow-hidden border border-border-default">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border-default bg-bg-base">
              <span className="font-semibold text-primary">{t('pages.compress.imageDetails')}</span>
              <button onClick={() => setShowInfo(false)} className="text-secondary hover:text-red transition-colors"><X size={16} /></button>
            </div>
            <div className="p-4 flex flex-col gap-3 overflow-y-auto max-h-[60vh]">
              <div className="grid grid-cols-2 gap-x-2 gap-y-3 text-sm">
                <span className="text-secondary">{t('pages.compress.fileName')}</span>
                <span className="text-primary font-medium text-right truncate" title={fileName}>{fileName}</span>
                <span className="text-secondary">{t('pages.compress.fileType')}</span>
                <span className="text-primary font-medium text-right uppercase">{fileExtension}</span>
                <span className="text-secondary">{t('pages.compress.dimensions')}</span>
                <span className="text-primary font-medium text-right">{dimensions}</span>
                <span className="text-secondary">{t('pages.compress.size')}</span>
                <span className="text-primary font-medium text-right">{originalSize}</span>
              </div>
              <div className="mt-3 pt-4 border-t border-border-default">
                <span className="text-xs font-bold text-secondary uppercase mb-2 block">{t('pages.compress.exifData')}</span>
                <div className="bg-bg-muted rounded-lg p-3 text-xs text-secondary font-mono flex flex-col gap-1.5">
                  <div className="flex justify-between"><span>{t('pages.compress.cameraModel')}:</span> <span className="text-primary">{t('pages.compress.unknown')}</span></div>
                  <div className="flex justify-between"><span>{t('pages.compress.focalLength')}:</span> <span className="text-primary">{t('pages.compress.unknown')}</span></div>
                  <div className="flex justify-between"><span>{t('pages.compress.aperture')}:</span> <span className="text-primary">{t('pages.compress.notAvailable')}</span></div>
                  <div className="flex justify-between"><span>{t('pages.compress.exposureTime')}:</span> <span className="text-primary">{t('pages.compress.notAvailable')}</span></div>
                  <div className="flex justify-between"><span>{t('pages.compress.iso')}:</span> <span className="text-primary">{t('pages.compress.notAvailable')}</span></div>
                  <div className="flex justify-between"><span>{t('pages.compress.dateTaken')}:</span> <span className="text-primary">{t('pages.compress.notAvailable')}</span></div>
                  <span className="mt-3 text-[10px] text-tertiary italic text-center">{t('pages.compress.exifNotice')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
