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
  const seo = getDictionary(rawLang).docs.seo.terms;
  return buildPageMetadata({
    lang: rawLang,
    path: "/terms",
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    ogImage: `/seo/${rawLang}/terms.png`,
  });
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  if (!isLocale(rawLang)) notFound();
  return <ReadingPage page="terms" lang={rawLang} />;
}
