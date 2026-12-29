import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReadingPage } from "@/components/layout/ReadingPage";
import { isLocale, getDictionary } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";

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
  return <ReadingPage page="privacy" lang={rawLang} />;
}
