import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, Calendar, Tag, Clock, User } from "lucide-react";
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
  const backLabel = lang === "zh" ? "返回使用指南" : "Guides";
  const browseLabel = lang === "zh" ? "全部文章" : "All guides";

  const relatedArticles = articles.filter((a) => a.slug !== slug).slice(0, 6);

  return (
    <div className="flex-1 bg-bg-base text-primary relative selection:bg-blue/20">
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

      <div className="max-w-5xl mx-auto px-4 pt-8 pb-16 sm:pt-12 sm:pb-20 flex flex-col lg:flex-row gap-10 xl:gap-14">
        {headings.length > 0 && (
          <aside className="hidden lg:block w-[220px] shrink-0">
            <nav className="sticky top-20 max-h-[calc(100vh-110px)] overflow-y-auto custom-scrollbar">
              <h3 className="text-[11px] font-semibold text-secondary/70 mb-3 uppercase tracking-wider">
                {lang === "zh" ? "目录" : "On this page"}
              </h3>
              <ul className="space-y-2.5 text-[13px] pb-10 pr-3 border-l border-border-default/60 pl-3.5">
                {headings.map((h) => (
                  <li
                    key={h.id}
                    className={cn(
                      "line-clamp-2 leading-snug",
                      h.level === 3 && "pl-3 text-[12px]"
                    )}
                  >
                    <a
                      href={`#${h.id}`}
                      className="text-secondary hover:text-[#0071e3] dark:hover:text-[#2997ff] transition-colors duration-150"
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
            className="inline-flex items-center gap-1 text-[13px] text-secondary hover:text-[#0071e3] dark:hover:text-[#2997ff] transition-colors duration-150 mb-6 font-medium"
          >
            <ChevronLeft size={15} /> {backLabel}
          </Link>

          <header className="pb-6 mb-8 border-b border-border-default/60">
            <h1 className="text-2xl sm:text-3xl md:text-[34px] font-semibold text-primary mb-3.5 tracking-[-0.025em] leading-tight">
              {article.title[lang]}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-secondary/80">
              <span className="flex items-center gap-1">
                <User size={13} />
                {lang === "zh" ? "PictKit" : "PictKit"}
              </span>
              <span className="flex items-center gap-1 tabular-nums">
                <Calendar size={13} />
                <time dateTime={article.date}>{article.date}</time>
              </span>
              <span className="flex items-center gap-1 tabular-nums">
                <Clock size={13} />
                {lang === "zh"
                  ? `约 ${readingMinutes} 分钟`
                  : `${readingMinutes} min read`}
              </span>
              <span className="flex items-center gap-1 text-[#0071e3] dark:text-[#2997ff]">
                <Tag size={13} />
                {getCategoryLabel(article.category, lang)}
              </span>
            </div>
          </header>

          <article
            className={cn(
              "prose prose-sm sm:prose-base max-w-none break-words w-full overflow-hidden",
              "prose-headings:text-primary prose-headings:font-semibold prose-headings:tracking-[-0.02em]",
              "prose-p:text-secondary prose-p:leading-relaxed",
              "prose-a:text-[#0071e3] dark:prose-a:text-[#2997ff] prose-a:no-underline hover:prose-a:underline",
              "prose-strong:text-primary prose-pre:bg-[#1c1c1e] prose-pre:text-gray-100 prose-pre:rounded-[14px] prose-pre:max-w-full prose-pre:overflow-x-auto",
              "prose-blockquote:border-l-[#0071e3] prose-blockquote:bg-[#f5f5f7] dark:prose-blockquote:bg-white/[0.05] prose-blockquote:rounded-r-lg prose-blockquote:py-0.5 prose-blockquote:pr-4",
              "prose-li:text-secondary prose-li:leading-relaxed",
              "prose-table:border prose-table:rounded-lg prose-th:bg-[#f5f5f7] dark:prose-th:bg-white/[0.05] prose-th:text-primary prose-th:font-semibold prose-th:px-4 prose-th:py-2 prose-td:px-4 prose-td:py-2 prose-td:border-b prose-td:border-border-default/60",
              "prose-img:rounded-[14px]",
              "dark:prose-headings:text-primary dark:prose-p:text-secondary/90 dark:prose-strong:text-primary dark:prose-li:text-secondary/90"
            )}
            dangerouslySetInnerHTML={{ __html: html }}
          />

          {/* Compact Author Card */}
          <div className="mt-12 p-5 sm:p-6 rounded-[18px] bg-[#f5f5f7] dark:bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3.5">
              <div className="w-9 h-9 rounded-full bg-[#007aff]/10 text-[#007aff] dark:bg-[#0a84ff]/15 dark:text-[#4da3ff] flex items-center justify-center shrink-0">
                <User size={17} />
              </div>
              <div>
                <div className="text-[14px] font-semibold text-primary">
                  PictKit
                </div>
                <p className="text-[12.5px] text-secondary">
                  {lang === "zh"
                    ? "纯浏览器本地运行的免费图片工具。"
                    : "Free image tools running locally in your browser."}
                </p>
              </div>
            </div>
            <Link
              href={lp("/about")}
              prefetch={false}
              className="group inline-flex items-center gap-0.5 text-[#0071e3] dark:text-[#2997ff] font-medium text-[13px] hover:underline"
            >
              {lang === "zh" ? "关于项目" : "About"}
              <ChevronRight
                size={14}
                className="transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          {/* Recommended Articles */}
          <div className="mt-12 pt-8 border-t border-border-default/60">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[12px] font-semibold uppercase tracking-wider text-secondary/70">
                {lang === "zh" ? "更多文章" : "More guides"}
              </h2>
              <Link
                href={lp("/resources")}
                prefetch={false}
                className="group inline-flex items-center gap-0.5 text-[#0071e3] dark:text-[#2997ff] font-medium text-[13px] hover:underline"
              >
                {browseLabel}
                <ChevronRight
                  size={14}
                  className="transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5"
                />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {relatedArticles.map((a) => (
                <Link
                  key={a.slug}
                  href={lp(`/resources/${a.slug}`)}
                  prefetch={false}
                  className="emil-tile emil-press group flex flex-col p-4 rounded-[16px] bg-[#f5f5f7] dark:bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] hover:bg-[#ebebf0] dark:hover:bg-white/[0.1]"
                >
                  <time
                    dateTime={a.date}
                    className="text-[11px] text-secondary/70 tabular-nums mb-1.5"
                  >
                    {a.date}
                  </time>
                  <h3 className="text-[13.5px] font-semibold text-primary leading-snug line-clamp-2 group-hover:text-[#0071e3] dark:group-hover:text-[#2997ff] transition-colors duration-150">
                    {a.title[lang]}
                  </h3>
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
