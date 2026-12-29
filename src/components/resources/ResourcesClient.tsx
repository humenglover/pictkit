"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Search,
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
      <div className="pk-guide-search">
        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-secondary/70" />
          <input
            type="search"
            aria-label={labels.search}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setActiveCategory(null);
            }}
            placeholder={labels.search}
            className="w-full pl-11 pr-4 h-[46px] text-[15px] bg-[#f5f5f7] dark:bg-white/[0.08] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] rounded-full text-primary placeholder:text-secondary/60 focus:outline-none focus:bg-bg-surface focus:shadow-[inset_0_0_0_1.5px_#0071e3] transition-[background-color,box-shadow] duration-150"
          />
        </div>
      </div>

      {/* Category Filter Pills + Sort */}
      <div className="pk-categories flex items-center w-full gap-3 mb-6">
        <div className="flex-1 min-w-0 overflow-x-auto custom-scrollbar flex items-center gap-1.5 pb-2 -mb-2">
          <button
            type="button"
            aria-pressed={activeCategory === null}
            onClick={() => setActiveCategory(null)}
            className={`emil-press shrink-0 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-colors duration-150 ${
              activeCategory === null
                ? "bg-[#0071e3] text-white"
                : "bg-[#f5f5f7] dark:bg-white/[0.07] text-secondary hover:text-primary hover:bg-[#ebebf0] dark:hover:bg-white/[0.12]"
            }`}
          >
            {labels.all}
          </button>
          {CATEGORIES.map((category) => (
            <button
              type="button"
              key={category}
              aria-pressed={activeCategory === category}
              onClick={() =>
                setActiveCategory(activeCategory === category ? null : category)
              }
              className={`emil-press shrink-0 px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-colors duration-150 ${
                activeCategory === category
                  ? "bg-[#0071e3] text-white"
                  : "bg-[#f5f5f7] dark:bg-white/[0.07] text-secondary hover:text-primary hover:bg-[#ebebf0] dark:hover:bg-white/[0.12]"
              }`}
            >
              {categoryLabels[category]}
            </button>
          ))}
        </div>

        <div className="relative shrink-0">
          <button
            type="button"
            aria-expanded={sortOpen}
            onClick={() => setSortOpen(!sortOpen)}
            className="emil-press flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium text-secondary bg-[#f5f5f7] dark:bg-white/[0.07] hover:text-primary hover:bg-[#ebebf0] dark:hover:bg-white/[0.12] transition-colors duration-150"
          >
            <ArrowUpDown size={13} />
            <span>{sortOptions.find((o) => o.value === sortBy)?.label}</span>
          </button>
          {sortOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setSortOpen(false)} />
              <div className="absolute right-0 top-full mt-1.5 z-20 w-44 bg-bg-surface rounded-[14px] shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_12px_28px_-6px_rgba(0,0,0,0.12)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_12px_28px_-6px_rgba(0,0,0,0.5)] py-1 overflow-hidden">
                {sortOptions.map((opt) => (
                  <button
                    type="button"
                    key={opt.value}
                    onClick={() => {
                      setSortBy(opt.value);
                      setSortOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2 text-[12px] font-medium transition-colors duration-150 hover:bg-[#f5f5f7] dark:hover:bg-white/[0.08] ${
                      sortBy === opt.value
                        ? "text-[#0071e3] dark:text-[#2997ff]"
                        : "text-secondary"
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

      {/* Article Grid */}
      <div
        ref={listRef}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4"
      >
        {paginated.map((article) => (
          <Link
            key={article.slug}
            href={`/${lang}/resources/${article.slug}`}
            prefetch={false}
            className="pk-guide-entry emil-press group flex flex-col p-5 sm:p-6 rounded-[18px] bg-[#f5f5f7] dark:bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] hover:bg-[#ebebf0] dark:hover:bg-white/[0.1]"
          >
            <div className="flex items-center justify-between text-[11px] font-medium text-secondary/75 mb-2.5">
              <span className="pk-category-tag" data-category={article.category}>
                {article.categoryLabel}
              </span>
              <time dateTime={article.date} className="tabular-nums">
                {article.date}
              </time>
            </div>
            <h2 className="text-[15px] sm:text-[16px] font-semibold text-primary tracking-[-0.01em] leading-snug mb-2 group-hover:text-[#0071e3] dark:group-hover:text-[#2997ff] transition-colors duration-150">
              {article.title}
            </h2>
            <p className="text-[14px] text-secondary leading-relaxed line-clamp-2 mb-4">
              {article.excerpt}
            </p>
            <span className="inline-flex items-center gap-0.5 text-[#0071e3] dark:text-[#2997ff] font-medium text-[12px] mt-auto">
              {labels.read}
              <ChevronRight
                size={13}
                className="transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5"
              />
            </span>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-secondary">
          <p className="text-[15px] font-medium">{labels.empty}</p>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-10">
          <button
            type="button"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="emil-press flex items-center justify-center w-9 h-9 rounded-full bg-[#f5f5f7] dark:bg-white/[0.07] text-secondary hover:text-primary hover:bg-[#ebebf0] dark:hover:bg-white/[0.12] disabled:opacity-40 disabled:pointer-events-none transition-colors duration-150"
            aria-label={labels.prev}
          >
            <ChevronLeft size={16} />
          </button>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                type="button"
                key={page}
                onClick={() => handlePageChange(page)}
                className={`emil-press flex items-center justify-center w-9 h-9 rounded-full text-[13px] font-medium tabular-nums transition-colors duration-150 ${
                  currentPage === page
                    ? "bg-[#0071e3] text-white"
                    : "bg-[#f5f5f7] dark:bg-white/[0.07] text-secondary hover:text-primary hover:bg-[#ebebf0] dark:hover:bg-white/[0.12]"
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
            className="emil-press flex items-center justify-center w-9 h-9 rounded-full bg-[#f5f5f7] dark:bg-white/[0.07] text-secondary hover:text-primary hover:bg-[#ebebf0] dark:hover:bg-white/[0.12] disabled:opacity-40 disabled:pointer-events-none transition-colors duration-150"
            aria-label={labels.next}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </>
  );
}
