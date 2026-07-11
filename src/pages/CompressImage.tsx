import React, { useState, useEffect, useMemo } from "react"
import { useTranslation } from "react-i18next"
import { usePipelineStore } from "@/store/pipelineStore"
import { Settings2, Zap, RotateCcw, X, ChevronRight } from "lucide-react"
import { ImageCompareViewer } from "@/components/ImageCompareViewer"
import { ImageSourcePanel } from "@/components/ImageSourcePanel"
import { PipelineBar } from "@/components/PipelineBar"
import { DownloadBar } from "@/components/DownloadBar"
import { cn } from "@/utils"
import imageCompression from "browser-image-compression"
import { useNavigate } from "react-router-dom"

export default function CompressImage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { images, selectedIds, activeNodeIndex, updateToolParamsForSelected, setToolResult, addToolToSelected, setActiveNodeIndex } = usePipelineStore()

  // Determine input images based on workflow
  const sourceImages = useMemo(() => {
    return images.map(img => {
      let file = img.file
      let previewUrl = img.previewUrl
      let size = img.size
      let width = img.width
      let height = img.height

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
  const [mode, setMode] = useState<'quality' | 'targetSize' | 'smart'>('quality')
  const [quality, setQuality] = useState<number>(88)
  const [targetSize, setTargetSize] = useState<number | null>(null)
  const [outputFormat, setOutputFormat] = useState('Auto (Recommended)')
  const [resizeMode, setResizeMode] = useState('Keep Original Size')
  const [customWidth, setCustomWidth] = useState<number | ''>('')
  const [customHeight, setCustomHeight] = useState<number | ''>('')

  // Restore config from store if we are editing an existing node
  const lastActiveNodeRef = React.useRef<number | null>(null)
  useEffect(() => {
    if (activeNodeIndex !== null && activeNodeIndex !== lastActiveNodeRef.current) {
      lastActiveNodeRef.current = activeNodeIndex
      // Find the first selected image's node to populate UI
      const firstSelected = images.find(img => selectedIds.has(img.id))
      const node = firstSelected?.workflow[activeNodeIndex]
      if (node && node.toolId === 'compress' && node.params) {
        const c = node.params
        if (c.mode) setMode(c.mode)
        if (c.quality) setQuality(c.quality)
        if (c.targetSize !== undefined) setTargetSize(c.targetSize)
        if (c.outputFormat) setOutputFormat(c.outputFormat)
        if (c.resizeMode) setResizeMode(c.resizeMode)
        if (c.customWidth !== undefined) setCustomWidth(c.customWidth)
        if (c.customHeight !== undefined) setCustomHeight(c.customHeight)
      }
    } else if (activeNodeIndex === null) {
      lastActiveNodeRef.current = null
    }
  }, [activeNodeIndex, images, selectedIds])

  // Sync params to store if editing
  useEffect(() => {
    if (activeNodeIndex !== null) {
      updateToolParamsForSelected('compress', {
        mode, quality, targetSize, outputFormat, resizeMode, customWidth, customHeight
      }, { key: 'pages.compress.pipeline.compressDesc', params: { quality } })
    }
  }, [mode, quality, targetSize, outputFormat, resizeMode, customWidth, customHeight, activeNodeIndex, updateToolParamsForSelected])


  // Results State
  const [results, setResults] = useState<Record<string, { file: File, url: string, isCompressing: boolean, newWidth?: number, newHeight?: number }>>({})
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  const sourceImagesKey = useMemo(() => sourceImages.map(i => i.id + '-' + i.size).join(','), [sourceImages])

  useEffect(() => {
    let active = true
    const currentIndex = activeNodeIndex

    // Check if the current node is actually a compress node
    const firstSelected = images.find(img => selectedIds.has(img.id))
    const node = currentIndex !== null ? firstSelected?.workflow[currentIndex] : null
    if (currentIndex !== null && node?.toolId !== 'compress') return

    // 并发队列
    const CONCURRENCY = 3

    const compressOne = async (img: typeof sourceImages[0]) => {
      setResults(prev => ({ ...prev, [img.id]: { ...prev[img.id], isCompressing: true } }))
      try {
        let fileType = img.type
        if (outputFormat === 'JPEG') fileType = 'image/jpeg'
        else if (outputFormat === 'PNG') fileType = 'image/png'
        else if (outputFormat === 'WebP') fileType = 'image/webp'
        else if (outputFormat === 'Auto (Recommended)') {
          if (img.type !== 'image/gif' && img.type !== 'image/svg+xml') fileType = 'image/webp'
        }

        let maxWidthOrHeight = 4096
        if (resizeMode === '50% Downscale') maxWidthOrHeight = Math.max(img.width || 0, img.height || 0) * 0.5
        else if (resizeMode === '2x Upscale') maxWidthOrHeight = Math.max(img.width || 0, img.height || 0) * 2
        else if (resizeMode === 'Custom…' && (customWidth || customHeight)) {
          maxWidthOrHeight = Math.max(Number(customWidth) || img.width || 0, Number(customHeight) || img.height || 0)
        }

        let smartQuality = 0.82
        if (mode === 'smart') {
          const sizeMB = img.size / 1024 / 1024
          if (sizeMB < 0.2) smartQuality = 0.92
          else if (sizeMB < 1) smartQuality = 0.85
          else if (sizeMB < 5) smartQuality = 0.78
          else smartQuality = 0.70
        }

        const options = {
          maxSizeMB: mode === 'targetSize' && targetSize ? targetSize / 1024 : undefined,
          maxWidthOrHeight,
          useWebWorker: true,
          initialQuality: mode === 'quality' ? quality / 100 : smartQuality,
          fileType,
          preserveExif: false,
        }

        const compressedFile = await imageCompression(img.file, options as any)
        const newUrl = URL.createObjectURL(compressedFile)

        let newW = img.width
        let newH = img.height
        try {
          const bmp = await createImageBitmap(compressedFile)
          newW = bmp.width
          newH = bmp.height
          bmp.close()
        } catch (err) {
          // Fallback if createImageBitmap fails
        }

        if (!active) return

        setResults(prev => {
          if (prev[img.id]?.url) URL.revokeObjectURL(prev[img.id].url)
          return {
            ...prev,
            [img.id]: {
              file: compressedFile,
              url: newUrl,
              newWidth: newW,
              newHeight: newH,
              isCompressing: false
            }
          }
        })

        // IF editing an active node, save result back to store
        if (currentIndex !== null) {
          setToolResult(img.id, currentIndex, compressedFile, newW, newH)
        }

      } catch (e) {
        if (!active) return
        console.error('Compression failed', e)
        setResults(prev => ({ ...prev, [img.id]: { ...prev[img.id], isCompressing: false } }))
      }
    }

    let index = 0
    const runNext = (): Promise<void> => {
      if (index >= sourceImages.length) return Promise.resolve()
      const img = sourceImages[index++]
      return compressOne(img).then(runNext)
    }
    const workers = Array.from({ length: Math.min(CONCURRENCY, sourceImages.length) }, runNext)
    Promise.all(workers)

    return () => { active = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceImagesKey, quality, targetSize, mode, outputFormat, resizeMode, activeNodeIndex, setToolResult])

  useEffect(() => {
    return () => {
      setResults(prev => {
        Object.values(prev).forEach(r => { if (r?.url) URL.revokeObjectURL(r.url) })
        return {}
      })
    }
  }, [])

  const handleReset = () => {
    setMode('quality')
    setQuality(88)
    setTargetSize(null)
    setOutputFormat('Auto (Recommended)')
    setResizeMode('Keep Original Size')
    setCustomWidth('')
    setCustomHeight('')
  }

  const downloadItems = useMemo(() =>
    sourceImages
      .filter(img => results[img.id]?.file)
      .map(img => ({ id: img.id, originalName: img.originalName, file: results[img.id].file! })),
    [sourceImages, results]
  )

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const renderSettingsPanel = (isMobile: boolean = false) => (
    <div className={cn(
      "bg-white dark:bg-bg-surface flex flex-col h-full overflow-y-auto custom-scrollbar",
      isMobile ? "rounded-t-2xl p-5 pb-8 relative" : "border border-border-default rounded-xl shadow-sm p-4 md:p-5"
    )}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-primary font-semibold text-sm">
          <Settings2 size={16} className="text-blue" /> {t('pages.compress.compressionSettings')}
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleReset} className="text-[11px] text-secondary hover:text-primary flex items-center gap-1"><RotateCcw size={12} /> {t('pages.compress.reset')}</button>
          {isMobile && <button onClick={() => setIsSettingsOpen(false)} className="text-tertiary hover:text-primary"><X size={18} /></button>}
        </div>
      </div>

      <div className="mb-5">
        <label className="text-xs font-semibold text-primary block mb-2.5">{t('pages.compress.compressionMode')}</label>
        <div className="flex items-center p-1 bg-bg-muted rounded-lg border border-border-default">
          <button onClick={() => setMode('quality')} className={cn("flex-1 py-1.5 text-[11px] font-medium rounded-md transition-all", mode === 'quality' ? "bg-white dark:bg-bg-surface shadow-sm text-blue border border-border-default" : "text-secondary hover:text-primary")}>{t('pages.compress.modeQuality')}</button>
          <button onClick={() => setMode('targetSize')} className={cn("flex-1 py-1.5 text-[11px] font-medium rounded-md transition-all", mode === 'targetSize' ? "bg-white dark:bg-bg-surface shadow-sm text-blue border border-border-default" : "text-secondary hover:text-primary")}>{t('pages.compress.modeTargetSize')}</button>
          <button onClick={() => setMode('smart')} className={cn("flex-1 py-1.5 text-[11px] font-medium rounded-md transition-all flex justify-center items-center gap-1", mode === 'smart' ? "bg-white dark:bg-bg-surface shadow-sm text-blue border border-border-default" : "text-secondary hover:text-primary")}>{t('pages.compress.modeSmart')} <Zap size={10} /></button>
        </div>
      </div>

      <div className="h-[64px] mb-5">
        {mode === 'quality' && (
          <div className="h-full flex flex-col justify-center">
            <div className="flex justify-between items-center mb-2.5">
              <label className="text-xs font-semibold text-primary">{t('pages.compress.exactQuality')}</label>
            </div>
            <div className="flex items-center gap-4">
              <input type="range" min="1" max="100" value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="flex-1 accent-blue h-1.5 bg-border-default rounded-full appearance-none outline-none" />
              <span className="text-[11px] font-bold text-blue bg-blue-muted px-1.5 py-0.5 rounded-md">{quality}%</span>
            </div>
          </div>
        )}

        {mode === 'targetSize' && (
          <div className="h-full flex flex-col justify-center">
            <label className="text-xs font-semibold text-primary block mb-2.5">{t('pages.compress.targetSizeLabel')}</label>
            <input
              type="number"
              value={targetSize || ''}
              onChange={(e) => setTargetSize(Number(e.target.value))}
              placeholder={t('pages.compress.targetSizePlaceholder')}
              className="w-full text-xs p-2 bg-white dark:bg-bg-surface border border-border-default rounded-lg text-primary focus:outline-none focus:ring-1 focus:ring-blue"
            />
            <p className="text-[10px] text-secondary mt-1.5 leading-tight">{t('pages.compress.targetSizeHint')}</p>
          </div>
        )}

        {mode === 'smart' && (
          <div className="h-full flex items-center justify-center border border-dashed border-border-default rounded-lg bg-bg-subtle/50">
            <span className="text-xs text-secondary flex items-center gap-1.5"><Zap size={13} className="text-blue" /> {t('pages.compress.aiOptimal')}</span>
          </div>
        )}
      </div>

      <div className="space-y-4 mb-5">
        <div>
          <label className="text-xs font-semibold text-primary block mb-2">{t('pages.compress.outputFormat')}</label>
          <select value={outputFormat} onChange={e => setOutputFormat(e.target.value)} className="w-full text-xs p-2 bg-white dark:bg-bg-surface border border-border-default rounded-lg text-primary focus:outline-none focus:ring-1 focus:ring-blue">
            <option value="Auto (Recommended)">{t('pages.compress.formatAuto')}</option>
            <option value="JPEG">JPEG</option>
            <option value="PNG">PNG</option>
            <option value="WebP">WebP</option>
          </select>
          <p className="text-[10px] text-secondary mt-1.5 leading-tight">{t('pages.compress.autoFormatDesc')}</p>
        </div>

      </div>

      <div className="mb-2">
        <label className="text-xs font-semibold text-primary block mb-2">{t('pages.compress.resizeWhileCompressing')}</label>
        <select value={resizeMode} onChange={e => setResizeMode(e.target.value)} className="w-full text-xs p-2 bg-white dark:bg-bg-surface border border-border-default rounded-lg text-primary focus:outline-none focus:ring-1 focus:ring-blue">
          <option value="Keep Original Size">{t('pages.compress.keepOriginalSize')}</option>
          <option value="2x Upscale">{t('pages.compress.upscale2x')}</option>
          <option value="50% Downscale">{t('pages.compress.downscale50')}</option>
          <option value="Custom…">{t('pages.compress.custom')}</option>
        </select>
        {resizeMode === 'Custom…' && (
          <div className="flex items-center gap-2 mt-2">
            <div className="flex-1">
              <label className="text-[10px] text-tertiary mb-1 block font-bold">{t('pages.compress.customWidth', 'W (px)')}</label>
              <input type="number" value={customWidth} onChange={e => setCustomWidth(e.target.value ? Number(e.target.value) : '')} placeholder="e.g. 1920" className="w-full text-xs p-2 bg-white dark:bg-bg-surface border border-border-default rounded-lg text-primary focus:outline-none focus:ring-1 focus:ring-blue" />
            </div>
            <span className="text-tertiary font-bold mt-4">×</span>
            <div className="flex-1">
              <label className="text-[10px] text-tertiary mb-1 block font-bold">{t('pages.compress.customHeight', 'H (px)')}</label>
              <input type="number" value={customHeight} onChange={e => setCustomHeight(e.target.value ? Number(e.target.value) : '')} placeholder="e.g. 1080" className="w-full text-xs p-2 bg-white dark:bg-bg-surface border border-border-default rounded-lg text-primary focus:outline-none focus:ring-1 focus:ring-blue" />
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 mt-auto pt-5">
        <DownloadBar
          items={downloadItems}
          selectedIds={selectedIds}
          prefix="compressed"
        />
      </div>
    </div>
  )

  return (
    <div className="flex-1 min-h-0 overflow-hidden bg-bg-base flex flex-col theme-transition w-full">
      <div className="w-full px-1.5 md:px-4 py-1.5 md:py-4 flex-1 flex flex-col lg:flex-row gap-1.5 md:gap-4 min-h-0 overflow-y-auto lg:overflow-hidden">

        <ImageSourcePanel
          className="!w-full lg:!w-[240px] lg:!flex-none"
          isProcessing={(img) => {
            const res = results[img.id]
            return !res || res.isCompressing
          }}
        />

        <div className="flex-1 flex flex-col min-h-[250px] md:min-h-[350px] min-w-0 md:p-0">
          {sourceImages.length > 0 ? (() => {
            const previewId = selectedIds.size > 0 ? Array.from(selectedIds)[0] : sourceImages[0].id;
            const img = sourceImages.find(i => i.id === previewId) || sourceImages[0];
            const res = results[img.id]
            const compressedSize = res?.file ? formatSize(res.file.size) : '…'
            const savingPct = res?.file ? Math.max(0, Math.round(((img.size - res.file.size) / img.size) * 100)) : 0

            let processedSizeLabel = `${compressedSize} (${savingPct}%)`
            if (res?.newWidth && res?.newHeight && (res.newWidth !== img.width || res.newHeight !== img.height)) {
              processedSizeLabel = `${res.newWidth}×${res.newHeight} | ${processedSizeLabel}`
            }

            return (
              <div className="bg-white dark:bg-bg-surface border border-border-default rounded-xl shadow-sm flex flex-col flex-1 overflow-hidden min-h-[300px]">
                <ImageCompareViewer
                  originalUrl={img.previewUrl}
                  processedUrl={res?.url ?? img.previewUrl}
                  originalLabel={t('pages.compress.original')}
                  originalSize={`${img.width}×${img.height} | ${formatSize(img.size)}`}
                  processedLabel={t('pages.compress.compressed')}
                  processedSize={processedSizeLabel}
                  fileName={img.originalName}
                  fileExtension={img.originalName.split('.').pop()}
                  dimensions={`${img.width} × ${img.height}`}
                  fileSize={formatSize(img.size)}
                  isSelected={selectedIds.has(img.id)}
                  className="flex-1 min-h-0"
                />
              </div>
            )
          })() : (
            <div className="flex-1 flex flex-col bg-white dark:bg-bg-surface border border-border-default rounded-xl shadow-sm overflow-hidden min-h-[300px]">
              <ImageCompareViewer
                originalUrl={undefined}
                processedUrl={undefined}
                originalLabel={t('pages.compress.original')}
                originalSize="--"
                processedLabel={t('pages.compress.compressed')}
                processedSize="--"
                className="flex-1 min-h-0"
              />
            </div>
          )}
        </div>

        <div className="lg:hidden pb-0.5">
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="w-full bg-white dark:bg-bg-surface border border-border-default rounded-xl shadow-sm p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="bg-bg-muted p-2 rounded-lg">
                <Settings2 size={16} className="text-primary" />
              </div>
              <div className="flex flex-col items-start">
                <span className="text-sm font-semibold text-primary">{t('pages.compress.compressionSettings')}</span>
                <span className="text-[11px] text-secondary mt-0.5">
                  {mode === 'quality' ? t('pages.compress.pipeline.compressDesc', { quality }) : mode === 'targetSize' ? `Max ${targetSize}KB` : t('pages.compress.modeSmart')} • {outputFormat === 'Auto (Recommended)' ? 'Auto' : outputFormat}
                </span>
              </div>
            </div>
            <ChevronRight size={16} className="text-tertiary" />
          </button>
        </div>

        <div className="hidden lg:flex lg:w-[300px] shrink-0 flex-col gap-0 px-4 lg:px-0 pb-4 lg:pb-0">
          {renderSettingsPanel(false)}
        </div>

        {isSettingsOpen && (
          <div
            className="lg:hidden fixed inset-0 z-[100] flex flex-col justify-end bg-black/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsSettingsOpen(false)}
          >
            <div
              className="w-full max-h-[85vh] overflow-y-auto animate-in slide-in-from-bottom-full duration-200 rounded-t-2xl"
              onClick={e => e.stopPropagation()}
            >
              {renderSettingsPanel(true)}
            </div>
          </div>
        )}
      </div>

      <PipelineBar
        currentToolId="compress"
        currentToolParams={t('pages.compress.pipeline.compressDesc', { quality })}
        onAddTool={(nextTool) => {
          // If activeNodeIndex is null (implicit run on home page), push a compress node first!
          if (activeNodeIndex === null) {
            addToolToSelected({
              toolId: 'compress',
              toolName: 'pages.compress.pipeline.toolCompress',
              path: '/compress-image',
              params: { mode, quality, targetSize, outputFormat, resizeMode, customWidth, customHeight },
              description: { key: 'pages.compress.pipeline.compressDesc', params: { quality } }
            })

            // Immediately save the preview results to the newly created node
            const newNodeIndex = images[0]?.workflow.length || 0
            sourceImages.forEach(img => {
              const res = results[img.id]
              if (res && res.file && !res.isCompressing) {
                setToolResult(img.id, newNodeIndex, res.file, res.newWidth, res.newHeight)
              }
            })
          }

          // Now add the requested next tool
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
