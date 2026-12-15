"use client";

import dynamic from "next/dynamic";
import { ToolI18nProvider } from "@/components/tools/ToolI18nProvider";
import type { Locale } from "@/lib/i18n";

const ToolComponent = dynamic(() => import("@/legacy-pages/RoundedBorderPage"), {
  ssr: false
});

export function RoundedBorderPageClient({
  lang,
  resources,
}: {
  lang: Locale;
  resources: Record<string, unknown>;
}) {
  return (
    <ToolI18nProvider lang={lang} resources={resources}>
      <ToolComponent />
    </ToolI18nProvider>
  );
}
