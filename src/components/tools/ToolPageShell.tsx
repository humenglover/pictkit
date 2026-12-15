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
import { ToolWorkspaceMount } from "./ToolWorkspaceMount";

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

  const staticSeoArticle = (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-secondary">
        <Link href={lp("")} prefetch={false} className="hover:text-blue transition-colors">
          {lang === "zh" ? "首页" : "Home"}
        </Link>
        <ChevronRight size={13} className="text-secondary/50" />
        <span className="font-semibold text-primary">{displayName}</span>
      </nav>

      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-primary mb-3 tracking-tight">
          {displayName}
        </h1>
        <p className="text-secondary leading-relaxed text-[15px]">{seoDesc}</p>
      </div>

      {article?.introTitle && (
        <section>
          <h2 className="flex items-center gap-2 text-xl font-bold text-primary mb-4">
            <span className="w-1.5 h-6 bg-blue rounded-full" />
            {article.introTitle}
          </h2>
          <div className="text-secondary leading-relaxed space-y-4 text-[15px]">
            {article.introDesc && <p>{article.introDesc}</p>}
            {article.principle && (
              <p className="p-4 bg-bg-subtle rounded-xl text-sm border border-border-default">
                {article.principle}
              </p>
            )}
          </div>
        </section>
      )}

      {article?.howToUse && Array.isArray(article.steps) && article.steps.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 text-xl font-bold text-primary mb-5">
            <span className="w-1.5 h-6 bg-green-500 rounded-full" />
            {article.howToUse}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {article.steps.map((step, idx) => (
              <div key={idx} className="p-5 bg-bg-surface border border-border-default rounded-xl">
                <h3 className="font-bold text-primary mb-1">{step.title}</h3>
                <p className="text-sm text-secondary leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {article?.whatIs && Array.isArray(article.features) && article.features.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 text-xl font-bold text-primary mb-4">
            <span className="w-1.5 h-6 bg-purple-500 rounded-full" />
            {article.whatIs}
          </h2>
          <div className="space-y-3">
            {article.features.map((feature, idx) => (
              <div key={idx} className="flex gap-3 items-start p-4 bg-bg-subtle rounded-xl border border-border-default">
                <Info className="w-5 h-5 text-purple-500 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-bold text-primary mb-1">{feature.title}</h3>
                  <p className="text-sm text-secondary leading-relaxed">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {relatedTools.length > 0 && (
        <section className="pt-6 border-t border-border-default">
          <h2 className="text-lg font-bold text-primary mb-4">
            {lang === "zh" ? "相关图片处理工具" : "Related Image Tools"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {relatedTools.map((rel) => (
              <Link
                key={rel.slug}
                href={lp(`/${rel.slug}`)}
                prefetch={false}
                className="group flex flex-col p-4 rounded-2xl bg-bg-surface border border-border-default hover:border-blue/40 transition-all"
              >
                <h3 className="font-bold text-primary text-sm mb-1 group-hover:text-blue">
                  {toolNames[rel.toolKey]}
                </h3>
                <p className="text-xs text-secondary line-clamp-2 mb-2 flex-1">
                  {toolDescs[rel.toolKey]}
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-blue">
                  {lang === "zh" ? "立即使用" : "Open tool"} <ArrowRight size={13} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );

  return (
    <div className="relative w-full flex-1 flex flex-col min-h-0 bg-bg-base overflow-hidden">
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

      <ToolWorkspaceMount fallbackSeoContent={staticSeoArticle}>
        <h1 className="sr-only">{displayName}</h1>
        {children}
      </ToolWorkspaceMount>
    </div>
  );
}
