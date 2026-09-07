import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { useParams, Link } from "react-router-dom"
import { ArrowLeft, ArrowRight, Calendar, Tag, Clock, User } from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import rehypeRaw from "rehype-raw"
import rehypeSlug from "rehype-slug"
import GithubSlugger from "github-slugger"
import Zoom from "react-medium-image-zoom"
import "react-medium-image-zoom/dist/styles.css"
import { articles, getCategoryLabel } from "@/data/articles"
import { cn } from "@/utils"
import { AdsterraBanner } from "@/components/AdsterraBanner"

const LABELS: Record<string, { back: string; browse: string; notFound: string; loadFail: string }> = {
  zh: { back: '返回资源中心', browse: '浏览更多文章', notFound: '文章未找到', loadFail: '加载失败' },
  en: { back: 'Back to Resources', browse: 'Browse more articles', notFound: 'Article not found', loadFail: 'Failed to load' },
}

export default function ArticlePage() {
  const { i18n } = useTranslation()
  const lang = (i18n.language?.startsWith('zh') ? 'zh' : 'en') as 'zh' | 'en'
  const { slug } = useParams<{ slug: string }>()
  const [content, setContent] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [headings, setHeadings] = useState<{ id: string; text: string; level: number }[]>([])
  const [tocOpen, setTocOpen] = useState(false)
  const [showTop, setShowTop] = useState(false)
  
  useEffect(() => {
    const handleScroll = () => {
      const container = document.querySelector('main') || window
      const scrollTop = container === window ? window.scrollY : (container as HTMLElement).scrollTop
      setShowTop(scrollTop > 400)
    }
    const container = document.querySelector('main') || window
    container.addEventListener('scroll', handleScroll)
    return () => container.removeEventListener('scroll', handleScroll)
  }, [])
  const article = articles.find(a => a.slug === slug)
  const lp = (p: string) => `/${lang}${p}`
  const L = LABELS[lang]

  useEffect(() => {
    if (!slug) return; setLoading(true); setError(false)
    fetch(`/content/${slug}${lang === 'zh' ? '.zh' : ''}.md`).then(r => { if (!r.ok) throw new Error(""); return r.text() }).then(setContent).catch(() => setError(true)).finally(() => setLoading(false))
  }, [slug, lang])

  useEffect(() => {
    if (!content) return
    const slugger = new GithubSlugger()
    const extracted = []
    const regex = /^(##|###)\s+(.+)$/gm
    let match
    while ((match = regex.exec(content)) !== null) {
      const level = match[1] === '##' ? 2 : 3
      const text = match[2].trim()
      const id = slugger.slug(text.replace(/[*_`]/g, ''))
      extracted.push({ id, text: text.replace(/[*_`\[\]()]/g, ''), level })
    }
    setHeadings(extracted)
  }, [content])

  useEffect(() => {
    if (tocOpen) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
      document.body.style.overflow = 'hidden'
      document.body.style.paddingRight = `${scrollbarWidth}px`
    } else {
      document.body.style.overflow = ''
      document.body.style.paddingRight = ''
    }
    return () => {
      document.body.style.overflow = ''
      document.body.style.paddingRight = ''
    }
  }, [tocOpen])

  const scrollToHeading = (e: React.MouseEvent<HTMLAnchorElement>, id: string, text: string) => {
    e.preventDefault()
    let element = document.getElementById(id)
    if (!element) {
      // Fallback: find heading by text if rehypeSlug ID doesn't exactly match
      const headings = Array.from(document.querySelectorAll('h2, h3'))
      element = headings.find(h => h.textContent?.includes(text)) as HTMLElement
    }
    if (element) {
      const container = document.querySelector('main') || window
      container.scrollBy({ top: element.getBoundingClientRect().top - 80, behavior: 'smooth' })
    }
    setTocOpen(false)
  }

  if (!article) return <div className="flex-1 flex items-center justify-center bg-bg-base"><div className="text-center"><p className="text-xl font-bold text-primary mb-2">404</p><p className="text-secondary">{L.notFound}</p><Link to={lp("/resources")} className="text-blue text-sm mt-4 inline-block hover:underline">← {L.back}</Link></div></div>
  if (loading) return <div className="flex-1 bg-bg-base overflow-y-auto"><div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 animate-pulse"><div className="h-4 bg-bg-muted rounded w-32 mb-6" /><div className="h-8 bg-bg-muted rounded w-3/4 mb-4" /><div className="h-4 bg-bg-muted rounded w-1/2 mb-8" /><div className="space-y-3"><div className="h-4 bg-bg-muted rounded" /><div className="h-4 bg-bg-muted rounded w-5/6" /><div className="h-4 bg-bg-muted rounded w-4/6" /></div></div></div>
  if (error) return <div className="flex-1 flex items-center justify-center bg-bg-base"><div className="text-center"><p className="text-xl font-bold text-primary mb-2">{L.loadFail}</p><Link to={lp("/resources")} className="text-blue text-sm hover:underline">← {L.back}</Link></div></div>

  return (
    <div className="flex-1 bg-bg-base theme-transition relative">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-2 pb-12 sm:pt-4 sm:pb-16 flex flex-col lg:flex-row gap-8 xl:gap-16">
        
        {/* PC TOC Sidebar */}
        {headings.length > 0 && (
          <>
            {/* Spacer to preserve flex layout space */}
            <div className="hidden lg:block w-[260px] shrink-0" />
            {/* Fixed TOC — no sticky jitter */}
            <nav 
              className="hidden lg:block fixed top-[72px] max-h-[calc(100vh-100px)] overflow-y-auto custom-scrollbar z-20 overscroll-contain"
              style={{ width: '260px', left: 'max(24px, calc((100vw - 1200px) / 2 + 24px))' }}
            >
              <h3 className="text-sm font-bold text-primary mb-4 uppercase tracking-wider">{lang === 'zh' ? '目录' : 'On this page'}</h3>
              <ul className="space-y-3 text-sm pb-24 pr-4">
                {headings.map(h => (
                  <li key={h.id} className={cn("line-clamp-2 leading-relaxed", h.level === 3 && "pl-4")}>
                    <a 
                      href={`#${h.id}`} 
                      onClick={(e) => scrollToHeading(e, h.id, h.text)}
                      className="text-secondary hover:text-blue transition-colors"
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </>
        )}

        <div className="flex-1 max-w-3xl w-full mx-auto lg:mx-0">
          <Link to={lp("/resources")} className="inline-flex items-center gap-1.5 text-sm text-secondary hover:text-blue transition-colors mb-6 font-medium"><ArrowLeft size={16} /> {L.back}</Link>
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-primary mb-3 tracking-tight">{article.title[lang]}</h1>
          <div className="flex flex-wrap items-center gap-3 text-sm text-secondary/70">
            <span className="flex items-center gap-1"><User size={14} />{lang === 'zh' ? 'PictKit 团队' : 'PictKit Team'}</span>
            <span className="flex items-center gap-1"><Calendar size={14} />{article.date}</span>
            <span className="flex items-center gap-1"><Clock size={14} />{lang === 'zh' ? '约 5 分钟阅读' : '~5 min read'}</span>
            <span className="flex items-center gap-1"><Tag size={14} />{getCategoryLabel(article.category, lang)}</span>
          </div>
        </div>

        {/* Adsterra Native Banner (1 row 4 ads) */}
        <AdsterraBanner className="!my-6" />

        <article className={cn(
          "prose prose-sm sm:prose-base lg:prose-lg max-w-none break-words w-full overflow-hidden",
          "prose-headings:text-primary prose-headings:font-bold prose-headings:tracking-tight",
          "prose-p:text-secondary prose-p:leading-relaxed",
          "prose-a:text-blue prose-a:no-underline hover:prose-a:underline",
          "prose-strong:text-primary prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-pre:shadow-lg prose-pre:max-w-full prose-pre:overflow-x-auto",
          "prose-code:break-words prose-code:whitespace-pre-wrap prose-code:word-break",
          "prose-blockquote:border-l-blue prose-blockquote:bg-blue/5 prose-blockquote:rounded-r-lg prose-blockquote:py-0.5 prose-blockquote:pr-4",
          "prose-li:text-secondary prose-li:leading-relaxed",
          "prose-table:border prose-table:rounded-lg prose-th:bg-bg-subtle prose-th:text-primary prose-th:font-semibold prose-th:px-4 prose-th:py-2 prose-td:px-4 prose-td:py-2 prose-td:border-b prose-td:border-border-default",
          "prose-img:rounded-xl prose-img:shadow-md",
          "dark:prose-headings:text-primary dark:prose-p:text-secondary/90 dark:prose-strong:text-primary dark:prose-blockquote:bg-blue/10 dark:prose-li:text-secondary/90",
          "[&>h1]:hidden"
        )}>
          <ReactMarkdown 
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw, rehypeSlug]}
            components={{
              h1: () => null,
              p: (props) => {
                const { node, ...rest } = props
                const hasImage = node?.children?.some((c: any) => c.tagName === 'img')
                if (hasImage) {
                  return <div className="my-6" {...rest} />
                }
                return <p {...rest} />
              },
              img: (props) => (
                <Zoom>
                  <img {...props} alt={props.alt || ''} className="rounded-xl shadow-md cursor-zoom-in w-full object-cover" />
                </Zoom>
              )
            }}
          >
            {content}
          </ReactMarkdown>
        </article>
        <div className="mt-12 p-6 sm:p-8 rounded-[20px] bg-bg-surface border border-border-default">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-full bg-blue/10 text-blue flex items-center justify-center shrink-0">
              <User size={20} />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-primary mb-1">
                {lang === 'zh' ? '关于 PictKit 团队' : 'About the PictKit Team'}
              </h3>
              <p className="text-sm text-secondary leading-relaxed mb-3">
                {lang === 'zh'
                  ? 'PictKit 由独立开发者维护，所有图片处理都在浏览器本地完成。我们持续发布工具使用指南、格式对比和隐私保护相关内容。'
                  : 'PictKit is maintained by an independent developer. All image processing happens locally in the browser, and we publish practical guides, format comparisons, and privacy tips.'}
              </p>
              <Link to={lp("/about")} className="inline-flex items-center gap-1.5 text-blue font-bold text-sm hover:underline">
                {lang === 'zh' ? '了解项目与联系方式' : 'About the project and contact'} <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
        <div className="mt-16 pt-8 border-t border-border-default">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl sm:text-2xl font-extrabold text-primary tracking-tight">
              {lang === 'zh' ? '更多推荐' : 'Recommended Articles'}
            </h2>
            <Link to={lp("/resources")} className="hidden sm:inline-flex items-center gap-1.5 text-blue font-bold text-sm hover:opacity-80 transition-all">
              {L.browse} <ArrowRight size={16} />
            </Link>
          </div>
          
          <div 
            className="flex gap-4 overflow-x-auto custom-scrollbar pb-6 snap-x snap-mandatory"
            onWheel={(e) => {
              if (Math.abs(e.deltaY) > 0 && e.currentTarget.scrollWidth > e.currentTarget.clientWidth) {
                e.preventDefault();
                e.currentTarget.scrollLeft += e.deltaY;
              }
            }}
          >
            {articles.filter(a => a.slug !== slug).slice(0, 6).map((a) => (
              <Link 
                key={a.slug} 
                to={lp(`/resources/${a.slug}`)}
                className="shrink-0 w-[240px] sm:w-[280px] snap-start flex flex-col p-5 rounded-[18px] bg-white dark:bg-bg-surface border border-border-default hover:border-blue/30 hover:-translate-y-1 transition-all duration-300 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] dark:hover:shadow-[0_8px_24px_rgba(255,255,255,0.02)] group"
              >
                <div className="flex items-center gap-1.5 text-[11px] text-secondary/70 mb-2.5">
                  <Calendar size={12} />
                  <span>{a.date}</span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-primary mb-2 line-clamp-2 group-hover:text-blue transition-colors">
                  {a.title[lang]}
                </h3>
                <p className="text-xs text-secondary leading-relaxed line-clamp-2 mt-auto">
                  {a.excerpt[lang]}
                </p>
              </Link>
            ))}
          </div>
          
          <div className="mt-4 sm:hidden flex justify-center">
             <Link to={lp("/resources")} className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-blue text-white font-bold text-sm hover:opacity-90 transition-all shadow-sm">
                {L.browse} <ArrowRight size={16} />
             </Link>
          </div>
        </div>
        </div>
      </div>

      {/* Mobile TOC Drawer */}
      {headings.length > 0 && (
        <div className="lg:hidden">
          <button 
            onClick={() => setTocOpen(true)}
            className="fixed bottom-6 left-6 z-40 bg-blue text-white p-3.5 rounded-full shadow-lg hover:scale-105 transition-transform"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
          </button>
          
          {tocOpen && (
            <div className="fixed inset-0 z-50 flex justify-start">
              <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setTocOpen(false)} />
              <div className="relative w-[85%] max-w-sm bg-bg-surface h-full shadow-2xl p-6 overflow-y-auto animate-in slide-in-from-left border-r border-border-default">
                <button onClick={() => setTocOpen(false)} className="absolute top-4 right-4 p-2 text-secondary hover:text-primary bg-bg-subtle rounded-full">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
                <h3 className="text-lg font-bold text-primary mb-6">{lang === 'zh' ? '文章目录' : 'Table of Contents'}</h3>
                <ul className="space-y-4 text-sm overscroll-contain">
                  {headings.map(h => (
                    <li key={h.id} className={cn(h.level === 3 && "pl-4")}>
                      <a 
                        href={`#${h.id}`} 
                        onClick={(e) => scrollToHeading(e, h.id, h.text)}
                        className="text-secondary hover:text-blue transition-colors block leading-relaxed"
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Quick Back to Top */}
      <button 
        onClick={() => {
          const container = document.querySelector('main') || window
          container.scrollTo({ top: 0, behavior: 'smooth' })
        }}
        className={cn(
          "fixed bottom-6 right-6 lg:bottom-8 z-40 bg-bg-surface text-secondary border border-border-default p-3.5 rounded-full shadow-lg hover:text-primary hover:scale-105 transition-all duration-300",
          showTop ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10 pointer-events-none"
        )}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>
      </button>
    </div>
  )
}
