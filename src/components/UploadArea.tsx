import React, { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/utils'

interface UploadAreaProps {
  onUpload: (files: File[]) => void
  accept?: Record<string, string[]>
  maxSize?: number
  multiple?: boolean
}

export function UploadArea({ 
  onUpload, 
  accept = {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/webp': ['.webp'],
    'image/avif': ['.avif']
  },
  maxSize = 50 * 1024 * 1024,
  multiple = true
}: UploadAreaProps) {
  const { t } = useTranslation()

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onUpload(acceptedFiles)
    }
  }, [onUpload])

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple
  })

  // Handle Ctrl+V paste
  React.useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items
      if (!items) return
      
      const files: File[] = []
      Array.from(items).forEach(item => {
        if (item.type.indexOf('image') === 0) {
          const file = item.getAsFile()
          if (file) files.push(file)
        }
      })
      if (files.length > 0) {
        onUpload(files)
      }
    }
    
    window.addEventListener('paste', handlePaste)
    return () => window.removeEventListener('paste', handlePaste)
  }, [onUpload])

  return (
    <div
      {...getRootProps()}
      className={cn(
        "group relative flex flex-col items-center justify-center w-full h-full min-h-[120px] md:min-h-[280px] p-4 md:p-8",
        "border-2 border-dashed rounded-2xl transition-all duration-200 cursor-pointer overflow-hidden",
        "bg-bg-surface text-center",
        isDragActive && !isDragReject 
          ? "border-blue bg-blue-muted shadow-sm scale-[0.99]" 
          : "border-border-strong hover:border-blue hover:bg-bg-subtle",
        isDragReject && "border-red bg-red-muted"
      )}
    >
      <input {...getInputProps()} />
      
      <div className="flex flex-col items-center gap-4 z-10">
        <div className={cn(
          "p-3 md:p-4 rounded-full transition-colors duration-200",
          isDragActive && !isDragReject ? "bg-blue text-white" : "bg-bg-muted text-gray-500 group-hover:bg-blue-muted group-hover:text-blue"
        )}>
          <Upload className="w-5 h-5 md:w-8 md:h-8" />
        </div>
        
        <div>
          <p className="text-sm md:text-base font-semibold text-primary mb-0.5 md:mb-1">
            {t("pages.compress.uploadDesc")}
          </p>
          <p className="text-[11px] md:text-sm text-tertiary hidden md:block">
            {t("pages.compress.uploadHint")}
          </p>
        </div>
        
        <div className="hidden md:flex items-center gap-2 mt-2">
          {Object.values(accept).flat().map((ext) => (
            <span key={ext} className="px-2 py-1 text-[10px] font-mono font-semibold uppercase rounded-md bg-bg-muted text-secondary">
              {ext.replace('.', '')}
            </span>
          ))}
        </div>
      </div>
      
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-blue-muted rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity duration-500" />
      </div>
    </div>
  )
}
