export default {
  title: "Image Filters",
  brightness: "Brightness",
  contrast: "Contrast",
  saturation: "Saturation",
  hue: "Hue Rotate",
  temperature: "Temperature",
  exposure: "Exposure",
  vignette: "Vignette",
  blur: "Blur",
  noise: "Noise",
  sharpen: "Sharpen",
  presetNone: "Original",
  presetWarm: "Warm",
  presetCool: "Cool",
  presetBW: "B&W",
  presetVintage: "Vintage",
  presetFilm: "Film",
  presets: "Presets",
  filters: "Add Filter",
  activeFilters: "Active ({{count}})",
  remove: "Remove",
  paramValue: "Value",
  paramAmount: "Amount",
  paramRadius: "Radius",
  filtered: "Filtered",
  help: "Help",
  empty: {
    title: 'Image Filters',
    desc: 'Drag your images here to stack professional filters and effects'
  },
  article: {
    introTitle: 'Tool Overview',
    introDesc: 'Process your images 100% locally. Your photos are never uploaded to any server, ensuring total privacy. Stack 10+ professional grading filters freely.',
    badges: ['100% Local', 'Multi-layer Stacking', 'Pro Grading', 'Privacy Secure'],
    principle: 'Purely local processing for complete privacy',
    howToUse: 'FAQ',
    steps: [
      { title: 'Will my original image be uploaded or saved?', desc: 'Absolutely not. All color adjustments and filter rendering are done directly in your browser memory via GPU acceleration. We never save your original image. It works completely offline.' },
      { title: 'What is filter stacking?', desc: 'Unlike basic mobile app filters, you can stack layers like Photoshop (e.g., Brightness + Blur + Vignette). You can toggle each layer on/off and see the results in real-time.' },
      { title: 'Can I modify the built-in presets?', desc: 'Yes! When you click a preset (like Vintage or Film), it actually adds the corresponding base filters to your stack. You can then expand these filters, tweak the exact values, or add more noise.' },
      { title: 'Can I process multiple images at once?', desc: 'Yes! You can upload multiple images at once. Once you\'ve dialed in your filter stack on one image, click "Download All" to batch export all images as a ZIP archive — perfect for a unified aesthetic.' }
    ],
    whatIs: 'Use Cases',
    whatIsDesc1: 'Batch color-grade photography or product shots to ensure a consistent visual style.',
    whatIsDesc2: 'Or create stylized assets with unique textures, like vintage film, warm portraits, or blurred backgrounds. The same filter stack can be reused across a batch to keep product photos and social media visuals consistent.',
    features: [
      { title: '10 Core Base Filters', desc: 'Includes brightness, contrast, saturation, temperature, vignette, noise, etc., offering maximum creative freedom.' },
      { title: 'Real-time GPU Acceleration', desc: 'Utilizes Canvas pixel-level computation. Slide parameters and see real-time previews without waiting for rendering.' },
      { title: 'Wide Format Support', desc: 'Import PNG, JPG, WebP, or paste from your clipboard. Transparency is fully preserved.' },
      { title: 'One-click Batch Export', desc: 'Apply your custom stack to the entire queue and download them all packaged automatically.' },
      { title: 'Preset Layering', desc: 'Start with a preset, then add or remove individual filters to fine-tune the look instead of starting from scratch.' },
      { title: 'Transparency Preservation', desc: 'Keep transparent areas intact when exporting PNG or WebP, which is important for stickers, logos, and UI assets.' }
    ]
  }
}
