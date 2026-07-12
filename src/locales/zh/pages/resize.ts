export default {
  title: "图片缩放",
  // Method selection
  method: "缩放方式",
  methodPercentage: "按百分比",
  methodPercentageDesc: "按比例缩放图片",
  methodExact: "精确尺寸",
  methodExactDesc: "指定宽高像素值",
  methodLongEdge: "限制长边",
  methodLongEdgeDesc: "固定长边，短边自适应",
  methodShortEdge: "限制短边",
  methodShortEdgeDesc: "固定短边，长边自适应",
  methodFitInside: "适应边框",
  methodFitInsideDesc: "等比缩放至区域内",
  methodFill: "裁剪填充",
  methodFillDesc: "填满区域，超出裁剪",

  // Scale
  scale: "缩放比例",

  // Dimensions
  dimensions: "尺寸设置",
  width: "宽度",
  height: "高度",

  // Aspect ratio
  aspectRatio: "宽高比",
  locked: "已锁定",
  unlocked: "自由",

  // Presets
  presets: "预设尺寸",
  social: "社交媒体",
  igPost: "IG 帖子",
  igStory: "IG 快拍",
  fbPost: "FB 帖子",
  tiktok: "TikTok",
  ytThumb: "YT 缩略图",
  linkedin: "LinkedIn",
  avatar: "头像",
  avatarS: "小头像",
  avatarM: "中头像",
  avatarL: "大头像",
  wallpaper: "壁纸",
  hd1080: "HD",
  hd2k: "2K",
  hd4k: "4K",

  // Output
  output: "输出信息",

  // Quality
  quality: "输出质量",

  // Algorithm
  algorithm: "缩放算法",
  algorithmPica: "最佳质量",
  algorithmBicubic: "平滑",
  algorithmBilinear: "快速",
  algorithmNearest: "像素风格",

  // Fill background
  fillBgColor: "填充背景色",
  fillBgTransparent: "透明",
  fillBgWhite: "白色",
  fillBgBlack: "黑色",

  // Progress
  processing: "处理中",
  progress: "{{current}}/{{total}}",

  // Misc
  original: "原图",
  resized: "缩放后",
  keepAspectRatio: "保持宽高比",
  preventUpscaling: "防止放大",
  reset: "重置",
  download: "下载",
  help: "使用帮助",
  article: {
    introTitle: "图片缩放工具使用指南",
    introDesc: "在线图片缩放工具，支持百分比、精确尺寸、长边/短边限制、适应边框、裁剪填充共六种模式，内置 Pica 高质量缩放引擎和社交媒体预设。",
    principle: "缩放通过 Canvas 重新绘制实现。按百分比模式将图片等比例缩放至目标百分比；精确尺寸模式将图片拉伸或收缩至指定像素值，可锁定宽高比；限制长边/短边模式在保持比例的前提下约束最长边或最短边；适应边框（Fit Inside）将图片等比缩放至完全容纳在目标区域内；裁剪填充（Fill）则放大至填满区域并居中裁剪超出的部分。高质量模式使用 Pica.js 专业缩放引擎的 Lanczos 重采样算法，平滑模式使用双三次插值，快速模式使用双线性插值。防止放大选项确保小图不会被拉伸。所有处理在浏览器本地完成。",
    howToUse: "使用步骤",
    whatIs: "缩放模式选择",
    whatIsDesc1: "按百分比缩放适合快速调整，精确尺寸适合需要特定像素的场景，限制长边/短边适合批量统一尺寸。",
    whatIsDesc2: "适应边框（Fit Inside）保证图片完整显示在指定区域内，裁剪填充（Fill）会填满区域并居中裁剪超出部分。Pica 算法提供最高质量的缩放效果。",
    badges: ["精确缩放", "保持比例", "多种模式", "批量处理"],
    steps: [
      { title: "1. 上传图片", desc: "拖拽图片到界面或点击上传。支持 JPG、PNG、WebP、AVIF 格式，最多 50 张。" },
      { title: "2. 选择缩放方式", desc: "百分比、精确尺寸、限制长边/短边、适应边框、裁剪填充共六种模式，满足不同场景需求。" },
      { title: "3. 设置目标参数", desc: "锁定宽高比保持原图比例，选择预设尺寸快速匹配社交媒体规格，或手动输入像素值。" },
      { title: "4. 选择输出格式与质量", desc: "自动保持原格式或手动选择 JPEG/PNG/WebP/AVIF，调节输出质量平衡画质与文件大小。" },
      { title: "5. 下载结果", desc: "单张下载或批量打包为 ZIP 压缩包。所有处理在浏览器本地完成。" },
    ],
    features: [
      { title: "六种缩放模式", desc: "百分比、精确尺寸、长边/短边限制、适应边框、裁剪填充，覆盖所有常见缩放场景。" },
      { title: "Pica 高质量算法", desc: "使用专业的 Pica 缩放引擎，支持最佳质量、平滑、快速、像素风格四种算法选择。" },
      { title: "智能防放大保护", desc: "勾选「防止放大」后，小图不会被强行拉伸而导致模糊，确保输出质量。" },
      { title: "宽高比锁定与预设", desc: "一键锁定比例（1:1、4:3、16:9），内置 Instagram、YouTube、头像等常用尺寸预设。" },
    ],
  },
}
