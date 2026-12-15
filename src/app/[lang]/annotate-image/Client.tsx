"use client";

import dynamic from "next/dynamic";
import { ToolI18nProvider } from "@/components/tools/ToolI18nProvider";
import type { Locale } from "@/lib/i18n";

const AnnotateImageTool = dynamic(() => import("@/legacy-pages/AnnotateImage"), {
  ssr: false
});

export function AnnotateImageClient({
  lang,
  resources,
}: {
  lang: Locale;
  resources: Record<string, unknown>;
}) {
  return (
    <ToolI18nProvider lang={lang} resources={resources}>
      <AnnotateImageTool />
    </ToolI18nProvider>
  );
}
