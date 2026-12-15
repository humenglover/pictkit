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
} from "lucide-react";
import { cn } from "@/utils";
import { isLocale, getDictionary, localizePath, SITE_URL, type Locale } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";
import { JsonLd, buildBreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { HeroParticles, AboutConstellationIsland } from "@/components/home/HomeInteractive";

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
    <div className="min-h-screen bg-bg-base transition-colors duration-300 selection:bg-blue/30">
      <JsonLd
        id="json-ld-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: lang === "zh" ? "首页" : "Home", url: `${SITE_URL}${lp("")}` },
          { name: dict.nav.about, url: `${SITE_URL}${lp("/about")}` },
        ])}
      />

      <section className="relative w-full flex flex-col items-center justify-center overflow-hidden py-14 md:py-20">
        <HeroParticles />
        <div className="relative z-10 text-center space-y-5 px-4 w-full max-w-5xl mx-auto flex flex-col items-center">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-primary leading-[1.15] tracking-tight">
            {about.title}
          </h1>
          <p className="text-lg md:text-xl text-secondary max-w-2xl mx-auto font-medium leading-relaxed text-balance">
            {about.subtitle}
          </p>
        </div>
      </section>

      <section className="relative z-10 max-w-6xl mx-auto px-4 pt-12 pb-16 md:pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          <div className="bg-bg-surface/80 backdrop-blur-xl p-8 md:p-12 rounded-[32px] border border-border-default shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none transition-transform hover:-translate-y-1 duration-500 flex flex-col h-full">
            <h2 className="flex items-center gap-4 text-2xl md:text-3xl font-extrabold text-primary mb-6 tracking-tight">
              <div className="w-12 h-12 rounded-xl bg-primary text-bg-surface flex items-center justify-center shrink-0 shadow-sm">
                <ServerOff size={24} strokeWidth={2} />
              </div>
              {about.intent.title}
            </h2>
            <p className="text-secondary text-[16px] leading-relaxed font-medium">
              {about.intent.desc}
            </p>
          </div>

          <div className="bg-bg-surface/80 backdrop-blur-xl p-8 md:p-12 rounded-[32px] border border-border-default shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none transition-transform hover:-translate-y-1 duration-500 flex flex-col h-full">
            <h2 className="flex items-center gap-4 text-2xl md:text-3xl font-extrabold text-primary mb-6 tracking-tight">
              <div className="w-12 h-12 rounded-xl bg-blue/10 text-blue flex items-center justify-center shrink-0 shadow-sm">
                <Code2 size={24} strokeWidth={2} />
              </div>
              {about.process.title}
            </h2>
            <p className="text-secondary text-[16px] leading-relaxed font-medium">
              {about.process.desc}
            </p>
          </div>
        </div>
      </section>

      <section className="relative max-w-6xl mx-auto px-4 pt-16 pb-12 border-t border-border-default">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-extrabold text-primary tracking-tight">
            {about.tech.title}
          </h2>
          <p className="mt-3 text-base md:text-lg text-secondary font-medium max-w-2xl mx-auto">
            {about.tech.desc}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {[
            { key: "privacy" as const, icon: Shield, color: "text-green-500", bg: "bg-green-500/10" },
            { key: "performance" as const, icon: Zap, color: "text-yellow-500", bg: "bg-yellow-500/10" },
            { key: "design" as const, icon: Palette, color: "text-purple-500", bg: "bg-purple-500/10" },
          ].map((feat) => (
            <div
              key={feat.key}
              className="bg-bg-base group p-6 md:p-8 rounded-[24px] border border-border-default hover:border-border-strong transition-all duration-300 hover:shadow-[0_20px_40px_rgb(0,0,0,0.05)] dark:hover:shadow-none relative overflow-hidden h-full"
            >
              <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-5 relative z-10", feat.bg, feat.color)}>
                <feat.icon size={22} strokeWidth={2} />
              </div>
              <h3 className="text-lg font-bold text-primary mb-2 tracking-tight relative z-10">
                {about.features[feat.key]}
              </h3>
              <p className="text-secondary text-sm font-medium leading-relaxed relative z-10">
                {about.features[`${feat.key}Desc` as keyof typeof about.features]}
              </p>
            </div>
          ))}
        </div>

        <AboutConstellationIsland techNames={techNames} />
      </section>

      <section className="relative max-w-6xl mx-auto px-4 pt-16 pb-20 border-t border-border-default">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-extrabold text-primary tracking-tight">
            {about.contact.title}
          </h2>
          <p className="mt-3 text-base md:text-lg text-secondary font-medium max-w-2xl mx-auto leading-relaxed">
            {about.contact.desc}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          <div className="bg-bg-surface border border-border-default rounded-[24px] p-6 md:p-8">
            <div className="w-12 h-12 rounded-xl bg-blue/10 text-blue flex items-center justify-center mb-5">
              <Mail size={22} />
            </div>
            <h3 className="text-lg font-bold text-primary mb-2 tracking-tight">
              {about.contact.emailTitle}
            </h3>
            <p className="text-secondary text-sm leading-relaxed mb-4">
              {about.contact.emailDesc}
            </p>
            <a
              href={`mailto:${about.contact.email}`}
              className="text-blue font-bold text-sm break-all hover:underline"
            >
              {about.contact.email}
            </a>
          </div>

          <div className="bg-bg-surface border border-border-default rounded-[24px] p-6 md:p-8">
            <div className="w-12 h-12 rounded-xl bg-green-500/10 text-green-600 dark:text-green-400 flex items-center justify-center mb-5">
              <MessageSquare size={22} />
            </div>
            <h3 className="text-lg font-bold text-primary mb-2 tracking-tight">
              {about.contact.feedbackTitle}
            </h3>
            <p className="text-secondary text-sm leading-relaxed">
              {about.contact.feedbackDesc}
            </p>
          </div>

          <div className="bg-bg-surface border border-border-default rounded-[24px] p-6 md:p-8">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center mb-5">
              <FileText size={22} />
            </div>
            <h3 className="text-lg font-bold text-primary mb-2 tracking-tight">
              {about.contact.legalTitle}
            </h3>
            <p className="text-secondary text-sm leading-relaxed mb-4">
              {about.contact.legalDesc}
            </p>
            <div className="flex flex-wrap gap-3 text-sm font-bold">
              <Link href={lp("/privacy")} prefetch={false} className="text-blue hover:underline">
                {dict.home.footer.privacyPolicy}
              </Link>
              <Link href={lp("/terms")} prefetch={false} className="text-blue hover:underline">
                {dict.home.footer.termsOfService}
              </Link>
              <Link href={lp("/resources")} prefetch={false} className="text-blue hover:underline">
                {dict.nav.resources}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
