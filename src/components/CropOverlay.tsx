import { useState, useRef, useCallback, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { X, Check } from "lucide-react"

export interface CropRect { x: number; y: number; w: number; h: number }

interface CropOverlayProps {
  containerRef: React.RefObject<HTMLDivElement | null>
  aspectRatio?: number   // w/h, 0 = free
  initial?: CropRect
  onChange?: (rect: CropRect) => void
  onConfirm: (rect: CropRect) => void
  onCancel: () => void
}

type DragMode = 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'e' | 'w' | 'move' | null

export function CropOverlay({ containerRef, aspectRatio, initial, onChange, onConfirm, onCancel }: CropOverlayProps) {
  const { t } = useTranslation()
  const [rect, setRect] = useState<CropRect>(initial || { x: 10, y: 10, w: 80, h: 80 })
  const [dragMode, setDragMode] = useState<DragMode>(null)
  const dragStart = useRef({ x: 0, y: 0, rect: { x: 0, y: 0, w: 0, h: 0 } })

  const clamp = useCallback((r: CropRect, ratio?: number) => {
    let { x, y, w, h } = r
    if (x < 0) { w += x; x = 0 }
    if (y < 0) { h += y; y = 0 }
    if (x + w > 100) w = 100 - x
    if (y + h > 100) h = 100 - y
    if (w < 5) w = 5
    if (h < 5) h = 5
    if (ratio && ratio > 0) {
      const containerW = containerRef.current?.clientWidth
      const containerH = containerRef.current?.clientHeight
      // Bail if container hasn't been laid out yet
      if (!containerW || !containerH) return { x, y, w, h }
      const pxW = (w / 100) * containerW
      const pxH = (h / 100) * containerH
      const targetRatio = ratio
      const cx = x + w / 2
      const cy = y + h / 2
      if (pxW / pxH > targetRatio) { w = (pxH * targetRatio / containerW) * 100 }
      else { h = (pxW / targetRatio / containerH) * 100 }
      x = cx - w / 2
      y = cy - h / 2
      if (x < 0) x = 0
      if (y < 0) y = 0
      if (x + w > 100) x = 100 - w
      if (y + h > 100) y = 100 - h
    }
    return { x, y, w, h }
  }, [containerRef])

  // Snap crop box to new aspect ratio — deferred to ensure container has been laid out
  useEffect(() => {
    if (!aspectRatio || aspectRatio <= 0) return
    const raf = requestAnimationFrame(() => {
      setRect(prev => clamp(prev, aspectRatio))
    })
    return () => cancelAnimationFrame(raf)
  }, [aspectRatio, clamp])

  const startDrag = useCallback((mode: DragMode, e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault(); e.stopPropagation()
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY
    dragStart.current = { x: clientX, y: clientY, rect: { ...rect } }
    setDragMode(mode)
  }, [rect])

  useEffect(() => {
    if (!dragMode) return
    const container = containerRef.current
    if (!container) return
    const cw = container.clientWidth, ch = container.clientHeight
    const ratio = aspectRatio || 0

    const move = (clientX: number, clientY: number) => {
      const dx = ((clientX - dragStart.current.x) / cw) * 100
      const dy = ((clientY - dragStart.current.y) / ch) * 100
      const r = dragStart.current.rect
      let newRect = { ...r }

      if (dragMode === 'move') {
        newRect.x = r.x + dx; newRect.y = r.y + dy
      } else {
        if (dragMode.includes('e')) { newRect.w = r.w + dx }
        if (dragMode.includes('w')) { newRect.x = r.x + dx; newRect.w = r.w - dx }
        if (dragMode.includes('s')) { newRect.h = r.h + dy }
        if (dragMode.includes('n')) { newRect.y = r.y + dy; newRect.h = r.h - dy }
      }
      newRect = clamp(newRect, ratio)
      setRect(newRect)
      onChange?.(newRect)
    }

    const up = () => setDragMode(null)

    const onMouseMove = (e: MouseEvent) => move(e.clientX, e.clientY)
    const onTouchMove = (e: TouchEvent) => { e.preventDefault(); move(e.touches[0].clientX, e.touches[0].clientY) }
    const onMouseUp = () => up()

    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
    document.addEventListener('touchmove', onTouchMove, { passive: false })
    document.addEventListener('touchend', onMouseUp)
    return () => {
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
      document.removeEventListener('touchmove', onTouchMove)
      document.removeEventListener('touchend', onMouseUp)
    }
  }, [dragMode, clamp, containerRef, aspectRatio, onChange])

  return (
    <div className="absolute inset-0 z-30 select-none" onContextMenu={e => e.preventDefault()}>
      {/* Dark overlay outside crop area */}
      <div className="absolute inset-0 bg-black/50" style={{
        clipPath: `polygon(0% 0%, 0% 100%, ${rect.x}% 100%, ${rect.x}% ${rect.y}%, ${rect.x + rect.w}% ${rect.y}%, ${rect.x + rect.w}% ${rect.y + rect.h}%, ${rect.x}% ${rect.y + rect.h}%, ${rect.x}% 100%, 100% 100%, 100% 0%)`
      }} />
      {/* Crop border */}
      <div className="absolute border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.5)]" style={{
        left: `${rect.x}%`, top: `${rect.y}%`, width: `${rect.w}%`, height: `${rect.h}%`,
        boxShadow: '0 0 0 9999px rgba(0,0,0,0.5)'
      }}>
        {/* Rule of thirds guides */}
        <div className="absolute inset-0">
          <div className="absolute left-1/3 right-1/3 top-0 bottom-0 border-x border-white/30" />
          <div className="absolute top-1/3 bottom-1/3 left-0 right-0 border-y border-white/30" />
        </div>
        {/* Corner handles */}
        {(['nw','ne','sw','se'] as const).map(pos => (
          <div key={pos} className="absolute w-3 h-3 bg-white border-2 border-blue rounded-sm shadow cursor-nwse-resize"
            style={{
              left: pos.includes('w') ? -6 : undefined, right: pos.includes('e') ? -6 : undefined,
              top: pos.includes('n') ? -6 : undefined, bottom: pos.includes('s') ? -6 : undefined,
              cursor: pos === 'nw' || pos === 'se' ? 'nwse-resize' : 'nesw-resize'
            }}
            onMouseDown={e => startDrag(pos, e)} onTouchStart={e => startDrag(pos, e)}
          />
        ))}
        {/* Edge handles */}
        {(['n','s','e','w'] as const).map(pos => (
          <div key={pos} className="absolute bg-white/80 rounded"
            style={{
              left: pos === 'w' ? -2 : pos === 'e' ? undefined : '50%', right: pos === 'e' ? -2 : undefined,
              top: pos === 'n' ? -2 : pos === 's' ? undefined : '50%', bottom: pos === 's' ? -2 : undefined,
              width: pos === 'n' || pos === 's' ? 40 : 6, height: pos === 'e' || pos === 'w' ? 40 : 6,
              transform: (pos === 'n' || pos === 's') ? 'translateX(-50%)' : (pos === 'e' || pos === 'w') ? 'translateY(-50%)' : undefined,
              cursor: pos === 'n' || pos === 's' ? 'ns-resize' : 'ew-resize'
            }}
            onMouseDown={e => startDrag(pos, e)} onTouchStart={e => startDrag(pos, e)}
          />
        ))}
      </div>
      {/* Inside area: draggable */}
      <div className="absolute cursor-move" style={{ left: `${rect.x}%`, top: `${rect.y}%`, width: `${rect.w}%`, height: `${rect.h}%` }}
        onMouseDown={e => startDrag('move', e)} onTouchStart={e => startDrag('move', e)} />

      {/* Action buttons */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3 z-40">
        <button onClick={onCancel} className="px-4 py-2 bg-white dark:bg-bg-surface text-secondary rounded-lg shadow-lg text-sm font-medium flex items-center gap-1.5 hover:text-red transition-colors">
          <X size={14} /> {t('pages.compress.reset', 'Cancel')}
        </button>
        <button onClick={() => onConfirm(rect)} className="px-4 py-2 bg-blue text-white rounded-lg shadow-lg text-sm font-semibold flex items-center gap-1.5 hover:opacity-90 transition-all">
          <Check size={14} /> {t('pages.transform.crop', 'Apply')}
        </button>
      </div>
    </div>
  )
}
