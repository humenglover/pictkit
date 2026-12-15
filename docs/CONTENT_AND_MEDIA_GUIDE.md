# PictKit 内容创作、图片托管与 SEO 维护指南

本文档面向后续内容创作者（含 Muse 等自动化写作助手）与维护者，完整说明 **PictKit (`https://pictkit.com`)** 的仓库结构、新文章发布流程、Cloudflare 图片托管方式、工具页 SEO 字段位置以及 GitHub / 生产同步规范。

---

## 1. 仓库结构与发布流程

- **GitHub 仓库**：`https://github.com/humenglover/pictkit`
- **主分支**：`main`（生产环境唯一事实来源）
- **技术栈**：Next.js 16 (App Router) + `output: "export"` 纯静态导出 + React 19 + TypeScript + Tailwind CSS v3 + Cloudflare Pages

### 核心目录一览

```text
image-editor/
├── public/
│   ├── content/
│   │   ├── <slug>.zh.md                  # 中文文章正文
│   │   ├── <slug>.md                     # 英文文章正文
│   │   └── images/articles/editorial/    # 文章配图（WebP / SVG / GIF，经 Cloudflare Pages 全球边缘分发）
│   ├── _headers                          # Cloudflare Pages 边缘缓存策略
│   ├── _redirects                        # 301 重定向规则（旧 slug、尾斜杠、已删页面）
│   ├── ads.txt                           # Google AdSense 发布商声明
│   ├── robots.txt                        # 搜索引擎爬虫规则（勿擅自改动）
│   └── sitemap.xml                       # 构建期自动生成（勿手改）
├── scripts/
│   ├── generate-sitemap.cjs              # 从工具与 articles.ts 自动生成 sitemap.xml
│   ├── copy-dist.mjs                     # 将 Next.js out/ 同步至 dist/ 供 Wrangler 部署
│   └── push-indexnow.mjs                 # 推送新发布/更新 URL 至 IndexNow（Bing 等）
├── src/
│   ├── app/[lang]/                       # 双语静态路由（zh / en）
│   ├── components/tools/ToolPageShell.tsx# 工具页统一 SSR 外壳（唯一 H1、Breadcrumb、FAQ、JSON-LD）
│   ├── config/toolCatalog.ts             # 工具目录与相关工具内链配置
│   ├── config/toolCatalogData.ts         # 工具目录元数据
│   ├── config/seoRoutes.ts               # 路由与 SEO Key 映射
│   ├── data/articles.ts                  # 文章清单（标题、摘要、分类、日期、标签）
│   ├── data/tools.ts                     # 站内搜索与首页工具索引
│   └── locales/{zh,en}/                  # 中英文文案、导航、法律文档与工具 SEO 字段
└── docs/CONTENT_AND_MEDIA_GUIDE.md       # 本文档
```

### 本地开发、构建与部署命令

```bash
# 1. 本地开发预览
npm run dev

# 2. 类型检查
npm run typecheck

# 3. 生产静态构建（依次执行：生成 sitemap.xml -> next build -> 同步 out/ 到 dist/）
npm run build

# 4. 推送 GitHub 主分支（部署前必须先推代码，见第 5 节）
git add -A
git commit -m "feat(content): add <slug> bilingual article"
git push origin main

# 5. 部署到 Cloudflare Pages 生产环境
npx wrangler pages deploy dist --project-name pictkit --branch main

# 6. 可选：主动推送更新 URL 到 IndexNow（Bing）
npm run indexnow
```

> **环境变量与鉴权说明**：Cloudflare Pages 部署通过本地 `wrangler login`（OAuth）或环境变量 `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` 鉴权；IndexNow 密钥文件位于 `public/` 根目录对应的 `.txt` 文件与 `.env` 中的配置项。**严禁将任何真实 API Token、密钥或密码写入代码库或 Markdown 文档。**

---

## 2. 新文章编写与发布规范

### 2.1 文件位置与命名规则

