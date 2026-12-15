"use client";

import { useState, useEffect } from "react";
import { List, X, ArrowUp } from "lucide-react";
import { cn } from "@/utils";
import type { ArticleHeading } from "@/lib/articles";
import type { Locale } from "@/lib/i18n";

export function ArticleTocClient({
  lang,
  headings,
}: {
  lang: Locale;
  headings: ArticleHeading[];
}) {
  const [tocOpen, setTocOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const container = document.querySelector("main") || window;
    const handleScroll = () => {
      const top =
        container === window
          ? window.scrollY
          : (container as HTMLElement).scrollTop;
      setShowTop(top > 400);
    };
    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToHeading = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setTocOpen(false);
  };

  const scrollToTop = () => {
    const container = document.querySelector("main") || window;
    container.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (headings.length === 0) return null;

  return (
    <>
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setTocOpen(true)}
          aria-label={lang === "zh" ? "打开目录" : "Table of contents"}
          className="fixed bottom-6 right-5 z-30 w-11 h-11 rounded-full bg-bg-surface border border-border-default shadow-lg flex items-center justify-center text-primary hover:text-blue transition-colors"
        >
          <List size={18} />
        </button>

        {showTop && (
          <button
            type="button"
            onClick={scrollToTop}
            aria-label={lang === "zh" ? "返回顶部" : "Back to top"}
            className="fixed bottom-20 right-5 z-30 w-11 h-11 rounded-full bg-bg-surface border border-border-default shadow-lg flex items-center justify-center text-secondary hover:text-blue transition-colors"
          >
            <ArrowUp size={18} />
          </button>
        )}

        {tocOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <div
              className="fixed inset-0 bg-black/40"
              onClick={() => setTocOpen(false)}
            />
            <div className="relative w-72 max-w-[85vw] h-full bg-bg-surface border-l border-border-default p-6 overflow-y-auto z-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-primary uppercase tracking-wider">
                  {lang === "zh" ? "目录" : "On this page"}
                </h3>
                <button
                  type="button"
                  onClick={() => setTocOpen(false)}
                  className="p-1.5 rounded-full hover:bg-bg-subtle text-secondary"
                >
                  <X size={16} />
                </button>
              </div>
              <ul className="space-y-3 text-sm">
                {headings.map((h) => (
                  <li key={h.id} className={cn(h.level === 3 && "pl-4")}>
                    <a
                      href={`#${h.id}`}
                      onClick={(e) => scrollToHeading(e, h.id)}
                      className="text-secondary hover:text-blue transition-colors block leading-relaxed"
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
