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
    introTitle: "Secure QR Decoder Guide",
    introDesc: "Don't want to scan it with your phone? Upload or paste a QR code image to instantly reveal its hidden content safely on your computer.",
    badges: ["No Network Required", "Paste Supported", "Phishing Protection", "Local History"],
    principle: "Privacy First: The decoding process happens entirely within your browser. Your images and decoded texts are NEVER uploaded to any server. 100% safe from tracking.",
    howToUse: "How to Use",
    steps: [
      { title: "Step 1. Upload or Paste", desc: "Click the dashed box to upload an image, or simply take a screenshot and press Ctrl+V to paste it directly onto this page." },
      { title: "Step 2. Read the Result", desc: "Once imported, the tool will instantly extract the hidden URL, text, or WiFi password and display it on the right panel." },
      { title: "Step 3. Copy with One Click", desc: "If the link or text looks safe, just click the 'Copy' button at the bottom right to use it anywhere." }
    ],
    whatIs: "FAQ",
    whatIsDesc1: "Running into issues scanning your code?",
    whatIsDesc2: "",
    features: [
      { title: "Why does it say 'Decode Failed'?", desc: "The image might be too blurry, or there is too much visual noise around the code. Try zooming in and cropping just the QR code itself before pasting it." },
      { title: "Can I decode multiple codes at once?", desc: "Yes! You can drag and drop multiple images at once. A 'filmstrip' will appear at the bottom—just click any thumbnail to see its result." },
      { title: "Will my history be deleted automatically?", desc: "Your decoding history is saved strictly in your local browser storage. It stays there until you clear your browser cache, or until you manually click the 'Trash' icon above the history list." }
    ]
  }
}
