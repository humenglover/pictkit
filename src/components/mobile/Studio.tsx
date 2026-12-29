'use client'
import {
  createContext,
  useContext,
  useMemo,
  useEffect,
  useCallback,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { Camera, Images, ImagePlus, X, ArrowUpRight, ChevronRight, Play, Layers, Plus } from 'lucide-react'
import { useDirectory, samplePicture, validPictures, destinations, single } from '../layout/ToolContext'
import { ToolIcon } from '../layout/ToolIcon'
import { Sheet } from './Sheet'
import {
  decode,
  defaults,
  quickModes,
  currentFile,
  thumbnail,
  type Edits,
  type Picture,
  type Panel,
} from './photo'
import './mobile.css'
import './workspace.css'
const Editor = dynamic(() => import('./Editor'), {
  ssr: false,
  loading: () => <div className="m-spinner" role="status" />,
})
export const phoneQuery = '(max-width:800px), (pointer:coarse) and (max-height:500px)'
export const onPhone = () => matchMedia(phoneQuery).matches
export type Draft = { pic: Picture; edits: Edits[]; cursor: number; panel: Panel }
type Layer = 'source' | 'edit' | 'replace' | 'batch' | 'delete' | 'error'
type Selection = { path: string; files: File[] }
type StudioContext = {
  incoming?: Selection
  received: (selection: Selection) => void
  send: (path: string, files: File[]) => void
  open: (files: FileList, path?: string) => void
  pick: (url?: string) => void
  demo: (path?: string) => void
  source: (path?: string) => void
  resume: () => void
  clear: () => void
  sendDraft: (path: string) => void
  thumb?: string
  draft?: Draft
}
const Context = createContext<StudioContext | null>(null)
export const useStudio = () => useContext(Context)!
export function Studio({ children }: { children: ReactNode }) {
  const { lang, tools, track, active } = useDirectory(),
    zh = lang === 'zh',
    router = useRouter()
  const [incoming, deliver] = useState<Selection>()
  const received = useCallback(
    (selection: Selection) => deliver((current) => (current === selection ? undefined : current)),
    [],
  )
  useEffect(() => {
    // Drop an unclaimed selection if the user backs out during a slow import.
    const cancel = () =>
      deliver((current) => (current && location.pathname !== '/' + lang + current.path ? undefined : current))
    window.addEventListener('popstate', cancel)
    return () => window.removeEventListener('popstate', cancel)
  }, [lang])
  const [draft, setDraft] = useState<Draft>(),
    [pending, stage] = useState<Draft>()
  const [layer, show] = useState<Layer>(),
    [path, target] = useState('')
  const [batch, collect] = useState<File[]>([]),
    [error, warn] = useState(''),
    [busy, wait] = useState(false)
  const file = useRef<HTMLInputElement>(null),
    camera = useRef<HTMLInputElement>(null),
    many = useRef<HTMLInputElement>(null)
  const ticket = useRef(0)
  const idleDraft = layer === 'edit' ? undefined : draft
  const thumb = useMemo(
    () => idleDraft && thumbnail(idleDraft.pic, idleDraft.edits[idleDraft.cursor]),
    [idleDraft],
  )
  const current = tools.find((t) => t.path === path)
  const title = current?.name || (zh ? '新建创作' : 'Start creating')
  function close() {
    ticket.current++
    wait(false)
    show(undefined)
    stage(undefined)
    collect([])
    target('')
  }
  function fail(message: string) {
    warn(message)
    show('error')
  }
  function send(url: string, files: File[]) {
    const transfer = () => {
      if (active?.path !== url) history.pushState({}, '', '/' + lang + url)
      deliver({ path: url, files })
    }
    if (layer) {
      window.addEventListener('popstate', transfer, { once: true })
      close()
    } else transfer()
  }
  async function sendDraft(url: string) {
    if (!draft || busy) return
    const id = ++ticket.current
    wait(true)
    try {
      const photo = await currentFile(draft.pic, draft.edits[draft.cursor])
      if (id === ticket.current) send(url, [photo])
    } catch {
      if (id === ticket.current)
        fail(zh ? '无法打开当前作品，请换一张图片。' : 'Cannot open your edit. Try another photo.')
    } finally {
      if (id === ticket.current) wait(false)
    }
  }
  async function start(files: File[], url = '') {
    if (!files.length) return
    if (url === '/collage-maker' && (files.length < 2 || files.length > 25)) {
      fail(zh ? '请选择 2 到 25 张照片拼图。' : 'Select 2 to 25 photos for a collage.')
      return
    }
    if (files.length > 50) {
      fail(zh ? '一次最多处理 50 张图片。' : 'Select up to 50 photos.')
      return
    }
    if (files.length > 1 || (url && !quickModes[url])) {
      if (url) {
        send(url, files)
        return
      }
      collect(files)
      show('batch')
      return
    }
    const id = ++ticket.current
    wait(true)
    try {
      const pic = await decode(files[0])
      if (id !== ticket.current) return
      const next = { pic, cursor: 0, edits: [defaults], panel: quickModes[url] || 'filters' }
      if (url) track(url)
      if (draft && draft.edits.length > 1) {
        stage(next)
        show('replace')
      } else {
        setDraft(next)
        show('edit')
      }
    } catch {
      if (id === ticket.current)
        fail(zh ? '无法读取这张图片，请换一张试试。' : 'Cannot read this photo. Try another one.')
    } finally {
      if (id === ticket.current) wait(false)
    }
  }
  async function demo(url = '') {
    const id = ++ticket.current
    wait(true)
    try {
      const sample = await samplePicture()
      if (id === ticket.current) await start([sample[0]], url)
    } catch {
      if (id === ticket.current) fail(zh ? '示例图加载失败' : 'Sample unavailable')
    } finally {
      if (id === ticket.current) wait(false)
    }
  }
  function resume() {
    if (!draft) return
    if (path && quickModes[path]) {
      setDraft({ ...draft, panel: quickModes[path] })
      track(path)
    }
    show('edit')
  }
  const pick = (url = '') => {
    target(url)
    const control = url === '/collage-maker' ? many : file
    control.current?.click()
  }
  const source = (url = '') => {
    target(url)
    show('source')
  }
  const input = (ref: typeof file, multiple = false, capture = false) => (
    <input
      hidden
      ref={ref}
      type="file"
      multiple={multiple}
      accept={capture ? 'image/*' : validPictures}
      capture={capture ? 'environment' : undefined}
      onChange={(e) => {
        const files = Array.from(e.target.files || [])
        e.target.value = ''
        void start(files, multiple && (!path || single.includes(path)) ? '' : path)
      }}
    />
  )
  const replace = layer === 'replace'
  return (
    <Context.Provider
      value={{
        incoming,
        received,
        send,
        pick,
        demo,
        source,
        draft,
        thumb,
        sendDraft,
        resume,
        open: (files, url) => start(Array.from(files), url),
        clear: () => show('delete'),
      }}
    >
      {children}
      {input(file)}
      {input(camera, false, true)}
      {input(many, true)}
      {!layer && busy && <div className="m-spinner" role="status" />}
      {layer && (
        <Sheet
          title={layer === 'edit' ? (zh ? '照片编辑' : 'Edit photo') : title}
          full={layer === 'edit'}
          close={close}
        >
          {layer === 'edit' && draft ? (
            <Editor draft={draft} onChange={setDraft} close={close} send={send} />
          ) : (
            <>
              <header className="m-title">
                {current && layer === 'source' && <ToolIcon name={current.toolKey} />}
                <strong>
                  {layer === 'source'
                    ? title
                    : layer === 'batch'
                      ? zh
                        ? '批量处理'
                        : 'Batch tools'
                      : layer === 'error'
                        ? zh
                          ? '暂时无法打开'
                          : 'Unable to open'
                        : replace
                          ? zh
                            ? '替换当前作品？'
                            : 'Replace current edit?'
                          : zh
                            ? '清除当前作品？'
                            : 'Discard this edit?'}
                </strong>
                <button onClick={close} aria-label={zh ? '关闭' : 'Close'}>
                  <X />
                </button>
              </header>
              {layer === 'error' && <p role="alert">{error}</p>}
              {layer === 'source' && (
                <div className="m-sources">
                  {draft && path !== '/collage-maker' && (
                    <button
                      className="m-use-current"
                      disabled={busy}
                      onClick={() => (!path || quickModes[path] ? resume() : sendDraft(path))}
                    >
                      <img src={thumb} alt="" />
                      {!path || quickModes[path]
                        ? zh
                          ? '继续编辑'
                          : 'Resume editing'
                        : zh
                          ? '使用当前作品'
                          : 'Use current edit'}
                      <ChevronRight />
                    </button>
                  )}
                  {path !== '/collage-maker' && (
                    <>
                      <button className="m-primary" onClick={() => file.current?.click()}>
                        <ImagePlus />
                        {zh ? '从相册选择' : 'Photo library'}
                        <ChevronRight />
                      </button>
                      <button onClick={() => camera.current?.click()}>
                        <Camera />
                        {zh ? '拍照' : 'Camera'}
                        <ChevronRight />
                      </button>
                    </>
                  )}
                  {!single.includes(path) && (
                    <button onClick={() => many.current?.click()}>
                      <Images />
                      {path === '/collage-maker'
                        ? zh
                          ? '选择多张照片'
                          : 'Choose photos'
                        : zh
                          ? '批量处理'
                          : 'Batch editing'}
                      <ChevronRight />
                    </button>
                  )}
                  {path !== '/collage-maker' && (
                    <button onClick={() => demo(path)}>
                      <Play />
                      {zh ? '用示例图试试' : 'Try a sample'}
                      <ChevronRight />
                    </button>
                  )}
                  {current && current.path !== active?.path && (
                    <button
                      onClick={() => {
                        const go = () => router.push('/' + lang + path)
                        window.addEventListener('popstate', go, { once: true })
                        close()
                      }}
                    >
                      <Layers />
                      {zh ? '打开完整工具' : 'Open full tool'}
                      <ArrowUpRight />
                    </button>
                  )}
                </div>
              )}
              {layer === 'batch' && (
                <>
                  <p>
                    {batch.length}
                    {zh ? ' 张照片' : ' photos'}
                  </p>
                  <div className="pk-options">
                    {destinations
                      .filter((p) => !single.includes(p) && (p !== '/collage-maker' || batch.length <= 25))
                      .map((p) => {
                        const tool = tools.find((t) => t.path === p)!
                        return (
                          <button key={p} onClick={() => send(p, batch)}>
                            <ToolIcon name={tool.toolKey} />
                            <span>{tool.name}</span>
                          </button>
                        )
                      })}
                  </div>
                </>
              )}
              {(replace || layer === 'delete') && (
                <>
                  <p>
                    {zh
                      ? '本次编辑仅在当前页面保留，未导出的修改将丢失。'
                      : 'This session only keeps one edit. Unsaved changes will be lost.'}
                  </p>
                  <div className="m-pair">
                    <button onClick={close}>{zh ? '取消' : 'Cancel'}</button>
                    <button
                      className="m-primary"
                      onClick={() => {
                        setDraft(pending)
                        if (replace) {
                          stage(undefined)
                          show('edit')
                        } else close()
                      }}
                    >
                      {replace ? (zh ? '替换' : 'Replace') : zh ? '确认清除' : 'Discard'}
                    </button>
                  </div>
                </>
              )}
              {busy && <div className="m-spinner" role="status" />}
            </>
          )}
        </Sheet>
      )}
    </Context.Provider>
  )
}
export function CreateButton() {
  const { source } = useStudio(),
    { lang } = useDirectory()
  return (
    <button className="m-create" aria-label={lang === 'zh' ? '新建创作' : 'Create'} onClick={() => source()}>
      <i>
        <Plus />
      </i>
    </button>
  )
}
