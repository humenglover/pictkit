export default {
  title: "图片压缩",
  // Info bar
  info: "图片信息",

  // Compression modes
  compressionMode: "压缩模式",
  modeBalanced: "智能平衡",
  modeBalancedDesc: "兼顾画质与体积",
  modeQuality: "画质优先",
  modeQualityDesc: "保持最佳画质",
  modeHigh: "高质量",
  modeHighDesc: "轻微压缩，肉眼无损",
  modeMax: "极限压缩",
  modeMaxDesc: "最小体积",
  modeLossless: "无损压缩",
  modeLosslessDesc: "无画质损失",
  modeLosslessNote: "输出 PNG 格式，保留像素不增加额外有损压缩。原始 JPEG 伪影会保留，元数据（EXIF/ICC）将被移除。",
  modeTarget: "指定大小",
  modeTargetDesc: "精确控制输出大小",

  // Output format
  outputFormat: "输出格式",
  formatAuto: "自动",
  formatWebP: "WebP",
  formatJPEG: "JPEG",
  formatPNG: "PNG",
  formatAVIF: "AVIF",

  // Target size
  targetSizeLabel: "目标大小 (KB)",

  // Resize while compressing
  resizeWhileCompressing: "压缩时调整尺寸",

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
  uploadHint: "支持 JPG / PNG / WEBP，拖拽或点击上传",
  dropHere: "拖拽图片到此处",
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
    introTitle: "图片压缩工具使用指南",
    introDesc: "在线图片压缩工具，支持智能平衡、画质优先、极限压缩、指定大小等多种模式，通过 Canvas 重新编码实现高效压缩。",
    principle: "压缩通过 Canvas 重新编码实现。JPEG/WebP 压缩调整编码质量参数，降低高频细节的存储精度；PNG 无损压缩使用 Canvas toBlob 的默认压缩策略移除冗余元数据。智能平衡模式自动在画质和体积之间寻找最优参数组合，通过分析图片的色彩分布和细节密度，对不同区域采用差异化策略。AVIF 编码在支持的浏览器上可进一步减小 20%-30% 体积。所有处理完全在浏览器本地完成，不会上传到任何服务器。",
    howToUse: "使用步骤",
    whatIs: "什么是智能压缩",
    whatIsDesc1: "智能压缩通过分析图片内容，自动选择最优的编码参数，在保持视觉质量的前提下最大化减小文件体积。",
    whatIsDesc2: "与简单降低质量不同，智能压缩会考虑图片的颜色分布、细节密度、人眼感知特性等因素，对不同区域采用差异化压缩策略，实现更高的压缩效率。",
    badges: ["智能压缩", "本地处理", "隐私安全", "批量支持"],
    steps: [
      { title: "1. 上传图片", desc: "拖拽图片到界面，或点击上传区域选择文件。支持 JPG、PNG、WebP 格式，最多 50 张。也可直接 Ctrl+V 粘贴剪贴板中的图片。" },
      { title: "2. 选择压缩模式", desc: "智能平衡兼顾画质与体积；画质优先保持最佳效果；极限压缩追求最小体积；指定大小可精确控制输出文件大小（KB）。" },
      { title: "3. 选择输出格式", desc: "WebP 压缩率最高，JPEG 兼容性最好，PNG 适合需要透明的图片，AVIF 体积最优（部分浏览器支持）。" },
      { title: "4. 调整参数", desc: "可缩放输出尺寸并锁定宽高比。勾选「防止放大」避免小图被拉伸。拖动质量滑块微调压缩程度。" },
      { title: "5. 下载结果", desc: "单张图片点击「下载」保存。多张图片可使用「打包下载」一键导出 ZIP 压缩包。" },
    ],
    features: [
      { title: "本地处理，隐私安全", desc: "所有图片在您的浏览器本地处理，不会上传至任何服务器，确保数据隐私与安全。" },
      { title: "智能平衡算法", desc: "自动在画质与文件大小之间找到最佳平衡点，减少 60%-80% 体积同时保持肉眼无损的画质。" },
      { title: "批量并发处理", desc: "支持同时处理最多 50 张图片，并发队列自动管理，实时显示处理进度。" },
      { title: "实时预览对比", desc: "拖拽对比滑块可直观查看压缩前后的画质差异，所见即所得，确保输出效果符合预期。" },
    ],
  },
}
