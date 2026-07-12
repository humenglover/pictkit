export default {
  title: 'QR Decoder',
  uploadHint: 'Click or drag a QR code image here',
  uploadDesc: 'Supports PNG, JPG, WebP formats. You can also paste directly (Ctrl+V)',
  localProcessing: 'Fully local processing, protecting your privacy',
  reupload: 'Re-upload',
  decoding: 'Decoding...',
  decodeFailed: 'Decode Failed',
  decodeSuccess: 'Decode Success',
  notFound: 'No QR code detected or image is too blurry',
  error: 'An error occurred while parsing the image',
  errorHint: 'Please make sure the image contains a clear and complete QR code. Complex images with multiple codes may fail.',
  history: 'Decoding History',
  clearHistory: 'Clear',
  clearTasks: 'Clear All',
  article: {
    introTitle: 'Tool Intro',
    introDesc: 'A fully local QR code decoding tool that recognizes QR codes from images without any network requests, keeping your privacy safe.',
    badges: ["Local Processing", "Multi-format", "Offline Ready"],
    principle: 'It uses the jsQR engine to extract and analyze pixels. Ideal for screenshots, camera roll photos, or saved QR code images.',
    howToUse: 'How to use',
    steps: [
      { title: "Select an image", desc: "Click the upload box, drag and drop an image, or directly paste a screenshot containing a QR code using Ctrl+V." },
      { title: "Auto Decoding", desc: "Once imported, the tool will automatically detect and decode the QR code content locally, displaying it on the right panel." },
      { title: "Batch Processing", desc: "Supports uploading multiple QR code images simultaneously. You can switch between them using the filmstrip at the bottom." },
      { title: "View and Copy", desc: "Upon successful decoding, the content is smartly categorized (e.g., Links, Text). Click to copy it instantly." }
    ],
    whatIs: 'Features',
    whatIsDesc1: 'This tool goes beyond basic QR code extraction by leveraging modern browser capabilities for deep local processing:',
    whatIsDesc2: 'Key advantages include:',
    features: [
      { title: "Multi-format & Clipboard Support", desc: "Supports PNG, JPG, and WebP images. You can also paste screenshots directly from your clipboard." },
      { title: "Smart Content Classification", desc: "Automatically identifies the content type (URLs, WiFi credentials, contacts, etc.) for a better display experience." },
      { title: "Local History Tracking", desc: "Successfully decoded QR codes are saved locally in your browser for quick reference, and will persist even if you refresh the page." }
    ]
  }
}
