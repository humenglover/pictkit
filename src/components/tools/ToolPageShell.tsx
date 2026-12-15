import Link from "next/link";
import { ChevronRight, ArrowRight, ShieldCheck } from "lucide-react";
import { getDictionary, localizePath, SITE_URL, type Locale } from "@/lib/i18n";
import { getToolBySlug, type ToolCatalogEntry } from "@/config/toolCatalog";
import {
  JsonLd,
  buildWebApplicationJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
} from "@/components/seo/JsonLd";

interface ArticleLocaleData {
  introTitle?: string;
  introDesc?: string;
  badges?: string[];
  principle?: string;
  howToUse?: string;
  steps?: Array<{ title: string; desc: string }>;
  whatIs?: string;
  whatIsDesc1?: string;
  whatIsDesc2?: string;
  features?: Array<{ title: string; desc: string }>;
}

export function ToolPageShell({
  lang,
  slug,
  children,
}: {
  lang: Locale;
  slug: string;
  children: React.ReactNode;
}) {
  const entry = getToolBySlug(slug);
  if (!entry) return <>{children}</>;

  const dict = getDictionary(lang);
  const lp = (p: string) => localizePath(lang, p);
  const toolNames = dict.tools as Record<string, string>;
  const toolDescs = dict.desc as Record<string, string>;
  const seoMap = dict.seo as Record<string, { title: string; description: string }>;
  const pagesMap = dict.pages as Record<string, { title?: string; article?: ArticleLocaleData }>;

  const seo = seoMap[entry.seoKey];
  const pageData = pagesMap[entry.pageLocaleKey];
  const article = pageData?.article;
  const displayName = toolNames[entry.toolKey] || pageData?.title || entry.slug;
  const seoTitle = seo?.title?.includes("PictKit")
    ? seo.title
    : `${seo?.title || displayName} | PictKit`;
  const seoDesc = seo?.description || toolDescs[entry.toolKey] || "";

  const relatedTools: ToolCatalogEntry[] = entry.relatedSlugs
    .map((s) => getToolBySlug(s))
    .filter((t): t is ToolCatalogEntry => Boolean(t));

  const faqItems: Array<{ question: string; answer: string }> = [];
  if (article?.whatIs && article?.whatIsDesc1) {
    faqItems.push({
      question: article.whatIs,
      answer: [article.whatIsDesc1, article.whatIsDesc2].filter(Boolean).join(" "),
    });
  }
  if (Array.isArray(article?.features)) {
    for (const f of article.features.slice(0, 4)) {
      if (f.title && f.desc) {
        faqItems.push({ question: f.title, answer: f.desc });
      }
    }
  }
  if (article?.principle) {
    faqItems.push({
      question:
        lang === "zh"
          ? `${displayName}会上传我的图片到服务器吗？`
          : `Does ${displayName} upload my images to a server?`,
      answer: article.principle,
    });
  }

  return (
    <div className="flex flex-col w-full bg-bg-base">
      <JsonLd
        id="json-ld-webapp"
        data={buildWebApplicationJsonLd({
          lang,
          path: `/${entry.slug}`,
          name: seoTitle,
          description: seoDesc,
        })}
      />
      <JsonLd
        id="json-ld-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: lang === "zh" ? "首页" : "Home", url: `${SITE_URL}${lp("")}` },
          { name: displayName, url: `${SITE_URL}${lp(`/${entry.slug}`)}` },
        ])}
      />
      {faqItems.length > 0 && (
        <JsonLd id="json-ld-faq" data={buildFaqJsonLd(faqItems)} />
      )}

      {/* Semantic H1 matching original AppLayout (no extra header bar added above workspace) */}
      <h1 className="sr-only">{displayName}</h1>

      {/* Full-viewport interactive tool workspace — exact original height & containment */}
      <div className="relative w-full h-[calc(100dvh-56px)] md:h-[calc(100dvh-64px)] flex flex-col shrink-0 overflow-hidden">
        {children}
      </div>

      {/* Static Server-Rendered Below-the-Fold SEO Footer: Breadcrumb, FAQ, Related Tools */}
      <section className="w-full border-t border-border-default bg-bg-surface/40 px-4 sm:px-6 py-10 sm:py-14">
        <div className="w-full max-w-4xl mx-auto space-y-10">
          {/* Breadcrumb & Tool Summary */}
          <div className="space-y-3">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-secondary"
            >
              <Link href={lp("")} prefetch={false} className="hover:text-blue transition-colors">
                {lang === "zh" ? "首页" : "Home"}
              </Link>
              <ChevronRight size={13} className="text-secondary/50" />
              <span className="font-semibold text-primary">{displayName}</span>
            </nav>
            <p className="text-sm text-secondary leading-relaxed">{seoDesc}</p>
            {article?.principle && (
              <div className="flex items-start gap-2 text-xs text-secondary bg-bg-subtle/80 border border-border-default rounded-xl px-4 py-3">
                <ShieldCheck size={16} className="text-green-500 shrink-0 mt-0.5" />
                <span>{article.principle}</span>
              </div>
            )}
          </div>

          {/* FAQ Section (Server-Rendered, matches FAQPage JSON-LD) */}
          {faqItems.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-primary mb-4">
                {lang === "zh" ? "常见问题" : "Frequently Asked Questions"}
              </h2>
              <div className="space-y-3">
                {faqItems.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-bg-base border border-border-default"
                  >
                    <h3 className="text-sm font-bold text-primary mb-1.5">
                      {faq.question}
                    </h3>
                    <p className="text-xs sm:text-sm text-secondary leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Contextual Related Tools Internal Links */}
          {relatedTools.length > 0 && (
            <div className="pt-6 border-t border-border-default">
              <h2 className="text-lg font-bold text-primary mb-4">
                {lang === "zh" ? "相关图片处理工具" : "Related Image Tools"}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedTools.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={lp(`/${rel.slug}`)}
                    prefetch={false}
                    className="group flex flex-col p-4 rounded-2xl bg-bg-base border border-border-default hover:border-blue/40 hover:shadow-sm transition-all"
                  >
                    <h3 className="font-bold text-primary text-sm mb-1 group-hover:text-blue transition-colors">
                      {toolNames[rel.toolKey]}
                    </h3>
                    <p className="text-xs text-secondary leading-relaxed line-clamp-2 mb-2.5 flex-1">
                      {toolDescs[rel.toolKey]}
                    </p>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-blue mt-auto">
                      {lang === "zh" ? "立即使用" : "Open tool"}{" "}
                      <ArrowRight
                        size={13}
                        className="group-hover:translate-x-0.5 transition-transform"
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
