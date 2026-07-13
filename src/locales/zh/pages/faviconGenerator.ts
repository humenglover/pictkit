export default {
  title: 'Favicon 生成器',
  desc: '上传图片快速生成多尺寸的 Favicon 图标，支持 ICO、PNG、SVG 格式导出。',
  upload: {
    title: '上传图片',
    desc: '支持 PNG、JPG、SVG 格式',
    replace: '点击或拖拽替换图片',
    or: '或',
    reselect: '重新选择图片'
  },
  settings: {
    title: '图标设置',
    fgColor: '前景色',
    bgColor: '背景色',
    shape: '图标形状',
    shapeSquare: '方形',
    shapeRounded: '圆角',
    shapeCircle: '圆形',
    padding: '内边距',
    type: '图标类型',
    imageFit: '图像适配',
    textGen: '文字生成',
    bgEffect: '背景效果',
    border: '边框设置',
    borderColor: '边框颜色',
    borderWidth: '边框宽度',
    advanced: '高级设置',
    generate: '生成 Favicon',
    reset: '重置设置',
    urlInput: '输入网址',
    urlPlaceholder: '输入网站地址，自动获取网站图标',
    fetch: '获取图标',
    fetching: '获取中...',
    livePreview: '实时预览',
    livePreviewDesc: 'Real-time Preview'
  },
  preview: {
    title: '预览',
    changeBg: '切换背景',
    multiSize: '多尺寸预览'
  },
  download: {
    title: '下载',
    desc: '选择需要下载的格式',
    all: '下载所有格式'
  },
  empty: {
    title: '开始生成 Favicon',
    desc: '拖拽您的 Logo 到这里，一键生成适配所有设备的网站图标'
  },
  article: {
    introTitle: '工具说明',
    introDesc: '纯本地生成网站图标，图片不会上传到任何服务器，100% 保护您的设计资产隐私。',
    badges: ['完全本地处理', '多尺寸适配', '一键生成 ICO', '隐私安全'],
    principle: '纯本地生成，保护隐私',
    howToUse: '常见问题 (FAQ)',
    steps: [
      { title: '原图会被修改或上传吗？', desc: '绝对不会。所有的图片缩放、裁剪和格式转换全都在您的浏览器内存中进行，我们不会保存您的原图。即使断网也能照常使用。' },
      { title: '为什么需要生成那么多尺寸？', desc: '现在的设备种类太多了！除了传统的浏览器标签页 (16x16, 32x32)，iOS 的桌面快捷方式 (180x180)，Android 桌面 (192x192, 512x512) 都需要不同尺寸的图标才能保持清晰。本工具会一次性帮你全部搞定。' },
      { title: '下载的 ICO 文件有什么用？', desc: '虽然现代浏览器都支持 PNG，但 .ico 格式由于历史原因，仍然是兼容性最好的方案。我们的生成器会将多个尺寸 (如 16x16, 32x32, 64x64) 完美打包进一个 .ico 文件中。' },
      { title: '非正方形的图片怎么处理？', desc: '不用担心，我们会自动居中您的图片。您可以自由调整“内边距” (Padding) 以及“背景形状”，我们会智能处理透明度或填充颜色，确保图标不会被压扁或拉伸。' }
    ],
    whatIs: '使用场景',
    whatIsDesc1: '为您的网站、个人博客、或 Web App 添加品牌标识。',
    whatIsDesc2: '标准规范要求提供多种尺寸以适应不同设备。本工具会自动生成所有必要的主流尺寸，并提供部署代码。',
    features: [
      { title: '全平台适配', desc: '一次生成涵盖桌面浏览器、iOS 和 Android 设备需要的所有图标尺寸。' },
      { title: '透明背景保留', desc: '上传 PNG 原图，生成的所有图标都会完美保留其透明通道。' },
      { title: '原生 ICO 打包', desc: '直接在前端内存中构建 ICO 二进制文件，保留多分辨率图层，兼容老旧浏览器。' },
      { title: '代码片段生成', desc: '下载的压缩包内附带标准的 HTML 引入代码，复制粘贴即可完成网站配置。' }
    ]
  }
}
