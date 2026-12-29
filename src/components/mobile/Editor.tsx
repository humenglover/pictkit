'use client'
import { useMemo, useState, useRef, useEffect } from 'react'
import {
  SlidersHorizontal,
  Crop,
  Type,
  Frame,
  Blend,
  LayoutGrid,
  ChevronLeft,
  Keyboard,
  X,
  Undo2,
  Redo2,
  Columns2,
  RotateCw,
  FlipHorizontal2,
  FlipVertical2,
  Check,
  ChevronDown,
  ChevronUp,
  Sun,
  Contrast,
  Droplet,
  Thermometer,
  Haze,
  RotateCcw,
  Square,
  SquareRoundCorner,
} from 'lucide-react'
import { useDirectory, destinations } from '../layout/ToolContext'
import { ToolIcon } from '../layout/ToolIcon'
import type { Draft } from './Studio'
import {
  preview,
  extent,
  looks,
  tones,
  defaults,
  rotate,
  cropTo,
  currentFile,
  type Panel,
  type Tone,
  type Edits,
} from './photo'
import { SavePhoto } from './SavePhoto'
import Stage from './Stage'
import { Sheet } from './Sheet'
import { PictKitLogo } from '../PictKitLogo'

const tabs = [
  ['filters', '滤镜', 'Filters', Blend],
  ['tune', '调节', 'Adjust', SlidersHorizontal],
  ['crop', '裁剪', 'Crop', Crop],
  ['text', '文字', 'Text', Type],
  ['frame', '边框', 'Frame', Frame],
  ['more', '工具', 'Tools', LayoutGrid],
] as const
const actions = { light: Sun, contrast: Contrast, color: Droplet, warm: Thermometer, fade: Haze }
const formats = [0, 1, 4 / 3, 3 / 4, 16 / 9, 9 / 16]
const colors = ['#ffffff', '#202521', '#e4e1cf', '#ccff52', '#ffa950', '#fd6c65', '#97afe9', '#84e0c1']
const limit = 40
export default function Editor({
  draft,
  onChange,
  close,
  send,
}: {
  draft: Draft
  onChange: (next: Draft) => void
  close: () => void
  send: (path: string, files: File[]) => void
}) {
  const { lang, tools } = useDirectory(),
    zh = lang === 'zh',
    idx = zh ? 0 : 1
  const { pic, edits, cursor, panel } = draft,
    edit = edits[cursor]
  const { w, h } = extent(pic.image, edit)
  const [keys, showKeys] = useState(false)
  const [saving, save] = useState(false),
    [expanded, expand] = useState(true),
    [compare, peek] = useState(false)
  const [tone, tune] = useState<Tone>('light'),
    [frame, setFrame] = useState<'radius' | 'border'>('border')
  const [busy, wait] = useState(false),
    [error, warn] = useState('')
  const merge = useRef(''),
    start = useRef(0),
    lastDrag = useRef(0)
  const samples = useMemo(() => looks.map((_, i) => preview(pic.image, i)), [pic])
  const panelRef = useRef<HTMLDivElement>(null)
  const end = () => {
    merge.current = ''
  }
  const update = (change: Partial<Edits>, key = '') => {
    const next = { ...edit, ...change }
    if (JSON.stringify(next) === JSON.stringify(edit)) return
    const combine = !!key && key === merge.current
    const history = [...edits.slice(0, cursor + (combine ? 0 : 1)), next].slice(-limit)
    merge.current = key
    onChange({ ...draft, edits: history, cursor: history.length - 1 })
  }
  const step = (n: number) => {
    end()
    onChange({ ...draft, cursor: cursor + n })
  }
  function tab(id: Panel) {
    end()
    warn('')
    expand(
      panel === id && matchMedia('(max-width:800px) and (orientation:portrait)').matches ? !expanded : true,
    )
    if (id !== panel) onChange({ ...draft, panel: id })
  }
  useEffect(() => {
    if (keys) return
    const key = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.altKey) return
      const ctrl = e.metaKey || e.ctrlKey,
        k = e.key.toLowerCase()
      if (ctrl && k === 's') {
        e.preventDefault()
        if (!saving) {
          end()
          save(true)
        }
        return
      }
      if (saving) return
      if ((e.target as HTMLElement)?.closest('input:not([type=range]),textarea,select,[contenteditable]'))
        return
      if (ctrl && (k === 'z' || k === 'y')) {
        e.preventDefault()
        if (e.repeat) return
        if (k === 'y' || e.shiftKey) {
          if (cursor < edits.length - 1) step(1)
        } else if (cursor) step(-1)
      } else if (!ctrl && k === '?') showKeys(true)
      else if (!ctrl && /^[1-6]$/.test(k) && !e.repeat) {
        e.preventDefault()
        const id = tabs[Number(k) - 1][0]
        if (id !== panel || !expanded) tab(id)
      }
    }
    const blur = () => peek(false)
    window.addEventListener('keydown', key)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('blur', blur)
    }
  })
  useEffect(() => {
    const desktop = matchMedia('(min-width:801px), (orientation:landscape) and (min-width:540px)')
    const sync = () => {
      if (desktop.matches) expand(true)
    }
    desktop.addEventListener('change', sync)
    return () => desktop.removeEventListener('change', sync)
  }, [])
  useEffect(() => {
    const active = panelRef.current?.querySelector('button[aria-pressed=true]')
    active?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [panel, expanded])
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const el = panelRef.current?.closest('dialog')
    const resize = () => {
      if (!el) return
      el.style.height = vv.height + 'px'
      el.style.top = vv.offsetTop + 'px'
    }
    resize()
    vv.addEventListener('resize', resize)
    vv.addEventListener('scroll', resize)
    return () => {
      vv.removeEventListener('resize', resize)
      vv.removeEventListener('scroll', resize)
      if (el) {
        el.style.height = ''
        el.style.top = ''
      }
    }
  }, [])
  async function next(path: string) {
    if (busy) return
    wait(true)
    try {
      send(path, [await currentFile(pic, edit)])
    } catch {
      warn(zh ? '无法打开，请尝试缩小图片。' : 'Could not open. Try a smaller picture.')
    } finally {
      wait(false)
    }
  }
  function range(
    key: Tone | 'size' | 'radius' | 'border' | 'strength',
    label: string,
    min: number,
    max: number,
  ) {
    const value = edit[key]
    return (
      <label className="m-range">
        <span>{label}</span>
        <input
          type="range"
          aria-label={label}
          value={value}
          min={min}
          max={max}
          onChange={(e) => update({ [key]: +e.target.value }, key)}
          onPointerUp={end}
          onPointerCancel={end}
          onBlur={end}
          onKeyUp={end}
        />
        <button
          type="button"
          aria-label={(zh ? '重置 ' : 'Reset ') + label}
          onClick={() => update({ [key]: defaults[key] })}
        >
          {value}
          {min >= 0 ? '%' : ''}
        </button>
      </label>
    )
  }
  function swatches(field: 'paper' | 'ink') {
    function choose(c: string) {
      update({ [field]: c, ...(field === 'paper' && edit.border === 0 ? { border: 6 } : {}) })
    }
    return (
      <div className="m-colors">
        {colors.map((c) => (
          <button
            key={c}
            aria-label={c}
            style={{ backgroundColor: c }}
            aria-pressed={edit[field] === c}
            onClick={() => choose(c)}
          />
        ))}
        <input
          type="color"
          aria-label={zh ? '自定义颜色' : 'Custom color'}
          value={edit[field]}
          onChange={(e) => choose(e.target.value)}
        />
      </div>
    )
  }
  const label = tabs.find((t) => t[0] === panel)![zh ? 1 : 2]
  return (
    <>
      <header className="m-top">
        <button aria-label={zh ? '返回并保留编辑' : 'Back and keep edit'} onClick={close}>
          <ChevronLeft />
        </button>
        <div className="desk-file">
          <PictKitLogo />
          <span>{pic.file.name}</span>
        </div>
        <div className="m-history">
          <button aria-label={zh ? '撤销' : 'Undo'} disabled={!cursor} onClick={() => step(-1)}>
            <Undo2 />
          </button>
          <button
            aria-label={zh ? '重做' : 'Redo'}
            disabled={cursor === edits.length - 1}
            onClick={() => step(1)}
          >
            <Redo2 />
          </button>
        </div>
        <button
          className="desk-keys"
          title={zh ? '快捷键 (?)' : 'Keyboard shortcuts (?)'}
          aria-label={zh ? '快捷键' : 'Keyboard shortcuts'}
          onClick={() => showKeys(true)}
        >
          <Keyboard />
        </button>
        <button
          aria-keyshortcuts="Control+S Meta+S"
          className="m-primary"
          onClick={() => {
            end()
            save(true)
          }}
        >
          {zh ? '导出' : 'Export'}
        </button>
      </header>
      <Stage {...{ edit, pic, panel, compare, update, end, expanded }} toggle={() => expand((v) => !v)} />
      <div className="m-meta">
        <button onClick={() => update(defaults)} disabled={!cursor}>
          <RotateCcw />
          {zh ? '重置' : 'Reset'}
        </button>
        <span>
          {w} × {h}
        </span>
        <button
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            peek(true)
          }}
          onLostPointerCapture={() => peek(false)}
          onPointerUp={() => peek(false)}
          onPointerCancel={() => peek(false)}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') peek(true)
          }}
          onKeyUp={() => peek(false)}
          onBlur={() => peek(false)}
          onContextMenu={(e) => e.preventDefault()}
        >
          <Columns2 />
          {zh ? '按住对比' : 'Hold'}
        </button>
      </div>
      <div className="m-deck" ref={panelRef}>
        <button
          aria-expanded={expanded}
          className="m-pull"
          aria-label={(zh ? '展开或收起' : 'Toggle ') + label}
          onClick={() => {
            if (Date.now() - lastDrag.current > 300) expand(!expanded)
          }}
          onPointerDown={(e) => {
            start.current = e.clientY
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerUp={(e) => {
            if (Math.abs(e.clientY - start.current) > 18) {
              lastDrag.current = Date.now()
              expand(e.clientY < start.current)
            }
          }}
        >
          {expanded ? <ChevronDown /> : <ChevronUp />}
        </button>
        {expanded && (
          <div className="m-options" key={panel} data-panel={panel}>
            <h2 className="desk-panel-title">{label}</h2>
            {panel === 'filters' && (
              <>
                <div className="m-strip m-looks">
                  {looks.map((l, i) => (
                    <button
                      key={i}
                      aria-pressed={edit.look === i}
                      onClick={(e) => {
                        update({ look: i, strength: 100 })
                        e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })
                      }}
                    >
                      <img src={samples[i]} alt="" />
                      <span>{l[idx]}</span>
                      {edit.look === i && (
                        <i>
                          <Check />
                        </i>
                      )}
                    </button>
                  ))}
                </div>
                {edit.look ? (
                  range('strength', zh ? '强度' : 'Strength', 0, 100)
                ) : (
                  <div className="m-tip">
                    {zh ? '点选滤镜调节强度' : 'Select a filter to adjust its strength'}
                  </div>
                )}
              </>
            )}
            {panel === 'tune' && (
              <>
                <div className="m-adjust">
                  {(Object.keys(tones) as Tone[]).map((key) => {
                    const Icon = actions[key]
                    return (
                      <button
                        key={key}
                        aria-pressed={tone === key}
                        data-mod={edit[key] !== 0}
                        onClick={() => {
                          end()
                          tune(key)
                        }}
                      >
                        <i>
                          <Icon />
                        </i>
                        {tones[key][idx]}
                      </button>
                    )
                  })}
                </div>
                <div className="m-single-range">
                  {range(tone, tones[tone][idx], tone === 'fade' ? 0 : -100, 100)}
                </div>
                <div className="desk-sliders">
                  {(Object.keys(tones) as Tone[]).map((key) => (
                    <div key={key}>{range(key, tones[key][idx], key === 'fade' ? 0 : -100, 100)}</div>
                  ))}
                </div>
              </>
            )}
            {panel === 'crop' && (
              <>
                <div className="m-strip m-aspect">
                  {formats.map((f, i) => (
                    <button
                      key={f}
                      aria-pressed={edit.aspect === f}
                      onClick={() => update({ crop: cropTo(pic.image, edit, f), aspect: f })}
                    >
                      <i style={{ aspectRatio: f || 1.3 }} />
                      {[zh ? '自由' : 'Free', '1:1', '4:3', '3:4', '16:9', '9:16'][i]}
                    </button>
                  ))}
                </div>
                <div className="m-pair">
                  <button onClick={() => update(rotate(edit))}>
                    <RotateCw />
                    90°
                  </button>
                  <button
                    onClick={() =>
                      update({
                        flipX: !edit.flipX,
                        crop: { ...edit.crop, x: 100 - edit.crop.width - edit.crop.x },
                      })
                    }
                  >
                    <FlipHorizontal2 />
                    {zh ? '水平' : 'Flip H'}
                  </button>
                  <button
                    onClick={() =>
                      update({
                        flipY: !edit.flipY,
                        crop: { ...edit.crop, y: 100 - edit.crop.height - edit.crop.y },
                      })
                    }
                  >
                    <FlipVertical2 />
                    {zh ? '垂直' : 'Flip V'}
                  </button>
                </div>
              </>
            )}
            {panel === 'text' && (
              <>
                <input
                  className="m-caption"
                  type="text"
                  aria-label={zh ? '文字内容' : 'Text'}
                  placeholder={zh ? '输入文字，拖动调整位置' : 'Enter text, then drag to position'}
                  value={edit.caption}
                  maxLength={100}
                  onChange={(e) => update({ caption: e.target.value }, 'text')}
                  onBlur={end}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') e.currentTarget.blur()
                  }}
                />
                {swatches('ink')}
                {range('size', zh ? '字号' : 'Size', 2, 32)}
              </>
            )}
            {panel === 'frame' && (
              <>
                <div className="m-pair">
                  <button aria-pressed={frame === 'border'} onClick={() => setFrame('border')}>
                    <Square />
                    {zh ? '边框' : 'Border'}
                  </button>
                  <button aria-pressed={frame === 'radius'} onClick={() => setFrame('radius')}>
                    <SquareRoundCorner />
                    {zh ? '圆角' : 'Corners'}
                  </button>
                </div>
                {swatches('paper')}
                {range(
                  frame,
                  frame === 'border' ? (zh ? '宽度' : 'Width') : zh ? '圆角' : 'Radius',
                  0,
                  frame === 'radius' ? 50 : 28,
                )}
              </>
            )}
            {panel === 'more' && (
              <>
                <p role="status">
                  {error ||
                    (busy
                      ? zh
                        ? '正在打开…'
                        : 'Opening…'
                      : zh
                        ? '用当前图片继续处理'
                        : 'Continue with this photo')}
                </p>
                <div className="m-strip m-more">
                  {destinations
                    .filter((p) => p !== '/collage-maker')
                    .map((path) => {
                      const t = tools.find((item) => item.path === path)!
                      return (
                        <button key={path} disabled={busy} onClick={() => next(path)}>
                          <ToolIcon name={t.toolKey} />
                          {t.name}
                        </button>
                      )
                    })}
                </div>
              </>
            )}
          </div>
        )}
        <nav className="m-nav" aria-label={zh ? '编辑工具' : 'Editing tools'}>
          {tabs.map(([id, cn, en, Icon], i) => (
            <button
              key={id}
              title={(zh ? cn : en) + ' (' + (i + 1) + ')'}
              aria-keyshortcuts={String(i + 1)}
              aria-pressed={expanded && panel === id}
              onClick={() => tab(id)}
            >
              <i>
                <Icon />
              </i>
              {zh ? cn : en}
            </button>
          ))}
        </nav>
      </div>
      {keys && (
        <Sheet title={zh ? '快捷键' : 'Keyboard shortcuts'} close={() => showKeys(false)}>
          <header className="m-title">
            <strong>{zh ? '快捷键' : 'Keyboard shortcuts'}</strong>
            <button aria-label={zh ? '关闭' : 'Close'} onClick={() => showKeys(false)}>
              <X />
            </button>
          </header>
          {[
            [zh ? '切换编辑工具' : 'Switch tools', '1 – 6'],
            [zh ? '撤销' : 'Undo', 'Ctrl / ⌘ + Z'],
            [zh ? '重做' : 'Redo', 'Ctrl / ⌘ + Shift + Z'],
            [zh ? '导出' : 'Export', 'Ctrl / ⌘ + S'],
            [zh ? '缩放画布' : 'Zoom', '+ / −'],
            [zh ? '适应画布' : 'Fit', '0'],
            [zh ? '退出或关闭面板' : 'Back or close panel', 'Esc'],
          ].map(([name, key]) => (
            <div className="desk-key" key={key}>
              <span>{name}</span>
              <kbd>{key}</kbd>
            </div>
          ))}
        </Sheet>
      )}
      {saving && <SavePhoto pic={pic} edit={edit} close={() => save(false)} />}
    </>
  )
}
