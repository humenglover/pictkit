import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { buildToolMetadata, getToolClientSlice } from "@/config/toolCatalog";
import { ToolPageShell } from "@/components/tools/ToolPageShell";
import { FaviconGeneratorClient } from "./Client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return buildToolMetadata(lang, "favicon-generator");
}

export default async function Page({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const resources = getToolClientSlice(lang, "faviconGenerator");

  return (
    <ToolPageShell lang={lang} slug="favicon-generator">
      <FaviconGeneratorClient lang={lang} resources={resources} />
    </ToolPageShell>
  );
}
