import { useState, useRef, useEffect } from "react"
import { ZoomIn, ZoomOut, Maximize } from "lucide-react"

interface Props {
  originalUrl: string; processedUrl: string
  originalLabel?: string; processedLabel?: string
  fileName?: string; fileSize?: string; dimensions?: string
  className?: string
}

export function BeforeAfterSlider({ originalUrl, processedUrl, originalLabel, processedLabel, fileName, fileSize, dimensions, className }: Props) {
  const [pos, setPos] = useState(0.5); const [dragging, setDragging] = useState(false)
  const [zoom, setZoom] = useState(1)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!dragging) return
    const move = (e: MouseEvent | TouchEvent) => {
      if (!containerRef.current) return
      const r = containerRef.current.getBoundingClientRect()
      const x = 'touches' in e ? e.touches[0].clientX : e.clientX
      setPos(Math.max(0, Math.min(1, (x - r.left) / r.width)))
    }
    const up = () => setDragging(false)
    document.addEventListener('mousemove', move); document.addEventListener('mouseup', up)
    document.addEventListener('touchmove', move, { passive: false }); document.addEventListener('touchend', up)
    return () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); document.removeEventListener('touchmove', move); document.removeEventListener('touchend', up) }
  }, [dragging])

  return (
    <div ref={containerRef} className={`flex flex-col min-h-0 bg-white dark:bg-black/20 flex-1 relative overflow-hidden select-none ${className || ''}`}>
      <div className="absolute top-3 right-3 z-20 flex items-center gap-1 bg-white/90 dark:bg-bg-surface/90 backdrop-blur rounded-lg shadow-sm border border-border-default px-1.5 py-1">
        <button onClick={() => setZoom(z => Math.max(0.25, +(z - 0.25).toFixed(2)))} className="p-1 text-secondary hover:text-primary rounded"><ZoomOut size={14} /></button>
        <span className="text-[10px] font-mono font-semibold text-primary w-10 text-center">{Math.round(zoom*100)}%</span>
        <button onClick={() => setZoom(z => Math.min(5, +(z + 0.25).toFixed(2)))} className="p-1 text-secondary hover:text-primary rounded"><ZoomIn size={14} /></button>
        <button onClick={() => setZoom(1)} className="p-1 text-secondary hover:text-primary border-l border-border-default ml-0.5 pl-1.5"><Maximize size={13} /></button>
      </div>
      <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
        <span className="px-2 py-1 text-[11px] bg-white/90 dark:bg-bg-surface/90 backdrop-blur rounded-md shadow-sm border border-border-default font-medium text-secondary">{originalLabel || 'Original'}</span>
        <span className="px-2 py-1 text-[11px] bg-white/90 dark:bg-bg-surface/90 backdrop-blur rounded-md shadow-sm border border-border-default font-medium text-blue">{processedLabel || 'Processed'}</span>
      </div>
      <div className="flex-1 flex items-center justify-center min-h-[300px] p-4" style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}>
        <div className="relative max-w-full max-h-full">
          <img src={originalUrl} className="max-w-full max-h-[65vh] object-contain" alt="" draggable={false} />
          <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${(1-pos)*100}% 0 0)` }}>
            <img src={processedUrl} className="max-w-full max-h-[65vh] object-contain absolute inset-0" alt="" draggable={false} />
          </div>
          <div className="absolute top-0 bottom-0 z-10 flex items-center cursor-ew-resize" style={{ left: `${pos*100}%`, transform: 'translateX(-50%)' }}
            onMouseDown={() => setDragging(true)} onTouchStart={() => setDragging(true)}>
            <div className="w-0.5 h-full bg-white shadow-lg" />
            <div className="absolute w-8 h-8 bg-white rounded-full shadow-xl flex items-center justify-center -ml-4 border-2 border-blue/20">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M4 7H1M10 7H13M4 7L6 5M4 7L6 9M10 7L8 5M10 7L8 9" stroke="#3b82f6" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
          </div>
        </div>
      </div>
      {(fileName || dimensions) && (
        <div className="absolute bottom-3 left-3 z-20 text-[10px] px-2 py-1 bg-white/80 dark:bg-black/50 backdrop-blur rounded text-secondary">
          {fileName} {dimensions && `· ${dimensions}`} {fileSize && `· ${fileSize}`}
        </div>
      )}
    </div>
  )
}
