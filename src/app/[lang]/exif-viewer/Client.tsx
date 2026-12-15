"use client";

import dynamic from "next/dynamic";
import { ToolI18nProvider } from "@/components/tools/ToolI18nProvider";
import type { Locale } from "@/lib/i18n";

const ExifViewerTool = dynamic(() => import("@/legacy-pages/ExifViewer"), {
  ssr: false
});

export function ExifViewerClient({
  lang,
  resources,
}: {
  lang: Locale;
  resources: Record<string, unknown>;
}) {
  return (
    <ToolI18nProvider lang={lang} resources={resources}>
      <ExifViewerTool />
    </ToolI18nProvider>
  );
}
