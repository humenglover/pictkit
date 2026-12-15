import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Tag, Clock, User } from "lucide-react";
import { articles, getCategoryLabel } from "@/data/articles";
import { getRenderedArticle } from "@/lib/articles";
import { LOCALES, isLocale, localizePath, SITE_URL, type Locale } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";
import {
  JsonLd,
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
} from "@/components/seo/JsonLd";
import { ArticleTocClient } from "@/components/resources/ArticleTocClient";
import { cn } from "@/utils";

export const dynamicParams = false;

export function generateStaticParams() {
  const params: Array<{ lang: string; slug: string }> = [];
  for (const lang of LOCALES) {
    for (const a of articles) {
      params.push({ lang, slug: a.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}): Promise<Metadata> {
  const { lang: rawLang, slug } = await params;
  if (!isLocale(rawLang)) return {};
  const article = articles.find((a) => a.slug === slug);
  if (!article) return {};

  const title = `${article.title[rawLang]} | PictKit`;
  const description = article.excerpt[rawLang];
  return buildPageMetadata({
    lang: rawLang,
    path: `/resources/${slug}`,
    title,
    description,
    keywords: [...article.tags, getCategoryLabel(article.category, rawLang)],
    ogImage: `/seo/${rawLang}/home.png`,
    type: "article",
    publishedTime: article.date,
  });
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang: rawLang, slug } = await params;
  if (!isLocale(rawLang)) notFound();
  const lang: Locale = rawLang;

  const rendered = getRenderedArticle(slug, lang);
  if (!rendered) notFound();

  const { article, html, headings, readingMinutes } = rendered;
  const lp = (p: string) => localizePath(lang, p);
  const backLabel = lang === "zh" ? "返回资源中心" : "Back to Resources";
  const browseLabel = lang === "zh" ? "浏览更多文章" : "Browse more articles";

  const relatedArticles = articles.filter((a) => a.slug !== slug).slice(0, 6);

  return (
    <div className="flex-1 bg-bg-base theme-transition relative">
      <JsonLd
        id="json-ld-article"
        data={buildArticleJsonLd({
          lang,
          slug,
          title: article.title[lang],
          description: article.excerpt[lang],
          date: article.date,
        })}
      />
      <JsonLd
        id="json-ld-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: lang === "zh" ? "首页" : "Home", url: `${SITE_URL}${lp("")}` },
          {
            name: lang === "zh" ? "资源中心" : "Resources",
            url: `${SITE_URL}${lp("/resources")}`,
          },
          {
            name: article.title[lang],
            url: `${SITE_URL}${lp(`/resources/${slug}`)}`,
          },
        ])}
      />

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-2 pb-12 sm:pt-4 sm:pb-16 flex flex-col lg:flex-row gap-8 xl:gap-16">
        {headings.length > 0 && (
          <aside className="hidden lg:block w-[260px] shrink-0">
            <nav className="sticky top-6 max-h-[calc(100vh-110px)] overflow-y-auto custom-scrollbar">
              <h3 className="text-sm font-bold text-primary mb-4 uppercase tracking-wider">
                {lang === "zh" ? "目录" : "On this page"}
              </h3>
              <ul className="space-y-3 text-sm pb-12 pr-4">
                {headings.map((h) => (
                  <li
                    key={h.id}
                    className={cn(
                      "line-clamp-2 leading-relaxed",
                      h.level === 3 && "pl-4"
                    )}
                  >
                    <a
                      href={`#${h.id}`}
                      className="text-secondary hover:text-blue transition-colors"
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        )}

        <div className="flex-1 max-w-3xl w-full mx-auto lg:mx-0">
          <Link
            href={lp("/resources")}
            prefetch={false}
            className="inline-flex items-center gap-1.5 text-sm text-secondary hover:text-blue transition-colors mb-6 font-medium"
          >
            <ArrowLeft size={16} /> {backLabel}
          </Link>

          <header className="mb-8">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-primary mb-3 tracking-tight">
              {article.title[lang]}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-sm text-secondary/70">
              <span className="flex items-center gap-1">
                <User size={14} />
                {lang === "zh" ? "PictKit 团队" : "PictKit Team"}
              </span>
              <span className="flex items-center gap-1">
                <Calendar size={14} />
                <time dateTime={article.date}>{article.date}</time>
              </span>
              <span className="flex items-center gap-1">
                <Clock size={14} />
                {lang === "zh"
                  ? `约 ${readingMinutes} 分钟阅读`
                  : `~${readingMinutes} min read`}
              </span>
              <span className="flex items-center gap-1">
                <Tag size={14} />
                {getCategoryLabel(article.category, lang)}
              </span>
            </div>
          </header>

          <article
            className={cn(
              "prose prose-sm sm:prose-base lg:prose-lg max-w-none break-words w-full overflow-hidden",
              "prose-headings:text-primary prose-headings:font-bold prose-headings:tracking-tight",
              "prose-p:text-secondary prose-p:leading-relaxed",
              "prose-a:text-blue prose-a:no-underline hover:prose-a:underline",
              "prose-strong:text-primary prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-pre:shadow-lg prose-pre:max-w-full prose-pre:overflow-x-auto",
              "prose-blockquote:border-l-blue prose-blockquote:bg-blue/5 prose-blockquote:rounded-r-lg prose-blockquote:py-0.5 prose-blockquote:pr-4",
              "prose-li:text-secondary prose-li:leading-relaxed",
              "prose-table:border prose-table:rounded-lg prose-th:bg-bg-subtle prose-th:text-primary prose-th:font-semibold prose-th:px-4 prose-th:py-2 prose-td:px-4 prose-td:py-2 prose-td:border-b prose-td:border-border-default",
              "prose-img:rounded-xl prose-img:shadow-md",
              "dark:prose-headings:text-primary dark:prose-p:text-secondary/90 dark:prose-strong:text-primary dark:prose-blockquote:bg-blue/10 dark:prose-li:text-secondary/90"
            )}
            dangerouslySetInnerHTML={{ __html: html }}
          />

          <div className="mt-12 p-6 sm:p-8 rounded-[20px] bg-bg-surface border border-border-default">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-blue/10 text-blue flex items-center justify-center shrink-0">
                <User size={20} />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-primary mb-1">
                  {lang === "zh" ? "关于 PictKit 团队" : "About the PictKit Team"}
                </h3>
                <p className="text-sm text-secondary leading-relaxed mb-3">
                  {lang === "zh"
                    ? "PictKit 由独立开发者维护，所有图片处理都在浏览器本地完成。我们持续发布工具使用指南、格式对比和隐私保护相关内容。"
                    : "PictKit is maintained by an independent developer. All image processing happens locally in the browser, and we publish practical guides, format comparisons, and privacy tips."}
                </p>
                <Link
                  href={lp("/about")}
                  prefetch={false}
                  className="inline-flex items-center gap-1.5 text-blue font-bold text-sm hover:underline"
                >
                  {lang === "zh" ? "了解项目与联系方式" : "About the project and contact"}{" "}
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-16 pt-8 border-t border-border-default">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl sm:text-2xl font-extrabold text-primary tracking-tight">
                {lang === "zh" ? "更多推荐" : "Recommended Articles"}
              </h2>
              <Link
                href={lp("/resources")}
                prefetch={false}
                className="hidden sm:inline-flex items-center gap-1.5 text-blue font-bold text-sm hover:opacity-80 transition-all"
              >
                {browseLabel} <ArrowRight size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {relatedArticles.map((a) => (
                <Link
                  key={a.slug}
                  href={lp(`/resources/${a.slug}`)}
                  prefetch={false}
                  className="flex flex-col p-5 rounded-[18px] bg-white dark:bg-bg-surface border border-border-default hover:border-blue/30 hover:-translate-y-1 transition-all duration-300 hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] group"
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
          </div>
        </div>
      </div>

      <ArticleTocClient lang={lang} headings={headings} />
    </div>
  );
}
