import { SITE_NAME } from '@/constants/site';
export default {
  heroEyebrow: SITE_NAME,
  heroTitle: "你想处理什么图片？",
  searchPlaceholder: "搜索你想用的工具...",
  popular: "热门",
  allTools: "全部工具",
  popularLabel: "热门",
  popularTools: "核心工具入口",
  useNow: "立即使用",
  trust: {
    local: "本地处理",
    noupload: "无需上传",
    free: "免费使用"
  },
  shortDesc: {
    compressImage: "降低图片体积，保持高清画质",
    convertImage: "无缝转换多种主流图片格式",
    transformImage: "灵活裁剪、旋转与翻转图像",
    removeMetadata: "一键清除照片隐私及GPS信息",
    addWatermark: "为图片添加自定义防盗水印",
    qrGenerator: "快速生成高解析度精美二维码",
    splitImage: "将图片切分为完美九宫格",
    imageFilters: "一键添加高级胶片质感滤镜"
  },
  features: {
    compress: {
      tag: "图片优化",
      title: "快速压缩图片，\n保持高清质量。",
      desc: "在浏览器端直接处理大尺寸图片，瞬间减小体积。无需等待上传，完美平衡压缩率与画质。"
    },
    convert: {
      tag: "格式转换",
      title: "全格式无缝转换，\n适应任何场景。",
      desc: "支持 JPEG, PNG, WebP, SVG, ICO 等多种格式。批量转换一步到位，彻底解决跨平台格式兼容问题。"
    },
    smart: {
      tag: "智能编辑",
      title: "强大的图像处理，\n细节尽在掌控。",
      desc: "裁剪、旋转、滤镜、色卡提取、二维码解码等十余种高级功能。极简的界面设计，专业的处理效果。"
    }
  },
  flow: {
    title: "三步完成图片处理",
    step1: "上传图片",
    step1Desc: "支持拖拽，纯浏览器本地加载，瞬间响应",
    step2: "自动处理",
    step2Desc: "闪电般的计算速度，所见即所得的极简编辑",
    step3: "下载结果",
    step3Desc: "一键导出高清原图，数据全程不离开您的电脑"
  },
  privacy: {
    title: "你的图片，始终属于你",
    desc: "我们采用前沿的 WebAssembly 技术，所有图片处理都在您的浏览器本地完成。没有服务器上传，没有数据泄露风险。"
  },
  faq: {
    title: "常见问题",
    q1: "支持处理哪些图片格式？",
    a1: "我们支持绝大多数主流图像格式，包括 JPG, PNG, WebP, GIF，部分转换工具甚至支持解析和输出 SVG、ICO 等特殊格式。",
    q2: "我的图片会被上传到服务器吗？",
    a2: "绝对不会。我们的产品架构完全依赖于您的浏览器进行计算（客户端算力），不存在任何用于收集、暂存或处理图片的后台服务器。",
    q3: "处理大尺寸图片有文件限制吗？",
    a3: "理论上没有系统硬性限制，但受限于浏览器自身的内存分配，过大的图片可能会导致页面卡顿。一般情况下，处理单张 50MB 以内的原片都毫无压力。",
    q4: "这些高级工具真的是免费的吗？",
    a4: "是的！核心基础功能永久免费。为了维持日常开发和服务器开销，我们会保留极少量的非打扰式广告，但绝不会影响您的正常操作心流。"
  },
  privacyCards: {
    secure: {
      title: "绝对私密",
      desc: "处理机密文档、证件照不再担忧，您的数据永远只停留在您的设备上。"
    },
    speed: {
      title: "极限速度",
      desc: "彻底省去漫长的网络上传和下载时间，无论是 1MB 还是 50MB 的原片都能秒级响应。"
    },
    offline: {
      title: "断网可用",
      desc: "页面初次加载完成后，即使断开网络连接，也可以继续无缝使用所有的核心处理功能。"
    }
  },
  brandName: SITE_NAME,
  footer: {
    desc: "让专业级图片处理变得前所未有的简单！<br/>不再需要在工具间反复切换，在浏览器中一站式完成一切。",
    coreTools: "核心工具",
    compress: "智能图片压缩",
    convert: "无损格式转换",
    filters: "高级胶片滤镜",
    metadata: "隐私信息清除",
    resources: "资源与帮助",
    manual: "快速入门教程",
    changelog: "版本更新日志",
    feedback: "提交反馈建议",
    terms: "关于条款",
    privacyPolicy: "隐私保护政策",
    termsOfService: "用户服务条款",
    rights: "保留所有权利。"
  },
  seo: {
    title: `${SITE_NAME} - 免费在线图片处理工具`,
    description: `免费在线图片处理工具箱，支持图片压缩、格式转换、裁剪、缩放、滤镜、水印、二维码生成、SVG 转换等几十种工具。浏览器本地处理，无需上传，保护隐私安全。`,
    keywords: [SITE_NAME, "图片处理工具", "在线图片编辑", "图片压缩", "图片格式转换", "免费修图工具", "在线修图"],
  },
}
