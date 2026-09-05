import { SITE_NAME } from '@/constants/site';
import { useState, useRef, useEffect, Suspense, lazy } from "react"
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Menu, X, ChevronDown, ChevronRight, Search, Sun, Moon, Languages } from "lucide-react"
import { cn } from "@/utils"
import logoUrl from "@/assets/logo.png"
import { useTheme } from "@/contexts/ThemeContext"
import i18n from "@/locales/i18n"
import GlobalSearchModal, { openGlobalSearch } from "@/components/GlobalSearchModal"
import { PictKitLogo } from "@/components/PictKitLogo"
import CookieConsent from "@/components/CookieConsent"
import { ALL_TOOLS } from "@/data/tools"

const Resources = lazy(() => import("@/pages/Resources"))

// 5 semantic categories, distributed across 2 mega-menu columns
const NAV_CATEGORIES = [
  {
    column: 1,
    titleKey: "nav.basicOps",
    descKey: "nav.basicOpsDesc",
    tools: [
      { toolKey: "compressImage", path: "/compress-image" },
      { toolKey: "resizeImage", path: "/resize-image" },
      { toolKey: "transformImage", path: "/transform-image" },
      { toolKey: "convertImage", path: "/convert-image" },
      { toolKey: "roundedBorder", path: "/rounded-border" },
    ]
  },
  {
    column: 2,
    titleKey: "nav.filterAdjust",
    descKey: "nav.filterAdjustDesc",
    tools: [
      { toolKey: "imageFilters", path: "/image-filters" },
      { toolKey: "blurImage", path: "/blur-image" },
      { toolKey: "adjustImage", path: "/color-adjust" },
      { toolKey: "colorPicker", path: "/color-picker" },
      { toolKey: "paletteGenerator", path: "/palette-generator" },
    ]
  },
  {
    column: 2,
    titleKey: "nav.markInfo",
    descKey: "nav.markInfoDesc",
    tools: [
      { toolKey: "addWatermark", path: "/watermark" },
      { toolKey: "annotateImage", path: "/annotate-image" },
      { toolKey: "memeGenerator", path: "/meme-generator" },
      { toolKey: "imageCompare", path: "/image-compare" },
      { toolKey: "exifViewer", path: "/exif-viewer" },
      { toolKey: "removeMetadata", path: "/remove-metadata" },
    ]
  },
  {
    column: 1,
    titleKey: "nav.combineConvert",
    descKey: "nav.combineConvertDesc",
    tools: [
      { toolKey: "photoFrame", path: "/photo-frame" },
      { toolKey: "collageMaker", path: "/collage-maker" },
      { toolKey: "splitImage", path: "/split-image" },
      { toolKey: "qrGenerator", path: "/qr-generator" },
      { toolKey: "qrDecoder", path: "/qr-decoder" },
      { toolKey: "svgConverter", path: "/svg-converter" },
      { toolKey: "faviconGenerator", path: "/favicon-generator" },
    ]
  },
];

const MOBILE_QUICK_START = [
  { toolKey: "compressImage", path: "/compress-image" },
  { toolKey: "imageFilters", path: "/image-filters" },
  { toolKey: "addWatermark", path: "/watermark" },
  { toolKey: "qrGenerator", path: "/qr-generator" },
]

