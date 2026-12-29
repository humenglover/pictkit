'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Heart,
  History,
  LayoutGrid,
  List,
  ImagePlus,
  Image as Photo,
  ShieldCheck,
  ChevronsLeftRight,
  X,
  ChevronRight,
  LoaderCircle,
  Trash2,
  ArrowRight,
  Search,
  ArrowUpRight,
} from 'lucide-react'
import {
  destinations,
  handoff,
  samplePicture,
  single,
  useDirectory,
  validPictures,
} from '../layout/ToolContext'
import { openGlobalSearch } from '../layout/GlobalSearch'
import { MobileHome, ContinueEdit } from '../mobile/MobileHome'
import { onPhone, phoneQuery, useStudio } from '../mobile/Studio'
import { ToolIcon } from '../layout/ToolIcon'
const labels = [
  ['all', '全部工具', 'All tools'],
  ['basicOps', '基础编辑', 'Edit'],
  ['filterAdjust', '色彩滤镜', 'Color'],
  ['markInfo', '标注信息', 'Markup & info'],
  ['combineConvert', '拼图转换', 'Layout & codes'],
]
const short: Record<string, string> = {
  resizeImage: 'Resize',
  compressImage: 'Compress',
  transformImage: 'Crop & rotate',
  adjustImage: 'Adjust',
  blurImage: 'Blur',
  roundedBorder: 'Borders',
  removeMetadata: 'Strip EXIF',
  addWatermark: 'Watermark',
  paletteGenerator: 'Palette',
  imageCompare: 'Compare',
  annotateImage: 'Annotate',
  faviconGenerator: 'Favicon',
  collageMaker: 'Collage',
  splitImage: 'Split',
  qrGenerator: 'Create QR',
  qrDecoder: 'Read QR',
}
const first = [
  'compressImage',
  'resizeImage',
  'transformImage',
  'adjustImage',
  'addWatermark',
  'collageMaker',
  'blurImage',
  'annotateImage',
]
function index(key: string) {
  const i = first.indexOf(key)
  return i === -1 ? first.length : i
}
export function Toolbox({ children }: { children: ReactNode }) {
  const { lang, tools, section, visit, saved, recent, favorite, clear } = useDirectory()
  const zh = lang === 'zh'
  const [group, change] = useState('all')
  const [list, setList] = useState(false)
  const [position, slide] = useState(35)
  const [drag, setDrag] = useState(false)
  const [over, highlight] = useState('')
  const [files, setFiles] = useState<FileList>()
  const [preview, show] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, warn] = useState('')
  const picker = useRef<HTMLInputElement>(null),
    modal = useRef<HTMLDialogElement>(null)
  const router = useRouter()
  const studio = useStudio()
  const all = section === 'all' || section === 'library'
  const order = section === 'recent' ? recent : saved
  const results = tools
    .filter((t) => (all ? group === 'all' || group === t.group : order.includes(t.path)))
    .sort((a, b) => (all ? index(a.toolKey) - index(b.toolKey) : order.indexOf(a.path) - order.indexOf(b.path)))
  const choices = destinations
    .filter((p) => p !== '/collage-maker' || (files && files.length > 1 && files.length <= 25))
    .map((path) => tools.find((t) => t.path === path)!)
    .filter((t) => files?.length === 1 || !single.includes(t.path))
  useEffect(() => {
    try {
      const media = matchMedia(phoneQuery)
      const sync = () =>
        setList(
          media.matches
            ? localStorage.getItem('pictkit:phone-view') !== 'grid'
            : localStorage.getItem('pictkit:view') === 'list',
        )
      sync()
      media.addEventListener('change', sync)
      return () => media.removeEventListener('change', sync)
    } catch {}
  }, [])
  useEffect(() => {
    if (!files?.length) return
    const url = URL.createObjectURL(files[0])
    show(url)
    modal.current?.showModal()
    return () => URL.revokeObjectURL(url)
  }, [files])
  useEffect(() => {
    function paste(e: ClipboardEvent) {
      if (!e.clipboardData?.files.length || document.querySelector('dialog[open]')) return
      choose(e.clipboardData.files)
    }
    function shortcuts(e: KeyboardEvent) {
      if (
        e.isComposing ||
        e.defaultPrevented ||
        document.querySelector('dialog[open]') ||
        (e.target as HTMLElement)?.closest('input,textarea,select,[contenteditable]')
      )
        return
      if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'o') {
        e.preventDefault()
        picker.current?.click()
      }
    }
    window.addEventListener('paste', paste)
    window.addEventListener('keydown', shortcuts)
    return () => {
      window.removeEventListener('paste', paste)
      window.removeEventListener('keydown', shortcuts)
    }
  })
  function choose(incoming: FileList | null, path?: string) {
    if (!incoming?.length) return
    if (incoming.length > 50) {
      warn(zh ? '一次最多处理 50 张图片。' : 'Select up to 50 photos.')
      return
    }
    if (Array.from(incoming).some((f) => !validPictures.split(',').includes(f.type))) {
      warn(zh ? '请选择 JPG、PNG 或 WebP 图片。' : 'Choose JPG, PNG or WebP images.')
      return
    }
    warn('')
    if (
      path &&
      destinations.includes(path) &&
      (!single.includes(path) || incoming.length === 1) &&
      (path !== '/collage-maker' || (incoming.length >= 2 && incoming.length <= 25))
    ) {
      const transfer = new DataTransfer()
      for (const file of Array.from(incoming)) transfer.items.add(file)
      handoff(path, transfer.files)
      router.push('/' + lang + path)
      return
    }
    if (onPhone() || incoming.length === 1) {
      studio.open(incoming)
      return
    }
    // Drop and paste events release their FileList when the event ends.
    const selection = new DataTransfer()
    for (const file of Array.from(incoming)) selection.items.add(file)
    setFiles(selection.files)
  }
  async function sample() {
    setLoading(true)
    try {
      choose(await samplePicture())
    } catch {
      warn(zh ? '示例图加载失败，请重新尝试' : 'Sample unavailable. Please retry.')
    } finally {
      setLoading(false)
    }
  }
  function go(path: string) {
    if (!files) return
    handoff(path, files)
    modal.current?.close()
    router.push('/' + lang + path)
  }
  const toggleLabel = list ? (zh ? '网格视图' : 'Grid view') : zh ? '列表视图' : 'List view'
  return (
    <div
      className={'pk-container pk-directory' + (list ? ' pk-list' : '')}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('Files')) {
          e.preventDefault()
          setDrag(true)
          highlight((e.target as Element).closest<HTMLElement>('[data-destination]')?.dataset.destination || '')
        }
      }}
      onDragLeave={(e) => {
        if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) setDrag(false)
      }}
      onDrop={(e) => {
        e.preventDefault()
        setDrag(false)
        choose(
          e.dataTransfer.files,
          (e.target as Element).closest<HTMLElement>('[data-destination]')?.dataset.destination,
        )
      }}
    >
      {section === 'all' && <MobileHome />}
      {section === 'library' && <h2 className="m-library-title">{zh ? '全部工具' : 'All tools'}</h2>}
      {section === 'recent' && <ContinueEdit />}
      {all && studio.draft && (
        <div className="pk-desktop-draft">
          <ContinueEdit />
        </div>
      )}
      {all ? (
        <section className="pk-hero">
          <div className="pk-hero-copy">
            <h1>{zh ? '图片处理工具箱' : 'Image toolbox'}</h1>
            <p className="pk-long">
              {zh
                ? '打开照片连续编辑，或直接把图片拖到下方工具。'
                : 'Open a photo to edit, or drop it onto a tool below.'}
            </p>
            <p className="pk-short">{zh ? '压缩、裁剪与照片调色' : 'Resize, crop and edit'}</p>
            <div className="pk-start">
              <button
                className="pk-cta"
                aria-keyshortcuts="O"
                title={zh ? '打开图片 (O)' : 'Open photo (O)'}
                onClick={() => picker.current?.click()}
              >
                <ImagePlus />
                {zh ? '打开图片' : 'Open photo'}
              </button>
              <button className="pk-sample" disabled={loading} onClick={sample}>
                {loading ? <LoaderCircle /> : <Photo />}
                {zh ? '试用示例图' : 'Try sample'}
              </button>
            </div>
            <small>
              <ShieldCheck />
              {zh ? '本地处理，图片不上传' : 'Private by design. Images stay on your device.'}
            </small>
          </div>
          <div className="pk-picture">
            <img
              fetchPriority="high"
              draggable={false}
              src="/images/alpine-lake.webp"
              width={840}
              height={560}
              alt=""
            />
            <div className="pk-muted-photo" style={{ clipPath: 'inset(0 ' + (100 - position) + '% 0 0)' }} />
            <div className="pk-divider" style={{ left: position + '%' }}>
              <span>
                <ChevronsLeftRight />
              </span>
            </div>
            <input
              type="range"
              aria-label={zh ? '拖动对比调色效果' : 'Slide to compare colors'}
              min="0"
              max="100"
              value={position}
              onChange={(e) => slide(Number(e.target.value))}
            />
          </div>
        </section>
      ) : (
        <div className="pk-section-title">
          <h1>
            {section === 'recent' ? (zh ? '最近使用' : 'Recently used') : zh ? '我的收藏' : 'Saved tools'}
          </h1>
          {section === 'recent' && recent.length > 0 && (
            <button onClick={clear}>
              <Trash2 />
              {zh ? '清除' : 'Clear'}
            </button>
          )}
        </div>
      )}
      {error && (
        <p className="pk-error" role="alert">
          {error}
        </p>
      )}
      <input
        type="file"
        hidden
        multiple
        accept={validPictures}
        ref={picker}
        onChange={(e) => {
          choose(e.target.files)
          e.target.value = ''
        }}
      />
      <div className="pk-filter" id="all-tools">
        <div className="pk-tabs">
          {labels.map(([key, cn, en]) => (
            <button
              key={key}
              aria-pressed={all && group === key}
              onClick={() => {
                if (!all) visit(onPhone() ? 'library' : 'all')
                change(key)
                const row = document.getElementById('all-tools')
                const main = row?.closest('main')
                if (main && row && row.getBoundingClientRect().top <= main.getBoundingClientRect().top + 1) {
                  const grid = row.nextElementSibling
                  if (grid)
                    main.scrollTop +=
                      grid.getBoundingClientRect().top -
                      main.getBoundingClientRect().top -
                      row.offsetHeight -
                      10
                }
              }}
            >
              {zh ? cn : en}
              {key === 'all' && <small>{tools.length}</small>}
            </button>
          ))}
        </div>
        <button className="pk-search-trigger" onClick={openGlobalSearch}>
          <Search />
          <span>{zh ? '搜索工具' : 'Search tools'}</span>
          <kbd>/</kbd>
        </button>
        <div className="pk-view">
          <button
            aria-pressed={section === 'recent'}
            onClick={() => visit(section === 'recent' ? 'all' : 'recent')}
          >
            <History />
            {zh ? '最近' : 'Recent'}
          </button>
          <button
            aria-pressed={section === 'saved'}
            onClick={() => visit(section === 'saved' ? 'all' : 'saved')}
          >
            <Heart />
            {zh ? '收藏' : 'Saved'}
          </button>
          <button
            title={toggleLabel}
            aria-label={toggleLabel}
            onClick={() => {
              setList(!list)
              try {
                localStorage.setItem(onPhone() ? 'pictkit:phone-view' : 'pictkit:view', list ? 'grid' : 'list')
              } catch {}
            }}
          >
            {list ? <LayoutGrid /> : <List />}
          </button>
        </div>
      </div>
      <div className="pk-tools">
        {results.map(({ name, path, desc, toolKey }) => (
          <div
            key={path}
            className="pk-tile"
            data-destination={destinations.includes(path) ? path : undefined}
            data-over={drag && over === path}
          >
            <Link
              prefetch={false}
              href={'/' + lang + path}
              aria-label={name}
              onClick={(e) => {
                if (onPhone() && destinations.includes(path) && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
                  e.preventDefault()
                  studio.source(path)
                }
              }}
            >
              <ToolIcon name={toolKey} />
              <div>
                <h2>
                  <span>{name}</span>
                  <span>{zh ? name : short[toolKey] || name}</span>
                </h2>
                <p>{desc}</p>
              </div>
              <ArrowUpRight />
            </Link>
            <button
              className="pk-pin"
              aria-pressed={saved.includes(path)}
              onClick={() => favorite(path)}
              aria-label={(zh ? '收藏 ' : 'Save ') + name}
            >
              <Heart />
            </button>
          </div>
        ))}
      </div>
      {!results.length && (
        <div className="pk-nothing">
          {section === 'recent' ? <History /> : <Heart />}
          <p>
            {section === 'recent'
              ? zh
                ? '最近打开的工具会出现在这里。'
                : 'Your recent tools will appear here.'
              : zh
                ? '点击工具旁的爱心，就能在这里快速找到它。'
                : 'Tap a heart to save a tool here.'}
          </p>
          <button
            onClick={() => {
              change('all')
              visit(onPhone() ? 'library' : 'all')
            }}
          >
            {zh ? '查看全部工具' : 'Browse tools'}
            <ArrowRight />
          </button>
        </div>
      )}
      {all && children}
      {drag && (
        <div className="pk-drag">
          <ImagePlus />
          {over
            ? zh
              ? '松开以打开「' + tools.find((t) => t.path === over)?.name + '」'
              : 'Drop into ' + tools.find((t) => t.path === over)?.name
            : zh
              ? '松开开始编辑，或拖到指定工具'
              : 'Drop to edit, or drag onto a tool'}
        </div>
      )}
      <dialog
        className="pk-modal pk-import"
        ref={modal}
        onClose={() => {
          setFiles(undefined)
          show('')
        }}
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close()
        }}
      >
        {files && (
          <div>
            <div className="pk-modal-head">
              {preview && <img src={preview} alt="" />}
              <div>
                <strong>{zh ? '选择处理方式' : 'Choose a tool'}</strong>
                <small>
                  {files.length === 1 ? files[0].name : files.length + (zh ? ' 张图片' : ' images')}
                </small>
              </div>
              <button aria-label={zh ? '关闭' : 'Close'} onClick={() => modal.current?.close()}>
                <X />
              </button>
            </div>
            <div className="pk-options">
              {choices.map((t) => (
                <button key={t.path} onClick={() => go(t.path)}>
                  <ToolIcon name={t.toolKey} />
                  <span>{t.name}</span>
                  <ChevronRight />
                </button>
              ))}
            </div>
          </div>
        )}
      </dialog>
    </div>
  )
}
