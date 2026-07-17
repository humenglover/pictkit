<p align="center">
  <img src="src/assets/logo.png" alt="PictKit Logo" width="120" />
</p>

<h1 align="center">PictKit</h1>

<p align="center">
  <strong>🌐 Free Online Image Processing Toolbox</strong><br>
  <strong>🖼️ 免费在线图片处理工具箱</strong>
</p>

<p align="center">
  <a href="https://pictkit.com"><img src="https://img.shields.io/badge/🌐_官网-pictkit.com-2563eb?style=for-the-badge" alt="Official Website" /></a>
  <a href="https://github.com/humenglover/pictkit"><img src="https://img.shields.io/badge/📦_GitHub-humenglover/pictkit-181717?style=for-the-badge&logo=github" alt="GitHub Repo" /></a>
  <img src="https://img.shields.io/badge/license-MIT-green?style=for-the-badge" alt="License: MIT" />
</p>

<p align="center">
  <a href="#english">English</a> ·
  <a href="#中文">中文</a> ·
  <a href="https://pictkit.com">Live Demo 在线体验</a>
</p>

---

> ⚠️ **原创声明 / Original Work Notice**：本项目为**原创作品**，所有功能、交互设计、代码实现均为独立创作，未使用任何商业模板或套壳现有产品。禁止任何形式的抄袭、洗稿、未经授权的商业化使用。All rights reserved. This is an **original work** with independent design concepts and code implementation. Any form of plagiarism, content laundering, or unauthorized commercial use is strictly prohibited.

---

# English

## ✨ Live Demo

<h3 align="center">
  <a href="https://pictkit.com">🌐 https://pictkit.com</a>
</h3>

> 🎉 Try it now — completely **free**, no sign-up required, all processing done **locally** in your browser. No uploads, no servers, 100% private.

---

## 🎓 About This Project

**PictKit** is a comprehensive online image processing toolbox built entirely from scratch. Every feature, UI interaction, and line of code is independently designed and implemented — not derived from any commercial template, theme, or existing product.

### 🎯 Mission

The goal is simple: provide a genuinely useful, fast, and **privacy-respecting** online image toolset. All processing happens **entirely in your browser** using modern Web APIs — your files never touch a remote server.

### 🌟 What Makes PictKit Different

- **🔒 True Privacy**: All image processing runs locally via Canvas API, WebAssembly, and browser-native codecs. Zero server uploads. Zero data collection. Zero analytics trackers (except GDPR-compliant, anonymized analytics).
- **⚡ Blazing Fast**: Built on Vite + React 19 with code-splitting and lazy-loading. Tools load on demand — the initial page weighs under 150 KB gzipped.
- **🎨 Polished UI/UX**: Dark/light theme, responsive design (mobile to 4K), smooth animations via Framer Motion, keyboard shortcuts, global search, and accessibility-first components.
- **🌍 Bilingual**: Full Chinese (zh) and English (en) support across every tool, page, and SEO meta tag. URL-based locale routing (`/zh/`, `/en/`).
- **📦 Batteries Included**: 27+ tools covering everything from basic compression to advanced QR generation, all in one place.

---

## 🔒 Privacy & Security

| Feature | Implementation |
|---------|---------------|
| **Local Processing** | All image manipulation via Canvas API, OffscreenCanvas, and Web Workers |
| **No Uploads** | Files stay on your device — no server-side storage or transmission |
| **No Tracking** | No third-party tracking scripts. Only privacy-friendly, anonymized analytics |
| **Metadata Safety** | EXIF/GPS stripping tool included for removing sensitive location data |
| **HTTPS Only** | Served exclusively over HTTPS with HSTS preload |
| **CSP Headers** | Content Security Policy headers to prevent XSS |

> 💡 **Tip**: You can turn off your internet after the page loads — all tools will continue to work perfectly offline.

---

## 🧰 Complete Feature List

### 📐 Core Image Processing

| Tool | Description | Key Capabilities |
|------|-------------|------------------|
| **Compress Image** | Lossy/lossless compression | JPEG, PNG, WebP support; adjustable quality; size preview; batch processing |
| **Resize Image** | Precise dimension control | Pixels, percentage, presets; aspect ratio lock; high-quality Lanczos resampling (pica) |
| **Transform Image** | Crop, rotate, flip | Free-form crop, preset ratios, degree-precise rotation, mirror flip |
| **Convert Image** | Format conversion | PNG ↔ JPEG ↔ WebP ↔ ICO; quality settings; transparency handling |
| **Rounded Corners & Border** | Corner rounding + border styling | Adjustable radius per corner; solid/gradient border; color picker |

