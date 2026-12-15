import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Shield, ChevronLeft } from "lucide-react";
import { marked } from "marked";
import { isLocale, getDictionary, localizePath, SITE_URL } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";
import { JsonLd, buildBreadcrumbJsonLd } from "@/components/seo/JsonLd";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: rawLang } = await params;
  if (!isLocale(rawLang)) return {};
  const seo = getDictionary(rawLang).docs.seo.privacy;
  return buildPageMetadata({
    lang: rawLang,
    path: "/privacy",
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    ogImage: `/seo/${rawLang}/privacy.png`,
  });
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  if (!isLocale(rawLang)) notFound();
  const dict = getDictionary(rawLang);
  const doc = dict.docs.privacy;
  const lp = (p: string) => localizePath(rawLang, p);

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-10 pb-16 sm:pt-14 sm:pb-20">
      <JsonLd
        id="json-ld-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: rawLang === "zh" ? "首页" : "Home", url: `${SITE_URL}${lp("")}` },
          { name: doc.title, url: `${SITE_URL}${lp("/privacy")}` },
        ])}
      />

      <Link
        href={lp("")}
        prefetch={false}
        className="inline-flex items-center gap-1 text-[13px] font-medium text-secondary hover:text-[#0071e3] dark:hover:text-[#2997ff] transition-colors duration-150 mb-6"
      >
        <ChevronLeft size={15} />
        {rawLang === "zh" ? "返回首页" : "Home"}
      </Link>

      <header className="flex items-center gap-3.5 pb-6 mb-10 border-b border-border-default/60">
        <div className="w-10 h-10 rounded-[12px] bg-[#34c759]/10 text-[#16a34a] dark:bg-[#30d158]/15 dark:text-[#4ade80] flex items-center justify-center shrink-0">
          <Shield size={20} strokeWidth={1.85} />
        </div>
        <div>
          <h1 className="text-2xl sm:text-[28px] font-semibold text-primary tracking-[-0.025em] leading-tight">
            {doc.title}
          </h1>
          <p className="text-[12px] text-secondary mt-1 tabular-nums">{doc.lastUpdated}</p>
        </div>
      </header>

      <div className="space-y-9">
        {doc.sections.map((section, index) => (
          <section key={index}>
            <h2 className="text-[17px] font-semibold text-primary tracking-[-0.015em] mb-3">
              {section.title}
            </h2>
            <div
              className="prose prose-sm max-w-none leading-relaxed text-secondary prose-strong:text-primary prose-a:text-[#0071e3] dark:prose-a:text-[#2997ff] prose-a:no-underline hover:prose-a:underline prose-blockquote:border-l-[#0071e3] prose-blockquote:bg-[#f5f5f7] dark:prose-blockquote:bg-white/[0.05] prose-blockquote:rounded-r-lg prose-blockquote:py-0.5 prose-blockquote:pr-4"
              dangerouslySetInnerHTML={{ __html: marked.parse(section.content) as string }}
            />
          </section>
        ))}
      </div>
    </div>
  );
}
