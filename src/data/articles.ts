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
      zh: '浏览器里怎么流畅编辑 6000×4000 超大图：Canvas 内存上限与降采样实践',
      en: 'Editing 6000×4000 Photos in the Browser Without Freezing the Tab',
    },
    date: '2026-08-06',
    excerpt: {
      zh: '一张 6MB 的 2400 万像素 JPEG 照片解码到内存后其实是 96MB 裸像素。本文结合暗房印相与图像金字塔原理，拆解 iOS Safari 单画布 1677 万像素上限、双分辨率预览与导出管线、Web Worker 拆线程以及 Canvas 内存主动回收的工程实践，避免网页修大图时卡顿或闪退。',
      en: 'A 6MB 24MP JPEG expands to 96MB of raw RGBA in RAM. Learn canvas memory limits, mipmap downsampling, Web Workers, and cleanup to edit large photos smoothly.',
    },
    tags: ['performance', 'web-dev', 'tool-dev'],
    icon: 'compression',
  },
  {
    slug: 'client-side-architecture',
    category: 'dev',
    title: {
      zh: '为什么在线图片工具应该留在浏览器本地运行：纯前端零上传隐私架构详解',
      en: 'Why Image Tools Should Run Locally in the Browser: Zero-Upload Architecture',
    },
    date: '2026-07-31',
    excerpt: {
      zh: '证件照、未发布设计稿和家庭合影本不该上传到陌生人的云端服务器。从旧式冲印店信封到自家暗房，本文讲清楚 PictKit 为什么坚持纯浏览器本地架构，以及 File API、HTML5 Canvas、Web Workers 与 OffscreenCanvas 如何让图片在断网与零上传下依然保持流畅处理。',
      en: 'ID photos and private drafts should never sit on remote servers. See how File API, Canvas, Web Workers, and OffscreenCanvas power fast, zero-upload tools.',
    },
    tags: ['web-dev', 'performance', 'privacy', 'tool-dev'],
    icon: 'privacy',
  },
  {
    slug: 'photo-collage-storytelling',
    category: 'design',
    title: {
      zh: '跳出九宫格：从摄影画册到多图拼图的排版节奏、主次比例与留白思路',
      en: 'Beyond the 3×3 Grid: Storytelling, Layout Rhythm & Spacing for Photo Collages',
    },
    date: '2026-07-18',
    excerpt: {
      zh: '多张照片拼在一起为什么常常显得拥挤杂乱？回顾 1938 年沃克·埃文斯《美国照片》画册编排与日本摄影集跨页留白，本文结合真实案例拆解如何选定视觉锚点图、统一相邻画面影调与色彩、合理控制外边距与格间留白，以及什么时候该用竖向长图拼接而不是传统九宫格，把零散的旅行与日常照片排得从容耐看且更有呼吸节奏感。',
      en: 'Draw from Walker Evans’s 1938 photobook sequencing and Japanese spreads: use focal anchors, tonal kinship, and clean margins to craft calm photo collages.',
    },
    tags: ['design', 'photography', 'social-media'],
    icon: 'annotation',
  },
  {
    slug: 'svg-format-guide',
    category: 'formats',
    title: {
      zh: 'SVG 矢量图为什么放大不糊？从贝塞尔曲线到网页图标与 PNG 的选型边界',
      en: 'Why SVG Never Blurs: Bézier Curves & When to Use SVG Instead of PNG',
    },
    date: '2026-07-16',
    excerpt: {
      zh: '从 1959 年雪铁龙与雷诺汽车车身设计的贝塞尔曲线，到 1984 年 PostScript 与 2001 年 W3C SVG 1.0 标准，本文讲清楚矢量路径与像素位图的本质差异，并结合网页 Logo、UI 图标、印刷放大和前端安全风险，说明哪些场景该坚持用 SVG，哪些场景转成高清 PNG 更稳妥。',
      en: 'From 1960s Renault Bézier curves to W3C SVG 1.0: understand vector math vs. pixels, when logos and icons belong in SVG, and when exporting PNG makes sense.',
    },
    tags: ['SVG', 'vector', 'formats'],
    icon: 'format',
  },
  {
    slug: 'image-compression-deep-dive',
    category: 'formats',
    title: {
      zh: '图片压缩原理与实践：从人眼色度采样、JPEG DCT 到 WebP 与 PNG 调色板',
      en: 'How Image Compression Works: YCbCr, JPEG DCT, WebP & PNG Quantization',
    },
    date: '2026-07-15',
    excerpt: {
      zh: '为什么把照片压掉七成体积肉眼却几乎看不出差别？本文从人眼视网膜视杆细胞与视锥细胞分工讲起，拆解 YCbCr 4:2:0 色度子采样、1992 年 JPEG 8×8 DCT 变换、PNG 中位切分调色板量化，以及 WebP 与 AVIF 的演进历程，并分享 PictKit 本地压缩工具的画质与体积取舍。',
      en: 'Explore retinal luminance vs. chroma, YCbCr 4:2:0 subsampling, 1992 JPEG DCT blocks, PNG median-cut palettes, WebP, and AVIF behind PictKit’s compressor.',
    },
    tags: ['compression', 'tool-dev', 'formats'],
    icon: 'compression',
  },
  {
    slug: 'sitemap-cc-domain-issue',
    category: 'dev',
    title: {
      zh: '.cc 域名站点地图无法抓取？一次 Google Search Console 完整排查与迁域记录',
      en: 'Google Search Console Couldn’t Fetch Our .cc Sitemap: Full Debugging Log',
    },
    date: '2026-07-15',
    excerpt: {
      zh: '网站最初上线 .cc 域名时，Google Search Console 反复报错“无法获取 sitemap.xml”。本文完整复盘从 XML 语法校验、robots.txt 核查、curl HTTP 200 与压缩头比对、双斜杠路径测试到对照域名验证的全过程，以及最终迁移至 .com 后抓取瞬间恢复的真实踩坑经验。',
      en: 'When Search Console refused to fetch sitemap.xml on our .cc domain, we checked XML, robots.txt, curl headers, and alternate domains before moving to .com.',
    },
    tags: ['SEO', 'web-dev'],
    icon: 'compression',
  },
  {
    slug: 'image-seo',
    category: 'dev',
    title: {
      zh: '图片 SEO 实操清单（2026）：Alt 文本写法、文件命名、WebP 压缩与图片 Sitemap',
      en: 'Image SEO Checklist (2026): Alt Text, File Names, WebP & Image Sitemaps',
    },
    date: '2026-07-10',
    excerpt: {
      zh: '写好图片 Alt 不是堆砌关键词，而是像 1936 年多萝西娅·兰格的国会图书馆档案图注那样准确交代主体与语境。本文系统整理 2026 年图片 SEO 落地清单：自然 Alt 写法、语义化英文文件名、WebP 体积与宽高属性防 CLS、首屏 fetchpriority 优化以及图片 Sitemap 与结构化数据配置。',
      en: 'Write genuine alt text inspired by archival photo captions, clean filenames, WebP sizing, LCP fetchpriority, and image sitemaps to rank in Google & Bing.',
    },
    tags: ['SEO', 'optimization', 'guide'],
    icon: 'compression',
  },
  {
    slug: 'responsive-images',
    category: 'dev',
    title: {
      zh: '响应式图片怎么写：从暗房接触印相到 HTML srcset、sizes 与 picture 实战',
      en: 'Responsive Images in Practice: srcset, sizes, and the picture Element',
    },
    date: '2026-07-05',
    excerpt: {
      zh: '把 2400px 宽的桌面头图直接发给 375px 宽的手机屏幕，既浪费数倍移动流量又严重拖慢首屏 LCP 速度。本文回顾 2011 至 2014 年响应图片社区组推动 srcset 与 picture 标准的历程，用可直接复用的 HTML 示例讲清多倍屏分辨率切换、艺术指导裁切与 WebP 渐进降级方案。',
      en: 'Sending a 2400px desktop hero to a 375px phone ruins mobile LCP. Learn the history and practical HTML patterns for srcset, sizes, and picture fallbacks.',
    },
    tags: ['web-dev', 'performance', 'responsive'],
    icon: 'compression',
  },
  {
    slug: 'qrcode-design',
    category: 'design',
    title: {
      zh: '二维码怎么设计才好看又好扫：从 1994 年围棋盘灵感到对比度与容错率规范',
      en: 'QR Code Design Guide: From 1994 Go Boards to Contrast & Error Correction',
    },
    date: '2026-01-25',
    excerpt: {
      zh: '1994 年日本电装工程师原昌宏在午休围棋盘上得到灵感，发明了四角留三点 1:1:3:1:1 定位图形的 QR 码并放弃专利收费。本文结合这段设计史，讲清楚定制配色二维码最容易踩的扫码失败坑：明度对比度底线、四模块静区留白、L/M/Q/H 容错率、中心 Logo 遮挡上限以及海报与名片实体印刷最小尺寸规范。',
      en: 'Inspired by a 1994 Go board, QR codes rely on 1:1:3:1:1 finders. Learn quiet zones, contrast ratios, and L/M/Q/H error correction so custom codes scan fast.',
    },
    tags: ['design', 'QR', 'branding'],
    icon: 'annotation',
  },
  {
    slug: 'annotation-tips',
    category: 'basics',
    title: {
      zh: '截图与图片标注怎么画才一眼看懂：从达·芬奇手稿到最小有效差异原则',
      en: 'Screenshot & Image Annotation: Clear Markup Without Visual Clutter',
    },
    date: '2025-12-10',
    excerpt: {
      zh: '写产品文档、提 Bug 或做教学截图时，满屏粗红框和冗长文字只会让读者抓不住重点。借鉴达·芬奇解剖手稿、18 世纪植物图谱以及爱德华·塔夫特“最小有效差异”原则，本文总结了一套克制实用的截图与图片标注规范：单一强调色、边缘短箭头、精简编号标签、发图前局部隐私打码，显著降低研发与设计团队跨部门反复沟通的成本。',
      en: 'Borrow from Da Vinci’s notebooks and Tufte’s smallest effective difference: use one accent color, crisp edge arrows, short callouts, and local privacy blur.',
    },
    tags: ['annotation', 'tips', 'productivity'],
    icon: 'annotation',
  },
  {
    slug: 'privacy-guide',
    category: 'privacy',
    title: {
      zh: '发图前别忘了清 EXIF：照片元数据发展史、GPS 定位泄露风险与本地清除方法',
      en: 'Strip EXIF Before Sharing: Hidden GPS & Camera Metadata in Your Photos',
    },
    date: '2025-11-01',
    excerpt: {
      zh: '胶片时代摄影师常在相纸背面手记光圈快门，1995 年日本电子工业振兴协会将其数字化为 EXIF 标准，但智能手机加入 GPS 经纬度后，一张随手拍的原图就可能暴露家庭住址与出行轨迹。本文说明 EXIF/IPTC/XMP 记录了哪些敏感字段、微信原图与云盘等平台的保留规则，以及如何在浏览器本地一键清除。',
      en: 'Standardized in 1995, EXIF metadata now embeds smartphone GPS coordinates and timestamps. Learn which apps keep original tags and how to strip them locally.',
    },
    tags: ['privacy', 'security', 'metadata'],
    icon: 'privacy',
  },
  {
    slug: 'watermark-guide',
    category: 'privacy',
    title: {
      zh: '图片加水印怎么放才不毁画面：从 1282 年意大利纸水印与中国画印章落款说起',
      en: 'How to Watermark Photos Gracefully: From 1282 Paper Marks to Digital Opacity',
    },
    date: '2025-09-20',
    excerpt: {
      zh: '水印并非互联网时代的发明：早在 1282 年意大利法布里亚诺造纸匠就用铜丝在纸模上留下透光暗记，而中国传统书画的朱文白文印章与压角章更讲究以小印平衡留白。本文结合中西署名传统，总结现代摄影图、设计稿与身份证件复印件的水印实操建议：角落署名与全屏平铺如何取舍、25%–45% 透明度与克制字体排版细节。',
      en: 'Tracing watermarks from 1282 Fabriano paper molds and Chinese painter seals to digital photography: balance opacity, placement, and type without ruining art.',
    },
    tags: ['watermark', 'copyright', 'guide'],
    icon: 'privacy',
  },
  {
    slug: 'color-theory',
    category: 'basics',
    title: {
      zh: '修图调色基础：从亚当斯分区曝光法、开尔文色温到亮度对比度饱和度配合',
      en: 'Photo Color Basics: Ansel Adams’s Zone System, Kelvin Warmth & Tone Sliders',
    },
    date: '2025-08-12',
    excerpt: {
      zh: '拉修图滑块为什么总是把照片调过头、发灰或严重色偏？从安塞尔·亚当斯 1940 年创立的 11 级分区曝光法、约瑟夫·阿尔伯斯的色彩相互作用实验，以及 1900K 烛光到 7500K 阴影的真实开尔文色温切入，本文梳理了一套稳妥的修图调色顺序：先定曝光与影调层次，再微调白平衡、自然饱和度与黑白复古风格。',
      en: 'Stop over-pushing sliders. Connect Ansel Adams’s Zone System, Josef Albers’s color interaction, and real Kelvin temperatures to natural photo color edits.',
    },
    tags: ['color', 'guide', 'beginner'],
    icon: 'color',
  },
  {
    slug: 'format-conversion',
    category: 'formats',
    title: {
      zh: 'JPG、PNG、WebP 与 AVIF 怎么选？从 1994 年 GIF 专利风波看现代图片格式选型',
      en: 'JPG vs. PNG vs. WebP & AVIF: Format History and How to Pick the Right One',
    },
    date: '2025-08-05',
    excerpt: {
      zh: '1994 年底 Unisys 突然对 GIF 的 LZW 算法收取专利费，直接催生了开源无损、支持透明通道的 PNG；而 1992 年 JPEG 与 2010 年 WebP 则主攻摄影照片的高效压缩。本文梳理各格式诞生的真实来历，并按摄影图、透明底 UI 图标、网页配图与兼容性要求给出清晰直观的格式转换选型表。',
      en: 'From the 1994 Unisys GIF patent crisis that birthed PNG to JPEG, WebP, and AVIF: a clear, scene-by-scene guide to picking and converting image formats.',
    },
    tags: ['formats', 'comparison'],
    icon: 'format',
  },
  {
    slug: 'compress-guide',
    category: 'formats',
    title: {
      zh: '图片压缩实操入门：为什么先缩尺寸再降质量，以及 80% 画质甜点区判断法',
      en: 'Practical Image Compression: Why Resizing First Beats Crushing Quality',
    },
    date: '2025-07-20',
    excerpt: {
      zh: '把质量滑块直接拉到 40% 往往会出现明显蚊式噪点与色块，其实压缩图片的第一步永远是先按展示场景缩小多余像素尺寸。本文从印刷打样检视习惯出发，讲解 JPEG 质量曲线的 75%–85% 甜点区、文字截图该用 PNG 还是 WebP、100% 放大核对暗部与边缘的方法，以及顺手清理冗余 EXIF 元数据技巧。',
      en: 'Dropping JPEG quality to 40% causes blocky artifacts. Learn why resizing excess pixels first, targeting the 75–85% sweet spot, and proofing at 100% works best.',
    },
    tags: ['compression', 'guide', 'optimization'],
    icon: 'compression',
  },
]
