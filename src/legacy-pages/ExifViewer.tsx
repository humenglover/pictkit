"use client";

import React, { useState, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, ShieldCheck, Trash2, Plus, Image as ImageIcon, HelpCircle, Upload } from 'lucide-react'
import exifr from 'exifr'
import { cn } from '@/utils'
import { saveAs } from 'file-saver'
import { ToolArticleDialog, ToolArticleBody } from '@/components/ToolArticleDialog'

type ExifData = any
type TabKey = 'camera' | 'lens' | 'params' | 'time' | 'gps' | 'image' | 'all'

const tabs: { key: TabKey, labelKey: string }[] = [
  { key: 'camera', labelKey: 'pages.exif.tabCamera' },
  { key: 'gps', labelKey: 'pages.exif.tabGps' },
  { key: 'params', labelKey: 'pages.exif.tabParams' },
  { key: 'time', labelKey: 'pages.exif.tabTime' },
  { key: 'lens', labelKey: 'pages.exif.tabLens' },
  { key: 'image', labelKey: 'pages.exif.tabImage' },
  { key: 'all', labelKey: 'pages.exif.tabAll' },
]

export default function ExifViewer() {
  const { t } = useTranslation()
  
  interface ExifFile {
    id: string
    file: File
    url: string
    data: ExifData | null
    status: 'pending' | 'success' | 'error'
  }
  
  const [files, setFiles] = useState<ExifFile[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  
  const [activeTab, setActiveTab] = useState<TabKey>('all')
  const [showArticle, setShowArticle] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const taskUrlsRef = useRef<Set<string>>(new Set())

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      taskUrlsRef.current.forEach(url => URL.revokeObjectURL(url))
    }
  }, [])

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFiles = Array.from(e.target.files)
      
      const newFiles: ExifFile[] = selectedFiles.map(f => {
        const url = URL.createObjectURL(f)
        taskUrlsRef.current.add(url)
        return {
          id: Math.random().toString(36).substring(2, 9),
          file: f,
          url,
          data: null,
          status: 'pending'
        }
      })
      
      setFiles(prev => [...prev, ...newFiles])
      
      const currentActiveId = activeId || newFiles[0].id
      if (!activeId) setActiveId(currentActiveId)

      for (const item of newFiles) {
        try {
          const parsed = await exifr.parse(item.file, {
            tiff: true, xmp: true, icc: true, iptc: true, exif: true, gps: true
          })
          
          setFiles(prev => prev.map(f => f.id === item.id ? { ...f, data: parsed || {}, status: 'success' } : f))

          // Auto select tab based on available data for the active file
          if (currentActiveId === item.id) {
            if (parsed?.latitude) {
              setActiveTab('gps')
            } else if (parsed?.Make || parsed?.Model) {
              setActiveTab('camera')
            } else {
              setActiveTab('all')
            }
          }
        } catch (error) {
          console.error("EXIF Parse error:", error)
          setFiles(prev => prev.map(f => f.id === item.id ? { ...f, data: {}, status: 'error' } : f))
        }
      }
    }
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleClear = () => {
    taskUrlsRef.current.forEach(url => URL.revokeObjectURL(url))
    taskUrlsRef.current.clear()
    setFiles([])
    setActiveId(null)
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }
  
  const activeFile = files.find(f => f.id === activeId) || files[0]

  const exportJSON = () => {
    if (!activeFile?.data) return
    const blob = new Blob([JSON.stringify(activeFile.data, null, 2)], { type: 'application/json' })
    const fileName = activeFile.file.name.replace(/\.[^.]+$/, '') ?? 'image'
    saveAs(blob, `${fileName}_exif.json`)
  }

  const exportCSV = () => {
    if (!activeFile?.data) return
    let csv = 'Key,Value\n'
    Object.entries(activeFile.data).forEach(([k, v]) => {
      const val = v instanceof Date ? v.toISOString() : String(v)
      const valStr = val.replace(/"/g, '""')
      csv += `"${k}","${valStr}"\n`
    })
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const fileName = activeFile.file.name.replace(/\.[^.]+$/, '') ?? 'image'
    saveAs(blob, `${fileName}_exif.csv`)
  }

  // Map keys to specific tabs
  const getTabKeys = (tab: TabKey): string[] => {
    switch (tab) {
      case 'camera':
        return ['Make', 'Model', 'Software', 'HostComputer', 'SerialNumber', 'CameraSerialNumber', 'DroneModel', 'DroneSerialNumber', 'LensInfo']
      case 'lens':
        return ['Lens', 'LensModel', 'LensMake', 'FocalLengthIn35mmFormat', 'MaxApertureValue']
      case 'params':
        return ['FNumber', 'ExposureTime', 'ISO', 'FocalLength', 'Flash', 'WhiteBalance', 'ExposureProgram', 'MeteringMode', 'ColorSpace', 'ExposureCompensation', 'ShutterSpeedValue', 'ApertureValue', 'LightSource', 'ExposureMode', 'DigitalZoomRatio', 'SceneCaptureType', 'GainControl', 'Contrast', 'Saturation', 'Sharpness', 'GimbalRollDegree', 'GimbalYawDegree', 'GimbalPitchDegree', 'FlightRollDegree', 'FlightYawDegree', 'FlightPitchDegree', 'FlightXSpeed', 'FlightYSpeed', 'FlightZSpeed']
      case 'time':
        return ['DateTimeOriginal', 'CreateDate', 'ModifyDate', 'OffsetTime']
      case 'gps':
        return ['latitude', 'longitude', 'GPSLatitude', 'GPSLongitude', 'GpsLatitude', 'GpsLongitude', 'GPSAltitude', 'GPSDateStamp', 'GpsStatus', 'GPSStatus', 'AltitudeType', 'AbsoluteAltitude', 'RelativeAltitude', 'GPSVersionID', 'GPSLatitudeRef', 'GPSLongitudeRef', 'GPSAltitudeRef', 'GPSMapDatum']
      case 'image':
        return ['ImageWidth', 'ImageHeight', 'ExifImageWidth', 'ExifImageHeight', 'Orientation', 'ResolutionUnit', 'XResolution', 'YResolution', 'format', 'Version', 'ImageSource', 'FileSource', 'SceneType', 'ImageDescription']
      case 'all':
      default:
        return Object.keys(activeFile?.data || {})
    }
  }

  const renderTable = (keys: string[]) => {
    if (!activeFile?.data) return null

    // Filter to keys that actually exist
    const activeKeys = keys.filter(k => activeFile.data[k] !== undefined)

    if (activeKeys.length === 0) {
      return (
        <div className="py-12 text-center text-secondary">
          <p>{t('pages.exif.noData')}</p>
        </div>
      )
    }

    return (
      <div className="bg-white dark:bg-bg-surface rounded-2xl border border-border-default overflow-hidden shadow-sm">
        <div className="overflow-x-auto custom-scrollbar">
          <div className="min-w-[500px]">
            <table className="w-full text-left border-collapse">
              <thead className="bg-bg-muted border-b border-border-default">
                <tr>
                  <th className="px-5 py-3 text-sm font-bold text-primary w-[200px] border-r border-border-default">{t('pages.exif.tagName')}</th>
                  <th className="px-5 py-3 text-sm font-bold text-primary">{t('pages.exif.tagValue')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {activeKeys.map((k) => {
                  let val = activeFile.data[k]
                  if (val instanceof Date) {
                    val = val.toLocaleString()
                  } else if (Array.isArray(val) || typeof val === 'object') {
                    val = JSON.stringify(val)
                  } else {
                    val = String(val)
                  }
                  
                  return (
                    <tr key={k} className="hover:bg-bg-muted/50 transition-colors">
                      <td className="px-5 py-3.5 text-sm text-secondary font-medium border-r border-border-default break-words w-[200px]">
                        {t(`pages.exif.tags.${k}`, k)}
                        <div className="text-[10px] text-tertiary mt-0.5 opacity-60 font-mono">{k}</div>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-primary font-mono break-all">
                        <div className="flex items-center gap-3">
                          <span>{val}</span>
                          {k === 'latitude' && activeFile.data['longitude'] !== undefined && (
                            <a
                              href={`https://www.google.com/maps?q=${activeFile.data['latitude']},${activeFile.data['longitude']}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs text-blue underline hover:text-blue/80 shrink-0"
                            >
                              {t('pages.exif.viewOnMap')}
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    )
  }

  const renderSidebarContent = () => {
    return (
      <div className="p-4 md:p-5 space-y-4 md:space-y-6 flex flex-col min-h-0">
        {/* Trust Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-900 text-green-700 dark:text-green-400 rounded-full text-xs font-bold shadow-sm w-full justify-center shrink-0">
          <ShieldCheck size={14} />
          {t('pages.exif.localProcessingShort')}
        </div>

        {files.length === 0 ? (
          <div className="bg-bg-muted rounded-2xl border border-border-default border-dashed p-8 flex flex-col items-center justify-center text-tertiary">
            <ImageIcon size={32} className="mb-3 opacity-50" />
            <span className="text-sm font-bold opacity-80">{t('pages.exif.noImage', 'No image loaded')}</span>
          </div>
        ) : (
          <>
            {/* Image Card */}
            <div className="bg-white dark:bg-bg-surface p-3 rounded-2xl border border-border-default shadow-sm flex flex-row md:flex-col items-center md:items-stretch gap-3 md:gap-0 shrink-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-full md:h-auto md:aspect-square shrink-0 rounded-xl overflow-hidden bg-bg-muted md:mb-4 border border-border-subtle relative">
                <img src={activeFile.url} alt="Preview" className="w-full h-full object-cover md:object-contain" />
              </div>
              <div className="px-1 min-w-0 flex-1">
                <div className="font-bold text-primary truncate text-sm mb-1" title={activeFile.file.name}>{activeFile.file.name}</div>
                <div className="text-xs text-secondary">{formatBytes(activeFile.file.size)}</div>
              </div>
            </div>

            {/* Filmstrip for multiple files */}
            {files.length > 1 && (
              <div className="shrink-0 w-full overflow-x-auto custom-scrollbar flex items-center gap-2 pb-2">
                {files.map(f => (
                  <button
                    key={f.id}
                    onClick={() => setActiveId(f.id)}
                    className={cn(
                      "w-12 h-12 shrink-0 rounded-lg overflow-hidden border-2 transition-all",
                      activeId === f.id ? "border-teal-500 shadow-sm" : "border-transparent opacity-60 hover:opacity-100"
                    )}
                  >
                    <img src={f.url} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col gap-3 shrink-0">
              <div className="flex gap-2 sm:gap-3">
                <button
                  onClick={exportJSON}
                  className="flex-1 flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-teal-600 text-teal-700 dark:text-teal-400 font-bold text-xs sm:text-sm hover:bg-teal-50 dark:hover:bg-teal-900/30 transition-colors bg-transparent outline-none"
                >
                  {t('pages.exif.exportJson')}
                </button>
                <button
                  onClick={exportCSV}
                  className="flex-1 flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl border border-teal-600 text-teal-700 dark:text-teal-400 font-bold text-xs sm:text-sm hover:bg-teal-50 dark:hover:bg-teal-900/30 transition-colors bg-transparent outline-none"
                >
                  {t('pages.exif.exportCsv')}
                </button>
              </div>
              <div className="flex items-center gap-4 px-1 mt-1 sm:mt-2">
                <button
                  onClick={handleClear}
                  className="text-secondary hover:text-red flex items-center gap-1.5 text-xs sm:text-sm font-medium transition-colors outline-none"
                >
                  <Trash2 size={16} /> {t('pages.split.clear')}
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-primary hover:text-blue flex items-center gap-1 text-xs sm:text-sm font-bold transition-colors outline-none"
                >
                  <Plus size={16} /> {t('pages.exif.addMore')}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    )
  }

  const renderMainContent = () => {
    if (files.length === 0) {
      return (
        <div className="absolute inset-0 z-10 overflow-y-auto custom-scrollbar flex flex-col items-center bg-transparent">
          <div className="w-full max-w-4xl px-4 pt-12 pb-16 flex flex-col items-center mx-auto">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="w-full border-2 border-dashed border-border-default hover:border-teal-500 rounded-3xl flex flex-col items-center justify-center py-16 px-8 cursor-pointer hover:bg-white/50 dark:hover:bg-bg-surface/50 transition-all text-secondary shadow-sm hover:shadow-md group bg-white dark:bg-bg-surface mb-16"
            >
              <Upload size={32} className="text-teal-500 mb-4 group-hover:-translate-y-1 transition-transform" />
              <h3 className="text-xl font-bold text-primary mb-2">{t('pages.split.uploadHint')}</h3>
              <p className="text-sm text-tertiary text-center mb-6">{t('pages.split.uploadDesc')} · {t('pages.exif.supportedFormats')}</p>

              <div className="flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-full text-[11px] font-medium">
                <ShieldCheck size={14} />
                {t('pages.exif.localProcessing')}
              </div>
            </div>
            <ToolArticleBody toolKey="exif" />
          </div>
        </div>
      )
    }

    const hasGps = activeFile?.data?.latitude !== undefined
    const totalTags = activeFile?.data ? Object.keys(activeFile.data).length : 0

    return (
      <div className="flex-1 min-w-0 min-h-0 overflow-y-auto custom-scrollbar p-3 sm:p-5 lg:p-8 space-y-3 sm:space-y-6">
        {/* GPS Privacy Warning */}
        {hasGps && (
          <div className="flex items-start gap-2 sm:gap-3 p-3 sm:p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-900 rounded-xl sm:rounded-2xl text-orange-800 dark:text-orange-300">
            <AlertTriangle size={16} className="shrink-0 mt-0.5 sm:w-5 sm:h-5" />
            <div>
              <div className="font-bold text-xs sm:text-sm mb-0.5 sm:mb-1">{t('pages.exif.privacyWarning')}</div>
              <div className="text-[10px] sm:text-xs opacity-90 leading-tight">{t('pages.exif.privacyDesc')}</div>
            </div>
          </div>
        )}

        {/* Status Badges */}
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          <div className="px-2 sm:px-3 py-0.5 sm:py-1 bg-blue/10 text-blue rounded-full text-[10px] sm:text-xs font-bold border border-blue/20">
            {t('pages.exif.tagsFound', { count: totalTags })}
          </div>
          {hasGps && (
            <div className="px-2 sm:px-3 py-0.5 sm:py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-full text-[10px] sm:text-xs font-bold border border-orange-200 dark:border-orange-800">
              {t('pages.exif.gpsData')}
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {tabs.map(tab => {
            const isActive = activeTab === tab.key
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-bold transition-all outline-none border",
                  isActive
                    ? "bg-teal-600 text-white border-teal-600 shadow-sm"
                    : "bg-white dark:bg-bg-surface text-secondary border-border-default hover:border-teal-300 hover:text-primary"
                )}
              >
                {t(tab.labelKey)}
              </button>
            )
          })}
        </div>

        {/* Data Table */}
        {renderTable(getTabKeys(activeTab))}
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden theme-transition w-full">
      <input
        type="file"
        multiple
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/tiff"
        className="hidden"
      />

      {/* Mobile Header */}
      <div className="md:hidden px-4 py-3 border-b border-border-default flex items-center justify-between shrink-0 bg-white dark:bg-bg-surface z-20 shadow-sm">
        <h2 className="text-sm font-bold text-primary flex items-center gap-2">
          <ImageIcon size={16} className="text-blue" />
          {t("pages.exif.title", "EXIF Viewer")}
        </h2>
        <button onClick={() => setShowArticle(true)} className="p-1.5 text-tertiary hover:text-blue transition-colors rounded-full bg-bg-muted">
          <HelpCircle size={15} />
        </button>
      </div>

      {/* Left Sidebar */}
      <div className={cn(
        "flex-col w-full md:w-[280px] lg:w-[320px] shrink-0 bg-white dark:bg-bg-surface md:border-r border-b md:border-b-0 border-border-default z-10 md:overflow-y-auto custom-scrollbar",
        files.length === 0 ? "hidden md:flex" : "flex"
      )}>
        {renderSidebarContent()}
      </div>

      {/* Right Content / Main Canvas */}
      <div className="flex-1 flex flex-col relative bg-bg-muted/10 overflow-hidden z-0">
        <button
          onClick={() => setShowArticle(true)}
          className="hidden md:flex absolute top-4 right-4 z-[100] items-center justify-center w-9 h-9 bg-white/90 dark:bg-[#1a1a1a]/90 backdrop-blur-md text-secondary hover:text-teal-600 rounded-full border border-border-default shadow-md transition-all"
          title={t('pages.exif.article.introTitle', 'Tool Instructions')}
        >
          <HelpCircle size={20} />
        </button>
        {renderMainContent()}
      </div>

      <ToolArticleDialog open={showArticle} onClose={() => setShowArticle(false)} toolKey="exif" />
    </div>
  )
}
