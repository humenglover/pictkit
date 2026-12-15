import zh from "@/locales/zh";
import en from "@/locales/en";

export type Locale = "en" | "zh";
export const LOCALES: readonly Locale[] = ["en", "zh"] as const;
export const DEFAULT_LOCALE: Locale = "en";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://pictkit.com").replace(/\/+$/, "");

export type Dictionary = typeof en;

export function isLocale(value: string): value is Locale {
  return value === "en" || value === "zh";
}

export function getDictionary(lang: Locale): Dictionary {
  return (lang === "zh" ? zh : en) as Dictionary;
}

/**
 * Returns a canonical localized path WITHOUT trailing slash.
 * e.g. localizePath("en", "/") -> "/en"
 *      localizePath("zh", "/annotate-image") -> "/zh/annotate-image"
 */
export function localizePath(lang: Locale, routePath: string = ""): string {
  const clean = routePath.replace(/^\/+|\/+$/g, "");
  return clean ? `/${lang}/${clean}` : `/${lang}`;
}

export function getHtmlLang(lang: Locale): string {
  return lang === "zh" ? "zh-CN" : "en";
}

export function getOgLocale(lang: Locale): string {
  return lang === "zh" ? "zh_CN" : "en_US";
}
