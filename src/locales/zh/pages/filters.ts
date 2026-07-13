export default {
  title: "图片滤镜",
  brightness: "亮度",
  contrast: "对比度",
  saturation: "饱和度",
  hue: "色相旋转",
  temperature: "色温",
  exposure: "曝光度",
  vignette: "暗角",
  blur: "模糊",
  noise: "噪点",
  sharpen: "锐化",
  presetNone: "原图",
  presetWarm: "暖调",
  presetCool: "冷调",
  presetBW: "黑白",
  presetVintage: "复古",
  presetFilm: "胶片",
  presets: "预设滤镜",
  filters: "添加滤镜",
  activeFilters: "已启用 ({{count}})",
  remove: "移除",
  paramValue: "值",
  paramAmount: "强度",
  paramRadius: "半径",
  filtered: "滤镜后",
  help: "使用帮助",
  empty: {
    title: '图片滤镜',
    desc: '拖拽您的图片到这里，自由组合多层滤镜与特效'
  },
  article: {
    introTitle: '工具说明',
    introDesc: '纯本地浏览器端处理，您的图片绝不会被上传至任何服务器，100% 保护隐私。支持 10+ 种专业级调色滤镜自由叠加。',
    badges: ['完全本地处理', '多层滤镜叠加', '专业级调色', '隐私安全'],
    principle: '纯本地生成，保护隐私',
    howToUse: '常见问题 (FAQ)',
    steps: [
      { title: '原图会被修改或上传吗？', desc: '绝对不会。所有的颜色调整、滤镜计算都在您的浏览器内存中通过 GPU 加速完成，我们不会保存您的原图，拔掉网线也能用。' },
      { title: '什么是滤镜叠加？', desc: '与手机自带的“傻瓜式”滤镜不同，你可以像 Photoshop 的图层一样，叠加【亮度】+【模糊】+【暗角】。并且可以自由开关每一层，实时查看效果。' },
      { title: '预设滤镜可以修改吗？', desc: '当然可以！点击任何一个“预设风格”（如复古、胶片），它实际上是自动帮你添加了几层对应的基础滤镜。你可以点开这些滤镜，微调具体数值，甚至继续增加噪点。' },
      { title: '可以同时处理多张图片吗？', desc: '可以！您可以一次性上传多张图片，调整好一整套滤镜组合后，点击“下载所有”即可批量导出整个压缩包，非常适合风格统一的组图。' }
    ],
    whatIs: '使用场景',
    whatIsDesc1: '为摄影作品、商品展示图进行批量调色，统一视觉风格。',
    whatIsDesc2: '或者用于制作一些带有特殊质感（如复古胶片、模糊背景）的素材图。',
    features: [
      { title: '10 种基础核心滤镜', desc: '涵盖亮度、对比度、饱和度、色温、暗角、噪点等，自由度极高。' },
      { title: 'GPU 实时加速', desc: '利用 Canvas 像素级计算，滑动参数实时预览，无需等待渲染加载。' },
      { title: '支持格式广泛', desc: '支持导入 PNG, JPG, WebP 甚至剪贴板截图，并保留透明度（如果存在）。' },
      { title: '一键批处理', desc: '调整好效果后一键全自动处理列表内的所有图片并打包下载。' }
    ]
  }
}
