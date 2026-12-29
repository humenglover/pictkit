'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { ToolIcon } from './ToolIcon'
import { usePathname, useRouter } from 'next/navigation'
import { Search, X } from 'lucide-react'
import type { Locale } from '@/lib/i18n'

export interface SearchableTool {
  toolKey: string
  path: string
  name: string
  desc: string
  tags: string[]
}

export const openGlobalSearch = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('open-global-search'))
  }
}

export function GlobalSearch({
  lang,
  tools,
  placeholder,
  noResults,
}: {
  lang: Locale
  tools: SearchableTool[]
  placeholder: string
  noResults: string
}) {
  const modal = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const router = useRouter(),
    pathname = usePathname()
  const results = tools.filter((tool) =>
    query
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .every((term) =>
        [tool.name, tool.desc, tool.toolKey, ...tool.tags].join(' ').toLowerCase().includes(term),
      ),
  )
  useEffect(() => {
    const show = () => {
      if (document.querySelector('dialog[open]')) return
      modal.current?.showModal()
      input.current?.focus()
    }
    const key = (e: KeyboardEvent) => {
      if (e.isComposing) return
      if (
        ((e.ctrlKey || e.metaKey) && e.key === 'k') ||
        (e.key === '/' && !(e.target as HTMLElement).closest('input,textarea,select,[contenteditable]'))
      ) {
        e.preventDefault()
        if (modal.current?.open) modal.current.close()
        else show()
      }
    }
    window.addEventListener('open-global-search', show)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('open-global-search', show)
      window.removeEventListener('keydown', key)
    }
  }, [])
  useEffect(() => {
    modal.current?.close()
  }, [pathname])
  function move(to: number) {
    setIndex(to)
    modal.current?.querySelectorAll('a')[to]?.scrollIntoView({ block: 'nearest' })
  }
  return (
    <dialog
      ref={modal}
      className="pk-modal pk-finder"
      aria-label={placeholder}
      onClick={(e) => {
        if (e.target === modal.current) modal.current.close()
      }}
      onClose={() => {
        setQuery('')
        move(0)
      }}
    >
      <div>
        <div className="pk-modal-head">
          <Search />
          <input
            ref={input}
            type="search"
            aria-label={placeholder}
            placeholder={placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              move(0)
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || !results.length) return
              if (e.key === 'Enter') {
                e.preventDefault()
                modal.current?.close()
                router.push('/' + lang + results[index].path)
              }
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault()
                move((index + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length)
              }
            }}
          />
          <button
            aria-label={lang === 'zh' ? '关闭搜索' : 'Close search'}
            onClick={() => modal.current?.close()}
          >
            <X />
          </button>
        </div>
        <div className="pk-results">
          {results.map((tool, i) => (
            <Link
              prefetch={false}
              key={tool.path}
              href={'/' + lang + tool.path}
              data-highlight={i === index}
              onClick={() => modal.current?.close()}
            >
              <ToolIcon name={tool.toolKey} />
              <span>
                <strong>{tool.name}</strong>
                <small>{tool.desc}</small>
              </span>
            </Link>
          ))}
          {!results.length && <p>{noResults}</p>}
        </div>
      </div>
    </dialog>
  )
}
