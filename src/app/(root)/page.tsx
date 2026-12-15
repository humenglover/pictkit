import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo";
import { getDictionary } from "@/lib/i18n";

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
    <main className="min-h-screen bg-bg-base text-primary">
      <noscript>
        <div className="min-h-screen flex flex-col items-center justify-center px-6 py-16 text-center">
          <h1 className="text-3xl font-black tracking-tight mb-4">
            PictKit — Free Online Image Processing Toolkit
          </h1>
          <p className="text-secondary max-w-xl mb-8">
            Process images 100% locally in your browser with zero uploads.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/en" hrefLang="en" className="px-6 py-3 rounded-xl bg-blue text-white font-bold">
              English
            </Link>
            <Link href="/zh" hrefLang="zh-CN" className="px-6 py-3 rounded-xl border border-border-default font-bold">
              简体中文
            </Link>
          </div>
        </div>
      </noscript>
    </main>
  );
}
