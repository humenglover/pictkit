import { SITE_NAME } from '@/constants/site';
export default {
  title: `关于 ${SITE_NAME}`,
  subtitle: "在浏览器里直接处理图片，不上传，不注册。",
  intent: {
    title: "为什么做 PictKit",
    desc: "平时压张图、转个格式、查下 EXIF，要么得装很大的客户端，要么传到陌生服务器。PictKit 把 23 款常用图片工具直接做进浏览器，打开就能用，图片始终留在你自己的设备上。"
  },
  process: {
    title: "实现方式",
    desc: "基于 Next.js 静态构建，结合 Canvas、WebAssembly 与 Web Worker 在本地完成计算。没有处理图片的后端服务器，页面加载完成后断网也能正常使用。"
  },
  tech: {
    title: "技术栈",
    desc: "核心依赖与浏览器能力："
  },
  features: {
    privacy: "本地运行",
    privacyDesc: "所有计算都在浏览器完成，不上传任何图片。",
    performance: "多线程处理",
    performanceDesc: "通过 Web Worker 和 Canvas 处理大图，不卡界面。",
    design: "开箱即用",
    designDesc: "不设登录门槛，打开工具直接处理并导出。"
  },
  techStack: "构建技术",
  techItems: {
    react: { name: "React 19", category: "前端核心", desc: "UI 渲染引擎" },
    ts: { name: "TypeScript", category: "语言", desc: "静态类型系统" },
    vite: { name: "Next.js", category: "框架", desc: "静态导出与路由" },
    tailwind: { name: "Tailwind CSS", category: "样式", desc: "原子化 CSS" },
    wasm: { name: "WebAssembly", category: "计算引擎", desc: "本地图像算法" },
    fabric: { name: "Fabric.js", category: "Canvas", desc: "交互式画布" },
    router: { name: "App Router", category: "路由", desc: "多语言静态路由" },
    framer: { name: "Framer Motion", category: "动效", desc: "交互动画" },
    zustand: { name: "Zustand", category: "状态", desc: "轻量状态管理" },
    i18next: { name: "i18next", category: "多语言", desc: "中英双语字典" },
    radix: { name: "Radix UI", category: "组件", desc: "无障碍基础组件" },
    lucide: { name: "Lucide", category: "图标", desc: "矢量图标" },
  },
  contact: {
    title: "联系与说明",
    desc: "遇到问题或有建议，可以直接联系维护者。",
    emailTitle: "联系邮箱",
    emailDesc: "问题反馈、Bug 提交或功能建议。",
    email: "shengqiangwang666@gmail.com",
    feedbackTitle: "持续维护",
    feedbackDesc: "由独立开发者维护，更新记录公开在 GitHub。",
    legalTitle: "隐私与条款",
    legalDesc: "查看数据处理说明与使用条款。",
  }
}
