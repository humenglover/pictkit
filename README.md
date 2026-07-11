# 图片工具箱 (Image Tools)

在线图片处理工具箱，支持 30+ 种图片处理功能。浏览器本地处理，无需上传服务器，保护隐私安全。

## 技术栈

- **前端**: React 19 + TypeScript + Vite
- **样式**: Tailwind CSS 3 + 自定义 Design Token
- **路由**: React Router v7
- **国际化**: i18next (中/英双语)
- **Canvas**: Fabric.js (标注/表情包/照片边框)
- **Markdown**: react-markdown + remark-gfm (资源中心)
- **状态管理**: Zustand (工作流管道)
- **包管理**: pnpm

## 快速开始

```bash
# 安装依赖
pnpm install

# 开发模式 (http://localhost:5173)
pnpm dev

# 生产构建
pnpm build

# 预览构建结果
pnpm preview
```

## 生产部署

### 1. 配置域名

复制 `.env.example` 为 `.env`，设置你的生产域名：

```bash
cp .env.example .env
```

编辑 `.env`：

```env
VITE_SITE_URL=https://your-domain.com
```

### 2. 构建

```bash
pnpm build
```

构建产物在 `dist/` 目录。

### 3. 部署

将 `dist/` 目录部署到任意静态服务器。

**Nginx 配置示例**：

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/dist;
    index index.html;

    # SPA 路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 静态资源缓存
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # SEO 文件
    location = /sitemap.xml {
        add_header Content-Type application/xml;
    }
    location /seo/ {
        expires 1w;
    }
    location /content/ {
        expires 1w;
    }
}
```

### 4. SSL (推荐)

```bash
# 使用 certbot 获取免费 SSL 证书
certbot --nginx -d your-domain.com
```

### 5. SEO 验证

部署后访问以下地址确认 SEO 正常：

- `https://your-domain.com/sitemap.xml` — 站点地图
- `https://your-domain.com/zh/resources` — 资源中心
- 浏览器开发者工具 → 查看 `<head>` 中的 OG/Twitter 标签

## 环境变量

| 变量 | 说明 | 示例 |
|---|---|---|
| `VITE_SITE_URL` | 生产域名（影响 sitemap/OG/seo） | `https://imagetools.yuemutuku.com` |

构建时脚本会自动读取 `.env` 文件。部署到新域名只需修改 `.env` 重新构建。

## 项目结构

```
src/
├── components/     # 可复用组件
├── config/         # SEO 路由映射
├── contexts/       # React Context (主题)
├── data/           # 数据文件 (模板、文章、贴纸)
├── hooks/          # 自定义 Hooks
├── layouts/        # 布局组件
├── locales/        # 国际化文件 (zh/en)
│   └── {lang}/
│       ├── pages/  # 页面文案
│       ├── tools/  # 工具名称/描述/SEO
│       ├── nav.ts  # 导航
│       └── home.ts # 首页
├── pages/          # 页面组件
├── router/         # 路由配置
├── store/          # Zustand Store
├── styles/         # Design Token
├── utils/          # 工具函数
└── workers/        # Web Workers
public/
├── content/        # 资源中心 MD 文章 (*.md + *.zh.md)
├── seo/            # 生成的 OG 图片
└── sitemap.xml     # 生成的站点地图
scripts/
├── generate-sitemap.cjs  # 生成 sitemap.xml
└── generate-og-images.cjs # 生成 OG 社交图片
```

## 添加新文章

1. 在 `src/data/articles.ts` 中添加文章元数据
2. 创建 `public/content/{slug}.md` (英文)
3. 创建 `public/content/{slug}.zh.md` (中文)
4. 重新构建 `pnpm build`

## 添加新工具页面

1. 创建 `src/pages/NewTool.tsx`
2. 在 `src/router/index.tsx` 添加路由
3. 在 `src/locales/{zh,en}/tools/` 添加翻译
4. 在 `src/config/seoRoutes.ts` 添加 SEO 映射
5. 在 `src/pages/Home.tsx` 的 `ALL_TOOLS` 数组中注册
6. 在 `src/layouts/AppLayout.tsx` 添加导航

## 国际化

支持中文 (zh) 和英文 (en)。URL 格式：

- 中文: `https://domain.com/zh/compress-image`
- 英文: `https://domain.com/en/compress-image`
- 默认: `https://domain.com/` → 自动检测浏览器语言

翻译文件位于 `src/locales/{zh,en}/`。新增文案需同时添加中英两个版本。
