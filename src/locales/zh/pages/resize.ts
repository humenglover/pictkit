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
    introTitle: "图片缩放与尺寸调整",
    introDesc: "提供专业且易用的图片缩放功能，无论是需要快速调整到指定比例，还是匹配社交媒体的固定尺寸，都在浏览器本地安全完成，告别图片拉伸与变形。",
    principle: "隐私保护：Pixkit 完全在您的设备本地使用原生 API 处理图片，文件绝对不会上传到任何云端服务器，100% 保障您的隐私。",
    howToUse: "使用指南",
    whatIs: "常见问题 (FAQ)",
    whatIsDesc1: "很多用户在调整图片尺寸时会有以下疑问，为您一一解答：",
    whatIsDesc2: "",
    badges: ["无需上传", "本地处理", "防拉伸保护", "批量调整"],
    steps: [
      { title: "步骤 1. 上传图片", desc: "无需安装任何软件。将需要修改尺寸的图片（支持 JPG、PNG、WebP 等）拖拽到虚线框内，或点击上传。支持多张图片一起批量处理。" },
      { title: "步骤 2. 设定新尺寸", desc: "您可以选择最简单的“按百分比”来缩小图片，或者选择“精确尺寸”输入具体的宽度或高度。如果不知道具体像素，可以直接点击下方的“社交媒体预设”一键应用常用尺寸。" },
      { title: "步骤 3. 预览并下载", desc: "拖动预览图中间的滑块，直观对比原图和调整后的效果。确认尺寸没问题后，点击下载按钮即可保存。" },
    ],
    features: [
      { title: "这六种缩放方式有什么区别？", desc: "【按百分比】最适合随手缩小图片；【精确尺寸】让您自己输入宽高；【限制长/短边】适合批量把所有图片的最长边或最短边统一；【适应边框】能保证图片被完整放进某个框里；【裁剪填充】则会强制填满那个框，超出框的部分会被自动裁剪掉。" },
      { title: "什么是“缩放算法”？", desc: "算法决定了图片被强行拉扯放大或缩小后，画质的表现。【最佳质量】使用了专业的 Pica 引擎，缩放后最清晰不模糊；【平滑】边缘更自然；【快速】适合配置较低的设备；【像素风格】适合处理像素画或者游戏素材，边缘不带模糊过渡。" },
      { title: "为什么建议开启“防止放大”？", desc: "如果您设定的目标尺寸比原图还要大，强行拉大图片会导致严重模糊（变糊）。开启这个选项后，系统会自动拦截这种操作，保留原图的清晰度上限。" },
      { title: "图片原文件会被修改吗？", desc: "绝对不会。我们的工具完全在浏览器的内存里运行，只会在您的电脑上生成一份新的、改好尺寸的文件，您的原图毫发无损。" },
    ],
  },
}
