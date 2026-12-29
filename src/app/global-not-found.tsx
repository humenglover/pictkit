import "./globals.css";
import "./pictkit.css";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "404 - Page Not Found | PictKit",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="bg-bg-base text-primary font-sans antialiased">
        <main className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-bg-base text-primary">
          <div className="mb-6 pointer-events-none select-none">
            <img
              src="/brand/mark.svg" width={88} height={88} alt="PictKit"
            />
          </div>
          <h1 className="text-2xl sm:text-[28px] font-semibold text-primary tracking-[-0.025em] mb-2">
            404 · 页面不存在
          </h1>
          <p className="text-secondary max-w-sm mx-auto mb-7 text-[14px] leading-relaxed">
            Page not found
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/en"
              prefetch={false}
              className="emil-press inline-flex items-center gap-1.5 px-5 py-2.5 pk-cta text-[14px] font-medium rounded-full transition-colors duration-150"
            >
              <ChevronLeft size={16} />
              Back to Home
            </Link>
            <Link
              href="/zh"
              prefetch={false}
              className="emil-press inline-flex items-center px-5 py-2.5 bg-bg-muted dark:bg-white/[0.08] hover:bg-[#ebebf0] dark:hover:bg-white/[0.14] text-primary text-[14px] font-medium rounded-full transition-colors duration-150"
            >
              返回中文首页
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
