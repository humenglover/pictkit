import {
  Minimize2, Maximize2, Scissors,
  Droplets, SlidersHorizontal, Palette, Pipette,
  QrCode, ScanLine, FileImage, Image, Layers, SquareDashed,
  GitCompare, PenLine, Monitor,
  Grid3X3, SplitSquareHorizontal, Shield,
} from "lucide-react"

export const ALL_TOOLS = [
  { toolKey: "compressImage", path: "/compress-image", Icon: Minimize2, group: "basicOps", tags: ["compress", "jpg", "png", "webp", "size", "reduce", "压缩", "缩小", "体积", "瘦身", "yashuo", "suoxiao", "tiji"] },
  { toolKey: "resizeImage", path: "/resize-image", Icon: Maximize2, group: "basicOps", tags: ["resize", "scale", "width", "height", "dimension", "尺寸", "大小", "Zoom", "改变大小", "chicun", "daxiao", "suofang"] },
  { toolKey: "transformImage", path: "/transform-image", Icon: Scissors, group: "basicOps", tags: ["crop", "rotate", "flip", "canvas", "transform", "trim", "裁剪", "旋转", "翻转", "剪裁", "caijian", "xuanzhuan", "fanzhuan"] },
  { toolKey: "blurImage", path: "/blur-image", Icon: Droplets, group: "filterAdjust", tags: ["blur", "gaussian", "mosaic", "motion", "模糊", "Mosaic", "高斯模糊", "打码", "mohu", "masaike", "dama"] },
  { toolKey: "adjustImage", path: "/color-adjust", Icon: SlidersHorizontal, group: "filterAdjust", tags: ["color", "adjust", "brightness", "contrast", "saturation", "hue", "调色", "亮度", "对比度", "饱和度", "tiaose", "liangdu", "duibidu"] },
  { toolKey: "colorPicker", path: "/color-picker", Icon: Pipette, group: "filterAdjust", tags: ["color", "picker", "hex", "rgb", "eyedropper", "取色", "吸管", "颜色", "色彩", "quse", "xiguan", "yanse", "secai"] },
  { toolKey: "paletteGenerator", path: "/palette-generator", Icon: Palette, group: "filterAdjust", tags: ["palette", "color", "extract", "css", "tailwind", "色板", "配色", "提取", "主色调", "seban", "peise", "tiqu", "zhusediao"] },
  { toolKey: "addWatermark", path: "/watermark", Icon: PenLine, group: "markInfo", tags: ["watermark", "text", "stamp", "logo", "水印", "Text", "印章", "防盗", "shuiyin", "wenzhi", "fangdao"] },
  { toolKey: "annotateImage", path: "/annotate-image", Icon: PenLine, group: "markInfo", tags: ["annotate", "arrow", "text", "mark", "draw", "批注", "Arrow", "Brush", "标注", "涂鸦", "pizhu", "jiantou", "huabi", "biaozhu"] },
  { toolKey: "imageCompare", path: "/image-compare", Icon: GitCompare, group: "markInfo", tags: ["compare", "before", "after", "slider", "diff", "对比", "比较", "差异", "找茬", "duibi", "bijiao", "chayi", "zhaocha"] },
  { toolKey: "exifViewer", path: "/exif-viewer", Icon: Monitor, group: "markInfo", tags: ["exif", "metadata", "camera", "gps", "lens", "查看", "Info", "参数", "属性", "chakan", "xinxi", "canshu", "shuxing"] },
  { toolKey: "removeMetadata", path: "/remove-metadata", Icon: Shield, group: "markInfo", tags: ["metadata", "exif", "gps", "privacy", "strip", "清除", "隐私", "元数据", "位置", "安全", "qingchu", "yinsi", "weizhi"] },
  { toolKey: "roundedBorder", path: "/rounded-border", Icon: SquareDashed, group: "basicOps", tags: ["round", "corner", "border", "frame", "radius", "Border Radius", "Border", "倒角", "yuanjiao", "biankuang"] },
  { toolKey: "collageMaker", path: "/collage-maker", Icon: Grid3X3, group: "combineConvert", tags: ["collage", "grid", "layout", "merge", "拼图", "拼接", "网格", "长图", "pintu", "pinjie", "wangge", "changtu"] },
  { toolKey: "splitImage", path: "/split-image", Icon: SplitSquareHorizontal, group: "combineConvert", tags: ["split", "cut", "tile", "grid", "divide", "分割", "切图", "九宫格", "切块", "fenge", "qietu", "jiugongge", "qiekuai"] },
  { toolKey: "qrGenerator", path: "/qr-generator", Icon: QrCode, group: "combineConvert", tags: ["qr", "qrcode", "generate", "logo", "svg", "二维码", "生成", "扫码", "erweima", "shengcheng", "saoma"] },
  { toolKey: "qrDecoder", path: "/qr-decoder", Icon: ScanLine, group: "combineConvert", tags: ["qr", "decode", "scan", "read", "barcode", "二维码", "解码", "识别", "解析", "条形码", "jiema", "shibie", "jiexi"] },
  { toolKey: "svgConverter", path: "/svg-converter", Icon: FileImage, group: "combineConvert", tags: ["svg", "convert", "vector", "png", "webp", "矢量", "转换", "转码", "shiliao", "zhuanhuan", "zhuanma"] },
  { toolKey: "faviconGenerator", path: "/favicon-generator", Icon: Image, group: "combineConvert", tags: ["favicon", "ico", "icon", "html", "图标", "网站", "生成", "tubiao", "wangzhan", "shengcheng"] },
]
