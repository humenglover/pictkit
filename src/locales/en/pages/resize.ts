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
    introTitle: "Image Resize & Dimension Adjustment",
    introDesc: "A professional yet easy-to-use image resizing tool. Whether you need a quick percentage scale or an exact dimension for social media, it's done safely in your browser without any distortion.",
    principle: "Privacy Protection: Pixkit processes your images locally using native browser APIs. Your files are NEVER uploaded to any cloud server, guaranteeing 100% privacy.",
    howToUse: "How to Use",
    whatIs: "FAQ",
    whatIsDesc1: "Here are some of the most common questions users have when resizing images:",
    whatIsDesc2: "",
    badges: ["No Upload", "Local Processing", "No Distortion", "Batch Resize"],
    steps: [
      { title: "Step 1. Upload Images", desc: "No software needed. Just drag and drop images (JPG, PNG, WebP) into the box, or click to upload. You can batch-process multiple images at once." },
      { title: "Step 2. Set New Size", desc: "Use 'Percentage' for a quick shrink, or choose 'Exact Size' to input specific width/height pixels. Not sure about the size? Just click the 'Social Media' presets below to auto-fill common dimensions." },
      { title: "Step 3. Preview & Download", desc: "Drag the middle slider on the preview image to compare the original and resized versions. Once it looks good, hit the download button to save." },
    ],
    features: [
      { title: "What's the difference between the 6 resize modes?", desc: "【Percentage】is best for quick scaling. 【Exact Size】lets you input specific W/H. 【Long/Short Edge】is perfect for batch-resizing images to have a uniform max/min side. 【Fit Inside】ensures the whole image fits inside a bounding box. 【Fill & Crop】forces the image to fill the box entirely, cropping off any excess." },
      { title: "What does 'Resize Algorithm' do?", desc: "The algorithm determines the image quality after resizing. 【Best Quality】uses the professional Pica engine for the sharpest results. 【Smooth】softens the edges. 【Fast】is good for low-end devices. 【Pixel Art】preserves hard edges without blur, perfect for retro game assets." },
      { title: "Why should I enable 'Prevent Upscaling'?", desc: "If you set a target size that is larger than the original image, forcing it to stretch will make it very blurry. Enabling this prevents the tool from stretching small images beyond their original dimensions." },
      { title: "Will my original files be modified?", desc: "Not at all. Everything runs entirely within your browser's memory. It generates a new resized file for you to download, leaving your original image completely untouched." },
    ],
  },
}
