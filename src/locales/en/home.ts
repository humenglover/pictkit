import { SITE_NAME } from '@/constants/site';
export default {
  heroEyebrow: SITE_NAME,
  heroTitle: "What do you want to process?",
  searchPlaceholder: "Search for a tool...",
  popular: "Popular",
  allTools: "All Tools",
  popularLabel: "HOT",
  popularTools: "Popular Tools",
  useNow: "Use Now",
  trust: {
    local: "Local Processing",
    noupload: "No Upload",
    free: "Free to Use"
  },
  shortDesc: {
    compressImage: "Reduce file size while keeping high quality",
    convertImage: "Convert between various image formats",
    transformImage: "Crop, rotate, and flip images effortlessly",
    removeMetadata: "Remove privacy and GPS EXIF data",
    addWatermark: "Add custom watermarks to protect images",
    qrGenerator: "Generate high-res QR codes instantly",
    splitImage: "Split images into perfect grids",
    imageFilters: "Apply high-end cinematic filters"
  },
  features: {
    compress: {
      tag: "Optimization",
      title: "Compress fast,\nkeep high quality.",
      desc: "Process large images directly in your browser. Instantly reduce size without waiting for uploads, perfectly balancing size and quality."
    },
    convert: {
      tag: "Conversion",
      title: "Convert seamlessly,\nfit any scenario.",
      desc: "Supports JPEG, PNG, WebP, SVG, ICO, and more. Batch processing solves format compatibility issues instantly."
    },
    smart: {
      tag: "Smart Editing",
      title: "Powerful processing,\ndetails in control.",
      desc: "Over 10 advanced tools including crop, rotate, filters, palette extraction, and QR decoding. Minimalist UI with pro results."
    }
  },
  flow: {
    title: "Process in 3 Steps",
    step1: "Upload Image",
    step1Desc: "Drag & drop, pure local loading, instant response.",
    step2: "Auto Processing",
    step2Desc: "Lightning fast processing, WYSIWYG editing.",
    step3: "Download Result",
    step3Desc: "One-click export. Your data never leaves your device."
  },
  privacy: {
    title: "Your images belong to you",
    desc: "Powered by WebAssembly, all image processing is done locally in your browser. No server uploads, zero privacy risks."
  },
  faq: {
    title: "FAQ",
    q1: "What image formats are supported?",
    a1: "We support most major formats including JPG, PNG, WebP, GIF. Some tools even support SVG and ICO.",
    q2: "Will my images be uploaded to a server?",
    a2: "Absolutely not. The product relies entirely on your browser's computing power. We don't have servers to collect or process your images.",
    q3: "Is there a file size limit?",
    a3: "There are no hard limits. However, since processing is done locally, it depends on your device's memory. Typically, processing raw files up to 50MB is smooth.",
    q4: "Are these pro tools really free?",
    a4: "Yes! Core features will always be free. To maintain development and server costs, we keep a minimal amount of non-intrusive ads that won't disrupt your workflow."
  },
  privacyCards: {
    secure: {
      title: "Absolute Privacy",
      desc: "No need to worry about processing confidential documents or ID photos. Your data never leaves your device."
    },
    speed: {
      title: "Lightning Fast",
      desc: "Completely eliminate long network upload and download times. Processing responds instantly for any file size."
    },
    offline: {
      title: "Offline Support",
      desc: "Once the page is initially loaded, you can continue to seamlessly use all core processing features even without a network connection."
    }
  },
  brandName: SITE_NAME,
  footer: {
    desc: "Make professional image processing easier than ever!<br/>No more switching between tools. Get everything done right in your browser.",
    coreTools: "Core Tools",
    compress: "Smart Compression",
    convert: "Lossless Conversion",
    filters: "Cinematic Filters",
    metadata: "Privacy Cleaning",
    resources: "Resources",
    manual: "Quick Start Guide",
    changelog: "Changelog",
    feedback: "Submit Feedback",
    terms: "Legal",
    privacyPolicy: "Privacy Policy",
    termsOfService: "Terms of Service",
    rights: "All rights reserved."
  },
  seo: {
    title: `${SITE_NAME} - Free Online Image Processing Toolkit`,
    description: "Free online image editing toolkit. Compress, convert, resize, crop and edit images. QR generator, SVG converter, and dozens more tools. All processing in your browser - no upload, complete privacy.",
    keywords: ["image tools", "image editor", "online image tools", "image compressor", "photo editor", "free image tools", "online photo editor"],
  },
}
