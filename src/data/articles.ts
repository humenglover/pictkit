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

/** Helper: get display label for a category in the given language. */
export function getCategoryLabel(category: ArticleCategory, lang: 'zh' | 'en'): string {
  return categoryLabels[category]?.[lang] ?? category
}

/** Bilingual tag display labels. Keyed by tag string, value is { zh, en }. */
export const tagLabels: Record<string, { zh: string; en: string }> = {
  'AI':            { zh: 'AI',            en: 'AI' },
  'SEO':           { zh: 'SEO',           en: 'SEO' },
  'SVG':           { zh: 'SVG',           en: 'SVG' },
  'QR':            { zh: '二维码',        en: 'QR' },
  'annotation':    { zh: '标注',          en: 'Annotation' },
  'batch':         { zh: '批量处理',      en: 'Batch' },
  'beginner':      { zh: '入门',          en: 'Beginner' },
  'branding':      { zh: '品牌',          en: 'Branding' },
  'color':         { zh: '色彩',          en: 'Color' },
  'comparison':    { zh: '对比',          en: 'Comparison' },
  'compression':   { zh: '压缩',          en: 'Compression' },
  'copyright':     { zh: '版权',          en: 'Copyright' },
  'culture':       { zh: '文化',          en: 'Culture' },
  'design':        { zh: '设计',          en: 'Design' },
  'formats':       { zh: '格式',          en: 'Formats' },
  'guide':         { zh: '指南',          en: 'Guide' },
  'meme':          { zh: '表情包',        en: 'Meme' },
  'metadata':      { zh: '元数据',        en: 'Metadata' },
  'optimization':  { zh: '优化',          en: 'Optimization' },
  'performance':   { zh: '性能',          en: 'Performance' },
  'photography':   { zh: '摄影',          en: 'Photography' },
  'privacy':       { zh: '隐私',          en: 'Privacy' },
  'productivity':  { zh: '效率',          en: 'Productivity' },
  'reference':     { zh: '参考',          en: 'Reference' },
  'responsive':    { zh: '响应式',        en: 'Responsive' },
  'security':      { zh: '安全',          en: 'Security' },
  'social':        { zh: '社交',          en: 'Social' },
  'social-media':  { zh: '社交媒体',      en: 'Social Media' },
  'tips':          { zh: '技巧',          en: 'Tips' },
  'tool-dev':      { zh: '工具开发',      en: 'Tool Dev' },
  'tools':         { zh: '工具',          en: 'Tools' },
  'tutorial':      { zh: '教程',          en: 'Tutorial' },
  'vector':        { zh: '矢量',          en: 'Vector' },
  'watermark':     { zh: '水印',          en: 'Watermark' },
  'web-dev':       { zh: '前端开发',      en: 'Web Dev' },
}

/** Helper: get display label for a tag in the given language. */
export function getTagLabel(tag: string, lang: 'zh' | 'en'): string {
  return tagLabels[tag]?.[lang] ?? tag
}

