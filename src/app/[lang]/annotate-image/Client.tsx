"use client";

import dynamic from "next/dynamic";
import { ToolI18nProvider } from "@/components/tools/ToolI18nProvider";
import type { Locale } from "@/lib/i18n";

const AnnotateImageTool = dynamic(() => import("@/legacy-pages/AnnotateImage"), {
  ssr: false,
  loading: () => (
    <div className="flex-1 flex items-center justify-center min-h-[60vh] text-secondary text-sm">
      <div className="w-7 h-7 rounded-full border-4 border-blue/20 border-t-blue animate-spin" />
    </div>
  ),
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