### 🎨 Filters & Adjustments

| Tool | Description | Key Capabilities |
|------|-------------|------------------|
| **Image Filters** | 10+ artistic filters | Vintage, Film, Sepia, Grayscale, Invert, Brightness, Contrast, and more |
| **Blur Image** | 6 blur modes | Gaussian, Mosaic (pixelate), Motion blur, Radial blur, Box blur, Stack blur |
| **Color Adjust** | 11 adjustment parameters | Brightness, Contrast, Saturation, Temperature, Hue, Exposure, Highlights, Shadows, Vibrance, Fade, Tint |

### 🏷️ Annotation & Marking

| Tool | Description | Key Capabilities |
|------|-------------|------------------|
| **Add Watermark** | Text & image watermarks | Custom text/font/color/opacity; logo overlay; tiled/repeated mode; position control |
| **Image Annotator** | Drawing & markup | Arrows, rectangles, circles, lines, freehand drawing, text labels; color & size controls |
| **Meme Generator** | Meme creation | Classic meme style; top/bottom text; sticker library; custom image upload |
| **Image Compare** | Side-by-side comparison | Before/after slider; overlay mode; diff mode; zoom & pan |

### ✨ Generation & Creation

| Tool | Description | Key Capabilities |
|------|-------------|------------------|
| **QR Generator** | QR code creation | Custom colors, embedded logo, error correction level, SVG export |
| **QR Decoder** | QR code scanning | Upload or paste; supports multiple QR formats; result copy & open URL |
| **SVG Editor** | Vector graphics editing | Live preview, path editing, color/fill/stroke, export to PNG/WebP |
| **Favicon Generator** | Multi-size icon generation | ICO + PNG (16×16 → 512×512); HTML tag snippet; manifest.json |
| **Collage Maker** | Photo grid & collage | Custom layouts, background colors, spacing control, drag & drop |
| **Photo Frame** | Decorative frames | 37+ templates: Polaroid, Film, Classic, Vintage, Shadow, etc. |
| **Split Image** | Grid-based splitting | 2×2, 3×3, 4×4 grids; download as ZIP or individually |
| **Merge Images** | Image stitching | Horizontal or vertical; adjustable gap; background fill |

### 🔧 Utility Tools

| Tool | Description | Key Capabilities |
|------|-------------|------------------|
| **Color Picker** | Pixel-level color extraction | Zoomed picker; HEX, RGB, HSL display; copy to clipboard |
| **Palette Generator** | Color palette extraction | Dominant colors; CSS variable export; Tailwind config export |
| **EXIF Viewer** | Metadata inspection | Camera model, lens, aperture, shutter, ISO, GPS coordinates, timestamps |
| **Remove Metadata** | Privacy cleanup | Strip EXIF, GPS, IPTC, XMP; batch processing; before/after comparison |

---

## 🛠 Tech Stack

### Core Framework

| Technology | Version | Purpose |
|-----------|---------|---------|
| **React** | 19.x | UI framework — Concurrent Mode, automatic batching, Server Components ready |
| **TypeScript** | 5.x | Type-safe development across the entire codebase |
| **Vite** | 5.x | Build tool — sub-second HMR, ESM-native dev server, optimized production builds |

### UI & Styling

| Technology | Purpose |
|-----------|---------|
| **Tailwind CSS** | Utility-first CSS framework with custom design tokens |
| **tailwindcss-animate** | Declarative animation utilities |
| **@tailwindcss/typography** | Prose styling for article/markdown pages |
| **Framer Motion** | Declarative animations, layout transitions, gesture handling |
| **Lucide React** | 1,000+ consistent SVG icons |
| **Radix UI** | Headless, accessible primitives: Accordion, Select, Slider, Tabs, Tooltip |
| **class-variance-authority** | Type-safe component variant definitions |

### Image Processing

| Technology | Purpose |
|-----------|---------|
| **Fabric.js** | Canvas-based image manipulation — annotation, watermark, meme generation |
| **browser-image-compression** | Client-side image compression with Web Workers |
| **pica** | High-quality Lanczos image resizing |
| **react-advanced-cropper** | Advanced image cropping with touch support |
| **react-image-crop** | Lightweight cropping for simpler use cases |
| **jsQR** | Pure JavaScript QR code decoding |
| **qrcode.react** | React-native QR code rendering |
| **exifr** | Fast EXIF/GPS metadata parsing |
| **svgpath** | SVG path data manipulation |

