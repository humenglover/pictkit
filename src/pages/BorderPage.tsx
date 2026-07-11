import { useState, useRef, useCallback, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Upload, Download, Image as ImageIcon, Trash2 } from "lucide-react"
import { ImageCompareViewer } from "@/components/ImageCompareViewer"
import { saveAs } from "file-saver"

async function addBorder(file: File, width: number, color: string, radius: number): Promise<{ url: string; file: File; w: number; h: number }> {
  const bmp = await createImageBitmap(file)
  const c = new OffscreenCanvas(bmp.width + width * 2, bmp.height + width * 2)
  const ctx = c.getContext("2d")!
  if (radius > 0) { ctx.beginPath(); const r = Math.min(radius, c.width / 2, c.height / 2); ctx.moveTo(r, 0); ctx.lineTo(c.width - r, 0); ctx.quadraticCurveTo(c.width, 0, c.width, r); ctx.lineTo(c.width, c.height - r); ctx.quadraticCurveTo(c.width, c.height, c.width - r, c.height); ctx.lineTo(r, c.height); ctx.quadraticCurveTo(0, c.height, 0, c.height - r); ctx.lineTo(0, r); ctx.quadraticCurveTo(0, 0, r, 0); ctx.closePath(); ctx.clip() }
  ctx.fillStyle = color; ctx.fillRect(0, 0, c.width, c.height)
  ctx.drawImage(bmp, width, width); bmp.close()
  const blob = await c.convertToBlob({ type: "image/png" }); const f = new File([blob], "bordered.png", { type: "image/png" })
  return { url: URL.createObjectURL(f), file: f, w: c.width, h: c.height }
}

export default function BorderPage() {
  const { t } = useTranslation()
  const [file, setFile] = useState<File | null>(null); const [prev, setPrev] = useState<string | null>(null); const [info, setInfo] = useState<any>(null)
  const [width, setWidth] = useState(20); const [color, setColor] = useState('#ffffff'); const [radius, setRadius] = useState(0)
  const [result, setResult] = useState<any>(null); const [proc, setProc] = useState(false)
  const fr = useRef<HTMLInputElement>(null)
  const handleFile = useCallback((f: File) => { if (!f.type.startsWith('image/')) return; setFile(f); setPrev(URL.createObjectURL(f)); const i = new Image(); i.onload = () => setInfo({ w: i.width, h: i.height, s: f.size, n: f.name }); i.src = URL.createObjectURL(f) }, [])
  useEffect(() => { if (!file) return; setProc(true); addBorder(file, width, color, radius).then(r => { setResult(r); setProc(false) }) }, [file, width, color, radius])
  const download = () => { if (!result || !file) return; const base = file.name.replace(/\.[^.]+$/, ''); saveAs(result.file, `${base}_bordered.png`) }
  const fmt = (b: number) => b > 1e6 ? `${(b / 1e6).toFixed(2)}MB` : b > 1e3 ? `${(b / 1e3).toFixed(1)}KB` : `${b}B`

  const sidebar = (
    <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col">
      <div className="flex-1 p-5 space-y-5">
        <div><div className="flex justify-between text-xs mb-2"><span className="font-semibold">Width</span><span className="text-blue font-bold">{width}px</span></div><input type="range" min="1" max="100" value={width} onChange={e => setWidth(+e.target.value)} className="w-full accent-blue h-1.5 bg-bg-muted rounded-lg" /></div>
        <div><div className="flex justify-between text-xs mb-2"><span className="font-semibold">Radius</span><span className="text-blue font-bold">{radius}px</span></div><input type="range" min="0" max="100" value={radius} onChange={e => setRadius(+e.target.value)} className="w-full accent-blue h-1.5 bg-bg-muted rounded-lg" /></div>
        <div className="flex items-center justify-between"><span className="text-xs font-semibold">Color</span><input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-8 h-8 rounded cursor-pointer border-0 p-0" /></div>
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
      <div className="hidden md:flex flex-col w-[260px] lg:w-[300px] shrink-0 bg-white dark:bg-bg-surface border-r border-border-default z-10"><div className="px-4 py-3 border-b shrink-0"><h2 className="text-sm font-bold text-primary flex items-center gap-2"><ImageIcon size={16} className="text-blue" />{t('tools.addBorder')}</h2></div>{sidebar}</div>
      <div className="flex-1 flex flex-col bg-white dark:bg-bg-base overflow-hidden">
        {prev ? (<div className="flex-1 min-h-0">{result ? <ImageCompareViewer originalUrl={prev} processedUrl={result.url} originalLabel={t('pages.compress.original')} originalSize={info ? `${info.w}×${info.h} | ${fmt(info.s)}` : ''} processedLabel={t('pages.compress.compressed')} processedSize={`${result.w}×${result.h} | ${fmt(result.file.size)}`} fileName={info?.n} fileExtension={info?.n?.split('.').pop()} dimensions={info ? `${info.w}×${info.h}` : ''} fileSize={info ? fmt(info.s) : ''} className="flex-1 min-h-0" onDownload={download} onReplace={() => fr.current?.click()} /> : <div className="flex-1 flex items-center justify-center"><img src={prev} className="max-w-full max-h-full object-contain p-4" alt="" /></div>}</div>) : (<div className="flex-1 flex items-center justify-center p-8"><div onClick={() => fr.current?.click()} className="w-full max-w-lg border-2 border-dashed border-border-default hover:border-blue/50 rounded-3xl flex flex-col items-center justify-center p-12 cursor-pointer bg-white dark:bg-bg-surface shadow-sm"><Upload size={28} className="text-blue mb-4" /><h3 className="text-lg font-bold">{t('pages.compress.uploadHint')}</h3></div></div>)}
      </div>
      <div className="md:hidden flex flex-col bg-white dark:bg-bg-surface border-t border-border-default shrink-0 max-h-[45vh]">{sidebar}</div>
    </div>
  )
}
