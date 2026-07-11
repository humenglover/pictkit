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
    introTitle: '工具说明'
  },
  mobile: {
    canvas: '预览',
    transform: '变换',
    optimize: '优化',
    export: '导出'
  }
}
