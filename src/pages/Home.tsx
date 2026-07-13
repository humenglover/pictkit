import { SITE_NAME } from '@/constants/site';
import { useState, useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import {
  Minimize2, Maximize2, Scissors, RefreshCw,
  Wand2, Droplets, SlidersHorizontal, Palette, Pipette,
  QrCode, ScanLine, FileImage, Image, Layers, SquareDashed,
  GitCompare, MessageSquare, PenLine, Monitor,
  Grid3X3, SplitSquareHorizontal,
  Search, Shield, Check, Lock, Zap, ArrowRight, ChevronDown, ArrowDown
} from "lucide-react"
import { cn } from "@/utils"
import ParticleBackground from "@/components/ParticleBackground"
import ToolsConstellation from "@/components/ToolsConstellation"

// ------------------------------
// Animations & Hooks
// ------------------------------
export function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true)
        observer.unobserve(entry.target)
      }
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' })

    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return { ref, isVisible }
}

export function RevealSection({ children, className, delay = 0 }: { children: React.ReactNode, className?: string, delay?: number }) {
  const { ref, isVisible } = useScrollReveal()
  return (
    <div
      ref={ref}
      className={cn(
        "transition-all duration-1000 ease-out",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10",
        className
      )}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}


export const ALL_TOOLS = [
  { toolKey: "compressImage", path: "/compress-image", Icon: Minimize2, group: "basicOps", tags: ["compress", "jpg", "png", "webp", "size", "reduce", "压缩", "缩小", "体积", "瘦身", "yashuo", "suoxiao", "tiji"] },
  { toolKey: "resizeImage", path: "/resize-image", Icon: Maximize2, group: "basicOps", tags: ["resize", "scale", "width", "height", "dimension", "尺寸", "大小", "Zoom", "改变大小", "chicun", "daxiao", "suofang"] },
  { toolKey: "transformImage", path: "/transform-image", Icon: Scissors, group: "basicOps", tags: ["crop", "rotate", "flip", "canvas", "transform", "trim", "裁剪", "旋转", "翻转", "剪裁", "caijian", "xuanzhuan", "fanzhuan"] },
  { toolKey: "convertImage", path: "/convert-image", Icon: RefreshCw, group: "basicOps", tags: ["convert", "format", "png", "jpeg", "webp", "ico", "转换", "格式", "zhuanhuan", "geshi"] },
  { toolKey: "imageFilters", path: "/image-filters", Icon: Wand2, group: "filterAdjust", tags: ["filter", "effect", "vintage", "film", "sepia", "preset", "滤镜", "特效", "胶片", "风格", "lvjing", "texiao", "jiaopian"] },
  { toolKey: "blurImage", path: "/blur-image", Icon: Droplets, group: "filterAdjust", tags: ["blur", "gaussian", "mosaic", "motion", "模糊", "Mosaic", "高斯模糊", "打码", "mohu", "masaike", "dama"] },
  { toolKey: "adjustImage", path: "/color-adjust", Icon: SlidersHorizontal, group: "filterAdjust", tags: ["color", "adjust", "brightness", "contrast", "saturation", "hue", "调色", "亮度", "对比度", "饱和度", "tiaose", "liangdu", "duibidu"] },
  { toolKey: "colorPicker", path: "/color-picker", Icon: Pipette, group: "filterAdjust", tags: ["color", "picker", "hex", "rgb", "eyedropper", "取色", "吸管", "颜色", "色彩", "quse", "xiguan", "yanse", "secai"] },
  { toolKey: "paletteGenerator", path: "/palette-generator", Icon: Palette, group: "filterAdjust", tags: ["palette", "color", "extract", "css", "tailwind", "色板", "配色", "提取", "主色调", "seban", "peise", "tiqu", "zhusediao"] },
  { toolKey: "addWatermark", path: "/watermark", Icon: PenLine, group: "markInfo", tags: ["watermark", "text", "stamp", "logo", "水印", "Text", "印章", "防盗", "shuiyin", "wenzhi", "fangdao"] },
  { toolKey: "annotateImage", path: "/annotate-image", Icon: PenLine, group: "markInfo", tags: ["annotate", "arrow", "text", "mark", "draw", "批注", "Arrow", "Brush", "标注", "涂鸦", "pizhu", "jiantou", "huabi", "biaozhu"] },
  { toolKey: "memeGenerator", path: "/meme-generator", Icon: MessageSquare, group: "markInfo", tags: ["meme", "text", "sticker", "caption", "表情包", "搞笑", "加字", "作图", "biaoqingbao", "gaoxiao", "jiazi", "zuotu"] },
  { toolKey: "imageCompare", path: "/image-compare", Icon: GitCompare, group: "markInfo", tags: ["compare", "before", "after", "slider", "diff", "对比", "比较", "差异", "找茬", "duibi", "bijiao", "chayi", "zhaocha"] },
  { toolKey: "exifViewer", path: "/exif-viewer", Icon: Monitor, group: "markInfo", tags: ["exif", "metadata", "camera", "gps", "lens", "查看", "Info", "参数", "属性", "chakan", "xinxi", "canshu", "shuxing"] },
  { toolKey: "removeMetadata", path: "/remove-metadata", Icon: Shield, group: "markInfo", tags: ["metadata", "exif", "gps", "privacy", "strip", "清除", "隐私", "元数据", "位置", "安全", "qingchu", "yinsi", "weizhi"] },
  { toolKey: "roundedBorder", path: "/rounded-border", Icon: SquareDashed, group: "basicOps", tags: ["round", "corner", "border", "frame", "radius", "Border Radius", "Border", "倒角", "yuanjiao", "biankuang"] },
  { toolKey: "photoFrame", path: "/photo-frame", Icon: Layers, group: "combineConvert", tags: ["frame", "photo", "polaroid", "film", "template", "相框", "拍立得", "套壳", "模板", "xiangkuang", "pailide", "taoke"] },
  { toolKey: "collageMaker", path: "/collage-maker", Icon: Grid3X3, group: "combineConvert", tags: ["collage", "grid", "layout", "merge", "拼图", "拼接", "网格", "长图", "pintu", "pinjie", "wangge", "changtu"] },
  { toolKey: "splitImage", path: "/split-image", Icon: SplitSquareHorizontal, group: "combineConvert", tags: ["split", "cut", "tile", "grid", "divide", "分割", "切图", "九宫格", "切块", "fenge", "qietu", "jiugongge", "qiekuai"] },
  { toolKey: "qrGenerator", path: "/qr-generator", Icon: QrCode, group: "combineConvert", tags: ["qr", "qrcode", "generate", "logo", "svg", "二维码", "生成", "扫码", "erweima", "shengcheng", "saoma"] },
  { toolKey: "qrDecoder", path: "/qr-decoder", Icon: ScanLine, group: "combineConvert", tags: ["qr", "decode", "scan", "read", "barcode", "二维码", "解码", "识别", "解析", "条形码", "jiema", "shibie", "jiexi"] },
  { toolKey: "svgConverter", path: "/svg-converter", Icon: FileImage, group: "combineConvert", tags: ["svg", "convert", "vector", "png", "webp", "矢量", "转换", "转码", "shiliao", "zhuanhuan", "zhuanma"] },
  { toolKey: "faviconGenerator", path: "/favicon-generator", Icon: Image, group: "combineConvert", tags: ["favicon", "ico", "icon", "html", "图标", "网站", "生成", "tubiao", "wangzhan", "shengcheng"] },
]

const POPULAR_KEYS = [
  "compressImage", "resizeImage", "transformImage", "convertImage",
  "addWatermark", "qrGenerator", "imageFilters", "blurImage",
]

function ToolCard({ toolKey, path, Icon }: {
  toolKey: string; path: string; Icon: React.ElementType
}) {
  const { t, i18n } = useTranslation()
  const lp = (p: string) => `/${i18n.language}${p}`
  return (
    <Link
      to={lp(path)}
      className={cn(
        "group relative flex flex-col p-3 sm:p-5 md:p-8 rounded-[20px] md:rounded-[24px] transition-all duration-500",
        "bg-bg-surface border border-border-default",
        "hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,0,0,0.06)] dark:hover:shadow-[0_20px_40px_rgba(255,255,255,0.03)] hover:border-blue/30"
      )}
    >
      <div className="w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-blue/10 flex items-center justify-center mb-3 sm:mb-4 md:mb-6 text-blue group-hover:scale-110 group-hover:rotate-6 transition-transform duration-500">
        <Icon className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7" strokeWidth={1.5} />
      </div>
      <div>
        <h3 className="text-[15px] sm:text-lg md:text-xl font-bold text-primary mb-1 md:mb-2 tracking-tight line-clamp-1">
          {t(`tools.${toolKey}`)}
        </h3>
        <p className="text-xs md:text-sm text-secondary font-medium leading-relaxed mb-4 md:mb-8 line-clamp-2">
          {t(`home.shortDesc.${toolKey}`, t(`desc.${toolKey}`))}
        </p>
      </div>
      <div className="mt-auto flex items-center gap-1.5 md:gap-2 text-blue font-bold text-xs md:text-sm">
        {t('home.useNow', 'Use Now')} <ArrowRight className="w-3 h-3 md:w-4 md:h-4 group-hover:translate-x-1.5 transition-transform" />
      </div>
    </Link>
  )
}

function FAQItem({ question, answer }: { question: string, answer: string }) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <div className="border-b border-border-default last:border-0">
      <button
        className="w-full flex justify-between items-center py-6 text-left group"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="text-lg font-bold text-primary group-hover:text-blue transition-colors">{question}</span>
        <ChevronDown className={cn("text-secondary transition-transform duration-300", isOpen && "rotate-180")} />
      </button>
      <div className={cn("overflow-hidden transition-all duration-300", isOpen ? "max-h-40 pb-6 opacity-100" : "max-h-0 opacity-0")}>
        <p className="text-secondary leading-relaxed">{answer}</p>
      </div>
    </div>
  )
}

