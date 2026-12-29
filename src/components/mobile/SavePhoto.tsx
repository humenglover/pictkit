'use client'
import { useEffect, useMemo, useState } from 'react'
import { Check, Copy, Download, Share2, Link2, X } from 'lucide-react'
import { Sheet } from './Sheet'
import { useDirectory } from '../layout/ToolContext'
import { byteSize, boundScale, encode, extent, type Picture, type Edits } from './photo'

export function SavePhoto({ pic, edit, close }: { pic: Picture; edit: Edits; close: () => void }) {
  const zh = useDirectory().lang === 'zh'
  const { w, h } = extent(pic.image, edit)
  const max = boundScale(w, h)
  const defaultScale = Math.min(1, max)
  const [scale, setScale] = useState(defaultScale)
  const [basename, rename] = useState(pic.file.name.replace(/\.[^.]+$/, '') + '-PictKit')
  const cleanName =
    basename
      .trim()
      .replace(/[\\/:*?"<>|]/g, '_')
      .slice(0, 160) || 'PictKit'
  function dimension(side: number, label: string) {
    return (
      <input
        inputMode="numeric"
        aria-label={label}
        value={scale > 0 ? String(Math.max(1, Math.round(side * scale))) : ''}
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => setScale(Number(e.target.value.replace(/\D/g, '').slice(0, 5)) / side)}
      />
    )
  }
  const [quality, qualityTo] = useState(92),
    [format, change] = useState(pic.file.type === 'image/png' || (edit.radius && !edit.border) ? 'png' : 'jpeg')
  const [message, notice] = useState(''),
    [done, saved] = useState(false)
  const allowed = scale > 0 && scale <= max
  const job = useMemo(() => ({ format, quality, scale }), [format, quality, scale])
  const [result, setResult] = useState<{ job: typeof job; file: File }>()
  const ext = format === 'jpeg' ? 'jpg' : format
  const file = useMemo(
    () =>
      result?.job === job
        ? new File([result.file], cleanName + '.' + ext, { type: result.file.type })
        : undefined,
    [result, job, cleanName, ext],
  )
  useEffect(() => {
    let valid = true
    saved(false)
    mark(false)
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
  const [copied, mark] = useState(false)
  async function copyPhoto() {
    if (!file) return
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': file })])
      mark(true)
      setTimeout(() => mark(false), 1800)
    } catch {
      notice(
        zh
          ? '无法复制，请检查浏览器的剪贴板权限或下载图片。'
          : 'Clipboard access unavailable. Download the image instead.',
      )
    }
  }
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
        <label className="export-name">
          <input
            type="text"
            maxLength={160}
            value={basename}
            spellCheck={false}
            aria-label={zh ? '文件名' : 'File name'}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => rename(e.target.value)}
          />
          <span>.{ext}</span>
        </label>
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
          <button onClick={() => setScale(defaultScale)}>
            {max < 1 ? (zh ? '最大' : 'Max') : zh ? '原尺寸' : 'Original'}
          </button>
        </div>
        <div className="m-resolution">
          {dimension(w, zh ? '宽度' : 'Width')}
          <Link2 size={17} />
          {dimension(h, zh ? '高度' : 'Height')} px
        </div>
        <div className="m-pair">
          {[0.25, 0.5, 0.75, 1].map((s) => (
            <button key={s} disabled={s > max} aria-pressed={scale === s} onClick={() => setScale(s)}>
              {s * 100}%
            </button>
          ))}
        </div>
        {(!allowed || max < 1) && (
          <p>
            {zh ? '为控制内存用量，当前图片最大导出尺寸为 ' : 'Maximum output for this photo is '}
            {Math.floor(w * max)} × {Math.floor(h * max)} px
          </p>
        )}
        {message && <p role="alert">{message}</p>}
        <div className="m-pair m-save-row">
          {format === 'png' && !!navigator.clipboard?.write && typeof ClipboardItem !== 'undefined' && (
            <button disabled={!file} onClick={copyPhoto}>
              {copied ? <Check /> : <Copy />}
              {zh ? (copied ? '已复制' : '复制') : copied ? 'Copied' : 'Copy'}
            </button>
          )}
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
