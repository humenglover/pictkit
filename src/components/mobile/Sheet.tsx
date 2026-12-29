'use client'
import { useDirectory } from '../layout/ToolContext'
import { useEffect, useRef, type ReactNode } from 'react'

// One history entry per layer keeps Android Back inside the current task.
export function Sheet({
  title,
  close,
  full = false,
  children,
}: {
  title: string
  close: () => void
  full?: boolean
  children: ReactNode
}) {
  const { lang } = useDirectory()
  const ref = useRef<HTMLDialogElement>(null),
    latest = useRef(close)
  latest.current = close
  const start = useRef(0)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    const key = Math.random().toString(36)
    const url = location.href
    queueMicrotask(() => {
      if (el.open && ref.current === el && valid) history.pushState({ pkLayer: key }, '', url)
    })
    let valid = true
    const pop = () => {
      if (history.state?.pkLayer !== key) latest.current()
    }
    window.addEventListener('popstate', pop)
    return () => {
      valid = false
      window.removeEventListener('popstate', pop)
      el.close()
      if (history.state?.pkLayer === key && location.href === url) history.back()
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className={full ? 'm-editor' : 'pk-modal m-sheet'}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        e.stopPropagation()
        close()
      }}
      onClick={(e) => {
        if (!full && e.target === e.currentTarget) close()
      }}
    >
      {full ? (
        children
      ) : (
        <div>
          <button
            className="m-handle"
            aria-label={lang === 'zh' ? '收起' : 'Dismiss'}
            onClick={close}
            onPointerDown={(e) => {
              start.current = e.clientY
              e.currentTarget.setPointerCapture(e.pointerId)
            }}
            onPointerUp={(e) => {
              if (e.clientY - start.current > 38) close()
            }}
          >
            <i />
          </button>
          {children}
        </div>
      )}
    </dialog>
  )
}
