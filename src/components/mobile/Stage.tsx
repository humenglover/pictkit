'use client'
import { useLayoutEffect, useRef, useState, type PointerEvent as Touch } from 'react'
import ReactCrop from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import { Scan, Move } from 'lucide-react'
import { useDirectory } from '../layout/ToolContext'
import { defaults, extent, full, render, type Edits, type Picture, type Panel } from './photo'

type Point = { x: number; y: number }
const base = { x: 0, y: 0, z: 1 }
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
const clamp = (n: number, max: number) => Math.max(-max, Math.min(max, n))
export default function Stage({
  edit,
  pic,
  panel,
  compare,
  update,
  end,
  expanded,
  toggle,
}: {
  edit: Edits
  pic: Picture
  panel: Panel
  compare: boolean
  update: (change: Partial<Edits>, merge?: string) => void
  end: () => void
  expanded: boolean
  toggle: () => void
}) {
  const zh = useDirectory().lang === 'zh'
  const ref = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null)
  const [bounds, setBounds] = useState({ width: 1, height: 1 })
  const [view, set] = useState(base)
  const pointers = useRef(new Map<number, Point>()).current
  const tap = useRef({ time: 0, pos: { x: 0, y: 0 } }),
    start = useRef<Point | null>(null)
  const crop = panel === 'crop' && expanded && !compare
  const text = !!edit.caption && panel === 'text' && expanded && !compare
  const state = compare ? defaults : crop ? { ...edit, crop: full, border: 0, radius: 0, caption: '' } : edit
  const { w, h } = extent(pic.image, state)
  const fit = Math.min((bounds.width - 24) / w, (bounds.height - 22) / h)
  const width = Math.max(1, Math.floor(w * fit)),
    height = Math.max(1, Math.floor(h * fit))
  useLayoutEffect(() => {
    const node = ref.current!
    const watch = new ResizeObserver(([entry]) =>
      setBounds({ width: entry.contentRect.width, height: entry.contentRect.height }),
    )
    watch.observe(node)
    return () => watch.disconnect()
  }, [])
  useLayoutEffect(() => {
    set(base)
    pointers.clear()
  }, [crop, panel, pointers])
  useLayoutEffect(() => {
    const target = canvas.current!
    const id = requestAnimationFrame(() =>
      render(target, pic.image, state, Math.min(1, Math.min(1500, Math.max(880, width * 2)) / Math.max(w, h))),
    )
    return () => cancelAnimationFrame(id)
  }, [edit, pic, compare, crop, width, w, h])
  function pan(z: number, x: number, y: number) {
    const zoom = Math.max(1, Math.min(6, z))
    set({ z: zoom, x: clamp(x, (width * (zoom - 1)) / 2), y: clamp(y, (height * (zoom - 1)) / 2) })
  }
  function down(e: Touch<HTMLDivElement>) {
    if (crop || compare || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const pos = { x: e.clientX, y: e.clientY }
    pointers.set(e.pointerId, pos)
    start.current = pointers.size === 1 ? pos : null
  }
  function move(e: Touch<HTMLDivElement>) {
    const last = pointers.get(e.pointerId)
    if (!last || compare) return
    const pos = { x: e.clientX, y: e.clientY }
    const other = Array.from(pointers.entries()).find(([id]) => id !== e.pointerId)?.[1]
    pointers.set(e.pointerId, pos)
    if (other) {
      const k = distance(other, pos) / Math.max(1, distance(other, last))
      const r = e.currentTarget.getBoundingClientRect()
      const x = (other.x + last.x - r.left - r.right) / 2,
        y = (other.y + last.y - r.top - r.bottom) / 2
      pan(view.z * k, x + (view.x - x) * k + (pos.x - last.x) / 2, y + (view.y - y) * k + (pos.y - last.y) / 2)
    } else if (text) {
      const r = canvas.current!.getBoundingClientRect()
      update(
        {
          x: Math.max(0, Math.min(100, ((pos.x - r.left) * 100) / r.width)),
          y: Math.max(0, Math.min(100, ((pos.y - r.top) * 100) / r.height)),
        },
        'position',
      )
    } else if (view.z > 1) pan(view.z, view.x + pos.x - last.x, view.y + pos.y - last.y)
  }
  function up(e: Touch<HTMLDivElement>) {
    if (!pointers.delete(e.pointerId)) return
    if (!pointers.size) end()
    const pos = { x: e.clientX, y: e.clientY }
    if (!start.current || distance(start.current, pos) > 6 || e.type === 'pointercancel') return
    if (text) {
      const r = canvas.current!.getBoundingClientRect()
      if (pos.x >= r.left && pos.x <= r.right && pos.y >= r.top && pos.y <= r.bottom)
        update({ x: ((pos.x - r.left) * 100) / r.width, y: ((pos.y - r.top) * 100) / r.height })
    } else if (Date.now() - tap.current.time < 310 && distance(pos, tap.current.pos) < 36) {
      const r = e.currentTarget.getBoundingClientRect()
      if (view.z === 1) toggle()
      if (view.z > 1) set(base)
      else pan(2.5, (r.left + r.width / 2 - pos.x) * 1.5, (r.top + r.height / 2 - pos.y) * 1.5)
      tap.current.time = 0
    } else {
      tap.current = { time: Date.now(), pos }
      if (view.z === 1) toggle()
    }
  }
  const photo = <canvas ref={canvas} style={{ width, height }} aria-label={zh ? '图片预览' : 'Photo preview'} />
  return (
    <div ref={ref} className="m-stage">
      <div
        className="m-surface"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        {crop ? (
          <ReactCrop
            crop={{ ...edit.crop, unit: '%' }}
            onChange={(_, c) => {
              if (c.width && c.height)
                update({ crop: { x: c.x, y: c.y, width: c.width, height: c.height } }, 'crop')
            }}
            onComplete={end}
            aspect={edit.aspect || undefined}
            minWidth={Math.min(38, width / 5)}
            minHeight={Math.min(38, height / 5)}
            keepSelection
            ruleOfThirds
          >
            {photo}
          </ReactCrop>
        ) : (
          <div
            style={{
              transform: compare
                ? 'none'
                : 'translate(' + view.x + 'px,' + view.y + 'px) scale(' + view.z + ')',
            }}
          >
            {photo}
          </div>
        )}
      </div>
      {compare ? (
        <span className="m-hint">{zh ? '原图' : 'Original'}</span>
      ) : view.z > 1 ? (
        <button className="m-hint" onClick={() => set(base)}>
          <Scan size={15} />
          {Math.round(view.z * 100)}%
        </button>
      ) : (
        text && (
          <span className="m-hint">
            <Move size={15} />
            {zh ? '拖动文字' : 'Drag text'}
          </span>
        )
      )}
    </div>
  )
}
