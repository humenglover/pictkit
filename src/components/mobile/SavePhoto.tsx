'use client'
import { useEffect, useMemo, useState } from 'react'
import { Check, Download, Share2, Link2, X } from 'lucide-react'
import { Sheet } from './Sheet'
import { useDirectory } from '../layout/ToolContext'
import { byteSize, boundScale, encode, extent, type Picture, type Edits } from './photo'

export function SavePhoto({ pic, edit, close }: { pic: Picture; edit: Edits; close: () => void }) {
  const zh = useDirectory().lang === 'zh'
  const { w, h } = extent(pic.image, edit)
  const max = boundScale(w, h)
  const [width, setWidth] = useState(String(Math.floor(w * Math.min(1, max)) || 1))
  const [quality, qualityTo] = useState(92),
    [format, change] = useState(pic.file.type === 'image/png' || (edit.radius && !edit.border) ? 'png' : 'jpeg')
  const [message, notice] = useState(''),
    [done, saved] = useState(false)
  const scale = Number(width) / w
  const allowed = scale > 0 && scale <= max
  const job = useMemo(() => ({ format, quality, scale }), [format, quality, scale])
  const [result, setResult] = useState<{ job: typeof job; file: File }>()
  const file = result?.job === job ? result.file : undefined
  useEffect(() => {
    let valid = true
    saved(false)
    notice('')
    if (!allowed) return
    const id = setTimeout(async () => {
      try {
        const file = await encode(pic, edit, format, quality, scale)
        if (valid) setResult({ job, file })
      } catch {
        if (valid) notice(zh ? '导出失败，请缩小尺寸或更换格式。' : 'Try a smaller size or a different format.')
      }
    }, 175)
    return () => {
      valid = false
      clearTimeout(id)
    }
  }, [job, pic, edit, zh, allowed, format, quality, scale])
  function download() {
    if (!file) return
    const url = URL.createObjectURL(file),
      link = document.createElement('a')
    link.href = url
    link.download = file.name
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
    saved(true)
  }
  async function share() {
    if (!file) return
    try {
      await navigator.share({ files: [file] })
      saved(true)
    } catch (err) {
      if ((err as Error).name !== 'AbortError')
        notice(zh ? '无法分享，请使用下载。' : 'Sharing failed. Try downloading.')
    }
  }
  return (
    <Sheet title={zh ? '导出照片' : 'Export photo'} close={close}>
      <header className="m-title">
        <strong>{zh ? '导出照片' : 'Export photo'}</strong>
        <button aria-label={zh ? '关闭' : 'Close'} onClick={close}>
          <X />
        </button>
      </header>
      <div className="m-export">
        <div className="m-line">
          <strong>{zh ? '格式' : 'Format'}</strong>
          <output aria-live="polite">
            {byteSize(pic.file.size)} → {file ? byteSize(file.size) : '…'}
          </output>
        </div>
        <div className="m-pair">
          {['jpeg', 'png', 'webp'].map((f) => (
            <button key={f} aria-pressed={format === f} onClick={() => change(f)}>
              {f === 'jpeg' ? 'JPG' : f === 'png' ? 'PNG' : 'WebP'}
            </button>
          ))}
        </div>
        {format !== 'png' && (
          <label className="m-range">
            {zh ? '画质' : 'Quality'}
            <input
              type="range"
              min={10}
              max={100}
              value={quality}
              onChange={(e) => qualityTo(+e.target.value)}
            />
            <output>{quality}%</output>
          </label>
        )}
        <div className="m-line">
          <strong>{zh ? '尺寸' : 'Dimensions'}</strong>
          <button onClick={() => setWidth(String(Math.floor(w * Math.min(1, max)) || 1))}>
            {max < 1 ? (zh ? '最大' : 'Max') : zh ? '原尺寸' : 'Original'}
          </button>
        </div>
        <div className="m-resolution">
          <input
            inputMode="numeric"
            aria-label={zh ? '宽度' : 'Width'}
            value={width}
            onChange={(e) => setWidth(e.target.value.replace(/\D/g, '').slice(0, 5))}
          />
          <Link2 size={17} />
          <output>{allowed ? Math.max(1, Math.round(h * scale)) : '—'}</output> px
        </div>
        <div className="m-pair">
          {[0.25, 0.5, 0.75, 1].map((s) => (
            <button
              key={s}
              disabled={s > max}
              aria-pressed={+width === Math.round(w * s)}
              onClick={() => setWidth(String(Math.max(1, Math.round(w * s))))}
            >
              {s * 100}%
            </button>
          ))}
        </div>
        {(!allowed || max < 1) && (
          <p>
            {zh ? '此设备导出宽度上限为 ' : 'Maximum export width is '}
            {Math.floor(w * max)} px
          </p>
        )}
        {message && <p role="alert">{message}</p>}
        <div className="m-pair m-save-row">
          {typeof navigator.canShare === 'function' && (!file || navigator.canShare({ files: [file] })) && (
            <button disabled={!file} onClick={share}>
              <Share2 />
              {zh ? '分享' : 'Share'}
            </button>
          )}
          <button className="m-primary m-download" disabled={!file} onClick={download}>
            {done ? <Check /> : <Download />}
            {done ? (zh ? '再次下载' : 'Download again') : zh ? '下载图片' : 'Download'}
          </button>
        </div>
        {done && (
          <button className="m-done" onClick={close}>
            {zh ? '继续编辑' : 'Keep editing'}
          </button>
        )}
      </div>
    </Sheet>
  )
}