function DashedArrow() {
  return (
    <div className="flex flex-col md:flex-row items-center justify-center shrink-0 z-0">
      {/* PC Horizontal */}
      <div className="hidden md:flex items-center w-8 lg:w-16 opacity-50">
        <div className="flex-1 h-0 border-t-2 border-dashed border-border-default" />
        <ArrowRight className="-ml-3 text-border-default" size={24} />
      </div>
      {/* 手机 Vertical */}
      <div className="flex md:hidden flex-col items-center h-10 my-2 opacity-50">
        <div className="flex-1 w-0 border-l-2 border-dashed border-border-default" />
        <ArrowDown className="-mt-3 text-border-default" size={24} />
      </div>
    </div>
  )
}

export default function Home() {
  const { t, i18n } = useTranslation()
  const lp = (path: string) => `/${i18n.language}${path}`
  const popularTools = ALL_TOOLS.filter(tool => POPULAR_KEYS.includes(tool.toolKey))

  return (
    <div className="flex flex-col bg-bg-base theme-transition selection:bg-blue/30">

      {/* ------------------------------
          PHASE 1: HERO SECTION 
      ------------------------------ */}
      <section className="relative w-full min-h-[85vh] flex flex-col items-center justify-center pt-20 pb-16">
        <ParticleBackground />

        <div className="relative z-10 text-center space-y-4 px-4 w-full max-w-4xl mx-auto">
          {/* 超大主视觉 */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-primary leading-[1.1] tracking-tight mb-8 md:mb-12">
            {t("home.heroTitle", "What image would you like to process?")}
          </h1>

          {/* 搜索框 (触发全局搜索) */}
          <div className="mt-12 relative max-w-2xl mx-auto w-full group">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-secondary w-6 h-6 group-hover:text-blue transition-colors z-20" />
            <button
              onClick={() => window.dispatchEvent(new Event("open-global-search"))}
              className={cn(
                "w-full pl-16 pr-6 h-[64px] text-lg rounded-[24px] text-left",
                "bg-bg-surface border border-border-default",
                "shadow-[0_4px_20px_rgb(0,0,0,0.03)] dark:shadow-none",
                "hover:ring-4 hover:ring-blue/20 hover:border-blue/50",
                "transition-all duration-300 font-medium text-secondary/70 relative z-10 flex items-center justify-between"
              )}
            >
              {t("home.searchPlaceholder", "Search for a tool...")}
              <span className="hidden sm:inline-block text-[12px] font-bold text-secondary/50 border border-border-default rounded px-2 py-1">
                Ctrl + K / F
              </span>
            </button>
          </div>

          {/* 信任标签 */}
          <div className="flex flex-wrap items-center justify-center gap-6 mt-16 text-sm font-bold text-secondary">
            <span className="flex items-center gap-1.5"><Check className="w-4 h-4" /> {t('home.trust.local', 'Local Processing')}</span>
            <span className="flex items-center gap-1.5"><Check className="w-4 h-4" /> {t('home.trust.noupload', 'No Uploads')}</span>
            <span className="flex items-center gap-1.5"><Check className="w-4 h-4" /> {t('home.trust.free', 'Free to Use')}</span>
          </div>
        </div>
      </section>

      {/* ------------------------------
          PHASE 2: PRODUCT CAPABILITIES
      ------------------------------ */}
      <section className="max-w-6xl mx-auto w-full px-4 py-24 space-y-32">

        {/* Module 1: Intro / 压缩优化 */}
        <RevealSection className="flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue/10 text-blue text-xs font-bold uppercase tracking-widest border border-blue/20">
              <Minimize2 size={14} /> {t('home.features.compress.tag', 'Image Optimization')}
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-primary tracking-tight">
              {t('home.features.compress.title', '快速压缩Image，\n保持高清质量。').split('\n').map((l, i) => <span key={i} className="block">{l}</span>)}
            </h2>
            <p className="text-lg text-secondary">
              {t('home.features.compress.desc', '在浏览器端直接处理大尺寸Image，瞬间减小体积。无需等待Upload，完美平衡压缩率与画质。')}
            </p>
          </div>
          <div className="flex-1 w-full">
            <div className="relative rounded-3xl bg-bg-surface border border-border-default shadow-xl overflow-hidden aspect-[4/3] flex items-center justify-center group hover:-translate-y-2 transition-transform duration-500">
              <div className="absolute inset-0 bg-blue/5 group-hover:bg-blue/10 transition-colors" />
              <div className="relative w-3/4 bg-bg-base rounded-2xl shadow-sm border border-border-default p-5">
                <div className="flex justify-between items-center mb-6">
                  <div className="w-1/3 h-2.5 bg-secondary/20 rounded-full" />
                  <div className="text-xs font-bold text-blue bg-blue/10 px-2 py-1 rounded-md">- 80%</div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1 h-28 bg-secondary/10 rounded-xl relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-secondary/5 to-secondary/10" />
                  </div>
                  <div className="flex-1 h-28 bg-blue/10 rounded-xl border-2 border-blue/30 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue/10 to-blue/20" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </RevealSection>

        {/* Module 2: Format Conversion (Reverse Layout) */}
        <RevealSection className="flex flex-col md:flex-row-reverse items-center gap-12">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 text-green-600 dark:text-green-400 text-xs font-bold uppercase tracking-widest border border-green-500/20">
              <RefreshCw size={14} /> {t('home.features.convert.tag', 'Format Conversion')}
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-primary tracking-tight">
              {t('home.features.convert.title', '全格式无缝转换，\n适应任何场景。').split('\n').map((l, i) => <span key={i} className="block">{l}</span>)}
            </h2>
            <p className="text-lg text-secondary">
              {t('home.features.convert.desc', '支持 JPEG, PNG, WebP, SVG, ICO 等多种格式。批量转换一步到位，彻底解决跨平台格式兼容问题。')}
            </p>
          </div>
          <div className="flex-1 w-full">
            <div className="relative rounded-3xl bg-bg-surface border border-border-default shadow-xl overflow-hidden aspect-[4/3] flex items-center justify-center group hover:-translate-y-2 transition-transform duration-500">
              <div className="absolute inset-0 bg-green-500/5 group-hover:bg-green-500/10 transition-colors" />
              <div className="flex items-center gap-6 relative">
                <div className="px-6 py-4 rounded-2xl bg-bg-base border border-border-default font-bold text-secondary text-lg shadow-sm">PNG</div>
                <ArrowRight className="text-green-500/50 group-hover:text-green-500 group-hover:translate-x-1 transition-all" size={28} />
                <div className="px-6 py-4 rounded-2xl bg-green-500 text-white font-bold shadow-lg shadow-green-500/20 text-lg">WebP</div>
              </div>
            </div>
          </div>
        </RevealSection>

        {/* Module 3: 智能处理 */}
        <RevealSection className="flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-xs font-bold uppercase tracking-widest border border-cyan-500/20">
              <Wand2 size={14} /> {t('home.features.smart.tag', 'Smart Editing')}
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-primary tracking-tight">
              {t('home.features.smart.title', '强大的图像处理，\n细节尽在掌控。').split('\n').map((l, i) => <span key={i} className="block">{l}</span>)}
            </h2>
            <p className="text-lg text-secondary">
              {t('home.features.smart.desc', '裁剪、旋转、滤镜、色卡提取、二维码解码等十余种高级功能。极简的界面设计，专业的处理效果。')}
            </p>
          </div>
          <div className="flex-1 w-full">
            <div className="relative rounded-3xl bg-bg-surface border border-border-default shadow-xl overflow-hidden aspect-[4/3] flex items-center justify-center group hover:-translate-y-2 transition-transform duration-500">
              <div className="absolute inset-0 bg-cyan-500/5 group-hover:bg-cyan-500/10 transition-colors" />
              <div className="grid grid-cols-2 gap-4 relative w-3/4 p-4 bg-bg-base rounded-2xl shadow-sm border border-border-default">
                <div className="h-20 rounded-xl bg-cyan-500/20 border border-cyan-500/20" />
                <div className="h-20 rounded-xl bg-bg-surface border border-border-default" />
                <div className="h-20 rounded-xl bg-bg-surface border border-border-default" />
                <div className="h-20 rounded-xl bg-cyan-500/20 border border-cyan-500/20" />
              </div>
            </div>
          </div>
        </RevealSection>

      </section>

      {/* ------------------------------
          PHASE 3: TOOL SHOWCASE & USAGE FLOW
      ------------------------------ */}

      {/* 全部工具星图展示 */}
      <section className="max-w-[1400px] mx-auto w-full px-4 py-12 pb-24">
        <div className="text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-primary mb-4 tracking-tight">
            {i18n.language.startsWith('zh') ? '全能影像工具站' : 'All-in-One Image Tools'}
          </h2>
          <p className="text-secondary text-lg mb-8 max-w-2xl mx-auto">
            {i18n.language.startsWith('zh')
              ? '探索超过 20 种专业级图像处理能力。点击任意星球，立即进入使用界面。'
              : 'Explore over 20 professional image processing capabilities. Click any planet to dive right in.'}
          </p>
          <ToolsConstellation />
        </div>
      </section>

      {/* 使用流程 (三步完成) */}
      <section className="bg-bg-surface border-y border-border-default py-24">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-primary mb-16 tracking-tight">
            {t('home.flow.title', 'Three Steps to Process Images')}
          </h2>
          <div className="flex flex-col md:flex-row justify-center items-center relative">

            {/* 步骤 1 */}
            <RevealSection delay={0} className="relative z-10 flex flex-col items-center p-8 bg-bg-base border border-border-default shadow-sm rounded-3xl w-full max-w-sm md:w-72">
              <div className="w-14 h-14 rounded-full bg-blue/10 text-blue font-black text-2xl flex items-center justify-center mb-6">01</div>
              <h3 className="text-xl font-bold text-primary mb-2">{t('home.flow.step1', 'Upload Image')}</h3>
              <p className="text-base text-secondary">{t('home.flow.step1Desc', '支持拖拽，纯浏览器本地加载，瞬间响应')}</p>
            </RevealSection>

            <DashedArrow />

            {/* 步骤 2 */}
            <RevealSection delay={150} className="relative z-10 flex flex-col items-center p-8 bg-bg-base border border-border-default shadow-sm rounded-3xl w-full max-w-sm md:w-72">
              <div className="w-14 h-14 rounded-full bg-blue/10 text-blue font-black text-2xl flex items-center justify-center mb-6">02</div>
              <h3 className="text-xl font-bold text-primary mb-2">{t('home.flow.step2', 'Auto Process')}</h3>
              <p className="text-base text-secondary">{t('home.flow.step2Desc', '闪电般的计算速度，所见即所得的极简编辑')}</p>
            </RevealSection>

            <DashedArrow />

            {/* 步骤 3 */}
            <RevealSection delay={300} className="relative z-10 flex flex-col items-center p-8 bg-bg-base border border-border-default shadow-sm rounded-3xl w-full max-w-sm md:w-72">
              <div className="w-14 h-14 rounded-full bg-blue/10 text-blue font-black text-2xl flex items-center justify-center mb-6">03</div>
              <h3 className="text-xl font-bold text-primary mb-2">{t('home.flow.step3', 'Download Result')}</h3>
              <p className="text-base text-secondary">{t('home.flow.step3Desc', '一键导出高清原图，数据全程不离开您的电脑')}</p>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* ------------------------------
          PHASE 4: PRIVACY & FAQ
      ------------------------------ */}

      {/* 隐私安全声明 */}
      <section className="py-32 px-4 max-w-4xl mx-auto text-center">
        <RevealSection className="flex flex-col items-center">
          <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mb-8 shadow-[0_0_60px_rgba(34,197,94,0.2)]">
            <Shield className="w-10 h-10 text-green-500" />
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold text-primary mb-6 tracking-tight">
            {t('home.privacy.title', 'Your Images, Always Yours')}
          </h2>
          <p className="text-xl text-secondary max-w-2xl mx-auto mb-16 leading-relaxed">
            {t('home.privacy.desc', '我们采用前沿的 WebAssembly 技术，所有Image处理都在您的浏览器本地完成。没有服务器Upload，没有数据泄露风险。')}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full text-left">
            <div className="p-8 bg-bg-surface border border-border-default rounded-3xl transition-transform hover:-translate-y-1">
              <Lock className="text-green-500 mb-6" size={28} />
              <h4 className="font-bold text-primary text-xl mb-3">{t('home.privacyCards.secure.title', 'Absolutely Private')}</h4>
              <p className="text-sm text-secondary leading-relaxed">{t('home.privacyCards.secure.desc', '处理机密文档、证件照不再担忧，您的数据永远只停留在您的设备上。')}</p>
            </div>
            <div className="p-8 bg-bg-surface border border-border-default rounded-3xl transition-transform hover:-translate-y-1">
              <Zap className="text-amber-500 mb-6" size={28} />
              <h4 className="font-bold text-primary text-xl mb-3">{t('home.privacyCards.speed.title', 'Extreme Speed')}</h4>
              <p className="text-sm text-secondary leading-relaxed">{t('home.privacyCards.speed.desc', '彻底省去漫长的网络Upload和下载时间，无论是 1MB 还是 50MB 的原片都能秒级响应。')}</p>
            </div>
            <div className="p-8 bg-bg-surface border border-border-default rounded-3xl transition-transform hover:-translate-y-1">
              <Monitor className="text-blue mb-6" size={28} />
              <h4 className="font-bold text-primary text-xl mb-3">{t('home.privacyCards.offline.title', 'Works Offline')}</h4>
              <p className="text-sm text-secondary leading-relaxed">{t('home.privacyCards.offline.desc', '页面初次加载完成后，即使断开网络连接，也可以继续无缝使用所有的核心处理功能。')}</p>
            </div>
          </div>
        </RevealSection>
      </section>

      {/* FAQ FAQ */}
      <section className="py-32 bg-bg-surface border-t border-border-default">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-extrabold text-primary mb-16 tracking-tight text-center">
            {t('home.faq.title', 'FAQ')}
          </h2>
          <div className="bg-bg-base border border-border-default rounded-[32px] px-8 md:px-12 shadow-sm">
            <FAQItem
              question={t('home.faq.q1', 'Which image formats are supported?')}
              answer={t('home.faq.a1', '我们支持绝大多数主流图像格式，包括 JPG, PNG, WebP, GIF，部分转换Tools甚至支持解析和输出 SVG、ICO 等特殊格式。')}
            />
            <FAQItem
              question={t('home.faq.q2', 'Will my images be uploaded to a server?')}
              answer={t('home.faq.a2', '绝对不会。我们的产品架构完全依赖于您的浏览器进行计算（客户端算力），不存在任何用于收集、暂存or处理Image的后台服务器。')}
            />
            <FAQItem
              question={t('home.faq.q3', 'Is there a file size limit for large images?')}
              answer={t('home.faq.a3', '理论上没有系统硬性限制，但受限于浏览器自身的内存分配，过大的Image可能会导致页面卡顿。一般情况下，处理单张 50MB 以内的原片都毫无压力。')}
            />
            <FAQItem
              question={t('home.faq.q4', 'Are these advanced tools really free?')}
              answer={t('home.faq.a4', '是的！核心基础功能永久免费。为了维持日常开发和服务器开销，我们会保留极少量的非打扰式广告，但绝不会影响您的正常操作心流。')}
            />
          </div>
        </div>
      </section>

      {/* ------------------------------
          PHASE 5: FOOTER
      ------------------------------ */}
      <footer className="bg-bg-base border-t border-border-default pt-24 pb-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-12 md:gap-8 mb-20">
            <div className="col-span-2">
              <div className="flex items-center gap-3 mb-6 text-primary font-bold text-2xl tracking-tight">
                <div className="w-10 h-10 bg-blue/10 rounded-xl flex items-center justify-center text-blue">
                  <FileImage size={24} />
                </div>
                {t('home.brandName', 'Image Tools')}
              </div>
              <p className="text-base text-secondary leading-relaxed max-w-sm font-medium" dangerouslySetInnerHTML={{ __html: t('home.footer.desc', '让专业级Image处理变得前所未有的简单。<br/>不再需要在Tools间反复切换，在浏览器CN一站式完成一切。') }} />
            </div>

            <div>
              <h4 className="font-bold text-primary mb-6 uppercase text-xs tracking-widest">{t('home.footer.coreTools', 'Core Tools')}</h4>
              <ul className="space-y-4 text-sm text-secondary font-medium">
                <li><Link to={lp("/compress-image")} className="hover:text-blue transition-colors">{t('home.footer.compress', 'Smart Image Compression')}</Link></li>
                <li><Link to={lp("/convert-image")} className="hover:text-blue transition-colors">{t('home.footer.convert', '无损Format Conversion')}</Link></li>
                <li><Link to={lp("/image-filters")} className="hover:text-blue transition-colors">{t('home.footer.filters', 'Advanced Film Filters')}</Link></li>
                <li><Link to={lp("/remove-metadata")} className="hover:text-blue transition-colors">{t('home.footer.metadata', 'Privacy Metadata Removal')}</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-primary mb-6 uppercase text-xs tracking-widest">{t('home.footer.resources', 'Resources与帮助')}</h4>
              <ul className="space-y-4 text-sm text-secondary font-medium">
                <li><Link to={lp("/manual")} className="hover:text-blue transition-colors">{t('home.footer.manual', 'Quick Start Guide')}</Link></li>
                <li><a href="https://github.com" target="_blank" rel="noreferrer" className="hover:text-blue transition-colors">{t('home.footer.changelog', 'Changelog')}</a></li>
                <li><a href="mailto:shengqiangwang666@gmail.com" className="hover:text-blue transition-colors">{t('home.footer.feedback', 'Submit Feedback')}</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-primary mb-6 uppercase text-xs tracking-widest">{t('home.footer.terms', 'About条款')}</h4>
              <ul className="space-y-4 text-sm text-secondary font-medium">
                <li><Link to={lp("/privacy")} className="hover:text-blue transition-colors">{t('home.footer.privacyPolicy', 'Privacy Policy')}</Link></li>
                <li><Link to={lp("/terms")} className="hover:text-blue transition-colors">{t('home.footer.termsOfService', 'Terms of Service')}</Link></li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-border-default/50 text-sm text-secondary font-medium">
            <p>© {new Date().getFullYear()} {t('home.brandName', 'Image Tools')}. {t('home.footer.rights', 'All rights reserved.')}</p>
            <div className="mt-4 md:mt-0 flex gap-6">
              <span className="flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer"><Shield size={16} /> {t('home.trust.local', 'Local Processing安全认证')}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
