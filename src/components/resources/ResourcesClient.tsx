"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Search,
  ArrowRight,
  Calendar,
  Tag,
  ArrowUpDown,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { ArticleCategory } from "@/data/articles";
import type { Locale } from "@/lib/i18n";

const ITEMS_PER_PAGE = 12;
const CATEGORIES: ArticleCategory[] = ["basics", "formats", "privacy", "design", "dev"];
type SortMode = "date-desc" | "date-asc" | "title";

export interface ResourceCardItem {
  slug: string;
  category: ArticleCategory;
  categoryLabel: string;
  title: string;
  excerpt: string;
  date: string;
  tags: string[];
}

export interface ResourcesLabels {
  search: string;
  all: string;
  sortDateDesc: string;
  sortDateAsc: string;
  sortTitle: string;
  read: string;
  empty: string;
  prev: string;
  next: string;
}

export function ResourcesClient({
  lang,
  items,
  categoryLabels,
  labels,
}: {
  lang: Locale;
  items: ResourceCardItem[];
  categoryLabels: Record<ArticleCategory, string>;
  labels: ResourcesLabels;
}) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<ArticleCategory | null>(null);
  const [sortBy, setSortBy] = useState<SortMode>("date-desc");
  const [sortOpen, setSortOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, activeCategory, sortBy]);

  const filtered = useMemo(() => {
    let result = [...items];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.categoryLabel.toLowerCase().includes(q) ||
          a.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    if (activeCategory) {
      result = result.filter((a) => a.category === activeCategory);
    }
    result.sort((a, b) => {
      if (sortBy === "date-desc") return b.date.localeCompare(a.date);
      if (sortBy === "date-asc") return a.date.localeCompare(b.date);
      return a.title.localeCompare(b.title, lang === "zh" ? "zh" : "en");
    });
    return result;
  }, [items, search, activeCategory, sortBy, lang]);

  const sortOptions: { value: SortMode; label: string }[] = [
    { value: "date-desc", label: labels.sortDateDesc },
    { value: "date-asc", label: labels.sortDateAsc },
    { value: "title", label: labels.sortTitle },
  ];

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    const container = listRef.current?.closest("main");
    container?.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <div className="max-w-md mx-auto mb-5">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-3.5 text-secondary" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setActiveCategory(null);
            }}
            placeholder={labels.search}
            className="w-full pl-10 pr-4 py-3 text-sm bg-white dark:bg-bg-surface border border-border-default rounded-xl text-primary placeholder:text-secondary/50 focus:outline-none focus:ring-2 focus:ring-blue/20 focus:border-blue/30 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center w-full gap-3 sm:gap-4 mb-8 sm:mb-10">
        <div className="flex-1 min-w-0 overflow-x-auto custom-scrollbar flex items-center gap-2 pb-3 -mb-3">
          <button
            type="button"
            onClick={() => setActiveCategory(null)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
              activeCategory === null
                ? "bg-blue text-white border-blue shadow-sm"
                : "bg-white dark:bg-bg-surface text-secondary border-border-default hover:border-blue/30 hover:text-primary"
            }`}
          >
            {labels.all}
          </button>
          {CATEGORIES.map((category) => (
            <button
              type="button"
              key={category}
              onClick={() =>
                setActiveCategory(activeCategory === category ? null : category)
              }
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                activeCategory === category
                  ? "bg-blue text-white border-blue shadow-sm"
                  : "bg-white dark:bg-bg-surface text-secondary border-border-default hover:border-blue/30 hover:text-primary"
              }`}
            >
              {categoryLabels[category]}
            </button>
          ))}
        </div>

        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setSortOpen(!sortOpen)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-secondary bg-white dark:bg-bg-surface border border-border-default hover:border-blue/30 hover:text-primary transition-all"
          >
            <ArrowUpDown size={13} />
            <span>{sortOptions.find((o) => o.value === sortBy)?.label}</span>
          </button>
          {sortOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setSortOpen(false)} />
              <div className="absolute right-0 top-full mt-1 z-20 w-44 bg-white dark:bg-bg-surface border border-border-default rounded-xl shadow-lg py-1 overflow-hidden">
                {sortOptions.map((opt) => (
                  <button
                    type="button"
                    key={opt.value}
                    onClick={() => {
                      setSortBy(opt.value);
                      setSortOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-medium transition-colors hover:bg-blue/5 ${
                      sortBy === opt.value ? "text-blue" : "text-secondary"
                    }`}
                  >
                    {opt.label}
                    {sortBy === opt.value && <Check size={13} />}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div
        ref={listRef}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 md:gap-6"
      >
        {paginated.map((article) => (
          <Link
            key={article.slug}
            href={`/${lang}/resources/${article.slug}`}
            prefetch={false}
            className="group flex flex-col p-5 sm:p-6 rounded-[20px] transition-all duration-500 bg-white dark:bg-bg-surface border border-border-default hover:-translate-y-1.5 hover:shadow-[0_16px_32px_rgba(0,0,0,0.06)] dark:hover:shadow-[0_16px_32px_rgba(255,255,255,0.02)] hover:border-blue/30"
          >
            <div className="flex items-center gap-2 text-[11px] text-secondary/70 mb-2">
              <Calendar size={12} />
              <span>{article.date}</span>
              <span className="mx-0.5">·</span>
              <Tag size={12} />
              <span>{article.categoryLabel}</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-primary mb-2 line-clamp-2 group-hover:text-blue transition-colors">
              {article.title}
            </h2>
            <p className="text-xs sm:text-sm text-secondary leading-relaxed line-clamp-3 mb-4 flex-1">
              {article.excerpt}
            </p>
            <div className="flex items-center gap-1.5 text-blue font-bold text-xs sm:text-sm mt-auto">
              {labels.read}
              <ArrowRight
                size={14}
                className="group-hover:translate-x-1 transition-transform"
              />
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-secondary">
          <p className="text-lg font-medium">{labels.empty}</p>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-12">
          <button
            type="button"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-white dark:bg-bg-surface border border-border-default text-secondary hover:text-primary hover:border-blue/30 disabled:opacity-50 disabled:pointer-events-none transition-all"
            aria-label={labels.prev}
          >
            <ChevronLeft size={18} />
          </button>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                type="button"
                key={page}
                onClick={() => handlePageChange(page)}
                className={`flex items-center justify-center w-10 h-10 rounded-full text-sm font-bold transition-all ${
                  currentPage === page
                    ? "bg-blue text-white shadow-sm ring-4 ring-blue/10"
                    : "bg-white dark:bg-bg-surface border border-border-default text-secondary hover:text-primary hover:border-blue/30"
                }`}
              >
                {page}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-white dark:bg-bg-surface border border-border-default text-secondary hover:text-primary hover:border-blue/30 disabled:opacity-50 disabled:pointer-events-none transition-all"
            aria-label={labels.next}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </>
  );
}