- **正文目录**：`public/content/`
- **Slug 规则**：全小写英文 + 连字符 `-`，简短语义化，禁止中文、空格、下划线或年份（如 `exif-privacy-guide`、`webp-vs-png`）。
- **中英文必须成对出现**，且章节大纲、核心史料/技术事实、配图位置必须 **1:1 一一对应**：
  - 中文正文：`public/content/<slug>.zh.md`
  - 英文正文：`public/content/<slug>.md`

### 2.2 文章元数据登记（`src/data/articles.ts`）

PictKit 不使用 Markdown 顶部 YAML frontmatter，文章元数据统一在 `src/data/articles.ts` 的 `articles` 数组中维护，并在构建期被 `src/app/[lang]/resources/[slug]/page.tsx` 与 `scripts/generate-sitemap.cjs` 自动读取。

每个字段含义与标准示例：

```ts
{
  slug: 'watermark-guide',                       // 必填，与 public/content/<slug>.{zh.,}md 一致
  category: 'privacy',                           // 必填：'basics' | 'formats' | 'privacy' | 'design' | 'dev'
  title: {
    zh: '图片加水印怎么放才不毁画面：从 1282 年意大利纸水印与中国画印章落款说起', // 建议 30–50 字，带主题词+场景词
    en: 'How to Watermark Photos Gracefully: From 1282 Paper Marks to Digital Opacity', // 建议 50–70 字符
  },
  date: '2026-12-15',                            // 必填 YYYY-MM-DD，用于文章展示、JSON-LD 与 sitemap lastmod
  excerpt: {
    zh: '（145–160 字自然摘要，作为 meta description，不堆词、无 AI 套话）',
    en: '(145–160 chars natural summary used as meta description, no keyword stuffing)',
  },
  tags: ['watermark', 'copyright', 'guide'],     // 需在同文件 tagLabels 中已定义双语显示名
  icon: 'privacy',                               // 必填：'compression' | 'format' | 'privacy' | 'annotation' | 'color'
}
```

### 2.3 正文写作与 SEO 结构规范

1. **标题与描述长度**：
   - 中文标题：建议 **30–50 字**（页面 `<title>` 会自动拼接 ` | PictKit`，总长控制在 40–60 字）。
   - 中文描述（`excerpt.zh`）：**145–160 字符**，自然包含核心主题词与场景词。
   - 英文描述（`excerpt.en`）：严格控制在 **145–160 字符**，不得超过 160 字符。
2. **H1 / H2 结构**：
   - `src/app/[lang]/resources/[slug]/page.tsx` 会从 `articles.ts` 自动渲染页面唯一的 `<h1>`，渲染管线（`src/lib/articles.ts`）会自动剥离 Markdown 顶部重复的 `# 标题`。正文小节统一从 `##` 开始，层级只用 `##` 与 `###`，不要跳级。
3. **文风与真实性**：
   - 像长期写摄影、历史、视觉文化与工程工艺的专栏作者那样自然行文；所有人物、年份、标准参数、案例均须联网核实，禁止编造。
   - 禁用常见 AI 套话（如“在当今数字化时代”“综上所述”“值得注意的是”“不仅仅是……更是……”“赋能”“颠覆” / “In today's digital landscape”“Dive deep into”“Game-changer”）。
4. **站内内链与相关工具挂载**：
   - 在正文中自然提及对应工具，使用带语言前缀的相对路径且**不带尾斜杠**：
     - 中文稿用 `/zh/compress-image`、`/zh/exif-viewer`、`/zh/annotate-image` 等
     - 英文稿用 `/en/compress-image`、`/en/exif-viewer`、`/en/annotate-image` 等
   - 文章底部会自动关联同站文章；如需关联特定工具，直接写入正文中段或文末实操小节（1–2 句即可，不要写成硬广）。
