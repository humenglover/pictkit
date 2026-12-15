import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { buildToolMetadata, getToolClientSlice } from "@/config/toolCatalog";
import { ToolPageShell } from "@/components/tools/ToolPageShell";
import { CollageMakerClient } from "./Client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return buildToolMetadata(lang, "collage-maker");
}

export default async function Page({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const resources = getToolClientSlice(lang, "collage");

  return (
    <ToolPageShell lang={lang} slug="collage-maker">
      <CollageMakerClient lang={lang} resources={resources} />
    </ToolPageShell>
  );
}
