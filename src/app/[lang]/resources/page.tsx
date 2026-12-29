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
    <div className="flex-1 bg-bg-base text-primary selection:bg-blue/20">
      <JsonLd
        id="json-ld-breadcrumb"
        data={buildBreadcrumbJsonLd([
          { name: lang === "zh" ? "首页" : "Home", url: `${SITE_URL}${lp("")}` },
          { name: dict.nav.resources, url: `${SITE_URL}${lp("/resources")}` },
        ])}
      />
      <div className="pk-guides">
        <header className="pk-banner">
          <div>
            <h1>{res.hero}</h1>
            <p>{lang === "zh" ? "从图片压缩到配色，学会为不同场景处理图片。" : "Practical tips for resizing, color, file formats and privacy."}</p>
          </div>
          <div className="pk-guide-art" aria-hidden="true">
            {["transformImage","paletteGenerator","annotateImage"].map(key =>
              <img key={key} src={`/tools/${key}.svg`} width={128} height={96} alt="" />
            )}
          </div>
        </header>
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
