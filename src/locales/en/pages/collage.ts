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
    introTitle: "Tool Intro",
    introDesc: "An online image collage maker that quickly combines multiple images into a single large picture according to specified layouts. It supports various classic grid layouts and seamless long image stitching.",
    badges: ["Multi-image Support", "Custom Layouts"],
    principle: "The tool works by rendering a Canvas in your browser locally, drawing your uploaded images into the canvas according to the layout rules you set, and finally exporting it as a complete image file. Your privacy is fully protected as all processing is done locally.",
    howToUse: "How to Use",
    steps: [
      { title: "Upload Images", desc: "Click the dashed box above or the 'Select Images' button to upload images. You can also drag and drop images directly into the page." },
      { title: "Select Layout", desc: "After uploading, the system will automatically recommend suitable grid layouts based on the number of images. You can also manually switch layouts or choose the seamless long image mode." },
      { title: "Adjust Style", desc: "In the 'Style' panel, you can freely adjust margins, spacing, corner radius, and background color. You can even double-click to replace or drag to swap individual images." },
      { title: "Export & Download", desc: "Once adjusted, go to the 'Export' panel, select the desired resolution and format, and click download to save your collage." }
    ],
    whatIs: "What is an Image Collage?",
    whatIsDesc1: "An image collage is the effect of combining multiple independent images onto a single picture according to a certain geometric layout. This processing is often used for social media sharing, e-commerce product displays, or event records.",
    whatIsDesc2: "This tool provides two main stitching modes, widely used in various scenarios:",
    features: [
      { title: "Grid Layout", desc: "Arrange multiple images in classic grid arrays, such as a 3x3 grid, side-by-side, etc., with adjustable outer and inner margins." },
      { title: "Long Image Stitching", desc: "Stitch all images end-to-end in sequence. This is commonly used for stitching chat records, long web screenshots, or comic strips." },
      { title: "Privacy Protection", desc: "Unlike traditional cloud-based collage tools, this tool uses pure front-end technology. Your image data is never uploaded to any server, ensuring absolute security." }
    ]
  }
}
