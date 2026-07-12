export default {
  title: "Image Compression",
  // Info bar
  info: "Image Info",

  // Compression modes
  compressionMode: "Compression Mode",
  modeBalanced: "Balanced",
  modeBalancedDesc: "Balance quality and size",
  modeQuality: "Best Quality",
  modeQualityDesc: "Preserve maximum quality",
  modeHigh: "High Quality",
  modeHighDesc: "Slight compression, visually lossless",
  modeMax: "Maximum",
  modeMaxDesc: "Smallest file size",
  modeLossless: "Lossless",
  modeLosslessDesc: "No quality loss",
  modeLosslessNote: "PNG output — preserves pixels without adding lossy compression. Original JPEG artifacts are kept. Metadata (EXIF/ICC) will be removed.",
  modeTarget: "Target Size",
  modeTargetDesc: "Precise output size control",

  // Output format
  outputFormat: "Output Format",
  formatAuto: "Auto",
  formatWebP: "WebP",
  formatJPEG: "JPEG",
  formatPNG: "PNG",
  formatAVIF: "AVIF",

  // Target size
  targetSizeLabel: "Target Size (KB)",

  // Resize while compressing
  resizeWhileCompressing: "Resize While Compressing",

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
  uploadHint: "Supports JPG / PNG / WEBP. Drag & drop or click to upload",
  dropHere: "Drop images here",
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
    introTitle: "Image Compression Guide",
    introDesc: "Online image compression tool with multiple modes — Smart Balance, Quality Priority, Maximum Compression, and Target Size — using Canvas re-encoding for efficient compression.",
    principle: "Compression works through Canvas re-encoding. JPEG/WebP compression adjusts encoding quality parameters, reducing storage precision for high-frequency details. PNG lossless compression uses Canvas toBlob's default compression to remove redundant metadata. The Smart Balance mode automatically finds optimal parameters between quality and file size by analyzing color distribution and detail density, applying differentiated strategies across image regions. AVIF encoding can reduce file size an additional 20-30% on supported browsers. All processing happens locally in your browser — nothing is uploaded to any server.",
    howToUse: "How to Use",
    whatIs: "What is Smart Compression",
    whatIsDesc1: "Smart compression analyzes image content and automatically selects optimal encoding parameters to maximize file size reduction while maintaining visual quality.",
    whatIsDesc2: "Unlike simply lowering quality, smart compression considers color distribution, detail density, and human visual perception to apply differentiated compression strategies across different regions of the image.",
    badges: ["Smart Compression", "Local Processing", "Privacy Safe", "Batch Support"],
    steps: [
      { title: "1. Upload Image", desc: "Drag images onto the interface or click to select files. Supports JPG, PNG, WebP formats, up to 50 images. You can also press Ctrl+V to paste images from clipboard." },
      { title: "2. Choose Mode", desc: "Balanced mode finds the sweet spot between quality and size. Best Quality preserves maximum detail. Maximum mode minimizes file size. Target Size lets you set an exact output size in KB." },
      { title: "3. Select Format", desc: "WebP offers the best compression, JPEG has the widest compatibility, PNG supports transparency, AVIF produces the smallest files." },
      { title: "4. Adjust Settings", desc: "Resize output dimensions with aspect ratio lock. Enable 'Prevent Upscaling' to avoid enlarging small images. Use quality slider for fine-tuning." },
      { title: "5. Download", desc: "Download a single image or use 'Download All' to export all compressed images as a ZIP archive." },
    ],
    features: [
      { title: "Local Processing, Privacy Safe", desc: "All images are processed locally in your browser. Nothing is uploaded to any server, ensuring complete data privacy and security." },
      { title: "Smart Balancing Algorithm", desc: "Automatically finds the optimal balance between quality and file size, reducing volume by 60-80% while maintaining visually lossless quality." },
      { title: "Batch Concurrent Processing", desc: "Process up to 50 images simultaneously with automatic concurrency queue management and real-time progress tracking." },
      { title: "Real-time Preview Comparison", desc: "Use the comparison slider to visually inspect quality differences before and after compression. What you see is what you get." },
    ],
  },
}
