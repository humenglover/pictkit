import { useState, useMemo, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Link, useLocation } from "react-router-dom"
import { Search, X } from "lucide-react"
import { ALL_TOOLS } from "@/pages/Home"

// Event target to open search globally
export const openGlobalSearch = () => window.dispatchEvent(new Event("open-global-search"))

export default function GlobalSearchModal() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const location = useLocation()
  const lang = location.pathname.split('/')[1] || 'zh'

  // Listen to global open event
  useEffect(() => {
    const handler = () => setOpen(true)
    window.addEventListener("open-global-search", handler)
    return () => window.removeEventListener("open-global-search", handler)
  }, [])

  // Close on navigation
  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  // Clear query when closed
  useEffect(() => {
    if (!open) {
      setTimeout(() => setQuery(""), 200) // Clear after exit animation
    }
  }, [open])

  // Handle Ctrl+K / Cmd+K and Ctrl+F / Cmd+F
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'f')) {
        e.preventDefault()
        setOpen(prev => !prev)
      }
      if (e.key === 'Escape' && open) {
        setOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open])

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return null

    const searchTerms = q.split(/\s+/)

    return ALL_TOOLS.filter(tool => {
      const searchableText = [
        tool.toolKey.toLowerCase(),
        t(`tools.${tool.toolKey}`).toLowerCase(),
        t(`desc.${tool.toolKey}`).toLowerCase(),
        ...tool.tags.map(tag => tag.toLowerCase())
      ].join(" ")

      return searchTerms.every(term => searchableText.includes(term))
    })
  }, [query, t])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] sm:pt-[20vh] px-4">
      <div 
        className="fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity" 
        onClick={() => setOpen(false)}
      />
      <div className="relative w-full max-w-2xl bg-bg-surface rounded-[24px] shadow-2xl overflow-hidden border border-border-default animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center px-6 h-[64px] border-b border-border-default bg-bg-surface">
          <Search className="w-5 h-5 text-secondary shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={t("home.searchPlaceholder", "Search for a tool...")}
            className="flex-1 h-full bg-transparent px-4 text-[16px] font-medium text-primary placeholder:text-secondary/60 focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-block text-[10px] font-bold text-secondary/50 border border-border-default rounded px-1.5 py-0.5">ESC</span>
            <button onClick={() => setOpen(false)} className="p-1.5 rounded-full hover:bg-bg-subtle text-secondary transition-colors">
              <X size={18} />
            </button>
          </div>
        </div>

        {query.trim() && (
          <div className="max-h-[50vh] overflow-y-auto p-3 custom-scrollbar bg-bg-base/50">
            {searchResults && searchResults.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                {searchResults.map(tool => (
                  <Link
                    key={tool.path}
                    to={`/${lang}${tool.path}`}
                    className="flex items-center gap-4 p-3 rounded-[16px] hover:bg-bg-subtle transition-colors group/item bg-bg-surface border border-transparent hover:border-border-default shadow-sm hover:shadow-md"
                  >
                    <div className="w-10 h-10 rounded-[12px] bg-blue/10 flex items-center justify-center text-blue group-hover/item:scale-110 transition-transform shrink-0">
                      <tool.Icon size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-[14px] text-primary group-hover/item:text-blue transition-colors truncate">
                        {t(`tools.${tool.toolKey}`)}
                      </h4>
                      <p className="text-[12px] text-secondary truncate mt-0.5">
                        {t(`desc.${tool.toolKey}`)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-secondary text-sm font-medium">
                {t('home.noResults', 'No matching tools found')}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
