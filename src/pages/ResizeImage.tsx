import React, { useState, useEffect, useMemo } from "react"
import { useTranslation } from "react-i18next"
import { Settings2, Zap, RotateCcw, X, ChevronRight } from "lucide-react"
import { usePipelineStore } from "@/store/pipelineStore"
import { ImageCompareViewer } from "@/components/ImageCompareViewer"
import { ImageSourcePanel } from "@/components/ImageSourcePanel"
import { PipelineBar } from "@/components/PipelineBar"
import { DownloadBar } from "@/components/DownloadBar"
import { cn } from "@/utils"
import { useNavigate } from "react-router-dom"
import { useResizeQueue } from "@/hooks/useResizeQueue"
import type { Unit } from "@/utils/resize/units"

export default function ResizeImage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { images, selectedIds, activeNodeIndex, updateToolParamsForSelected, setToolResult, addToolToSelected, setActiveNodeIndex } = usePipelineStore()

  // Determine input images based on workflow
  const sourceImages = useMemo(() => {
    return images.map(img => {
      let file = img.file
      let previewUrl = img.previewUrl
      let size = img.size
      let width = img.width || 0
      let height = img.height || 0

      if (activeNodeIndex !== null && activeNodeIndex > 0) {
        const prevNode = img.workflow[activeNodeIndex - 1]
        if (prevNode?.resultFile) {
          file = prevNode.resultFile
          previewUrl = prevNode.resultUrl!
          size = prevNode.resultFile.size
          if (prevNode.resultWidth) width = prevNode.resultWidth
          if (prevNode.resultHeight) height = prevNode.resultHeight
        }
      }
      return { ...img, file, previewUrl, size, width, height }
    })
  }, [images, activeNodeIndex])

  // Settings State
  const [resizeMode, setResizeMode] = useState<'percentage' | 'exactSize' | 'longEdge' | 'shortEdge' | 'fitInside' | 'fill'>('percentage')

  const [percentage, setPercentage] = useState<number>(50)
  const [exactWidth, setExactWidth] = useState<number | ''>('')
  const [exactHeight, setExactHeight] = useState<number | ''>('')
  const [keepRatio, setKeepRatio] = useState(true)

  const [longEdge, setLongEdge] = useState<number | ''>('')
  const [shortEdge, setShortEdge] = useState<number | ''>('')

  const [algorithm, setAlgorithm] = useState<'Nearest' | 'Bilinear' | 'Bicubic' | 'Lanczos' | 'Pica'>('Pica')
  const [dpi, setDpi] = useState<number>(72)
  const [preventUpscaling, setPreventUpscaling] = useState(false)
  const [unit, setUnit] = useState<Unit>('px')

  // Restore config from store if we are editing an existing node
  const lastActiveNodeRef = React.useRef<number | null>(null)
  useEffect(() => {
    if (activeNodeIndex !== null && activeNodeIndex !== lastActiveNodeRef.current) {
      lastActiveNodeRef.current = activeNodeIndex
      const firstSelected = images.find(img => selectedIds.has(img.id))
      const node = firstSelected?.workflow[activeNodeIndex]
      if (node && node.toolId === 'resize' && node.params) {
        const c = node.params
        if (c.resizeMode) setResizeMode(c.resizeMode)
        if (c.percentage) setPercentage(c.percentage)
        if (c.exactWidth !== undefined) setExactWidth(c.exactWidth)
        if (c.exactHeight !== undefined) setExactHeight(c.exactHeight)
        if (c.algorithm) setAlgorithm(c.algorithm)
        if (c.dpi) setDpi(c.dpi)
        if (c.preventUpscaling !== undefined) setPreventUpscaling(c.preventUpscaling)
        if (c.keepRatio !== undefined) setKeepRatio(c.keepRatio)
        if (c.longEdge !== undefined) setLongEdge(c.longEdge)
        if (c.shortEdge !== undefined) setShortEdge(c.shortEdge)
        if (c.unit) setUnit(c.unit)
      }
    } else if (activeNodeIndex === null) {
      lastActiveNodeRef.current = null
    }
  }, [activeNodeIndex, images, selectedIds])

  // Sync params to store if editing
  useEffect(() => {
    if (activeNodeIndex !== null) {
      updateToolParamsForSelected('resize', {
        resizeMode, percentage, exactWidth, exactHeight, algorithm, dpi, preventUpscaling, keepRatio, longEdge, shortEdge, unit
      }, { key: 'pages.compress.pipeline.resizeDesc', params: { scale: percentage } })
    }
  }, [resizeMode, percentage, exactWidth, exactHeight, algorithm, dpi, preventUpscaling, keepRatio, longEdge, shortEdge, unit, activeNodeIndex, updateToolParamsForSelected])

  // Results State from the queue
  const { results, processImage } = useResizeQueue()
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  const sourceImagesKey = useMemo(() => sourceImages.map(i => i.id + '-' + i.size).join(','), [sourceImages])

  useEffect(() => {
    let active = true
    const currentIndex = activeNodeIndex

    // Check if the current node is actually a resize node
    const firstSelected = images.find(img => selectedIds.has(img.id))
    const node = currentIndex !== null ? firstSelected?.workflow[currentIndex] : null
    if (currentIndex !== null && node?.toolId !== 'resize') return

    sourceImages.forEach(async (img) => {
      // The hook will handle caching and prevent duplicate processing if params haven't changed.
      const params = {
        resizeMode, percentage, exactWidth, exactHeight, algorithm, dpi, preventUpscaling, keepRatio, longEdge, shortEdge, unit
      }

      try {
        const result = await processImage(
          img.id,
          img.file,
          img.width,
          img.height,
          params as any // Types are verified to match
        )
        // ALWAYS save result, even if we navigated away
        if (active && currentIndex !== null) {
          setToolResult(img.id, currentIndex, result.file!, result.newWidth, result.newHeight)
        }
      } catch (e) {
        console.error("Resize failed", e)
      }
    })

    return () => { active = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceImagesKey, resizeMode, percentage, exactWidth, exactHeight, keepRatio, preventUpscaling, longEdge, shortEdge, algorithm, dpi, unit, activeNodeIndex, setToolResult, processImage])

  const handleReset = () => {
    setResizeMode('percentage')
    setPercentage(50)
    setExactWidth('')
    setExactHeight('')
    setKeepRatio(true)
    setLongEdge('')
    setShortEdge('')
    setAlgorithm('Pica')
    setDpi(72)
    setPreventUpscaling(false)
    setUnit('px')
  }

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const PRESETS = [
    { label: "Instagram Square", key: "pages.resize.presetIgSquare", w: 1080, h: 1080 },
    { label: "Instagram Story", key: "pages.resize.presetIgStory", w: 1080, h: 1920 },
    { label: "YouTube 1080p", key: "pages.resize.presetYt1080", w: 1920, h: 1080 },
    { label: "Avatar 512px", key: "pages.resize.presetAvatar", w: 512, h: 512 },
  ]

  const applyPreset = (p: typeof PRESETS[0]) => {
    setResizeMode('exactSize')
    setExactWidth(p.w)
    setExactHeight(p.h)
    setKeepRatio(false)
  }

  const downloadItems = useMemo(() =>
    sourceImages
      .filter(img => results[img.id]?.file)
      .map(img => ({ id: img.id, originalName: img.originalName, file: results[img.id].file! })),
    [sourceImages, results]
  )

  const renderSettingsPanel = (isMobile: boolean = false) => (
    <div className={cn(
      "bg-white dark:bg-bg-surface flex flex-col h-full",
      isMobile ? "rounded-t-2xl p-5 pb-[calc(2rem+env(safe-area-inset-bottom))] relative" : "border border-border-default rounded-xl shadow-sm p-4 md:p-5"
    )}>
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm font-bold text-primary flex items-center gap-2">
          <Settings2 size={16} className="text-blue" /> {t('pages.resize.resizeSettings', 'Resize Settings')}
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleReset} className="text-[11px] text-secondary hover:text-primary flex items-center gap-1"><RotateCcw size={12} /> {t('pages.resize.reset', 'Reset')}</button>
          {isMobile && <button onClick={() => setIsSettingsOpen(false)} className="text-tertiary hover:text-primary"><X size={18} /></button>}
        </div>
      </div>

      <div className="mb-5">
        <label className="text-xs font-semibold text-primary block mb-2.5">{t('pages.resize.resizeMode', 'Resize Mode')}</label>
        <div className="grid grid-cols-3 gap-1 p-1 bg-bg-muted rounded-lg border border-border-default">
          <button onClick={() => setResizeMode('percentage')} className={cn("py-1.5 text-[11px] font-medium rounded-md transition-all", resizeMode === 'percentage' ? "bg-white dark:bg-bg-surface shadow-sm text-blue border border-border-default" : "text-secondary hover:text-primary")}>{t('pages.resize.modePercentage', 'Percentage')}</button>
          <button onClick={() => setResizeMode('exactSize')} className={cn("py-1.5 text-[11px] font-medium rounded-md transition-all", resizeMode === 'exactSize' ? "bg-white dark:bg-bg-surface shadow-sm text-blue border border-border-default" : "text-secondary hover:text-primary")}>{t('pages.resize.modeExactSize', 'Exact Size')}</button>
          <button onClick={() => setResizeMode('longEdge')} className={cn("py-1.5 text-[11px] font-medium rounded-md transition-all", resizeMode === 'longEdge' ? "bg-white dark:bg-bg-surface shadow-sm text-blue border border-border-default" : "text-secondary hover:text-primary")}>{t('pages.resize.modeLongEdge', 'Long Edge')}</button>
          <button onClick={() => setResizeMode('shortEdge')} className={cn("py-1.5 text-[11px] font-medium rounded-md transition-all", resizeMode === 'shortEdge' ? "bg-white dark:bg-bg-surface shadow-sm text-blue border border-border-default" : "text-secondary hover:text-primary")}>{t('pages.resize.modeShortEdge', 'Short Edge')}</button>
          <button onClick={() => setResizeMode('fitInside')} className={cn("py-1.5 text-[11px] font-medium rounded-md transition-all", resizeMode === 'fitInside' ? "bg-white dark:bg-bg-surface shadow-sm text-blue border border-border-default" : "text-secondary hover:text-primary")}>{t('pages.resize.modeFitInside', 'Fit Inside')}</button>
          <button onClick={() => setResizeMode('fill')} className={cn("py-1.5 text-[11px] font-medium rounded-md transition-all", resizeMode === 'fill' ? "bg-white dark:bg-bg-surface shadow-sm text-blue border border-border-default" : "text-secondary hover:text-primary")}>{t('pages.resize.modeFill', 'Fill')}</button>
        </div>
      </div>

      <div className="min-h-[100px] mb-5">
        {resizeMode === 'percentage' && (
          <div className="h-full flex flex-col">
            <div className="flex justify-between items-center mb-2.5">
              <span className="text-xs font-medium text-secondary">{t('pages.resize.scale', 'Scale')}</span>
              <span className="text-sm font-bold text-primary">{percentage}%</span>
            </div>
            <input
              type="range"
              min="1"
              max="400"
              value={percentage}
              onChange={e => setPercentage(Number(e.target.value))}
              className="w-full h-1.5 bg-border-default rounded-full appearance-none outline-none accent-blue mb-3"
            />
            <div className="flex justify-between gap-2 mt-2">
              {[25, 50, 75, 100, 200].map(val => (
                <button key={val} onClick={() => setPercentage(val)} className={cn("flex-1 py-1 text-[10px] rounded-md transition-colors font-medium border", percentage === val ? "bg-blue/10 border-blue text-blue" : "bg-bg-base border-border-default text-secondary hover:border-border-strong")}>
                  {val}%
                </button>
              ))}
            </div>
          </div>
        )}

        {(resizeMode === 'exactSize' || resizeMode === 'fitInside' || resizeMode === 'fill') && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <label className="text-[10px] text-tertiary mb-1 font-bold">{t('pages.resize.width', 'Width')} ({unit})</label>
                <input type="number" value={exactWidth} onChange={e => setExactWidth(Number(e.target.value) || '')} placeholder={t('pages.resize.auto', 'Auto')} className="w-full bg-bg-base border border-border-default rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue" />
              </div>
              <div className="text-tertiary font-bold mt-4">×</div>
              <div className="flex-1">
                <label className="text-[10px] text-tertiary mb-1 font-bold">{t('pages.resize.height', 'Height')} ({unit})</label>
                <input type="number" value={exactHeight} onChange={e => setExactHeight(Number(e.target.value) || '')} placeholder={t('pages.resize.auto', 'Auto')} className="w-full bg-bg-base border border-border-default rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue" />
              </div>
            </div>
            {resizeMode === 'exactSize' && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={keepRatio} onChange={e => setKeepRatio(e.target.checked)} className="rounded-sm text-blue focus:ring-blue" />
                <span className="text-xs text-secondary">{t('pages.resize.keepAspectRatio', 'Keep Aspect Ratio')}</span>
              </label>
            )}
            {resizeMode === 'fitInside' && (
              <span className="text-[10px] text-tertiary">{t('pages.resize.fitInsideDesc', 'Images will be scaled to fit within the box without cropping.')}</span>
            )}
            {resizeMode === 'fill' && (
              <span className="text-[10px] text-tertiary">{t('pages.resize.fillDesc', 'Images will fill the entire box, cropping the center if necessary.')}</span>
            )}
          </div>
        )}

        {(resizeMode === 'longEdge' || resizeMode === 'shortEdge') && (
          <div className="flex flex-col">
            <label className="text-[10px] text-tertiary mb-1 font-bold">{resizeMode === 'longEdge' ? t('pages.resize.longEdge', 'Long Edge') : t('pages.resize.shortEdge', 'Short Edge')} ({unit})</label>
            <input type="number" value={resizeMode === 'longEdge' ? longEdge : shortEdge} onChange={e => resizeMode === 'longEdge' ? setLongEdge(Number(e.target.value) || '') : setShortEdge(Number(e.target.value) || '')} placeholder="e.g. 1920" className="w-full bg-bg-base border border-border-default rounded-lg px-3 py-1.5 text-sm outline-none focus:border-blue" />
          </div>
        )}
      </div>

      <div className="w-full h-px bg-border-default my-4" />

      <div className="flex-1 overflow-y-auto pr-1 space-y-4 mb-4 scrollbar-hide">
        <div>
          <label className="text-xs font-semibold text-primary block mb-2">{t('pages.resize.presetLibrary', 'Preset Library')}</label>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p, i) => (
              <button key={i} onClick={() => applyPreset(p)} className="px-2.5 py-1 text-[10px] bg-bg-muted hover:bg-bg-subtle border border-border-default rounded text-secondary hover:text-primary transition-colors">
                {t(p.key, p.label)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-xs font-semibold text-primary block mb-2">{t('pages.resize.algorithm', 'Algorithm')}</label>
            <select value={algorithm} onChange={e => setAlgorithm(e.target.value as any)} className="w-full bg-bg-base border border-border-default rounded-lg px-2 py-1.5 text-xs text-secondary outline-none focus:border-blue">
              <option value="Pica">Pica (Best)</option>
              <option value="Lanczos">Lanczos</option>
              <option value="Bicubic">Bicubic</option>
              <option value="Bilinear">Bilinear</option>
              <option value="Nearest">Nearest</option>
            </select>
          </div>
          <div className="flex-1">
            <label className="text-xs font-semibold text-primary block mb-2">{t('pages.resize.dpi', 'DPI')}</label>
            <select value={dpi} onChange={e => setDpi(Number(e.target.value))} className="w-full bg-bg-base border border-border-default rounded-lg px-2 py-1.5 text-xs text-secondary outline-none focus:border-blue">
              <option value={72}>72 (Web)</option>
              <option value={150}>150 (Print)</option>
              <option value={300}>300 (High Res)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={preventUpscaling} onChange={e => setPreventUpscaling(e.target.checked)} className="rounded text-blue" />
            <span className="text-xs font-semibold text-primary">{t('pages.resize.preventUpscaling', 'Prevent Upscaling')}</span>
          </label>
        </div>
      </div>

      <div className="mt-auto shrink-0 space-y-2 pt-2">
        <DownloadBar
          items={downloadItems}
          selectedIds={selectedIds}
          prefix="resized"
        />
      </div>
    </div>
  )

  return (
    <div className="flex-1 min-h-0 bg-[#F9FAFB] dark:bg-bg-base flex flex-col theme-transition w-full relative">
      <div className="max-w-[1400px] mx-auto w-full px-1.5 md:px-4 py-1.5 md:py-6 flex-1 flex flex-col md:flex-row gap-1.5 md:gap-4 min-h-0">

        <ImageSourcePanel
          isProcessing={(img) => !results[img.id] || results[img.id].isProcessing}
        />

        <div className="flex-1 flex flex-col min-h-[350px] md:min-h-[600px] min-w-0 md:p-0">
          {(() => {
            if (sourceImages.length === 0) {
              return (
                <div className="flex-1 flex flex-col bg-white dark:bg-bg-surface border border-border-default rounded-xl shadow-sm overflow-hidden min-h-[300px]">
                  <ImageCompareViewer
                    originalUrl={undefined}
                    processedUrl={undefined}
                    originalLabel="Original"
                    originalSize="--"
                    processedLabel="Resized"
                    processedSize="--"
                    className="flex-1 min-h-0"
                  />
                </div>
              )
            }
            const currentImg = sourceImages.find(img => selectedIds.has(img.id)) || sourceImages[0]
            if (!currentImg) return null

            const res = results[currentImg.id]
            const isProcessing = !res || res.isProcessing

            const newW = res?.newWidth || currentImg.width
            const newH = res?.newHeight || currentImg.height
            const origPixels = currentImg.width * currentImg.height
            const newPixels = newW * newH
            const diffPct = origPixels > 0 ? Math.round((1 - newPixels / origPixels) * 100) : 0

            return (
              <div className="flex-1 flex flex-col bg-white dark:bg-bg-surface border border-border-default rounded-xl shadow-sm overflow-hidden relative">
                {isProcessing && (
                  <div className="absolute inset-0 bg-bg-surface/60 backdrop-blur-sm z-20 flex items-center justify-center">
                    <div className="flex items-center gap-2 px-5 py-2.5 bg-bg-surface rounded-full shadow-lg border border-border-default text-sm font-semibold text-primary">
                      <Zap size={16} className="text-blue animate-pulse" /> Resizing...
                    </div>
                  </div>
                )}
                <ImageCompareViewer
                  originalUrl={currentImg.previewUrl}
                  processedUrl={res?.error ? undefined : (res?.url ?? currentImg.previewUrl)}
                  originalLabel={t('pages.resize.original', 'Original')}
                  originalSize={`${currentImg.width}×${currentImg.height} | ${formatSize(currentImg.size)}`}
                  processedLabel={res?.error ? t('pages.resize.error', 'Error') : t('pages.resize.resized', 'Resized')}
                  processedSize={res?.error ? t('pages.resize.sizeTooLarge', 'Resolution too large') : `${res?.newWidth ?? currentImg.width}×${res?.newHeight ?? currentImg.height} ${diffPct > 0 ? `(-${diffPct}%)` : (diffPct < 0 ? `(+${Math.abs(diffPct)}%)` : '')}`}
                  fileName={currentImg.originalName}
                  fileExtension={currentImg.originalName.split('.').pop()}
                  dimensions={`${currentImg.width} × ${currentImg.height}`}
                  fileSize={formatSize(currentImg.size)}
                  isSelected={selectedIds.has(currentImg.id)}
                  className="flex-1 min-h-0"
                />
              </div>
            )
          })()}
        </div>

        <div className="md:hidden pb-0.5">
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="w-full bg-white dark:bg-bg-surface border border-border-default rounded-xl shadow-sm p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="bg-bg-muted p-2 rounded-lg">
                <Settings2 size={16} className="text-primary" />
              </div>
              <div className="flex flex-col items-start">
                <span className="text-sm font-semibold text-primary">Resize Settings</span>
                <span className="text-[11px] text-secondary mt-0.5">
                  Mode: {resizeMode} • Alg: {algorithm}
                </span>
              </div>
            </div>
            <ChevronRight size={16} className="text-tertiary" />
          </button>
        </div>

        <div className="hidden md:flex w-[340px] shrink-0 flex-col gap-0 px-4 md:px-0 pb-4 md:pb-0">
          {renderSettingsPanel(false)}
        </div>

        {isSettingsOpen && (
          <div className="md:hidden fixed inset-0 z-[100] flex flex-col justify-end bg-black/40 backdrop-blur-sm transition-opacity" onClick={() => setIsSettingsOpen(false)}>
            <div className="w-full max-h-[85vh] overflow-y-auto animate-in slide-in-from-bottom-full duration-200 rounded-t-2xl" onClick={e => e.stopPropagation()}>
              {renderSettingsPanel(true)}
            </div>
          </div>
        )}
      </div>

      <PipelineBar
        currentToolId="resize"
        currentToolParams={resizeMode === 'percentage' ? t('pages.compress.pipeline.resizeDesc', { scale: percentage }) : resizeMode === 'exactSize' ? `${exactWidth || 'Auto'}×${exactHeight || 'Auto'}` : `${algorithm} (DPI ${dpi})`}
        onAddTool={(nextTool) => {
          if (activeNodeIndex === null) {
            addToolToSelected({
              toolId: 'resize',
              toolName: 'pages.compress.pipeline.toolResize',
              path: '/resize-image',
              params: { resizeMode, percentage, exactWidth, exactHeight, algorithm, dpi, preventUpscaling, keepRatio, longEdge, shortEdge, unit },
              description: resizeMode === 'percentage'
                ? { key: 'pages.compress.pipeline.resizeDesc', params: { scale: percentage } }
                : { key: 'pages.compress.pipeline.resizeCustom' }
            })

            // Immediately save the preview results to the newly created node
            const newNodeIndex = images[0]?.workflow.length || 0
            sourceImages.forEach(img => {
              const res = results[img.id]
              if (res && res.file && !res.isProcessing) {
                setToolResult(img.id, newNodeIndex, res.file, res.newWidth, res.newHeight)
              }
            })
          }

          addToolToSelected({
            toolId: nextTool.id,
            toolName: nextTool.nameKey,
            path: nextTool.path,
            params: {}
          })

          setActiveNodeIndex(images[0]?.workflow.length || 0)
          navigate(nextTool.path)
        }}
      />
    </div>
  )
}
