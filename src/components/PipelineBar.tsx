import { useState, useRef, useEffect } from "react"
import { useNavigate, useLocation } from "react-router-dom"
import { usePipelineStore } from "@/store/pipelineStore"
import { useTranslation } from "react-i18next"
import { ArrowRight, Image as ImageIcon, Plus, Trash, Crop, FileArchive, X, ChevronUp } from "lucide-react"
import { cn } from "@/utils"

interface PipelineBarProps {
  currentToolId: string
  currentToolParams?: string
  onAddTool?: (tool: { id: string, nameKey: string, path: string }) => void
}

const TOOL_NAME_KEYS: Record<string, string> = {
  original: 'pages.compress.originalStep',
  compress: 'pages.compress.pipeline.toolCompress',
  resize: 'pages.compress.pipeline.toolResize',
  transform: 'pages.compress.pipeline.toolTransform'
}

const AVAILABLE_TOOLS = [
  { id: 'compress', nameKey: 'pages.compress.pipeline.toolCompress', path: '/compress-image', icon: FileArchive },
  { id: 'resize', nameKey: 'pages.compress.pipeline.toolResize', path: '/resize-image', icon: Crop },
  { id: 'transform', nameKey: 'pages.compress.pipeline.toolTransform', path: '/transform-image', icon: Crop },
]

