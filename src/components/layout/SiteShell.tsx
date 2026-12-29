'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  Menu,
  X,
  Search,
  Sun,
  Moon,
  Globe2,
  ChevronLeft,
  ChevronRight,
  History,
  Heart,
  LayoutGrid,
  House,
  BookOpen,
  Info,
  ShieldCheck,
  NotebookText,
  FileText,
  Ellipsis,
} from 'lucide-react'
import { useTheme } from '@/contexts/ThemeContext'
import { PictKitLogo } from '@/components/PictKitLogo'
import { GlobalSearch, openGlobalSearch } from './GlobalSearch'
import { CookieConsentBar, type CookieConsentLabels } from './CookieConsentBar'
import { NavigationProgress } from './NavigationProgress'
import { Studio, CreateButton } from '../mobile/Studio'
import { PwaProvider, PwaInstallButton } from '../pwa/PwaSupport'
import { Workspace } from '../tools/LocalWorkspace'
import { ToolContext, type Area, type Entry } from './ToolContext'
import type { Locale } from '@/lib/i18n'

interface Props {
  lang: Locale
  searchableTools: Entry[]
  cookieLabels: CookieConsentLabels
  children: React.ReactNode
}
function lookup(key: string, tools: Entry[]) {
  try {
    const data = JSON.parse(localStorage.getItem('pictkit:' + key) || '[]')
    if (Array.isArray(data)) return data.filter((p: string) => tools.some((t) => t.path === p)) as string[]
  } catch {}
  return []
}
function save(key: string, value: string[]) {
  try {
    localStorage.setItem('pictkit:' + key, JSON.stringify(value))
  } catch {}
}
export function SiteShell({ lang, searchableTools: tools, cookieLabels, children }: Props) {
  const zh = lang === 'zh',
    base = '/' + lang
  const { theme, toggle } = useTheme()
  const router = useRouter()
  const pathname = usePathname() || base
  const route = pathname.slice(base.length).replace(/\/+$/, '')
  const home = !route
  const active = tools.find((t) => t.path === route)
  const [saved, setSaved] = useState<string[]>([])
  const [recent, setRecent] = useState<string[]>([])
  const [section, setSection] = useState<Area>('all')
  const main = useRef<HTMLElement>(null)
  const [toolHelp, setHelp] = useState<(() => void) | undefined>()
  const menu = useRef<HTMLDialogElement>(null)
  const other = zh ? 'en' : 'zh'
  const links = [
    { slug: '/resources', label: zh ? '使用指南' : 'Guides', Icon: BookOpen },
    { slug: '/manual', label: zh ? '工具手册' : 'Manual', Icon: NotebookText },
    { slug: '/about', label: zh ? '关于' : 'About', Icon: Info },
    { slug: '/privacy', label: zh ? '隐私政策' : 'Privacy', Icon: ShieldCheck },
    { slug: '/terms', label: zh ? '使用条款' : 'Terms', Icon: FileText },
  ]
  const views = [
    { id: 'all', label: zh ? '首页' : 'Home', Icon: House },
    { id: 'library', label: zh ? '工具' : 'Tools', Icon: LayoutGrid },
    { id: 'recent', label: zh ? '最近' : 'Recent', Icon: History },
    { id: 'saved', label: zh ? '收藏' : 'Saved', Icon: Heart },
  ] as const
  const favorite = (path: string) => {
    const next = saved.includes(path) ? saved.filter((s) => s !== path) : [path, ...saved]
    setSaved(next)
    save('saved', next)
  }
  function track(path: string) {
    const list = [path, ...lookup('recent', tools).filter((p) => p !== path)].slice(0, 12)
    save('recent', list)
    setRecent(list)
  }
  function visit(id: Area) {
    setSection(id)
    if (!home) router.push(base)
    main.current?.scrollTo(0, 0)
  }
  useEffect(() => {
    const sync = () => {
      setSaved(lookup('saved', tools))
      setRecent(lookup('recent', tools))
    }
    sync()
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [tools])
  useEffect(() => {
    menu.current?.close()
    setHelp(undefined)
    main.current?.scrollTo(0, 0)
    if (!active) return
    track(route)
  }, [route, active, tools])
  const title = active?.name || links.find((l) => route.startsWith(l.slug))?.label
  const switchLang = (
    <a
      className="pk-lang"
      href={'/' + other + route}
      hrefLang={other}
      aria-label={zh ? 'Switch to English' : '切换为中文'}
      onClick={() => {
        try {
          localStorage.setItem('lang', other)
        } catch {}
      }}
    >
      <Globe2 />
      <span>{zh ? 'EN' : '中文'}</span>
    </a>
  )
  const changeTheme = (
    <button
      className="pk-action"
      onClick={toggle}
      aria-label={theme === 'dark' ? (zh ? '浅色模式' : 'Light mode') : zh ? '深色模式' : 'Dark mode'}
    >
      {theme === 'dark' ? <Sun /> : <Moon />}
    </button>
  )
  const sections = views.map(({ id, Icon, label }) => (
    <button key={id} aria-pressed={home && section === id} onClick={() => visit(id)}>
      <i>
        <Icon />
      </i>
      {label}
    </button>
  ))
  return (
    <PwaProvider>
      <ToolContext.Provider
        value={{
          lang,
          tools,
          active,
          saved,
          recent,
          favorite,
          openMenu: (action) => {
            setHelp(() => action)
            menu.current?.showModal()
          },
          track,
          clear: () => {
            setRecent([])
            save('recent', [])
          },
          section,
          visit,
        }}
      >
        <Studio>
          <div
            className={'pk-site ' + (active ? 'pk-work' : home ? 'pk-home' : 'pk-reading')}
            data-area={home ? section : undefined}
            data-tool={active?.toolKey}
          >
            <NavigationProgress />
            <header className="pk-top">
              <div className="pk-top-inner">
                <Link className="pk-home-link" href={base} prefetch={false} onClick={() => setSection('all')}>
                  <PictKitLogo />
                </Link>
                {!home && (
                  <Link
                    className="pk-back"
                    href={route.startsWith('/resources/') ? base + '/resources' : base}
                    prefetch={false}
                  >
                    <ChevronLeft />
                    <strong>{title}</strong>
                  </Link>
                )}
                <nav className="pk-main-links">
                  <Link
                    prefetch={false}
                    href={base}
                    aria-current={home || active ? 'page' : undefined}
                    onClick={() => setSection('all')}
                  >
                    {zh ? '图片工具' : 'Tools'}
                  </Link>
                  {links.slice(0, 3).map((l) => (
                    <Link
                      key={l.slug}
                      href={base + l.slug}
                      prefetch={false}
                      aria-current={route.startsWith(l.slug) ? 'page' : undefined}
                    >
                      {l.label}
                    </Link>
                  ))}
                </nav>
                <div className="pk-actions">
                  <button
                    className="pk-search-trigger"
                    onClick={openGlobalSearch}
                    aria-label={zh ? '搜索工具' : 'Search tools'}
                  >
                    <Search />
                    <span>{zh ? '搜索工具' : 'Search tools'}</span>
                    <kbd>Ctrl K</kbd>
                  </button>
                  {active && (
                    <button
                      className="pk-action pk-pin"
                      aria-label={zh ? '收藏工具' : 'Save tool'}
                      aria-pressed={saved.includes(route)}
                      onClick={() => favorite(route)}
                    >
                      <Heart />
                    </button>
                  )}
                  {switchLang}
                  {changeTheme}
                  <button
                    className="pk-action pk-menu-trigger"
                    aria-label={zh ? '打开菜单' : 'Open menu'}
                    onClick={() => menu.current?.showModal()}
                  >
                    {active ? <Ellipsis /> : <Menu />}
                  </button>
                </div>
              </div>
            </header>
            <dialog
              className="pk-modal pk-menu"
              ref={menu}
              onClick={(e) => {
                if (e.target === menu.current) menu.current.close()
              }}
            >
              <div>
                <div className="pk-modal-head">
                  <PictKitLogo />
                  <button onClick={() => menu.current?.close()} aria-label={zh ? '关闭菜单' : 'Close menu'}>
                    <X />
                  </button>
                </div>
                {active && toolHelp && (
                  <button
                    className="m-help"
                    onClick={() => {
                      menu.current?.close()
                      toolHelp()
                    }}
                  >
                    <Info />
                    {zh ? '查看工具说明' : 'How to use this tool'}
                    <ChevronRight />
                  </button>
                )}
                <div className="pk-menu-settings">
                  {active && (
                    <button
                      className="pk-action pk-pin"
                      aria-label={zh ? '收藏工具' : 'Save tool'}
                      aria-pressed={saved.includes(route)}
                      onClick={() => favorite(route)}
                    >
                      <Heart />
                    </button>
                  )}
                  {switchLang}
                  {changeTheme}
                </div>
                <div className="pk-menu-sections" onClick={() => menu.current?.close()}>
                  {sections}
                </div>
                {links.map(({ slug, label, Icon }) => (
                  <Link key={slug} prefetch={false} href={base + slug} onClick={() => menu.current?.close()}>
                    <Icon />
                    {label}
                    <ChevronRight />
                  </Link>
                ))}
                <PwaInstallButton lang={lang} onDone={() => menu.current?.close()} />
              </div>
            </dialog>
            <GlobalSearch
              lang={lang}
              tools={tools}
              placeholder={zh ? '搜索工具、格式或用途' : 'Search tools or formats'}
              noResults={zh ? '没有匹配的工具，试试“裁剪”或“PNG”' : 'No matching tools. Try “crop” or “PNG”.'}
            />
            <CookieConsentBar lang={lang} labels={cookieLabels} />
            <main ref={main} className="pk-main">
              <Workspace>{children}</Workspace>
            </main>
            {!active && (
              <nav className="pk-dock" aria-label={zh ? '主导航' : 'Navigation'}>
                {sections.slice(0, 2)}
                <CreateButton />
                {sections.slice(2)}
              </nav>
            )}
          </div>
        </Studio>
      </ToolContext.Provider>
    </PwaProvider>
  )
}
