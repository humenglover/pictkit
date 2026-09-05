import { SITE_NAME } from '@/constants/site';
export default {
  title: `关于 ${SITE_NAME}`,
  subtitle: "探索、构筑、并重新定义浏览器端的图像处理体验。无缝、安全、极速。",
  intent: {
    title: "项目初衷",
    desc: "在数字内容爆炸的今天，处理图片往往意味着忍受臃肿的客户端、缓慢的上传下载、或是充满广告的免费网站。我们希望打破这一现状，构建一个完全在浏览器本地运行的现代工具箱。它不该只是一个工具，更应该是一种现代、优雅且令人愉悦的工作方式。完全保护您的隐私，永远无需将数据上传到别人的服务器。"
  },
  process: {
    title: "如何打造",
    desc: "从零开始重构，我们抛弃了陈旧的架构，全面拥抱最新的前端工程化标准。每一个工具组件都被精心雕琢，不仅追求算法上的极致优化，更在 UI/UX 上引入了现代产品官网级别的设计美学：毛玻璃、流体排版、柔性阴影和物理动效，力求达到媲美原生 App 的操作质感。"
  },
  tech: {
    title: "核心技术栈",
    desc: "我们以最现代的 Web 技术作为支撑引擎，只为提供丝滑且强大的体验："
  },
  features: {
    privacy: "极致隐私",
    privacyDesc: "纯前端处理，无服务器干预，您的图片只属于您自己。",
    performance: "闪电性能",
    performanceDesc: "采用现代 Web API 与 WebAssembly，体验不输原生应用。",
    design: "现代设计",
    designDesc: "精心打磨的用户界面，让枯燥的图片处理也变成一种享受。"
  },
  techStack: "构建技术",
  techItems: {
    react: { name: "React 18", category: "前端核心", desc: "高性能 UI 渲染引擎" },
    ts: { name: "TypeScript", category: "语言", desc: "静态类型系统" },
    vite: { name: "Vite", category: "构建工具", desc: "极速构建引擎" },
    tailwind: { name: "Tailwind CSS", category: "样式", desc: "原子化 CSS 框架" },
    wasm: { name: "WebAssembly", category: "核心引擎", desc: "底层图像算法加速" },
    fabric: { name: "Fabric.js", category: "Canvas 引擎", desc: "HTML5 互动绘图" },
    router: { name: "React Router", category: "路由", desc: "应用级路由架构" },
    framer: { name: "Framer Motion", category: "动画", desc: "声明式物理动效" },
    zustand: { name: "Zustand", category: "状态管理", desc: "极简状态管理" },
    i18next: { name: "i18next", category: "国际化", desc: "全局多语言引擎" },
    radix: { name: "Radix UI", category: "组件库", desc: "无障碍基础组件" },
    lucide: { name: "Lucide React", category: "图标", desc: "现代矢量图标集" },
  },
  contact: {
    title: "联系与项目信息",
    desc: "PictKit 是一个独立的隐私优先项目。如果你有问题、功能建议或反馈，可以直接联系维护者。",
    emailTitle: "支持邮箱",
    emailDesc: "用于提问、反馈问题和功能建议。",
    email: "shengqiangwang666@gmail.com",
    feedbackTitle: "反馈与更新",
    feedbackDesc: "我们会阅读每一条消息，并持续在资源中心发布内容更新。",
    legalTitle: "隐私与服务条款",
    legalDesc: "了解你的数据如何处理，以及使用 PictKit 需要遵守的条款。",
  }
}
