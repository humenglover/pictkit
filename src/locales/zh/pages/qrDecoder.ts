export default {
  title: '二维码解析',
  uploadHint: '点击或拖拽二维码图片到此处',
  uploadDesc: '支持 PNG, JPG, WebP 格式，也可直接 Ctrl+V 粘贴',
  localProcessing: '纯本地解析，保护隐私安全',
  reupload: '重新上传',
  decoding: '解析中...',
  decodeFailed: '解析失败',
  decodeSuccess: '解析成功',
  notFound: '未检测到二维码或二维码不清晰',
  error: '解析图片时发生错误',
  errorHint: '请确保图片中包含清晰完整的二维码。如果是包含多个二维码的复杂图片，可能无法正确识别。',
  history: '解析记录',
  clearHistory: '清空记录',
  clearTasks: '清除任务',
  article: {
    introTitle: '工具简介',
    introDesc: '一个纯本地运行的二维码解析工具，支持识别图片中的二维码内容，无任何网络请求，全面保护您的隐私数据。',
    badges: ["本地解析", "多格式支持", "离线可用"],
    principle: '基于 jsQR 引擎提取图片像素进行识别，适合解析网页截图、相册照片或微信保存的二维码图片。',
    howToUse: '如何使用',
    steps: [
      { title: "选择图片", desc: "点击上传框、拖拽图片到此处，或直接使用 Ctrl+V 粘贴包含二维码的截图。" },
      { title: "自动解析", desc: "图片导入后，工具会自动在本地识别二维码内容，并显示在右侧面板。" },
      { title: "批量处理", desc: "支持同时上传多张二维码图片，在底部的相册胶卷栏点击切换即可查看不同图片的解析结果。" },
      { title: "查看与复制", desc: "解析成功后，工具会对内容进行智能分类（如链接、文本等），点击一键复制即可使用。" }
    ],
    whatIs: '功能特性',
    whatIsDesc1: '本工具不仅支持常规的二维码内容提取，还针对现代浏览器的本地处理能力做了深度优化：',
    whatIsDesc2: '主要优势包括：',
    features: [
      { title: "多格式与剪贴板支持", desc: "支持 PNG、JPG、WebP 格式图片，同时支持直接通过快捷键粘贴截图进行快速识别。" },
      { title: "智能内容分类", desc: "自动识别二维码的内容类型（如 URL 链接、WiFi 凭据、联系人名片等），提供更友好的展示效果。" },
      { title: "本地历史记录", desc: "自动在浏览器本地保存您最近解析成功的记录，方便随时回顾，刷新页面不会丢失。" }
    ]
  }
}
