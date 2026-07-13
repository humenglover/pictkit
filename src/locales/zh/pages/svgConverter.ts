export default {
  title: 'SVG 编辑器',
  upload: '上传',
  url: 'URL',
  library: '图标库',
  empty: {
    welcome: '欢迎使用 SVG 编辑器',
    desc: '拖拽 SVG 文件到页面，或点击"上传/图标库"，也可 Ctrl/Cmd+V 粘贴代码',
    startFromExample: '先从示例图标开始',
    startFromExampleDesc: '可先点击下方图标，也可以上传你自己的 SVG。',
    keyboardHint: '快捷键: Ctrl + 滚轮缩放 | Ctrl+± 放大缩小 | Ctrl+0 重置'
  },
  toolbar: {
    undo: '撤销',
    redo: '重做',
    zoomIn: '放大',
    zoomOut: '缩小',
    fit: '适应屏幕',
    reset: '重置缩放',
    canvasBg: '画布背景',
    preview: '预览',
    split: '分屏',
    code: '代码'
  },
  transform: {
    title: '变换',
    rotate: '旋转',
    flip: '翻转',
    flipH: '水平',
    flipV: '垂直',
    scale: '缩放',
    width: '宽度',
    height: '高度',
    apply: '应用'
  },
  optimize: {
    title: '优化',
    original: '原始',
    current: '当前',
    mode: '模式',
    modeOptimize: '常规优化',
    modeMinify: '深度压缩',
    modeSafe: '常规优化',
    modeAggressive: '深度压缩',
    btnOptimize: '优化',
    preset: '预设',
    savePreset: '保存预设',
    copySvg: '复制 SVG',
    copyOptimized: '复制优化后',
    copyOriginal: '恢复原始',
    optimizeSuccess: '优化成功！减少了 {{bytes}} 字节 ({{percent}}%)',
    alreadyOptimized: '已经很优化了！',
    optimizeFailed: '优化失败',
    restored: '已恢复原始代码',
    copied: '已复制'
  },
  export: {
    title: '导出',
    preset: '预设',
    presetName: '预设名称',
    savePreset: '保存预设',
    exportPng: '导出 PNG',
    multiplier: '倍数',
    background: '背景色',
    bgTransparent: '透明',
    bgWhite: '纯白',
    bgBlack: '纯黑',
    btnExportPng: '导出 PNG',
    dataUri: 'Data URI',
    copyDataUri: '复制 Data URI',
    reactComp: 'React Component',
    copyReactComp: '复制 React 代码',
    downloadSvg: '下载 SVG',
    downloading: '已开始下载',
    exported: '已导出 PNG'
  },
  code: {
    title: 'SVG 源码',
    copy: '复制',
    synced: '已同步',
    copied: '已复制'
  },
  libraryModal: {
    title: '图标库',
    search: '搜索图标...',
    results: '{{count}} 个结果',
    loadMore: '向下加载更多',
    moreIcons: '更多图标'
  },
  urlModal: {
    title: '加载远程 SVG',
    desc: '请输入远程公开 SVG 文件的直链 URL 进行即刻加载解析。',
    placeholder: 'https://example.com/icon.svg',
    cancel: '取消',
    load: '立即加载',
    loadSuccess: 'SVG 加载成功'
  },
  article: {
    introTitle: 'SVG 高级编辑器指南',
    introDesc: '直接把 SVG 代码粘贴进来，或者拖拽文件。实时查看效果、一键极致压缩、颜色调整和 PNG 导出。',
    principle: '纯本地渲染：工具基于浏览器原生 SVG 解析引擎，将代码和可视化操作双向绑定。您的所有编辑和压缩过程 100% 在本地完成，不上传服务器，代码绝不泄露。',
    howToUse: '使用说明',
    whatIs: '常见问题 (FAQ)',
    whatIsDesc1: '不知道怎么用最方便？看看这些技巧：',
    whatIsDesc2: '',
    badges: ['双向绑定', '极致压缩', 'PNG高清导出', '100%本地处理'],
    steps: [
      { title: '步骤 1. 导入图形', desc: '你可以直接按 Ctrl+V 粘贴代码，点击 URL 抓取在线图标，或者从“图标库”里随便挑一个。' },
      { title: '步骤 2. 自由编辑代码', desc: '左侧面板是全功能的代码编辑器。你随意修改里面的颜色、线条，右侧都会瞬间反映出最新效果。' },
      { title: '步骤 3. 一键压缩优化', desc: '做好的图标太大了？去右侧点击“优化”，工具能一键帮你删掉无用标签，把体积降到最小！' },
      { title: '步骤 4. 导出交付', desc: '不管你是想要最终的压缩 SVG，还是想导出成纯黑纯白的 PNG 给开发，都能在右下角一键搞定。' },
    ],
    features: [
      { title: '有什么快捷键可以用吗？', desc: '我们支持了原生设计软件的快捷操作：\n- 按住 Ctrl + 鼠标滚轮：自由缩放画布\n- 按 Ctrl + 加号/减号：精准放大缩小\n- 按 Ctrl + 0：一键重置到 150% 缩放比例' },
      { title: '代码和画布是同步的吗？', desc: '绝对同步！无论你在右侧点击“旋转 90 度”、“水平翻转”，左侧的代码都会自动计算出最新的 path 数据。' },
      { title: '为什么有时压缩比例那么高？', desc: '很多设计软件（比如 Illustrator、Figma）导出的 SVG 里塞满了大量无用的元数据、冗长的浮点数和空的图层组。我们的“常规优化”和“深度压缩”引擎会把它们全部刮掉，只留纯净的路径本身。' }
    ],
  },
  mobile: {
    canvas: '预览',
    transform: '变换',
    optimize: '优化',
    export: '导出'
  }
}