// ── Mega Menu (desktop mega menu) ──────────────────────────────────────────────────
function MegaMenu() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const currentLang = i18n.language === "zh" ? "zh" : "en"
  const localizePath = (path: string) => `/${currentLang}${path}`
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Auto-close menu on route change
  useEffect(() => setOpen(false), [location.pathname])

  const isToolActive = NAV_CATEGORIES.some(cat => cat.tools.some(t => location.pathname === localizePath(t.path)));

  const handleEnter = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    setOpen(true)
  }
  const handleLeave = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 200)
  }

  const leftCategories = NAV_CATEGORIES.filter(c => c.column === 1)
  const rightCategories = NAV_CATEGORIES.filter(c => c.column === 2)

  return (
    <div
      className="relative h-full flex items-center"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <button className={cn(
        "flex items-center gap-1.5 px-4 py-2 text-[15px] font-semibold transition-colors rounded-full",
        (open || isToolActive) ? "text-primary bg-bg-subtle" : "text-secondary hover:text-primary hover:bg-bg-subtle"
      )}>
        {t('nav.tools', 'Tools')}
        <ChevronDown size={14} className={cn("transition-transform duration-300", open && "rotate-180")} />
      </button>

      {/* Dropdown Panel */}
      <div
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        className={cn(
          "absolute top-[calc(100%+4px)] left-0 w-[680px] bg-bg-raised rounded-[20px] shadow-[0_24px_50px_rgba(0,0,0,0.08)] dark:shadow-[0_24px_50px_rgba(0,0,0,0.3)] border border-border-default overflow-hidden z-50",
          "transition-all duration-200 transform origin-top-left",
          open ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 -translate-y-1 pointer-events-none"
        )}
      >
        <div className="grid grid-cols-[1fr_1fr]">
          {/* Left Column */}
          <div className="p-4 border-r border-border-default/50 flex flex-col gap-3">
            {leftCategories.map(category => (
              <div key={category.titleKey}>
                <h4 className="text-[12px] font-black text-primary tracking-wide mb-0.5 px-1.5">
                  {t(category.titleKey)}
                </h4>
                <p className="text-[10px] text-secondary mb-1.5 px-1.5">{t(category.descKey)}</p>
                <div className="grid grid-cols-2 gap-0.5">
                  {category.tools.map(tool => {
                    const isActive = location.pathname === localizePath(tool.path);
                    return (
                      <Link
                        key={tool.path}
                        to={localizePath(tool.path)}
                        className={cn(
                          "flex items-center justify-between gap-1 px-2.5 py-1.5 rounded-[8px] transition-colors group/item",
                          isActive ? "bg-blue/10" : "hover:bg-bg-subtle"
                        )}
                      >
                        <span className={cn(
                          "text-[12px] font-semibold transition-colors truncate",
                          isActive ? "text-blue" : "text-primary group-hover/item:text-blue"
                        )}>
                          {t(`tools.${tool.toolKey}`)}
                        </span>
                        <ChevronRight size={11} className={cn(
                          "shrink-0 transition-all ml-0.5",
                          isActive ? "text-blue translate-x-0.5" : "text-secondary/20 group-hover/item:text-blue group-hover/item:translate-x-0.5"
                        )} />
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Right Column */}
          <div className="p-4 flex flex-col gap-3">
            {rightCategories.map(category => (
              <div key={category.titleKey}>
                <h4 className="text-[12px] font-black text-primary tracking-wide mb-0.5 px-1.5">
                  {t(category.titleKey)}
                </h4>
                <p className="text-[10px] text-secondary mb-1.5 px-1.5">{t(category.descKey)}</p>
                <div className="grid grid-cols-2 gap-0.5">
                  {category.tools.map(tool => {
                    const isActive = location.pathname === localizePath(tool.path);
                    return (
                      <Link
                        key={tool.path}
                        to={localizePath(tool.path)}
                        className={cn(
                          "flex items-center justify-between gap-1 px-2.5 py-1.5 rounded-[8px] transition-colors group/item",
                          isActive ? "bg-blue/10" : "hover:bg-bg-subtle"
                        )}
                      >
                        <span className={cn(
                          "text-[12px] font-semibold transition-colors truncate",
                          isActive ? "text-blue" : "text-primary group-hover/item:text-blue"
                        )}>
                          {t(`tools.${tool.toolKey}`)}
                        </span>
                        <ChevronRight size={11} className={cn(
                          "shrink-0 transition-all ml-0.5",
                          isActive ? "text-blue translate-x-0.5" : "text-secondary/20 group-hover/item:text-blue group-hover/item:translate-x-0.5"
                        )} />
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Mobile Nav Hint (Hand-drawn arrow for homepage) ──────────────────────────────────
function MobileNavHint() {
  const { t } = useTranslation()
  const location = useLocation()
  const currentLang = i18n.language
  
  // Only show on home page (exact match for /, /zh, /en, /zh/, /en/)
  const isHome = location.pathname === '/' || location.pathname === `/${currentLang}` || location.pathname === `/${currentLang}/`;
  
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
          style={{ animationDelay: '1s' }}
        />
      </svg>
      <div className="font-caveat text-blue/90 text-[16px] font-bold tracking-wide -rotate-[6deg] mt-1 opacity-0 animate-[fade-in_0.5s_ease-out_forwards] [animation-delay:1.3s] whitespace-nowrap">
        {t('nav.openMenuHint')}
      </div>
      <style>{`
        @keyframes draw { to { stroke-dashoffset: 0; } }
      `}</style>
    </div>
  )
}

// ── Mobile Drawer (mobile slide-out drawer) ────────────────────────────────────────────────
function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const { theme, toggle } = useTheme()
  const currentLang = i18n.language
  const location = useLocation()
  const navigate = useNavigate()
  const localizePath = (path: string) => `/${currentLang}${path}`
  const activeCategory = NAV_CATEGORIES.find(c => c.tools.some(t => location.pathname === localizePath(t.path)))?.titleKey || null;
  const [expanded, setExpanded] = useState<string | null>(activeCategory)

  useEffect(() => { onClose() }, [location.pathname])

  const toggleLang = () => {
    const next = currentLang === "zh" ? "en" : "zh"
    i18n.changeLanguage(next)
    localStorage.setItem("lang", next)
    const currentPath = location.pathname.replace(/^\/[a-z]{2}/, "") || "/"
    navigate(`/${next}${currentPath}`)
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn("fixed inset-0 bg-black/30 z-40 transition-opacity duration-300",
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />

      {/* Drawer */}
      <aside className={cn(
        "fixed top-0 left-0 h-[100dvh] w-[300px] bg-bg-surface z-50 shadow-2xl flex flex-col",
        "transition-transform duration-300 cubic-bezier(0.16, 1, 0.3, 1)",
        open ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 h-[56px] border-b border-border-default shrink-0">
          <Link to={localizePath("/")} onClick={onClose} className="flex items-center gap-2">
            <img src={logoUrl} alt="Logo" className="w-[20px] h-[20px] object-contain dark:invert" />
            <PictKitLogo className="h-[22px] w-auto text-primary dark:text-white" />
          </Link>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-bg-subtle text-secondary transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-6 custom-scrollbar">

          {/* Quick Start */}
          <div className="space-y-1.5">
            <h4 className="text-[11px] font-black text-secondary/70 uppercase tracking-widest px-2 mb-1">{t('nav.quickStart', 'Quick Start')}</h4>
            {MOBILE_QUICK_START.map(tool => {
              const isActive = location.pathname === localizePath(tool.path);
              return (
                <Link
                  key={tool.path}
                  to={localizePath(tool.path)}
                  className={cn(
                    "flex items-center px-4 py-2.5 rounded-[14px] transition-colors font-semibold text-[13px]",
                    isActive ? "bg-blue/10 text-blue" : "hover:bg-bg-subtle text-primary"
                  )}
                >
                  {t(`tools.${tool.toolKey}`)}
                </Link>
              );
            })}
          </div>

          <div className="w-full h-px bg-border-default" />

          {/* All Tools Accordion */}
          <div className="space-y-1.5">
            <h4 className="text-[11px] font-black text-secondary/70 uppercase tracking-widest px-2 mb-1">{t('nav.allTools', 'All Tools')}</h4>
            {NAV_CATEGORIES.map(category => {
              const isExpanded = expanded === category.titleKey
              const hasActiveTool = category.tools.some(t => location.pathname === localizePath(t.path));
              return (
                <div key={category.titleKey} className="flex flex-col">
                  <button
                    onClick={() => setExpanded(isExpanded ? null : category.titleKey)}
                    className={cn(
                      "flex items-center justify-between px-4 py-2.5 rounded-[14px] hover:bg-bg-subtle transition-colors w-full text-left",
                      (hasActiveTool && !isExpanded) ? "bg-blue/5" : ""
                    )}
                  >
                    <div className="flex flex-col">
                      <span className={cn(
                        "font-semibold text-[13px]",
                        (hasActiveTool && !isExpanded) ? "text-blue" : "text-primary"
                      )}>
                        {t(category.titleKey)}
                      </span>
                      <span className="text-[10px] text-secondary font-medium mt-0.5 line-clamp-1 pr-4">{t(category.descKey)}</span>
                    </div>
                    <ChevronRight size={15} className={cn("text-secondary transition-transform duration-300 shrink-0", isExpanded && "rotate-90")} />
                  </button>
                  <div className={cn(
                    "overflow-hidden transition-all duration-300",
                    isExpanded ? "max-h-[600px] opacity-100 mt-1" : "max-h-0 opacity-0"
                  )}>
                    <div className="flex flex-col gap-0.5 pl-4 border-l-2 border-border-default ml-5 py-1.5">
                      {category.tools.map(tool => {
                        const isActive = location.pathname === localizePath(tool.path);
                        return (
                          <Link
                            key={tool.path}
                            to={localizePath(tool.path)}
                            className={cn(
                              "px-3 py-2 rounded-xl transition-colors font-semibold text-[12px]",
                              isActive ? "bg-blue/10 text-blue" : "hover:bg-bg-subtle text-secondary hover:text-primary"
                            )}
                          >
                            {t(`tools.${tool.toolKey}`)}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="w-full h-px bg-border-default" />

          {/* Settings & Links */}
          <div className="space-y-1">
            <button onClick={toggleLang} className="w-full flex items-center justify-between px-4 py-2.5 rounded-[14px] hover:bg-bg-subtle transition-colors text-secondary font-semibold text-[13px]">
              {t('common.language', 'Language')}
              <span className="text-primary bg-bg-subtle px-2 py-0.5 rounded-md text-[11px]">{currentLang === "zh" ? "EN" : "CN"}</span>
            </button>
            <button onClick={toggle} className="w-full flex items-center justify-between px-4 py-2.5 rounded-[14px] hover:bg-bg-subtle transition-colors text-secondary font-semibold text-[13px]">
              {t('nav.theme', 'Theme')}
              <span className="text-primary bg-bg-subtle px-2 py-0.5 rounded-md text-[11px]">{theme === "dark" ? "Dark" : "Light"}</span>
            </button>
            {[
              { path: "/resources", key: "nav.resources", label: "Resources" },
              { path: "/about", key: "nav.about", label: "About" },
            ].map(item => {
              const isActive = location.pathname.startsWith(`/${i18n.language}${item.path}`)
              return (
                <Link key={item.path} to={localizePath(item.path)} className={cn("w-full flex items-center px-4 py-2.5 rounded-[14px] transition-colors font-semibold text-[13px]", isActive ? "text-blue bg-blue/10" : "text-secondary hover:bg-bg-subtle")}>
                  {t(item.key, item.label)}
                </Link>
              )
            })}
          </div>

        </div>
      </aside>
    </>
  )
}

// ── Main AppLayout ─────────────────────────────────────────────────────────────
export default function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const { theme, toggle } = useTheme()
  const { t } = useTranslation()
  const currentLang = i18n.language
  const navigate = useNavigate()
  const localizePath = (path: string) => `/${currentLang}${path}`

  const location = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const isWorkspaceTool = /\/(photo-frame|compress-image)$/.test(location.pathname)
  const currentTool = ALL_TOOLS.find(tool => location.pathname === localizePath(tool.path))

  const [scrolled, setScrolled] = useState(false)
  const isResourcesPage = location.pathname.match(/^\/[a-z]{2}\/resources\/?$/) !== null;

  useEffect(() => {
    const handleNavScroll = (e: Event) => {
      const customEvent = e as CustomEvent<boolean>;
      setScrolled(customEvent.detail);
    };
    window.addEventListener('nav-scroll', handleNavScroll);
    return () => window.removeEventListener('nav-scroll', handleNavScroll);
  }, []);

  // Scroll handler for main container to trigger sticky nav styling (for standard pages)
  const handleScroll = (e: React.UIEvent<HTMLElement>) => {
    setScrolled(e.currentTarget.scrollTop > 20)
  }

  // Scroll restoration on route change
  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
  }, [location.pathname])

  const toggleLang = () => {
    const next = currentLang === "zh" ? "en" : "zh"
    i18n.changeLanguage(next)
    localStorage.setItem("lang", next)
    const currentPath = location.pathname.replace(/^\/[a-z]{2}/, "") || "/"
    navigate(`/${next}${currentPath}`)
  }

  return (
    <div className="h-[100dvh] overflow-hidden bg-bg-base text-primary flex flex-col font-sans transition-colors duration-200 relative">

      {/* 
        Sticky Navbar
        Default: transparent, no border, clean with generous whitespace.
        After scroll: adds glassmorphism and a subtle bottom border.
      */}
      <header className={cn(
        "sticky top-0 z-40 transition-all duration-300 shrink-0",
        "h-[56px] md:h-[64px] flex items-center px-4 md:px-8",
        scrolled
          ? "bg-white/80 dark:bg-black/80 backdrop-blur-[20px] border-b border-border-default/50"
          : "bg-transparent border-b-0"
      )}>

        {/* ================= Mobile navigation layout ================= */}
        <div className="md:hidden flex items-center justify-between w-full">
          <Link to={localizePath("/")} className="flex items-center gap-2 shrink-0">
            <img src={logoUrl} alt="Logo" className="w-[24px] h-[24px] object-contain dark:invert" />
            <PictKitLogo className="h-[22px] w-auto text-primary dark:text-white" />
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={openGlobalSearch}
              className="p-2 rounded-full text-secondary hover:bg-bg-subtle hover:text-primary transition-colors"
            >
              <Search size={20} />
            </button>
            <button
              className="p-2 rounded-full text-secondary hover:bg-bg-subtle hover:text-primary transition-colors"
              onClick={() => setDrawerOpen(true)}
            >
              <Menu size={22} />
            </button>
          </div>
          {/* Hand-drawn hint for mobile home page */}
          <MobileNavHint />
        </div>

        {/* ================= Desktop navigation layout ================= */}
        <div className="hidden md:flex items-center justify-between w-full max-w-7xl mx-auto">

          <div className="flex items-center gap-10">
            {/* Logo */}
            <Link to={localizePath("/")} className="flex items-center gap-2.5 shrink-0 group">
              <img src={logoUrl} alt="Logo" className="w-[28px] h-[28px] object-contain group-hover:scale-105 transition-transform dark:invert" />
              <PictKitLogo className="h-[26px] w-auto text-primary dark:text-white group-hover:text-blue transition-colors" />
            </Link>

            {/* Main Nav Menu */}
            <nav className="flex items-center gap-2">
              <MegaMenu />
              {[
                { path: "/resources", key: "nav.resources", label: "Resources" },
                { path: "/about", key: "nav.about", label: "About" },
              ].map(item => {
                const isActive = location.pathname.startsWith(`/${i18n.language}${item.path}`)
                return (
                  <Link key={item.path} to={localizePath(item.path)} className={cn("px-4 py-2 text-[15px] font-semibold transition-colors rounded-full", isActive ? "text-blue bg-blue/10" : "text-secondary hover:text-primary hover:bg-bg-subtle")}>
                    {t(item.key, item.label)}
                  </Link>
                )
              })}
            </nav>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={openGlobalSearch}
              className="p-2.5 rounded-full text-secondary hover:text-primary hover:bg-bg-subtle transition-colors" title="Search tools"
            >
              <Search size={18} />
            </button>
            <div className="w-px h-4 bg-border-default mx-1" />
            <button
              onClick={toggleLang}
              title={t("common.language")}
              className="px-3 py-1.5 rounded-full text-[13px] font-bold text-secondary hover:text-primary hover:bg-bg-subtle transition-colors flex items-center gap-1.5"
            >
              <Languages size={15} />
              {currentLang === "zh" ? "EN" : "CN"}
            </button>
            <button
              onClick={toggle}
              title={t("common.darkMode")}
              className="p-2.5 rounded-full text-secondary hover:text-primary hover:bg-bg-subtle transition-colors"
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>

        </div>
      </header>

      {/* Standalone drawer component */}
      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />

      {/* Global search component */}
      <GlobalSearchModal />

      {/* GDPR Cookie Consent */}
      <CookieConsent />

      {/* Main content area */}
      <main
        ref={mainRef}
        onScroll={handleScroll}
        className={cn(
          "relative flex-1 flex flex-col w-full min-h-0 scroll-smooth",
          isWorkspaceTool ? "overflow-hidden" : "overflow-y-auto custom-scrollbar overscroll-none"
        )}
      >
        {currentTool && (
          <h1 className="sr-only">{t(`tools.${currentTool.toolKey}`)}</h1>
        )}

        {/* Resources page is rendered only on its own route to avoid duplicate headings */}
        {isResourcesPage && (
          <div className="w-full h-full flex-shrink-0 flex flex-col">
            <Suspense fallback={null}>
              <Resources />
            </Suspense>
          </div>
        )}

        {/* Other pages via Outlet */}
        {!isResourcesPage && (
          <div className="w-full flex-1 flex flex-col min-h-0">
            <Suspense fallback={
              <div className="flex-1 flex flex-col items-center justify-center min-h-[50vh] text-secondary gap-4 animate-in fade-in duration-500 delay-150 fill-mode-both">
                <div className="w-8 h-8 rounded-full border-4 border-blue/20 border-t-blue animate-spin"></div>
                <span className="text-sm font-medium tracking-wide">Loading...</span>
              </div>
            }>
              <Outlet />
            </Suspense>
          </div>
        )}
      </main>
    </div>
  )
}
