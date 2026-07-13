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
    introTitle: "Image Compress — Ultra-fast Browser Resizer",
    introDesc: "Compress JPG, PNG, and WebP in your browser. Offers Balanced, Best Quality, and Target Size presets. Completely free, no registration, no limits.",
    principle: "Privacy Protection: Pixkit uses native browser APIs to compress images locally on your device. Your images are NEVER uploaded to any cloud server. Your privacy is 100% safe.",
    howToUse: "How to Use",
    whatIs: "FAQ",
    whatIsDesc1: "Here are some of the most common questions users have when compressing images:",
    whatIsDesc2: "",
    badges: ["No Upload", "Local Processing", "Privacy Safe", "Batch Compress"],
    steps: [
      { title: "Step 1. Upload Images", desc: "No software installation required. Drag & drop or click the dashed box to upload. You can select dozens of JPG, PNG, or WebP images at once for batch processing." },
      { title: "Step 2. Adjust Settings", desc: "Choose 'Balanced' for a great mix of size and quality, or 'Target Size' to input a specific KB limit. If you need to resize while compressing, simply enter a new width in the Dimensions panel." },
      { title: "Step 3. Preview and Download", desc: "Drag the center slider to visually compare the original image with the compressed result. The bottom bar shows exactly how much space you've saved. Click Download when satisfied." },
    ],
    features: [
      { title: "What's the difference between the six modes?", desc: "'Balanced' is ideal for general use. 'Best Quality' preserves maximum visual details. 'High Quality' suits imperfection-sensitive designs. 'Maximum' aggressively reduces size with some quality loss. 'Lossless' removes metadata without altering pixels. 'Target Size' lets you strictly control output KB, perfect for platforms with upload limits." },
      { title: "Which output format should I choose?", desc: "WebP is highly recommended—it compresses about 30% better than JPG and supports transparency. Use JPG for maximum device compatibility. Use PNG if you need transparency without volume concerns. AVIF is next-gen and smallest, but lacks support in older browsers." },
      { title: "What does 'Prevent Upscaling' do?", desc: "If you input custom Resize Dimensions, enabling 'Prevent Upscaling' ensures that if your original image is smaller than your target, it won't be forcibly stretched and blurred." },
      { title: "Will my original files be modified?", desc: "Not at all. Pixkit runs entirely in your browser's memory. Your original files remain completely safe, and we only download the new compressed files to your device." },
    ],
  },
}
