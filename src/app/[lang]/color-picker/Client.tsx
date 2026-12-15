"use client";

import dynamic from "next/dynamic";
import { ToolI18nProvider } from "@/components/tools/ToolI18nProvider";
import type { Locale } from "@/lib/i18n";

const ColorPickerTool = dynamic(() => import("@/legacy-pages/ColorPicker"), {
  ssr: false
});

export function ColorPickerClient({
  lang,
  resources,
}: {
  lang: Locale;
  resources: Record<string, unknown>;
}) {
  return (
    <ToolI18nProvider lang={lang} resources={resources}>
      <ColorPickerTool />
    </ToolI18nProvider>
  );
}
