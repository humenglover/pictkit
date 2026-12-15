export default {
  title: "Image Resize",
  // Method selection
  method: "Resize Method",
  methodPercentage: "Percentage",
  methodPercentageDesc: "Scale by percentage",
  methodExact: "Exact Size",
  methodExactDesc: "Specify width & height in pixels",
  methodLongEdge: "Long Edge",
  methodLongEdgeDesc: "Set long edge, short edge auto",
  methodShortEdge: "Short Edge",
  methodShortEdgeDesc: "Set short edge, long edge auto",
  methodFitInside: "Fit Inside",
  methodFitInsideDesc: "Scale proportionally to fit",
  methodFill: "Fill & Crop",
  methodFillDesc: "Fill the box, crop excess",

  // Scale
  scale: "Scale",

  // Dimensions
  dimensions: "Dimensions",
  width: "Width",
  height: "Height",

  // Aspect ratio
  aspectRatio: "Aspect Ratio",
  locked: "Locked",
  unlocked: "Free",

  // Presets
  presets: "Presets",
  social: "Social Media",
  igPost: "IG Post",
  igStory: "IG Story",
  fbPost: "FB Post",
  tiktok: "TikTok",
  ytThumb: "YT Thumbnail",
  linkedin: "LinkedIn",
  avatar: "Avatar",
  avatarS: "Small",
  avatarM: "Medium",
  avatarL: "Large",
  wallpaper: "Wallpaper",
  hd1080: "HD",
  hd2k: "2K",
  hd4k: "4K",

  // Output
  output: "Output",

  // Quality
  quality: "Output Quality",

  // Algorithm
  algorithm: "Resize Algorithm",
  algorithmPica: "Best Quality",
  algorithmBicubic: "Smooth",
  algorithmBilinear: "Fast",
  algorithmNearest: "Pixel Art",

  // Fill background
  fillBgColor: "Fill Background",
  fillBgTransparent: "Transparent",
  fillBgWhite: "White",
  fillBgBlack: "Black",

  // Progress
  processing: "Processing",
  progress: "{{current}}/{{total}}",

  // Misc
  original: "Original",
  resized: "Resized",
  keepAspectRatio: "Keep Aspect Ratio",
  preventUpscaling: "Prevent Upscaling",
  reset: "Reset",
  download: "Download",
  help: "Help",
  article: {
    introTitle: "Online Image Resizer — Sharp Batch Pixel Scaling",
    introDesc: "Resize up to 50 images locally in your browser by percentage, exact pixels, long/short edge, fit-inside padding, or center fill-crop. Powered by Pica Lanczos resampling with built-in presets for social posts, avatars, and 1080p/4K wallpapers.",
    principle: "All resizing runs locally in a Web Worker using Pica WASM with automatic EXIF orientation handling. Your images never leave your device.",
    howToUse: "How to Use",
    whatIs: "FAQ",
    whatIsDesc1: "",
    whatIsDesc2: "",
    badges: ["Pica Lanczos", "6 Resize Modes", "Social Presets", "100% Local"],
    steps: [
      { title: "Add images", desc: "Click to pick files, drag & drop, or paste with Ctrl/Cmd+V. Batch-process up to 50 JPG, PNG, or WebP images with automatic portrait rotation fix." },
      { title: "Choose target dimensions", desc: "Pick Percentage (25–200%) for quick scaling, Long Edge to normalize mixed portrait/landscape batches, or Exact / Fit / Fill and presets for fixed aspect outputs." },
      { title: "Inspect & export", desc: "Drag the divider or double-click for 200% zoom to verify sharpness, then download a single file or export the entire batch as a ZIP." },
    ],
    features: [
      { title: "What is the difference between Fit Inside and Fill & Crop?", desc: "Both output the exact target canvas dimensions. Fit Inside keeps the entire photo visible and pads any remaining margins with transparent, white, or black—ideal for square product catalogs. Fill & Crop scales to cover the entire frame and center-crops overflow—ideal for 1:1 avatars and 16:9 thumbnails with zero distortion." },
      { title: "Which resampling algorithm should I pick?", desc: "Best Quality (Pica Lanczos) keeps fine text and edges crisp when downscaling large photos. Smooth (Bicubic) works well for portraits and gradients. Fast (Bilinear) prioritizes speed for large batches. Pixel Art (Nearest) disables smoothing so retro sprites and QR codes stay razor-sharp." },
      { title: "Why use Long Edge for mixed batches?", desc: "When a folder mixes landscape and portrait photos, fixed width/height distorts orientation. Setting Long Edge (e.g. 1920px) caps the longest side of every image while keeping each photo's native aspect ratio intact." },
      { title: "When should I disable Prevent Upscaling?", desc: "Keep Prevent Upscaling on to avoid stretching small images into blurry ones. Turn it off (or pick the 150% / 200% preset) whenever you intentionally want to upscale icons, pixel art, or thumbnails." },
    ],
  },
}
