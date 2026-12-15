"use client";

import { useEffect } from "react";

const BOT_RE =
  /bot|crawler|spider|slurp|bingpreview|googlebot|baiduspider|yandex|duckduckbot|facebookexternalhit|twitterbot|linkedinbot|embedly|quora|pinterest|slackbot|whatsapp|telegrambot|applebot|semrush|ahrefs|mj12bot|dotbot|petalbot|bytespider/i;

export function RootLangRedirect() {
  useEffect(() => {
    try {
      if (BOT_RE.test(navigator.userAgent || "")) return;
      const saved = localStorage.getItem("lang");
      if (saved === "zh" || saved === "en") {
        window.location.replace(`/${saved}`);
        return;
      }
      const browserLang = (navigator.language || "").toLowerCase();
      const target = browserLang.startsWith("zh") ? "zh" : "en";
      window.location.replace(`/${target}`);
    } catch {
      window.location.replace("/en");
    }
  }, []);

  return null;
}