export const articles: Article[] = [
  {
    slug: 'client-side-architecture',
    category: 'dev',
    title: { zh: '为什么图片处理应该留在浏览器本地：纯前端架构详解', en: 'Why Image Processing Should Stay in the Browser: A Client-Side Architecture Guide' },
    date: '2026-07-31',
    excerpt: { zh: '从 Canvas 像素操作、Web Worker 并发到图像处理管线，本文详细讲解 PictKit 为什么选择纯前端架构，以及本地处理如何从架构层面保护隐私。', en: 'From Canvas pixel operations and Web Worker concurrency to image processing pipelines, this guide explains why PictKit chose a client-side architecture and how local processing protects privacy by design.' },
    tags: ['web-dev', 'performance', 'privacy', 'tool-dev'],
    icon: 'privacy',
  },
  {
    slug: 'photo-collage-storytelling',
    category: 'design',
    title: { zh: '摆脱九宫格：如何用拼图讲好一个视觉故事', en: 'Beyond the 9-Grid: How to Tell a Visual Story with Photo Collages' },
    date: '2026-07-18',
    excerpt: { zh: '深入探讨现代高级拼图排版的艺术。从建立视觉锚点、统一色调到留白的力量，学习如何利用 PictKit 将碎片化的照片重组为充满情绪张力的视觉故事。', en: 'Dive deep into the art of modern photo collages. From establishing visual anchors and unifying tones to the magic of negative space, learn how to build emotion-driven visual stories with PictKit.' },
    tags: ['design', 'photography', 'social-media', 'tutorial'],
    icon: 'annotation',
  },
  {
    slug: 'compress-guide',
    category: 'formats',
    title: { zh: '图片压缩完全指南', en: 'Complete Guide to Image Compression' },
    date: '2025-07-20',
    excerpt: { zh: '学习如何在保持画质的同时减小图片文件体积。涵盖有损与无损压缩对比、最佳工具推荐和优化技巧。', en: 'Learn how to reduce image file sizes without losing quality. Covers lossy vs lossless compression, best tools, and optimization tips.' },
    tags: ['compression', 'guide', 'optimization'],
    icon: 'compression',

  },
  {
    slug: 'format-conversion',
    category: 'formats',
    title: { zh: '图片格式转换指南', en: 'Image Format Conversion Guide' },
    date: '2025-08-05',
    excerpt: { zh: '现代图片格式全面对比。了解透明度、压缩方式、浏览器兼容性，选对格式事半功倍。', en: 'A comprehensive comparison of modern image formats. Understand transparency, compression, browser support, and choose the right format.' },
    tags: ['formats', 'guide', 'comparison'],
    icon: 'format',

  },
  {
    slug: 'privacy-guide',
    category: 'privacy',
    title: { zh: '保护隐私：移除图片元数据', en: 'Protect Your Privacy: Remove Image Metadata' },
    date: '2025-11-01',
    excerpt: { zh: '你的照片中隐藏着 GPS 位置、相机型号、时间戳等数据。学会在分享前移除这些元数据，保护个人隐私。', en: 'Your photos contain hidden data like GPS location, camera model, and timestamps. Learn how to strip this metadata before sharing online.' },
    tags: ['privacy', 'security', 'metadata'],
    icon: 'privacy',

  },
  {
    slug: 'annotation-tips',
    category: 'basics',
    title: { zh: '图片标注技巧：让沟通更高效', en: 'Image Annotation Tips for Better Communication' },
    date: '2025-12-10',
    excerpt: { zh: '掌握图片标注的艺术。使用箭头、文字、形状和模糊工具在截图和照片中清晰传达你的想法。', en: 'Master the art of image annotation. Use arrows, text, shapes, and blur tools to communicate your ideas clearly in screenshots and photos.' },
    tags: ['annotation', 'tips', 'productivity'],
    icon: 'annotation',

  },
  {
    slug: 'color-theory',
    category: 'basics',
    title: { zh: '图片编辑中的色彩理论基础', en: 'Color Theory Basics for Image Editing' },
    date: '2025-08-12',
    excerpt: { zh: '理解亮度、对比度、饱和度和色温将彻底改变你的照片编辑水平。面向初学者的易懂指南。', en: 'Understanding brightness, contrast, saturation, and color temperature will transform your photo editing skills. A beginner-friendly guide.' },
    tags: ['color', 'guide', 'beginner'],
    icon: 'color',

  },
  {
    slug: 'watermark-guide',
    category: 'privacy',
    title: { zh: '图片水印完全指南：保护你的创作版权', en: 'Complete Guide to Image Watermarking: Protect Your Creative Work' },
    date: '2025-09-20',
    excerpt: { zh: '了解文字水印和图片水印的最佳实践。如何在保护版权的同时不影响图片美观，适合摄影师和内容创作者。', en: 'Learn best practices for text and image watermarks. How to protect copyright without compromising aesthetics — perfect for photographers and content creators.' },
    tags: ['watermark', 'copyright', 'guide'],
    icon: 'privacy',

  },
  {
    slug: 'batch-processing',
    category: 'basics',
    title: { zh: '批量处理图片：效率提升 10 倍的技巧', en: 'Batch Image Processing: 10x Your Workflow Efficiency' },
    date: '2025-10-15',
    excerpt: { zh: '一次处理数十张甚至上百张图片。学习如何批量压缩、批量转换格式、批量添加水印，让重复劳动自动化。', en: 'Process dozens or hundreds of images at once. Learn batch compression, format conversion, and watermarking to automate repetitive tasks.' },
    tags: ['productivity', 'batch', 'tutorial'],
    icon: 'format',

  },
  {
    slug: 'ai-image-tools',
    category: 'basics',
    title: { zh: 'AI 图片工具对比：选择前应该考虑什么', en: 'AI Image Tools Comparison: What to Consider Before Choosing' },
    date: '2026-07-15',
    excerpt: { zh: '从输出质量、隐私、成本到本地与云端处理，系统比较 AI 图片工具，帮助你为实际工作流做出合适选择。', en: 'Compare AI image tools across output quality, privacy, cost, and local versus cloud processing to choose the right fit for your workflow.' },
    tags: ['AI', 'tools', 'comparison'],
    icon: 'color',

  },
  {
    slug: 'qrcode-design',
    category: 'design',
    title: { zh: '二维码设计指南：让扫码更有吸引力', en: 'QR Code Design Guide: Make Scanning More Appealing' },
    date: '2026-01-25',
    excerpt: { zh: '不只是黑白方块。学习如何设计彩色二维码、添加 Logo、自定义样式，让品牌二维码脱颖而出，提升扫码率。', en: 'Beyond black and white squares. Learn to design colored QR codes, add logos, and customize styles to make your brand QR codes stand out.' },
    tags: ['design', 'QR', 'branding'],
    icon: 'annotation',

  },
  {
    slug: 'svg-editing',
    category: 'design',
    title: { zh: 'SVG 矢量图编辑入门指南', en: 'SVG Vector Editing: A Beginner\'s Guide' },
    date: '2026-03-18',
    excerpt: { zh: '从零开始学习 SVG 矢量图编辑。了解 SVG 的基本概念、在线编辑工具推荐，以及如何将 SVG 导出为 PNG/WebP 格式。', en: 'Start from scratch with SVG vector editing. Learn SVG fundamentals, recommended online tools, and how to export SVG to PNG/WebP formats.' },
    tags: ['SVG', 'vector', 'tutorial'],
    icon: 'format',

  },
  {
    slug: 'photo-frame-design',
    category: 'design',
    title: { zh: '照片边框设计：让你的照片更有格调', en: 'Photo Frame Design: Elevate Your Photos with Style' },
    date: '2026-05-10',
    excerpt: { zh: '探索不同风格的照片边框设计。从极简白框到复古胶片风，学会选择合适的边框模板，让普通照片变得高级有质感。', en: 'Explore various photo frame design styles. From minimalist white borders to vintage film looks — learn to choose the right frame for a premium feel.' },
    tags: ['design', 'photography', 'social-media'],
    icon: 'annotation',

  },
  {
    slug: 'meme-culture',
    category: 'design',
    title: { zh: '表情包文化与制作技巧', en: 'Meme Culture and Creation Techniques' },
    date: '2026-06-22',
    excerpt: { zh: '深入了解互联网表情包文化。从经典梗图到最新流行趋势，学习如何快速制作高质量表情包，玩转社交网络。', en: 'Deep dive into internet meme culture. From classic formats to the latest trends — learn how to create high-quality memes quickly for social media.' },
    tags: ['meme', 'social', 'culture'],
    icon: 'compression',

  },
  {
    slug: 'responsive-images',
    category: 'dev',
    title: { zh: '响应式图片实战指南', en: 'Responsive Images: A Practical Guide' },
    date: '2026-07-05',
    excerpt: { zh: '前端开发者必读。学习如何使用 srcset、picture 元素和现代图片格式，为不同设备提供最佳尺寸的图片，提升网页性能。', en: 'Essential reading for frontend developers. Learn to use srcset, picture elements, and modern formats to serve optimally sized images for every device.' },
    tags: ['web-dev', 'performance', 'responsive'],
    icon: 'compression',

  },
  {
    slug: 'social-media-sizes',
    category: 'design',
    title: { zh: '社交媒体图片尺寸终极指南（2026 版）', en: 'Ultimate Social Media Image Size Guide (2026 Edition)' },
    date: '2026-07-08',
    excerpt: { zh: 'Instagram、Facebook、Twitter、LinkedIn 等主流平台的最新图片尺寸规范。再也不用担心头像被裁切、封面图模糊的问题。', en: 'Latest image size specifications for Instagram, Facebook, Twitter, LinkedIn and more. Never worry about cropped avatars or blurry cover photos again.' },
    tags: ['social-media', 'design', 'reference'],
    icon: 'annotation',

  },
  {
    slug: 'image-seo',
    category: 'dev',
    title: {
      zh: '图片 SEO 优化完全清单（2026）：Alt 文本、文件命名、WebP 与 Sitemap',
      en: 'Image SEO Checklist (2026): Alt Text, File Names, WebP & Sitemaps',
    },
    date: '2026-07-10',
    excerpt: {
      zh: '系统掌握图片 SEO 核心实战：Alt 属性写法、文件命名规范、WebP/AVIF 压缩、懒加载与图片 Sitemap 配置，全面提升 Google 与 Bing 图片搜索排名和自然点击率。',
      en: 'Actionable Image SEO checklist to rank higher in Google Images: alt text formulas, SEO file naming, WebP/AVIF compression, lazy loading, and image sitemaps — with free browser tools.',
    },
    tags: ['SEO', 'optimization', 'guide'],
    icon: 'compression',
  },
  {
    slug: 'image-compression-deep-dive',
    category: 'formats',
    title: { zh: '聊点图片压缩的事儿，顺便说说 PictKit 的压缩工具', en: 'A Deep Dive into Image Compression — and PictKit\'s Compression Tool' },
    date: '2026-07-15',
    excerpt: { zh: '从有损与无损压缩的原理讲起，聊到 mozjpeg、WebP、AVIF、PNG 调色板优化、元数据清理、并行处理，以及 PictKit 图片压缩工具背后的技术选型与实现思路。', en: 'From lossy vs lossless compression fundamentals to mozjpeg, WebP, AVIF, PNG palette optimization, metadata stripping, parallel processing — and the technical decisions behind PictKit\'s image compression tool.' },
    tags: ['compression', 'guide', 'tool-dev', 'formats'],
    icon: 'compression',

  },
  {
    slug: 'svg-format-guide',
    category: 'formats',
    title: { zh: '什么是 SVG 格式？为什么设计师推荐它？', en: 'What Is SVG Format and Why Do Designers Love It?' },
    date: '2026-07-16',
    excerpt: { zh: '搞懂 SVG 为什么"放大不糊"、"文件超小"、"能动起来"。从矢量原理到实际应用，设计师和前端都该了解的格式知识。', en: 'Understand why SVG stays sharp at any size, loads instantly, and supports animation. A practical guide for designers, developers, and content creators alike.' },
    tags: ['SVG', 'vector', 'design', 'formats', 'guide'],
    icon: 'format',

  },
  {
    slug: 'sitemap-cc-domain-issue',
    category: 'dev',
    title: { zh: '.cc 域名站点地图无法抓取？记一次 Google Search Console 踩坑经历', en: '.cc Domain Sitemap Bug: My Google Search Console Debugging Journey' },
    date: '2026-07-15',
    excerpt: { zh: '网站在 .cc 域名上线后，Google Search Console 始终无法抓取 sitemap.xml。尝试了双斜杠、子目录、atom.xml、大写扩展名等所有方法均无效，最终发现这是 .cc 域名的已知 bug，换 .com 后瞬间解决。', en: 'After launching on a .cc domain, Google Search Console refused to fetch sitemap.xml. Tried double slashes, subdirectories, atom.xml, uppercase extensions — nothing worked. Turned out to be a known .cc TLD bug. Switched to .com and it was instantly fixed.' },
    tags: ['SEO', 'guide', 'web-dev'],
    icon: 'compression',

  },
  {
    slug: 'svg-filters-and-effects',
    category: 'design',
    title: { 
      zh: '高级 SVG 滤镜与特效：释放网页设计的创造力', 
      en: 'Advanced SVG Filters and Effects: Unleashing Web Design Creativity'
    },
    date: '2026-07-19',
    excerpt: { 
      zh: '超越基础图形！深入探索 SVG 滤镜的强大世界，学习如何使用 feGaussianBlur、feColorMatrix 和 feTurbulence 等实现阴影、发光、故障艺术和有机纹理效果。', 
      en: 'Go beyond basic shapes! Dive deep into the powerful world of SVG filters and learn how to use feGaussianBlur, feColorMatrix, and feTurbulence for shadows, glows, glitch art, and organic textures.'
    },
    tags: ['SVG', 'design', 'tutorial'],
    icon: 'color',

  },
  {
    slug: 'canvas-image-filters-tutorial',
    category: 'dev',
    title: { 
      zh: '使用 HTML5 Canvas 构建高性能图片滤镜系统', 
      en: 'Building High-Performance Image Filters with HTML5 Canvas'
    },
    date: '2026-07-19',
    excerpt: { 
      zh: '深入探讨前端图像处理技术。通过底层像素操作和卷积矩阵原理，手把手教你编写灰度、对比度、边缘检测和锐化滤镜，并探索 Web Worker 性能优化方案。', 
      en: 'Deep dive into frontend image processing. Learn pixel manipulation and convolution matrices to build grayscale, contrast, edge detection, and sharpen filters from scratch, plus Web Worker optimization.'
    },
    tags: ['web-dev', 'performance', 'tutorial', 'color'],
    icon: 'color',

  },
  {
    slug: 'ai-generated-images',
    category: 'dev',
    title: { 
      zh: 'AI 图像生成技术指南：从原理到实际应用', 
      en: 'AI Image Generation: A Practical Guide from Principles to Production'
    },
    date: '2026-07-21',
    excerpt: { 
      zh: '从扩散模型原理到提示词策略和部署选型，系统介绍 AI 图像生成的基本概念、常见工作流与实际应用。', 
      en: 'A systematic introduction to AI image generation: diffusion model basics, prompt strategy, workflow design, and deployment options.'
    },
    tags: ['AI', 'tutorial', 'guide'],
    icon: 'color',

  },
  {
    slug: 'large-image-performance',
    category: 'dev',
    title: {
      zh: '超大图性能工程：如何在浏览器里流畅编辑 6000×4000 的照片',
      en: 'Large Image Performance Engineering: Editing 6000×4000 Photos Smoothly in the Browser'
    },
    date: '2026-08-06',
    excerpt: {
      zh: '一张 6MB 的 JPEG，解码后是 96MB 的裸像素。本文从内存占用、浏览器 Canvas 尺寸上限、图像金字塔降采样和 Web Worker 并发等方面，说明如何流畅编辑超大照片并避免浏览器卡死。',
      en: 'A 6MB JPEG becomes 96MB of raw pixels the moment it decodes. This guide covers memory usage, canvas size limits, downsampling, and Web Worker concurrency for editing very large photos without freezing the browser.'
    },
    tags: ['performance', 'web-dev', 'tool-dev', 'beginner'],
    icon: 'compression',

  },
  {
    slug: 'png-vs-svg',
    category: 'formats',
    title: {
      zh: 'PNG vs SVG：透明、无损与像素的选择指南',
      en: 'PNG vs SVG: A Practical Guide to Transparency, Losslessness, and Pixels'
    },
    date: '2026-08-08',
    excerpt: {
      zh: '通过像素放大、透明通道、无损压缩和浏览器解码成本等维度对比 PNG 与 SVG，帮助你在不同场景下做出合适的选择。',
      en: 'Compare PNG and SVG across zoom behavior, transparency, lossless compression, and decode cost to choose the right format for each scenario.'
    },
    tags: ['formats', 'comparison', 'guide', 'web-dev'],
    icon: 'format',

  },
]