export function PipelineBar({ currentToolId, currentToolParams, onAddTool }: PipelineBarProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  
  const { images, selectedIds, clearToolsForSelected, activeNodeIndex, setActiveNodeIndex, removeToolFromSelected, addToolToSelected } = usePipelineStore()
  
  const [showToolPicker, setShowToolPicker] = useState(false)
  const pickerRef = useRef<HTMLDivElement>(null)
  const mobilePickerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node
      
      // If clicking inside the mobile drawer, do nothing (let the click event fire)
      if (mobilePickerRef.current && mobilePickerRef.current.contains(target)) {
        return
      }
      
      // Otherwise, check if we clicked outside the desktop picker
      if (pickerRef.current && !pickerRef.current.contains(target)) {
        setShowToolPicker(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const currentImage = images.find(img => selectedIds.has(img.id)) || images[0]
  const workflow = currentImage?.workflow || []

  const pipelineSteps: Array<{
    isOriginal: boolean
    workflowIndex?: number
    toolId: string
    toolName: string
    path: string
    description?: { key: string; params?: any }
    previewUrl?: string
    params?: any
  }> = currentImage ? [
    { 
      isOriginal: true,
      workflowIndex: -1,
      toolId: 'original', 
      toolName: 'Original', 
      path: '/',
      description: { key: 'pages.compress.imagesCount', params: { count: selectedIds.size || images.length } },
      previewUrl: currentImage.previewUrl,
      params: undefined
    },
    ...workflow.map((node, i) => ({
      isOriginal: false,
      workflowIndex: i,
      toolId: node.toolId,
      toolName: node.toolName,
      path: node.path,
      description: node.description,
      params: node.params,
    }))
  ] : []

  // Calculate visual active index based on current URL path and activeNodeIndex
  let visualActiveIndex = 0
  if (location.pathname !== '/') {
     if (activeNodeIndex !== null && activeNodeIndex >= 0 && activeNodeIndex < workflow.length) {
       visualActiveIndex = activeNodeIndex + 1
     } else {
       // If no active index is set, we might be adding a new tool at the end
       visualActiveIndex = pipelineSteps.length // Points past the last existing step
     }
  }

  const handleAddTool = (tool: typeof AVAILABLE_TOOLS[0]) => {
    setShowToolPicker(false)
    setIsMobileExpanded(false)
    if (onAddTool) {
      onAddTool(tool)
    } else {
      // Add tool directly to workflow
      addToolToSelected({
        toolId: tool.id,
        toolName: tool.nameKey, // UI will translate this
        path: tool.path,
        params: {}
      })
      setActiveNodeIndex(workflow.length) // The new tool will be at the end
      navigate(tool.path)
    }
  }

  const renderNodes = (isMobileLayout: boolean = false) => {
    return (
      <div className={cn(
        "flex", 
        isMobileLayout ? "flex-wrap items-center gap-y-3 gap-x-2" : "items-center gap-3 h-full overflow-x-auto scrollbar-hide flex-1 min-w-0"
      )}>
        {!isMobileLayout && (
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-5 h-5 rounded-full bg-blue/10 flex items-center justify-center">
              <ImageIcon size={11} className="text-blue" />
            </div>
            <span className="text-sm font-bold text-primary whitespace-nowrap">{t('pages.compress.pipelineTitle')} ({pipelineSteps.length + (visualActiveIndex === pipelineSteps.length && currentToolId ? 1 : 0)})</span>
          </div>
        )}

        {/* History Steps */}
        {pipelineSteps.map((step, index) => {
          const isActive = index === visualActiveIndex
          const isFuture = index > visualActiveIndex
          
          return (
            <div key={index} className={cn("flex items-center shrink-0 transition-opacity gap-2", isFuture && "opacity-50 grayscale")}>
              <div 
                onClick={() => {
                  if (step.isOriginal) {
                    setActiveNodeIndex(null)
                    navigate('/')
                  } else {
                    setActiveNodeIndex(step.workflowIndex!)
                    navigate(step.path)
                  }
                  if (isMobileExpanded) setIsMobileExpanded(false)
                }}
                className={cn(
                  "flex items-center rounded-lg cursor-pointer transition-all relative group gap-2.5 px-3 py-2",
                  isActive ? "border-2 border-blue bg-blue-muted/30" : "border border-border-default bg-bg-base hover:border-blue/50 hover:bg-blue/5"
                )}
              >
                <div className="flex items-center gap-2.5">
                  <span className={cn(
                    "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 transition-colors",
                    isActive ? "bg-blue text-white" : "bg-bg-muted text-secondary group-hover:bg-blue/10 group-hover:text-blue"
                  )}>
                    {index + 1}
                  </span>
                  
                  {step.isOriginal && step.previewUrl && (
                    <div className="w-7 h-7 rounded bg-bg-muted overflow-hidden shrink-0 shadow-sm border border-border-default">
                      <img src={step.previewUrl} className="w-full h-full object-cover" alt="preview" />
                    </div>
                  )}
                  
                  <div className="flex flex-col whitespace-nowrap">
                    <span className={cn("text-xs font-bold", isActive ? "text-blue" : "text-primary group-hover:text-blue")}>
                      {t(TOOL_NAME_KEYS[step.toolId] || step.toolName)}
                    </span>
                    <span className={cn("text-[10px]", isActive ? "text-blue/70" : "text-secondary")}>
                      {step.description?.key ? (t as any)(step.description.key, step.description.params) : (step.params ? JSON.stringify(step.params) : '')}
                    </span>
                  </div>
                </div>

                {!step.isOriginal && !isActive && (
                  <button 
                    onClick={(e) => {
                      e.stopPropagation()
                      removeToolFromSelected(step.workflowIndex!)
                    }}
                    className={cn(
                      "absolute -top-2 -right-2 w-5 h-5 bg-white dark:bg-bg-surface border border-border-default rounded-full opacity-100 flex items-center justify-center text-secondary hover:text-red hover:border-red/50 transition-all shadow-sm z-10"
                    )}
                  >
                    <Trash size={10} />
                  </button>
                )}
              </div>
              <ArrowRight size={13} className="text-tertiary shrink-0" />
            </div>
          )
        })}

        {/* Current Tool (only if adding a new step at the end) */}
        {visualActiveIndex === pipelineSteps.length && currentToolId && (
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center border-2 border-blue border-dashed rounded-lg bg-blue-muted/10 px-3 py-2 gap-2.5">
              <span className="w-5 h-5 rounded-full bg-blue flex items-center justify-center text-[10px] font-bold text-white shrink-0">{pipelineSteps.length + 1}</span>
              <div className="flex flex-col whitespace-nowrap">
                <span className="text-xs font-bold text-blue">{t(TOOL_NAME_KEYS[currentToolId] || currentToolId)}</span>
                {currentToolParams && <span className="text-[10px] text-blue/70">{currentToolParams}</span>}
              </div>
            </div>
            {isMobileLayout && <ArrowRight size={13} className="text-tertiary shrink-0" />}
          </div>
        )}

        {/* Add Tool Picker (Mobile only inside the nodes flow) */}
        {isMobileLayout && (
          <div className="relative shrink-0">
            <button 
              disabled={images.length === 0}
              onClick={() => setShowToolPicker(!showToolPicker)} 
              className="flex items-center justify-center border border-dashed border-border-strong rounded-lg bg-bg-base hover:border-blue transition-colors text-secondary hover:text-blue disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-border-strong disabled:hover:text-secondary gap-1.5 pipeline-add-tool-btn px-4 py-2 h-full"
            >
              <Plus size={15} />
              <span className="font-bold whitespace-nowrap text-[10px]">{t('pages.compress.addTool')}</span>
            </button>
          </div>
        )}
      </div>
    )
  }

  const [isMobileExpanded, setIsMobileExpanded] = useState(false)

  return (
    <>
      {/* Mobile-only Full Screen Add Tool Drawer */}
      {showToolPicker && (
        <div className="md:hidden">
          <div className="fixed inset-0 z-[110] bg-black/40 backdrop-blur-sm transition-opacity" onClick={() => setShowToolPicker(false)} />
          <div 
            ref={mobilePickerRef}
            className="fixed bottom-0 left-0 w-full bg-white dark:bg-bg-surface rounded-t-2xl shadow-xl overflow-hidden flex flex-col z-[111] animate-in slide-in-from-bottom-full duration-200"
          >
            <div className="px-4 py-3 text-[11px] font-bold text-tertiary uppercase tracking-wider bg-bg-base border-b border-border-default flex justify-between items-center">
              Add Next Tool
              <button onClick={() => setShowToolPicker(false)} className="text-secondary p-1"><X size={14}/></button>
            </div>
            <div className="p-2 flex flex-col pb-6">
              {AVAILABLE_TOOLS.map(tool => (
                <button 
                  key={tool.id} 
                  onClick={() => handleAddTool(tool)}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-bg-muted text-base text-primary text-left transition-colors"
                >
                  <tool.icon size={18} className="text-secondary" />
                  <span className="font-medium">{t(tool.nameKey)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      <div className="sticky bottom-0 left-0 w-full shrink-0 bg-white dark:bg-bg-surface border-t border-border-strong shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)] z-40">
        <div className="max-w-[1400px] mx-auto h-14 flex items-center justify-between overflow-visible px-4 md:px-4">
          
          {/* Mobile Summary Bar */}
          <div className="md:hidden flex items-center justify-between w-full h-full" onClick={() => setIsMobileExpanded(true)}>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-blue-muted flex items-center justify-center">
                <ImageIcon size={12} className="text-blue" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-primary leading-none">{t('pages.compress.pipelineTitle')} ({pipelineSteps.length + (visualActiveIndex === pipelineSteps.length && currentToolId ? 1 : 0)})</span>
                <span className="text-[10px] text-secondary mt-1">{t(TOOL_NAME_KEYS[currentToolId] || currentToolId)}</span>
              </div>
            </div>
            <button className="flex items-center justify-center w-8 h-8 text-blue bg-blue-muted/30 rounded-full">
              <ChevronUp size={20} />
            </button>
          </div>

          {/* Desktop Full Bar */}
          <div className="hidden md:flex items-center justify-between w-full h-full min-w-0">
            {renderNodes(false)}
            
            <div className="flex items-center gap-3 shrink-0 ml-3 h-full py-2">
              {/* Desktop Add Tool Picker */}
              <div className="relative shrink-0 h-full" ref={pickerRef}>
                <button 
                  disabled={images.length === 0}
                  onClick={() => setShowToolPicker(!showToolPicker)} 
                  className="flex items-center justify-center px-4 h-full border border-dashed border-border-strong rounded-lg bg-bg-base hover:border-blue transition-colors text-secondary hover:text-blue disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-border-strong disabled:hover:text-secondary gap-1.5 pipeline-add-tool-btn"
                >
                  <Plus size={15} />
                  <span className="text-[10px] font-bold whitespace-nowrap">{t('pages.compress.addTool')}</span>
                </button>
                
                {/* Desktop dropdown */}
                {showToolPicker && (
                  <div className="absolute bottom-full right-0 mb-3 w-48 bg-white dark:bg-bg-surface border border-border-default rounded-lg shadow-lg overflow-hidden flex flex-col py-1 z-50 origin-bottom-right animate-in fade-in zoom-in-95 duration-100">
                    <div className="px-3 py-1.5 text-[10px] font-bold text-tertiary uppercase tracking-wider bg-bg-base border-b border-border-default">Add Next Tool</div>
                    {AVAILABLE_TOOLS.map(tool => (
                      <button 
                        key={tool.id} 
                        onClick={() => handleAddTool(tool)}
                        className="flex items-center gap-2 px-3 py-2 hover:bg-bg-muted text-sm text-primary text-left transition-colors"
                      >
                        <tool.icon size={14} className="text-secondary" />
                        <span className="font-medium">{t(tool.nameKey)}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              {images.length > 0 && workflow.length > 0 && (
                <button onClick={clearToolsForSelected} className="flex items-center gap-2 px-4 h-full border border-red/20 bg-red-muted text-red text-xs font-medium rounded-lg hover:bg-red/10 transition-colors shrink-0">
                  <Trash size={14} /> {t('pages.compress.clearPipeline')}
                </button>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Mobile Full Drawer */}
      {isMobileExpanded && (
        <div className="md:hidden fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm transition-opacity" onClick={() => setIsMobileExpanded(false)}>
          <div 
            className="absolute bottom-0 left-0 w-full bg-white dark:bg-bg-surface rounded-t-2xl shadow-xl flex flex-col max-h-[85vh] animate-in slide-in-from-bottom-full duration-200 overflow-hidden" 
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border-default bg-bg-base shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-blue/10 flex items-center justify-center">
                  <ImageIcon size={11} className="text-blue" />
                </div>
                <span className="text-sm font-bold text-primary">{t('pages.compress.pipelineTitle')} ({pipelineSteps.length + (visualActiveIndex === pipelineSteps.length && currentToolId ? 1 : 0)})</span>
              </div>
              <button onClick={() => setIsMobileExpanded(false)} className="text-secondary hover:text-primary"><Trash size={14} className="hidden" /> {/* Close */}
                <div className="p-1 rounded-full bg-bg-muted text-secondary hover:text-primary transition-colors">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </div>
              </button>
            </div>
            
            <div className="p-4 overflow-y-auto bg-[#F9FAFB] dark:bg-bg-base pb-10">
              {renderNodes(true)}
            </div>

            {images.length > 0 && workflow.length > 0 && (
              <div className="p-4 border-t border-border-default bg-white dark:bg-bg-surface shrink-0">
                <button onClick={() => { clearToolsForSelected(); setIsMobileExpanded(false) }} className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-red/20 bg-red-muted text-red text-sm font-medium rounded-lg hover:bg-red/10 transition-colors">
                  <Trash size={16} /> {t('pages.compress.clearPipeline')}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
