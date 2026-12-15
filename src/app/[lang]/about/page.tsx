import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Shield,
  Zap,
  Palette,
  Code2,
  ServerOff,
  Mail,
  MessageSquare,
  FileText,
  ChevronRight,
} from "lucide-react";
import { isLocale, getDictionary, localizePath, SITE_URL, type Locale } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";
import { JsonLd, buildBreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { AboutConstellationIsland } from "@/components/home/HomeInteractive";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: rawLang } = await params;
  if (!isLocale(rawLang)) return {};
  const dict = getDictionary(rawLang);
  const seo = dict.docs.seo.about;
  return buildPageMetadata({
    lang: rawLang,
    path: "/about",
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    ogImage: `/seo/${rawLang}/about.png`,
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  if (!isLocale(rawLang)) notFound();
  const lang: Locale = rawLang;
  const dict = getDictionary(lang);
  const about = dict.pages.about;
  const lp = (p: string) => localizePath(lang, p);

  const techNames: Record<string, string> = {};
  for (const [k, v] of Object.entries(about.techItems as Record<string, { name: string }>)) {
    techNames[k] = v.name;
  }

  return (
    <div className="min-h-screen bg-bg-base text-primary selection:bg-blue/20">
      <JsonLd
        id="json-ld-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: lang === "zh" ? "首页" : "Home", url: `${SITE_URL}${lp("")}` },
          { name: dict.nav.about, url: `${SITE_URL}${lp("/about")}` },
        ])}
      />

      {/* Quiet Header */}
      <section className="w-full pt-10 pb-8 sm:pt-14 sm:pb-10 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <h1
            className="emil-enter text-2xl sm:text-3xl md:text-[34px] font-semibold text-primary tracking-[-0.025em] leading-tight mb-3"
            style={{ animationDelay: "0ms" }}
          >
            {about.title}
          </h1>
          <p
            className="emil-enter text-[15px] sm:text-base text-secondary max-w-xl mx-auto leading-relaxed text-balance"
            style={{ animationDelay: "40ms" }}
          >
            {about.subtitle}
          </p>
        </div>
      </section>

      {/* Core Principles */}
      <section className="w-full pb-12 px-4">
        <div
          className="emil-enter max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4"
          style={{ animationDelay: "75ms" }}
        >
          <div className="rounded-[20px] bg-[#f5f5f7] dark:bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] p-6 sm:p-8 flex flex-col">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-[11px] bg-[#007aff]/10 text-[#007aff] dark:bg-[#0a84ff]/15 dark:text-[#4da3ff] flex items-center justify-center shrink-0">
                <ServerOff size={18} strokeWidth={1.85} />
              </div>
              <h2 className="text-[17px] sm:text-[18px] font-semibold text-primary tracking-[-0.015em]">
                {about.intent.title}
              </h2>
            </div>
            <p className="text-secondary text-[14px] leading-relaxed">
              {about.intent.desc}
            </p>
          </div>

          <div className="rounded-[20px] bg-[#f5f5f7] dark:bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] p-6 sm:p-8 flex flex-col">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-[11px] bg-[#af52de]/10 text-[#9333ea] dark:bg-[#bf5af2]/15 dark:text-[#c77dff] flex items-center justify-center shrink-0">
                <Code2 size={18} strokeWidth={1.85} />
              </div>
              <h2 className="text-[17px] sm:text-[18px] font-semibold text-primary tracking-[-0.015em]">
                {about.process.title}
              </h2>
            </div>
            <p className="text-secondary text-[14px] leading-relaxed">
              {about.process.desc}
            </p>
          </div>
        </div>
      </section>

      {/* Tech Highlights + Starry Tech Constellation */}
      <section className="w-full pb-14 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-3.5 mb-6">
            {[
              {
                key: "privacy" as const,
                icon: Shield,
                badge: "bg-[#34c759]/10 text-[#16a34a] dark:bg-[#30d158]/15 dark:text-[#4ade80]",
              },
              {
                key: "performance" as const,
                icon: Zap,
                badge: "bg-[#ff9500]/10 text-[#d97706] dark:bg-[#ff9f0a]/15 dark:text-[#ffb340]",
              },
              {
                key: "design" as const,
                icon: Palette,
                badge: "bg-[#af52de]/10 text-[#9333ea] dark:bg-[#bf5af2]/15 dark:text-[#c77dff]",
              },
            ].map((feat) => (
              <div
                key={feat.key}
                className="rounded-[18px] bg-[#f5f5f7] dark:bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] p-5 sm:p-6"
              >
                <div className={`w-9 h-9 rounded-[11px] flex items-center justify-center mb-3.5 ${feat.badge}`}>
                  <feat.icon size={18} strokeWidth={1.85} />
                </div>
                <h3 className="text-[15px] font-semibold text-primary mb-1.5 tracking-[-0.01em]">
                  {about.features[feat.key]}
                </h3>
                <p className="text-secondary text-[13px] leading-relaxed">
                  {about.features[`${feat.key}Desc` as keyof typeof about.features]}
                </p>
              </div>
            ))}
          </div>

          <AboutConstellationIsland techNames={techNames} />
        </div>
      </section>

      {/* Contact & Legal */}
      <section className="w-full border-t border-border-default/60 py-12 sm:py-14 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-[12px] font-semibold uppercase tracking-wider text-secondary/70 mb-4 px-1">
            {about.contact.title}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-3.5">
            <div className="rounded-[18px] bg-[#f5f5f7] dark:bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] p-5 sm:p-6 flex flex-col justify-between">
              <div>
                <div className="w-9 h-9 rounded-[11px] bg-[#007aff]/10 text-[#007aff] dark:bg-[#0a84ff]/15 dark:text-[#4da3ff] flex items-center justify-center mb-3.5">
                  <Mail size={18} strokeWidth={1.85} />
                </div>
                <h3 className="text-[15px] font-semibold text-primary mb-1.5">
                  {about.contact.emailTitle}
                </h3>
                <p className="text-secondary text-[13px] leading-relaxed mb-4">
                  {about.contact.emailDesc}
                </p>
              </div>
              <a
                href={`mailto:${about.contact.email}`}
                className="inline-flex items-center gap-0.5 text-[#0071e3] dark:text-[#2997ff] font-medium text-[13px] break-all hover:underline"
              >
                {about.contact.email}
              </a>
            </div>

            <div className="rounded-[18px] bg-[#f5f5f7] dark:bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] p-5 sm:p-6">
              <div className="w-9 h-9 rounded-[11px] bg-[#34c759]/10 text-[#16a34a] dark:bg-[#30d158]/15 dark:text-[#4ade80] flex items-center justify-center mb-3.5">
                <MessageSquare size={18} strokeWidth={1.85} />
              </div>
              <h3 className="text-[15px] font-semibold text-primary mb-1.5">
                {about.contact.feedbackTitle}
              </h3>
              <p className="text-secondary text-[13px] leading-relaxed">
                {about.contact.feedbackDesc}
              </p>
            </div>

            <div className="rounded-[18px] bg-[#f5f5f7] dark:bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] p-5 sm:p-6 flex flex-col justify-between">
              <div>
                <div className="w-9 h-9 rounded-[11px] bg-[#af52de]/10 text-[#9333ea] dark:bg-[#bf5af2]/15 dark:text-[#c77dff] flex items-center justify-center mb-3.5">
                  <FileText size={18} strokeWidth={1.85} />
                </div>
                <h3 className="text-[15px] font-semibold text-primary mb-1.5">
                  {about.contact.legalTitle}
                </h3>
                <p className="text-secondary text-[13px] leading-relaxed mb-4">
                  {about.contact.legalDesc}
                </p>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-[13px] font-medium">
                <Link href={lp("/privacy")} prefetch={false} className="group inline-flex items-center gap-0.5 text-[#0071e3] dark:text-[#2997ff] hover:underline">
                  {dict.home.footer.privacyPolicy}
                  <ChevronRight size={13} className="transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5" />
                </Link>
                <Link href={lp("/terms")} prefetch={false} className="group inline-flex items-center gap-0.5 text-[#0071e3] dark:text-[#2997ff] hover:underline">
                  {dict.home.footer.termsOfService}
                  <ChevronRight size={13} className="transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5" />
                </Link>
                <Link href={lp("/resources")} prefetch={false} className="group inline-flex items-center gap-0.5 text-[#0071e3] dark:text-[#2997ff] hover:underline">
                  {dict.nav.resources}
                  <ChevronRight size={13} className="transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
