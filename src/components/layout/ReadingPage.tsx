import { BookOpen, FileText, ShieldCheck } from 'lucide-react'
import { marked } from 'marked'
import { getDictionary, localizePath, SITE_URL, type Locale } from '@/lib/i18n'
import { JsonLd, buildBreadcrumbJsonLd } from '@/components/seo/JsonLd'

const icons = { manual: BookOpen, privacy: ShieldCheck, terms: FileText }
export function ReadingPage({ lang, page }: { lang: Locale; page: keyof typeof icons }) {
  const doc = getDictionary(lang).docs[page]
  const Icon = icons[page]
  const zh = lang === 'zh'
  return (
    <article className="pk-document">
      <JsonLd
        id="json-ld-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: zh ? '首页' : 'Home', url: SITE_URL + localizePath(lang, '') },
          { name: doc.title, url: SITE_URL + localizePath(lang, '/' + page) },
        ])}
      />
      <header className="pk-banner">
        <Icon size={32} />
        <div>
          <h1>{doc.title}</h1>
          <p>{doc.lastUpdated}</p>
        </div>
      </header>
      <div className="pk-chapters">
        <nav aria-label={zh ? '目录' : 'On this page'}>
          {doc.sections.map((section, i) => (
            <a key={i} href={'#chapter-' + (i + 1)}>
              {section.title}
            </a>
          ))}
        </nav>
        <div>
          {doc.sections.map((section, i) => (
            <section id={'chapter-' + (i + 1)} key={i}>
              <h2>{section.title}</h2>
              <div
                className="prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: marked.parse(section.content) as string }}
              />
            </section>
          ))}
        </div>
      </div>
    </article>
  )
}
