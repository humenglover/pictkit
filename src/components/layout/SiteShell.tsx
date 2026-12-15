"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ChevronDown,
  ChevronRight,
  Search,
  Sun,
  Moon,
  Languages,
} from "lucide-react";
import { cn } from "@/utils";
import { useTheme } from "@/contexts/ThemeContext";
import { PictKitLogo } from "@/components/PictKitLogo";
import { GlobalSearch, openGlobalSearch, type SearchableTool } from "./GlobalSearch";
import { CookieConsentBar, type CookieConsentLabels } from "./CookieConsentBar";
import { NavigationProgress } from "./NavigationProgress";
import type { Locale } from "@/lib/i18n";

export interface NavCategoryItem {
  column: 1 | 2;
  id: string;
  title: string;
  desc: string;
  tools: Array<{ toolKey: string; path: string; name: string }>;
}

export interface SiteShellLabels {
  tools: string;
  resources: string;
  about: string;
  quickStart: string;
  allTools: string;
  language: string;
  theme: string;
  darkMode: string;
  openMenuHint: string;
  searchPlaceholder: string;
  noResults: string;
}

export interface SiteShellProps {
  lang: Locale;
  categories: NavCategoryItem[];
  mobileQuickStart: Array<{ toolKey: string; path: string; name: string }>;
  searchableTools: SearchableTool[];
  labels: SiteShellLabels;
  cookieLabels: CookieConsentLabels;
  children: React.ReactNode;
}

function getOtherLangHref(pathname: string, currentLang: Locale): string {
  const nextLang: Locale = currentLang === "zh" ? "en" : "zh";
  const stripped = pathname.replace(/^\/(zh|en)(?=\/|$)/, "").replace(/\/+$/, "");
  return stripped ? `/${nextLang}${stripped}` : `/${nextLang}`;
}

