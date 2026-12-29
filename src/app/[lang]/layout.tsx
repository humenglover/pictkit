import "../globals.css";
import "../pictkit.css";
import type { Viewport } from "next";
export const viewport:Viewport={width:"device-width",initialScale:1,viewportFit:"cover"};
import { notFound } from "next/navigation";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { DocumentHeadAssets, AdSenseScript } from "@/components/layout/DocumentHeadScripts";
import { SiteShell } from "@/components/layout/SiteShell";
import { ALL_TOOLS } from "@/data/tools";
import {
  LOCALES,
  isLocale,
  getDictionary,
  getHtmlLang,
  type Locale,
} from "@/lib/i18n";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang: rawLang } = await params;
  if (!isLocale(rawLang)) notFound();
  const lang: Locale = rawLang;
  const dict = getDictionary(lang);

  const toolNames = dict.tools as Record<string, string>;
  const toolDescs = dict.desc as Record<string, string>;
  const common = dict.common as any;

  const searchableTools = ALL_TOOLS.map((t) => ({
    toolKey: t.toolKey,
    path: t.path,
    name: toolNames[t.toolKey] || t.toolKey,
    desc: toolDescs[t.toolKey] || "",
    tags: t.tags,
    group: t.group,
  }));

  const cc = common.cookieConsent;
  const cookieLabels = {
    title: cc.title,
    desc: cc.desc,
    privacyPolicy: cc.privacyPolicy,
    customize: cc.customize,
    essentialOnly: cc.essentialOnly,
    acceptAll: cc.acceptAll,
    essentialTitle: cc.essentialTitle,
    essentialDesc: cc.essentialDesc,
    analyticsTitle: cc.analyticsTitle,
    analyticsDesc: cc.analyticsDesc,
    savePreferences: cc.savePreferences,
  };

  return (
    <html lang={getHtmlLang(lang)} suppressHydrationWarning>
      <head>
        <DocumentHeadAssets />
      </head>
      <body className="bg-bg-base text-primary font-sans antialiased">
        <AdSenseScript />
        <ThemeProvider>
          <SiteShell
            lang={lang}
            searchableTools={searchableTools}
            cookieLabels={cookieLabels}
          >
            {children}
          </SiteShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
