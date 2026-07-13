export default {
  title: 'Favicon Generator',
  desc: 'Upload an image to quickly generate multi-size Favicons. Supports ICO, PNG, and SVG exports.',
  upload: {
    title: 'Upload Image',
    desc: 'Supports PNG, JPG, SVG formats',
    replace: 'Click or drop to replace',
    or: 'OR',
    reselect: 'Reselect Image'
  },
  settings: {
    title: 'Icon Settings',
    fgColor: 'Foreground',
    bgColor: 'Background',
    shape: 'Shape',
    shapeSquare: 'Square',
    shapeRounded: 'Rounded',
    shapeCircle: 'Circle',
    padding: 'Padding',
    type: 'Icon Type',
    imageFit: 'Image Fit',
    textGen: 'Text Gen',
    bgEffect: 'Background Effect',
    border: 'Border Settings',
    borderColor: 'Border Color',
    borderWidth: 'Border Width',
    advanced: 'Advanced Settings',
    generate: 'Generate Favicon',
    reset: 'Reset Settings',
    urlInput: 'Enter URL',
    urlPlaceholder: 'Enter website URL to fetch icon',
    fetch: 'Fetch Icon',
    fetching: 'Fetching...',
    livePreview: 'Live Preview',
    livePreviewDesc: 'Real-time Preview'
  },
  preview: {
    title: 'Preview',
    changeBg: 'Change Background',
    multiSize: 'Multi-size Preview'
  },
  download: {
    title: 'Download',
    desc: 'Select format to download',
    all: 'Download All Formats'
  },
  empty: {
    title: 'Generate Favicon',
    desc: 'Drag your logo here to instantly generate website icons for all devices'
  },
  article: {
    introTitle: 'Tool Overview',
    introDesc: 'Generate website icons 100% locally. Your images are never uploaded to any server, ensuring absolute privacy for your design assets.',
    badges: ['100% Local', 'Multi-size Adaptation', '1-Click ICO Generation', 'Privacy Secure'],
    principle: 'Purely local generation for privacy protection',
    howToUse: 'FAQ',
    steps: [
      { title: 'Will my original image be uploaded or saved?', desc: 'Absolutely not. All image scaling, cropping, and format conversion happens directly inside your browser memory. We never save your original image. It even works completely offline.' },
      { title: 'Why do I need so many different sizes?', desc: 'Because there are so many different devices today! Beyond traditional browser tabs (16x16, 32x32), you need specific sizes for iOS home screen shortcuts (180x180) and Android home screens (192x192, 512x512) to ensure they stay crisp. This tool generates all of them at once.' },
      { title: 'What is the .ico file used for?', desc: 'While modern browsers support PNG favicons, the .ico format remains the best solution for widespread compatibility due to historical reasons. Our generator perfectly packs multiple sizes (e.g., 16x16, 32x32, 64x64) into a single .ico file.' },
      { title: 'How are non-square images handled?', desc: 'Don\'t worry, we automatically center your image. You can freely adjust the "Padding" and "Background Shape", and we will intelligently handle transparency or fill colors to ensure your icon never looks squished or stretched.' }
    ],
    whatIs: 'Use Cases',
    whatIsDesc1: 'Add a professional brand identity to your website, personal blog, or Web App.',
    whatIsDesc2: 'Standard specs require multiple sizes to fit different devices. This tool automatically generates all essential mainstream sizes and provides the deployment code.',
    features: [
      { title: 'Cross-platform Support', desc: 'Generate all necessary icon sizes for desktop browsers, iOS, and Android devices in one go.' },
      { title: 'Transparent Background Retention', desc: 'Upload a PNG original, and all generated icons will perfectly retain their transparent channel.' },
      { title: 'Native ICO Packaging', desc: 'Constructs the ICO binary file directly in browser memory, preserving multi-resolution layers for older browser compatibility.' },
      { title: 'Code Snippet Generation', desc: 'The downloaded ZIP package includes standard HTML import code that you can copy and paste to configure your website.' }
    ]
  }
}
