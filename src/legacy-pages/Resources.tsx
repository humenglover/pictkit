import { useState, useMemo, useEffect, useRef } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router-dom"
import { Search, ArrowRight, Calendar, Tag, ArrowUpDown, Check, ChevronLeft, ChevronRight } from "lucide-react"
import { articles, getCategoryLabel, type ArticleCategory } from "@/data/articles"

const ITEMS_PER_PAGE = 12;
const CATEGORIES: ArticleCategory[] = ['basics', 'formats', 'privacy', 'design', 'dev']

type SortMode = 'date-desc' | 'date-asc' | 'title'

export default function Resources() {
  const { t, i18n } = useTranslation()
  const lang = (i18n.language?.startsWith('zh') ? 'zh' : 'en') as 'zh' | 'en'
  const [search, setSearch] = useState("")
  const [activeCategory, setActiveCategory] = useState<ArticleCategory | null>(null)
  const [sortBy, setSortBy] = useState<SortMode>('date-desc')
  const [sortOpen, setSortOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const listRef = useRef<HTMLDivElement>(null)
  
  const lp = (p: string) => `/${lang}${p}`

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, activeCategory, sortBy]);

  const filtered = useMemo(() => {
    let result = [...articles]

    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(a =>
        a.title[lang].toLowerCase().includes(q) ||
        a.excerpt[lang].toLowerCase().includes(q) ||
        getCategoryLabel(a.category, lang).toLowerCase().includes(q) ||
        a.tags.some(t => t.toLowerCase().includes(q))
      )
    }

    if (activeCategory) {
      result = result.filter(a => a.category === activeCategory)
    }

    result.sort((a, b) => {
      if (sortBy === 'date-desc') return b.date.localeCompare(a.date)
      if (sortBy === 'date-asc')  return a.date.localeCompare(b.date)
      if (sortBy === 'title')     return a.title[lang].localeCompare(b.title[lang], lang === 'zh' ? 'zh' : 'en')
      return 0
    })

    return result
  }, [search, activeCategory, sortBy, lang])

  const sortOptions: { value: SortMode; label: string }[] = [
    { value: 'date-desc', label: t('resources.sortDateDesc') },
    { value: 'date-asc',  label: t('resources.sortDateAsc') },
    { value: 'title',     label: t('resources.sortTitle') },
  ]

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedArticles = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    if (listRef.current) {
      const container = listRef.current.closest('.overflow-y-auto');
      if (container) {
        container.scrollTo({
          top: 0,
          behavior: 'smooth'
        });
      }
    }
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const isScrolled = e.currentTarget.scrollTop > 20;
    window.dispatchEvent(new CustomEvent('nav-scroll', { detail: isScrolled }));
  };

  return (
    <div onScroll={handleScroll} className="flex-1 min-h-0 h-full bg-bg-base theme-transition overflow-y-auto custom-scrollbar">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 md:py-16">
        {/* Hero */}
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-primary mb-3 tracking-tight">{t('resources.hero')}</h1>
          <p className="text-sm sm:text-base text-secondary max-w-2xl mx-auto leading-relaxed">{t('resources.desc')}</p>
        </div>

        {/* Search */}
        <div className="max-w-md mx-auto mb-5">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-3.5 text-secondary" />
            <input
              type="text"
              value={search}
              onChange={e => { setSearch(e.target.value); setActiveCategory(null) }}
              placeholder={t('resources.search')}
              className="w-full pl-10 pr-4 py-3 text-sm bg-white dark:bg-bg-surface border border-border-default rounded-xl text-primary placeholder:text-secondary/50 focus:outline-none focus:ring-2 focus:ring-blue/20 focus:border-blue/30 transition-all"
            />
          </div>
        </div>

        {/* Tag chips + Sort */}
        <div className="flex items-center w-full gap-3 sm:gap-4 mb-8 sm:mb-10">
          {/* Category filter chips */}
          <div 
            className="flex-1 min-w-0 overflow-x-auto custom-scrollbar flex items-center gap-2 pb-3 -mb-3"
            onWheel={(e) => {
              if (Math.abs(e.deltaY) > 0) {
                e.currentTarget.scrollLeft += e.deltaY;
              }
            }}
          >
            <button
              onClick={() => setActiveCategory(null)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                activeCategory === null
                  ? 'bg-blue text-white border-blue shadow-sm'
                  : 'bg-white dark:bg-bg-surface text-secondary border-border-default hover:border-blue/30 hover:text-primary'
              }`}
            >
              {t('resources.all')}
            </button>
            {CATEGORIES.map(category => (
              <button
                key={category}
                onClick={() => setActiveCategory(activeCategory === category ? null : category)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                  activeCategory === category
                    ? 'bg-blue text-white border-blue shadow-sm'
                    : 'bg-white dark:bg-bg-surface text-secondary border-border-default hover:border-blue/30 hover:text-primary'
                }`}
              >
                {getCategoryLabel(category, lang)}
              </button>
            ))}
          </div>

          {/* Sort dropdown */}
          <div className="relative shrink-0">
            <button
              onClick={() => setSortOpen(!sortOpen)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-secondary bg-white dark:bg-bg-surface border border-border-default hover:border-blue/30 hover:text-primary transition-all"
            >
              <ArrowUpDown size={13} />
              <span>{sortOptions.find(o => o.value === sortBy)?.label}</span>
            </button>
            {sortOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setSortOpen(false)} />
                <div className="absolute right-0 top-full mt-1 z-20 w-44 bg-white dark:bg-bg-surface border border-border-default rounded-xl shadow-lg py-1 overflow-hidden">
                  {sortOptions.map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => { setSortBy(opt.value); setSortOpen(false) }}
                      className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-medium transition-colors hover:bg-blue/5 ${
                        sortBy === opt.value ? 'text-blue' : 'text-secondary'
                      }`}
                    >
                      {opt.label}
                      {sortBy === opt.value && <Check size={13} />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Article cards */}
        <div ref={listRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
          {paginatedArticles.map((article, i) => (
            <Link
              key={article.slug}
              to={lp(`/resources/${article.slug}`)}
              className="group flex flex-col p-5 sm:p-6 rounded-[20px] transition-all duration-500 bg-white dark:bg-bg-surface border border-border-default hover:-translate-y-1.5 hover:shadow-[0_16px_32px_rgba(0,0,0,0.06)] dark:hover:shadow-[0_16px_32px_rgba(255,255,255,0.02)] hover:border-blue/30"
              style={{ animationDelay: `${i * 60}ms`, animation: 'fadeInUp 0.4s ease-out both' }}
            >
              <div className="flex items-center gap-2 text-[11px] text-secondary/70 mb-2">
                <Calendar size={12} />
                <span>{article.date}</span>
                <span className="mx-0.5">·</span>
                <Tag size={12} />
                <span>{getCategoryLabel(article.category, lang)}</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-primary mb-2 line-clamp-2 group-hover:text-blue transition-colors">
                {article.title[lang]}
              </h3>
              <p className="text-xs sm:text-sm text-secondary leading-relaxed line-clamp-3 mb-4 flex-1">
                {article.excerpt[lang]}
              </p>
              <div className="flex items-center gap-1.5 text-blue font-bold text-xs sm:text-sm mt-auto">
                {t('resources.read')}
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-secondary">
            <p className="text-lg font-medium">{t('resources.empty')}</p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-12">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-white dark:bg-bg-surface border border-border-default text-secondary hover:text-primary hover:border-blue/30 hover:shadow-sm disabled:opacity-50 disabled:pointer-events-none transition-all"
              aria-label={t('resources.prev')}
            >
              <ChevronLeft size={18} />
            </button>
            
            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalPages }).map((_, i) => {
                const page = i + 1;
                // Simple logic to show limited pages if total is large
                if (totalPages > 7) {
                  if (page !== 1 && page !== totalPages && Math.abs(page - currentPage) > 1) {
                    if (page === currentPage - 2 || page === currentPage + 2) {
                      return <span key={page} className="text-secondary/50 px-1">...</span>;
                    }
                    return null;
                  }
                }
                
                return (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={`flex items-center justify-center w-10 h-10 rounded-full text-sm font-bold transition-all ${
                      currentPage === page
                        ? 'bg-blue text-white shadow-sm ring-4 ring-blue/10'
                        : 'bg-white dark:bg-bg-surface border border-border-default text-secondary hover:text-primary hover:border-blue/30 hover:shadow-sm'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-white dark:bg-bg-surface border border-border-default text-secondary hover:text-primary hover:border-blue/30 hover:shadow-sm disabled:opacity-50 disabled:pointer-events-none transition-all"
              aria-label={t('resources.next')}
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
