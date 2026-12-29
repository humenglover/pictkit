'use client'
import { useDirectory, destinations, type Entry } from '../layout/ToolContext'
import { quickModes } from './photo'
import { useStudio, onPhone } from './Studio'
import { ToolIcon } from '../layout/ToolIcon'
import { ChevronRight, ImagePlus, Play, ArrowUpRight, Trash2 } from 'lucide-react'
import Link from 'next/link'

export function ContinueEdit() {
  const { lang } = useDirectory(),
    zh = lang === 'zh'
  const { draft, resume, clear } = useStudio()
  if (!draft) return null
  return (
    <div className="m-resume">
      <button onClick={resume}>
        <img src={draft.pic.thumb} alt="" />
        <span>
          <strong>{zh ? '继续编辑' : 'Resume editing'}</strong>
          <small>{draft.pic.file.name}</small>
        </span>
        <ChevronRight />
      </button>
      <button onClick={clear} aria-label={zh ? '清除作品' : 'Discard edit'}>
        <Trash2 />
      </button>
    </div>
  )
}
const quick = [
  'compressImage',
  'resizeImage',
  'transformImage',
  'adjustImage',
  'addWatermark',
  'annotateImage',
  'blurImage',
  'roundedBorder',
]
const names = ['压缩', '改尺寸', '裁剪', '调色', '水印', '标注', '模糊', '边框']
const english = ['Compress', 'Resize', 'Crop', 'Adjust', 'Watermark', 'Markup', 'Blur', 'Frame']
export function MobileHome() {
  const { lang, tools, visit } = useDirectory(),
    zh = lang === 'zh'
  const { source, pick, demo, draft } = useStudio()
  const tool = (key: string) => tools.find((t) => t.toolKey === key)!
  function link(t: Entry) {
    return {
      href: '/' + lang + t.path,
      prefetch: false,
      onClick: (e: React.MouseEvent) => {
        if (!onPhone() || !destinations.includes(t.path) || e.ctrlKey || e.metaKey || e.shiftKey) return
        e.preventDefault()
        if (draft && quickModes[t.path]) source(t.path)
        else pick(t.path)
      },
    }
  }
  return (
    <div className="m-home">
      <section className="m-cover">
        <img alt="" src="/images/alpine-lake.webp" fetchPriority="high" />
        <button className="m-open" onClick={() => pick()}>
          <span>{zh ? '编辑照片' : 'Edit photo'}</span>
          <i>
            <ImagePlus />
            {zh ? '选择照片' : 'Open photo'}
          </i>
        </button>
        <button className="m-demo" onClick={() => demo()}>
          <Play fill="currentColor" />
          {zh ? '试用示例图' : 'Try a sample'}
        </button>
      </section>
      <ContinueEdit />
      <div className="m-heading">
        <h2>{zh ? '快捷工具' : 'Quick tools'}</h2>
        <button onClick={() => visit('library')}>
          {zh ? '全部工具' : 'All tools'}
          <ChevronRight />
        </button>
      </div>
      <div className="m-quick">
        {quick.map((k, i) => (
          <Link key={k} {...link(tool(k))}>
            <ToolIcon name={k} />
            <span>{zh ? names[i] : english[i]}</span>
          </Link>
        ))}
      </div>
      <div className="m-heading">
        <h2>{zh ? '创意工坊' : 'Create'}</h2>
      </div>
      <div className="m-create-grid">
        {['collageMaker', 'paletteGenerator'].map((k, i) => (
          <Link key={k} {...link(tool(k))}>
            <strong>{(zh ? ['照片拼图', '提取配色'] : ['Collage', 'Color palette'])[i]}</strong>
            <ArrowUpRight />
            {i ? (
              <svg viewBox="0 0 180 100" aria-hidden="true">
                {['#194545', '#008c81', '#44cab5', '#beed70', '#ffbd48', '#ff8551'].map((c, j) => (
                  <g key={c} transform={'rotate(' + (j * 21 - 58) + ' 91 94)'}>
                    <rect x="72" y="2" rx="8" width="37" height="110" fill="#fff" stroke="#edebdd" />
                    <rect x="76" y="6" rx="5" width="29" height="44" fill={c} />
                    <rect x="76" y="54" rx="3" width="29" height="17" fill={c} opacity=".45" />
                    <circle cx="91" cy="91" r="4" fill="#395349" />
                  </g>
                ))}
              </svg>
            ) : (
              <div className="m-polaroids">
                <i />
                <i />
                <i />
              </div>
            )}
          </Link>
        ))}
      </div>
      <Link prefetch={false} href={'/' + lang + '/resources'} className="m-guide-link">
        {zh ? '使用指南' : 'Guides'}
        <ChevronRight />
      </Link>
    </div>
  )
}
