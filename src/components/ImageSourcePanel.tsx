import { useState, useRef, useEffect, useCallback } from "react"
import { useTranslation } from "react-i18next"
import { UploadArea } from "@/components/UploadArea"
import { usePipelineStore } from "@/store/pipelineStore"
import type { ImageResource } from "@/store/pipelineStore"
import { List, Grid, Plus, Trash2, Zap } from "lucide-react"
import { cn } from "@/utils"

interface ImageSourcePanelProps {
  renderItemExtra?: (img: ImageResource) => React.ReactNode
  isProcessing?: (img: ImageResource) => boolean
  className?: string
}

export function ImageSourcePanel({
  renderItemExtra,
  isProcessing,
  className,
}: ImageSourcePanelProps) {
  const { t } = useTranslation()
  const { images, selectedIds, setSelectedIds, addImages, removeImage } = usePipelineStore()
  const [isGrid, setIsGrid] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(id)) newSet.delete(id)
      else newSet.add(id)
      return newSet
    })
  }

  const isAllSelected = images.length > 0 && selectedIds.size === images.length
  const handleToggleAll = () => {
    if (isAllSelected) setSelectedIds(new Set())
    else setSelectedIds(new Set(images.map(i => i.id)))
  }

  const handleAddImages = useCallback((files: File[]) => {
    const currentCount = images.length
    const spaceLeft = 20 - currentCount
    if (spaceLeft <= 0) {
      alert(t('pages.compress.maxImagesAlert'))
      return
    }
    const filesToAdd = files.slice(0, spaceLeft)
    if (files.length > spaceLeft) {
      alert(t('pages.compress.maxImagesLimitAlert', { count: spaceLeft }))
    }
    addImages(filesToAdd)
  }, [images.length, addImages, t])

  // Task3：全局 paste 监听，Ctrl+V 粘贴图片直接上传
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items
      if (!items) return
      const imageFiles: File[] = []
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile()
          if (file) imageFiles.push(file)
        }
      }
      if (imageFiles.length > 0) {
        e.preventDefault()
        handleAddImages(imageFiles)
      }
    }
    window.addEventListener('paste', handlePaste)
    return () => window.removeEventListener('paste', handlePaste)
  }, [handleAddImages])

  return (
    <>
    <div ref={panelRef} className={cn("w-full md:w-[280px] shrink-0 flex flex-col gap-0 min-h-0 bg-white dark:bg-bg-surface border border-border-default rounded-xl shadow-sm overflow-hidden flex-none md:flex-1", className)}>
      {/* Toolbar */}
      <div className="px-3 py-2.5 border-b border-border-default flex items-center justify-between shrink-0 bg-bg-base/50 md:bg-transparent">
        <div className="flex items-center gap-2">
          <input 
            type="checkbox"
            checked={isAllSelected}
            onChange={handleToggleAll}
            className="w-3.5 h-3.5 rounded border-gray-300 text-blue focus:ring-blue"
          />
          <span className="text-sm font-semibold text-primary">{t('pages.compress.imagesList')} ({images.length}/20)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button 
            onClick={handleToggleAll}
            className="px-2 py-1 text-xs font-medium text-secondary hover:text-primary hover:bg-bg-muted rounded transition-colors"
          >
            {isAllSelected ? t('pages.compress.deselectAll', '取消全选') : t('pages.compress.selectAll')}
          </button>
          <div className="flex items-center border border-border-default rounded overflow-hidden">
            <button onClick={() => setIsGrid(false)} className={cn("p-1 hover:bg-bg-muted text-secondary", !isGrid && "bg-bg-muted text-primary")}><List size={13} /></button>
            <button onClick={() => setIsGrid(true)} className={cn("p-1 hover:bg-bg-muted text-secondary border-l border-border-default", isGrid && "bg-bg-muted text-primary")}><Grid size={13} /></button>
          </div>
        </div>
      </div>

      {/* List */}

      {images.length === 0 ? (
        <div className="px-3 py-3 md:p-4 flex-1 flex flex-col">
          <UploadArea onUpload={handleAddImages} />
        </div>
      ) : (
        <div className={cn(
          "flex-1 overflow-x-auto md:overflow-x-hidden md:overflow-y-auto scrollbar-hide px-3 py-3 md:px-0 md:py-0",
          isGrid 
            ? "flex flex-row md:grid md:grid-cols-2 gap-3 md:gap-2 md:p-2 items-start" 
            : "flex flex-row md:flex-col gap-3 md:gap-0 md:divide-y divide-border-default items-start md:items-stretch"
        )}>
          {images.map(img => {
            const isSelected = selectedIds.has(img.id)
            const processing = isProcessing?.(img) ?? false

            return (
              <div
                key={img.id}
                onClick={() => setSelectedIds(new Set([img.id]))}
                className={cn(
                  "group cursor-pointer transition-colors shrink-0 relative",
                  isGrid 
                    ? "flex flex-col items-start w-[80px] md:w-auto rounded-xl p-1 md:p-2" 
                    : "flex flex-col md:flex-row items-start md:items-center p-1 md:px-3 md:py-2.5 gap-1.5 md:gap-2.5 w-[85px] md:w-auto border-transparent md:border-b md:last:border-b-0 md:border-border-default",
                  isSelected 
                    ? (isGrid ? "bg-blue-muted border-blue" : "bg-blue-muted") 
                    : "hover:bg-bg-subtle"
                )}
              >
                <input 
                  type="checkbox" 
                  checked={isSelected}
                  onChange={() => toggleSelect(img.id)}
                  onClick={e => e.stopPropagation()}
                  className={cn(
                    "w-4 h-4 rounded border-gray-300 text-blue focus:ring-blue shrink-0",
                    !isGrid ? "absolute md:static top-3 left-3 md:top-auto md:left-auto z-10 shadow-sm md:shadow-none" : "absolute top-3 left-3 z-10 shadow-sm"
                  )}
                />
                
                <div className={cn(
                  "bg-bg-muted flex items-center justify-center overflow-hidden shrink-0 relative",
                  !isGrid ? "w-full aspect-square md:w-10 md:h-8 md:aspect-auto rounded-xl md:rounded" : "w-full aspect-square rounded-xl"
                )}>
                  <img src={img.previewUrl} className={cn("w-full h-full object-cover transition-opacity", processing && "opacity-30")} alt={img.originalName} />
                  {processing && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Zap size={14} className="text-blue animate-pulse fill-blue/20" />
                    </div>
                  )}
                </div>

                <div className={cn(
                  "flex flex-col flex-1 min-w-0 w-full px-0.5 md:px-0 mt-1 md:mt-0 justify-center",
                  !isGrid ? "items-start md:items-stretch" : "items-start"
                )}>
                  <span className={cn("text-[11px] md:text-sm font-medium truncate leading-tight w-full", isSelected ? "text-blue" : "text-primary")}>{img.originalName}</span>
                  {renderItemExtra && (
                    <div className="mt-1 w-full">
                      {renderItemExtra(img)}
                    </div>
                  )}
                </div>

                <button
                  onClick={(e) => { e.stopPropagation(); removeImage(img.id) }}
                  className={cn(
                    "text-tertiary hover:text-red rounded md:opacity-0 md:group-hover:opacity-100 transition-opacity shrink-0",
                    !isGrid ? "absolute md:static top-2 right-2 md:top-auto md:right-auto bg-white/90 md:bg-transparent p-1 md:p-1 shadow-sm md:shadow-none" : "absolute top-2 right-2 bg-white/90 p-1 shadow-sm"
                  )}
                >
                  <Trash2 size={14} className="md:w-3 md:h-3" />
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Bottom */}
      {images.length > 0 && (
        <div className="px-3 py-2 border-t border-border-default flex items-center justify-between shrink-0 bg-bg-subtle/60">
          <span className="text-[11px] text-secondary">
           {t('pages.compress.selectedCount', { selected: selectedIds.size, total: images.length })}
          </span>
          <div className="flex items-center gap-2">
            {selectedIds.size > 0 && (
              <button
                onClick={() => setSelectedIds(new Set())}
                className="text-[11px] text-blue hover:underline"
              >
                {t('pages.compress.clear')}
              </button>
            )}
            <button
              onClick={() => {
                if (images.length >= 20) {
                  alert(t('pages.compress.maxImagesAlert'))
                  return
                }
                fileInputRef.current?.click()
              }}
              className="flex items-center gap-1 text-[11px] text-secondary hover:text-primary transition-colors"
            >
              <Plus size={11} /> {t('pages.compress.add')}
            </button>
          </div>
        </div>
      )}
    </div>
    <input 
      type="file" 
      ref={fileInputRef} 
      style={{ position: 'fixed', opacity: 0, pointerEvents: 'none', width: 0, height: 0 }}
      multiple 
      accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/tiff"
      onChange={(e) => {
        if (e.target.files) {
          handleAddImages(Array.from(e.target.files))
          e.target.value = ''
        }
      }}
    />
    </>
  )
}
