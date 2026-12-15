import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";
import { getDictionary } from "@/lib/i18n";
import { RootLangRedirect } from "@/components/layout/RootLangRedirect";
import { PictKitLogo } from "@/components/PictKitLogo";

export function generateMetadata(): Metadata {
  const dict = getDictionary("en");
  return buildPageMetadata({
    lang: "en",
    path: "",
    title: dict.home.seo.title,
    description: dict.home.seo.description,
    keywords: dict.home.seo.keywords,
    ogImage: "/seo/en/home.png",
  });
}

export default function RootGatewayPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-16 text-center bg-bg-base text-primary">
      <RootLangRedirect />
      <div className="flex items-center gap-3 mb-6">
        <img
          src="/images/logo.png"
          alt="PictKit"
          className="w-9 h-9 object-contain dark:invert"
        />
        <PictKitLogo className="h-8 w-auto text-primary dark:text-white" />
      </div>
      <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-4">
        Free Online Image Processing Toolkit
      </h1>
      <p className="text-secondary max-w-xl mb-8 leading-relaxed">
        Process images 100% locally in your browser with zero uploads. Choose your preferred language to continue.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/en"
          hrefLang="en"
          className="px-6 py-3 rounded-xl bg-blue text-white font-bold shadow-sm hover:bg-blue/90 transition-colors"
        >
          Continue in English
        </Link>
        <Link
          href="/zh"
          hrefLang="zh-CN"
          className="px-6 py-3 rounded-xl bg-bg-surface border border-border-default text-primary font-bold hover:border-blue/50 transition-colors"
        >
          进入中文版
        </Link>
      </div>
    </main>
  );
}
