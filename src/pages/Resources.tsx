import { useState, useMemo } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router-dom"
import { Search, ArrowRight, Calendar, Tag } from "lucide-react"
import { articles } from "@/data/articles"

export default function Resources() {
  const { i18n } = useTranslation()
  const lang = (i18n.language?.startsWith('zh') ? 'zh' : 'en') as 'zh' | 'en'
  const [search, setSearch] = useState("")
  const lp = (p: string) => `/${lang}${p}`

  const filtered = useMemo(() => {
    if (!search.trim()) return articles
    const q = search.toLowerCase()
    return articles.filter(a => a.title[lang].toLowerCase().includes(q) || a.tags.some(t => t.includes(q)))
  }, [search, lang])

  const labels = {
    en: {
      hero: 'Resources',
      desc: 'Explore image processing tips, tool guides, and best practices. Updated regularly to help you master image editing.',
      search: 'Search articles...',
      read: 'Read more',
      empty: 'No articles found'
    },
    zh: {
      hero: '资源中心',
      desc: '探索图片处理技巧、工具使用指南和最佳实践。定期更新，帮你成为图片处理专家。',
      search: '搜索文章...',
      read: '阅读文章',
      empty: '没有找到匹配的文章'
    }
  }[lang]

  return (
    <div className="flex-1 min-h-0 bg-bg-base theme-transition overflow-y-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 md:py-16">
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-primary mb-3 tracking-tight">{labels.hero}</h1>
          <p className="text-sm sm:text-base text-secondary max-w-2xl mx-auto leading-relaxed">{labels.desc}</p>
        </div>
        <div className="max-w-md mx-auto mb-8 sm:mb-10">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-3.5 text-secondary" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={labels.search}
              className="w-full pl-10 pr-4 py-3 text-sm bg-white dark:bg-bg-surface border border-border-default rounded-xl text-primary placeholder:text-secondary/50 focus:outline-none focus:ring-2 focus:ring-blue/20 focus:border-blue/30 transition-all"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6">
          {filtered.map((article, i) => (
            <Link
              key={article.slug}
              to={lp(`/resources/${article.slug}`)}
              className="group flex flex-col p-5 sm:p-6 rounded-[20px] transition-all duration-500 bg-white dark:bg-bg-surface border border-border-default hover:-translate-y-1.5 hover:shadow-[0_16px_32px_rgba(0,0,0,0.06)] dark:hover:shadow-[0_16px_32px_rgba(255,255,255,0.02)] hover:border-blue/30"
              style={{ animationDelay: `${i * 80}ms`, animation: 'fadeInUp 0.5s ease-out both' }}
            >
              <div className="flex items-center gap-2 text-[11px] text-secondary/70 mb-2">
                <Calendar size={12} />
                <span>{article.date}</span>
                <span className="mx-1">·</span>
                <Tag size={12} />
                <span>{article.tags[0]}</span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-primary mb-2 line-clamp-2 group-hover:text-blue transition-colors">
                {article.title[lang]}
              </h3>
              <p className="text-xs sm:text-sm text-secondary leading-relaxed line-clamp-3 mb-4 flex-1">
                {article.excerpt[lang]}
              </p>
              <div className="flex items-center gap-1.5 text-blue font-bold text-xs sm:text-sm mt-auto">
                {labels.read}
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="text-center py-16 text-secondary">
            <p className="text-lg font-medium">{labels.empty}</p>
          </div>
        )}
      </div>
    </div>
  )
}
