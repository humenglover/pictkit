'use client'
import {
  Children,
  isValidElement,
  cloneElement,
  useState,
  useEffect,
  type CSSProperties,
  useRef,
  type ReactNode,
  type ReactElement,
  type ButtonHTMLAttributes,
} from 'react'
import {
  ChevronLeft,
  ChevronsUpDown,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Scale,
  SlidersHorizontal,
  Target,
  Image,
  Minimize2,
  ShieldCheck,
  Maximize2,
  MoveHorizontal,
  MoveVertical,
  Scan,
  Expand,
  Percent,
  Frame,
  SquareRoundCorner,
  Square,
  RectangleHorizontal,
  RectangleVertical,
  GalleryHorizontal,
  Grid3X3,
  Grid2X2,
  Columns3,
  Grid2X2Plus,
  Blend,
  Droplets,
  Sun,
  Contrast,
  Aperture,
  Haze,
  Palette,
  Camera,
  MapPin,
  Clock,
  ScanEye,
  Settings2,
  Columns2,
  Split,
  Layers,
  Focus,
  Type,
  Move,
  Eye,
  Component,
  PaintBucket,
  Thermometer,
  SunDim,
  SunMedium,
  Moon,
  ArrowDown,
  ArrowRight,
  Code2,
  PanelsTopLeft,
  Circle,
  Ellipsis,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { useDirectory } from '../layout/ToolContext'
import { Sheet } from './Sheet'

const icons: Record<string, LucideIcon[]> = {
  compressImage: [Scale, SlidersHorizontal, Target, Image, Minimize2, ShieldCheck],
  resizeImage: [Percent, Maximize2, MoveHorizontal, MoveVertical, Scan, Expand],
  transformImage: [Scan, Square, RectangleHorizontal, GalleryHorizontal, Frame, RectangleVertical],
  adjustImage: [
    Blend,
    Sun,
    Contrast,
    SunMedium,
    SunDim,
    Moon,
    Aperture,
    Droplets,
    Palette,
    Thermometer,
    PaintBucket,
    Blend,
  ],
  blurImage: [Droplets, Grid3X3, Focus, MoveHorizontal, Aperture, Square, Haze],
  roundedBorder: [Layers, SquareRoundCorner, Square, Frame, Blend],
  splitImage: [Grid3X3, Grid2X2Plus, Columns3, Grid2X2],
  addWatermark: [Type, Move, Eye],
  imageCompare: [Split, Columns2, ScanEye],
  exifViewer: [LayoutGrid, Camera, MapPin, Settings2, Clock, Aperture, Image],
  paletteGenerator: [Palette, Component, Layers, Contrast],
  collageMaker: [LayoutGrid, ArrowDown, ArrowRight],
  faviconGenerator: [Square, SquareRoundCorner, Circle],
  svgConverter: [Image, Code2, PanelsTopLeft],
}
type Button = ReactElement<ButtonHTMLAttributes<HTMLButtonElement>>
export function Modes({ children }: { children: ReactNode }) {
  const { active, lang } = useDirectory()
  const list = Children.toArray(children).filter((item): item is Button => isValidElement(item))
  const [more, setMore] = useState(false)
  const selected = list.findIndex((b) => !!b.props['aria-pressed'])
  const wide = list.length > 5
  const visible = wide && !more ? [0, 1, 2, Math.max(3, selected)] : list.map((_, i) => i)
  return (
    <div
      className="op-modes"
      data-open={wide && more}
      style={{ '--mode-count': wide ? (more ? 4 : 5) : list.length } as CSSProperties}
    >
      {visible.map((i) => {
        const b = list[i],
          Icon = icons[active?.toolKey || '']?.[i]
        return cloneElement(
          b,
          {
            className: 'op-mode',
            onClick: (e) => {
              b.props.onClick?.(e)
              setMore(false)
            },
          },
          <>
            {Icon && <Icon aria-hidden />}
            {b.props.children}
          </>,
        )
      })}
      {wide && (
        <button type="button" className="op-mode" aria-expanded={more} onClick={() => setMore(!more)}>
          {more ? <ChevronsUpDown /> : <LayoutGrid />}
          {lang === 'zh' ? (more ? '收起' : '更多') : more ? 'Less' : 'More'}
        </button>
      )}
    </div>
  )
}
export function ToolDock({
  children,
  controls,
  film,
  actions,
}: {
  children?: ReactNode
  controls?: ReactNode
  film?: ReactNode
  actions: ReactNode
}) {
  const { lang } = useDirectory(),
    [fold, set] = useState(false)
  const start = useRef(0),
    swipe = useRef(0)
  useEffect(() => {
    const side = matchMedia('(min-width:540px) and (max-height:530px)')
    const expand = () => {
      if (side.matches) set(false)
    }
    side.addEventListener('change', expand)
    return () => side.removeEventListener('change', expand)
  }, [])
  return (
    <div className="op-dock md:hidden" data-settings={Boolean(children || controls || film)}>
      {(children || controls || film) && (
        <button
          className="m-pull"
          type="button"
          aria-expanded={!fold}
          aria-label={lang === 'zh' ? '展开或收起设置' : 'Toggle settings'}
          onPointerDown={(e) => {
            start.current = e.clientY
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerUp={(e) => {
            if (Math.abs(e.clientY - start.current) > 16) {
              swipe.current = Date.now()
              set(e.clientY > start.current)
            }
          }}
          onClick={() => {
            if (Date.now() - swipe.current > 250) set(!fold)
          }}
        >
          {fold ? <ChevronUp /> : <ChevronDown />}
        </button>
      )}
      {!fold && (
        <div className="op-body">
          {film && <div className="op-film">{film}</div>}
          {children}
          {controls && <div className="op-controls">{controls}</div>}
        </div>
      )}
      <div className="op-actions">{actions}</div>
    </div>
  )
}
export function ToolStatus({
  children,
  info,
  help,
}: {
  children: ReactNode
  info?: ReactNode
  help: () => void
}) {
  const { lang, active, openMenu } = useDirectory()
  return (
    <div className="pk-status op-status md:hidden">
      <Link prefetch={false} href={'/' + lang} aria-label={lang === 'zh' ? '返回' : 'Back'}>
        <ChevronLeft />
      </Link>
      <div className="op-summary">
        <strong>{active?.name}</strong>
        {info}
      </div>
      {children}
      <button
        className="op-menu"
        aria-label={lang === 'zh' ? '工具菜单' : 'Tool menu'}
        onClick={() => openMenu(help)}
      >
        <Ellipsis />
      </button>
    </div>
  )
}
export function ToolSheet({ children, close }: { children: ReactNode; close: () => void }) {
  const { active } = useDirectory()
  return (
    <Sheet title={active?.name || 'PictKit'} close={close}>
      <div className="op-sheet">{children}</div>
    </Sheet>
  )
}
