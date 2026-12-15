import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Shield,
  Check,
  Lock,
  Zap,
  ArrowRight,
  ArrowDown,
  Minimize2,
  RefreshCw,
  Wand2,
  Monitor,
  FileImage,
  Crop,
  Sliders,
  Pipette,
  QrCode,
} from "lucide-react";
import { articles, getCategoryLabel } from "@/data/articles";
import { ALL_TOOLS } from "@/data/tools";
import { isLocale, getDictionary, localizePath, type Locale } from "@/lib/i18n";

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
import { buildPageMetadata } from "@/lib/seo";
import {
  JsonLd,
  buildWebSiteJsonLd,
  buildFaqJsonLd,
} from "@/components/seo/JsonLd";
import {
  HeroParticles,
  HeroSearchTrigger,
  HomeConstellationIsland,
  HomeFaqAccordion,
} from "@/components/home/HomeInteractive";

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

function DashedArrow() {
  return (
    <div className="flex flex-col md:flex-row items-center justify-center shrink-0 z-0">
      <div className="hidden md:flex items-center w-8 lg:w-16 opacity-50">
        <div className="flex-1 h-0 border-t-2 border-dashed border-border-default" />
        <ArrowRight className="-ml-3 text-border-default" size={24} />
      </div>
      <div className="flex md:hidden flex-col items-center h-10 my-2 opacity-50">
        <div className="flex-1 w-0 border-l-2 border-dashed border-border-default" />
        <ArrowDown className="-mt-3 text-border-default" size={24} />
      </div>
    </div>
  );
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

  // SEO #5: Home H1 incorporates core keyword ("免费在线图片处理工具" / "Free Online Image Processing Tools")
  const heroH1 =
    lang === "zh"
      ? "免费在线图片处理工具"
      : "Free Online Image Processing Tools";
  const heroSubtitle = home.heroTitle;

  return (
    <div className="flex flex-col bg-bg-base theme-transition selection:bg-blue/30">
      <JsonLd
        id="json-ld-website"
        data={buildWebSiteJsonLd(lang, home.seo.title, home.seo.description)}
      />
      <JsonLd id="json-ld-home-faq" data={buildFaqJsonLd(faqItems)} />

      {/* PHASE 1: HERO SECTION — Compact so Popular Tools sit right inside the first viewport */}
      <section className="relative w-full flex flex-col items-center justify-center pt-10 pb-8 md:pt-14 md:pb-12">
        <HeroParticles />

        <div className="relative z-10 text-center space-y-3 px-4 w-full max-w-4xl mx-auto">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-primary leading-[1.15] tracking-tight mb-2 md:mb-3">
            {heroH1}
          </h1>
          <p className="text-base sm:text-lg md:text-xl font-semibold text-secondary mb-4 md:mb-6">
            {heroSubtitle}
          </p>

          <HeroSearchTrigger placeholder={home.searchPlaceholder} />

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-6 text-xs sm:text-sm font-bold text-secondary">
            <span className="flex items-center gap-1.5">
              <Check className="w-4 h-4" /> {home.trust.local}
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="w-4 h-4" /> {home.trust.noupload}
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="w-4 h-4" /> {home.trust.free}
            </span>
          </div>
        </div>
      </section>

      {/* POPULAR TOOLS — Clean symmetrical Bento Grid (2-col mobile, 4-col desktop) */}
      <section className="max-w-6xl mx-auto w-full px-4 pt-4 pb-16">
        <div className="flex items-center justify-between mb-6 px-1">
          <h2 className="text-xl sm:text-2xl font-extrabold text-primary tracking-tight">
            {home.popularTools}
          </h2>
          <a
            href="#all-tools"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-blue hover:underline"
          >
            {home.allTools} <ArrowRight size={14} />
          </a>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {POPULAR_KEYS.map((key) => {
            const tool = ALL_TOOLS.find((t) => t.toolKey === key);
            if (!tool) return null;
            const Icon = tool.Icon;
            const shortDesc =
              (home.shortDesc as Record<string, string>)[tool.toolKey] ||
              (dict.desc as Record<string, string>)[tool.toolKey];
            return (
              <Link
                key={tool.path}
                href={lp(tool.path)}
                prefetch={false}
                className="group flex flex-col p-4 sm:p-6 rounded-[20px] bg-bg-surface border border-border-default hover:-translate-y-1 hover:shadow-[0_16px_32px_rgba(0,0,0,0.06)] dark:hover:shadow-[0_16px_32px_rgba(255,255,255,0.03)] hover:border-blue/30 transition-all duration-300"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-blue/10 flex items-center justify-center mb-3 sm:mb-4 text-blue group-hover:scale-105 transition-transform">
                  <Icon className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <h3 className="text-[15px] sm:text-base font-bold text-primary mb-1 tracking-tight truncate group-hover:text-blue transition-colors">
                  {toolNames[tool.toolKey]}
                </h3>
                <p className="text-xs text-secondary leading-relaxed line-clamp-2 mb-3 flex-1">
                  {shortDesc}
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-blue mt-auto">
                  {home.useNow}{" "}
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* PHASE 2: PRODUCT CAPABILITIES */}
      <section className="max-w-6xl mx-auto w-full px-4 py-24 space-y-32">
        {/* Module 1: Compression */}
        <div className="flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue/10 text-blue text-xs font-bold uppercase tracking-widest border border-blue/20">
              <Minimize2 size={14} /> {home.features.compress.tag}
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-primary tracking-tight">
              {home.features.compress.title.split("\n").map((l, i) => (
                <span key={i} className="block">
                  {l}
                </span>
              ))}
            </h2>
            <p className="text-lg text-secondary">{home.features.compress.desc}</p>
          </div>
          <div className="flex-1 w-full">
            <div className="relative rounded-3xl bg-bg-surface border border-border-default shadow-xl overflow-hidden aspect-[4/3] flex items-center justify-center p-6 sm:p-8 group hover:-translate-y-2 transition-transform duration-500">
              <div className="absolute inset-0 bg-blue/5 group-hover:bg-blue/10 transition-colors" />
              <div className="relative w-full max-w-sm bg-bg-base rounded-2xl shadow-sm border border-border-default p-5 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-primary">photo_4k.jpg</span>
                  <span className="text-xs font-bold text-blue bg-blue/10 px-2.5 py-1 rounded-full">
                    -81%
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-bg-subtle border border-border-default">
                    <div className="text-[10px] font-semibold text-secondary mb-1">
                      {lang === "zh" ? "压缩前" : "Original"}
                    </div>
                    <div className="text-base font-extrabold text-primary">4.8 MB</div>
                    <div className="mt-2 h-1.5 rounded-full bg-secondary/20 w-full" />
                  </div>
                  <div className="p-3 rounded-xl bg-blue/10 border border-blue/30">
                    <div className="text-[10px] font-semibold text-blue mb-1">
                      {lang === "zh" ? "压缩后" : "Compressed"}
                    </div>
                    <div className="text-base font-extrabold text-blue">920 KB</div>
                    <div className="mt-2 h-1.5 rounded-full bg-blue w-1/4" />
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] text-secondary pt-1">
                  <span>{lang === "zh" ? "画质保持 92%" : "Quality 92%"}</span>
                  <span className="font-semibold text-primary">JPG · PNG · WebP</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Module 2: Format Conversion */}
        <div className="flex flex-col md:flex-row-reverse items-center gap-12">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 text-green-600 dark:text-green-400 text-xs font-bold uppercase tracking-widest border border-green-500/20">
              <RefreshCw size={14} /> {home.features.convert.tag}
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-primary tracking-tight">
              {home.features.convert.title.split("\n").map((l, i) => (
                <span key={i} className="block">
                  {l}
                </span>
              ))}
            </h2>
            <p className="text-lg text-secondary">{home.features.convert.desc}</p>
          </div>
          <div className="flex-1 w-full">
            <div className="relative rounded-3xl bg-bg-surface border border-border-default shadow-xl overflow-hidden aspect-[4/3] flex items-center justify-center p-6 sm:p-8 group hover:-translate-y-2 transition-transform duration-500">
              <div className="absolute inset-0 bg-green-500/5 group-hover:bg-green-500/10 transition-colors" />
              <div className="relative w-full max-w-sm bg-bg-base rounded-2xl shadow-sm border border-border-default p-5 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1 text-center py-3.5 rounded-xl bg-bg-subtle border border-border-default font-extrabold text-primary text-base">
                    PNG
                  </div>
                  <ArrowRight
                    className="text-green-500 shrink-0 group-hover:translate-x-1 transition-transform"
                    size={22}
                  />
                  <div className="flex-1 text-center py-3.5 rounded-xl bg-green-500 text-white font-extrabold shadow-md shadow-green-500/20 text-base">
                    WebP
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-bold text-secondary">
                  <span className="py-1.5 rounded-lg bg-bg-subtle border border-border-default">JPG</span>
                  <span className="py-1.5 rounded-lg bg-bg-subtle border border-border-default">AVIF</span>
                  <span className="py-1.5 rounded-lg bg-bg-subtle border border-border-default">SVG</span>
                  <span className="py-1.5 rounded-lg bg-bg-subtle border border-border-default">ICO</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Module 3: Smart Editing */}
        <div className="flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-xs font-bold uppercase tracking-widest border border-cyan-500/20">
              <Wand2 size={14} /> {home.features.smart.tag}
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-primary tracking-tight">
              {home.features.smart.title.split("\n").map((l, i) => (
                <span key={i} className="block">
                  {l}
                </span>
              ))}
            </h2>
            <p className="text-lg text-secondary">{home.features.smart.desc}</p>
          </div>
          <div className="flex-1 w-full">
            <div className="relative rounded-3xl bg-bg-surface border border-border-default shadow-xl overflow-hidden aspect-[4/3] flex items-center justify-center p-6 sm:p-8 group hover:-translate-y-2 transition-transform duration-500">
              <div className="absolute inset-0 bg-cyan-500/5 group-hover:bg-cyan-500/10 transition-colors" />
              <div className="grid grid-cols-2 gap-3 relative w-full max-w-sm p-4 bg-bg-base rounded-2xl shadow-sm border border-border-default">
                <div className="p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex flex-col gap-1.5">
                  <Crop size={18} className="text-cyan-600 dark:text-cyan-400" />
                  <span className="text-xs font-bold text-primary">
                    {lang === "zh" ? "自由裁剪旋转" : "Crop & Rotate"}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-bg-surface border border-border-default flex flex-col gap-1.5">
                  <Sliders size={18} className="text-blue" />
                  <span className="text-xs font-bold text-primary">
                    {lang === "zh" ? "胶片滤镜调色" : "Film Filters"}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-bg-surface border border-border-default flex flex-col gap-1.5">
                  <Pipette size={18} className="text-purple-500" />
                  <span className="text-xs font-bold text-primary">
                    {lang === "zh" ? "吸管取色色卡" : "Color & Palette"}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex flex-col gap-1.5">
                  <QrCode size={18} className="text-cyan-600 dark:text-cyan-400" />
                  <span className="text-xs font-bold text-primary">
                    {lang === "zh" ? "二维码解码" : "QR Decode"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PHASE 3: TOOL CONSTELLATION & USAGE FLOW */}
      <section id="all-tools" className="max-w-[1400px] mx-auto w-full px-4 py-12 pb-24">
        <div className="text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-primary mb-4 tracking-tight">
            {lang === "zh" ? "全能影像工具站" : "All-in-One Image Tools"}
          </h2>
          <p className="text-secondary text-lg mb-8 max-w-2xl mx-auto">
            {lang === "zh"
              ? "探索超过 20 种专业级图像处理能力。点击任意星球，立即进入使用界面。"
              : "Explore over 20 professional image processing capabilities. Click any planet to dive right in."}
          </p>
          <HomeConstellationIsland lang={lang} toolNames={toolNames} />

          {/* Minimalist 4-column static directory for all 23 tools (fast UX + full homepage SEO link equity) */}
          <div className="max-w-6xl mx-auto mt-10 grid grid-cols-2 lg:grid-cols-4 gap-8 text-left pt-8 border-t border-border-default/60">
            {DIRECTORY_GROUPS.map((group) => (
              <div key={group.id}>
                <h3 className="text-xs font-black uppercase tracking-widest text-secondary/70 mb-3 px-2">
                  {dict.nav[group.titleKey]}
                </h3>
                <ul className="space-y-1">
                  {group.tools.map((tool) => (
                    <li key={tool.path}>
                      <Link
                        href={lp(tool.path)}
                        prefetch={false}
                        className="group flex items-center justify-between px-2.5 py-1.5 rounded-lg text-sm font-semibold text-primary hover:text-blue hover:bg-bg-subtle transition-colors"
                      >
                        <span className="truncate">{toolNames[tool.toolKey]}</span>
                        <ArrowRight
                          size={13}
                          className="shrink-0 text-secondary/30 group-hover:text-blue group-hover:translate-x-0.5 transition-all"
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

      {/* 3-Step Flow */}
      <section className="bg-bg-surface border-y border-border-default py-24">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-primary mb-16 tracking-tight">
            {home.flow.title}
          </h2>
          <div className="flex flex-col md:flex-row justify-center items-center relative">
            <div className="relative z-10 flex flex-col items-center p-8 bg-bg-base border border-border-default shadow-sm rounded-3xl w-full max-w-sm md:w-72">
              <div className="w-14 h-14 rounded-full bg-blue/10 text-blue font-black text-2xl flex items-center justify-center mb-6">
                01
              </div>
              <h3 className="text-xl font-bold text-primary mb-2">
                {home.flow.step1}
              </h3>
              <p className="text-base text-secondary">{home.flow.step1Desc}</p>
            </div>

            <DashedArrow />

            <div className="relative z-10 flex flex-col items-center p-8 bg-bg-base border border-border-default shadow-sm rounded-3xl w-full max-w-sm md:w-72">
              <div className="w-14 h-14 rounded-full bg-blue/10 text-blue font-black text-2xl flex items-center justify-center mb-6">
                02
              </div>
              <h3 className="text-xl font-bold text-primary mb-2">
                {home.flow.step2}
              </h3>
              <p className="text-base text-secondary">{home.flow.step2Desc}</p>
            </div>

            <DashedArrow />

            <div className="relative z-10 flex flex-col items-center p-8 bg-bg-base border border-border-default shadow-sm rounded-3xl w-full max-w-sm md:w-72">
              <div className="w-14 h-14 rounded-full bg-blue/10 text-blue font-black text-2xl flex items-center justify-center mb-6">
                03
              </div>
              <h3 className="text-xl font-bold text-primary mb-2">
                {home.flow.step3}
              </h3>
              <p className="text-base text-secondary">{home.flow.step3Desc}</p>
            </div>
          </div>
        </div>
      </section>

      {/* PHASE 4: PRIVACY */}
      <section className="py-32 px-4 max-w-4xl mx-auto text-center">
        <div className="flex flex-col items-center">
          <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mb-8 shadow-[0_0_60px_rgba(34,197,94,0.2)]">
            <Shield className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold text-primary mb-6 tracking-tight">
            {home.privacy.title}
          </h2>
          <p className="text-xl text-secondary max-w-2xl mx-auto mb-16 leading-relaxed">
            {home.privacy.desc}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left">
            <div className="p-8 bg-bg-surface border border-border-default rounded-3xl transition-transform hover:-translate-y-1">
              <Lock className="text-green-500 mb-6" size={28} />
              <h3 className="font-bold text-primary text-xl mb-3">
                {home.privacyCards.secure.title}
              </h3>
              <p className="text-sm text-secondary leading-relaxed">
                {home.privacyCards.secure.desc}
              </p>
            </div>
            <div className="p-8 bg-bg-surface border border-border-default rounded-3xl transition-transform hover:-translate-y-1">
              <Zap className="text-amber-500 mb-6" size={28} />
              <h3 className="font-bold text-primary text-xl mb-3">
                {home.privacyCards.speed.title}
              </h3>
              <p className="text-sm text-secondary leading-relaxed">
                {home.privacyCards.speed.desc}
              </p>
            </div>
            <div className="p-8 bg-bg-surface border border-border-default rounded-3xl transition-transform hover:-translate-y-1">
              <Monitor className="text-blue mb-6" size={28} />
              <h3 className="font-bold text-primary text-xl mb-3">
                {home.privacyCards.offline.title}
              </h3>
              <p className="text-sm text-secondary leading-relaxed">
                {home.privacyCards.offline.desc}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Articles */}
      <section className="py-24 bg-bg-base border-t border-border-default">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-blue mb-2 block">
                {lang === "zh" ? "知识库与技术指南" : "Guides & Insights"}
              </span>
              <h2 className="text-3xl md:text-4xl font-extrabold text-primary tracking-tight">
                {lang === "zh" ? "精选文章与深度教程" : "Featured Guides & Articles"}
              </h2>
            </div>
            <Link
              href={lp("/resources")}
              prefetch={false}
              className="mt-4 sm:mt-0 inline-flex items-center gap-2 text-sm font-bold text-blue hover:underline"
            >
              {lang === "zh" ? "查看全部 25+ 篇教程" : "View all 25+ articles"}{" "}
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {articles.slice(0, 4).map((art) => (
              <Link
                key={art.slug}
                href={lp(`/resources/${art.slug}`)}
                prefetch={false}
                className="p-6 rounded-2xl border border-border-default bg-bg-surface hover:border-blue/50 hover:shadow-md transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-secondary mb-3">
                    <span className="font-semibold text-blue">
                      {getCategoryLabel(art.category, lang)}
                    </span>
                    <time dateTime={art.date}>{art.date}</time>
                  </div>
                  <h3 className="font-bold text-primary text-base mb-2 group-hover:text-blue transition-colors line-clamp-2">
                    {art.title[lang]}
                  </h3>
                  <p className="text-xs text-secondary leading-relaxed line-clamp-3 mb-4">
                    {art.excerpt[lang]}
                  </p>
                </div>
                <span className="text-xs font-bold text-blue inline-flex items-center gap-1 mt-auto">
                  {lang === "zh" ? "阅读全文" : "Read more"} →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-32 bg-bg-surface border-t border-border-default">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-extrabold text-primary mb-16 tracking-tight text-center">
            {home.faq.title}
          </h2>
          <HomeFaqAccordion items={faqItems} />
        </div>
      </section>

      {/* PHASE 5: FOOTER */}
      <footer className="bg-bg-base border-t border-border-default pt-24 pb-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-12 md:gap-8 mb-20">
            <div className="col-span-2">
              <div className="flex items-center gap-3 mb-6 text-primary font-bold text-2xl tracking-tight">
                <div className="w-10 h-10 bg-blue/10 rounded-xl flex items-center justify-center text-blue">
                  <FileImage size={24} />
                </div>
                {home.brandName}
              </div>
              <p
                className="text-base text-secondary leading-relaxed max-w-sm font-medium"
                dangerouslySetInnerHTML={{ __html: home.footer.desc }}
              />
            </div>

            <div>
              <h4 className="font-bold text-primary mb-6 uppercase text-xs tracking-widest">
                {home.footer.coreTools}
              </h4>
              <ul className="space-y-4 text-sm text-secondary font-medium">
                <li>
                  <Link
                  href={lp("/compress-image")}
                  prefetch={false}
                  className="hover:text-blue transition-colors"
                >
                    {home.footer.compress}
                  </Link>
                </li>
                <li>
                  <Link
                  href={lp("/convert-image")}
                  prefetch={false}
                  className="hover:text-blue transition-colors"
                >
                    {home.footer.convert}
                  </Link>
                </li>
                <li>
                  <Link
                  href={lp("/image-filters")}
                  prefetch={false}
                  className="hover:text-blue transition-colors"
                >
                    {home.footer.filters}
                  </Link>
                </li>
                <li>
                  <Link
                  href={lp("/remove-metadata")}
                  prefetch={false}
                  className="hover:text-blue transition-colors"
                >
                    {home.footer.metadata}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-primary mb-6 uppercase text-xs tracking-widest">
                {home.footer.resources}
              </h4>
              <ul className="space-y-4 text-sm text-secondary font-medium">
                <li>
                  <Link
                    href={lp("/resources")}
                    prefetch={false}
                    className="hover:text-blue transition-colors font-semibold text-primary"
                  >
                    {dict.nav.resources}
                  </Link>
                </li>
                <li>
                  <Link href={lp("/manual")} prefetch={false} className="hover:text-blue transition-colors">
                    {home.footer.manual}
                  </Link>
                </li>
                <li>
                  <a
                    href="https://github.com/humenglover/pictkit/commits/main"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-blue transition-colors"
                  >
                    {home.footer.changelog}
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:shengqiangwang666@gmail.com"
                    className="hover:text-blue transition-colors"
                  >
                    {home.footer.feedback}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-primary mb-6 uppercase text-xs tracking-widest">
                {home.footer.terms}
              </h4>
              <ul className="space-y-4 text-sm text-secondary font-medium">
                <li>
                  <Link href={lp("/privacy")} prefetch={false} className="hover:text-blue transition-colors">
                    {home.footer.privacyPolicy}
                  </Link>
                </li>
                <li>
                  <Link href={lp("/terms")} prefetch={false} className="hover:text-blue transition-colors">
                    {home.footer.termsOfService}
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-border-default/50 text-sm text-secondary font-medium">
            <p>
              {`© 2026 ${home.brandName}. ${home.footer.rights}`}
            </p>
            <div className="mt-4 md:mt-0 flex gap-6">
              <span className="flex items-center gap-1.5 hover:text-primary transition-colors">
                <Shield size={16} /> {home.trust.local}
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
