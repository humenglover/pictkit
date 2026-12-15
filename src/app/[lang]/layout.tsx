import "../globals.css";
import { notFound } from "next/navigation";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { DocumentHeadAssets, AdSenseScript } from "@/components/layout/DocumentHeadScripts";
import { SiteShell, type NavCategoryItem } from "@/components/layout/SiteShell";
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

const NAV_GROUPS: Array<{
  column: 1 | 2;
  id: string;
  titleKey: "basicOps" | "filterAdjust" | "markInfo" | "combineConvert";
  descKey: "basicOpsDesc" | "filterAdjustDesc" | "markInfoDesc" | "combineConvertDesc";
  tools: Array<{ toolKey: string; path: string }>;
}> = [
  {
    column: 1,
    id: "basicOps",
    titleKey: "basicOps",
    descKey: "basicOpsDesc",
    tools: [
      { toolKey: "compressImage", path: "/compress-image" },
      { toolKey: "resizeImage", path: "/resize-image" },
      { toolKey: "transformImage", path: "/transform-image" },
      { toolKey: "convertImage", path: "/convert-image" },
      { toolKey: "roundedBorder", path: "/rounded-border" },
    ],
  },
  {
    column: 2,
    id: "filterAdjust",
    titleKey: "filterAdjust",
    descKey: "filterAdjustDesc",
    tools: [
      { toolKey: "imageFilters", path: "/image-filters" },
      { toolKey: "blurImage", path: "/blur-image" },
      { toolKey: "adjustImage", path: "/color-adjust" },
      { toolKey: "colorPicker", path: "/color-picker" },
      { toolKey: "paletteGenerator", path: "/palette-generator" },
    ],
  },
  {
    column: 2,
    id: "markInfo",
    titleKey: "markInfo",
    descKey: "markInfoDesc",
    tools: [
      { toolKey: "addWatermark", path: "/watermark" },
      { toolKey: "annotateImage", path: "/annotate-image" },
      { toolKey: "memeGenerator", path: "/meme-generator" },
      { toolKey: "imageCompare", path: "/image-compare" },
      { toolKey: "exifViewer", path: "/exif-viewer" },
      { toolKey: "removeMetadata", path: "/remove-metadata" },
    ],
  },
  {
    column: 1,
    id: "combineConvert",
    titleKey: "combineConvert",
    descKey: "combineConvertDesc",
    tools: [
      { toolKey: "photoFrame", path: "/photo-frame" },
      { toolKey: "collageMaker", path: "/collage-maker" },
      { toolKey: "splitImage", path: "/split-image" },
      { toolKey: "qrGenerator", path: "/qr-generator" },
      { toolKey: "qrDecoder", path: "/qr-decoder" },
      { toolKey: "svgConverter", path: "/svg-converter" },
      { toolKey: "faviconGenerator", path: "/favicon-generator" },
    ],
  },
];

const MOBILE_QUICK_KEYS = [
  { toolKey: "compressImage", path: "/compress-image" },
  { toolKey: "imageFilters", path: "/image-filters" },
  { toolKey: "addWatermark", path: "/watermark" },
  { toolKey: "qrGenerator", path: "/qr-generator" },
];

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
  const nav = dict.nav as Record<string, string>;
  const common = dict.common as any;

  const categories: NavCategoryItem[] = NAV_GROUPS.map((group) => ({
    column: group.column,
    id: group.id,
    title: nav[group.titleKey] || group.id,
    desc: nav[group.descKey] || "",
    tools: group.tools.map((t) => ({
      toolKey: t.toolKey,
      path: t.path,
      name: toolNames[t.toolKey] || t.toolKey,
    })),
  }));

  const mobileQuickStart = MOBILE_QUICK_KEYS.map((t) => ({
    toolKey: t.toolKey,
    path: t.path,
    name: toolNames[t.toolKey] || t.toolKey,
  }));

  const searchableTools = ALL_TOOLS.map((t) => ({
    toolKey: t.toolKey,
    path: t.path,
    name: toolNames[t.toolKey] || t.toolKey,
    desc: toolDescs[t.toolKey] || "",
    tags: t.tags,
  }));

  const labels = {
    tools: nav.tools || "Tools",
    resources: nav.resources || "Resources",
    about: nav.about || "About",
    quickStart: nav.quickStart || "Quick Start",
    allTools: nav.allTools || "All Tools",
    language: common.language || "Language",
    theme: nav.theme || "Theme",
    darkMode: common.darkMode || "Dark Mode",
    openMenuHint: nav.openMenuHint || "",
    searchPlaceholder: dict.home.searchPlaceholder || "Search for a tool...",
    noResults: (dict.home as any).noResults || (lang === "zh" ? "未找到匹配的工具" : "No matching tools found"),
  };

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
            categories={categories}
            mobileQuickStart={mobileQuickStart}
            searchableTools={searchableTools}
            labels={labels}
            cookieLabels={cookieLabels}
          >
            {children}
          </SiteShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