function MegaMenu({
  lang,
  categories,
  toolsLabel,
}: {
  lang: Locale;
  categories: NavCategoryItem[];
  toolsLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname() || "";
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const localize = (p: string) => `/${lang}${p}`;
  const isToolActive = categories.some((cat) =>
    cat.tools.some((t) => pathname === localize(t.path))
  );

  const handleEnter = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const handleLeave = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 200);
  };

  const leftCategories = categories.filter((c) => c.column === 1);
  const rightCategories = categories.filter((c) => c.column === 2);

  return (
    <div
      className="relative h-full flex items-center"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex items-center gap-1.5 px-4 py-2 text-[15px] font-semibold transition-colors rounded-full",
          open || isToolActive
            ? "text-primary bg-bg-subtle"
            : "text-secondary hover:text-primary hover:bg-bg-subtle"
        )}
      >
        {toolsLabel}
        <ChevronDown
          size={14}
          className={cn("transition-transform duration-300", open && "rotate-180")}
        />
      </button>

      <div
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        style={{ transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)" }}
        className={cn(
          "absolute top-[calc(100%+4px)] left-0 w-[680px] bg-bg-raised/95 backdrop-blur-xl rounded-[20px] shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_16px_40px_rgba(0,0,0,0.10)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_20px_50px_rgba(0,0,0,0.45)] overflow-hidden z-50",
          "transition-[opacity,transform] origin-top-left",
          open
            ? "duration-200 opacity-100 scale-100 translate-y-0 pointer-events-auto"
            : "duration-150 opacity-0 scale-[0.97] -translate-y-1 pointer-events-none"
        )}
      >
        <div className="grid grid-cols-[1fr_1fr]">
          {[leftCategories, rightCategories].map((colCats, colIdx) => (
            <div
              key={colIdx}
              className={cn(
                "p-4 flex flex-col gap-3",
                colIdx === 0 && "border-r border-border-default/50"
              )}
            >
              {colCats.map((category) => (
                <div key={category.id}>
                  <h4 className="text-[12px] font-black text-primary tracking-wide mb-0.5 px-1.5">
                    {category.title}
                  </h4>
                  <p className="text-[10px] text-secondary mb-1.5 px-1.5">
                    {category.desc}
                  </p>
                  <div className="grid grid-cols-2 gap-0.5">
                    {category.tools.map((tool) => {
                      const isActive = pathname === localize(tool.path);
                      return (
                        <Link
                          key={tool.path}
                          href={localize(tool.path)}
                          prefetch={false}
                          className={cn(
                            "flex items-center justify-between gap-1 px-2.5 py-1.5 rounded-[8px] transition-colors group/item",
                            isActive ? "bg-blue/10" : "hover:bg-bg-subtle"
                          )}
                        >
                          <span
                            className={cn(
                              "text-[12px] font-semibold transition-colors truncate",
                              isActive
                                ? "text-blue"
                                : "text-primary group-hover/item:text-blue"
                            )}
                          >
                            {tool.name}
                          </span>
                          <ChevronRight
                            size={11}
                            className={cn(
                              "shrink-0 transition-all ml-0.5",
                              isActive
                                ? "text-blue translate-x-0.5"
                                : "text-secondary/20 group-hover/item:text-blue group-hover/item:translate-x-0.5"
                            )}
                          />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function MobileNavHint({ lang, hintText }: { lang: Locale; hintText: string }) {
  const pathname = usePathname() || "";
  const isHome = pathname === `/${lang}` || pathname === `/${lang}/`;
  if (!isHome) return null;

  return (
    <div className="absolute top-[46px] right-[32px] md:hidden pointer-events-none flex flex-col items-center z-50 mt-1">
      <svg
        width="60"
        height="60"
        viewBox="0 0 100 100"
        className="text-blue/90 drop-shadow-sm ml-6"
      >
        <path
          d="M 20 90 C 10 60, 40 40, 60 60 C 80 80, 50 100, 40 80 C 30 60, 50 30, 80 10"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-[draw_1s_ease-out_forwards]"
          strokeDasharray="250"
          strokeDashoffset="250"
        />
        <path
          d="M 65 5 L 80 10 L 70 25"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-[draw_0.3s_ease-out_forwards]"
          strokeDasharray="40"
          strokeDashoffset="40"
          style={{ animationDelay: "1s" }}
        />
      </svg>
      <div className="font-caveat text-blue/90 text-[16px] font-bold tracking-wide -rotate-[6deg] mt-1 opacity-0 animate-[fade-in_0.5s_ease-out_forwards] [animation-delay:1.3s] whitespace-nowrap">
        {hintText}
      </div>
    </div>
  );
}

function MobileDrawer({
  open,
  onClose,
  lang,
  categories,
  mobileQuickStart,
  labels,
}: {
  open: boolean;
  onClose: () => void;
  lang: Locale;
  categories: NavCategoryItem[];
  mobileQuickStart: Array<{ toolKey: string; path: string; name: string }>;
  labels: SiteShellLabels;
}) {
  const { theme, toggle } = useTheme();
  const pathname = usePathname() || "";
  const localize = (p: string) => (p === "/" ? `/${lang}` : `/${lang}${p}`);
  const activeCategory =
    categories.find((c) => c.tools.some((t) => pathname === localize(t.path)))?.id ||
    null;
  const [expanded, setExpanded] = useState<string | null>(activeCategory);

  const prevPathnameRef = useRef(pathname);

  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      onClose();
    }
  }, [pathname, onClose]);

  const nextLang: Locale = lang === "zh" ? "en" : "zh";
  const switchHref = getOtherLangHref(pathname, lang);
  const isToolRoute = categories.some((cat) =>
    cat.tools.some((t) => pathname === `/${lang}${t.path}`)
  );

  return (
    <>
      <div
        style={{ transitionTimingFunction: "cubic-bezier(0.32, 0.72, 0, 1)" }}
        className={cn(
          "fixed inset-0 bg-black/30 backdrop-blur-[2px] z-40 transition-opacity",
          open ? "duration-300 opacity-100 pointer-events-auto" : "duration-200 opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      <aside
        style={{ transitionTimingFunction: "cubic-bezier(0.32, 0.72, 0, 1)" }}
        className={cn(
          "fixed top-0 left-0 h-[100dvh] w-[300px] bg-bg-surface z-50 shadow-2xl flex flex-col",
          "transition-transform",
          open ? "duration-[360ms] translate-x-0" : "duration-[240ms] -translate-x-full"
        )}
      >
        <div className="flex items-center justify-between px-6 h-[56px] border-b border-border-default shrink-0">
          <Link href={`/${lang}`} prefetch={false} onClick={onClose} className="flex items-center gap-2">
            <img
              src="/images/logo.png"
              alt="PictKit"
              className="w-[20px] h-[20px] object-contain dark:invert"
            />
            <PictKitLogo className="h-[22px] w-auto text-primary dark:text-white" />
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-bg-subtle text-secondary transition-colors"
            aria-label={lang === "zh" ? "关闭菜单" : "Close menu"}
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-6 custom-scrollbar">
          <div className="space-y-1.5">
            <h4 className="text-[11px] font-black text-secondary/70 uppercase tracking-widest px-2 mb-1">
              {labels.quickStart}
            </h4>
            {mobileQuickStart.map((tool) => {
              const isActive = pathname === localize(tool.path);
              return (
                <Link
                  key={tool.path}
                  href={localize(tool.path)}
                  prefetch={false}
                  className={cn(
                    "flex items-center px-4 py-2.5 rounded-[14px] transition-colors font-semibold text-[13px]",
                    isActive
                      ? "bg-blue/10 text-blue"
                      : "hover:bg-bg-subtle text-primary"
                  )}
                >
                  {tool.name}
                </Link>
              );
            })}
          </div>

          <div className="w-full h-px bg-border-default" />

          <div className="space-y-1.5">
            <h4 className="text-[11px] font-black text-secondary/70 uppercase tracking-widest px-2 mb-1">
              {labels.allTools}
            </h4>
            {categories.map((category) => {
              const isExpanded = expanded === category.id;
              const hasActiveTool = category.tools.some(
                (t) => pathname === localize(t.path)
              );
              return (
                <div key={category.id} className="flex flex-col">
                  <button
                    type="button"
                    onClick={() => setExpanded(isExpanded ? null : category.id)}
                    className={cn(
                      "flex items-center justify-between px-4 py-2.5 rounded-[14px] hover:bg-bg-subtle transition-colors w-full text-left",
                      hasActiveTool && !isExpanded ? "bg-blue/5" : ""
                    )}
                  >
                    <div className="flex flex-col">
                      <span
                        className={cn(
                          "font-semibold text-[13px]",
                          hasActiveTool && !isExpanded ? "text-blue" : "text-primary"
                        )}
                      >
                        {category.title}
                      </span>
                      <span className="text-[10px] text-secondary font-medium mt-0.5 line-clamp-1 pr-4">
                        {category.desc}
                      </span>
                    </div>
                    <ChevronRight
                      size={15}
                      className={cn(
                        "text-secondary transition-transform duration-300 shrink-0",
                        isExpanded && "rotate-90"
                      )}
                    />
                  </button>
                  <div
                    className={cn(
                      "overflow-hidden transition-all duration-300",
                      isExpanded ? "max-h-[600px] opacity-100 mt-1" : "max-h-0 opacity-0"
                    )}
                  >
                    <div className="flex flex-col gap-0.5 pl-4 border-l-2 border-border-default ml-5 py-1.5">
                      {category.tools.map((tool) => {
                        const isActive = pathname === localize(tool.path);
                        return (
                          <Link
                            key={tool.path}
                            href={localize(tool.path)}
                            prefetch={false}
                            className={cn(
                              "px-3 py-2 rounded-xl transition-colors font-semibold text-[12px]",
                              isActive
                                ? "bg-blue/10 text-blue"
                                : "hover:bg-bg-subtle text-secondary hover:text-primary"
                            )}
                          >
                            {tool.name}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="w-full h-px bg-border-default" />

          <div className="space-y-1">
            {/* Real <a> link for language switching (SEO requirement) */}
            <a
              href={switchHref}
              hrefLang={nextLang === "zh" ? "zh-CN" : "en"}
              onClick={() => {
                try {
                  localStorage.setItem("lang", nextLang);
                } catch {}
              }}
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-[14px] hover:bg-bg-subtle transition-colors text-secondary font-semibold text-[13px]"
            >
              {labels.language}
              <span className="text-primary bg-bg-subtle px-2 py-0.5 rounded-md text-[11px]">
                {lang === "zh" ? "EN" : "中文"}
              </span>
            </a>
            <button
              type="button"
              onClick={toggle}
              className="w-full flex items-center justify-between px-4 py-2.5 rounded-[14px] hover:bg-bg-subtle transition-colors text-secondary font-semibold text-[13px]"
            >
              {labels.theme}
              <span className="text-primary bg-bg-subtle px-2 py-0.5 rounded-md text-[11px]">
                {lang === "zh" ? (theme === "dark" ? "深色" : "浅色") : (theme === "dark" ? "Dark" : "Light")}
              </span>
            </button>
            {[
              { path: "/resources", label: labels.resources },
              { path: "/about", label: labels.about },
            ].map((item) => {
              const isActive = pathname.startsWith(`/${lang}${item.path}`);
              return (
                <Link
                  key={item.path}
                  href={`/${lang}${item.path}`}
                  prefetch={false}
                  className={cn(
                    "w-full flex items-center px-4 py-2.5 rounded-[14px] transition-colors font-semibold text-[13px]",
                    isActive
                      ? "text-blue bg-blue/10"
                      : "text-secondary hover:bg-bg-subtle"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </aside>
    </>
  );
}

export function SiteShell({
  lang,
  categories,
  mobileQuickStart,
  searchableTools,
  labels,
  cookieLabels,
  children,
}: SiteShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const handleCloseDrawer = useRef(() => setDrawerOpen(false)).current;
  const { theme, toggle } = useTheme();
  const pathname = usePathname() || "";
  const mainRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);

  const nextLang: Locale = lang === "zh" ? "en" : "zh";
  const switchHref = getOtherLangHref(pathname, lang);
  const isToolRoute = categories.some((cat) =>
    cat.tools.some((t) => pathname === `/${lang}${t.path}`)
  );

  useEffect(() => {
    const handleNavScroll = (e: Event) => {
      const customEvent = e as CustomEvent<boolean>;
      setScrolled(customEvent.detail);
    };
    window.addEventListener("nav-scroll", handleNavScroll);
    return () => window.removeEventListener("nav-scroll", handleNavScroll);
  }, []);

  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
    setScrolled(false);
  }, [pathname]);

  const handleScroll = (e: React.UIEvent<HTMLElement>) => {
    setScrolled(e.currentTarget.scrollTop > 20);
  };

  return (
    <div className="h-[100dvh] overflow-hidden bg-bg-base text-primary flex flex-col font-sans transition-colors duration-200 relative">
      <NavigationProgress />
      <header
        className={cn(
          "sticky top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-200 shrink-0",
          "h-[56px] md:h-[64px] flex items-center px-4 md:px-8",
          scrolled
            ? "bg-white/75 dark:bg-black/75 backdrop-blur-[20px] backdrop-saturate-[180%] border-b border-black/[0.06] dark:border-white/[0.08]"
            : "bg-transparent border-b border-transparent"
        )}
      >
        {/* Mobile Nav */}
        <div className="md:hidden flex items-center justify-between w-full">
          <Link href={`/${lang}`} prefetch={false} className="flex items-center gap-2 shrink-0">
            <img
              src="/images/logo.png"
              alt="PictKit"
              className="w-[24px] h-[24px] object-contain dark:invert"
            />
            <PictKitLogo className="h-[22px] w-auto text-primary dark:text-white" />
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openGlobalSearch}
              aria-label={lang === "zh" ? "搜索工具" : "Search tools"}
              className="p-2 rounded-full text-secondary hover:bg-bg-subtle hover:text-primary transition-colors"
            >
              <Search size={20} />
            </button>
            <button
              type="button"
              aria-label={lang === "zh" ? "打开菜单" : "Open menu"}
              className="p-2 rounded-full text-secondary hover:bg-bg-subtle hover:text-primary transition-colors"
              onClick={() => setDrawerOpen(true)}
            >
              <Menu size={22} />
            </button>
          </div>
          <MobileNavHint lang={lang} hintText={labels.openMenuHint} />
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center justify-between w-full max-w-7xl mx-auto">
          <div className="flex items-center gap-10">
            <Link
              href={`/${lang}`}
              prefetch={false}
              className="flex items-center gap-2.5 shrink-0 group"
            >
              <img
                src="/images/logo.png"
                alt="PictKit"
                className="w-[28px] h-[28px] object-contain group-hover:scale-105 transition-transform dark:invert"
              />
              <PictKitLogo className="h-[26px] w-auto text-primary dark:text-white group-hover:text-blue transition-colors" />
            </Link>

            <nav className="flex items-center gap-2">
              <MegaMenu
                lang={lang}
                categories={categories}
                toolsLabel={labels.tools}
              />
              {[
                { path: "/resources", label: labels.resources },
                { path: "/about", label: labels.about },
              ].map((item) => {
                const isActive = pathname.startsWith(`/${lang}${item.path}`);
                return (
                  <Link
                    key={item.path}
                    href={`/${lang}${item.path}`}
                    prefetch={false}
                    className={cn(
                      "px-4 py-2 text-[15px] font-semibold transition-colors rounded-full",
                      isActive
                        ? "text-blue bg-blue/10"
                        : "text-secondary hover:text-primary hover:bg-bg-subtle"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openGlobalSearch}
              className="p-2.5 rounded-full text-secondary hover:text-primary hover:bg-bg-subtle transition-colors"
              title={lang === "zh" ? "搜索工具" : "Search tools"}
              aria-label={lang === "zh" ? "搜索工具" : "Search tools"}
            >
              <Search size={18} />
            </button>
            <div className="w-px h-4 bg-border-default mx-1" />
            {/* Real <a> link for language switching (SEO requirement #11) */}
            <a
              href={switchHref}
              hrefLang={nextLang === "zh" ? "zh-CN" : "en"}
              title={labels.language}
              onClick={() => {
                try {
                  localStorage.setItem("lang", nextLang);
                } catch {}
              }}
              className="px-3 py-1.5 rounded-full text-[13px] font-bold text-secondary hover:text-primary hover:bg-bg-subtle transition-colors flex items-center gap-1.5"
            >
              <Languages size={15} />
              {lang === "zh" ? "EN" : "CN"}
            </a>
            <button
              type="button"
              onClick={toggle}
              title={labels.darkMode}
              aria-label={labels.darkMode}
              className="p-2.5 rounded-full text-secondary hover:text-primary hover:bg-bg-subtle transition-colors"
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </header>

      <MobileDrawer
        open={drawerOpen}
        onClose={handleCloseDrawer}
        lang={lang}
        categories={categories}
        mobileQuickStart={mobileQuickStart}
        labels={labels}
      />

      <GlobalSearch
        lang={lang}
        tools={searchableTools}
        placeholder={labels.searchPlaceholder}
        noResults={labels.noResults}
      />

      <CookieConsentBar lang={lang} labels={cookieLabels} />

      <main
        ref={mainRef}
        onScroll={handleScroll}
        className={cn(
          "relative flex-1 flex flex-col w-full min-h-0 scroll-smooth",
          isToolRoute
            ? "overflow-hidden"
            : "overflow-y-auto custom-scrollbar overscroll-none"
        )}
      >
        <div className="w-full flex-1 flex flex-col min-h-0">{children}</div>
      </main>
    </div>
  );
}
