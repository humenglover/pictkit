import type { Metadata } from "next";
import { SITE_NAME } from "@/constants/site";
import { type Locale, SITE_URL, getOgLocale, localizePath } from "@/lib/i18n";

export interface PageSeoInput {
  lang: Locale;
  /** Route path without lang prefix, e.g. "" for home, "/annotate-image" for tools */
  path: string;
  title: string;
  description: string;
  keywords?: string[];
  ogImage?: string;
  type?: "website" | "article";
  publishedTime?: string;
}

export function buildPageMetadata({
  lang,
  path,
  title,
  description,
  keywords,
  ogImage,
  type = "website",
  publishedTime,
}: PageSeoInput): Metadata {
  const canonicalPath = localizePath(lang, path);
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const enUrl = `${SITE_URL}${localizePath("en", path)}`;
  const zhUrl = `${SITE_URL}${localizePath("zh", path)}`;
  const imageUrl = ogImage
    ? ogImage.startsWith("http")
      ? ogImage
      : `${SITE_URL}${ogImage}`
    : `${SITE_URL}/seo/${lang}/home.png`;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords,
    authors: [{ name: lang === "zh" ? "PictKit 团队" : "PictKit Team" }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: enUrl,
        "zh-CN": zhUrl,
        "x-default": enUrl,
      },
    },
    openGraph: {
      type,
      url: canonicalUrl,
      title,
      description,
      siteName: SITE_NAME,
      locale: getOgLocale(lang),
      alternateLocale: lang === "zh" ? "en_US" : "zh_CN",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    other: {
      "baidu-site-verification": "codeva-9B09fjFEnG",
      "google-adsense-account": "ca-pub-8411665379717170",
    },
  };
}
