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
  
  article: {
    introTitle: "工具说明",
    introDesc: "调色板生成器是一个强大的色彩设计与分析工具。它可以自动从图片中提取主色调，或基于您选择的基础色，智能生成符合设计规范的专业色彩组合，广泛应用于UI设计、品牌视觉与前端开发。",
    badges: ["智能提取", "无障碍检测"],
    principle: "本工具基于 HSL 色彩空间进行计算。相似色是在色相环上增减30°的颜色，互补色是相差180°的颜色。WCAG对比度计算则是依据相对亮度(Relative Luminance)公式，要求正常文本达到 4.5:1 的对比度。",
    howToUse: "使用指南",
    steps: [
      { title: "提取图片色彩", desc: "上传一张图片，工具会自动聚类并提取图片中的主色调和辅助色。" },
      { title: "指定基础色", desc: "在侧边栏手动输入一个 HEX 色值作为当前的基础参考色。" },
      { title: "获取搭配方案", desc: "右侧将自动计算该颜色的互补色、相似色等和谐方案，并生成 Tailwind 色阶。" },
      { title: "无障碍检查", desc: "使用对比度检查器(WCAG)验证颜色在不同背景下的可读性，确保设计规范。" }
    ],
    whatIs: "核心功能说明",
    whatIsDesc1: "色彩在设计中起着至关重要的作用。合理的色彩搭配不仅能提升视觉美感，还能引导用户的注意力。",
    whatIsDesc2: "本工具集成了以下核心功能：",
    features: [
      { title: "智能图片主色提取", desc: "利用聚类算法快速提取图片的主色卡。" },
      { title: "精确色彩空间转换", desc: "支持 HEX、RGB、HSL、HSV、OKLCH、CMYK 等主流格式转换。" },
      { title: "色盲视觉模拟", desc: "运用色彩矩阵过滤，在开发阶段即可兼顾不同色觉障碍人群的用户体验。" }
    ]
  }
}
