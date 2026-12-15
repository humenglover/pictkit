export default {
  title: "图片压缩",
  // Info bar
  info: "图片信息",

  // Compression modes
  compressionMode: "模式",
  modeBalanced: "平衡",
  modeBalancedDesc: "兼顾画质与体积",
  modeQuality: "自定义画质",
  modeQualityDesc: "手动调节质量",
  modeHigh: "高清",
  modeHighDesc: "轻度压缩",
  modeMax: "最小体积",
  modeMaxDesc: "高压缩率",
  modeLossless: "无损",
  modeLosslessDesc: "保留原像素",
  modeLosslessNote: "以 PNG 输出并移除 EXIF 元数据。",
  modeTarget: "指定大小",
  modeTargetDesc: "按目标 KB 压缩",

  // Output format
  outputFormat: "格式",
  formatAuto: "自动",
  formatWebP: "WebP",
  formatJPEG: "JPEG",
  formatPNG: "PNG",
  formatAVIF: "AVIF",

  // Target size
  targetSizeLabel: "目标大小",

  // Resize while compressing
  resizeWhileCompressing: "调整尺寸",

  // Results
  original: "原图",
  compressed: "压缩后",
  result: "结果",
  saving: "节省",

  // Actions
  download: "下载",
  downloadAll: "打包下载",
  clear: "清除",
  reset: "重置",

  // Upload area
  uploadHint: "JPG · PNG · WebP · 最多 50 张",
  dropHere: "选择或拖入图片",
  images: "张",
  compressing: "压缩中…",
  processing: "处理中…",
  failed: "压缩失败",

  // ImageCompareViewer
  selected: "已选中",
  compare: "对比",
  imageDetails: "图片详情",
  zoomOut: "缩小",
  zoomIn: "放大",
  fit: "适应",
  fullscreen: "全屏",
  exitFullscreen: "退出全屏",
  fileName: "文件名",
  fileType: "文件类型",
  dimensions: "尺寸",
  size: "大小",
  exifData: "EXIF 数据",
  cameraModel: "相机型号",
  focalLength: "焦距",
  aperture: "光圈",
  exposureTime: "曝光时间",
  iso: "ISO",
  dateTaken: "拍摄日期",
  exifNotice: "Canvas 重新编码后已移除原始元数据",
  notAvailable: "N/A",
  unknown: "未知",
  uploadToPreview: "上传图片以预览",
  help: "使用帮助",
  article: {
    introTitle: "在线图片压缩 — 本地批量减小图片体积",
    introDesc: "直接在浏览器内压缩 JPG、PNG、WebP、AVIF 图片，支持单次最多 50 张批量处理与 ZIP 打包导出。内置智能平衡、自定义画质、高清、最小体积、无损和指定 KB 大小六种模式，适合网页性能优化、证件照/报名表 200KB 限制、公众号与电商主图上传。",
    principle: "所有像素编码均通过浏览器 OffscreenCanvas 与独立 Web Worker 在你设备本地完成，不上传任何图片，页面加载后断网也能继续压缩。",
    howToUse: "使用步骤",
    whatIs: "常见问题",
    whatIsDesc1: "",
    whatIsDesc2: "",
    badges: ["最多 50 张批量", "指定 KB 大小", "支持 WebP / AVIF", "本地不上传"],
    steps: [
      { title: "导入图片", desc: "点击卡片选图、直接拖拽，或按 Ctrl/Cmd+V 从剪贴板粘贴截图，一次最多可导入 50 张 JPG、PNG、WebP 图片。" },
      { title: "选择模式与格式", desc: "日常发图选「平衡」通常可减重 60%–80%；平台限制文件大小（如 100KB / 200KB）直接切到「指定大小」；网页配图建议输出 WebP。" },
      { title: "拖动对比并导出", desc: "左右拖动中线或双击放大 200% 检查文字边缘和暗部细节，确认满意后点「下载」或「ZIP」一键保存全部结果。" },
    ],
    features: [
      { title: "六种压缩模式分别适合什么场景？", desc: "「平衡」（质量 70%）兼顾清晰度与体积，适合绝大多数网页和社媒配图；「自定义画质」可按 1%–100% 精细微调；「高清」（质量 92%）保留设计稿和摄影细节；「最小体积」适合极限瘦身；「无损」以 PNG 输出保留原始像素并剔除冗余 EXIF；「指定大小」通过二分法自动匹配质量并在必要时温和缩图，专门解决报名表、证件照、后台上传的 KB 上限问题。" },
      { title: "WebP、JPEG、PNG、AVIF 应该选哪个？", desc: "网页和小程序优先选 WebP，同画质下体积通常比 JPEG 小 25%–35% 且支持透明通道；需要兼容老旧系统或 Word/PPT 选 JPEG（透明底会自动铺白底，不会变黑）；图标和线框图选 PNG；AVIF 体积最小，若当前浏览器不支持编码会自动安全回退为 WebP。" },
      { title: "为什么有时开启「调整尺寸」能多压一半体积？", desc: "手机直出照片往往是 4000×3000 像素，但网页和聊天窗口实际展示只需 1200–1920 像素宽。仅靠降画质容易出现块状噪点，先将长边缩到合理尺寸再压缩，体积往往能再减 50% 以上且观感更锐利。" },
      { title: "压缩会修改我的原图或泄露隐私吗？", desc: "不会。PictKit 不会改动本地原始文件，所有运算仅在浏览器内存中完成，压缩完成后生成新文件供你下载，原图全程不会发送到任何服务器。" },
    ],
  },
}
