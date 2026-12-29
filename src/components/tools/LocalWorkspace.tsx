'use client'
import { useEffect, useState, type ComponentType, type ReactNode } from 'react'
import { useSelectedLayoutSegment } from 'next/navigation'
import { useDirectory } from '../layout/ToolContext'
import type { Locale } from '@/lib/i18n'

// Keep the selected File objects in this document. An App Router navigation can
// fall back to a full page load when the static route payload is unavailable.
const tools: Record<string, () => Promise<{ default: ComponentType }>> = {
  '/compress-image': () => import('@/legacy-pages/CompressPage'),
  '/resize-image': () => import('@/legacy-pages/ResizePage'),
  '/transform-image': () => import('@/legacy-pages/TransformPage'),
  '/color-adjust': () => import('@/legacy-pages/ColorAdjustPage'),
  '/blur-image': () => import('@/legacy-pages/BlurPage'),
  '/watermark': () => import('@/legacy-pages/WatermarkPage'),
  '/annotate-image': () => import('@/legacy-pages/AnnotateImage'),
  '/rounded-border': () => import('@/legacy-pages/RoundedBorderPage'),
  '/color-picker': () => import('@/legacy-pages/ColorPicker'),
  '/palette-generator': () => import('@/legacy-pages/PaletteGenerator'),
  '/split-image': () => import('@/legacy-pages/SplitImage'),
  '/exif-viewer': () => import('@/legacy-pages/ExifViewer'),
  '/remove-metadata': () => import('@/legacy-pages/RemoveMetadata'),
  '/collage-maker': () => import('@/legacy-pages/CollageMaker'),
}

async function loadTool(path: string, lang: Locale) {
  const [{ default: Tool }, { default: dictionary }, { ToolI18nProvider }] = await Promise.all([
    tools[path](),
    lang === 'zh' ? import('@/locales/zh') : import('@/locales/en'),
    import('./ToolI18nProvider'),
  ])
  return (
    <ToolI18nProvider lang={lang} resources={dictionary}>
      <Tool />
    </ToolI18nProvider>
  )
}

function LocalTool({ path, lang, name }: { path: string; lang: Locale; name: string }) {
  const [content, render] = useState<ReactNode>(null)
  const [failed, fail] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    let cancelled = false
    const previous = document.title
    document.title = name + ' | PictKit'
    loadTool(path, lang).then(
      (tool) => {
        if (!cancelled) render(tool)
      },
      () => {
        if (!cancelled) fail(true)
      },
    )
    return () => {
      cancelled = true
      if (document.title === name + ' | PictKit') document.title = previous
    }
  }, [path, lang, name, attempt])
  const zh = lang === 'zh'
  return (
    <div className="pk-studio relative w-full flex-1 flex flex-col min-h-0 overflow-hidden">
      {failed ? (
        <div className="m-auto text-center p-4">
          <p role="alert">
            {zh ? '工具加载失败，已保留所选图片。' : 'Could not load the tool. Your selection is still here.'}
          </p>
          <button
            className="pk-cta mt-4"
            onClick={() => {
              fail(false)
              retry((v) => v + 1)
            }}
          >
            {zh ? '重新加载' : 'Retry'}
          </button>
        </div>
      ) : (
        content || (
          <div className="m-spinner" role="status" aria-label={zh ? '正在打开图片' : 'Opening image'} />
        )
      )}
    </div>
  )
}

export function Workspace({ children }: { children: ReactNode }) {
  const { active, lang } = useDirectory()
  const segment = useSelectedLayoutSegment()
  // Direct visits still render the statically generated, indexable tool page.
  if (!active || active.path === '/' + segment || !tools[active.path]) return children
  return <LocalTool key={active.path} path={active.path} name={active.name} lang={lang} />
}
