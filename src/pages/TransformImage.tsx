import { useState, useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { usePipelineStore } from '@/store/pipelineStore'
import { ImageSourcePanel } from '@/components/ImageSourcePanel'
import { PipelineBar } from '@/components/PipelineBar'
import ReactCrop, { type Crop } from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import { Scissors, RefreshCw, FlipHorizontal, FlipVertical, Crop as CropIcon } from 'lucide-react'
import { cn } from '@/utils'
import * as Tabs from '@radix-ui/react-tabs'

const getTransformedImage = async (
  file: File, 
  rotate: number, 
  flipH: boolean, 
  flipV: boolean
): Promise<{ blobUrl: string, width: number, height: number }> => {
  return new Promise((resolve) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      if (rotate === 0 && !flipH && !flipV) {
        resolve({ blobUrl: url, width: img.width, height: img.height })
        return
      }
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')!
      
      const angleRad = (rotate * Math.PI) / 180
      const sin = Math.abs(Math.sin(angleRad))
      const cos = Math.abs(Math.cos(angleRad))
      
      const newWidth = img.width * cos + img.height * sin
      const newHeight = img.width * sin + img.height * cos
      
      canvas.width = newWidth
      canvas.height = newHeight
      
      ctx.translate(newWidth / 2, newHeight / 2)
      ctx.rotate(angleRad)
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1)
      
      ctx.drawImage(img, -img.width / 2, -img.height / 2)
      
      canvas.toBlob((blob) => {
        resolve({
          blobUrl: URL.createObjectURL(blob!),
          width: newWidth,
          height: newHeight
        })
      }, file.type || 'image/png', 1)
    }
    img.src = url
  })
}

const applyAllTransforms = async (file: File, config: any): Promise<File> => {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const angleRad = (config.rotate * Math.PI) / 180
      const sin = Math.abs(Math.sin(angleRad))
      const cos = Math.abs(Math.cos(angleRad))
      
      const rotWidth = img.width * cos + img.height * sin
      const rotHeight = img.width * sin + img.height * cos
      
      let cX = 0, cY = 0, cW = rotWidth, cH = rotHeight
      if (config.crop && config.crop.width > 0 && config.crop.height > 0) {
         cX = (config.crop.x / 100) * rotWidth
         cY = (config.crop.y / 100) * rotHeight
         cW = (config.crop.width / 100) * rotWidth
         cH = (config.crop.height / 100) * rotHeight
      }
      
      const finalWidth = config.canvasWidth ? Number(config.canvasWidth) : cW
      const finalHeight = config.canvasHeight ? Number(config.canvasHeight) : cH
      
      const canvas = document.createElement('canvas')
      canvas.width = finalWidth
      canvas.height = finalHeight
      const ctx = canvas.getContext('2d')!
      
      if (config.canvasBg !== 'transparent') {
        ctx.fillStyle = config.canvasBg
        ctx.fillRect(0, 0, finalWidth, finalHeight)
      }
      
      let destX = 0, destY = 0
      if (config.canvasPos === 'center') { destX = (finalWidth - cW)/2; destY = (finalHeight - cH)/2 }
      else if (config.canvasPos === 'top') { destX = (finalWidth - cW)/2; destY = 0 }
      else if (config.canvasPos === 'bottom') { destX = (finalWidth - cW)/2; destY = finalHeight - cH }
      else if (config.canvasPos === 'left') { destX = 0; destY = (finalHeight - cH)/2 }
      else if (config.canvasPos === 'right') { destX = finalWidth - cW; destY = (finalHeight - cH)/2 }
      else if (config.canvasPos === 'top-left') { destX = 0; destY = 0 }
      else if (config.canvasPos === 'top-right') { destX = finalWidth - cW; destY = 0 }
      else if (config.canvasPos === 'bottom-left') { destX = 0; destY = finalHeight - cH }
      else if (config.canvasPos === 'bottom-right') { destX = finalWidth - cW; destY = finalHeight - cH }
      
      const intCanvas = document.createElement('canvas')
      intCanvas.width = rotWidth
      intCanvas.height = rotHeight
      const intCtx = intCanvas.getContext('2d')!
      intCtx.translate(rotWidth / 2, rotHeight / 2)
      intCtx.rotate(angleRad)
      intCtx.scale(config.flipH ? -1 : 1, config.flipV ? -1 : 1)
      intCtx.drawImage(img, -img.width / 2, -img.height / 2)
      
      ctx.drawImage(intCanvas, cX, cY, cW, cH, destX, destY, cW, cH)
      
      canvas.toBlob((blob) => {
        resolve(new File([blob!], file.name, { type: file.type || 'image/png' }))
      }, file.type || 'image/png', 1)
    }
    img.src = URL.createObjectURL(file)
  })
}

