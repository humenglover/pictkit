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
    introTitle: "图片压缩 — 浏览器本地极速瘦身",
    introDesc: "在浏览器中压缩 JPG、PNG、WebP 体积。提供智能平衡、画质优先、指定大小预设。完全免费，无需注册，无限制。",
    principle: "隐私保护：Pixkit 使用浏览器的底层 API 在您的设备本地压缩图片，任何图片都不会被上传到云端服务器，您的隐私 100% 安全。",
    howToUse: "使用方法",
    whatIs: "常见问题",
    whatIsDesc1: "我们整理了用户在进行图片压缩时最关心的一些问题：",
    whatIsDesc2: "",
    badges: ["无上传", "本地处理", "隐私安全", "批量压缩"],
    steps: [
      { title: "步骤 1. 上传图片", desc: "无需安装任何软件。直接拖拽或点击虚线框上传需要压缩的图片。支持批量选中数十张 JPG、PNG 或 WebP 格式的图片。" },
      { title: "步骤 2. 调整参数", desc: "选择「智能平衡」兼顾体积与画质，或选择「指定大小」输入目标 KB。如果你需要在压缩的同时缩小图片，可以直接在「尺寸」栏输入新的宽度。" },
      { title: "步骤 3. 预览并下载", desc: "拖动中间的滑块，并排比较原图与压缩结果的画质差异，下方会实时显示为您节省了多少空间。确认满意后，点击下载即可。" },
    ],
    features: [
      { title: "六种压缩模式有什么区别？", desc: "「智能平衡」适合大多数场景；「画质优先」尽可能保留所有视觉细节；「高质量」适合对瑕疵敏感的设计稿；「极限压缩」会为了追求极小体积牺牲部分画质；「无损压缩」不改变任何像素，仅移除冗余元数据；「指定大小」可以精确控制输出体积，非常适合平台对上传大小有限制的场景。" },
      { title: "我该如何选择输出格式？", desc: "建议首选 WebP 格式，它的压缩率比传统的 JPG 高约 30%，同时支持透明背景。如果需要最广泛的设备兼容性，请选择 JPG。如果你需要透明度且不在乎体积，可以选择 PNG。AVIF 是新一代格式，体积最小，但旧版浏览器可能不支持。" },
      { title: "什么是防止放大？", desc: "在您同时进行「尺寸调整」时，如果您的原图比您设置的宽/高还要小，勾选「防止放大」可以避免小图被强行拉伸而变模糊。" },
      { title: "原始文件会被修改吗？", desc: "完全不会。Pixkit 所有的计算都在您的浏览器缓存中运行，原始文件绝对安全，我们只会将处理后的新文件下载到您的设备。" },
    ],
  },
}
