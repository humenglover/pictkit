import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Shield,
  ChevronRight,
  Zap,
  Crop,
  Sliders,
  Pipette,
  QrCode,
  FileImage,
} from "lucide-react";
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

const POPULAR_KEYS = [
  "annotateImage",
  "compressImage",
  "resizeImage",
  "convertImage",
  "exifViewer",
  "qrDecoder",
  "colorPicker",
  "collageMaker",
];

const DIRECTORY_GROUPS = [
  {
    id: "basicOps",
    titleKey: "basicOps" as const,
    tools: [
      { toolKey: "compressImage", path: "/compress-image" },
      { toolKey: "resizeImage", path: "/resize-image" },
      { toolKey: "transformImage", path: "/transform-image" },
      { toolKey: "convertImage", path: "/convert-image" },
      { toolKey: "roundedBorder", path: "/rounded-border" },
    ],
  },
  {
    id: "filterAdjust",
    titleKey: "filterAdjust" as const,
    tools: [
      { toolKey: "imageFilters", path: "/image-filters" },
      { toolKey: "blurImage", path: "/blur-image" },
      { toolKey: "adjustImage", path: "/color-adjust" },
      { toolKey: "colorPicker", path: "/color-picker" },
      { toolKey: "paletteGenerator", path: "/palette-generator" },
    ],
  },
  {
    id: "markInfo",
    titleKey: "markInfo" as const,
    tools: [
      { toolKey: "addWatermark", path: "/watermark" },
      { toolKey: "annotateImage", path: "/annotate-image" },
      { toolKey: "memeGenerator", path: "/meme-generator" },
      { toolKey: "imageCompare", path: "/image-compare" },
      { toolKey: "exifViewer", path: "/exif-viewer" },
      { toolKey: "removeMetadata", path: "/remove-metadata" },
    ],
  },
  {
    id: "combineConvert",
    titleKey: "combineConvert" as const,
    tools: [
      { toolKey: "photoFrame", path: "/photo-frame" },
      { toolKey: "collageMaker", path: "/collage-maker" },
      { toolKey: "splitImage", path: "/split-image" },
      { toolKey: "qrGenerator", path: "/qr-generator" },
      { toolKey: "qrDecoder", path: "/qr-decoder" },
      { toolKey: "svgConverter", path: "/svg-converter" },
      { toolKey: "faviconGenerator", path: "/favicon-generator" },
    ],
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

  const heroSub =
    lang === "zh"
      ? "打开就能用，图片不离开你的设备。"
      : "Open and edit. Your images never leave your device.";

  return (
    <div className="flex flex-col bg-bg-base text-primary selection:bg-blue/20">
      <JsonLd
        id="json-ld-website"
        data={buildWebSiteJsonLd(lang, home.seo.title, home.seo.description)}
      />
      <JsonLd id="json-ld-home-faq" data={buildFaqJsonLd(faqItems)} />

      {/* ================================================================
          1. HERO — Quiet Apple canvas, crisp type, instant tool entry
      ================================================================ */}
      <section className="w-full bg-bg-base pt-12 pb-16 sm:pt-16 sm:pb-20 md:pt-20 md:pb-24 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <p
            className="emil-enter text-xs sm:text-sm font-semibold tracking-wide text-[#0071e3] dark:text-[#2997ff] mb-3"
            style={{ animationDelay: "0ms" }}
          >
            PictKit
          </p>
          <h1
            className="emil-enter text-3xl sm:text-5xl md:text-[56px] font-semibold text-primary tracking-[-0.03em] leading-[1.08] mb-4"
            style={{ animationDelay: "35ms" }}
          >
            {heroH1}
          </h1>
          <p
            className="emil-enter text-base sm:text-lg md:text-[20px] text-secondary font-normal leading-relaxed max-w-xl mx-auto mb-8"
            style={{ animationDelay: "75ms" }}
          >
            {heroSub}
          </p>

          {/* Primary actions */}
          <div
            className="emil-enter flex flex-wrap items-center justify-center gap-4 mb-12 md:mb-14"
            style={{ animationDelay: "110ms" }}
          >
            <HeroSearchTrigger
              variant="pill"
              placeholder={lang === "zh" ? "搜索工具" : "Search tools"}
            />
            <a
              href="#all-tools"
              className="group inline-flex items-center gap-0.5 text-sm sm:text-[15px] font-medium text-[#0071e3] dark:text-[#2997ff] hover:underline"
            >
              {lang === "zh" ? "查看全部 23 款" : "See all 23 tools"}
              <ChevronRight
                size={16}
                className="transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5"
              />
            </a>
          </div>

          {/* 8-tile Quick Access Grid */}
          <div
            className="emil-enter max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5 text-left"
            style={{ animationDelay: "150ms" }}
          >
            {POPULAR_KEYS.map((key) => {
              const tool = ALL_TOOLS.find((t) => t.toolKey === key);
              if (!tool) return null;
              const Icon = tool.Icon;
              return (
                <Link
                  key={tool.path}
                  href={lp(tool.path)}
                  prefetch={false}
                  className="emil-tile emil-press group flex items-center gap-3 px-4 py-3.5 sm:py-4 rounded-[18px] bg-[#f5f5f7] dark:bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] hover:bg-[#ededf1] dark:hover:bg-white/[0.1]"
                >
                  <div className="w-8 h-8 rounded-[10px] bg-white dark:bg-white/10 shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.05)] flex items-center justify-center text-primary/80 group-hover:text-[#0071e3] dark:group-hover:text-[#2997ff] transition-colors duration-150 shrink-0">
                    <Icon className="w-4 h-4" strokeWidth={1.75} />
                  </div>
                  <span className="text-[13px] sm:text-[14px] font-medium text-primary tracking-[-0.01em] truncate">
                    {toolNames[tool.toolKey]}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          2. BENTO GRID — Core capabilities in plain language
      ================================================================ */}
      <section className="w-full bg-[#f5f5f7] dark:bg-[#111113] py-16 sm:py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-2xl mb-10 sm:mb-12">
            <h2 className="text-2xl sm:text-4xl md:text-[40px] font-semibold text-primary tracking-[-0.03em] leading-[1.14]">
              {lang === "zh" ? "常用功能" : "Built for daily image work"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
            {/* Bento 1 (7 cols): Compression */}
            <div className="md:col-span-7 rounded-[24px] bg-white dark:bg-[#1c1c1e] shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_2px_8px_rgba(0,0,0,0.03)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)] p-7 sm:p-9 flex flex-col justify-between overflow-hidden">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-secondary mb-2">
                  {lang === "zh" ? "压缩" : "Compress"}
                </p>
                <h3 className="text-2xl sm:text-[28px] font-semibold text-primary tracking-[-0.02em] leading-tight mb-2.5">
                  {lang === "zh" ? "大幅减小体积，保留清晰度" : "Smaller files, sharp details"}
                </h3>
                <p className="text-sm sm:text-[15px] text-secondary leading-relaxed max-w-lg">
                  {lang === "zh"
                    ? "支持 JPG、PNG、WebP 批量压缩，实时看体积变化，调好直接下载。"
                    : "Batch-compress JPG, PNG, and WebP locally with live size preview."}
                </p>
              </div>

              <div className="mt-8 pt-6 border-t border-border-default/60 flex flex-wrap items-end justify-between gap-6">
                <div>
                  <div className="text-4xl sm:text-5xl font-semibold tracking-[-0.04em] tabular-nums text-[#0071e3] dark:text-[#2997ff]">
                    -81%
                  </div>
                  <div className="text-xs text-secondary mt-1 tabular-nums">
                    4.8 MB → 920 KB
                  </div>
                </div>
                <Link
                  href={lp("/compress-image")}
                  prefetch={false}
                  className="group inline-flex items-center gap-0.5 text-sm font-medium text-[#0071e3] dark:text-[#2997ff] hover:underline"
                >
                  {lang === "zh" ? "去压缩" : "Open Compressor"}
                  <ChevronRight
                    size={15}
                    className="transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5"
                  />
                </Link>
              </div>
            </div>

            {/* Bento 2 (5 cols): Local Privacy */}
            <div className="md:col-span-5 rounded-[24px] bg-white dark:bg-[#1c1c1e] shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_2px_8px_rgba(0,0,0,0.03)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)] p-7 sm:p-9 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-green-500/10 text-green-600 dark:text-green-400 flex items-center justify-center mb-5">
                  <Shield size={20} strokeWidth={1.8} />
                </div>
                <h3 className="text-2xl sm:text-[28px] font-semibold text-primary tracking-[-0.02em] leading-tight mb-2.5">
                  {lang === "zh" ? "纯本地运行" : "Runs locally"}
                </h3>
                <p className="text-sm sm:text-[15px] text-secondary leading-relaxed">
                  {lang === "zh"
                    ? "所有计算都在你的浏览器里完成，图片不会传到任何服务器。"
                    : "Every pixel is processed in your browser. Nothing is ever uploaded."}
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-border-default/60 flex items-center justify-between text-xs font-medium text-secondary">
                <span>WebAssembly · Canvas</span>
                <span className="text-green-600 dark:text-green-400 font-semibold">
                  {lang === "zh" ? "零上传" : "0 uploads"}
                </span>
              </div>
            </div>

            {/* Bento 3 (4 cols): Format Conversion */}
            <div className="md:col-span-4 rounded-[24px] bg-white dark:bg-[#1c1c1e] shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_2px_8px_rgba(0,0,0,0.03)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)] p-7 sm:p-8 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-secondary mb-2">
                  {lang === "zh" ? "格式" : "Convert"}
                </p>
                <h3 className="text-xl sm:text-[22px] font-semibold text-primary tracking-[-0.02em] mb-2">
                  {lang === "zh" ? "主流格式互转" : "Convert formats"}
                </h3>
                <p className="text-sm text-secondary leading-relaxed">
                  {lang === "zh"
                    ? "JPG、PNG、WebP、AVIF、SVG、ICO 直接转换，支持批量打包。"
                    : "Switch between JPG, PNG, WebP, AVIF, SVG, and ICO in bulk."}
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-1.5">
                {["JPG", "PNG", "WebP", "AVIF", "SVG", "ICO"].map((fmt) => (
                  <span
                    key={fmt}
                    className="px-2.5 py-1 rounded-lg bg-[#f5f5f7] dark:bg-white/[0.07] text-xs font-medium text-primary/80"
                  >
                    {fmt}
                  </span>
                ))}
              </div>
            </div>

            {/* Bento 4 (4 cols): Editing */}
            <div className="md:col-span-4 rounded-[24px] bg-white dark:bg-[#1c1c1e] shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_2px_8px_rgba(0,0,0,0.03)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)] p-7 sm:p-8 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-secondary mb-2">
                  {lang === "zh" ? "编辑" : "Edit"}
                </p>
                <h3 className="text-xl sm:text-[22px] font-semibold text-primary tracking-[-0.02em] mb-2">
                  {lang === "zh" ? "标注、裁剪与取色" : "Crop, annotate & pick"}
                </h3>
                <p className="text-sm text-secondary leading-relaxed">
                  {lang === "zh"
                    ? "顺手完成裁剪旋转、打码标注、取色和二维码识别。"
                    : "Crop, blur, annotate, sample colors, or decode QR codes in seconds."}
                </p>
              </div>
              <div className="mt-6 grid grid-cols-4 gap-2">
                {[
                  { Icon: Crop, label: lang === "zh" ? "裁剪" : "Crop" },
                  { Icon: Sliders, label: lang === "zh" ? "滤镜" : "Filter" },
                  { Icon: Pipette, label: lang === "zh" ? "取色" : "Pick" },
                  { Icon: QrCode, label: lang === "zh" ? "扫码" : "QR" },
                ].map(({ Icon, label }) => (
                  <div
                    key={label}
                    className="flex flex-col items-center justify-center py-2.5 rounded-xl bg-[#f5f5f7] dark:bg-white/[0.07] gap-1"
                  >
                    <Icon size={16} className="text-primary/80" />
                    <span className="text-[11px] font-medium text-secondary">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bento 5 (4 cols): Local Speed */}
            <div className="md:col-span-4 rounded-[24px] bg-white dark:bg-[#1c1c1e] shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_2px_8px_rgba(0,0,0,0.03)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)] p-7 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4">
                  <Zap size={20} strokeWidth={1.8} />
                </div>
                <h3 className="text-xl sm:text-[22px] font-semibold text-primary tracking-[-0.02em] mb-2">
                  {lang === "zh" ? "断网也能用" : "Fast & offline-ready"}
                </h3>
                <p className="text-sm text-secondary leading-relaxed">
                  {lang === "zh"
                    ? "Web Worker 多线程处理大图不卡顿，页面加载完即可离线运行。"
                    : "Web Workers keep large batches responsive, even without a connection."}
                </p>
              </div>
              <div className="mt-6 text-xs font-medium text-secondary">
                {lang === "zh" ? "Web Worker 多线程" : "Multi-threaded Workers"}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          3. DARK DIRECTORY BAND — All 23 Tools
      ================================================================ */}
      <section id="all-tools" className="w-full bg-[#000000] text-white py-20 sm:py-28 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <p className="text-xs sm:text-sm font-semibold text-[#2997ff] mb-2">
              {lang === "zh" ? "全部工具" : "All Tools"}
            </p>
            <h2 className="text-3xl sm:text-4xl md:text-[44px] font-semibold tracking-[-0.03em] text-white mb-3">
              {lang === "zh" ? "全部 23 款工具" : "All 23 tools"}
            </h2>
            <p className="text-sm sm:text-base text-white/60">
              {lang === "zh"
                ? "点开即用，不用注册，不用安装。"
                : "Open any tool directly. No sign-up or install."}
            </p>
          </div>

          {/* Desktop radial constellation */}
          <div className="hidden md:block mb-12">
            <HomeConstellationIsland lang={lang} toolNames={toolNames} />
          </div>

          {/* Clean 4-column static directory */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 pt-8 border-t border-white/10">
            {DIRECTORY_GROUPS.map((group) => (
              <div key={group.id}>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-white/45 mb-4 px-2">
                  {dict.nav[group.titleKey]}
                </h3>
                <ul className="space-y-1">
                  {group.tools.map((tool) => (
                    <li key={tool.path}>
                      <Link
                        href={lp(tool.path)}
                        prefetch={false}
                        className="group flex items-center justify-between px-2.5 py-2 rounded-lg text-sm font-medium text-white/85 hover:text-[#2997ff] hover:bg-white/[0.06] transition-colors duration-150"
                      >
                        <span className="truncate">{toolNames[tool.toolKey]}</span>
                        <ChevronRight
                          size={14}
                          className="shrink-0 text-white/25 group-hover:text-[#2997ff] group-hover:translate-x-0.5 transition-[transform,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          4. GUIDES & ARTICLES
      ================================================================ */}
      <section className="w-full bg-[#f5f5f7] dark:bg-[#111113] py-20 sm:py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-secondary mb-2">
                {lang === "zh" ? "使用指南" : "Guides"}
              </p>
              <h2 className="text-2xl sm:text-4xl font-semibold text-primary tracking-[-0.03em]">
                {lang === "zh" ? "实用教程" : "Guides"}
              </h2>
            </div>
            <Link
              href={lp("/resources")}
              prefetch={false}
              className="group inline-flex items-center gap-0.5 text-sm font-medium text-[#0071e3] dark:text-[#2997ff] hover:underline"
            >
              {lang === "zh" ? "全部文章" : "All guides"}
              <ChevronRight
                size={15}
                className="transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {articles.slice(0, 4).map((art) => (
              <Link
                key={art.slug}
                href={lp(`/resources/${art.slug}`)}
                prefetch={false}
                className="emil-tile emil-press group p-6 rounded-[22px] bg-white dark:bg-[#1c1c1e] shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_2px_8px_rgba(0,0,0,0.03)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)] hover:shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_12px_28px_-8px_rgba(0,0,0,0.08)] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] font-medium text-secondary mb-3">
                    <span className="text-[#0071e3] dark:text-[#2997ff]">
                      {getCategoryLabel(art.category, lang)}
                    </span>
                    <time dateTime={art.date} className="tabular-nums">
                      {art.date}
                    </time>
                  </div>
                  <h3 className="font-semibold text-primary text-[15px] leading-snug mb-2 group-hover:text-[#0071e3] dark:group-hover:text-[#2997ff] transition-colors duration-150 line-clamp-2">
                    {art.title[lang]}
                  </h3>
                  <p className="text-xs text-secondary leading-relaxed line-clamp-3 mb-4">
                    {art.excerpt[lang]}
                  </p>
                </div>
                <span className="text-xs font-medium text-[#0071e3] dark:text-[#2997ff] inline-flex items-center gap-0.5 mt-auto">
                  {lang === "zh" ? "阅读全文" : "Read more"}
                  <ChevronRight
                    size={13}
                    className="transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5"
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          5. FAQ — Pure white calm band
      ================================================================ */}
      <section className="w-full bg-bg-base py-20 sm:py-24 px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-4xl font-semibold text-primary mb-10 tracking-[-0.03em] text-center">
            {home.faq.title}
          </h2>
          <HomeFaqAccordion items={faqItems} />
        </div>
      </section>

      {/* ================================================================
          6. APPLE-STYLE MINIMAL FOOTER
      ================================================================ */}
      <footer className="w-full bg-[#f5f5f7] dark:bg-[#111113] border-t border-border-default/60 pt-14 pb-8 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-10 md:gap-8 pb-12 border-b border-border-default/60">
            <div className="col-span-2">
              <div className="flex items-center gap-2.5 mb-3 text-primary font-semibold text-lg tracking-tight">
                <div className="w-8 h-8 bg-[#0071e3]/10 rounded-lg flex items-center justify-center text-[#0071e3] dark:text-[#2997ff]">
                  <FileImage size={18} />
                </div>
                {home.brandName}
              </div>
              <p
                className="text-xs sm:text-sm text-secondary leading-relaxed max-w-sm"
                dangerouslySetInnerHTML={{ __html: home.footer.desc }}
              />
            </div>

            <div>
              <h4 className="font-semibold text-primary mb-3.5 text-xs">
                {home.footer.coreTools}
              </h4>
              <ul className="space-y-2.5 text-xs text-secondary">
                <li>
                  <Link href={lp("/compress-image")} prefetch={false} className="hover:text-primary transition-colors">
                    {home.footer.compress}
                  </Link>
                </li>
                <li>
                  <Link href={lp("/convert-image")} prefetch={false} className="hover:text-primary transition-colors">
                    {home.footer.convert}
                  </Link>
                </li>
                <li>
                  <Link href={lp("/image-filters")} prefetch={false} className="hover:text-primary transition-colors">
                    {home.footer.filters}
                  </Link>
                </li>
                <li>
                  <Link href={lp("/remove-metadata")} prefetch={false} className="hover:text-primary transition-colors">
                    {home.footer.metadata}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-primary mb-3.5 text-xs">
                {home.footer.resources}
              </h4>
              <ul className="space-y-2.5 text-xs text-secondary">
                <li>
                  <Link href={lp("/resources")} prefetch={false} className="hover:text-primary transition-colors">
                    {dict.nav.resources}
                  </Link>
                </li>
                <li>
                  <Link href={lp("/manual")} prefetch={false} className="hover:text-primary transition-colors">
                    {home.footer.manual}
                  </Link>
                </li>
                <li>
                  <a
                    href="https://github.com/humenglover/pictkit/commits/main"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-primary transition-colors"
                  >
                    {home.footer.changelog}
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:shengqiangwang666@gmail.com"
                    className="hover:text-primary transition-colors"
                  >
                    {home.footer.feedback}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-primary mb-3.5 text-xs">
                {home.footer.terms}
              </h4>
              <ul className="space-y-2.5 text-xs text-secondary">
                <li>
                  <Link href={lp("/privacy")} prefetch={false} className="hover:text-primary transition-colors">
                    {home.footer.privacyPolicy}
                  </Link>
                </li>
                <li>
                  <Link href={lp("/terms")} prefetch={false} className="hover:text-primary transition-colors">
                    {home.footer.termsOfService}
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-center pt-6 text-xs text-secondary gap-3">
            <p>{`© 2026 ${home.brandName}. ${home.footer.rights}`}</p>
            <span className="flex items-center gap-1.5">
              <Shield size={14} /> {home.trust.local}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
