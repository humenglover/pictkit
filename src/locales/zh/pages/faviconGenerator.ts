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
  article: {
    introTitle: '工具说明',
    introDesc: 'Favicon 生成器是一款能够帮助您快速生成网站图标的纯本地工具。只需上传您的 Logo 图片，即可一键生成适配各种浏览器和设备的 Favicon 文件。',
    badges: ['完全本地处理', '多尺寸适配', '一键生成 ICO', '隐私安全'],
    principle: '工具通过 HTML5 Canvas 技术对上传的图片进行缩放和裁剪，在浏览器本地生成不同尺寸的 PNG 图标，并支持将多张 PNG 合并为标准的 .ico 格式文件。',
    howToUse: '使用说明',
    steps: [
      { title: '上传图片', desc: '点击上传区域或拖拽您的 Logo 图片到虚线框内，建议使用正方形、带有透明背景的 PNG 或 SVG 图片。' },
      { title: '调整设置', desc: '根据需要调整背景颜色、形状和边框。预览区会实时显示不同尺寸下图标的效果。' },
      { title: '下载导出', desc: '确认满意后，可以选择单独下载特定格式，或点击“下载所有格式”获取包含 ICO 文件的完整压缩包。' },
      { title: '部署图标', desc: '将下载的 favicon.ico 文件放置在您的网站根目录下，并在 HTML head 中添加对应的 link 标签即可生效。' }
    ],
    whatIs: '核心特性',
    whatIsDesc1: 'Favicon (Favorites Icon) 是显示在浏览器标签页、书签栏和快捷方式上的网站小图标，是网站品牌标识的重要组成部分。',
    whatIsDesc2: '标准规范要求提供多种尺寸以适应不同设备（如 PC、手机主屏幕）。本工具会自动生成 16x16 到 512x512 等所有必要的主流尺寸。',
    features: [
      { title: '全平台适配', desc: '一次生成涵盖桌面浏览器、iOS 和 Android 设备需要的所有图标尺寸。' },
      { title: '自动背景填充', desc: '对于非正方形的图片，提供自动居中、裁剪或填充颜色的处理方式，确保图标美观。' },
      { title: '原生 ICO 打包', desc: '直接在前端内存中构建 ICO 二进制文件，保留多分辨率图层，兼容老旧浏览器。' },
      { title: '代码片段生成', desc: '提供标准的 HTML 引入代码，复制粘贴即可完成网站配置。' }
    ]
  }
}
