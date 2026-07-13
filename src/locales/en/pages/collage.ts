export default {
  title: "Collage Maker",
  description: "Seamlessly combine multiple images online, supporting various layouts and long image mode.",
  layout: "Grid Layout",
  longImage: "Long Scroll",
  canvasSettings: "Canvas Settings",
  styleSettings: "Style Settings",
  exportSettings: "Export Settings",
  selectImages: "Select Multiple Images",
  autoLayoutHint: "System will auto-select suitable layout",
  clear: "Clear",
  download: "Download",
  padding: "Padding",
  spacing: "Spacing",
  radius: "Radius",
  background: "Background",
  format: "Format",
  quality: "Quality",
  size: {
    normal: "Normal",
    standard: "Standard",
    hd: "HD",
    uhd: "UHD"
  },
  tabs: {
    layout: "Layout",
    style: "Style",
    export: "Export"
  },
  pickImage: "Pick Image",
  uploadNew: "Upload New",
  fromPool: "Choose from Uploaded",
  dragToSwap: "Drag to swap",
  doubleClickHint: "Double-click to change",
  maxLimit: "Maximum of 25 images allowed",
  article: {
    introTitle: "Grid & Stitch Guide",
    introDesc: "Instantly combine multiple images into beautiful grid layouts, mood boards, or stitch them end-to-end into a single long scroll. Perfect for social media, e-commerce, or merging chat screenshots.",
    badges: ["No Upload", "Local Processing", "Rich Layouts", "Seamless Stitch"],
    principle: "Privacy Protection: Pixkit processes your images entirely on your local device. Your files are NEVER uploaded to any cloud server, ensuring 100% privacy.",
    howToUse: "How to Use",
    steps: [
      { title: "Step 1. Upload Images", desc: "Select all the images you want to collage and drag them into the dashed box. The system will automatically recommend the best-looking layout based on how many images you chose." },
      { title: "Step 2. Pick a Layout", desc: "On the left panel, you can switch between different 2-image, 3-image, or even 9-image grid layouts. If you want to stitch chat screenshots together, switch to the 'Long Scroll' mode." },
      { title: "Step 3. Adjust Styles", desc: "Do the images look too crowded? Adjust the 'Spacing' and 'Radius' sliders for an instant premium look. If you don't like where a specific image is placed, just drag and drop it to swap positions with another." },
      { title: "Step 4. Download", desc: "Once everything looks good, go to the 'Export Settings', choose your desired resolution (HD recommended), and click download." }
    ],
    whatIs: "FAQ",
    whatIsDesc1: "Not sure how to get the exact look you want? Check this out:",
    whatIsDesc2: "",
    features: [
      { title: "How do I stitch multiple screenshots into one long image?", desc: "On the left side, switch from 'Grid Layout' to 'Long Scroll' mode, then select 'Vertical'. All your images will automatically snap together end-to-end." },
      { title: "Can the collage background be transparent?", desc: "Yes! In the style settings under background color, click the last icon (the checkered pattern) for 'transparent'. Make sure to select PNG as the export format, and you'll get a collage with a transparent background." },
      { title: "An image is cropped weirdly. Can I adjust it?", desc: "If you're in a grid layout, you can drag images to swap their positions. Currently, auto-cropping is strictly centered. If you need a very specific crop for an image, we recommend using the 'Crop Image' tool first before adding it to the collage." }
    ]
  }
}
