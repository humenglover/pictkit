export default {
  title: "拼图制作",
  description: "在线将多张图片无缝拼接，支持多种布局与无缝长图模式。",
  layout: "布局拼接",
  longImage: "长图拼接",
  canvasSettings: "画布设置",
  styleSettings: "样式设置",
  exportSettings: "导出设置",
  selectImages: "选择多张图片",
  autoLayoutHint: "系统将自动选择合适布局",
  clear: "清空",
  download: "下载",
  padding: "边距",
  spacing: "间距",
  radius: "圆角",
  background: "背景",
  format: "格式",
  quality: "质量",
  size: {
    normal: "普通",
    standard: "标准",
    hd: "高清",
    uhd: "超清"
  },
  tabs: {
    layout: "布局",
    style: "样式",
    export: "导出"
  },
  pickImage: "选择图片",
  uploadNew: "上传新图片",
  fromPool: "从已上传中选择",
  dragToSwap: "拖拽可互换位置",
  doubleClickHint: "双击更换图片",
  maxLimit: "最多只能选择25张图片",
  article: {
    introTitle: "工具简介",
    introDesc: "在线图片拼图制作工具，可以快速将多张图片按指定布局组合成一张大图，支持多种经典网格布局与无缝长图拼接。",
    badges: ["支持多图", "自定义布局"],
    principle: "工具通过在浏览器本地渲染 Canvas 画布，将您上传的多张图片按设定的排版规则绘制到画布中，最后导出为完整的图片文件。全程保护您的隐私，所有处理均在本地完成。",
    howToUse: "如何使用",
    steps: [
      { title: "上传图片", desc: "点击上方虚线框或“选择多张图片”按钮上传图片，也支持直接将图片拖拽至当前页面。" },
      { title: "选择布局", desc: "系统会根据图片数量自动推荐合适的网格布局，您也可以手动切换所需布局或选择无缝长图模式。" },
      { title: "调整样式", desc: "在“样式”面板中，您可以自由调整边距、间距、圆角大小以及背景颜色，甚至可以通过双击替换或拖动调换单独的图片。" },
      { title: "导出下载", desc: "调整完成后，进入“导出”面板，选择期望的清晰度和格式，点击下载即可保存拼图。" }
    ],
    whatIs: "什么是图片拼图？",
    whatIsDesc1: "图片拼图是指将多张独立的图像按照一定的几何布局组合到同一张图片上的效果。这种处理通常用于社交媒体分享、电商主图展示或活动纪实。",
    whatIsDesc2: "本工具提供两种主要拼接模式，广泛应用于各种场景：",
    features: [
      { title: "网格布局", desc: "将多张图片按经典网格阵列排列，如九宫格、两边对称等，支持调整外边距和内边距。" },
      { title: "长图拼接", desc: "将所有图片按顺序首尾相接，常用于拼接聊天记录、网页长截图或漫画长条。" },
      { title: "隐私保护", desc: "与传统云端拼图工具不同，本工具采用全前端技术，图片数据不会上传到任何服务器，确保绝对安全。" }
    ]
  }
}