### Application Architecture

| Technology | Purpose |
|-----------|---------|
| **React Router** | Client-side routing with lazy-loaded routes |
| **Zustand** | Lightweight state management |
| **i18next + react-i18next** | Internationalization framework |
| **react-helmet-async** | Per-page SEO meta management |
| **react-hot-toast** | Toast notifications |
| **react-dropzone** | Drag-and-drop file upload |
| **react-markdown + remark-gfm** | Markdown rendering for docs/articles |
| **DOMPurify** | XSS sanitization |
| **idb-keyval** | IndexedDB key-value storage for preferences |

### SEO & Performance

| Feature | Implementation |
|---------|---------------|
| **Server-side OG Images** | Auto-generated via `sharp` + `scripts/generate-og-images.cjs` |
| **Sitemap** | Auto-generated via `scripts/generate-sitemap.cjs` |
| **Structured Data** | JSON-LD `WebApplication` schema |
| **Hreflang** | Proper `hreflang` alternate tags for all locales |
| **Canonical URLs** | Per-page canonical link tags |
| **Lazy Loading** | Route-level code splitting; `loading="lazy"` on images |
| **PWA Ready** | Mobile-web-app-capable, theme-color, apple-mobile-web-app meta |

---

## 📁 Project Structure

```
pictkit/
├── public/                     # Static assets
│   ├── seo/                    # Pre-rendered OG images (en/, zh/)
│   ├── icons/                  # SVG icons
│   ├── favicon.svg             # Favicon
│   ├── logo.ico                # ICO favicon
│   ├── _redirects              # Netlify/Cloudflare redirects
│   └── robots.txt              # Crawler rules
├── scripts/                    # Build scripts
│   ├── generate-sitemap.cjs    # Auto-generate sitemap.xml
│   └── generate-og-images.cjs  # Auto-generate OG images
├── src/
│   ├── assets/                 # Images, fonts, static resources
│   ├── components/             # Reusable UI components
│   │   ├── UploadArea.tsx       # Drag-and-drop file upload zone
│   │   ├── DownloadBar.tsx      # Download button & format selector
│   │   ├── PageSEO.tsx          # Per-page SEO meta tags
│   │   ├── GlobalSearchModal.tsx # ⌘K command palette
│   │   ├── CookieConsent.tsx    # GDPR cookie banner
│   │   ├── ParticleBackground.tsx # Animated particle background
│   │   ├── ToolsConstellation.tsx # Animated tools network visualization
│   │   └── ...
│   ├── config/                 # Configuration files
│   │   └── seoRoutes.ts        # SEO route definitions
│   ├── constants/              # App-wide constants
│   │   └── site.ts             # Site name, brand config
│   ├── contexts/               # React contexts
│   │   └── ThemeContext.tsx     # Dark/light theme provider
│   ├── data/                   # Static data
│   │   ├── memeTemplates.ts    # Meme template definitions
│   │   ├── photoFrameTemplates.ts # Frame template catalog
│   │   └── stickers.ts         # Sticker library
│   ├── hooks/                  # Custom React hooks
│   │   ├── useLangSync.ts      # Language sync hook
│   │   └── useResizeQueue.ts   # Batch resize queue management
│   ├── layouts/                # Page layouts
│   │   ├── AppLayout.tsx       # Root layout (header, footer, nav)
│   │   └── ToolLayout.tsx      # Tool page layout wrapper
│   ├── locales/                # Internationalization
│   │   ├── en/                 # English translations
│   │   │   ├── common.ts       # Shared strings
│   │   │   ├── home.ts         # Homepage strings
│   │   │   ├── nav.ts          # Navigation labels
│   │   │   ├── docs.ts         # Documentation strings
│   │   │   ├── tools/          # Tool-specific translations
│   │   │   │   ├── names.ts    # Tool names
│   │   │   │   ├── desc.ts     # Tool descriptions
│   │   │   │   └── seo.ts      # Tool SEO meta
│   │   │   └── pages/          # Per-page translations
│   │   ├── zh/                 # Chinese translations (mirror structure)
│   │   └── i18n.ts             # i18next configuration
│   ├── pages/                  # Route pages (lazy-loaded)
│   │   ├── Home.tsx            # Landing page
│   │   ├── CompressPage.tsx    # Image compression
│   │   ├── ResizePage.tsx      # Image resizing
│   │   ├── ConvertImage.tsx    # Format conversion
│   │   ├── TransformPage.tsx   # Crop/rotate/flip
│   │   ├── ImageFilters.tsx    # 10+ filters
│   │   ├── BlurPage.tsx        # 6 blur modes
│   │   ├── ColorAdjustPage.tsx # 11 adjustment parameters
│   │   ├── WatermarkPage.tsx   # Text/image watermark
│   │   ├── AnnotateImage.tsx   # Drawing & annotation
│   │   ├── MemeGenerator.tsx   # Meme maker
│   │   ├── ImageCompare.tsx    # Before/after comparison
│   │   ├── QrGenerator.tsx     # QR code generation
│   │   ├── QrDecoder.tsx       # QR code decoding
│   │   ├── SvgConverter.tsx    # SVG editor
│   │   ├── FaviconGenerator.tsx # Multi-size favicon
│   │   ├── CollageMaker.tsx    # Photo collage
│   │   ├── PhotoFrame.tsx      # Decorative frames
│   │   ├── SplitImage.tsx      # Grid splitter
│   │   ├── MergeImages.tsx     # Image stitching
│   │   ├── ColorPicker.tsx     # Color extraction
│   │   ├── PaletteGenerator.tsx # Palette generation
│   │   ├── ExifViewer.tsx      # Metadata viewer
│   │   ├── RemoveMetadata.tsx  # Privacy cleanup
│   │   ├── RoundedBorderPage.tsx # Rounded corners & borders
│   │   ├── BackgroundRemover.tsx # (Coming soon)
│   │   ├── ImageUpscaler.tsx   # (Coming soon)
│   │   ├── About.tsx           # About page
│   │   ├── UserManual.tsx      # User manual / docs
│   │   ├── PrivacyPolicy.tsx   # Privacy policy
│   │   ├── TermsOfService.tsx  # Terms of service
│   │   ├── Resources.tsx       # Resources page
│   │   ├── ArticlePage.tsx     # Article/blog rendering
│   │   └── NotFound.tsx        # 404 page
│   ├── utils/                  # Utility functions
│   ├── App.tsx                 # Root app component
│   └── main.tsx                # Entry point
├── index.html                  # HTML template with SEO fallback
├── package.json                # Dependencies & scripts
├── tsconfig.json               # TypeScript config
├── vite.config.ts              # Vite config
├── tailwind.config.ts          # Tailwind config (or JS)
└── postcss.config.js           # PostCSS config
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 18.x
- **npm** >= 9.x (or pnpm / yarn)

### Local Development

```bash
# 1. Clone the repository
git clone https://github.com/humenglover/pictkit.git
cd pictkit

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
# → Opens at http://localhost:5173