export default function TransformImage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  
  const { images, selectedIds, activeNodeIndex, updateToolParamsForSelected, setToolResult, addToolToSelected } = usePipelineStore()
  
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
        }
      }
      return { ...img, file, previewUrl, size, width, height }
    })
  }, [images, activeNodeIndex])

  const previewId = selectedIds.size > 0 ? Array.from(selectedIds)[0] : sourceImages[0]?.id
  const activeImage = useMemo(() => sourceImages.find(img => img.id === previewId) || sourceImages[0], [sourceImages, previewId])

  const [rotate, setRotate] = useState(0)
  const [flipH, setFlipH] = useState(false)
  const [flipV, setFlipV] = useState(false)
  const [crop, setCrop] = useState<Crop>()
  const [aspect, setAspect] = useState<number | undefined>(undefined)
  const [canvasWidth, setCanvasWidth] = useState<number | ''>('')
  const [canvasHeight, setCanvasHeight] = useState<number | ''>('')
  const [canvasBg, setCanvasBg] = useState('transparent')
  const [canvasPos, setCanvasPos] = useState('center')

  // Restore config if editing
  useEffect(() => {
    if (activeNodeIndex !== null) {
      const firstSelected = images.find(img => selectedIds.has(img.id))
      const node = firstSelected?.workflow[activeNodeIndex]
      if (node && node.toolId === 'transform' && node.params) {
        const c = node.params
        setRotate(c.rotate || 0)
        setFlipH(c.flipH || false)
        setFlipV(c.flipV || false)
        setCrop(c.crop)
        setAspect(c.aspect)
        setCanvasWidth(c.canvasWidth || '')
        setCanvasHeight(c.canvasHeight || '')
        setCanvasBg(c.canvasBg || 'transparent')
        setCanvasPos(c.canvasPos || 'center')
      }
    } else {
      resetAll()
    }
  }, [activeNodeIndex, images, selectedIds])

  // Sync params to store if editing
  useEffect(() => {
    if (activeNodeIndex !== null) {
      updateToolParamsForSelected('transform', {
        rotate, flipH, flipV, crop, aspect, canvasWidth, canvasHeight, canvasBg, canvasPos
      }, { key: 'pages.compress.pipeline.toolTransform' })
    }
  }, [rotate, flipH, flipV, crop, aspect, canvasWidth, canvasHeight, canvasBg, canvasPos, activeNodeIndex, updateToolParamsForSelected])

  // Process all selected images in background and set results
  useEffect(() => {
    if (activeNodeIndex !== null) {
      const processImages = async () => {
        const config = { rotate, flipH, flipV, crop, aspect, canvasWidth, canvasHeight, canvasBg, canvasPos }
        for (const img of sourceImages) {
          if (selectedIds.has(img.id)) {
            try {
              const resFile = await applyAllTransforms(img.file, config)
              setToolResult(img.id, activeNodeIndex, resFile)
            } catch (e) {
              console.error('Transform failed for img', img.id, e)
            }
          }
        }
      }
      // Debounce slightly to avoid aggressive processing on every crop change
      const timer = setTimeout(() => {
        processImages()
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [rotate, flipH, flipV, crop, aspect, canvasWidth, canvasHeight, canvasBg, canvasPos, activeNodeIndex, sourceImages, selectedIds, setToolResult])


  const resetAll = () => {
    setRotate(0)
    setFlipH(false)
    setFlipV(false)
    setCrop(undefined)
    setAspect(undefined)
    setCanvasWidth('')
    setCanvasHeight('')
    setCanvasBg('transparent')
    setCanvasPos('center')
  }


  
  const [interBlobUrl, setInterBlobUrl] = useState<string>('')
  const [isProcessing, setIsProcessing] = useState(false)
  
  useEffect(() => {
    if (!activeImage) return
    let isCancelled = false
    const run = async () => {
      const { blobUrl } = await getTransformedImage(activeImage.file, rotate, flipH, flipV)
      if (!isCancelled) {
        setInterBlobUrl(blobUrl)
      }
    }
    run()
    return () => { isCancelled = true }
  }, [activeImage, rotate, flipH, flipV])

  const renderSettingsPanel = () => {
    return (
      <div className="flex flex-col bg-white dark:bg-bg-surface border border-border-default rounded-xl overflow-hidden h-full">
        <div className="px-4 py-3 border-b border-border-default flex items-center justify-between bg-bg-muted/30">
           <h2 className="text-sm font-bold text-primary flex items-center gap-2"><Scissors size={16}/> {t('pages.compress.pipeline.toolTransform', '图片变换')}</h2>
           <button onClick={resetAll} className="text-xs text-secondary hover:text-blue flex items-center gap-1"><RefreshCw size={12}/> {t('pages.compress.reset', '重置')}</button>
        </div>
        
        <Tabs.Root defaultValue="crop" className="flex flex-col flex-1 min-h-0">
          <Tabs.List className="flex border-b border-border-default shrink-0">
            <Tabs.Trigger value="crop" className="flex-1 py-2.5 text-xs font-medium text-secondary data-[state=active]:text-blue data-[state=active]:border-b-2 data-[state=active]:border-blue hover:bg-bg-muted transition-colors">{t('pages.transform.tabCrop', '裁剪')}</Tabs.Trigger>
            <Tabs.Trigger value="rotate" className="flex-1 py-2.5 text-xs font-medium text-secondary data-[state=active]:text-blue data-[state=active]:border-b-2 data-[state=active]:border-blue hover:bg-bg-muted transition-colors">{t('pages.transform.tabRotate', '旋转')}</Tabs.Trigger>
            <Tabs.Trigger value="flip" className="flex-1 py-2.5 text-xs font-medium text-secondary data-[state=active]:text-blue data-[state=active]:border-b-2 data-[state=active]:border-blue hover:bg-bg-muted transition-colors">{t('pages.transform.tabFlip', '翻转')}</Tabs.Trigger>
            <Tabs.Trigger value="canvas" className="flex-1 py-2.5 text-xs font-medium text-secondary data-[state=active]:text-blue data-[state=active]:border-b-2 data-[state=active]:border-blue hover:bg-bg-muted transition-colors">{t('pages.transform.tabCanvas', '画布')}</Tabs.Trigger>
          </Tabs.List>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide">
            <Tabs.Content value="crop" className="space-y-4 outline-none">
              <div className="space-y-2">
                 <label className="text-xs font-semibold text-primary">{t('pages.transform.cropRatio', '裁剪比例')}</label>
                 <div className="grid grid-cols-3 gap-2">
                   <button onClick={() => setAspect(undefined)} className={cn("py-2 text-xs border rounded-lg transition-colors", !aspect ? "border-blue text-blue bg-blue/5" : "border-border-strong text-secondary hover:bg-bg-muted")}>{t('pages.transform.cropFree', '自由')}</button>
                   <button onClick={() => setAspect(1)} className={cn("py-2 text-xs border rounded-lg transition-colors", aspect===1 ? "border-blue text-blue bg-blue/5" : "border-border-strong text-secondary hover:bg-bg-muted")}>1:1</button>
                   <button onClick={() => setAspect(4/3)} className={cn("py-2 text-xs border rounded-lg transition-colors", aspect===4/3 ? "border-blue text-blue bg-blue/5" : "border-border-strong text-secondary hover:bg-bg-muted")}>4:3</button>
                   <button onClick={() => setAspect(16/9)} className={cn("py-2 text-xs border rounded-lg transition-colors", aspect===16/9 ? "border-blue text-blue bg-blue/5" : "border-border-strong text-secondary hover:bg-bg-muted")}>16:9</button>
                   <button onClick={() => setAspect(9/16)} className={cn("py-2 text-xs border rounded-lg transition-colors", aspect===9/16 ? "border-blue text-blue bg-blue/5" : "border-border-strong text-secondary hover:bg-bg-muted")}>9:16</button>
                   <button onClick={() => setAspect(2/3)} className={cn("py-2 text-xs border rounded-lg transition-colors", aspect===2/3 ? "border-blue text-blue bg-blue/5" : "border-border-strong text-secondary hover:bg-bg-muted")}>2:3</button>
                 </div>
              </div>
            </Tabs.Content>
            
            <Tabs.Content value="rotate" className="space-y-4 outline-none">
              <div className="space-y-2">
                 <label className="text-xs font-semibold text-primary">{t('pages.transform.quickRotate', '快捷旋转')}</label>
                 <div className="grid grid-cols-2 gap-2">
                   <button onClick={() => setRotate(r => r - 90)} className="py-2.5 text-xs border border-border-strong rounded-lg hover:bg-bg-muted text-secondary transition-colors">{t('pages.transform.rotateLeft90', '↺ 左 90°')}</button>
                   <button onClick={() => setRotate(r => r + 90)} className="py-2.5 text-xs border border-border-strong rounded-lg hover:bg-bg-muted text-secondary transition-colors">{t('pages.transform.rotateRight90', '↻ 右 90°')}</button>
                   <button onClick={() => setRotate(r => r + 180)} className="py-2.5 text-xs border border-border-strong rounded-lg hover:bg-bg-muted text-secondary transition-colors">{t('pages.transform.rotate180', '↻ 180°')}</button>
                   <button onClick={() => setRotate(0)} className="py-2.5 text-xs border border-border-strong rounded-lg hover:bg-bg-muted text-secondary transition-colors">{t('pages.transform.clearRotation', '清空旋转')}</button>
                 </div>
              </div>
              <div className="space-y-2 pt-4">
                 <div className="flex justify-between items-center">
                   <label className="text-xs font-semibold text-primary">{t('pages.transform.customAngle', '自定义角度')}</label>
                   <span className="text-xs font-mono text-blue bg-blue/10 px-2 py-0.5 rounded">{rotate}°</span>
                 </div>
                 <input type="range" min="-180" max="180" value={rotate} onChange={e => setRotate(Number(e.target.value))} className="w-full accent-blue" />
              </div>
            </Tabs.Content>
            
            <Tabs.Content value="flip" className="space-y-4 outline-none">
               <div className="grid grid-cols-2 gap-2">
                 <button onClick={() => setFlipH(!flipH)} className={cn("py-4 text-xs border rounded-lg transition-colors flex flex-col items-center gap-2", flipH ? "border-blue text-blue bg-blue/5" : "border-border-strong text-secondary hover:bg-bg-muted")}><FlipHorizontal size={20}/> {t('pages.transform.flipHorizontal', '水平翻转')}</button>
                 <button onClick={() => setFlipV(!flipV)} className={cn("py-4 text-xs border rounded-lg transition-colors flex flex-col items-center gap-2", flipV ? "border-blue text-blue bg-blue/5" : "border-border-strong text-secondary hover:bg-bg-muted")}><FlipVertical size={20}/> {t('pages.transform.flipVertical', '垂直翻转')}</button>
               </div>
            </Tabs.Content>
            
            <Tabs.Content value="canvas" className="space-y-4 outline-none">
               <div className="space-y-2">
                 <label className="text-xs font-semibold text-primary">{t('pages.transform.canvasSize', '画布尺寸')}</label>
                 <div className="grid grid-cols-2 gap-2">
                   <div>
                     <label className="text-[10px] text-secondary">{t('pages.transform.widthPx', '宽度 (px)')}</label>
                     <input type="number" placeholder={t('pages.transform.originalSizePlaceholder', '原尺寸')} value={canvasWidth} onChange={e => setCanvasWidth(e.target.value ? Number(e.target.value) : '')} className="w-full mt-1 px-2 py-1.5 text-xs border border-border-default rounded focus:outline-none focus:border-blue bg-bg-base" />
                   </div>
                   <div>
                     <label className="text-[10px] text-secondary">{t('pages.transform.heightPx', '高度 (px)')}</label>
                     <input type="number" placeholder={t('pages.transform.originalSizePlaceholder', '原尺寸')} value={canvasHeight} onChange={e => setCanvasHeight(e.target.value ? Number(e.target.value) : '')} className="w-full mt-1 px-2 py-1.5 text-xs border border-border-default rounded focus:outline-none focus:border-blue bg-bg-base" />
                   </div>
                 </div>
               </div>
               
               <div className="space-y-2 pt-2">
                 <label className="text-xs font-semibold text-primary">{t('pages.transform.backgroundColor', '背景颜色')}</label>
                 <div className="grid grid-cols-4 gap-2">
                   <button onClick={() => setCanvasBg('transparent')} className={cn("py-1.5 border rounded-lg text-[10px]", canvasBg==='transparent'?"border-blue text-blue bg-blue/5":"border-border-default hover:bg-bg-muted")}>{t('pages.transform.bgTransparent', '透明')}</button>
                   <button onClick={() => setCanvasBg('white')} className={cn("py-1.5 border rounded-lg text-[10px] bg-white text-gray-800", canvasBg==='white'?"border-blue":"border-border-default")}>{t('pages.transform.bgWhite', '白')}</button>
                   <button onClick={() => setCanvasBg('black')} className={cn("py-1.5 border rounded-lg text-[10px] bg-black text-white", canvasBg==='black'?"border-blue":"border-border-default")}>{t('pages.transform.bgBlack', '黑')}</button>
                 </div>
               </div>
               
               <div className="space-y-2 pt-2">
                 <label className="text-xs font-semibold text-primary">{t('pages.transform.imagePosition', '图片对齐位置')}</label>
                 <div className="grid grid-cols-3 gap-1.5 w-32 mx-auto mt-2">
                   {['top-left','top','top-right','left','center','right','bottom-left','bottom','bottom-right'].map(pos => (
                      <button key={pos} onClick={() => setCanvasPos(pos)} className={cn("h-8 border rounded transition-colors", canvasPos===pos ? "border-blue bg-blue/20" : "border-border-default bg-bg-muted hover:bg-bg-subtle")}></button>
                   ))}
                 </div>
               </div>
            </Tabs.Content>
          </div>
        </Tabs.Root>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-bg-base overflow-hidden">
      <div className="flex flex-col md:flex-row flex-1 min-h-0 overflow-hidden p-4 gap-4">
        <ImageSourcePanel 
          isProcessing={() => isProcessing}
        />

        <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-bg-surface border border-border-default rounded-xl overflow-hidden relative">
          <div className="px-4 py-3 border-b border-border-default flex items-center justify-between shrink-0">
            <h2 className="text-sm font-semibold text-primary flex items-center gap-2">
              <CropIcon size={16} className="text-blue" />
              {activeImage?.originalName || '预览'}
            </h2>
          </div>
          
          <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-bg-subtle checkered-bg relative">
            {isProcessing && (
               <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-[1px]">
                  <div className="w-8 h-8 rounded-full border-2 border-blue border-t-transparent animate-spin"></div>
               </div>
            )}
            {interBlobUrl && (
              <ReactCrop
                crop={crop}
                onChange={(_, pc) => setCrop(pc)}
                aspect={aspect}
                className="max-w-full max-h-full"
              >
                <img src={interBlobUrl} className="max-w-full max-h-full object-contain pointer-events-none" alt="Preview" />
              </ReactCrop>
            )}
          </div>
        </div>

        <div className="hidden md:flex w-[320px] shrink-0 flex-col gap-0 pb-4 md:pb-0">
          {renderSettingsPanel()}
        </div>
      </div>

      <PipelineBar 
        currentToolId="transform" 
        currentToolParams={`${rotate}° | Crop ${crop ? 'Yes' : 'No'}`}
        onAddTool={async (nextTool) => {
          setIsProcessing(true)
          const config = { rotate, flipH, flipV, crop, aspect, canvasWidth, canvasHeight, canvasBg, canvasPos }
          
          if (activeNodeIndex === null) {
            addToolToSelected({
              toolId: 'transform',
              toolName: 'pages.compress.pipeline.toolTransform',
              path: '/transform-image',
              params: config,
              description: { key: 'pages.compress.pipeline.toolTransform' }
            })
            
            const newIndex = images[0]?.workflow.length || 0 
            
            for (const img of sourceImages) {
              if (selectedIds.has(img.id)) {
                try {
                  const resFile = await applyAllTransforms(img.file, config)
                  setToolResult(img.id, newIndex, resFile)
                } catch (e) {
                  console.error('Transform failed for img', img.id, e)
                }
              }
            }
          }
          
          addToolToSelected({
            toolId: nextTool.id,
            toolName: nextTool.nameKey,
            path: nextTool.path,
            params: {}
          })
          
          setIsProcessing(false)
          navigate(nextTool.path)
        }}
      />
    </div>
  )
}
