import { useState, useCallback, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useDropzone } from 'react-dropzone'
import { X, Copy, CheckCircle2, History, Trash2, ShieldCheck, Link, Wifi, FileText, HelpCircle, ScanLine, AlertTriangle, User } from 'lucide-react'
import { cn } from '@/utils'
import jsQR from 'jsqr'
import { ToolArticleDialog } from '@/components/ToolArticleDialog'

interface DecodedResult {
  id: string
  content: string
  type: 'url' | 'wifi' | 'text' | 'contact'
  timestamp: number
  thumbnail?: string
}

const classifyContent = (content: string): DecodedResult['type'] => {
  if (/^https?:\/\//i.test(content)) return 'url'
  if (content.toUpperCase().startsWith('WIFI:')) return 'wifi'
  if (content.toUpperCase().startsWith('BEGIN:VCARD')) return 'contact'
  return 'text'
}

export default function QrDecoder() {
  const { t } = useTranslation()
  
  interface DecodeTask {
    id: string
    url: string
    isDecoding: boolean
    result: DecodedResult | null
    error: string | null
  }
  
  const [tasks, setTasks] = useState<DecodeTask[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  
  const [history, setHistory] = useState<DecodedResult[]>([])
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [showArticle, setShowArticle] = useState(false)

  // Load history
  useEffect(() => {
    try {
      const saved = localStorage.getItem('qr-decoder-history')
      if (saved) {
        setHistory(JSON.parse(saved))
      }
    } catch (e) { }
  }, [])

  const taskUrlsRef = useRef<Set<string>>(new Set())

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      taskUrlsRef.current.forEach(url => URL.revokeObjectURL(url))
    }
  }, [])

  const addToHistory = (result: DecodedResult) => {
    setHistory(prev => {
      const filtered = prev.filter(item => item.content !== result.content)
      const next = [result, ...filtered].slice(0, 10)
      try {
        localStorage.setItem('qr-decoder-history', JSON.stringify(next))
      } catch (e) { }
      return next
    })
  }

  const decodeFile = async (file: File) => {
    const url = URL.createObjectURL(file)
    taskUrlsRef.current.add(url)
    const taskId = Math.random().toString(36).substring(2, 9)
    
    const newTask: DecodeTask = {
      id: taskId,
      url,
      isDecoding: true,
      result: null,
      error: null
    }
    
    setTasks(prev => [...prev, newTask])

    try {
      const result = await new Promise<string | null>((resolve) => {
        const img = new Image()
        img.onload = () => {
          const canvas = document.createElement('canvas')
          const MAX_DIM = 1600
          let w = img.width
          let h = img.height
          if (w > MAX_DIM || h > MAX_DIM) {
            const ratio = Math.min(MAX_DIM / w, MAX_DIM / h)
            w = Math.floor(w * ratio)
            h = Math.floor(h * ratio)
          }
          canvas.width = w
          canvas.height = h
          const ctx = canvas.getContext('2d', { willReadFrequently: true })
          if (!ctx) return resolve(null)
          
          ctx.drawImage(img, 0, 0, w, h)
          const imageData = ctx.getImageData(0, 0, w, h)
          
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'attemptBoth',
          })
          
          resolve(code ? code.data : null)
        }
        img.onerror = () => resolve(null)
        img.src = url
      })

      if (result) {
        let thumbnail = url
        try {
          const canvas = document.createElement('canvas')
          canvas.width = 100
          canvas.height = 100
          const ctx = canvas.getContext('2d')
          if (ctx) {
            const img = new Image()
            await new Promise((res) => { img.onload = res; img.src = url })
            const size = Math.min(img.width, img.height)
            const sx = (img.width - size) / 2
            const sy = (img.height - size) / 2
            ctx.drawImage(img, sx, sy, size, size, 0, 0, 100, 100)
            thumbnail = canvas.toDataURL('image/jpeg', 0.8)
          }
        } catch (e) {}

        const decoded: DecodedResult = {
          id: Math.random().toString(36).substring(2, 9),
          content: result,
          type: classifyContent(result),
          timestamp: Date.now(),
          thumbnail
        }
        
        setTasks(prev => prev.map(task => task.id === taskId ? { ...task, isDecoding: false, result: decoded } : task))
        addToHistory(decoded)
      } else {
        setTasks(prev => prev.map(task => task.id === taskId ? { ...task, isDecoding: false, error: t('pages.qrDecoder.notFound', 'No QR code detected or image is too blurry') } : task))
      }
    } catch (err) {
      console.error(err)
      setTasks(prev => prev.map(task => task.id === taskId ? { ...task, isDecoding: false, error: t('pages.qrDecoder.error', 'An error occurred while parsing the image') } : task))
    }
  }

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return
    const currentLength = tasks.length
    
    // Process files one by one to avoid locking UI completely if many files
    for (let i = 0; i < Math.min(acceptedFiles.length, 20); i++) {
       await decodeFile(acceptedFiles[i])
    }
    
    if (currentLength === 0) {
       setActiveIndex(0)
    }
  }, [tasks.length])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.webp', '.gif'] },
    multiple: true,
    noClick: tasks.length > 0 
  })

  // Handle paste
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items
      if (!items) return
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.indexOf('image') !== -1) {
          const file = item.getAsFile()
          if (file) {
            decodeFile(file)
          }
          break
        }
      }
    }
    window.addEventListener('paste', handlePaste)
    return () => window.removeEventListener('paste', handlePaste)
  }, [])

  const copyToClipboard = async (text: string, id: string = 'current') => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 2000)
    } catch (e) {
      console.error('Clipboard write failed', e)
    }
  }

  const clearHistory = () => {
    setHistory([])
    try {
      localStorage.removeItem('qr-decoder-history')
    } catch (e) { }
  }

  const handleClear = () => {
    taskUrlsRef.current.forEach(url => URL.revokeObjectURL(url))
    taskUrlsRef.current.clear()
    setTasks([])
    setActiveIndex(0)
    setCopiedId(null)
  }

  const getTypeIcon = (type: DecodedResult['type']) => {
    switch (type) {
      case 'url': return <Link size={16} />
      case 'wifi': return <Wifi size={16} />
      case 'contact': return <User size={16} />
      default: return <FileText size={16} />
    }
  }

  const renderContentDisplay = (result: DecodedResult) => {
    if (result.type === 'url') {
      return (
        <a href={result.content} target="_blank" rel="noreferrer" className="text-blue hover:underline break-all">
          {result.content}
        </a>
      )
    }
    // For Wifi, parse SSID and Password if possible
    if (result.type === 'wifi') {
      const ssidMatch = result.content.match(/S:([^;]+)/)
      const passMatch = result.content.match(/P:([^;]+)/)
      return (
        <div className="space-y-2 font-mono text-sm">
          <div><span className="text-secondary">SSID:</span> <span className="text-primary font-bold">{ssidMatch ? ssidMatch[1] : 'N/A'}</span></div>
          <div><span className="text-secondary">Password:</span> <span className="text-primary">{passMatch ? passMatch[1] : 'None'}</span></div>
          <div className="text-xs text-tertiary mt-2 break-all">{result.content}</div>
        </div>
      )
    }
    return <div className="whitespace-pre-wrap break-all text-sm font-mono text-primary leading-relaxed">{result.content}</div>
  }

  const renderSidebarContent = (excludeContent?: string, hideHeader?: boolean) => {
    const filtered = excludeContent ? history.filter(item => item.content !== excludeContent) : history
    return (
    <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col">
      <div className="flex-1 p-4 md:p-5">
        {!hideHeader && (
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <h3 className="text-sm font-bold text-primary flex items-center gap-2">
            <History size={16} className="text-primary" />
            {t('pages.qrDecoder.history', 'Decode History')}
          </h3>
          {history.length > 0 && (
            <button
              onClick={clearHistory}
              className="flex items-center gap-1.5 px-2 py-1 text-xs font-bold text-secondary hover:text-red hover:bg-red/10 rounded-md transition-colors"
              title={t('pages.qrDecoder.clearHistory', 'Clear History')}
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
        )}

        {filtered.length === 0 ? (
          <div className="text-xs text-tertiary text-center py-8 flex flex-col items-center gap-2">
            <History size={24} className="opacity-20" />
            <span>No records</span>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => (
              <div key={item.id} className="flex gap-3 p-3 rounded-xl border border-border-default hover:border-border-strong bg-bg-base transition-colors group">
                {item.thumbnail ? (
                  <div className="w-12 h-12 shrink-0 rounded-lg overflow-hidden bg-white border border-border-subtle p-0.5">
                    <img src={item.thumbnail} alt="" className="w-full h-full object-cover rounded-md" />
                  </div>
                ) : (
                  <div className="w-12 h-12 shrink-0 rounded-lg bg-bg-muted border border-border-subtle flex items-center justify-center text-tertiary">
                    <ScanLine size={16} />
                  </div>
                )}
                
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-tertiary">{getTypeIcon(item.type)}</span>
                    <span className="text-[10px] text-secondary">{new Date(item.timestamp).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="text-xs font-bold text-primary truncate" title={item.content}>
                    {item.content}
                  </div>
                </div>

                <button
                  onClick={() => copyToClipboard(item.content, item.id)}
                  className="shrink-0 w-8 h-8 rounded-lg bg-white dark:bg-bg-surface border border-border-default flex items-center justify-center text-secondary hover:text-primary hover:border-primary transition-all self-center shadow-sm"
                  title={t('common.copy')}
                >
                  {copiedId === item.id ? <CheckCircle2 size={14} className="text-green-500" /> : <Copy size={14} />}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
  }

  const renderPreviewContent = () => {
    if (tasks.length === 0) {
      return (
        <div {...getRootProps()} className={cn("flex-1 flex flex-col items-center justify-center p-4 sm:p-6 md:p-8 bg-transparent outline-none transition-all min-h-0 overflow-y-auto", isDragActive && "bg-blue/5 dark:bg-blue/10")}>
          <input {...getInputProps()} />
          <div className="w-full max-w-xl bg-white dark:bg-bg-surface border-2 border-dashed border-border-default hover:border-border-strong rounded-2xl sm:rounded-3xl p-6 sm:p-10 md:p-14 flex flex-col items-center justify-center text-center cursor-pointer transition-all group shadow-sm hover:shadow-md">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-bg-subtle rounded-xl sm:rounded-2xl flex items-center justify-center text-primary mb-4 sm:mb-6 group-hover:scale-110 transition-transform">
              <ScanLine size={24} className="sm:w-7 sm:h-7" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-primary mb-2 sm:mb-3">{t('pages.qrDecoder.uploadHint', 'Click or drag a QR code image here')}</h3>
            <p className="text-secondary text-xs sm:text-sm mb-4 sm:mb-6 px-2">{t('pages.qrDecoder.uploadDesc', 'Supports PNG, JPG, WebP. You can also paste via Ctrl+V')}</p>
            
            <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-full text-[11px] sm:text-xs font-bold border border-green-200 dark:border-green-800">
              <ShieldCheck size={12} className="sm:w-3.5 sm:h-3.5" />
              {t('pages.qrDecoder.localProcessing', 'Fully local processing, protecting your privacy')}
            </div>
          </div>
        </div>
      )
    }

    const activeTask = tasks[activeIndex] || tasks[0]

    return (
      <div {...getRootProps()} className="flex-1 flex flex-col lg:flex-row relative overflow-hidden bg-bg-muted/30 dark:bg-bg-base/30 z-0 outline-none">
        <input {...getInputProps()} />
        
        {/* Left/Main: Image Preview & Filmstrip */}
        <div className="flex-1 min-h-0 min-w-0 relative flex flex-col p-4 lg:p-8 overflow-hidden border-b lg:border-b-0 lg:border-r border-border-default">
          <div className="flex-1 min-h-0 relative flex items-center justify-center shadow-sm rounded-2xl overflow-hidden bg-white dark:bg-bg-surface group">
            <img src={activeTask.url} alt="QR Preview" className="max-w-full max-h-full object-contain" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <button
                onClick={(e) => { e.stopPropagation(); document.querySelector('input[type="file"]')?.dispatchEvent(new MouseEvent('click')) }}
                className="px-4 py-2 bg-white text-primary rounded-xl text-sm font-bold shadow-lg hover:scale-105 active:scale-95 transition-transform"
              >
                {t('pages.qrDecoder.reupload', 'Re-upload')}
              </button>
            </div>
          </div>

          {/* Filmstrip (only if multiple tasks) */}
          {tasks.length > 1 && (
            <div className="shrink-0 mt-4 h-20 w-full overflow-x-auto custom-scrollbar flex items-center gap-2 p-1 relative z-10" onPointerDown={e => e.stopPropagation()}>
              {tasks.map((task, idx) => (
                <button
                  key={task.id}
                  onClick={(e) => { e.stopPropagation(); setActiveIndex(idx) }}
                  className={cn(
                    "w-16 h-16 shrink-0 rounded-xl overflow-hidden border-2 transition-all cursor-pointer bg-white relative",
                    activeIndex === idx ? "border-primary shadow-md scale-105" : "border-border-default hover:border-border-strong opacity-70 hover:opacity-100"
                  )}
                >
                  <img src={task.result?.thumbnail || task.url} className="w-full h-full object-cover" />
                  {task.isDecoding && (
                    <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                      <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                  {task.error && !task.isDecoding && (
                    <div className="absolute inset-0 bg-red/10 flex items-center justify-center text-red">
                      <AlertTriangle size={16} />
                    </div>
                  )}
                  {task.result && !task.isDecoding && (
                    <div className="absolute top-1 right-1 bg-green-500 rounded-full p-0.5 text-white shadow-sm">
                      <CheckCircle2 size={10} />
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Decoding Result Sidebar */}
        <div className="flex flex-col w-full lg:w-[380px] xl:w-[440px] shrink-0 bg-white dark:bg-bg-surface h-[40vh] lg:h-auto z-10 overflow-hidden shadow-[-4px_0_24px_rgba(0,0,0,0.02)] border-t lg:border-t-0 border-border-default">
          {/* Header */}
          <div className="h-14 lg:h-16 px-5 lg:px-6 flex items-center justify-between border-b border-border-default shrink-0">
            <h2 className="text-base font-bold text-primary flex items-center gap-2">
              {activeTask.isDecoding ? (
                <span className="flex items-center gap-2 text-secondary"><div className="w-4 h-4 border-2 border-secondary border-t-transparent rounded-full animate-spin" /> {t('pages.qrDecoder.decoding', 'Decoding...')}</span>
              ) : activeTask.error ? (
                <span className="flex items-center gap-2 text-red"><AlertTriangle size={18} /> {t('pages.qrDecoder.decodeFailed', 'Decode Failed')}</span>
              ) : (
                <span className="flex items-center gap-2 text-green-600 dark:text-green-400"><CheckCircle2 size={18} /> {t('pages.qrDecoder.decodeSuccess', 'Decode Success')}</span>
              )}
            </h2>
            <button
              onClick={(e) => { e.stopPropagation(); handleClear() }}
              className="p-1.5 text-secondary hover:text-red hover:bg-red/10 rounded-lg transition-colors"
              title={t('pages.split.clear')}
            >
              <X size={18} />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-5 lg:p-6 bg-bg-muted/10">
            {activeTask.error ? (
              <div className="bg-red/5 border border-red/10 rounded-2xl p-5 text-sm text-red flex flex-col justify-center min-h-[120px]">
                <p className="font-bold mb-2">{activeTask.error}</p>
                <p className="opacity-80 text-xs leading-relaxed">{t('pages.qrDecoder.errorHint', 'Please make sure the image contains a clear and complete QR code. Complex images with multiple codes may fail.')}</p>
              </div>
            ) : activeTask.result ? (
              <div className="flex flex-col h-full">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-bg-muted text-secondary rounded-lg text-xs font-bold w-max mb-4 border border-border-subtle">
                  {getTypeIcon(activeTask.result.type)}
                  <span className="uppercase">{activeTask.result.type}</span>
                </div>
                
                <div className="flex-1 bg-white dark:bg-bg-surface rounded-2xl p-4 border border-border-subtle shadow-sm overflow-y-auto custom-scrollbar">
                  {renderContentDisplay(activeTask.result)}
                </div>
              </div>
            ) : null}
          </div>

          {/* Sticky Bottom Actions */}
          {activeTask.result && !activeTask.error && (
            <div className="p-4 lg:p-6 border-t border-border-default bg-white dark:bg-bg-surface shrink-0">
              <button
                onClick={(e) => { e.stopPropagation(); copyToClipboard(activeTask.result!.content) }}
                className={cn(
                  "w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-sm outline-none",
                  copiedId === 'current'
                    ? "bg-green-600 text-white border-transparent"
                    : "bg-primary text-white hover:opacity-90 active:scale-95"
                )}
              >
                {copiedId === 'current' ? <CheckCircle2 size={18} /> : <Copy size={18} />}
                {copiedId === 'current' ? t('common.copied') : t('common.copy')}
              </button>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden theme-transition w-full">
      {/* Desktop Left Sidebar (History) */}
      <div className="hidden md:flex flex-col w-[280px] lg:w-[320px] shrink-0 bg-white dark:bg-bg-surface border-r border-border-default z-10">
        <div className="px-4 py-3 border-b border-border-default shrink-0 flex items-center justify-between">
          <h2 className="text-sm font-bold text-primary">{t('tools.qrDecoder', 'QR Decoder')}</h2>
          <button onClick={() => setShowArticle(true)} className="p-1 text-tertiary hover:text-blue"><HelpCircle size={15} /></button>
        </div>
        {renderSidebarContent()}
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 flex flex-col relative bg-white dark:bg-bg-base overflow-hidden z-0">
        {renderPreviewContent()}
      </div>

      {/* Mobile History & Toolbar */}
      <div className="md:hidden flex flex-col bg-white dark:bg-bg-surface border-t border-border-default shrink-0 z-20 max-h-[35vh]">
        {/* Mobile toolbar header */}
        <div className="px-4 py-2.5 border-b border-border-default shrink-0 flex items-center justify-between">
          <h3 className="text-xs font-bold text-primary flex items-center gap-2">
            <History size={14} />
            {t('pages.qrDecoder.history', 'Decode History')}
          </h3>
          <div className="flex items-center gap-1">
            {tasks.length > 0 && (
              <button
                onClick={handleClear}
                className="flex items-center gap-1 px-2 py-1 text-[11px] font-bold text-secondary hover:text-red hover:bg-red/10 rounded-md transition-colors"
              >
                <X size={12} />
                <span className="hidden sm:inline">{t('pages.qrDecoder.clearTasks', 'Clear Tasks')}</span>
              </button>
            )}
            {history.length > 0 && (
              <button
                onClick={clearHistory}
                className="flex items-center gap-1 px-2 py-1 text-[11px] font-bold text-secondary hover:text-red hover:bg-red/10 rounded-md transition-colors"
              >
                <Trash2 size={12} />
                <span className="hidden sm:inline">{t('pages.qrDecoder.clearHistory', 'Clear History')}</span>
              </button>
            )}
            <button onClick={() => setShowArticle(true)} className="p-1.5 text-tertiary hover:text-blue rounded-md hover:bg-blue/5 transition-colors">
              <HelpCircle size={14} />
            </button>
          </div>
        </div>
        {renderSidebarContent(tasks.length > 0 ? (tasks[activeIndex] || tasks[0])?.result?.content : undefined, true)}
      </div>

      <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="qrDecoder" />
    </div>
  )
}