# 4. Production build
npm run build
# → Outputs to dist/

# 5. Preview production build locally
npm run preview
```

### Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | TypeScript check + production build |
| `npm run postbuild` | Generate sitemap + OG images (auto-runs after build) |
| `npm run sitemap` | Manually regenerate sitemap.xml |
| `npm run og-images` | Manually regenerate OG social preview images |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run oxlint for fast linting |

---

## 📦 Deployment

PictKit is a **pure static SPA** — it can be deployed to any static hosting platform.

### Recommended Platforms

| Platform | Configuration | Notes |
|----------|--------------|-------|
| **Cloudflare Pages** | Build: `npm run build`<br>Output: `dist/`<br>Framework preset: None (static) | 🌟 Recommended — global CDN, free tier |
| **Vercel** | Auto-detected (Vite) | One-click deploy |
| **Netlify** | Build: `npm run build`<br>Publish: `dist/` | `public/_redirects` handles SPA routing |
| **GitHub Pages** | Use `gh-pages` branch or Actions | Set base path in `vite.config.ts` |
| **Any Static Server** | Serve `dist/` with SPA fallback | Nginx, Apache, Caddy, etc. |

### Important: SPA Fallback

All routes must fall back to `index.html`. The `public/_redirects` file already handles this for Netlify/Cloudflare:

```
/*    /index.html   200
```

For Nginx:

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

### Post-Build Steps

After `npm run build`, the `postbuild` script auto-runs:
1. **Sitemap Generation** — Creates `dist/sitemap.xml` with all routes
2. **OG Image Generation** — Renders social preview images for every tool page

---

## 🌍 Internationalization

PictKit supports **Chinese (zh)** and **English (en)** with full coverage:

- **URL-based routing**: `pictkit.com/zh/tool-name` and `pictkit.com/en/tool-name`
- **Auto-detection**: Browser language preference detection
- **Per-tool translations**: Every tool has its own translation namespace
- **SEO per locale**: Separate OG images, hreflang tags, and canonical URLs for each language

### Adding a New Language

1. Copy `src/locales/en/` → `src/locales/<lang-code>/`
2. Translate all `.ts` files
3. Register in `src/locales/i18n.ts`
4. Add hreflang entries in `index.html`

---

## 🎨 Design Philosophy

- **Minimal & Functional**: Clean interface without unnecessary decoration. Every element serves a purpose.
- **Responsive First**: Designed for mobile, tablet, and desktop. Touch-friendly controls with appropriate hit targets.
- **Accessible**: Radix UI primitives ensure keyboard navigation, screen reader support, and focus management.
- **Performant**: Route-level code splitting, image lazy loading, Web Worker offloading for heavy computation.
- **Theme-Aware**: Full dark/light mode support with system preference detection and manual toggle.

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. **🐛 Report Bugs**: Open an issue with steps to reproduce
2. **💡 Suggest Features**: Open an issue with the `enhancement` label
3. **🔧 Code Contributions**:
   - Fork the repo
   - Create a feature branch
   - Make your changes
   - Submit a PR with a clear description
4. **🌍 Translations**: Help improve or add new language support

### Development Guidelines

- Write TypeScript — no `any` unless absolutely necessary
- Use existing components and patterns from the codebase
- Test your changes across mobile and desktop viewports
- Ensure both Chinese and English locales are updated
- Run `npm run lint` before committing

---

## 📄 License

This project is licensed under the **MIT License**.

See [LICENSE](LICENSE) for details.

---

---

# 中文

## ✨ 在线体验

<h3 align="center">
  <a href="https://pictkit.com">🌐 https://pictkit.com</a>
</h3>

> 🎉 完全**免费**，无需注册，所有图片处理均在**浏览器本地**完成。不经过任何服务器，不上传任何数据，100% 保护隐私。

---

## 🎓 关于本项目

**PictKit** 是一个从零开始、独立构建的综合性在线图片处理工具箱。每一个功能、每一处交互、每一行代码均为独立设计与实现，未使用任何商业模板，未套壳任何现有产品。

### 🎯 项目使命

打造一个真正实用、快速、**尊重隐私**的在线图片工具集——所有处理均通过 Canvas API、WebAssembly 等现代浏览器技术在本地完成，您的文件永远不会触碰远程服务器。

### 🌟 PictKit 的独特之处

- **🔒 真正的隐私保护**：所有图片处理均通过 Canvas API、WebAssembly 和浏览器原生编解码器在本地运行。零服务器上传、零数据收集、零追踪脚本。
- **⚡ 极速体验**：基于 Vite + React 19，路由级代码分割和懒加载。首页 gzip 后不到 150 KB。
- **🎨 精美交互**：深色/浅色主题、响应式布局（手机到 4K 屏幕）、Framer Motion 流畅动画、键盘快捷键、全局搜索、无障碍组件。
- **🌍 双语支持**：每个工具、每个页面、每个 SEO 标签均提供完整的中英文双语，基于 URL 的本地化路由（`/zh/`、`/en/`）。
- **📦 开箱即用**：27+ 种工具，涵盖基础压缩到高级二维码生成，一站式解决所有图片处理需求。

---

## 🔒 隐私与安全

| 特性 | 实现方式 |
|------|---------|
| **本地处理** | 所有图片操作均通过 Canvas API、OffscreenCanvas 和 Web Workers 在本地完成 |
| **零上传** | 文件始终停留在您的设备上，绝无服务器存储或传输 |
| **无追踪** | 无第三方追踪脚本，仅使用符合 GDPR 的匿名化统计 |
| **元数据安全** | 内置 EXIF/GPS 清除工具，可移除敏感位置信息 |
| **全站 HTTPS** | 仅通过 HTTPS 提供服务，启用 HSTS preload |
| **CSP 防护** | 配置内容安全策略头部，防止 XSS 攻击 |

> 💡 **提示**：页面加载完成后，您可以断开网络——所有工具将继续正常运行。

---

## 🧰 完整功能列表

### 📐 基础图片处理

| 工具 | 说明 | 核心能力 |
|------|------|---------|
| **图片压缩** | 有损/无损压缩 | 支持 JPEG、PNG、WebP；可调质量；压缩前后预览；批量处理 |
| **图片缩放** | 精确尺寸控制 | 像素/百分比/预设尺寸；锁定宽高比；高质量 Lanczos 重采样 |
| **图片变换** | 裁剪、旋转、翻转 | 自由裁剪、预设比例、精确角度旋转、镜像翻转 |
| **格式转换** | 图片格式互转 | PNG ↔ JPEG ↔ WebP ↔ ICO；质量设置；透明度处理 |
| **圆角边框** | 圆角裁剪与边框样式 | 独立四角半径调节；纯色/渐变边框；取色器选色 |

### 🎨 滤镜与调色

| 工具 | 说明 | 核心能力 |
|------|------|---------|
| **图片滤镜** | 10+ 种艺术滤镜 | 复古、胶片、怀旧、灰度、反相、亮度、对比度等 |
| **图片模糊** | 6 种模糊模式 | 高斯模糊、马赛克（像素化）、运动模糊、径向模糊、方框模糊、堆栈模糊 |
| **色彩调整** | 11 项调色参数 | 亮度、对比度、饱和度、色温、色相、曝光、高光、阴影、自然饱和度、褪色、色调 |

### 🏷️ 标注与水印

| 工具 | 说明 | 核心能力 |
|------|------|---------|
| **添加水印** | 文字/图片水印 | 自定义文字/字体/颜色/透明度；Logo 叠加；平铺模式；位置控制 |
| **图片标注** | 绘图与标记 | 箭头、矩形、圆形、线条、自由绘制、文字标签；颜色和粗细调节 |
| **表情包生成** | 趣味表情包制作 | 经典表情包风格；顶部/底部文字；贴纸库；自定义图片上传 |
| **图片对比** | 前后对比查看 | 滑动对比条；叠加模式；差异模式；缩放与平移 |

### ✨ 生成与创作

| 工具 | 说明 | 核心能力 |
|------|------|---------|
| **二维码生成** | 二维码创建 | 自定义颜色、嵌入 Logo、纠错级别、SVG 导出 |
| **二维码解析** | 二维码扫描识别 | 上传或粘贴图片；支持多种格式；结果复制和链接跳转 |
| **SVG 编辑器** | 矢量图形编辑 | 实时预览、路径编辑、颜色/填充/描边、导出 PNG/WebP |
| **Favicon 生成** | 多尺寸图标生成 | ICO + PNG（16×16 → 512×512）；HTML 标签片段；manifest.json |
| **照片拼图** | 拼贴画制作 | 自定义布局、背景颜色、间距控制、拖拽操作 |
| **相框** | 装饰相框 | 37+ 种模板：拍立得、胶片、经典、复古、阴影等 |
| **图片切割** | 网格切图 | 2×2、3×3、4×4 网格；ZIP 打包下载或单独下载 |
| **图片合并** | 图片拼接 | 横向或纵向拼接；可调间距；背景填充 |

### 🔧 实用工具

| 工具 | 说明 | 核心能力 |
|------|------|---------|
| **取色器** | 像素级颜色提取 | 放大取色；HEX、RGB、HSL 显示；一键复制 |
| **调色板生成** | 颜色方案提取 | 主色调提取；CSS 变量导出；Tailwind 配置导出 |
| **EXIF 查看器** | 元数据查看 | 相机型号、镜头、光圈、快门、ISO、GPS 坐标、时间戳 |
| **元数据移除** | 隐私数据清除 | 清除 EXIF、GPS、IPTC、XMP；批量处理；前后对比 |

---

## 🛠 技术栈

### 核心框架

| 技术 | 版本 | 用途 |
|------|------|------|
| **React** | 19.x | UI 框架 — Concurrent Mode、自动批处理、Server Components 就绪 |
| **TypeScript** | 5.x | 全代码库类型安全开发 |
| **Vite** | 5.x | 构建工具 — 亚秒级 HMR、ESM 原生开发服务器、优化生产构建 |

### UI 与样式

| 技术 | 用途 |
|------|------|
| **Tailwind CSS** | 实用优先的 CSS 框架，自定义设计令牌 |
| **Framer Motion** | 声明式动画、布局过渡、手势处理 |
| **Lucide React** | 1000+ 统一风格 SVG 图标 |
| **Radix UI** | 无样式无障碍组件原语：手风琴、选择器、滑块、标签页、工具提示 |

### 图片处理引擎

| 技术 | 用途 |
|------|------|
| **Fabric.js** | 基于 Canvas 的图片操作 — 标注、水印、表情包 |
| **browser-image-compression** | 客户端图片压缩（Web Workers） |
| **pica** | 高质量 Lanczos 图片缩放 |
| **exifr** | 快速 EXIF/GPS 元数据解析 |
| **jsQR** | 纯 JavaScript 二维码解码 |
| **qrcode.react** | React 原生二维码渲染 |

### 应用架构

| 技术 | 用途 |
|------|------|
| **React Router** | 客户端路由、懒加载 |
| **Zustand** | 轻量级状态管理 |
| **i18next** | 国际化框架 |
| **react-helmet-async** | 每页 SEO 元数据管理 |
| **idb-keyval** | IndexedDB 键值存储 |

---

## 📁 项目结构

```
pictkit/
├── public/                     # 静态资源
│   ├── seo/                    # 预渲染 OG 图片（en/, zh/）
│   ├── icons/                  # SVG 图标库
│   ├── favicon.svg             # 网站图标
│   ├── _redirects              # SPA 路由回退配置
│   └── robots.txt              # 爬虫规则
├── scripts/                    # 构建脚本
│   ├── generate-sitemap.cjs    # 自动生成站点地图
│   └── generate-og-images.cjs  # 自动生成 OG 社交预览图
├── src/
│   ├── components/             # 可复用组件
│   ├── config/                 # 配置文件
│   ├── constants/              # 应用常量
│   ├── contexts/               # React 上下文
│   ├── data/                   # 静态数据（模板库）
│   ├── hooks/                  # 自定义 Hooks
│   ├── layouts/                # 页面布局
│   ├── locales/                # 国际化翻译文件
│   │   ├── en/                 # 英文翻译
│   │   └── zh/                 # 中文翻译
│   ├── pages/                  # 路由页面（懒加载）
│   ├── App.tsx                 # 根组件
│   └── main.tsx                # 入口文件
├── index.html                  # HTML 模板（含 SEO 回退）
├── package.json                # 依赖与脚本
├── vite.config.ts              # Vite 配置
└── tailwind.config.ts          # Tailwind 配置
```

---

## 🚀 本地运行

### 环境要求

- **Node.js** >= 18.x
- **npm** >= 9.x（或 pnpm / yarn）

### 开发步骤

```bash
# 1. 克隆仓库
git clone https://github.com/humenglover/pictkit.git
cd pictkit

# 2. 安装依赖
npm install

# 3. 启动开发服务器
npm run dev
# → 浏览器打开 http://localhost:5173

# 4. 生产打包
npm run build
# → 输出到 dist/

# 5. 本地预览生产版本
npm run preview
```

---

## 📦 部署

PictKit 是**纯静态 SPA**，可部署到任意静态托管平台。

| 平台 | 配置 |
|------|------|
| **Cloudflare Pages** | 构建：`npm run build` · 输出：`dist/`（推荐） |
| **Vercel** | 自动识别 Vite 项目 |
| **Netlify** | 构建：`npm run build` · 发布：`dist/` |
| **GitHub Pages** | 使用 `gh-pages` 分支或 Actions |
| **任意服务器** | 托管 `dist/` 目录，配置 SPA 回退 |

### SPA 路由回退

所有路由需回退到 `index.html`。Nginx 配置示例：

```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

---

## 🌍 国际化

PictKit 支持**中文（zh）**和**英文（en）**，覆盖完整：

- **URL 路由**：`pictkit.com/zh/tool-name` 和 `pictkit.com/en/tool-name`
- **自动检测**：根据浏览器语言偏好自动切换
- **工具级翻译**：每个工具有独立的翻译命名空间
- **双语 SEO**：每种语言的独立 OG 图片、hreflang 标签和 canonical URL

---

## 📄 许可证

本项目基于 **MIT License** 开源。

---

<p align="center">
  <sub>Made with ❤️ · <strong>PictKit</strong> · pictkit.com</sub>
</p>
