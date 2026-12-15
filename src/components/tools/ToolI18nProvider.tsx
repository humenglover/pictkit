"use client";

import { useMemo } from "react";
import i18next from "i18next";
import { I18nextProvider, initReactI18next } from "react-i18next";
import type { Locale } from "@/lib/i18n";

export function ToolI18nProvider({
  lang,
  resources,
  children,
}: {
  lang: Locale;
  resources: Record<string, unknown>;
  children: React.ReactNode;
}) {
  const instance = useMemo(() => {
    const inst = i18next.createInstance();
    inst.use(initReactI18next).init({
      lng: lang,
      fallbackLng: lang,
      resources: {
        [lang]: {
          translation: resources,
        },
      },
      interpolation: { escapeValue: false },
    });
    return inst;
  }, [lang, resources]);

  return <I18nextProvider i18n={instance}>{children}</I18nextProvider>;
}
