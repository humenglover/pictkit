import { useState, useRef, useEffect } from "react"
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Menu, X, ChevronDown, ChevronRight, Search, Sun, Moon, Languages } from "lucide-react"
import { cn } from "@/utils"
import logoUrl from "@/assets/logo.png"
import { useTheme } from "@/contexts/ThemeContext"
import i18n from "@/locales/i18n"
import GlobalSearchModal, { openGlobalSearch } from "@/components/GlobalSearchModal"

const MEGA_MENU_CATEGORIES = [
  {
    titleKey: "nav.pipelineTools",
    descKey: "nav.pipelineToolsDesc",
    label: "图像流水线 (Workflow)",
    tools: [
      { toolKey: "compressImage", path: "/compress-image" },
      { toolKey: "resizeImage", path: "/resize-image" },
      { toolKey: "transformImage", path: "/transform-image" },
      { toolKey: "convertImage", path: "/convert-image" },
      { toolKey: "imageFilters", path: "/image-filters" },
      { toolKey: "blurImage", path: "/blur-image" },
      { toolKey: "adjustImage", path: "/adjust-image" },
      { toolKey: "addWatermark", path: "/watermark" },
      { toolKey: "roundedImage", path: "/rounded-image" },
      { toolKey: "addBorder", path: "/add-border" },
    ]
  },
  {
    titleKey: "nav.utilityTools",
    descKey: "nav.utilityToolsDesc",
    label: "一次性工具 (Utility)",
    tools: [
      { toolKey: "collageMaker", path: "/collage-maker" },
      { toolKey: "splitImage", path: "/split-image" },
      { toolKey: "exifViewer", path: "/exif-viewer" },
      { toolKey: "removeMetadata", path: "/remove-metadata" },
      { toolKey: "colorPicker", path: "/color-picker" },
      { toolKey: "paletteGenerator", path: "/palette-generator" },
      { toolKey: "imageCompare", path: "/image-compare" },
      { toolKey: "memeGenerator", path: "/meme-generator" },
      { toolKey: "annotateImage", path: "/annotate-image" },
      { toolKey: "qrGenerator", path: "/qr-generator" },
      { toolKey: "qrDecoder", path: "/qr-decoder" },
      { toolKey: "svgConverter", path: "/svg-converter" },
      { toolKey: "faviconGenerator", path: "/favicon-generator" },
      { toolKey: "photoFrame", path: "/photo-frame" },
    ]
  }
];

const MOBILE_QUICK_START = [
  { toolKey: "compressImage", path: "/compress-image" },
  { toolKey: "convertImage", path: "/convert-image" },
  { toolKey: "collageMaker", path: "/collage-maker" },
]

