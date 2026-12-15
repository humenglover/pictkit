export default {
  title: "Image Compression",
  // Info bar
  info: "Image Info",

  // Compression modes
  compressionMode: "Mode",
  modeBalanced: "Balanced",
  modeBalancedDesc: "Balance quality and size",
  modeQuality: "Custom",
  modeQualityDesc: "Adjust quality slider",
  modeHigh: "High",
  modeHighDesc: "Light compression",
  modeMax: "Smallest",
  modeMaxDesc: "Maximum compression",
  modeLossless: "Lossless",
  modeLosslessDesc: "Preserve pixels",
  modeLosslessNote: "Outputs PNG and strips EXIF metadata.",
  modeTarget: "Target KB",
  modeTargetDesc: "Compress to target size",

  // Output format
  outputFormat: "Format",
  formatAuto: "Auto",
  formatWebP: "WebP",
  formatJPEG: "JPEG",
  formatPNG: "PNG",
  formatAVIF: "AVIF",

  // Target size
  targetSizeLabel: "Target Size",

  // Resize while compressing
  resizeWhileCompressing: "Resize",

  // Results
  original: "Original",
  compressed: "Compressed",
  result: "Result",
  saving: "Saved",

  // Actions
  download: "Download",
  downloadAll: "Download All",
  clear: "Clear",
  reset: "Reset",

  // Upload area
  uploadHint: "JPG · PNG · WebP · Up to 50 images",
  dropHere: "Select or drop images",
  images: "files",
  compressing: "Compressing…",
  processing: "Processing…",
  failed: "Compression Failed",

  // ImageCompareViewer
  selected: "Selected",
  compare: "Compare",
  imageDetails: "Image Details",
  zoomOut: "Zoom Out",
  zoomIn: "Zoom In",
  fit: "Fit",
  fullscreen: "Fullscreen",
  exitFullscreen: "Exit Fullscreen",
  fileName: "File Name",
  fileType: "File Type",
  dimensions: "Dimensions",
  size: "Size",
  exifData: "EXIF Data",
  cameraModel: "Camera Model",
  focalLength: "Focal Length",
  aperture: "Aperture",
  exposureTime: "Exposure Time",
  iso: "ISO",
  dateTaken: "Date Taken",
  exifNotice: "Original metadata removed after Canvas re-encoding",
  notAvailable: "N/A",
  unknown: "Unknown",
  uploadToPreview: "Upload an image to preview",
  help: "Help",
  article: {
    introTitle: "Online Image Compressor — Batch Shrink Photos Locally",
    introDesc: "Compress up to 50 JPG, PNG, WebP, or AVIF images directly in your browser with ZIP export. Choose from Balanced, Custom Quality, High, Smallest, Lossless, or Target KB modes for web performance, form upload limits (100KB / 200KB), and e-commerce assets.",
    principle: "All encoding runs locally on your device using OffscreenCanvas and dedicated Web Workers. No files are ever uploaded, and compression works even offline.",
    howToUse: "How to Use",
    whatIs: "FAQ",
    whatIsDesc1: "",
    whatIsDesc2: "",
    badges: ["Batch up to 50", "Target KB Mode", "WebP & AVIF", "100% Local"],
    steps: [
      { title: "Add images", desc: "Click the upload area, drag & drop files, or press Ctrl/Cmd+V to paste screenshots. Up to 50 JPG, PNG, or WebP files at once." },
      { title: "Pick mode & format", desc: "Use Balanced (70%) for 60–80% smaller files with minimal visual change, or Target KB to hit strict upload caps like 100KB or 200KB. WebP gives the best size-to-quality ratio for the web." },
      { title: "Compare & export", desc: "Drag the divider or double-click to inspect at 200% zoom, then download the single file or export the entire batch as a ZIP." },
    ],
    features: [
      { title: "When should I use each compression mode?", desc: "Balanced (70%) fits most web images. Custom lets you fine-tune quality from 1% to 100%. High (92%) preserves fine gradients and text. Smallest prioritizes minimum bytes. Lossless outputs PNG without lossy re-encoding while stripping EXIF overhead. Target KB uses binary search (and gentle downscaling if needed) to reliably meet strict file-size caps." },
      { title: "Which output format should I choose?", desc: "Choose WebP for websites and apps—it is typically 25–35% smaller than JPEG at matching quality and supports alpha transparency. Pick JPEG for universal compatibility (transparent PNGs are cleanly composited onto white, never black). Use PNG for sharp UI icons, or AVIF for smallest size (automatically falls back to WebP if unsupported)." },
      { title: "Why does resizing while compressing save much more space?", desc: "Phone photos are often 4000×3000 px even when displayed at 1200 px wide. Scaling down dimensions before encoding removes unnecessary pixels and often cuts file size by another 50%+ without blocky artifacts." },
      { title: "Are my original files modified or uploaded?", desc: "Never. PictKit reads files in browser memory and saves newly encoded downloads—your originals stay untouched on your device." },
    ],
  },
}
