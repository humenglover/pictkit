export interface Article {
  slug: string
  title: { zh: string; en: string }
  date: string
  excerpt: { zh: string; en: string }
  tags: string[]
  icon: 'compression' | 'format' | 'privacy' | 'annotation' | 'color'
  coverImage?: string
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
    slug: 'photo-collage-storytelling',
    title: { zh: '摆脱九宫格：如何用拼图讲好一个视觉故事', en: 'Beyond the 9-Grid: How to Tell a Visual Story with Photo Collages' },
    date: '2026-07-18',
    excerpt: { zh: '深入探讨现代高级拼图排版的艺术。从建立视觉锚点、统一色调到留白的力量，学习如何利用 PictKit 将碎片化的照片重组为充满情绪张力的视觉故事。', en: 'Dive deep into the art of modern photo collages. From establishing visual anchors and unifying tones to the magic of negative space, learn how to build emotion-driven visual stories with PictKit.' },
    tags: ['design', 'photography', 'social-media', 'tutorial'],
    icon: 'annotation',
  },
  {
    slug: 'compress-guide',
    title: { zh: '图片压缩完全指南', en: 'Complete Guide to Image Compression' },
    date: '2025-07-20',
    excerpt: { zh: '学习如何在保持画质的同时减小图片文件体积。涵盖有损与无损压缩对比、最佳工具推荐和优化技巧。', en: 'Learn how to reduce image file sizes without losing quality. Covers lossy vs lossless compression, best tools, and optimization tips.' },
    tags: ['compression', 'guide', 'optimization'],
    icon: 'compression',
    coverImage: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=1200&q=80'
  },
  {
    slug: 'format-conversion',
    title: { zh: '图片格式转换指南', en: 'Image Format Conversion Guide' },
    date: '2025-08-05',
    excerpt: { zh: '现代图片格式全面对比。了解透明度、压缩方式、浏览器兼容性，选对格式事半功倍。', en: 'A comprehensive comparison of modern image formats. Understand transparency, compression, browser support, and choose the right format.' },
    tags: ['formats', 'guide', 'comparison'],
    icon: 'format',
    coverImage: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80'
  },
  {
    slug: 'privacy-guide',
    title: { zh: '保护隐私：移除图片元数据', en: 'Protect Your Privacy: Remove Image Metadata' },
    date: '2025-11-01',
    excerpt: { zh: '你的照片中隐藏着 GPS 位置、相机型号、时间戳等数据。学会在分享前移除这些元数据，保护个人隐私。', en: 'Your photos contain hidden data like GPS location, camera model, and timestamps. Learn how to strip this metadata before sharing online.' },
    tags: ['privacy', 'security', 'metadata'],
    icon: 'privacy',
    coverImage: 'https://images.unsplash.com/photo-1607705703571-c5a87858ba5a?w=1200&q=80'
  },
  {
    slug: 'annotation-tips',
    title: { zh: '图片标注技巧：让沟通更高效', en: 'Image Annotation Tips for Better Communication' },
    date: '2025-12-10',
    excerpt: { zh: '掌握图片标注的艺术。使用箭头、文字、形状和模糊工具在截图和照片中清晰传达你的想法。', en: 'Master the art of image annotation. Use arrows, text, shapes, and blur tools to communicate your ideas clearly in screenshots and photos.' },
    tags: ['annotation', 'tips', 'productivity'],
    icon: 'annotation',
    coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80'
  },
  {
    slug: 'color-theory',
    title: { zh: '图片编辑中的色彩理论基础', en: 'Color Theory Basics for Image Editing' },
    date: '2025-08-12',
    excerpt: { zh: '理解亮度、对比度、饱和度和色温将彻底改变你的照片编辑水平。面向初学者的易懂指南。', en: 'Understanding brightness, contrast, saturation, and color temperature will transform your photo editing skills. A beginner-friendly guide.' },
    tags: ['color', 'guide', 'beginner'],
    icon: 'color',
    coverImage: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&q=80'
  },
  {
    slug: 'watermark-guide',
    title: { zh: '图片水印完全指南：保护你的创作版权', en: 'Complete Guide to Image Watermarking: Protect Your Creative Work' },
    date: '2025-09-20',
    excerpt: { zh: '了解文字水印和图片水印的最佳实践。如何在保护版权的同时不影响图片美观，适合摄影师和内容创作者。', en: 'Learn best practices for text and image watermarks. How to protect copyright without compromising aesthetics — perfect for photographers and content creators.' },
    tags: ['watermark', 'copyright', 'guide'],
    icon: 'privacy',
    coverImage: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=1200&q=80'
  },
  {
    slug: 'batch-processing',
    title: { zh: '批量处理图片：效率提升 10 倍的技巧', en: 'Batch Image Processing: 10x Your Workflow Efficiency' },
    date: '2025-10-15',
    excerpt: { zh: '一次处理数十张甚至上百张图片。学习如何批量压缩、批量转换格式、批量添加水印，让重复劳动自动化。', en: 'Process dozens or hundreds of images at once. Learn batch compression, format conversion, and watermarking to automate repetitive tasks.' },
    tags: ['productivity', 'batch', 'tutorial'],
    icon: 'format',
    coverImage: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=1200&q=80'
  },
  {
    slug: 'ai-image-tools',
    title: { zh: 'AI 图片处理工具对比：2025 年最新指南', en: 'AI Image Tools Comparison: 2025 Ultimate Guide' },
    date: '2025-11-08',
    excerpt: { zh: '盘点 2025 年最值得关注的 AI 图片处理工具。从智能抠图到 AI 修图，了解哪些工具真正好用，哪些只是噱头。', en: 'A roundup of the most noteworthy AI image tools in 2025. From smart background removal to AI retouching — discover which tools deliver real value.' },
    tags: ['AI', 'tools', 'comparison'],
    icon: 'color',
    coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&q=80'
  },
  {
    slug: 'qrcode-design',
    title: { zh: '二维码设计指南：让扫码更有吸引力', en: 'QR Code Design Guide: Make Scanning More Appealing' },
    date: '2026-01-25',
    excerpt: { zh: '不只是黑白方块。学习如何设计彩色二维码、添加 Logo、自定义样式，让品牌二维码脱颖而出，提升扫码率。', en: 'Beyond black and white squares. Learn to design colored QR codes, add logos, and customize styles to make your brand QR codes stand out.' },
    tags: ['design', 'QR', 'branding'],
    icon: 'annotation',
    coverImage: 'https://images.unsplash.com/photo-1507238691740-14c27d7620f1?w=1200&q=80'
  },
  {
    slug: 'svg-editing',
    title: { zh: 'SVG 矢量图编辑入门指南', en: 'SVG Vector Editing: A Beginner\'s Guide' },
    date: '2026-03-18',
    excerpt: { zh: '从零开始学习 SVG 矢量图编辑。了解 SVG 的基本概念、在线编辑工具推荐，以及如何将 SVG 导出为 PNG/WebP 格式。', en: 'Start from scratch with SVG vector editing. Learn SVG fundamentals, recommended online tools, and how to export SVG to PNG/WebP formats.' },
    tags: ['SVG', 'vector', 'tutorial'],
    icon: 'format',
    coverImage: 'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=1200&q=80'
  },
  {
    slug: 'photo-frame-design',
    title: { zh: '照片边框设计：让你的照片更有格调', en: 'Photo Frame Design: Elevate Your Photos with Style' },
    date: '2026-05-10',
    excerpt: { zh: '探索不同风格的照片边框设计。从极简白框到复古胶片风，学会选择合适的边框模板，让普通照片变得高级有质感。', en: 'Explore various photo frame design styles. From minimalist white borders to vintage film looks — learn to choose the right frame for a premium feel.' },
    tags: ['design', 'photography', 'social-media'],
    icon: 'annotation',
    coverImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&q=80'
  },
  {
    slug: 'meme-culture',
    title: { zh: '表情包文化与制作技巧', en: 'Meme Culture and Creation Techniques' },
    date: '2026-06-22',
    excerpt: { zh: '深入了解互联网表情包文化。从经典梗图到最新流行趋势，学习如何快速制作高质量表情包，玩转社交网络。', en: 'Deep dive into internet meme culture. From classic formats to the latest trends — learn how to create high-quality memes quickly for social media.' },
    tags: ['meme', 'social', 'culture'],
    icon: 'compression',
    coverImage: 'https://images.unsplash.com/photo-1542626990-14e5f41cb82f?w=1200&q=80'
  },
  {
    slug: 'responsive-images',
    title: { zh: '响应式图片实战指南', en: 'Responsive Images: A Practical Guide' },
    date: '2026-07-05',
    excerpt: { zh: '前端开发者必读。学习如何使用 srcset、picture 元素和现代图片格式，为不同设备提供最佳尺寸的图片，提升网页性能。', en: 'Essential reading for frontend developers. Learn to use srcset, picture elements, and modern formats to serve optimally sized images for every device.' },
    tags: ['web-dev', 'performance', 'responsive'],
    icon: 'compression',
    coverImage: 'https://images.unsplash.com/photo-1516259762381-229d14af2fac?w=1200&q=80'
  },
  {
    slug: 'social-media-sizes',
    title: { zh: '社交媒体图片尺寸终极指南（2026 版）', en: 'Ultimate Social Media Image Size Guide (2026 Edition)' },
    date: '2026-07-08',
    excerpt: { zh: 'Instagram、Facebook、Twitter、LinkedIn 等主流平台的最新图片尺寸规范。再也不用担心头像被裁切、封面图模糊的问题。', en: 'Latest image size specifications for Instagram, Facebook, Twitter, LinkedIn and more. Never worry about cropped avatars or blurry cover photos again.' },
    tags: ['social-media', 'design', 'reference'],
    icon: 'annotation',
    coverImage: 'https://images.unsplash.com/photo-1558655146-d09347e92766?w=1200&q=80'
  },
  {
    slug: 'image-seo',
    title: { zh: '图片 SEO 优化指南：让搜索引擎找到你的图片', en: 'Image SEO Guide: Make Search Engines Find Your Images' },
    date: '2026-07-10',
    excerpt: { zh: '学习图片 SEO 的核心技巧：Alt 文本优化、文件名规范、结构化数据、图片 Sitemap。让你的图片在 Google 图片搜索中排名更靠前。', en: 'Master image SEO: alt text optimization, file naming conventions, structured data, and image sitemaps. Get your images ranking higher in Google Image Search.' },
    tags: ['SEO', 'optimization', 'guide'],
    icon: 'compression',
    coverImage: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=1200&q=80'
  },
  {
    slug: 'image-compression-deep-dive',
    title: { zh: '聊点图片压缩的事儿，顺便说说 PictKit 的压缩工具', en: 'A Deep Dive into Image Compression — and PictKit\'s Compression Tool' },
    date: '2026-07-15',
    excerpt: { zh: '从有损与无损压缩的原理讲起，聊到 mozjpeg、WebP、AVIF、PNG 调色板优化、元数据清理、并行处理，以及 PictKit 图片压缩工具背后的技术选型与实现思路。', en: 'From lossy vs lossless compression fundamentals to mozjpeg, WebP, AVIF, PNG palette optimization, metadata stripping, parallel processing — and the technical decisions behind PictKit\'s image compression tool.' },
    tags: ['compression', 'guide', 'tool-dev', 'formats'],
    icon: 'compression',
    coverImage: 'https://images.unsplash.com/photo-1620325867502-221ddb5b4e24?w=1200&q=80'
  },
  {
    slug: 'svg-format-guide',
    title: { zh: '什么是 SVG 格式？为什么设计师推荐它？', en: 'What Is SVG Format and Why Do Designers Love It?' },
    date: '2026-07-16',
    excerpt: { zh: '搞懂 SVG 为什么"放大不糊"、"文件超小"、"能动起来"。从矢量原理到实际应用，设计师和前端都该了解的格式知识。', en: 'Understand why SVG stays sharp at any size, loads instantly, and supports animation. A practical guide for designers, developers, and content creators alike.' },
    tags: ['SVG', 'vector', 'design', 'formats', 'guide'],
    icon: 'format',
    coverImage: 'https://images.unsplash.com/photo-1481482223230-26246faa860c?w=1200&q=80'
  },
  {
    slug: 'sitemap-cc-domain-issue',
    title: { zh: '.cc 域名站点地图无法抓取？记一次 Google Search Console 踩坑经历', en: '.cc Domain Sitemap Bug: My Google Search Console Debugging Journey' },
    date: '2026-07-15',
    excerpt: { zh: '网站在 .cc 域名上线后，Google Search Console 始终无法抓取 sitemap.xml。尝试了双斜杠、子目录、atom.xml、大写扩展名等所有方法均无效，最终发现这是 .cc 域名的已知 bug，换 .com 后瞬间解决。', en: 'After launching on a .cc domain, Google Search Console refused to fetch sitemap.xml. Tried double slashes, subdirectories, atom.xml, uppercase extensions — nothing worked. Turned out to be a known .cc TLD bug. Switched to .com and it was instantly fixed.' },
    tags: ['SEO', 'guide', 'web-dev'],
    icon: 'compression',
    coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&q=80'
  },
]
