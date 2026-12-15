import Link from "next/link";
import { ChevronRight, Info, ArrowRight } from "lucide-react";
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

  // Build FAQPage structured data from article features + privacy guarantee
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
    <div className="flex flex-col flex-1 min-h-0 bg-bg-base">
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

      {/* Compact Semantic Header with Breadcrumb + Single H1 (Zero Visual Bloat) */}
      <div className="w-full border-b border-border-default/60 bg-bg-surface/60 px-4 sm:px-6 py-2.5 shrink-0">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <nav
              aria-label="Breadcrumb"
              className="hidden sm:flex items-center gap-1 text-xs text-secondary shrink-0"
            >
              <Link href={lp("")} prefetch={false} className="hover:text-blue transition-colors">
                {lang === "zh" ? "首页" : "Home"}
              </Link>
              <ChevronRight size={13} className="text-secondary/50" />
            </nav>
            <h1 className="text-sm sm:text-base font-extrabold text-primary tracking-tight truncate">
              {displayName}
            </h1>
          </div>
          <p className="hidden lg:block text-xs text-secondary truncate max-w-xl">
            {toolDescs[entry.toolKey]}
          </p>
        </div>
      </div>

      {/* Client Tool Canvas Island */}
      <div className="flex-1 flex flex-col min-h-[72vh]">{children}</div>

      {/* Static Server-Rendered SEO Content: Intro, Steps, Features/FAQ, Related Tools */}
      <section className="w-full border-t border-border-default bg-bg-base px-4 sm:px-6 py-12 sm:py-16">
        <div className="w-full max-w-4xl mx-auto space-y-12">
          {article && (
            <>
              {/* 1. Tool Intro */}
              {article.introTitle && (
                <div>
                  <h2 className="flex items-center gap-2 text-xl font-bold text-primary mb-4">
                    <span className="w-1.5 h-6 bg-blue rounded-full" />
                    {article.introTitle}
                  </h2>
                  <div className="text-secondary leading-relaxed space-y-4 text-[15px]">
                    {article.introDesc && <p>{article.introDesc}</p>}

                    {Array.isArray(article.badges) && article.badges.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {article.badges.map((badge, idx) => (
                          <span
                            key={idx}
                            className="px-3 py-1 bg-blue-muted text-blue text-xs font-semibold rounded-full"
                          >
                            {badge}
                          </span>
                        ))}
                      </div>
                    )}

                    {article.principle && (
                      <p className="p-4 bg-bg-subtle rounded-xl text-sm border border-border-default">
                        {article.principle}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* 2. How to Use */}
              {article.howToUse && Array.isArray(article.steps) && article.steps.length > 0 && (
                <div>
                  <h2 className="flex items-center gap-2 text-xl font-bold text-primary mb-5">
                    <span className="w-1.5 h-6 bg-green-500 rounded-full" />
                    {article.howToUse}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {article.steps.map((step, idx) => (
                      <div
                        key={idx}
                        className="p-5 bg-bg-surface border border-border-default rounded-xl shadow-sm"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-6 h-6 rounded-full bg-green-muted text-green flex items-center justify-center font-bold text-sm shrink-0">
                            {idx + 1}
                          </div>
                          <h3 className="font-bold text-primary">{step.title}</h3>
                        </div>
                        <p className="text-sm text-secondary leading-relaxed pl-9">
                          {step.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Features / FAQ */}
              {article.whatIs && (
                <div>
                  <h2 className="flex items-center gap-2 text-xl font-bold text-primary mb-4">
                    <span className="w-1.5 h-6 bg-purple-500 rounded-full" />
                    {article.whatIs}
                  </h2>
                  <div className="text-secondary leading-relaxed space-y-4 text-[15px]">
                    {article.whatIsDesc1 && <p>{article.whatIsDesc1}</p>}
                    {article.whatIsDesc2 && <p>{article.whatIsDesc2}</p>}

                    {Array.isArray(article.features) && article.features.length > 0 && (
                      <div className="mt-4 space-y-3">
                        {article.features.map((feature, idx) => (
                          <div
                            key={idx}
                            className="flex gap-3 items-start p-4 bg-bg-subtle rounded-xl border border-border-default"
                          >
                            <Info className="w-5 h-5 text-purple-500 shrink-0 mt-0.5" />
                            <div>
                              <h3 className="font-bold text-primary mb-1">
                                {feature.title}
                              </h3>
                              <p className="text-sm text-secondary leading-relaxed">
                                {feature.desc}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {/* 4. Contextual Related Tools Internal Links */}
          {relatedTools.length > 0 && (
            <div className="pt-8 border-t border-border-default">
              <h2 className="flex items-center gap-2 text-xl font-bold text-primary mb-4">
                <span className="w-1.5 h-6 bg-blue rounded-full" />
                {lang === "zh" ? "相关图片处理工具" : "Related Image Tools"}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedTools.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={lp(`/${rel.slug}`)}
                    prefetch={false}
                    className="group flex flex-col p-5 rounded-2xl bg-bg-surface border border-border-default hover:border-blue/40 hover:shadow-md transition-all"
                  >
                    <h3 className="font-bold text-primary text-base mb-1.5 group-hover:text-blue transition-colors">
                      {toolNames[rel.toolKey]}
                    </h3>
                    <p className="text-xs text-secondary leading-relaxed line-clamp-2 mb-3 flex-1">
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