5. **Sitemap 与 IndexNow 更新**：
   - 执行 `npm run build` 时会自动运行 `scripts/generate-sitemap.cjs`，将 `src/data/articles.ts` 中新增文章的双语 URL（`/zh/resources/<slug>` 与 `/en/resources/<slug>`）与 `date` 写入 `public/sitemap.xml`。
   - 部署上线后，可运行 `npm run indexnow` 通知搜索引擎抓取新页面。

### 2.4 文章发布前验收清单

- [ ] `public/content/<slug>.zh.md` 与 `<slug>.md` 成对存在，大纲与插图一一对应
- [ ] `src/data/articles.ts` 已登记，`excerpt.zh` 与 `excerpt.en` 均在 **145–160 字符** 区间
- [ ] 正文内所有图片均为真实非 AI 图片，已托管至 Cloudflare Pages 静态目录并附真实出处说明
- [ ] `npm run build` 0 报错，`public/sitemap.xml` 已包含中英文新地址
- [ ] 真机/浏览器打开 `/zh/resources/<slug>` 与 `/en/resources/<slug>`：单 H1、图片正常加载、无控制台报错

---

## 3. 图片托管与上传到 Cloudflare 规范

### 3.1 现站实际托管方式

经核查，PictKit 现站文章插图**直接采用 Cloudflare Pages 同源静态资源 CDN 托管**（不依赖外部防盗链图床，也不混用其他项目的 R2 存储桶）：

- **存放目录**：`public/content/images/articles/editorial/`
- **最终访问 URL**：`https://pictkit.com/content/images/articles/editorial/<filename>`
- **Markdown 引用写法（推荐相对路径，本地预览与线上同源均有效）**：
  ```markdown
  ![图片描述性 Alt 文本](/content/images/articles/editorial/fabriano-watermark-1915.webp)
  *图注：真实馆藏或档案出处说明（Public Domain / CC BY-SA 4.0）*
  ```
- **优势**：与 HTML 同源（零额外 DNS/TLS 握手、HTTP/3 复用）、经 Cloudflare 全球 300+ 边缘节点分发、国内外访问稳定、不会被维基共享资源等第三方源站限流或 403。

*(注：若未来媒体库体量超过数 GB，可另行申请独立 Cloudflare R2 桶并绑定独立子域如 `media.pictkit.com`，通过 `npx wrangler r2 object put <bucket>/<key> --file <local>` 上传，凭证仅通过 `wrangler login` 或环境变量 `CLOUDFLARE_API_TOKEN` 管理，切勿写入仓库。)*

### 3.2 图片来源、命名、压缩与格式要求

- **图片来源红线**：**严禁使用 AI 生成插图**。优先采用 Wikimedia Commons、美国国会图书馆（Library of Congress）、大都会艺术博物馆（The Met Open Access）、盖蒂博物馆（Getty Open Content）等公版（Public Domain）或 CC 许可的真实历史、摄影、技术图解档案，并在图注中注明真实来源与协议。
- **命名规则**：全小写英文、数字与连字符（如 `<slug>-<topic>-<8位hash>.webp`），禁止中文或空格。
- **格式与尺寸**：
  - 照片与位图插画：统一用 `sharp` 转为 **WebP**（`quality: 84`，最大宽度不超过 `1280px`，不放大原图），单张控制在 30–300 KB。
  - 矢量示意图：保留原始 `.svg`。
  - 教学演示动图（如贝塞尔曲线）：保留 `.gif`。
- **Alt 文本写法**：用一句话客观描述画面主体、年代/场景与与正文的关系（例如 `1936 年多萝西娅·兰格拍摄的农场主妇肖像《移民母亲》`），不堆砌关键词，中英文各自本地化。

### 3.3 缓存规则与旧图替换/删除

- **边缘缓存规则**：已在 `public/_headers` 配置：
  ```text
  /content/images/*
    Cache-Control: public, max-age=31536000, immutable
  ```
