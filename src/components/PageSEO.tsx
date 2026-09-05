import { SITE_NAME } from '@/constants/site';
import { Helmet } from "react-helmet-async"
import { useTranslation } from "react-i18next"
import { articles, getCategoryLabel } from "@/data/articles"

// Auto-resolve from runtime (browser) or env (SSR/build)
const SITE_URL = (typeof window !== 'undefined' ? window.location.origin : '') || (typeof import.meta !== 'undefined' ? (import.meta as any).env?.VITE_SITE_URL : '') || 'https://pictkit.com'

/** Pages whose SEO data lives under docs.seo.* */
const DOC_PAGES = new Set(["manual", "privacy", "terms", "about"])

interface PageSEOProps {
  seoKey: string
  ogImage?: string
}

/**
 * Dynamic per-page SEO component.
 *
 * Reads SEO metadata (title, description, keywords) from locale files
 * based on the `seoKey` and current language. Renders full <head> tags
 * including OG, Twitter Cards, hreflang alternates, and JSON-LD schema.
 *
 * Usage:
 *   <PageSEO seoKey="compressImage" />
 *   <PageSEO seoKey="home" />
 */
export default function PageSEO({ seoKey, ogImage }: PageSEOProps) {
  const { t, i18n } = useTranslation()

  // Normalize language code: i18n uses "zh" | "en"
  const lang = i18n.language === "zh" ? "zh" : "en"

  // ----- Resolve SEO data from the correct locale section -----
  let title: string
  let description: string
  let keywords: string[]

  if (seoKey === "home") {
    title = t("home.seo.title")
    description = t("home.seo.description")
    keywords = t("home.seo.keywords", { returnObjects: true }) as unknown as string[]
  } else if (DOC_PAGES.has(seoKey)) {
    title = t(`docs.seo.${seoKey}.title`)
    description = t(`docs.seo.${seoKey}.description`)
    keywords = t(`docs.seo.${seoKey}.keywords`, { returnObjects: true }) as unknown as string[]
  } else {
    title = t(`seo.${seoKey}.title`)
    description = t(`seo.${seoKey}.description`)
    keywords = t(`seo.${seoKey}.keywords`, { returnObjects: true }) as unknown as string[]
  }

  // ----- URL construction -----
  const currentPath = window.location.pathname // e.g., /zh/compress-image
  const pathWithoutLang = currentPath.replace(/^\/[a-z]{2}/, "") // e.g., /compress-image or /
  const normalizedPath = pathWithoutLang === "" ? "/" : pathWithoutLang

  const canonicalUrl = `${SITE_URL}${currentPath}`
  const imageUrl = ogImage || `${SITE_URL}/seo/${lang}/${seoKey}.png`

  // ----- Article pages get unique metadata from their own content -----
  const articleMatch = currentPath.match(/^\/[a-z]{2}\/resources\/([^/]+)/)
  const currentArticle = articleMatch
    ? articles.find((a) => a.slug === articleMatch[1])
    : undefined

  if (currentArticle) {
    title = currentArticle.title[lang]
    description = currentArticle.excerpt[lang]
    keywords = [...currentArticle.tags, getCategoryLabel(currentArticle.category, lang)]
  }

  // ----- JSON-LD schema -----
  const jsonLd = currentArticle ? {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: description,
    url: canonicalUrl,
    datePublished: currentArticle.date,
    dateModified: currentArticle.date,
    inLanguage: lang,
    author: { "@type": "Person", name: lang === "zh" ? "PictKit 团队" : "PictKit Team" },
    publisher: { "@type": "Organization", name: SITE_NAME },
    mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
  } : {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: title,
    description: description,
    url: canonicalUrl,
    applicationCategory: "Multimedia",
    operatingSystem: "Any",
    browserRequirements: "Requires a modern browser with JavaScript enabled",
    inLanguage: lang,
    offers: { "@type": "Offer", price: "0" },
  }

  return (
    <Helmet>
      {/* HTML lang attribute */}
      <html lang={lang} />

      {/* Primary Meta Tags */}
      <title>{title}</title>
      <meta name="title" content={title} />
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords.join(", ")} />

      {/* Canonical URL */}
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={currentArticle ? "article" : "website"} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:locale" content={lang === "zh" ? "zh_CN" : "en_US"} />
      <meta property="og:site_name" content={lang === "zh" ? SITE_NAME : SITE_NAME} />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={canonicalUrl} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />

      {/* Hreflang alternates */}
      <link rel="alternate" hrefLang="zh" href={`${SITE_URL}/zh${normalizedPath}`} />
      <link rel="alternate" hrefLang="en" href={`${SITE_URL}/en${normalizedPath}`} />
      <link rel="alternate" hrefLang="x-default" href={`${SITE_URL}/en${normalizedPath}`} />

      {/* JSON-LD Structured Data */}
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
    </Helmet>
  )
}