// ── Mega Menu (桌面端巨型菜单) ──────────────────────────────────────────────────
function MegaMenu() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const currentLang = i18n.language === "zh" ? "zh" : "en"
  const localizePath = (path: string) => `/${currentLang}${path}`
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // 路由切换时自动关闭菜单
  useEffect(() => setOpen(false), [location.pathname])

  const isToolActive = MEGA_MENU_CATEGORIES.some(cat => cat.tools.some(t => location.pathname === localizePath(t.path)));

  const handleEnter = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    setOpen(true)
  }
  const handleLeave = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 200)
  }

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
        {t('nav.tools', '工具')}
        <ChevronDown size={14} className={cn("transition-transform duration-300", open && "rotate-180")} />
      </button>

      {/* Dropdown Panel */}
      <div
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        className={cn(
          "absolute top-[calc(100%+4px)] left-0 w-[640px] bg-bg-raised rounded-[20px] shadow-[0_24px_50px_rgba(0,0,0,0.08)] dark:shadow-[0_24px_50px_rgba(0,0,0,0.3)] border border-border-default overflow-hidden z-50",
          "transition-all duration-200 transform origin-top-left",
          open ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 -translate-y-1 pointer-events-none"
        )}
      >
        <div className="grid grid-cols-2">
          {MEGA_MENU_CATEGORIES.map((category, idx) => (
            <div key={category.label} className={cn("p-5", idx === 0 ? "border-r border-border-default/50" : "")}>
              <h4 className="text-[13px] font-black text-primary tracking-wide mb-1 px-2">
                {t(category.titleKey, category.label)}
              </h4>
              <p className="text-[11px] text-secondary mb-3 px-2">{t(category.descKey)}</p>

              <div className="grid grid-cols-2 gap-0.5">
                {category.tools.map(tool => {
                  const isActive = location.pathname === localizePath(tool.path);
                  return (
                    <Link
                      key={tool.path}
                      to={localizePath(tool.path)}
                      className={cn(
                        "flex items-center justify-between gap-1 px-2.5 py-2 rounded-[10px] transition-colors group/item",
                        isActive ? "bg-blue/10" : "hover:bg-bg-subtle"
                      )}
                    >
                      <span className={cn(
                        "text-[13px] font-bold transition-colors truncate",
                        isActive ? "text-blue" : "text-primary group-hover/item:text-blue"
                      )}>
                        {t(`tools.${tool.toolKey}`)}
                      </span>
                      <ChevronRight size={12} className={cn(
                        "shrink-0 transition-all ml-1",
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
  )
}

// ── Mobile Drawer (移动端侧边抽屉) ────────────────────────────────────────────────
function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  const { theme, toggle } = useTheme()
  const currentLang = i18n.language
  const location = useLocation()
  const navigate = useNavigate()
  const localizePath = (path: string) => `/${currentLang}${path}`
  const activeCategory = MEGA_MENU_CATEGORIES.find(c => c.tools.some(t => location.pathname === localizePath(t.path)))?.label || null;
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
            <span className="font-bold text-[15px] tracking-tight text-primary">{t('nav.appName') || '图片工具箱'}</span>
          </Link>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-bg-subtle text-secondary transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8 custom-scrollbar">
          
          {/* Quick Start */}
          <div className="space-y-2">
            <h4 className="text-[11px] font-black text-secondary/70 uppercase tracking-widest px-2 mb-2">{t('nav.quickStart', '快速开始')}</h4>
            {MOBILE_QUICK_START.map(tool => {
              const isActive = location.pathname === localizePath(tool.path);
              return (
                <Link
                  key={tool.path}
                  to={localizePath(tool.path)}
                  className={cn(
                    "flex items-center px-4 py-3 rounded-[16px] transition-colors font-bold text-[14px]",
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
          <div className="space-y-2">
            <h4 className="text-[11px] font-black text-secondary/70 uppercase tracking-widest px-2 mb-2">{t('nav.allTools', '全部工具')}</h4>
            {MEGA_MENU_CATEGORIES.map(category => {
              const isExpanded = expanded === category.label
              const hasActiveTool = category.tools.some(t => location.pathname === localizePath(t.path));
              return (
                <div key={category.label} className="flex flex-col">
                  <button
                    onClick={() => setExpanded(isExpanded ? null : category.label)}
                    className={cn(
                      "flex items-center justify-between px-4 py-3 rounded-[16px] hover:bg-bg-subtle transition-colors w-full text-left",
                      (hasActiveTool && !isExpanded) ? "bg-blue/5" : ""
                    )}
                  >
                    <div className="flex flex-col">
                      <span className={cn(
                        "font-bold text-[14px]",
                        (hasActiveTool && !isExpanded) ? "text-blue" : "text-primary"
                      )}>
                        {t(category.titleKey, category.label)}
                      </span>
                      <span className="text-[11px] text-secondary font-medium mt-0.5 line-clamp-1 pr-4">{t(category.descKey)}</span>
                    </div>
                    <ChevronRight size={16} className={cn("text-secondary transition-transform duration-300 shrink-0", isExpanded && "rotate-90")} />
                  </button>
                  <div className={cn(
                    "overflow-hidden transition-all duration-300",
                    isExpanded ? "max-h-[800px] opacity-100 mt-1" : "max-h-0 opacity-0"
                  )}>
                    <div className="flex flex-col gap-1 pl-4 border-l-2 border-border-default ml-6 py-2">
                      {category.tools.map(tool => {
                        const isActive = location.pathname === localizePath(tool.path);
                        return (
                          <Link
                            key={tool.path}
                            to={localizePath(tool.path)}
                            className={cn(
                              "px-4 py-2.5 rounded-xl transition-colors font-semibold text-[13px]",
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
             <button onClick={toggleLang} className="w-full flex items-center justify-between px-4 py-3 rounded-[16px] hover:bg-bg-subtle transition-colors text-secondary font-semibold text-[14px]">
                {t('common.language', '语言')}
                <span className="text-primary bg-bg-subtle px-2 py-0.5 rounded-md text-[12px]">{currentLang === "zh" ? "EN" : "中文"}</span>
             </button>
             <button onClick={toggle} className="w-full flex items-center justify-between px-4 py-3 rounded-[16px] hover:bg-bg-subtle transition-colors text-secondary font-semibold text-[14px]">
                {t('nav.theme', '主题')}
                <span className="text-primary bg-bg-subtle px-2 py-0.5 rounded-md text-[12px]">{theme === "dark" ? "Dark" : "Light"}</span>
             </button>
             {[
               { path: "/resources", key: "nav.resources", label: "资源" },
               { path: "/about", key: "nav.about", label: "关于" },
             ].map(item => {
               const isActive = location.pathname.startsWith(`/${i18n.language}${item.path}`)
               return (
                 <Link key={item.path} to={localizePath(item.path)} className={cn("w-full flex items-center px-4 py-3 rounded-[16px] transition-colors font-semibold text-[14px]", isActive ? "text-blue bg-blue/10" : "text-secondary hover:bg-bg-subtle")}>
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

  const [scrolled, setScrolled] = useState(false)

  // Scroll handler for main container to trigger sticky nav styling
  const handleScroll = (e: React.UIEvent<HTMLElement>) => {
    setScrolled(e.currentTarget.scrollTop > 20)
  }

  // Scroll to top on route change
  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTop = 0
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
        默认透明，无边框，极简大留白。
        滚动后增加毛玻璃和极简底边。
      */}
      <header className={cn(
        "sticky top-0 z-40 transition-all duration-300 shrink-0",
        "h-[56px] md:h-[64px] flex items-center px-4 md:px-8",
        scrolled 
          ? "bg-white/80 dark:bg-black/80 backdrop-blur-[20px] border-b border-border-default/50" 
          : "bg-transparent border-b-0"
      )}>
        
        {/* ================= 移动端导航布局 ================= */}
        <div className="md:hidden flex items-center justify-between w-full">
          <Link to={localizePath("/")} className="flex items-center gap-2 shrink-0">
            <img src={logoUrl} alt="Logo" className="w-[24px] h-[24px] object-contain dark:invert" />
            <span className="font-bold text-[16px] tracking-tight dark:text-white">{t('nav.appName') || '图片工具箱'}</span>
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
        </div>

        {/* ================= PC 端导航布局 ================= */}
        <div className="hidden md:flex items-center justify-between w-full max-w-7xl mx-auto">
          
          <div className="flex items-center gap-10">
            {/* Logo */}
            <Link to={localizePath("/")} className="flex items-center gap-2.5 shrink-0 group">
              <img src={logoUrl} alt="Logo" className="w-[28px] h-[28px] object-contain group-hover:scale-105 transition-transform dark:invert" />
              <span className="font-semibold text-[18px] tracking-tight group-hover:text-blue transition-colors dark:text-white">
                {t('nav.appName') || '图片工具箱'}
              </span>
            </Link>

            {/* Main Nav Menu */}
            <nav className="flex items-center gap-2">
              <MegaMenu />
              {[
                { path: "/resources", key: "nav.resources", label: "资源" },
                { path: "/about", key: "nav.about", label: "关于" },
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
               className="p-2.5 rounded-full text-secondary hover:text-primary hover:bg-bg-subtle transition-colors" title="搜索工具"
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
               {currentLang === "zh" ? "EN" : "中"}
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

      {/* 独立抽屉组件 */}
      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      
      {/* 全局搜索组件 */}
      <GlobalSearchModal />

      {/* 主视图渲染区 */}
      <main 
        ref={mainRef} 
        onScroll={handleScroll}
        className={cn(
          "relative flex-1 flex flex-col w-full min-h-0 scroll-smooth",
          isWorkspaceTool ? "overflow-hidden" : "overflow-y-auto custom-scrollbar"
        )}
      >
        <Outlet />
      </main>
    </div>
  )
}
