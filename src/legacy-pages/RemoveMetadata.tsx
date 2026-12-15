"use client";

import { useState, useCallback, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useDropzone } from 'react-dropzone'
import { Upload, Trash2, Download, ShieldCheck, CheckCircle2, AlertTriangle, FileImage, Layers, HelpCircle } from 'lucide-react'
import JSZip from 'jszip'
import { saveAs } from 'file-saver'
import exifr from 'exifr'
import { cn } from '@/utils'
import { ToolArticleDialog, ToolArticleBody } from '@/components/ToolArticleDialog'

interface FileItem {
  id: string
  file: File
  preview: string
  originalSize: number
  newSize?: number
  exifData?: any
  status: 'pending' | 'processing' | 'done'
  clearedBlob?: Blob
}

export default function RemoveMetadata() {
  const { t } = useTranslation()
  const [files, setFiles] = useState<FileItem[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [isProcessingAll, setIsProcessingAll] = useState(false)
  const [showArticle, setShowArticle] = useState(false)
  const createdUrlsRef = useRef<string[]>([])

  const activeFile = files.find(f => f.id === activeId)

  // Cleanup object URLs when component unmounts
  useEffect(() => {
    return () => {
      createdUrlsRef.current.forEach(url => URL.revokeObjectURL(url))
    }
  }, [])

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const newItems: FileItem[] = []

    for (const file of acceptedFiles) {
      const preview = URL.createObjectURL(file)
      createdUrlsRef.current.push(preview)
      let exifData = null

      try {
        // Parse basic EXIF data to check if it has any
        exifData = await exifr.parse(file)
      } catch (e) {
        console.error('Failed to parse EXIF', e)
      }

      newItems.push({
        id: Math.random().toString(36).substring(2, 9),
        file,
        preview,
        originalSize: file.size,
        exifData: exifData && Object.keys(exifData).length > 0 ? exifData : null,
        status: 'pending'
      })
    }

    setFiles(prev => [...prev, ...newItems])
    setActiveId(prevId => {
      if (!prevId && newItems.length > 0) return newItems[0].id
      return prevId
    })
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.heic', '.webp']
    }
  })

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  // Core processing function: redraw on canvas to strip EXIF
  const processFile = async (item: FileItem): Promise<FileItem> => {
    return new Promise((resolve) => {
      if (item.status === 'done') {
        resolve(item)
        return
      }

      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve({ ...item, status: 'pending' })
          return
        }

        ctx.drawImage(img, 0, 0)

        // Export as JPEG (which usually holds EXIF), stripping it cleanly
        const exportType = item.file.type === 'image/png' ? 'image/png' : 'image/jpeg'
        canvas.toBlob((blob) => {
          if (blob) {
            resolve({
              ...item,
              status: 'done',
              clearedBlob: blob,
              newSize: blob.size,
              exifData: null // Metadata is stripped
            })
          } else {
            resolve({ ...item, status: 'pending' })
          }
        }, exportType, 0.95)
      }
      img.onerror = () => resolve({ ...item, status: 'pending' })
      img.src = item.preview
    })
  }

  const handleProcessAll = async () => {
    setIsProcessingAll(true)

    // Process files sequentially to avoid freezing the browser
    const processedFiles: FileItem[] = []
    for (let i = 0; i < files.length; i++) {
      setFiles(prev => prev.map((f, idx) => idx === i ? { ...f, status: 'processing' } : f))
      const processed = await processFile(files[i])
      processedFiles.push(processed)
      setFiles(prev => prev.map(f => f.id === processed.id ? processed : f))
    }

    setIsProcessingAll(false)
  }

  const handleDownloadZip = async () => {
    const zip = new JSZip()
    const folder = zip.folder('cleaned_images')
    if (!folder) return

    files.forEach(f => {
      if (f.status === 'done' && f.clearedBlob) {
        const fileName = f.file.name.replace(/\.[^.]+$/, '') + '_cleaned' + (f.file.type === 'image/png' ? '.png' : '.jpg')
        folder.file(fileName, f.clearedBlob)
      }
    })

    const content = await zip.generateAsync({ type: 'blob' })
    saveAs(content, `cleaned_images_${Date.now()}.zip`)
  }

  const handleDownloadSingle = (item: FileItem) => {
    if (!item.clearedBlob) return
    const fileName = item.file.name.replace(/\.[^.]+$/, '') + '_cleaned' + (item.file.type === 'image/png' ? '.png' : '.jpg')
    saveAs(item.clearedBlob, fileName)
  }

  const clearAll = () => {
    files.forEach(f => {
      if (f.preview) URL.revokeObjectURL(f.preview)
    })
    setFiles([])
    setActiveId(null)
  }

  return (
    <div className="absolute inset-0 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden theme-transition w-full">
      {/* Mobile Header */}
      <div className="md:hidden px-4 py-3 border-b border-border-default flex items-center justify-between shrink-0 bg-white dark:bg-bg-surface z-20 shadow-sm">
        <h2 className="text-sm font-bold text-primary flex items-center gap-2">
          <ShieldCheck size={16} className="text-teal-600" />
          {t("pages.removeMetadata.title", "Remove Metadata")}
        </h2>
        <button onClick={() => setShowArticle(true)} className="p-1.5 text-tertiary hover:text-blue transition-colors rounded-full bg-bg-muted">
          <HelpCircle size={15} />
        </button>
      </div>

      {/* Left Sidebar */}
      <div className={cn("flex-col w-full md:w-[280px] lg:w-[320px] shrink-0 bg-white dark:bg-bg-surface md:border-r border-b md:border-b-0 border-border-default z-10 md:overflow-y-auto custom-scrollbar", files.length === 0 ? "hidden" : "flex")}>
        <div className="p-3 md:p-5 flex flex-col gap-3 md:gap-4 h-full">

          {/* Upload Area */}
          <div
            {...getRootProps()}
            className={cn(
              "border-2 border-dashed rounded-2xl text-center cursor-pointer transition-all duration-200 group flex-shrink-0",
              files.length > 0 ? "p-3 flex items-center justify-center gap-3" : "p-6",
              isDragActive
                ? "border-blue bg-blue/5 scale-[0.98]"
                : "border-border-default hover:border-blue/50 hover:bg-bg-subtle"
            )}
          >
            <input {...getInputProps()} />
            {files.length > 0 ? (
              <>
                <div className="w-8 h-8 bg-blue/10 text-blue rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Upload size={16} />
                </div>
                <p className="text-xs sm:text-sm font-bold text-primary">{t('pages.removeMetadata.uploadHint')}</p>
              </>
            ) : (
              <>
                <div className="w-12 h-12 bg-blue/10 text-blue rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <Upload size={24} />
                </div>
                <p className="text-sm font-bold text-primary mb-1">{t('pages.removeMetadata.uploadHint')}</p>
                <p className="text-xs text-secondary">{t('pages.removeMetadata.uploadDesc')}</p>
              </>
            )}
          </div>

          {/* Action Buttons */}
          {files.length > 0 && (
            <div className="flex flex-col gap-2 shrink-0">
              <button
                onClick={handleProcessAll}
                disabled={isProcessingAll || files.every(f => f.status === 'done')}
                className={cn(
                  "w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all",
                  isProcessingAll || files.every(f => f.status === 'done')
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-gray-800 dark:text-gray-500"
                    : "bg-blue text-white hover:bg-blue/90 shadow-sm"
                )}
              >
                <ShieldCheck size={18} />
                {isProcessingAll ? t('pages.removeMetadata.processing') : t('pages.removeMetadata.processAll')}
              </button>

              <div className="flex gap-2">
                <button
                  onClick={handleDownloadZip}
                  disabled={!files.some(f => f.status === 'done')}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm border transition-all",
                    !files.some(f => f.status === 'done')
                      ? "border-border-default text-gray-400 cursor-not-allowed bg-transparent"
                      : "border-teal-600 text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/30"
                  )}
                >
                  <Download size={16} />
                  {t('pages.removeMetadata.downloadZip')}
                </button>
                <button
                  onClick={clearAll}
                  className="px-4 py-2.5 rounded-xl font-bold text-sm text-secondary hover:text-red border border-border-default hover:border-red/30 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          )}

          {/* File List */}
          {files.length > 0 && (
            <div className="flex-1 min-h-0 flex flex-col mt-2">
              <div className="text-xs font-bold text-secondary uppercase tracking-wider mb-2 px-1">
                {t('pages.removeMetadata.fileList')} ({files.length})
              </div>
              <div className="flex-none md:flex-1 overflow-x-auto md:overflow-x-hidden md:overflow-y-auto custom-scrollbar pr-1 md:-mr-1 flex flex-row md:flex-col gap-2 md:space-y-2 pb-2 md:pb-0">
                {files.map(item => (
                  <div
                    key={item.id}
                    onClick={() => setActiveId(item.id)}
                    className={cn(
                      "flex flex-col md:flex-row items-center md:items-start gap-1.5 md:gap-3 p-2 rounded-xl cursor-pointer transition-colors border w-24 md:w-auto shrink-0",
                      activeId === item.id
                        ? "bg-bg-subtle border-primary shadow-sm"
                        : "bg-white dark:bg-bg-surface border-border-default hover:border-border-strong"
                    )}
                  >
                    <div className="w-full aspect-square md:w-12 md:h-12 rounded-lg overflow-hidden bg-bg-muted shrink-0 relative">
                      <img src={item.preview} alt="" className="w-full h-full object-cover" />
                      {item.status === 'done' && (
                        <div className="absolute inset-0 bg-green-500/20 flex items-center justify-center">
                          <CheckCircle2 size={16} className="text-white drop-shadow-md md:w-5 md:h-5" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 w-full text-center md:text-left">
                      <div className="text-xs md:text-sm font-bold text-primary truncate mb-0.5" title={item.file.name}>
                        {item.file.name}
                      </div>
                      <div className="flex flex-col md:flex-row md:items-center gap-0.5 md:gap-2 text-[10px] md:text-xs">
                        {item.status === 'done' ? (
                          <span className="text-green-600 dark:text-green-400 font-medium">{t('pages.removeMetadata.statusDone')}</span>
                        ) : item.exifData ? (
                          <span className="text-orange-500 font-medium">{t('pages.removeMetadata.hasExif')}</span>
                        ) : (
                          <span className="text-gray-500">{t('pages.removeMetadata.noExif')}</span>
                        )}
                        <span className="hidden md:inline text-gray-400">•</span>
                        <span className="text-secondary opacity-75 md:opacity-100">{formatBytes(item.newSize || item.originalSize)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Content */}
      <div className="flex-1 min-w-0 min-h-0 overflow-y-auto custom-scrollbar p-4 sm:p-6 lg:p-8 relative">
        {!activeFile ? (
          <div className="absolute inset-0 z-10 overflow-y-auto custom-scrollbar flex flex-col items-center bg-transparent">
            <div className="w-full max-w-4xl px-4 pt-12 pb-16 flex flex-col items-center mx-auto">
              <div
                {...getRootProps()}
                className="w-full border-2 border-dashed border-border-default hover:border-teal-500 rounded-3xl flex flex-col items-center justify-center py-16 px-8 cursor-pointer hover:bg-white/50 dark:hover:bg-bg-surface/50 transition-all text-secondary shadow-sm hover:shadow-md group bg-white dark:bg-bg-surface mb-16"
              >
                <input {...getInputProps()} />
                <Upload size={32} className="text-teal-500 mb-4 group-hover:-translate-y-1 transition-transform" />
                <h3 className="text-xl font-bold text-primary mb-2">{t('pages.removeMetadata.uploadHint')}</h3>
                <p className="text-sm text-tertiary text-center">{t('pages.removeMetadata.uploadDesc')}</p>
              </div>
              <ToolArticleBody toolKey="removeMetadata" />
            </div>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-6">

            {/* Header / Main Preview */}
            <div className="bg-white dark:bg-bg-surface p-4 sm:p-6 rounded-2xl border border-border-default shadow-sm flex flex-col sm:flex-row gap-6 items-center sm:items-start">
              <div className="w-32 h-32 sm:w-48 sm:h-48 shrink-0 rounded-xl overflow-hidden bg-bg-muted border border-border-subtle relative">
                <img src={activeFile.preview} alt="" className="w-full h-full object-contain" />
              </div>

              <div className="flex-1 min-w-0 w-full">
                <h2 className="text-xl font-bold text-primary truncate mb-2">{activeFile.file.name}</h2>

                <div className="flex flex-wrap gap-4 mb-4">
                  <div className="flex flex-col">
                    <span className="text-xs text-secondary font-medium mb-1">{t('pages.removeMetadata.originalSize')}</span>
                    <span className="text-sm font-mono font-bold text-gray-700 dark:text-gray-300">
                      {formatBytes(activeFile.originalSize)}
                    </span>
                  </div>
                  {activeFile.newSize && (
                    <div className="flex flex-col">
                      <span className="text-xs text-secondary font-medium mb-1">{t('pages.removeMetadata.newSize')}</span>
                      <span className="text-sm font-mono font-bold text-green-600 dark:text-green-400">
                        {formatBytes(activeFile.newSize)}
                      </span>
                    </div>
                  )}
                </div>

                {activeFile.status === 'done' ? (
                  <div className="inline-flex items-center gap-2 px-3 py-2 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-lg text-sm font-bold border border-green-200 dark:border-green-800">
                    <CheckCircle2 size={18} />
                    {t('pages.removeMetadata.safeToShare')}
                  </div>
                ) : activeFile.exifData ? (
                  <div className="inline-flex items-center gap-2 px-3 py-2 bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 rounded-lg text-sm font-bold border border-orange-200 dark:border-orange-800">
                    <AlertTriangle size={18} />
                    {t('pages.removeMetadata.hasExif')} ({Object.keys(activeFile.exifData).length} tags)
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-lg text-sm font-bold border border-border-default">
                    <FileImage size={18} />
                    {t('pages.removeMetadata.noExif')}
                  </div>
                )}
              </div>

              {/* Single Download Action */}
              {activeFile.status === 'done' && (
                <button
                  onClick={() => handleDownloadSingle(activeFile)}
                  className="shrink-0 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm bg-teal-600 text-white hover:bg-teal-700 transition-colors shadow-sm"
                >
                  <Download size={16} />
                  {t('pages.removeMetadata.download')}
                </button>
              )}
            </div>

            {/* EXIF Data Display */}
            <div className="bg-white dark:bg-bg-surface rounded-2xl border border-border-default overflow-hidden shadow-sm">
              <div className="px-5 py-4 border-b border-border-default bg-bg-muted flex items-center justify-between">
                <h3 className="font-bold text-primary text-sm">
                  {activeFile.status === 'done' ? t('pages.removeMetadata.cleared') : t('pages.removeMetadata.originalData')}
                </h3>
              </div>

              <div className="overflow-x-auto custom-scrollbar">
                <div className="min-w-[400px]">
                  {activeFile.status === 'done' || !activeFile.exifData ? (
                    <div className="p-12 flex flex-col items-center justify-center text-center opacity-60">
                      <ShieldCheck size={48} className="text-green-500 mb-4" />
                      <p className="text-sm font-bold text-gray-600 dark:text-gray-300">
                        {t('pages.removeMetadata.noExif')}
                      </p>
                    </div>
                  ) : (
                    <table className="w-full text-left border-collapse">
                      <tbody className="divide-y divide-border-default">
                        {Object.entries(activeFile.exifData).map(([k, v]) => {
                          let val = v
                          if (val instanceof Date) val = val.toLocaleString()
                          else if (typeof val === 'object' && val !== null) val = JSON.stringify(val)
                          else val = String(val)

                          return (
                            <tr key={k} className="hover:bg-bg-subtle transition-colors">
                              <td className="px-5 py-3 text-sm text-secondary font-medium border-r border-border-default break-words w-[180px]">
                                {k}
                              </td>
                              <td className="px-5 py-3 text-sm text-primary font-mono break-all">
                                {String(val)}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>

          </div>
        )}
      </div>

      <button
        onClick={() => setShowArticle(true)}
        className="hidden md:flex absolute top-4 right-4 z-[100] items-center justify-center w-9 h-9 bg-white/90 dark:bg-[#1a1a1a]/90 backdrop-blur-md text-secondary hover:text-blue rounded-full border border-border-default shadow-md transition-all"
        title={t('pages.removeMetadata.article.introTitle', 'Tool Instructions')}
      >
        <HelpCircle size={20} />
      </button>

      <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="removeMetadata" />
    </div>
  )
}
