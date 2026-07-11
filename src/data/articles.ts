export interface Article {
  slug: string
  title: { zh: string; en: string }
  date: string
  excerpt: { zh: string; en: string }
  tags: string[]
  icon: 'compression' | 'format' | 'privacy' | 'annotation' | 'color'
}

export const articles: Article[] = [
  {
    slug: 'compress-guide',
    title: { zh: '图片压缩完全指南', en: 'Complete Guide to Image Compression' },
    date: '2025-07-20',
    excerpt: { zh: '学习如何在保持画质的同时减小图片文件体积。涵盖有损与无损压缩对比、最佳工具推荐和优化技巧。', en: 'Learn how to reduce image file sizes without losing quality. Covers lossy vs lossless compression, best tools, and optimization tips.' },
    tags: ['compression', 'guide', 'optimization'],
    icon: 'compression',
  },
  {
    slug: 'format-conversion',
    title: { zh: '图片格式转换指南', en: 'Image Format Conversion Guide' },
    date: '2025-08-05',
    excerpt: { zh: '现代图片格式全面对比。了解透明度、压缩方式、浏览器兼容性，选对格式事半功倍。', en: 'A comprehensive comparison of modern image formats. Understand transparency, compression, browser support, and choose the right format.' },
    tags: ['formats', 'guide', 'comparison'],
    icon: 'format',
  },
  {
    slug: 'privacy-guide',
    title: { zh: '保护隐私：移除图片元数据', en: 'Protect Your Privacy: Remove Image Metadata' },
    date: '2025-11-01',
    excerpt: { zh: '你的照片中隐藏着 GPS 位置、相机型号、时间戳等数据。学会在分享前移除这些元数据，保护个人隐私。', en: 'Your photos contain hidden data like GPS location, camera model, and timestamps. Learn how to strip this metadata before sharing online.' },
    tags: ['privacy', 'security', 'metadata'],
    icon: 'privacy',
  },
  {
    slug: 'annotation-tips',
    title: { zh: '图片标注技巧：让沟通更高效', en: 'Image Annotation Tips for Better Communication' },
    date: '2025-12-10',
    excerpt: { zh: '掌握图片标注的艺术。使用箭头、文字、形状和模糊工具在截图和照片中清晰传达你的想法。', en: 'Master the art of image annotation. Use arrows, text, shapes, and blur tools to communicate your ideas clearly in screenshots and photos.' },
    tags: ['annotation', 'tips', 'productivity'],
    icon: 'annotation',
  },
  {
    slug: 'color-theory',
    title: { zh: '图片编辑中的色彩理论基础', en: 'Color Theory Basics for Image Editing' },
    date: '2025-08-12',
    excerpt: { zh: '理解亮度、对比度、饱和度和色温将彻底改变你的照片编辑水平。面向初学者的易懂指南。', en: 'Understanding brightness, contrast, saturation, and color temperature will transform your photo editing skills. A beginner-friendly guide.' },
    tags: ['color', 'guide', 'beginner'],
    icon: 'color',
  },
  {
    slug: 'watermark-guide',
    title: { zh: '图片水印完全指南：保护你的创作版权', en: 'Complete Guide to Image Watermarking: Protect Your Creative Work' },
    date: '2025-09-20',
    excerpt: { zh: '了解文字水印和图片水印的最佳实践。如何在保护版权的同时不影响图片美观，适合摄影师和内容创作者。', en: 'Learn best practices for text and image watermarks. How to protect copyright without compromising aesthetics — perfect for photographers and content creators.' },
    tags: ['watermark', 'copyright', 'guide'],
    icon: 'privacy',
  },
  {
    slug: 'batch-processing',
    title: { zh: '批量处理图片：效率提升 10 倍的技巧', en: 'Batch Image Processing: 10x Your Workflow Efficiency' },
    date: '2025-10-15',
    excerpt: { zh: '一次处理数十张甚至上百张图片。学习如何批量压缩、批量转换格式、批量添加水印，让重复劳动自动化。', en: 'Process dozens or hundreds of images at once. Learn batch compression, format conversion, and watermarking to automate repetitive tasks.' },
    tags: ['productivity', 'batch', 'tutorial'],
    icon: 'format',
  },
  {
    slug: 'ai-image-tools',
    title: { zh: 'AI 图片处理工具对比：2025 年最新指南', en: 'AI Image Tools Comparison: 2025 Ultimate Guide' },
    date: '2025-11-08',
    excerpt: { zh: '盘点 2025 年最值得关注的 AI 图片处理工具。从智能抠图到 AI 修图，了解哪些工具真正好用，哪些只是噱头。', en: 'A roundup of the most noteworthy AI image tools in 2025. From smart background removal to AI retouching — discover which tools deliver real value.' },
    tags: ['AI', 'tools', 'comparison'],
    icon: 'color',
  },
  {
    slug: 'qrcode-design',
    title: { zh: '二维码设计指南：让扫码更有吸引力', en: 'QR Code Design Guide: Make Scanning More Appealing' },
    date: '2026-01-25',
    excerpt: { zh: '不只是黑白方块。学习如何设计彩色二维码、添加 Logo、自定义样式，让品牌二维码脱颖而出，提升扫码率。', en: 'Beyond black and white squares. Learn to design colored QR codes, add logos, and customize styles to make your brand QR codes stand out.' },
    tags: ['design', 'QR', 'branding'],
    icon: 'annotation',
  },
  {
    slug: 'svg-editing',
    title: { zh: 'SVG 矢量图编辑入门指南', en: 'SVG Vector Editing: A Beginner\'s Guide' },
    date: '2026-03-18',
    excerpt: { zh: '从零开始学习 SVG 矢量图编辑。了解 SVG 的基本概念、在线编辑工具推荐，以及如何将 SVG 导出为 PNG/WebP 格式。', en: 'Start from scratch with SVG vector editing. Learn SVG fundamentals, recommended online tools, and how to export SVG to PNG/WebP formats.' },
    tags: ['SVG', 'vector', 'tutorial'],
    icon: 'format',
  },
  {
    slug: 'photo-frame-design',
    title: { zh: '照片边框设计：让你的照片更有格调', en: 'Photo Frame Design: Elevate Your Photos with Style' },
    date: '2026-05-10',
    excerpt: { zh: '探索不同风格的照片边框设计。从极简白框到复古胶片风，学会选择合适的边框模板，让普通照片变得高级有质感。', en: 'Explore various photo frame design styles. From minimalist white borders to vintage film looks — learn to choose the right frame for a premium feel.' },
    tags: ['design', 'photography', 'social-media'],
    icon: 'annotation',
  },
  {
    slug: 'meme-culture',
    title: { zh: '表情包文化与制作技巧', en: 'Meme Culture and Creation Techniques' },
    date: '2026-06-22',
    excerpt: { zh: '深入了解互联网表情包文化。从经典梗图到最新流行趋势，学习如何快速制作高质量表情包，玩转社交网络。', en: 'Deep dive into internet meme culture. From classic formats to the latest trends — learn how to create high-quality memes quickly for social media.' },
    tags: ['meme', 'social', 'culture'],
    icon: 'compression',
  },
  {
    slug: 'responsive-images',
    title: { zh: '响应式图片实战指南', en: 'Responsive Images: A Practical Guide' },
    date: '2026-07-05',
    excerpt: { zh: '前端开发者必读。学习如何使用 srcset、picture 元素和现代图片格式，为不同设备提供最佳尺寸的图片，提升网页性能。', en: 'Essential reading for frontend developers. Learn to use srcset, picture elements, and modern formats to serve optimally sized images for every device.' },
    tags: ['web-dev', 'performance', 'responsive'],
    icon: 'compression',
  },
  {
    slug: 'social-media-sizes',
    title: { zh: '社交媒体图片尺寸终极指南（2026 版）', en: 'Ultimate Social Media Image Size Guide (2026 Edition)' },
    date: '2026-07-08',
    excerpt: { zh: 'Instagram、Facebook、Twitter、LinkedIn 等主流平台的最新图片尺寸规范。再也不用担心头像被裁切、封面图模糊的问题。', en: 'Latest image size specifications for Instagram, Facebook, Twitter, LinkedIn and more. Never worry about cropped avatars or blurry cover photos again.' },
    tags: ['social-media', 'design', 'reference'],
    icon: 'annotation',
  },
  {
    slug: 'image-seo',
    title: { zh: '图片 SEO 优化指南：让搜索引擎找到你的图片', en: 'Image SEO Guide: Make Search Engines Find Your Images' },
    date: '2026-07-10',
    excerpt: { zh: '学习图片 SEO 的核心技巧：Alt 文本优化、文件名规范、结构化数据、图片 Sitemap。让你的图片在 Google 图片搜索中排名更靠前。', en: 'Master image SEO: alt text optimization, file naming conventions, structured data, and image sitemaps. Get your images ranking higher in Google Image Search.' },
    tags: ['SEO', 'optimization', 'guide'],
    icon: 'compression',
  },
]
