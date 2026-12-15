export type ArticleCategory = 'basics' | 'formats' | 'privacy' | 'design' | 'dev'

export interface Article {
  slug: string
  category: ArticleCategory
  title: { zh: string; en: string }
  date: string
  excerpt: { zh: string; en: string }
  tags: string[]
  icon: 'compression' | 'format' | 'privacy' | 'annotation' | 'color'
  coverImage?: string
}

/** Bilingual category display labels. */
export const categoryLabels: Record<ArticleCategory, { zh: string; en: string }> = {
  basics:  { zh: '入门与基础', en: 'Basics' },
  formats: { zh: '格式与压缩', en: 'Formats & Compression' },
  privacy: { zh: '隐私与安全', en: 'Privacy & Security' },
  design:  { zh: '设计与创意', en: 'Design & Creative' },
  dev:     { zh: '前端与性能', en: 'Frontend & Performance' },
}

export function getCategoryLabel(category: ArticleCategory, lang: 'zh' | 'en'): string {
  return categoryLabels[category]?.[lang] ?? category
}

export const tagLabels: Record<string, { zh: string; en: string }> = {
  'SEO':           { zh: 'SEO',           en: 'SEO' },
  'SVG':           { zh: 'SVG',           en: 'SVG' },
  'QR':            { zh: '二维码',        en: 'QR' },
  'annotation':    { zh: '标注',          en: 'Annotation' },
  'beginner':      { zh: '入门',          en: 'Beginner' },
  'branding':      { zh: '品牌',          en: 'Branding' },
  'color':         { zh: '色彩',          en: 'Color' },
  'comparison':    { zh: '对比',          en: 'Comparison' },
  'compression':   { zh: '压缩',          en: 'Compression' },
  'copyright':     { zh: '版权',          en: 'Copyright' },
  'design':        { zh: '设计',          en: 'Design' },
  'formats':       { zh: '格式',          en: 'Formats' },
  'guide':         { zh: '指南',          en: 'Guide' },
  'metadata':      { zh: '元数据',        en: 'Metadata' },
  'optimization':  { zh: '优化',          en: 'Optimization' },
  'performance':   { zh: '性能',          en: 'Performance' },
  'photography':   { zh: '摄影',          en: 'Photography' },
  'privacy':       { zh: '隐私',          en: 'Privacy' },
  'productivity':  { zh: '效率',          en: 'Productivity' },
  'responsive':    { zh: '响应式',        en: 'Responsive' },
  'security':      { zh: '安全',          en: 'Security' },
  'social-media':  { zh: '社交媒体',      en: 'Social Media' },
  'tips':          { zh: '技巧',          en: 'Tips' },
  'tool-dev':      { zh: '工具开发',      en: 'Tool Dev' },
  'tutorial':      { zh: '教程',          en: 'Tutorial' },
  'vector':        { zh: '矢量',          en: 'Vector' },
  'watermark':     { zh: '水印',          en: 'Watermark' },
  'web-dev':       { zh: '前端开发',      en: 'Web Dev' },
}

export function getTagLabel(tag: string, lang: 'zh' | 'en'): string {
  return tagLabels[tag]?.[lang] ?? tag
}

