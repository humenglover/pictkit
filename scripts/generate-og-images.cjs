/**
 * Generates PNG OG images for each tool page in each language.
 *
 * Each image is a 1200x630 PNG with the tool title centered.
 * Output is written to public/seo/{lang}/{seoKey}.png
 */

const fs = require("fs")
const path = require("path")
const sharp = require("sharp")

const seoData = {
  zh: {
    home: { title: "PictKit - 免费在线图片处理工具" },
    compressImage: { title: "图片压缩工具" },
    resizeImage: { title: "图片缩放工具" },
    transformImage: { title: "图片变换工具" },
    convertImage: { title: "格式转换工具" },
    imageFilters: { title: "图片滤镜工具" },
    blurImage: { title: "图片模糊工具" },
    adjustImage: { title: "亮度对比度调整" },
    addWatermark: { title: "添加水印工具" },
    removeMetadata: { title: "删除元数据工具" },
    exifViewer: { title: "EXIF 查看器" },
    colorPicker: { title: "颜色提取工具" },
    paletteGenerator: { title: "调色板生成器" },
    imageCompare: { title: "图片对比工具" },
    memeGenerator: { title: "表情包制作工具" },
    annotateImage: { title: "图片标注工具" },
    screenshotEditor: { title: "截图编辑工具" },
    qrGenerator: { title: "二维码生成器" },
    qrDecoder: { title: "二维码解析器" },
    svgConverter: { title: "SVG 转换工具" },
    faviconGenerator: { title: "Favicon 生成器" },
    roundedImage: { title: "圆角图片工具" },
    addBorder: { title: "添加边框工具" },
    photoFrame: { title: "相框工具" },
    collageMaker: { title: "照片拼图工具" },
    splitImage: { title: "图片切割工具" },
    mergeImages: { title: "图片合并工具" },
    manual: { title: "使用指南" },
    privacy: { title: "隐私政策" },
    terms: { title: "服务条款" },
    about: { title: "关于我们" },
  },
  en: {
    home: { title: "PictKit - Free Online Image Editor" },
    compressImage: { title: "Compress Image" },
    resizeImage: { title: "Resize Image" },
    transformImage: { title: "Transform Image" },
    convertImage: { title: "Convert Image Format" },
    imageFilters: { title: "Image Filters" },
    blurImage: { title: "Blur Image" },
    adjustImage: { title: "Adjust Brightness & Contrast" },
    addWatermark: { title: "Add Watermark" },
    removeMetadata: { title: "Remove Metadata" },
    exifViewer: { title: "EXIF Viewer" },
    colorPicker: { title: "Color Picker" },
    paletteGenerator: { title: "Palette Generator" },
    imageCompare: { title: "Image Compare" },
    memeGenerator: { title: "Meme Generator" },
    annotateImage: { title: "Image Annotator" },
    screenshotEditor: { title: "Screenshot Editor" },
    qrGenerator: { title: "QR Code Generator" },
    qrDecoder: { title: "QR Code Decoder" },
    svgConverter: { title: "SVG Converter" },
    faviconGenerator: { title: "Favicon Generator" },
    roundedImage: { title: "Round Corners" },
    addBorder: { title: "Add Border" },
    photoFrame: { title: "Photo Frame" },
    collageMaker: { title: "Collage Maker" },
    splitImage: { title: "Split Image" },
    mergeImages: { title: "Merge Images" },
    manual: { title: "User Guide" },
    privacy: { title: "Privacy Policy" },
    terms: { title: "Terms of Service" },
    about: { title: "About" },
  },
}

function makeSVG(title, subtitle, lang) {
  const isZh = lang === "zh"
  const brandName = isZh ? "PictKit" : "PictKit"
  const tagline = isZh ? "免费在线图片处理工具" : "Free Online PictKit"

  return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">' +
  '<defs>' +
  '<linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">' +
  '<stop offset="0%" style="stop-color:#1e3a5f;stop-opacity:1" />' +
  '<stop offset="100%" style="stop-color:#3b82f6;stop-opacity:1" />' +
  '</linearGradient>' +
  '<linearGradient id="accent" x1="0%" y1="0%" x2="100%" y2="0%">' +
  '<stop offset="0%" style="stop-color:#60a5fa;stop-opacity:1" />' +
  '<stop offset="100%" style="stop-color:#a78bfa;stop-opacity:1" />' +
  '</linearGradient>' +
  '</defs>' +
  '<rect width="1200" height="630" fill="url(#bg)" />' +
  '<text x="600" y="80" text-anchor="middle" fill="white" opacity="0.5" font-family="system-ui, sans-serif" font-size="24" font-weight="600">' + brandName + '</text>' +
  '<text x="600" y="280" text-anchor="middle" fill="white" font-family="system-ui, sans-serif" font-size="56" font-weight="800" letter-spacing="-1">' + title.replace(/&/g, '&amp;') + '</text>' +
  '<rect x="500" y="310" width="200" height="4" rx="2" fill="url(#accent)" />' +
  '<text x="600" y="370" text-anchor="middle" fill="white" opacity="0.7" font-family="system-ui, sans-serif" font-size="28" font-weight="400">' + (subtitle || tagline) + '</text>' +
  '<text x="600" y="560" text-anchor="middle" fill="white" opacity="0.3" font-family="system-ui, sans-serif" font-size="18">' + (isZh ? "浏览器本地处理 · 完全免费 · 无需上传" : "Browser-Based · 100% Free · No Upload") + '</text>' +
  '</svg>'
}

async function generateAll() {
  const outputDir = path.resolve(__dirname, "..", "public", "seo")
  let count = 0

  for (const lang of Object.keys(seoData)) {
    const langDir = path.join(outputDir, lang)
    if (!fs.existsSync(langDir)) {
      fs.mkdirSync(langDir, { recursive: true })
    }

    for (const [key, data] of Object.entries(seoData[lang])) {
      const subtitle = lang === "zh" ? "浏览器本地处理 · 完全免费" : "Browser-Based · 100% Free"
      const svg = makeSVG(data.title, subtitle, lang)
      const png = await sharp(Buffer.from(svg)).png().toBuffer()
      const filePath = path.join(langDir, key + ".png")
      fs.writeFileSync(filePath, png)
      count++
    }
  }

  console.log("✓ OG images generated: " + count + " files -> " + outputDir + "/")
}

generateAll()
