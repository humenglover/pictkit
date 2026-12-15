import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shield } from "lucide-react";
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
    <div className="w-full max-w-3xl mx-auto px-6 py-12">
      <JsonLd
        id="json-ld-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: rawLang === "zh" ? "首页" : "Home", url: `${SITE_URL}${lp("")}` },
          { name: doc.title, url: `${SITE_URL}${lp("/privacy")}` },
        ])}
      />
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-blue-muted rounded-xl text-blue">
          <Shield size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-primary">{doc.title}</h1>
          <p className="text-sm text-secondary mt-1">{doc.lastUpdated}</p>
        </div>
      </div>

      <div className="space-y-10">
        {doc.sections.map((section, index) => (
          <section key={index}>
            <h2 className="text-lg font-semibold text-primary mb-3">
              {section.title}
            </h2>
            <div
              className="prose prose-sm max-w-none leading-relaxed text-secondary prose-strong:text-primary prose-a:text-blue prose-blockquote:border-l-blue prose-blockquote:bg-bg-muted"
              dangerouslySetInnerHTML={{ __html: marked.parse(section.content) as string }}
            />
          </section>
        ))}
      </div>
    </div>
  );
}