- **替换图片注意事项**：因配置了 `immutable`（1 年强缓存），**替换图片时必须更换新文件名（例如更新后缀 hash 或版本号 `v2`）**，并同步修改 Markdown 里的图片路径，然后删除旧图片文件，避免浏览器或边缘节点命中旧缓存。
- **删除旧图**：确认无任何 `.md` 或 `src/` 代码引用后，直接从 `public/content/images/articles/` 删除并提交 Git 即可。

---

## 4. 工具页 SEO 字段与增删工具维护位置

PictKit 目前定案保留 **19 款工具**，所有工具页由统一服务端外壳 `src/components/tools/ToolPageShell.tsx` 生成静态 HTML。

### 4.1 SEO 字段来源文件

| 字段 | 中文来源 | 英文来源 | 说明 |
| :--- | :--- | :--- | :--- |
| `<title>` / `<meta description>` / `keywords` | `src/locales/zh/tools/seo.ts` | `src/locales/en/tools/seo.ts` | 中文标题 50–60 字、描述 150–160 字；英文描述 145–160 字 |
| 页面唯一 `<h1>` | `src/locales/zh/tools/seo.ts` 中的 `h1` 字段 | `src/locales/en/tools/seo.ts` 中的 `h1` 字段 | 由 `ToolPageShell.tsx` 渲染，每页严格只输出 1 个 `<h1>` |
| 工具简介、步骤与 FAQ | `src/locales/zh/pages/*.ts` + `ToolPageShell.tsx` | `src/locales/en/pages/*.ts` + `ToolPageShell.tsx` | 同时生成可见说明卡片（`ToolArticleBody`）与 `FAQPage` JSON-LD |
| JSON-LD（WebApplication / BreadcrumbList / FAQPage） | `src/components/seo/JsonLd.tsx` + `ToolPageShell.tsx` | 同左 | 构建期直出，无需客户端 JS 注入 |
| 全站 AdSense 校验 `<meta>` 与 `ads.txt` | `src/components/layout/DocumentHeadScripts.tsx` + `public/ads.txt` | 同左 | 全站 `<head>` 唯一输出 1 次，发布商 ID 须与 `public/ads.txt` 一致 |

### 4.2 新增或删除工具时必须同步修改的文件清单

1. 路由目录：`src/app/[lang]/<slug>/page.tsx` 与 `Client.tsx`
2. 工具目录：`src/config/toolCatalog.ts` 与 `src/config/toolCatalogData.ts`（含 `relatedSlugs` 互链）
3. 站内索引与搜索：`src/data/tools.ts`
4. 顶部导航菜单：`src/app/[lang]/layout.tsx`（`NAV_GROUPS`）及 `src/locales/{zh,en}/nav.ts`
5. SEO 映射与文案：`src/config/seoRoutes.ts`、`src/locales/{zh,en}/tools/seo.ts`、`src/locales/{zh,en}/home.ts`、`src/locales/{zh,en}/docs.ts`（同步更新工具总数）
6. Sitemap 脚本：`scripts/generate-sitemap.cjs`（`PAGES` 数组）
7. 重定向规则（**删除或合并工具时必做**）：`public/_redirects` 添加 `/zh/<old>`、`/en/<old>`、无前缀 `/<old>`（含与不含尾斜杠）301 到承接工具页，并在承接页的 `title`、`description`、`h1` 与 FAQ 中如实承接对应搜索词。

---

## 5. GitHub 与生产环境同步规矩

1. **先推 GitHub，再部署生产**：每次准备上线前，先执行 `npm run build` 确认通过，再 `git status` 检查无遗漏文件，提交并 `git push origin main`。
2. **禁止未提交改动直接上线**：生产环境（Cloudflare Pages `pictkit` 项目）必须与 GitHub `main` 分支最新 commit 完全一致。
3. **每次上线回报四要素**：
   - 生产地址：`https://pictkit.com`
   - GitHub 仓库：`https://github.com/humenglover/pictkit`
   - 分支：`main`
   - 最新 `commit hash`（及本次关键验收实测结果）
