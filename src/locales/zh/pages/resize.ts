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
    introTitle: "在线图片缩放 — 高清无变形批量改尺寸",
    introDesc: "在浏览器本地精准调整图片宽高像素，支持按百分比、精确尺寸、限制长边/短边、适应边框留白与中心裁剪填充 6 种模式，内置 Pica Lanczos 高精度重采样引擎与社媒/头像/壁纸常用尺寸预设，一次最多批量处理 50 张并打包 ZIP。",
    principle: "基于 Web Worker + Pica WASM 在浏览器本地完成缩放，自动校正手机拍照 EXIF 旋转方向，所有图片不经过任何服务器。",
    howToUse: "使用步骤",
    whatIs: "常见问题",
    whatIsDesc1: "",
    whatIsDesc2: "",
    badges: ["Pica 高清重采样", "6 种缩放模式", "常用尺寸预设", "本地不上传"],
    steps: [
      { title: "导入图片", desc: "点击上传、拖拽或 Ctrl/Cmd+V 粘贴图片，支持 JPG、PNG、WebP 批量导入（单次最多 50 张），自动处理竖拍方向。" },
      { title: "设定目标尺寸", desc: "快速缩小选「按百分比」（25%–200%）；批量统一规格选「限制长边」；需要固定画布尺寸时用「精确尺寸」「适应边框」或一键套用社媒/头像预设。" },
      { title: "对比细节并下载", desc: "拖动对比滑块或双击放大 200% 查看文字与边缘锐度，确认后点「下载」保存单图或点「ZIP」批量导出。" },
    ],
    features: [
      { title: "「适应边框」和「裁剪填充」有什么区别？", desc: "两者都会输出你指定的精确目标画布宽高：「适应边框」会完整保留整张画面，按比例缩放居中，多余边角用透明、白色或黑色填充，适合电商白底方图；「裁剪填充」则会等比铺满整个目标框并自动裁掉超出部分，适合 1:1 头像和 16:9 封面图，不留黑边也不拉伸变形。" },
      { title: "四种缩放算法该怎么选？", desc: "「最佳质量」（Pica Lanczos）缩小大图时文字和纹理最锐利，是日常首选；「平滑」（Bicubic）过渡自然，适合人像和渐变背景；「快速」（Bilinear）适合大批量快速出图；「像素风格」（Nearest）关闭抗锯齿，专门用于像素画、二维码和游戏贴图放大不糊边。" },
      { title: "为什么批量处理推荐用「限制长边」？", desc: "当一批照片同时包含横图和竖图时，直接写死宽高容易把竖图压扁或拉变形。使用「限制长边」（例如设为 1920px）可以让横图宽不超过 1920、竖图高不超过 1920，所有图片保持各自原始比例统一规格。" },
      { title: "「防止放大」什么时候需要关闭？", desc: "默认开启「防止放大」可避免小图被强行拉大变糊；如果你明确需要把低分辨率图标或像素画放大到 150% / 200% 或指定大尺寸，关闭「防止放大」或直接点击 150% / 200% 预设即可生效。" },
    ],
  },
}
