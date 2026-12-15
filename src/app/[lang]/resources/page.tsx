import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { articles, categoryLabels, getCategoryLabel, type ArticleCategory } from "@/data/articles";
import { isLocale, getDictionary, localizePath, SITE_URL, type Locale } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";
import { JsonLd, buildBreadcrumbJsonLd } from "@/components/seo/JsonLd";
import { ResourcesClient, type ResourceCardItem } from "@/components/resources/ResourcesClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: rawLang } = await params;
  if (!isLocale(rawLang)) return {};
  const dict = getDictionary(rawLang);
  const seo = (dict.seo as any).resources;
  return buildPageMetadata({
    lang: rawLang,
    path: "/resources",
    title: seo?.title || (rawLang === "zh" ? "图像处理指南与教程 | PictKit" : "Image Processing Guides & Tutorials | PictKit"),
    description: seo?.description || dict.resources.desc,
    keywords: seo?.keywords,
    ogImage: `/seo/${rawLang}/home.png`,
  });
}

export default async function ResourcesPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  if (!isLocale(rawLang)) notFound();
  const lang: Locale = rawLang;
  const dict = getDictionary(lang);
  const res = dict.resources as any;
  const lp = (p: string) => localizePath(lang, p);

  const items: ResourceCardItem[] = articles.map((a) => ({
    slug: a.slug,
    category: a.category,
    categoryLabel: getCategoryLabel(a.category, lang),
    title: a.title[lang],
    excerpt: a.excerpt[lang],
    date: a.date,
    tags: a.tags,
  }));

  const catLabels: Record<ArticleCategory, string> = {
    basics: categoryLabels.basics[lang],
    formats: categoryLabels.formats[lang],
    privacy: categoryLabels.privacy[lang],
    design: categoryLabels.design[lang],
    dev: categoryLabels.dev[lang],
  };

  return (
    <div className="flex-1 bg-bg-base theme-transition">
      <JsonLd
        id="json-ld-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: lang === "zh" ? "首页" : "Home", url: `${SITE_URL}${lp("")}` },
          { name: dict.nav.resources, url: `${SITE_URL}${lp("/resources")}` },
        ])}
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 md:py-16">
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-primary mb-3 tracking-tight">
            {res.hero}
          </h1>
          <p className="text-sm sm:text-base text-secondary max-w-2xl mx-auto leading-relaxed">
            {res.desc}
          </p>
        </div>

        <ResourcesClient
          lang={lang}
          items={items}
          categoryLabels={catLabels}
          labels={{
            search: res.search,
            all: res.all,
            sortDateDesc: res.sortDateDesc,
            sortDateAsc: res.sortDateAsc,
            sortTitle: res.sortTitle,
            read: res.read,
            empty: res.empty,
            prev: res.prev || "Previous",
            next: res.next || "Next",
          }}
        />
      </div>
    </div>
  );
}
