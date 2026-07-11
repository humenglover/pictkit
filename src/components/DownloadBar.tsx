import { useState, useRef, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Download, Archive, ChevronDown } from "lucide-react"
import JSZip from "jszip"
import { saveAs } from "file-saver"
import { cn } from "@/utils"

export interface DownloadItem {
  id: string
  originalName: string
  file: File
}

interface DownloadBarProps {
  /** 所有可下载项（已经是处理后的 File） */
  items: DownloadItem[]
  /** 当前选中的 id 集合 */
  selectedIds: Set<string>
  /** 下载文件名前缀，默认 "processed" */
  prefix?: string
  className?: string
}

export function DownloadBar({ items, selectedIds, prefix = "processed", className }: DownloadBarProps) {
  const { t } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const selected = selectedIds.size > 0
    ? items.filter(i => selectedIds.has(i.id))
    : items

  const isSingle = selected.length === 1
  const count = selected.length

  // 点击外部关闭菜单
  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    if (menuOpen) document.addEventListener("mousedown", onClickOutside)
    return () => document.removeEventListener("mousedown", onClickOutside)
  }, [menuOpen])

  const getFileName = (item: DownloadItem) => {
    const ext = item.file.type === "image/webp" ? "webp"
      : item.file.type === "image/jpeg" ? "jpg"
      : item.file.type === "image/png" ? "png"
      : item.originalName.split(".").pop() ?? "img"
    const base = item.originalName.lastIndexOf(".") !== -1
      ? item.originalName.substring(0, item.originalName.lastIndexOf("."))
      : item.originalName
    return `${prefix}_${base}.${ext}`
  }

  const handleDownloadSingle = () => {
    selected.forEach(item => saveAs(item.file, getFileName(item)))
    setMenuOpen(false)
  }

  const handleDownloadZip = async () => {
    const zip = new JSZip()
    selected.forEach(item => zip.file(getFileName(item), item.file))
    const blob = await zip.generateAsync({ type: "blob" })
    saveAs(blob, `${prefix}_images.zip`)
    setMenuOpen(false)
  }

  if (count === 0) {
    return (
      <button disabled className={cn("w-full py-2.5 bg-blue opacity-40 cursor-not-allowed text-white text-xs font-semibold rounded-lg flex justify-center items-center gap-2", className)}>
        <Download size={14} /> {t('pages.compress.downloadSelected', { count: 0 })}
      </button>
    )
  }

  // 单张：直接下载，不显示菜单
  if (isSingle) {
    return (
      <button
        onClick={handleDownloadSingle}
        className={cn("w-full py-2.5 bg-blue hover:bg-blue-600 text-white text-xs font-semibold rounded-lg shadow-sm transition-all flex justify-center items-center gap-2", className)}
      >
        <Download size={14} />
        {t('pages.compress.downloadSelected', { count: 1 })}
      </button>
    )
  }

  // 多张：主按钮直接下载 + 右侧箭头展开 ZIP 选项
  return (
    <div ref={menuRef} className={cn("relative w-full", className)}>
      <div className="flex w-full rounded-lg overflow-hidden shadow-sm">
        {/* 主按钮：逐个下载 */}
        <button
          onClick={handleDownloadSingle}
          className="flex-1 py-2.5 bg-blue hover:bg-blue-600 text-white text-xs font-semibold transition-all flex justify-center items-center gap-2"
        >
          <Download size={14} />
          {t('pages.compress.downloadSelected', { count })}
        </button>
        {/* 展开按钮 */}
        <button
          onClick={() => setMenuOpen(v => !v)}
          className="px-2.5 bg-blue hover:bg-blue-700 text-white border-l border-blue-600 transition-all flex items-center"
        >
          <ChevronDown size={14} className={cn("transition-transform", menuOpen && "rotate-180")} />
        </button>
      </div>

      {/* 下拉菜单 */}
      {menuOpen && (
        <div className="absolute bottom-full mb-1.5 left-0 right-0 bg-white dark:bg-bg-surface border border-border-default rounded-lg shadow-lg overflow-hidden z-50">
          <button
            onClick={handleDownloadSingle}
            className="w-full px-3 py-2.5 flex items-center gap-2.5 text-xs text-primary hover:bg-bg-subtle transition-colors text-left"
          >
            <Download size={13} className="text-blue shrink-0" />
            <span>{t('pages.compress.downloadEach', '逐个下载 ({{count}}张)', { count })}</span>
          </button>
          <div className="border-t border-border-default" />
          <button
            onClick={handleDownloadZip}
            className="w-full px-3 py-2.5 flex items-center gap-2.5 text-xs text-primary hover:bg-bg-subtle transition-colors text-left"
          >
            <Archive size={13} className="text-blue shrink-0" />
            <span>{t('pages.compress.downloadZip')}</span>
          </button>
        </div>
      )}
    </div>
  )
}
