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
  article: {
    introTitle: 'Tool Overview',
    introDesc: 'Favicon Generator is a local-only tool that helps you quickly generate website icons. Simply upload your logo image to create Favicon files adapted for various browsers and devices.',
    badges: ['100% Local', 'Multi-size Adaptation', '1-Click ICO Generation', 'Privacy Secure'],
    principle: 'The tool uses HTML5 Canvas to scale and crop uploaded images, generating different sizes of PNG icons entirely within your browser. It can also combine multiple PNGs into a standard .ico file.',
    howToUse: 'How to Use',
    steps: [
      { title: 'Upload Image', desc: 'Click the upload area or drag and drop your logo image. A square PNG or SVG with a transparent background is recommended.' },
      { title: 'Adjust Settings', desc: 'Modify the background color, shape, and borders as needed. The preview area will reflect the changes in real-time across different sizes.' },
      { title: 'Download & Export', desc: 'Once satisfied, you can download specific formats individually or click "Download All Formats" to get a full ZIP package containing the ICO file.' },
      { title: 'Deploy Icon', desc: 'Place the downloaded favicon.ico file in your website\'s root directory and add the corresponding link tag in the HTML head.' }
    ],
    whatIs: 'Core Features',
    whatIsDesc1: 'A Favicon (Favorites Icon) is the small icon displayed on browser tabs, bookmarks, and shortcuts, serving as a crucial part of a website\'s brand identity.',
    whatIsDesc2: 'Modern standards require multiple sizes to fit different devices (e.g., PC, mobile home screens). This tool automatically generates all essential sizes from 16x16 to 512x512.',
    features: [
      { title: 'Cross-platform Support', desc: 'Generate all necessary icon sizes for desktop browsers, iOS, and Android devices in one go.' },
      { title: 'Auto Background Fill', desc: 'Provides auto-centering, cropping, or color-filling for non-square images to ensure they look great.' },
      { title: 'Native ICO Packaging', desc: 'Constructs the ICO binary file directly in browser memory, preserving multi-resolution layers for older browser compatibility.' },
      { title: 'Code Snippet Generation', desc: 'Provides standard HTML import code that you can copy and paste to configure your website.' }
    ]
  }
}
