import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Shield, ChevronRight } from "lucide-react";
import { articles, getCategoryLabel } from "@/data/articles";
import { ALL_TOOLS } from "@/data/tools";
import { isLocale, getDictionary, localizePath, type Locale } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";
import {
  JsonLd,
  buildWebSiteJsonLd,
  buildFaqJsonLd,
} from "@/components/seo/JsonLd";
import {
  HeroSearchTrigger,
  HomeConstellationIsland,
  HomeFaqAccordion,
} from "@/components/home/HomeInteractive";

const FEATURED_TOOL_KEYS = [
  { key: "annotateImage", iconBg: "bg-[#ff9500]/10 text-[#d97706] dark:bg-[#ff9f0a]/15 dark:text-[#ffb340]" },
  { key: "qrDecoder", iconBg: "bg-[#34c759]/10 text-[#16a34a] dark:bg-[#30d158]/15 dark:text-[#4ade80]" },
  { key: "exifViewer", iconBg: "bg-[#007aff]/10 text-[#007aff] dark:bg-[#0a84ff]/15 dark:text-[#4da3ff]" },
  { key: "colorPicker", iconBg: "bg-[#af52de]/10 text-[#9333ea] dark:bg-[#bf5af2]/15 dark:text-[#c77dff]" },
];

const TOOL_GROUPS = [
  {
    id: "basicOps" as const,
    iconBg: "bg-[#007aff]/10 text-[#007aff] dark:bg-[#0a84ff]/15 dark:text-[#4da3ff]",
  },
  {
    id: "filterAdjust" as const,
    iconBg: "bg-[#af52de]/10 text-[#9333ea] dark:bg-[#bf5af2]/15 dark:text-[#c77dff]",
  },
  {
    id: "markInfo" as const,
    iconBg: "bg-[#ff9500]/10 text-[#d97706] dark:bg-[#ff9f0a]/15 dark:text-[#ffb340]",
  },
  {
    id: "combineConvert" as const,
    iconBg: "bg-[#34c759]/10 text-[#16a34a] dark:bg-[#30d158]/15 dark:text-[#4ade80]",
  },
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: rawLang } = await params;
  if (!isLocale(rawLang)) return {};
  const dict = getDictionary(rawLang);

  return buildPageMetadata({
    lang: rawLang,
    path: "",
    title: dict.home.seo.title,
    description: dict.home.seo.description,
    keywords: dict.home.seo.keywords,
    ogImage: `/seo/${rawLang}/home.png`,
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  if (!isLocale(rawLang)) notFound();
  const lang: Locale = rawLang;
  const dict = getDictionary(lang);
  const home = dict.home;
  const toolNames = dict.tools as Record<string, string>;
  const lp = (p: string) => localizePath(lang, p);

  const faqItems = [
    { question: home.faq.q1, answer: home.faq.a1 },
    { question: home.faq.q2, answer: home.faq.a2 },
    { question: home.faq.q3, answer: home.faq.a3 },
    { question: home.faq.q4, answer: home.faq.a4 },
  ];

  const heroH1 =
    lang === "zh"
      ? "免费在线图片处理工具"
      : "Free Online Image Tools";

  return (
    <div className="flex flex-col bg-bg-base text-primary selection:bg-blue/20">
      <JsonLd
        id="json-ld-website"
        data={buildWebSiteJsonLd(lang, home.seo.title, home.seo.description)}
      />
      <JsonLd id="json-ld-home-faq" data={buildFaqJsonLd(faqItems)} />

      {/* ================================================================
          1. QUIET HEADER + SEARCH — Zero marketing paragraphs
      ================================================================ */}
      <section className="w-full pt-10 pb-8 sm:pt-14 sm:pb-10 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <h1
            className="emil-enter text-2xl sm:text-3xl md:text-[34px] font-semibold text-primary tracking-[-0.025em] leading-tight mb-5"
            style={{ animationDelay: "0ms" }}
          >
            {heroH1}
          </h1>
          <div className="emil-enter" style={{ animationDelay: "40ms" }}>
            <HeroSearchTrigger
              variant="bar"
              placeholder={
                lang === "zh"
                  ? "搜索 21 款图片工具..."
                  : "Search 21 image tools..."
              }
            />
          </div>
        </div>
      </section>

      {/* ================================================================
          2. FEATURED HIGH-DEMAND TOOLS + ALL 23 TOOLS
      ================================================================ */}
      <section id="all-tools" className="w-full pb-16 sm:pb-20 px-4">
        <div className="max-w-5xl mx-auto space-y-9">
          {/* Top-of-page spotlight for highest-demand tools */}
          <div className="emil-enter" style={{ animationDelay: "55ms" }}>
            <h2 className="text-[12px] font-semibold uppercase tracking-wider text-secondary/70 mb-3 px-1">
              {lang === "zh" ? "高频常用" : "Most Used"}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
              {FEATURED_TOOL_KEYS.map(({ key, iconBg }) => {
                const tool = ALL_TOOLS.find((t) => t.toolKey === key);
                if (!tool) return null;
                const Icon = tool.Icon;
                return (
                  <Link
                    key={tool.path}
                    href={lp(tool.path)}
                    prefetch={false}
                    className="emil-tile emil-press group flex items-center gap-3 px-4 py-3.5 rounded-[16px] bg-[#f5f5f7] dark:bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.04)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.07)] hover:bg-[#ebebf0] dark:hover:bg-white/[0.11]"
                  >
                    <div
                      className={`w-9 h-9 rounded-[11px] flex items-center justify-center shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.04] ${iconBg}`}
                    >
                      <Icon className="w-[18px] h-[18px]" strokeWidth={1.85} />
                    </div>
                    <span className="text-[14px] font-semibold text-primary tracking-[-0.01em] truncate">
                      {toolNames[tool.toolKey]}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          {TOOL_GROUPS.map((group, groupIdx) => {
            const tools = ALL_TOOLS.filter((t) => t.group === group.id);
            return (
              <div
                key={group.id}
                className="emil-enter"
                style={{ animationDelay: `${65 + groupIdx * 35}ms` }}
              >
                <h2 className="text-[12px] font-semibold uppercase tracking-wider text-secondary/70 mb-3 px-1">
                  {dict.nav[group.id]}
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 sm:gap-3">
                  {tools.map((tool) => {
                    const Icon = tool.Icon;
                    return (
                      <Link
                        key={tool.path}
                        href={lp(tool.path)}
                        prefetch={false}
                        className="emil-tile emil-press group flex items-center gap-3 px-3.5 py-3 rounded-[16px] bg-[#f5f5f7] dark:bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] hover:bg-[#ebebf0] dark:hover:bg-white/[0.11]"
                      >
                        <div
                          className={`w-9 h-9 rounded-[11px] flex items-center justify-center shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.04] ${group.iconBg}`}
                        >
                          <Icon className="w-[18px] h-[18px]" strokeWidth={1.85} />
                        </div>
                        <span className="text-[13.5px] font-medium text-primary tracking-[-0.01em] truncate">
                          {toolNames[tool.toolKey]}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================================================
          2.5. STARRY CONSTELLATION — Interactive visual map, zero text bloat
      ================================================================ */}
      <section className="w-full pb-14 sm:pb-18 px-4">
        <div className="max-w-5xl mx-auto">
          <HomeConstellationIsland lang={lang} toolNames={toolNames} />
        </div>
      </section>

      {/* ================================================================
          3. GUIDES — Clean single-line list, zero excerpt walls
      ================================================================ */}
      <section className="w-full bg-[#f5f5f7]/60 dark:bg-white/[0.02] border-t border-border-default/60 py-12 sm:py-14 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-4 px-1">
            <h2 className="text-[12px] font-semibold uppercase tracking-wider text-secondary/70">
              {lang === "zh" ? "使用指南" : "Guides"}
            </h2>
            <Link
              href={lp("/resources")}
              prefetch={false}
              className="group inline-flex items-center gap-0.5 text-[13px] font-medium text-[#0071e3] dark:text-[#2997ff] hover:underline"
            >
              {lang === "zh" ? "全部" : "All"}
              <ChevronRight
                size={14}
                className="transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          <div className="divide-y divide-border-default/60 border-y border-border-default/60">
            {articles.slice(0, 4).map((art) => (
              <Link
                key={art.slug}
                href={lp(`/resources/${art.slug}`)}
                prefetch={false}
                className="group flex items-center justify-between gap-4 py-3.5 px-1 hover:text-[#0071e3] dark:hover:text-[#2997ff] transition-colors duration-150"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="hidden sm:inline-block shrink-0 text-[11px] font-medium text-secondary/70 w-16">
                    {getCategoryLabel(art.category, lang)}
                  </span>
                  <span className="text-[14px] font-medium text-primary group-hover:text-[#0071e3] dark:group-hover:text-[#2997ff] truncate transition-colors duration-150">
                    {art.title[lang]}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-secondary/60">
                  <time dateTime={art.date} className="hidden sm:inline text-[12px] tabular-nums">
                    {art.date}
                  </time>
                  <ChevronRight
                    size={14}
                    className="transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          4. COMPACT FAQ — Collapsed by default, zero text wall
      ================================================================ */}
      <section className="w-full bg-bg-base py-12 sm:py-14 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-[12px] font-semibold uppercase tracking-wider text-secondary/70 mb-4 px-1">
            {home.faq.title}
          </h2>
          <HomeFaqAccordion items={faqItems} />
        </div>
      </section>

      {/* ================================================================
          5. MINIMAL FOOTER — Single quiet row
      ================================================================ */}
      <footer className="w-full border-t border-border-default/60 py-7 px-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] text-secondary">
          <div className="flex items-center gap-3">
            <span>{`© 2026 ${home.brandName}`}</span>
            <span className="text-border-strong">·</span>
            <span className="inline-flex items-center gap-1">
              <Shield size={13} />
              {home.trust.local}
            </span>
          </div>

          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link href={lp("/resources")} prefetch={false} className="hover:text-primary transition-colors">
              {dict.nav.resources}
            </Link>
            <Link href={lp("/manual")} prefetch={false} className="hover:text-primary transition-colors">
              {home.footer.manual}
            </Link>
            <Link href={lp("/about")} prefetch={false} className="hover:text-primary transition-colors">
              {dict.nav.about}
            </Link>
            <Link href={lp("/privacy")} prefetch={false} className="hover:text-primary transition-colors">
              {home.footer.privacyPolicy}
            </Link>
            <Link href={lp("/terms")} prefetch={false} className="hover:text-primary transition-colors">
              {home.footer.termsOfService}
            </Link>
            <a
              href="https://github.com/humenglover/pictkit/commits/main"
              target="_blank"
              rel="noreferrer"
              className="hover:text-primary transition-colors"
            >
              {home.footer.changelog}
            </a>
            <a
              href="mailto:shengqiangwang666@gmail.com"
              className="hover:text-primary transition-colors"
            >
              {home.footer.feedback}
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
