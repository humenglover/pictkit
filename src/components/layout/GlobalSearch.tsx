"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, X } from "lucide-react";
import type { Locale } from "@/lib/i18n";

export interface SearchableTool {
  toolKey: string;
  path: string;
  name: string;
  desc: string;
  tags: string[];
}

export const openGlobalSearch = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("open-global-search"));
  }
};

export function GlobalSearch({
  lang,
  tools,
  placeholder,
  noResults,
}: {
  lang: Locale;
  tools: SearchableTool[];
  placeholder: string;
  noResults: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const pathname = usePathname();

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("open-global-search", handler);
    return () => window.removeEventListener("open-global-search", handler);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) {
      const id = setTimeout(() => setQuery(""), 200);
      return () => clearTimeout(id);
    }
  }, [open]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "f")) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    const searchTerms = q.split(/\s+/);
    return tools.filter((tool) => {
      const searchableText = [
        tool.toolKey.toLowerCase(),
        tool.name.toLowerCase(),
        tool.desc.toLowerCase(),
        ...tool.tags.map((tag) => tag.toLowerCase()),
      ].join(" ");
      return searchTerms.every((term) => searchableText.includes(term));
    });
  }, [query, tools]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[10vh] sm:pt-[20vh] px-4">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={() => setOpen(false)}
      />
      <div className="relative w-full max-w-2xl bg-bg-surface rounded-[20px] shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_24px_48px_-12px_rgba(0,0,0,0.22)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_24px_48px_-12px_rgba(0,0,0,0.55)] overflow-hidden">
        <div className="flex items-center px-6 h-[64px] border-b border-border-default bg-bg-surface">
          <Search className="w-5 h-5 text-secondary shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="flex-1 h-full bg-transparent px-4 text-[16px] font-medium text-primary placeholder:text-secondary/60 focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-block text-[10px] font-bold text-secondary/50 border border-border-default rounded px-1.5 py-0.5">
              ESC
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-full hover:bg-bg-subtle text-secondary transition-colors"
              aria-label={lang === "zh" ? "关闭搜索" : "Close search"}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {query.trim() && (
          <div className="max-h-[50vh] overflow-y-auto p-3 custom-scrollbar bg-bg-base/50">
            {searchResults && searchResults.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                {searchResults.map((tool) => (
                  <Link
                    key={tool.path}
                    href={`/${lang}${tool.path}`}
                    prefetch={false}
                    onClick={() => setOpen(false)}
                    className="emil-press flex items-center gap-3 p-3 rounded-[14px] hover:bg-bg-subtle transition-colors group/item bg-bg-surface shadow-[0_0_0_1px_rgba(0,0,0,0.04)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)]"
                  >
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-[14px] text-primary group-hover/item:text-blue transition-colors truncate">
                        {tool.name}
                      </h4>
                      <p className="text-[12px] text-secondary truncate mt-0.5">
                        {tool.desc}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-secondary text-sm font-medium">
                {noResults}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
