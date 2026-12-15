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
    q1: "支持哪些图片格式？",
    a1: "支持 JPG、PNG、WebP、GIF 等常见格式，转换工具也支持 SVG 和 ICO。",
    q2: "图片会上传到服务器吗？",
    a2: "不会。所有处理都在你的浏览器本地完成，图片不会发送到任何服务器。",
    q3: "文件大小有限制吗？",
    a3: "没有固定上限，主要取决于设备的可用内存。通常单张 50MB 以内的图片都能正常处理。",
    q4: "需要付费或注册吗？",
    a4: "不需要。全部 23 款工具免费开放，打开即可使用。"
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
    title: `${SITE_NAME} - 免费在线图片处理工具箱：压缩、标注、转换与 EXIF 查看`,
    description: `PictKit 免费在线图片处理工具箱，提供 23 款常用浏览器本地图片工具，涵盖图片压缩、格式转换、尺寸缩放、裁剪旋转、截图标注、颜色提取、EXIF 查看、清除元数据、二维码识别生成与 SVG 转换。无需安装注册，所有图片均在设备本地处理，绝不上传服务器。`,
    keywords: [SITE_NAME, "图片处理工具", "在线图片编辑", "图片压缩", "图片格式转换", "颜色提取", "图片标注", "EXIF 查看"],
  },
}
