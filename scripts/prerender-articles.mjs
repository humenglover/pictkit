/**
 * scripts/prerender-articles.mjs
 * 
 * Generates static HTML files for all articles, resources index pages, and homepage shells in dist/.
 * Runs automatically after `vite build` via `npm run postbuild`.
 * 
 * Benefits:
 * 1. Solves AdSense "Valuable inventory: No content / screens without publisher content"
 *    and "Low-value content" rejections by providing full semantic HTML text directly.
 * 2. Instant First Contentful Paint (FCP) for real users.
 * 3. Crawlers (Googlebot, Mediapartners-Google, Bingbot) get 100% of the article text,
 *    JSON-LD Schema, OpenGraph tags, and internal links without needing to run JavaScript.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { marked } from 'marked'
import ts from 'typescript'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.resolve(__dirname, '..')
const distDir = path.resolve(rootDir, 'dist')
const publicDir = path.resolve(rootDir, 'public')

const SITE_URL = process.env.VITE_SITE_URL || process.env.SITE_URL || 'https://pictkit.com'

// Configure marked for clean HTML output
marked.setOptions({
  gfm: true,
  breaks: false,
})

// 1. Load articles metadata from src/data/articles.ts
function loadArticlesData() {
  const tsPath = path.resolve(rootDir, 'src', 'data', 'articles.ts')
  const rawTs = fs.readFileSync(tsPath, 'utf-8')
  const js = ts.transpileModule(rawTs, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText

  const mod = { exports: {} }
  const fn = new Function('exports', 'module', js)
  fn(mod.exports, mod)

  return {
    articles: mod.exports.articles || [],
    categoryLabels: mod.exports.categoryLabels || {},
  }
}

const { articles, categoryLabels } = loadArticlesData()

// Read dist/index.html as template
const indexHtmlPath = path.resolve(distDir, 'index.html')
if (!fs.existsSync(indexHtmlPath)) {
  console.error('dist/index.html not found! Please run `vite build` first.')
  process.exit(1)
}
const templateHtml = fs.readFileSync(indexHtmlPath, 'utf-8')

const LANGS = [
  { code: 'zh', name: '简体中文', locale: 'zh-CN', dirPrefix: 'zh' },
  { code: 'en', name: 'English', locale: 'en-US', dirPrefix: 'en' },
]

const UI_TEXT = {
  zh: {
    siteName: 'PictKit - 纯前端隐私安全的图片处理工具箱',
    homeTitle: 'PictKit - 免费在线图片处理工具箱 | 纯前端本地隐私安全',
    homeDesc: '专业、免费、纯前端处理的在线图片工具箱。提供图片压缩、格式转换、滤镜特效、元数据清除、二维码生成、相框制作与照片拼图。所有图片均在浏览器本地计算，零服务器上传，100% 保护隐私。',
    home: '首页',
    resources: '资源与教程',
    relatedArticles: '相关推荐文章',
    readMore: '阅读全文',
    allArticles: '全部文章与教程',
    allArticlesDesc: '深入探讨现代图片压缩算法、格式转换原理、元数据隐私保护与设计技巧。所有工具均在浏览器本地离线运行。',
    backToResources: '返回资源中心',
    publishedOn: '发布于',
    tags: '标签',
    coreTools: '核心图片工具',
    coreToolsDesc: '直接打开常用工具，所有图片均在浏览器本地处理。',
    coreToolLinks: [
      { path: 'compress-image', label: '图片压缩', desc: '降低图片体积，保持清晰度' },
      { path: 'resize-image', label: '图片缩放', desc: '调整图片尺寸和分辨率' },
      { path: 'convert-image', label: '格式转换', desc: '转换 JPG、PNG、WebP 等格式' },
      { path: 'image-filters', label: '图片滤镜', desc: '添加胶片和风格化效果' },
      { path: 'remove-metadata', label: '清除元数据', desc: '移除 EXIF 和 GPS 隐私信息' },
      { path: 'watermark', label: '添加水印', desc: '添加文字或图片水印' },
      { path: 'qr-generator', label: '二维码生成', desc: '生成高清二维码图片' },
      { path: 'collage-maker', label: '照片拼图', desc: '将多张图片合成为网格布局' },
    ],
    faq: [
      { question: '图片会上传到服务器吗？', answer: '不会。图片处理完全在浏览器本地完成，原始文件不会上传或保存到服务器。' },
      { question: '支持哪些图片格式？', answer: '支持 JPG、PNG、WebP、GIF 等常见格式，部分工具还支持 SVG 和 ICO。' },
      { question: '这些图片工具免费吗？', answer: '是的，核心图片处理功能可以免费使用。' },
    ],
    featuredArticles: '精选文章与深度指南',
    featuredArticlesDesc: '由 PictKit 团队整理的图片处理、压缩优化与设计实用指南。',
    viewAllArticles: '浏览全部教程与文章',
    faqTitle: '常见问题解答',
    copyright: 'PictKit. 保留所有权利。所有图片均在浏览器本地安全处理，绝不上传服务器。',
  },
  en: {
    siteName: 'PictKit - Private Client-Side Online Image Toolbox',
    homeTitle: 'PictKit - Free Online Image Toolbox | Private Client-Side Image Editor',
    homeDesc: 'Free, private, and client-side online image processing tools. Smart image compression, format conversion, film filters, EXIF metadata removal, QR codes, and photo collages. All processing happens in your browser.',
    home: 'Home',
    resources: 'Resources & Tutorials',
    relatedArticles: 'Related Articles',
    readMore: 'Read Article',
    allArticles: 'All Articles & Tutorials',
    allArticlesDesc: 'Deep dive into image compression algorithms, format conversion, metadata privacy, and design techniques. Everything runs client-side in your browser.',
    backToResources: 'Back to Resources',
    publishedOn: 'Published on',
    tags: 'Tags',
    coreTools: 'Core Image Tools',
    coreToolsDesc: 'Open a popular tool directly. All image processing happens locally in your browser.',
    coreToolLinks: [
      { path: 'compress-image', label: 'Image Compressor', desc: 'Reduce file size while preserving clarity' },
      { path: 'resize-image', label: 'Image Resizer', desc: 'Change image dimensions and resolution' },
      { path: 'convert-image', label: 'Format Converter', desc: 'Convert JPG, PNG, WebP, and more' },
      { path: 'image-filters', label: 'Image Filters', desc: 'Apply cinematic and creative effects' },
      { path: 'remove-metadata', label: 'Metadata Remover', desc: 'Remove EXIF and GPS privacy data' },
      { path: 'watermark', label: 'Watermark Tool', desc: 'Add text or image watermarks' },
      { path: 'qr-generator', label: 'QR Code Generator', desc: 'Generate high-resolution QR images' },
      { path: 'collage-maker', label: 'Photo Collage Maker', desc: 'Combine photos into grid layouts' },
    ],
    faq: [
      { question: 'Are my images uploaded to a server?', answer: 'No. Image processing happens entirely in your browser. Original files are never uploaded or stored on a server.' },
      { question: 'Which image formats are supported?', answer: 'We support common formats including JPG, PNG, WebP, and GIF. Some tools also support SVG and ICO.' },
      { question: 'Are these image tools free?', answer: 'Yes. The core image processing features are free to use.' },
    ],
    featuredArticles: 'Featured Guides & Articles',
    featuredArticlesDesc: 'Practical guides and deep dives on image compression, format conversion, and visual design.',
    viewAllArticles: 'View All Tutorials & Articles',
    faqTitle: 'Frequently Asked Questions',
    copyright: 'PictKit. All rights reserved. All images processed locally and never uploaded to any server.',
  },
}

function escapeHtml(str) {
  if (!str) return ''
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true })
  }
}

let generatedCount = 0

// ─────────────────────────────────────────────────────────────────────────────
// 1. Generate Single Article Pages (/zh/resources/:slug and /en/resources/:slug)
// ─────────────────────────────────────────────────────────────────────────────
for (const article of articles) {
  for (const langObj of LANGS) {
    const lang = langObj.code
    const mdFileName = lang === 'zh' ? `${article.slug}.zh.md` : `${article.slug}.md`
    const mdPath = path.resolve(publicDir, 'content', mdFileName)

    let rawMarkdown = ''
    if (fs.existsSync(mdPath)) {
      rawMarkdown = fs.readFileSync(mdPath, 'utf-8')
    } else {
      const fallbackPath = path.resolve(publicDir, 'content', `${article.slug}.md`)
      if (fs.existsSync(fallbackPath)) {
        rawMarkdown = fs.readFileSync(fallbackPath, 'utf-8')
      }
    }

    let articleHtml = ''
    if (rawMarkdown) {
      const cleanMd = rawMarkdown.replace(/^#\s+[^\n]+\n+/, '')
      articleHtml = marked.parse(cleanMd)
    }

    const title = article.title[lang] || article.title.en || ''
    const excerpt = article.excerpt[lang] || article.excerpt.en || ''
    const category = categoryLabels[article.category]?.[lang] || article.category
    const pageUrl = `${SITE_URL}/${lang}/resources/${article.slug}`
    const alternateUrl = `${SITE_URL}/${lang === 'zh' ? 'en' : 'zh'}/resources/${article.slug}`
    const ui = UI_TEXT[lang]

    const related = articles
      .filter((a) => a.slug !== article.slug)
      .slice(0, 4)

    const relatedHtml = related
      .map(
        (a) => `
      <a href="/${lang}/resources/${a.slug}" class="block p-5 rounded-2xl border border-border-default/60 bg-bg-surface/50 hover:border-blue/50 hover:bg-bg-subtle transition-all">
        <span class="text-xs font-semibold text-blue mb-1 inline-block">${escapeHtml(categoryLabels[a.category]?.[lang] || a.category)}</span>
        <h4 class="font-bold text-primary text-base mb-2 line-clamp-1">${escapeHtml(a.title[lang] || a.title.en)}</h4>
        <p class="text-xs text-secondary line-clamp-2 leading-relaxed">${escapeHtml(a.excerpt[lang] || a.excerpt.en)}</p>
      </a>
    `
      )
      .join('\n')

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: title,
      description: excerpt,
      datePublished: article.date,
      dateModified: article.date,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': pageUrl,
      },
      publisher: {
        '@type': 'Organization',
        name: 'PictKit',
        url: SITE_URL,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/favicon.svg`,
        },
      },
      author: {
        '@type': 'Organization',
        name: 'PictKit Editorial Team',
        url: SITE_URL,
      },
      keywords: article.tags.join(', '),
    }

    const metaHead = `
    <title>${escapeHtml(title)} - PictKit</title>
    <meta name="description" content="${escapeHtml(excerpt)}" />
    <meta name="keywords" content="${escapeHtml(article.tags.join(', '))}, PictKit" />
    <link rel="canonical" href="${pageUrl}" />
    <link rel="alternate" hreflang="${langObj.locale}" href="${pageUrl}" />
    <link rel="alternate" hreflang="${lang === 'zh' ? 'en-US' : 'zh-CN'}" href="${alternateUrl}" />
    <link rel="alternate" hreflang="x-default" href="${SITE_URL}/zh/resources/${article.slug}" />
    
    <!-- Open Graph / Social Media -->
    <meta property="og:type" content="article" />
    <meta property="og:title" content="${escapeHtml(title)} - PictKit" />
    <meta property="og:description" content="${escapeHtml(excerpt)}" />
    <meta property="og:url" content="${pageUrl}" />
    <meta property="og:site_name" content="PictKit" />
    <meta property="article:published_time" content="${article.date}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)} - PictKit" />
    <meta name="twitter:description" content="${escapeHtml(excerpt)}" />

    <!-- Schema.org JSON-LD -->
    <script type="application/ld+json">
      ${JSON.stringify(jsonLd, null, 2)}
    </script>
    `

    const rootBody = `
    <div class="min-h-screen bg-bg-base text-primary flex flex-col font-sans">
      <header class="border-b border-border-default/60 bg-bg-surface/80 backdrop-blur sticky top-0 z-40 px-6 py-3.5">
        <div class="max-w-5xl mx-auto flex items-center justify-between">
          <a href="/${lang}/" class="text-xl font-bold text-primary flex items-center gap-2">
            <span class="text-blue">⚡</span>
            <span>PictKit</span>
          </a>
          <nav class="flex items-center gap-6 text-sm font-medium">
            <a href="/${lang}/" class="text-secondary hover:text-primary transition-colors">${ui.home}</a>
            <a href="/${lang}/resources" class="text-blue font-semibold">${ui.resources}</a>
          </nav>
        </div>
      </header>

      <main class="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10">
        <!-- Breadcrumb navigation -->
        <nav aria-label="Breadcrumb" class="mb-6 text-xs text-secondary flex items-center gap-2 font-medium">
          <a href="/${lang}/" class="hover:text-blue transition-colors">${ui.home}</a>
          <span>/</span>
          <a href="/${lang}/resources" class="hover:text-blue transition-colors">${ui.resources}</a>
          <span>/</span>
          <span class="text-primary truncate max-w-[200px] sm:max-w-md">${escapeHtml(title)}</span>
        </nav>

        <article class="article-container bg-bg-surface border border-border-default/80 rounded-3xl p-6 sm:p-10 shadow-sm">
          <header class="mb-8 border-b border-border-default/60 pb-8">
            <div class="flex items-center gap-2 mb-4">
              <span class="px-3 py-1 rounded-full text-xs font-semibold bg-blue/10 text-blue">
                ${escapeHtml(category)}
              </span>
              <time datetime="${article.date}" class="text-xs text-secondary">
                ${ui.publishedOn} ${article.date}
              </time>
            </div>
            <h1 class="text-2xl sm:text-4xl font-extrabold text-primary tracking-tight leading-snug mb-4">
              ${escapeHtml(title)}
            </h1>
            <p class="text-base sm:text-lg text-secondary leading-relaxed font-normal">
              ${escapeHtml(excerpt)}
            </p>
            <div class="mt-4 flex flex-wrap gap-1.5">
              ${article.tags.map((t) => `<span class="px-2.5 py-0.5 rounded-md bg-bg-subtle text-secondary text-xs font-medium">#${escapeHtml(t)}</span>`).join(' ')}
            </div>
          </header>

          <div class="prose dark:prose-invert max-w-none text-primary leading-relaxed space-y-4">
            ${articleHtml}
          </div>
        </article>

        <!-- Related Articles -->
        <section class="mt-14">
          <h3 class="text-xl font-bold text-primary mb-6">${ui.relatedArticles}</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${relatedHtml}
          </div>
        </section>
      </main>

      <footer class="border-t border-border-default/60 bg-bg-surface py-10 mt-20 text-center text-xs text-secondary">
        <p class="max-w-2xl mx-auto px-4 leading-relaxed">${ui.copyright}</p>
      </footer>
    </div>
    `

    let pageHtml = templateHtml
    pageHtml = pageHtml.replace('</head>', `${metaHead}\n</head>`)
    pageHtml = pageHtml.replace('<div id="root"></div>', `<div id="root">${rootBody}</div>`)

    const targetDir = path.resolve(distDir, lang, 'resources', article.slug)
    ensureDir(targetDir)
    fs.writeFileSync(path.resolve(targetDir, 'index.html'), pageHtml, 'utf-8')
    generatedCount++
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. Generate Resources Listing Page (/zh/resources and /en/resources)
// ─────────────────────────────────────────────────────────────────────────────
for (const langObj of LANGS) {
  const lang = langObj.code
  const ui = UI_TEXT[lang]
  const pageUrl = `${SITE_URL}/${lang}/resources`
  const alternateUrl = `${SITE_URL}/${lang === 'zh' ? 'en' : 'zh'}/resources`

  const articleCards = articles
    .map(
      (a) => `
    <article class="p-6 rounded-2xl border border-border-default bg-bg-surface hover:border-blue/50 hover:shadow-md transition-all flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between gap-2 mb-3">
          <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue/10 text-blue">
            ${escapeHtml(categoryLabels[a.category]?.[lang] || a.category)}
          </span>
          <time datetime="${a.date}" class="text-xs text-secondary">${a.date}</time>
        </div>
        <h2 class="text-lg sm:text-xl font-bold text-primary mb-2.5 leading-snug">
          <a href="/${lang}/resources/${a.slug}" class="hover:text-blue transition-colors">
            ${escapeHtml(a.title[lang] || a.title.en)}
          </a>
        </h2>
        <p class="text-sm text-secondary leading-relaxed mb-4 line-clamp-3">
          ${escapeHtml(a.excerpt[lang] || a.excerpt.en)}
        </p>
      </div>
      <div class="flex items-center justify-between pt-4 border-t border-border-default/40">
        <span class="text-xs text-secondary font-medium">#${escapeHtml(a.tags[0] || 'guide')}</span>
        <a href="/${lang}/resources/${a.slug}" class="text-sm font-bold text-blue hover:underline">
          ${ui.readMore} →
        </a>
      </div>
    </article>
  `
    )
    .join('\n')

  const metaHead = `
  <title>${escapeHtml(ui.allArticles)} - PictKit</title>
  <meta name="description" content="${escapeHtml(ui.allArticlesDesc)}" />
  <link rel="canonical" href="${pageUrl}" />
  <link rel="alternate" hreflang="${langObj.locale}" href="${pageUrl}" />
  <link rel="alternate" hreflang="${lang === 'zh' ? 'en-US' : 'zh-CN'}" href="${alternateUrl}" />
  <link rel="alternate" hreflang="x-default" href="${SITE_URL}/zh/resources" />
  `

  const rootBody = `
  <div class="min-h-screen bg-bg-base text-primary flex flex-col font-sans">
    <header class="border-b border-border-default/60 bg-bg-surface/80 backdrop-blur sticky top-0 z-40 px-6 py-3.5">
      <div class="max-w-5xl mx-auto flex items-center justify-between">
        <a href="/${lang}/" class="text-xl font-bold text-primary flex items-center gap-2">
          <span class="text-blue">⚡</span>
          <span>PictKit</span>
        </a>
        <nav class="flex items-center gap-6 text-sm font-medium">
          <a href="/${lang}/" class="text-secondary hover:text-primary transition-colors">${ui.home}</a>
          <a href="/${lang}/resources" class="text-blue font-semibold">${ui.resources}</a>
        </nav>
      </div>
    </header>

    <main class="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-12">
      <div class="text-center max-w-2xl mx-auto mb-12">
        <h1 class="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight mb-4">${ui.allArticles}</h1>
        <p class="text-secondary text-base sm:text-lg leading-relaxed">${ui.allArticlesDesc}</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        ${articleCards}
      </div>
    </main>

    <footer class="border-t border-border-default/60 bg-bg-surface py-10 mt-20 text-center text-xs text-secondary">
      <p class="max-w-2xl mx-auto px-4 leading-relaxed">${ui.copyright}</p>
    </footer>
  </div>
  `

  let pageHtml = templateHtml
  pageHtml = pageHtml.replace('</head>', `${metaHead}\n</head>`)
  pageHtml = pageHtml.replace('<div id="root"></div>', `<div id="root">${rootBody}</div>`)

  const targetDir = path.resolve(distDir, lang, 'resources')
  ensureDir(targetDir)
  fs.writeFileSync(path.resolve(targetDir, 'index.html'), pageHtml, 'utf-8')
  generatedCount++
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. Generate Rich Homepage Shells (/zh/index.html and /en/index.html)
// ─────────────────────────────────────────────────────────────────────────────
for (const langObj of LANGS) {
  const lang = langObj.code
  const ui = UI_TEXT[lang]
  const pageUrl = `${SITE_URL}/${lang}`
  const alternateUrl = `${SITE_URL}/${lang === 'zh' ? 'en' : 'zh'}`

  const featured = articles.slice(0, 4)
  const featuredHtml = featured
    .map(
      (a) => `
    <a href="/${lang}/resources/${a.slug}" class="p-6 rounded-2xl border border-border-default/80 bg-bg-surface hover:border-blue/50 hover:shadow-md transition-all flex flex-col justify-between">
      <div>
        <span class="text-xs font-semibold text-blue mb-2 inline-block">${escapeHtml(categoryLabels[a.category]?.[lang] || a.category)}</span>
        <h3 class="font-bold text-primary text-lg mb-2 line-clamp-1">${escapeHtml(a.title[lang] || a.title.en)}</h3>
        <p class="text-xs text-secondary line-clamp-2 leading-relaxed mb-4">${escapeHtml(a.excerpt[lang] || a.excerpt.en)}</p>
      </div>
      <span class="text-xs font-bold text-blue mt-auto">${ui.readMore} →</span>
    </a>
  `
    )
    .join('\n')

  const metaHead = `
  <title>${escapeHtml(ui.homeTitle)}</title>
  <meta name="description" content="${escapeHtml(ui.homeDesc)}" />
  <link rel="canonical" href="${pageUrl}" />
  <link rel="alternate" hreflang="${langObj.locale}" href="${pageUrl}" />
  <link rel="alternate" hreflang="${lang === 'zh' ? 'en-US' : 'zh-CN'}" href="${alternateUrl}" />
  <link rel="alternate" hreflang="x-default" href="${SITE_URL}/zh" />
  `

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: ui.homeTitle,
        description: ui.homeDesc,
        url: pageUrl,
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires a modern browser with JavaScript enabled',
        inLanguage: langObj.locale,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
      {
        '@type': 'FAQPage',
        mainEntity: ui.faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
    ],
  }).replace(/</g, '\\u003c')

  const rootBody = `
  <div class="min-h-screen bg-bg-base text-primary flex flex-col font-sans">
    <header class="border-b border-border-default/60 bg-bg-surface/80 backdrop-blur sticky top-0 z-40 px-6 py-3.5">
      <div class="max-w-6xl mx-auto flex items-center justify-between">
        <a href="/${lang}/" class="text-xl font-bold text-primary flex items-center gap-2">
          <span class="text-blue">⚡</span>
          <span>PictKit</span>
        </a>
        <nav class="flex items-center gap-6 text-sm font-medium">
          <a href="/${lang}/" class="text-blue font-semibold">${ui.home}</a>
          <a href="/${lang}/resources" class="text-secondary hover:text-primary transition-colors">${ui.resources}</a>
        </nav>
      </div>
    </header>

    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-12">
      <!-- Hero -->
      <section class="text-center max-w-3xl mx-auto py-12">
        <h1 class="text-4xl sm:text-5xl font-extrabold text-primary tracking-tight mb-6">
          ${escapeHtml(ui.homeTitle)}
        </h1>
        <p class="text-secondary text-lg leading-relaxed mb-8">
          ${escapeHtml(ui.homeDesc)}
        </p>
        <div class="flex items-center justify-center gap-4">
          <a href="/${lang}/compress-image" class="px-6 py-3 rounded-full bg-blue text-white font-bold text-sm shadow-md hover:bg-blue-600 transition-all">
            ${lang === 'zh' ? '立即使用图片压缩' : 'Compress Image Now'}
          </a>
          <a href="/${lang}/resources" class="px-6 py-3 rounded-full bg-bg-subtle text-primary font-bold text-sm hover:bg-bg-muted transition-all">
            ${ui.viewAllArticles}
          </a>
        </div>
      </section>

      <!-- Core tools with crawlable internal links -->
      <section class="mt-8 py-12 border-t border-border-default/60" aria-labelledby="core-tools-title">
        <h2 id="core-tools-title" class="text-2xl font-extrabold text-primary">${ui.coreTools}</h2>
        <p class="text-sm text-secondary mt-1 mb-8">${ui.coreToolsDesc}</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          ${ui.coreToolLinks.map((tool) => `
            <a href="/${lang}/${tool.path}" class="p-5 rounded-2xl border border-border-default bg-bg-surface hover:border-blue/50 transition-all">
              <h3 class="font-bold text-primary mb-2">${escapeHtml(tool.label)}</h3>
              <p class="text-xs text-secondary leading-relaxed">${escapeHtml(tool.desc)}</p>
            </a>
          `).join('')}
        </div>
      </section>

      <!-- Featured Articles Section for immediate publisher content -->
      <section class="mt-16 py-12 border-t border-border-default/60">
        <div class="flex items-center justify-between mb-8">
          <div>
            <h2 class="text-2xl font-extrabold text-primary">${ui.featuredArticles}</h2>
            <p class="text-sm text-secondary mt-1">${ui.featuredArticlesDesc}</p>
          </div>
          <a href="/${lang}/resources" class="text-sm font-bold text-blue hover:underline hidden sm:inline-block">
            ${ui.viewAllArticles} →
          </a>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          ${featuredHtml}
        </div>
      </section>

      <section class="mt-16 py-12 border-t border-border-default/60" aria-labelledby="faq-title">
        <h2 id="faq-title" class="text-2xl font-extrabold text-primary mb-6">${ui.faqTitle}</h2>
        <div class="max-w-3xl space-y-5">
          ${ui.faq.map((item) => `
            <details class="border-b border-border-default/60 pb-5">
              <summary class="font-bold text-primary cursor-pointer">${escapeHtml(item.question)}</summary>
              <p class="text-sm text-secondary leading-relaxed mt-3">${escapeHtml(item.answer)}</p>
            </details>
          `).join('')}
        </div>
      </section>
    </main>

    <footer class="border-t border-border-default/60 bg-bg-surface py-10 mt-20 text-center text-xs text-secondary">
      <p class="max-w-2xl mx-auto px-4 leading-relaxed">${ui.copyright}</p>
    </footer>
  </div>
  `

  let pageHtml = templateHtml
  pageHtml = pageHtml.replace('</head>', `${metaHead}\n  <script type="application/ld+json">${jsonLd}</script>\n</head>`)
  pageHtml = pageHtml.replace('<div id="root"></div>', `<div id="root">${rootBody}</div>`)

  const targetDir = path.resolve(distDir, lang)
  ensureDir(targetDir)
  fs.writeFileSync(path.resolve(targetDir, 'index.html'), pageHtml, 'utf-8')
  generatedCount++
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Also enhance root dist/index.html with crawlable links for fallback
// ─────────────────────────────────────────────────────────────────────────────
const rootFallbackHtml = `
<div class="min-h-screen bg-bg-base text-primary flex flex-col justify-center items-center p-6 text-center font-sans">
  <h1 class="text-2xl font-bold mb-4">PictKit - 免费在线图片处理工具箱</h1>
  <p class="text-secondary max-w-md mb-6">纯前端隐私安全的在线图片处理工具箱，所有操作在浏览器本地完成。</p>
  <div class="flex gap-4">
    <a href="/zh/" class="px-5 py-2.5 rounded-xl bg-blue text-white font-medium text-sm">中文版</a>
    <a href="/en/" class="px-5 py-2.5 rounded-xl bg-bg-subtle text-primary font-medium text-sm">English</a>
    <a href="/zh/resources" class="px-5 py-2.5 rounded-xl bg-bg-subtle text-primary font-medium text-sm">文章与教程</a>
  </div>
</div>
`
const enhancedRootIndex = templateHtml.replace('<div id="root"></div>', `<div id="root">${rootFallbackHtml}</div>`)
fs.writeFileSync(indexHtmlPath, enhancedRootIndex, 'utf-8')

console.log(`✓ SSG Prerender complete: Generated ${generatedCount} static HTML pages across all routes!`)
