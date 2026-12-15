import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "404 - Page Not Found | PictKit",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="bg-bg-base text-primary font-sans antialiased">
        <main className="min-h-screen flex flex-col items-center justify-center p-8 text-center bg-bg-base text-primary">
          <div className="mb-6 pointer-events-none select-none drop-shadow-sm">
            <img
              src="/images/404.png"
              alt="404 Not Found"
              className="w-64 md:w-80 h-auto object-contain"
            />
          </div>
          <h1 className="text-2xl font-bold text-primary mb-3">
            Page Not Found / 页面找不到了
          </h1>
          <p className="text-secondary max-w-md mx-auto mb-8 text-sm leading-relaxed">
            The page you requested may have been moved or removed. Please check the URL or return to the homepage.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/en"
              prefetch={false}
              className="flex items-center gap-2 px-6 py-3 bg-blue hover:bg-blue/90 text-white font-bold rounded-xl shadow-sm transition-all"
            >
              <ArrowLeft size={18} />
              Back to Home
            </Link>
            <Link
              href="/zh"
              prefetch={false}
              className="px-6 py-3 bg-bg-surface border border-border-default hover:border-blue/50 text-primary font-bold rounded-xl transition-all"
            >
              返回中文首页
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
