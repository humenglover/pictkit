import { useState, useRef, useCallback, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Upload, Download, Image as ImageIcon, Trash2 } from "lucide-react"
import { ImageCompareViewer } from "@/components/ImageCompareViewer"
import { saveAs } from "file-saver"

const BLUR_TYPES = [
  { key: 'gaussian', labelKey: 'pages.blur.gaussian' },
  { key: 'mosaic', labelKey: 'pages.blur.mosaic' },
  { key: 'motion', labelKey: 'pages.blur.motion' },
]

async function applyBlur(file: File, type: string, strength: number): Promise<{ url: string; file: File; w: number; h: number }> {
  const bmp = await createImageBitmap(file)
  const c = new OffscreenCanvas(bmp.width, bmp.height)
  const ctx = c.getContext("2d")!
  ctx.filter = type === 'mosaic' ? 'none' : `blur(${strength}px)`

  if (type === 'mosaic') {
    const s = Math.max(2, Math.floor(strength))
    const sw = Math.ceil(bmp.width / s), sh = Math.ceil(bmp.height / s)
    const tmp = new OffscreenCanvas(sw, sh); tmp.getContext("2d")!.drawImage(bmp, 0, 0, sw, sh)
    ctx.imageSmoothingEnabled = false; ctx.drawImage(tmp, 0, 0, bmp.width, bmp.height)
  } else if (type === 'motion') {
    ctx.filter = 'none'
    const dx = strength * 2; ctx.drawImage(bmp, 0, 0)
    ctx.globalAlpha = 0.4
    for (let i = 1; i <= 5; i++) ctx.drawImage(bmp, dx * i / 5, 0)
    ctx.globalAlpha = 1
  } else {
    ctx.drawImage(bmp, 0, 0)
  }
  bmp.close()
  const blob = await c.convertToBlob({ type: "image/png" })
  const f = new File([blob], "blurred.png", { type: "image/png" })
  return { url: URL.createObjectURL(f), file: f, w: c.width, h: c.height }
}

export default function BlurPage() {
  const { t } = useTranslation()
  const [file, setFile] = useState<File | null>(null)
  const [prev, setPrev] = useState<string | null>(null)
  const [info, setInfo] = useState<any>(null)
  const [type, setType] = useState('gaussian')
  const [strength, setStrength] = useState(5)
  const [result, setResult] = useState<any>(null)
  const [proc, setProc] = useState(false)
  const fr = useRef<HTMLInputElement>(null)

  const handleFile = useCallback((f: File) => {
    if (!f.type.startsWith('image/')) return
    setFile(f); setPrev(URL.createObjectURL(f)); setResult(null)
    const i = new Image(); i.onload = () => setInfo({ w: i.width, h: i.height, s: f.size, n: f.name }); i.src = URL.createObjectURL(f)
  }, [])

  useEffect(() => { if (!file) return; setProc(true); applyBlur(file, type, strength).then(r => { setResult(r); setProc(false) }) }, [file, type, strength])

  const download = () => { if (!result || !file) return; const base = file.name.replace(/\.[^.]+$/, ''); saveAs(result.file, `${base}_blurred.png`) }
  const fmt = (b: number) => b > 1e6 ? `${(b / 1e6).toFixed(2)}MB` : b > 1e3 ? `${(b / 1e3).toFixed(1)}KB` : `${b}B`

  const sidebar = (
    <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col">
      <div className="flex-1 p-5 space-y-5">
        <div>
          <label className="text-xs font-semibold text-primary block mb-2.5">{t('pages.blur.type')}</label>
          <div className="grid grid-cols-3 gap-1.5">
            {BLUR_TYPES.map(bt => (
              <button key={bt.key} onClick={() => setType(bt.key)}
                className={`py-2 text-[11px] font-medium rounded-lg border transition-colors ${type === bt.key ? 'bg-blue-muted border-blue text-blue' : 'bg-bg-muted border-border-default text-secondary hover:text-primary'}`}>
                {t(bt.labelKey)}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs mb-2"><span className="font-semibold">{t('pages.blur.strength')}</span><span className="text-blue font-bold">{strength}px</span></div>
          <input type="range" min="1" max="50" step="0.5" value={strength} onChange={e => setStrength(+e.target.value)} className="w-full accent-blue h-1.5 bg-bg-muted rounded-lg" />
        </div>
      </div>
      <div className="p-4 border-t border-border-default bg-white dark:bg-bg-surface shrink-0 space-y-2">
        {proc && <div className="text-center text-xs text-blue animate-pulse">{t('pages.compress.processing')}</div>}
        <button onClick={download} disabled={!result} className="w-full py-3.5 bg-blue hover:opacity-90 disabled:opacity-40 text-white font-bold text-sm rounded-xl shadow-md flex items-center justify-center gap-2"><Download size={16} />{t('pages.compress.download')}</button>
        <button onClick={() => { setFile(null); setPrev(null); setInfo(null); setResult(null) }} className="w-full py-2 text-xs text-secondary hover:text-red flex items-center justify-center gap-1"><Trash2 size={12} />{t('pages.compress.clear')}</button>
      </div>
    </div>
  )

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-0 min-w-0 bg-bg-base overflow-hidden">
      <input type="file" ref={fr} className="hidden" accept="image/*" onChange={e => { if (e.target.files?.[0]) { handleFile(e.target.files[0]); e.target.value = '' } }} />
      <div className="hidden md:flex flex-col w-[260px] lg:w-[300px] shrink-0 bg-white dark:bg-bg-surface border-r border-border-default z-10">
        <div className="px-4 py-3 border-b border-border-default shrink-0"><h2 className="text-sm font-bold text-primary flex items-center gap-2"><ImageIcon size={16} className="text-blue" />{t('tools.blurImage')}</h2></div>
        {sidebar}
      </div>
      <div className="flex-1 flex flex-col bg-white dark:bg-bg-base overflow-hidden">
        {prev ? (
          <div className="flex-1 min-h-0">
            {result ? <ImageCompareViewer originalUrl={prev} processedUrl={result.url} originalLabel={t('pages.compress.original')} originalSize={info ? `${info.w}×${info.h} | ${fmt(info.s)}` : ''} processedLabel={t('pages.compress.compressed')} processedSize={`${result.w}×${result.h} | ${fmt(result.file.size)}`} fileName={info?.n} fileExtension={info?.n?.split('.').pop()} dimensions={info ? `${info.w}×${info.h}` : ''} fileSize={info ? fmt(info.s) : ''} className="flex-1 min-h-0" onDownload={download} onReplace={() => fr.current?.click()} />
              : <div className="flex-1 flex items-center justify-center"><img src={prev} className="max-w-full max-h-full object-contain p-4" alt="" /></div>}
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center p-8"><div onClick={() => fr.current?.click()} className="w-full max-w-lg border-2 border-dashed border-border-default hover:border-blue/50 rounded-3xl flex flex-col items-center justify-center p-12 cursor-pointer bg-white dark:bg-bg-surface shadow-sm"><Upload size={28} className="text-blue mb-4" /><h3 className="text-lg font-bold">{t('pages.compress.uploadHint')}</h3></div></div>
        )}
      </div>
      <div className="md:hidden flex flex-col bg-white dark:bg-bg-surface border-t border-border-default shrink-0 max-h-[45vh]">{sidebar}</div>
    </div>
  )
}