/** 15 curated, high-value articles aligned with PictKit's tools and real search intent. */
export const articles: Article[] = [
  {
    slug: 'large-image-performance',
    category: 'dev',
    title: {
      zh: '浏览器里怎么流畅编辑 6000×4000 的大图',
      en: 'Editing 6000×4000 Photos in the Browser Without Freezing the Tab',
    },
    date: '2026-08-06',
    excerpt: {
      zh: '一张 6MB 的 JPEG 解码后占 96MB 内存。聊聊 Canvas 尺寸上限、降采样预览和 Web Worker 拆线程的实操经验。',
      en: 'A 6MB JPEG expands to 96MB of raw pixels in memory. Practical notes on canvas limits, downsampled previews, and Web Workers.',
    },
    tags: ['performance', 'web-dev', 'tool-dev'],
    icon: 'compression',
  },
  {
    slug: 'client-side-architecture',
    category: 'dev',
    title: {
      zh: '为什么图片工具应该留在浏览器本地跑',
      en: 'Why Image Tools Should Run Locally in the Browser',
    },
    date: '2026-07-31',
    excerpt: {
      zh: '从 Canvas 像素读写到 Web Worker 并发，记录 PictKit 为什么坚持纯前端架构、不把用户图片传上服务器。',
      en: 'From Canvas pixel buffers to Web Workers: why PictKit processes everything on your device instead of uploading files to a backend.',
    },
    tags: ['web-dev', 'performance', 'privacy', 'tool-dev'],
    icon: 'privacy',
  },
  {
    slug: 'photo-collage-storytelling',
    category: 'design',
    title: {
      zh: '跳出九宫格：多图拼图的排版与留白思路',
      en: 'Beyond the 3×3 Grid: Better Layouts and Spacing for Photo Collages',
    },
    date: '2026-07-18',
    excerpt: {
      zh: '几张照片拼在一起容易显得杂乱。通过主次比例、色调统一和适当的留白间距，把零散照片排得更耐看。',
      en: 'Multi-photo collages get cluttered fast. Use clear focal ratios, matching tones, and breathing room to keep layouts clean.',
    },
    tags: ['design', 'photography', 'social-media'],
    icon: 'annotation',
  },
  {
    slug: 'svg-format-guide',
    category: 'formats',
    title: {
      zh: 'SVG 为什么放大不糊？什么时候该用它',
      en: 'Why SVG Never Blurs — and When to Use It Instead of PNG',
    },
    date: '2026-07-16',
    excerpt: {
      zh: '讲清楚矢量路径和像素图的差别，以及图标、Logo、插画在网页里怎么在 SVG 和 PNG 之间做选择。',
      en: 'The real difference between vector paths and raster pixels, and when icons or logos belong in SVG rather than PNG.',
    },
    tags: ['SVG', 'vector', 'formats'],
    icon: 'format',
  },
  {
    slug: 'image-compression-deep-dive',
    category: 'formats',
    title: {
      zh: '聊点图片压缩的事儿，顺便说说 PictKit 的实现',
      en: 'How Image Compression Actually Works — and How PictKit Does It',
    },
    date: '2026-07-15',
    excerpt: {
      zh: '从有损和无损的差别讲起，拆解 JPEG、WebP、PNG 调色板、元数据清理，以及 PictKit 压缩工具的取舍。',
      en: 'Lossy vs. lossless encoding, JPEG vs. WebP, PNG palettes, metadata stripping, and the trade-offs behind PictKit’s compressor.',
    },
    tags: ['compression', 'tool-dev', 'formats'],
    icon: 'compression',
  },
  {
    slug: 'sitemap-cc-domain-issue',
    category: 'dev',
    title: {
      zh: '.cc 域名站点地图抓不到？一次 GSC 踩坑记录',
      en: 'Google Search Console Refused to Fetch Our .cc Sitemap — Here Is What Fixed It',
    },
    date: '2026-07-15',
    excerpt: {
      zh: '上线 .cc 域名后 GSC 一直报无法获取 sitemap.xml，排查了一圈发现是 .cc 后缀的老坑，切到 .com 后立刻恢复。',
      en: 'After launching on .cc, Search Console failed to read sitemap.xml no matter what we tried. Moving to .com solved it immediately.',
    },
    tags: ['SEO', 'web-dev'],
    icon: 'compression',
  },
  {
    slug: 'image-seo',
    category: 'dev',
    title: {
      zh: '图片 SEO 实操清单（2026）：Alt、命名、WebP 与 Sitemap',
      en: 'Image SEO Checklist (2026): Alt Text, File Names, WebP & Sitemaps',
    },
    date: '2026-07-10',
    excerpt: {
      zh: '按步骤核对图片 SEO 细节：Alt 怎么写不堆词、文件名规范、WebP 体积控制、懒加载以及图片 Sitemap 配置。',
      en: 'Practical Image SEO steps that move rankings: writing useful alt text, clean file names, WebP sizing, lazy loading, and image sitemaps.',
    },
    tags: ['SEO', 'optimization', 'guide'],
    icon: 'compression',
  },
  {
    slug: 'responsive-images',
    category: 'dev',
    title: {
      zh: '响应式图片怎么写：srcset、sizes 与 picture 实战',
      en: 'Responsive Images in Practice: srcset, sizes, and the picture Element',
    },
    date: '2026-07-05',
    excerpt: {
      zh: '不同屏幕给同一张大图既浪费流量又拖慢 LCP。用 srcset、sizes 和 WebP 降级，让手机和桌面各自加载合适分辨率。',
      en: 'Serving one desktop hero image to phones hurts LCP. Use srcset, sizes, and WebP fallbacks so every screen gets the right size.',
    },
    tags: ['web-dev', 'performance', 'responsive'],
    icon: 'compression',
  },
  {
    slug: 'qrcode-design',
    category: 'design',
    title: {
      zh: '二维码怎么设计才好扫又好看',
      en: 'Designing QR Codes That Look Clean and Scan Reliably',
    },
    date: '2026-01-25',
    excerpt: {
      zh: '改配色、加 Logo、调容错率时最容易踩的扫码失败坑：对比度下限、静区留白和印刷最小尺寸参考。',
      en: 'Color contrast, quiet zones, error correction levels, and minimum print sizes so custom QR codes never fail to scan.',
    },
    tags: ['design', 'QR', 'branding'],
    icon: 'annotation',
  },
  {
    slug: 'annotation-tips',
    category: 'basics',
    title: {
      zh: '截图与图片标注：怎么标才能一眼看懂',
      en: 'Screenshot & Image Annotation: How to Mark Up Clearly',
    },
    date: '2025-12-10',
    excerpt: {
      zh: '写文档、提 Bug 或做教程时，用好箭头、序号、局部模糊打码和高对比配色，减少反复解释的沟通成本。',
      en: 'Use arrows, callout boxes, sensitive-area blur, and consistent colors so bug reports and guides make sense at a glance.',
    },
    tags: ['annotation', 'tips', 'productivity'],
    icon: 'annotation',
  },
  {
    slug: 'privacy-guide',
    category: 'privacy',
    title: {
      zh: '发图前别忘了清 EXIF：照片里藏着哪些隐私信息',
      en: 'Strip EXIF Before Sharing: What Hidden Data Lives Inside Your Photos',
    },
    date: '2025-11-01',
    excerpt: {
      zh: '手机原图默认带着 GPS 经纬度、拍摄时间和设备型号。了解哪些平台会保留原图元数据，以及如何一键清除。',
      en: 'Original phone photos often store GPS coordinates, timestamps, and camera details. Learn when platforms keep them and how to strip them.',
    },
    tags: ['privacy', 'security', 'metadata'],
    icon: 'privacy',
  },
  {
    slug: 'watermark-guide',
    category: 'privacy',
    title: {
      zh: '图片加水印怎么放才不毁画面',
      en: 'How to Watermark Photos Without Ruining the Image',
    },
    date: '2025-09-20',
    excerpt: {
      zh: '角落单水印还是满屏平铺？聊聊透明度、字体粗细、位置选择，在防盗图和观感之间找到平衡点。',
      en: 'Corner mark or tiled overlay? Practical rules for opacity, placement, and typography so watermarks protect work without distracting.',
    },
    tags: ['watermark', 'copyright', 'guide'],
    icon: 'privacy',
  },
  {
    slug: 'color-theory',
    category: 'basics',
    title: {
      zh: '修图基础：亮度、对比度、饱和度与色温怎么配合',
      en: 'Photo Adjustment Basics: Brightness, Contrast, Saturation, and Warmth',
    },
    date: '2025-08-12',
    excerpt: {
      zh: '拉滑块总是把照片调过头？先看直方图与高光阴影，再微调对比度、自然饱和度和色温，修图更稳。',
      en: 'Stop over-editing sliders. Start with exposure and contrast, then balance saturation and white balance for natural results.',
    },
    tags: ['color', 'guide', 'beginner'],
    icon: 'color',
  },
  {
    slug: 'format-conversion',
    category: 'formats',
    title: {
      zh: 'JPG、PNG、WebP 怎么选？按场景直接对号入座',
      en: 'JPG vs. PNG vs. WebP: Which Image Format Fits Your Use Case',
    },
    date: '2025-08-05',
    excerpt: {
      zh: '摄影图、透明底图标、网页配图分别该用什么格式？对比体积、透明通道与浏览器兼容性，少走弯路。',
      en: 'Photos, transparent UI assets, and web banners each need a different format. Compare file size, alpha support, and compatibility.',
    },
    tags: ['formats', 'comparison'],
    icon: 'format',
  },
  {
    slug: 'compress-guide',
    category: 'formats',
    title: {
      zh: '图片压缩入门：怎么把体积压小又不明显糊',
      en: 'Image Compression Basics: Smaller Files Without Visible Artifacts',
    },
    date: '2025-07-20',
    excerpt: {
      zh: '质量参数设 80% 还是 85%？先缩尺寸再压缩为什么效果最好？总结日常传图和建站最省心的压缩习惯。',
      en: 'Should you pick 80% or 85% quality? Why resizing before compressing matters most, and simple defaults for everyday web uploads.',
    },
    tags: ['compression', 'guide', 'optimization'],
    icon: 'compression',
  },
]
