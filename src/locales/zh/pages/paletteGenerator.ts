export default {
  title: '调色板生成器',
  description: '提取图片色彩，生成专业级设计调色板',
  imagePick: '提取图片色板',
  uploadHint: '拖拽图片到此处，或点击上传',
  uploadDesc: '支持提取最多12种主要颜色',
  clickToReselect: '点击或拖拽重新上传',
  imagePalette: '提取的调色板',
  imagePaletteDesc: '自动分析图片主色调',
  colorCount: '提取数量',
  currentColor: '当前基础色',
  harmonies: '颜色和谐',
  variations: '颜色变体',
  conversion: '颜色转换',
  contrastChecker: '对比度检查器',
  colorBlindness: '色盲模拟器',
  
  harmoniesList: {
    analogous: '相似色',
    complementary: '互补色',
    splitComplementary: '分割互补色',
    triadic: '三色',
    tetradic: '四色',
    square: '方形',
  },
  export: '导出',
  exportSuccess: '复制成功',
  
  variationsList: {
    tailwind: 'Tailwind 调色板',
    shades: '暗色调',
    tints: '明色调',
  },
  
  contrast: {
    whiteBg: '白色背景',
    blackBg: '黑色背景',
    smallText: '小文本',
    largeText: '大文本',
    uiElement: 'UI元素',
    ratio: '对比度',
    pass: '通过',
    fail: '失败',
    normalTextOnWhite: '白底正常文本对比度',
    normalTextOnBlack: '黑底正常文本对比度'
  },
  
  blindness: {
    protanopia: '红色盲',
    deuteranopia: '绿色盲',
    tritanopia: '蓝色盲',
    achromatopsia: '全色盲',
  },
  
  exportConfig: {
    title: '导出调色板',
    copyCSS: '复制 CSS 变量',
    copyTailwind: '复制 Tailwind 配置',
    copyJson: '复制 JSON',
    downloadPalette: '下载色卡图片'
  },
  
  empty: {
    title: '调色板生成器',
    desc: '拖拽您的图片到这里，自动提取并生成专业级设计调色板'
  },
  
  article: {
    introTitle: "工具说明",
    introDesc: "100% 纯本地处理的专业级调色板生成与分析工具。支持从图片中自动提取主色调，并基于基础色智能生成符合设计规范的专业色彩组合，包含对比度无障碍检查与色盲模拟。",
    badges: ["完全本地处理", "智能聚类提取", "无障碍检测", "Tailwind导出"],
    principle: "纯本地生成，保护隐私",
    howToUse: "常见问题 (FAQ)",
    steps: [
      { title: "上传的图片会被保存吗？", desc: "绝对不会。图片的色彩聚类提取算法完全在您的浏览器内存中执行，没有服务器参与，断网也能正常使用，100% 保护隐私。" },
      { title: "这个工具能帮我做什么？", desc: "如果您在网上看到一张色彩氛围很棒的插画或摄影图，只需把它拖拽进来，工具就能立刻为您拆解出它所使用的主色调，方便您在自己的设计中复用这套配色。" },
      { title: "什么是 WCAG 对比度？", desc: "WCAG 定义了文字与背景的最小对比度标准。为了保证普通人群和视力障碍人群的良好阅读体验，正常文字的对比度需达到至少 4.5:1。我们在右侧面板为您提供了一键对比度检查器。" },
      { title: "生成的配色可以直接用在代码里吗？", desc: "可以！您可以直接导出为 Tailwind CSS 配置格式，或者一键复制相关的 CSS 变量，直接粘贴到前端项目中。" }
    ],
    whatIs: "参数说明",
    whatIsDesc1: "当你上传图片后，可以使用滑块来调节需要提取的主色调数量（5-12种）。点击任何提取出的色块，工具都会将其设为基础色。",
    whatIsDesc2: "在右侧的结果面板中，我们会为你推导出该基础色的相似色、互补色，并自动生成完整的亮色/暗色调阶梯。",
    features: [
      { title: "智能图片主色提取", desc: "利用聚类算法快速、精准地提取图片的核心色系。" },
      { title: "一键衍生色阶", desc: "只要一个基础色，瞬间为您补齐 Tailwind 的 10 个层级色阶。" },
      { title: "色盲视觉模拟", desc: "支持红色盲、绿色盲、蓝色盲和全色盲模拟，在设计阶段兼顾所有用户体验。" },
      { title: "无障碍对比度检查", desc: "实时计算在黑白背景下作为 UI 元素、小号文字、大号文字时的可用性得分。" }
    ]
  }
}
