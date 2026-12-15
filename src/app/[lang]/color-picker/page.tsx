import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { buildToolMetadata, getToolClientSlice } from "@/config/toolCatalog";
import { ToolPageShell } from "@/components/tools/ToolPageShell";
import { ColorPickerClient } from "./Client";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return buildToolMetadata(lang, "color-picker");
}

export default async function ColorPickerPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const resources = getToolClientSlice(lang, "colorPicker");

  return (
    <ToolPageShell lang={lang} slug="color-picker">
      <ColorPickerClient lang={lang} resources={resources} />
    </ToolPageShell>
  );
}
