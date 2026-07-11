export default {
  title: '删除元数据',
  desc: '一键清除照片中的 GPS 定位、设备型号等敏感隐私数据，确保分享安全。',
  uploadHint: '拖拽多张图片到此处',
  uploadDesc: '或点击选择文件',
  processAll: '清除所有元数据',
  downloadZip: '打包下载 (ZIP)',
  download: '下载',
  originalSize: '原大小',
  newSize: '新大小',
  statusPending: '待处理',
  statusDone: '已清理',
  noExif: '无敏感数据',
  hasExif: '含元数据',
  fileList: '文件列表',
  selectFileHint: '请在左侧选择文件以查看详细元数据',
  originalData: '原始元数据',
  cleared: '已完全清除',
  safeToShare: '文件现在可以安全分享',
  processing: '处理中...',
  clearAll: '清空列表',
  article: {
    introTitle: "工具简介",
    introDesc: "一键抹除图片中的隐私数据的在线安全工具。它可以彻底删除照片中隐藏的 GPS 坐标、手机型号、拍摄时间等 EXIF 元数据，保护您的隐私安全。",
    badges: ["隐私保护", "批量处理", "无损画质"],
    principle: "工具在浏览器本地读取图片文件，利用图像处理算法剥离包含元数据（如 EXIF, XMP, IPTC）的文件头结构，然后重写为一个纯净的图像文件。因为不涉及图像像素的重新编码，所以画质不会有任何损失。",
    howToUse: "如何使用",
    steps: [
      { title: "批量上传", desc: "选中多张需要处理的照片，拖拽或点击上传到处理区域。" },
      { title: "安全扫描", desc: "工具会立刻扫描哪些图片包含敏感元数据，并在列表中通过图标提示（红色代表含数据，绿色代表安全）。" },
      { title: "一键清除", desc: "点击“清除所有元数据”按钮，工具将瞬间擦除所有隐私数据。" },
      { title: "保存图片", desc: "处理完成后，你可以单张下载纯净版图片，或点击“打包下载 (ZIP)”一键保存所有结果。" }
    ],
    whatIs: "为什么要删除元数据？",
    whatIsDesc1: "当我们用手机拍下一张照片时，手机会自动把拍摄时间、地点（精确到经纬度）、设备型号记录在照片文件中，这些信息统称为 EXIF 元数据。",
    whatIsDesc2: "在社交网络、论坛或给陌生人发送原图时：",
    features: [
      { title: "防范隐私泄露", desc: "任何人都可以通过原图读取到你家或公司的具体地理位置，删除元数据可以彻底切断这种可能。" },
      { title: "减小文件体积", desc: "某些单反相机生成的元数据或缩略图占据了不小的体积，删除它们能轻微缩减文件大小。" }
    ]
  }
}
