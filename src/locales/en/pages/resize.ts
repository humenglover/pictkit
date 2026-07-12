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
    introTitle: "Image Resize Guide",
    introDesc: "Online image resize tool with six modes — Percentage, Exact Size, Long/Short Edge, Fit Inside, and Fill & Crop — powered by the Pica high-quality resampling engine with social media presets.",
    principle: "Resizing works through Canvas redrawing. Percentage mode scales uniformly to a target ratio. Exact Size stretches or shrinks to specific pixel dimensions, with optional aspect ratio lock. Long/Short Edge mode constrains the longest or shortest edge while preserving proportions. Fit Inside scales to fit within a target bounding box. Fill & Crop scales to cover the area and center-crops the excess. High-quality mode uses Pica.js's Lanczos resampling algorithm for professional results. Smooth mode uses bicubic interpolation, Fast mode uses bilinear interpolation, and Pixel Art mode uses nearest-neighbor. Prevent Upscaling ensures small images are never stretched. All processing is done locally in your browser.",
    howToUse: "How to Use",
    whatIs: "Choosing a Resize Mode",
    whatIsDesc1: "Percentage scaling is great for quick adjustments. Exact dimensions work for specific pixel requirements. Long/short edge constraints are ideal for batch uniform sizing.",
    whatIsDesc2: "Fit Inside ensures the entire image fits within the target area. Fill mode fills the area and center-crops any excess. The Pica algorithm delivers the highest quality results.",
    badges: ["Precise Scaling", "Aspect Ratio", "Multiple Modes", "Batch Processing"],
    steps: [
      { title: "1. Upload Image", desc: "Drag images or click to upload. Supports JPG, PNG, WebP, AVIF formats, up to 50 images." },
      { title: "2. Choose Mode", desc: "Six modes: Percentage, Exact Size, Long/Short Edge, Fit Inside, and Fill — covering all common resize scenarios." },
      { title: "3. Set Target", desc: "Lock aspect ratio to preserve proportions, use preset sizes for social media, or enter custom pixel values." },
      { title: "4. Format & Quality", desc: "Keep original format or manually select JPEG/PNG/WebP/AVIF, adjust quality to balance visual fidelity and file size." },
      { title: "5. Download", desc: "Download single images or batch export as a ZIP archive. All processing is done locally in your browser." },
    ],
    features: [
      { title: "Six Resize Modes", desc: "Percentage, exact dimensions, long/short edge, fit inside, fill & crop — covering every common scenario." },
      { title: "Pica High-Quality Engine", desc: "Professional-grade Pica resampling with Best Quality, Smooth, Fast, and Pixel Art algorithm options." },
      { title: "Smart Upscale Prevention", desc: "Enable 'Prevent Upscaling' to avoid stretching small images, ensuring output quality is never degraded." },
      { title: "Ratio Lock & Presets", desc: "One-click ratio lock (1:1, 4:3, 16:9), built-in presets for Instagram, YouTube, avatars and more." },
    ],
  },
}
