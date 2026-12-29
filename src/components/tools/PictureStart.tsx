'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ImagePlus, ShieldCheck, ChevronRight } from 'lucide-react'
import { useDirectory, samplePicture, single } from '../layout/ToolContext'
import { useStudio, onPhone } from '../mobile/Studio'
import { quickModes } from '../mobile/photo'
import { ToolIcon } from '../layout/ToolIcon'
export function PictureStart({
  pick,
  receive,
  children,
  importing,
  failed,
}: {
  importing?: boolean
  failed?: boolean
  pick: () => void
  receive: (files: FileList | File[]) => void
  children?: ReactNode
}) {
  const { lang, active } = useDirectory()
  const studio = useStudio()
  const zh = lang === 'zh'
  const [busy, wait] = useState(false),
    [drag, setDrag] = useState(false),
    [error, notify] = useState('')
  const { incoming, received } = studio
  const receiveRef = useRef(receive)
  receiveRef.current = receive
  useEffect(() => {
    if (!incoming || incoming.path !== active?.path) return
    // Only a committed tool instance may take the selection, including in Strict Mode.
    let live = true
    queueMicrotask(() => {
      if (!live) return
      received(incoming)
      receiveRef.current(incoming.files)
    })
    return () => {
      live = false
    }
  }, [incoming, active?.path, received])
  if (!active) return null
  if (importing || incoming?.path === active.path)
    return <div className="m-spinner" role="status" aria-label={zh ? '正在打开图片' : 'Opening image'} />
  const collage = active.toolKey === 'collageMaker'
  async function example() {
    if (onPhone() && active && quickModes[active.path]) {
      studio.demo(active.path)
      return
    }
    wait(true)
    try {
      receive(await samplePicture())
    } catch {
      notify(zh ? '示例图片加载失败' : 'Could not load the sample')
    } finally {
      wait(false)
    }
  }
  return (
    <div className="pk-launch">
      {!collage && studio.draft && (
        <button type="button" className="pk-current-photo" onClick={() => studio.sendDraft(active.path)}>
          <img src={studio.thumb || studio.draft.pic.thumb} alt="" />
          <span>
            <strong>{zh ? '使用当前作品' : 'Use current edit'}</strong>
            <small>{studio.draft.pic.file.name}</small>
          </span>
          <ChevronRight size={18} />
        </button>
      )}
      <div
        className="pk-drop"
        data-drag={drag}
        onDragOver={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setDrag(true)
        }}
        onDragLeave={(e) => {
          if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) setDrag(false)
        }}
        onDrop={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setDrag(false)
          const files = e.dataTransfer.files
          if (
            !files.length ||
            Array.from(files).some((f) => !f.type.startsWith('image/') && !/\.(heic|tiff?)$/i.test(f.name))
          ) {
            notify(zh ? '请选择图片文件' : 'Select image files.')
            return
          }
          if (single.includes(active.path) && files.length > 1) {
            notify(zh ? '此工具一次处理一张图片' : 'Choose one picture at a time.')
            return
          }
          receive(files)
        }}
      >
        <button type="button" className="pk-pick" onClick={pick}>
          <ToolIcon name={active.toolKey} />
          <strong>{active.name}</strong>
          <span>{children || active.desc}</span>
          <span className="pk-cta">
            <ImagePlus />
            {zh
              ? collage
                ? '选择多张图片'
                : '选择图片'
              : single.includes(active.path)
                ? 'Open image'
                : 'Open images'}
          </span>
        </button>
        {!collage && (
          <button type="button" className="pk-try" onClick={example} disabled={busy}>
            <img src="/images/alpine-lake.webp" alt="" width="38" height="26" />
            {zh ? '试用示例图' : 'Try a sample'}
          </button>
        )}
        {failed && (
          <p className="pk-error" role="alert">
            {zh
              ? '无法读取这张图片，请检查文件或换用 JPG、PNG、WebP 图片。'
              : 'Could not read this file. Try a JPG, PNG or WebP image.'}
          </p>
        )}
        {error && (
          <p role="alert" className="pk-error">
            {error}
          </p>
        )}
      </div>
      {quickModes[active.path] && (
        <button className="m-edit-link" onClick={() => studio.source(active.path)}>
          {zh ? '进入多功能修图' : 'Open photo studio'}
        </button>
      )}
      <div className="pk-local">
        <ShieldCheck />
        {zh ? '图片仅在当前浏览器中处理' : 'Your images stay in this browser.'}
        <span>{zh ? '支持拖放图片' : 'Drop images here to get started.'}</span>
      </div>
    </div>
  )
}
