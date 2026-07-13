export default {
  title: 'Palette Generator',
  description: 'Extract colors from images and generate professional design palettes',
  imagePick: 'Extract Palette from Image',
  uploadHint: 'Drag image here, or click to upload',
  uploadDesc: 'Supports extracting up to 12 primary colors',
  clickToReselect: 'Click or drop to reselect',
  imagePalette: 'Extracted Palette',
  imagePaletteDesc: 'Automatically analyze image dominant colors',
  colorCount: 'Color Count',
  currentColor: 'Current Base Color',
  harmonies: 'Color Harmonies',
  variations: 'Color Variations',
  conversion: 'Color Conversion',
  contrastChecker: 'Contrast Checker',
  colorBlindness: 'Color Blindness Simulator',
  
  harmoniesList: {
    analogous: 'Analogous',
    complementary: 'Complementary',
    splitComplementary: 'Split Complementary',
    triadic: 'Triadic',
    tetradic: 'Tetradic',
    square: 'Square',
  },
  export: 'Export',
  exportSuccess: 'Copied successfully',
  
  variationsList: {
    tailwind: 'Tailwind Palette',
    shades: 'Shades',
    tints: 'Tints',
  },
  
  contrast: {
    whiteBg: 'White Background',
    blackBg: 'Black Background',
    smallText: 'Small Text',
    largeText: 'Large Text',
    uiElement: 'UI Element',
    ratio: 'Contrast Ratio',
    pass: 'Pass',
    fail: 'Fail',
    normalTextOnWhite: 'Contrast on White',
    normalTextOnBlack: 'Contrast on Black'
  },
  
  blindness: {
    protanopia: 'Protanopia',
    deuteranopia: 'Deuteranopia',
    tritanopia: 'Tritanopia',
    achromatopsia: 'Achromatopsia',
  },
  
  exportConfig: {
    title: 'Export Palette',
    copyCSS: 'Copy CSS Variables',
    copyTailwind: 'Copy Tailwind Config',
    copyJson: 'Copy JSON',
    downloadPalette: 'Download Palette Image'
  },
  
  empty: {
    title: 'Palette Generator',
    desc: 'Drag your image here to automatically extract and generate professional design palettes.'
  },
  
  article: {
    introTitle: "Tool Overview",
    introDesc: "A 100% local, professional-grade palette generator and analyzer. Automatically extract dominant colors from images, and intelligently generate design-compliant color combinations based on your base color, complete with accessibility checks and color blindness simulations.",
    badges: ["100% Local", "Smart Clustering", "A11y Check", "Tailwind Export"],
    principle: "Purely local generation, full privacy protection",
    howToUse: "FAQ",
    steps: [
      { title: "Will my uploaded image be saved?", desc: "Absolutely not. The color clustering extraction algorithm runs entirely in your browser's memory. No servers are involved, and it works completely offline. Your privacy is 100% protected." },
      { title: "What can this tool do for me?", desc: "If you find a photo or illustration with a great atmosphere, just drag it in. The tool instantly breaks down its primary color palette so you can reuse those exact harmonies in your own designs." },
      { title: "What is WCAG Contrast?", desc: "WCAG defines the minimum contrast standard between text and background. To ensure good readability for everyone, including those with visual impairments, normal text requires a contrast ratio of at least 4.5:1. We provide an instant contrast checker in the results panel." },
      { title: "Can I use these colors directly in code?", desc: "Yes! You can export your palette directly as a Tailwind CSS configuration, or copy the CSS variables with one click to paste right into your frontend project." }
    ],
    whatIs: "Parameter Guide",
    whatIsDesc1: "After uploading an image, use the slider to adjust how many dominant colors you want to extract (5-12). Clicking any extracted color sets it as the current base color.",
    whatIsDesc2: "In the right panel, we automatically derive analogous and complementary colors based on that base color, and generate a complete light/dark shade ladder.",
    features: [
      { title: "Smart Image Extraction", desc: "Quickly and accurately extract the core color scheme of any image using K-means clustering." },
      { title: "Instant Shade Generation", desc: "Start with one base color and instantly generate a full 10-step Tailwind color scale." },
      { title: "Color Blindness Simulation", desc: "Simulate Protanopia, Deuteranopia, Tritanopia, and Achromatopsia to ensure an inclusive user experience during the design phase." },
      { title: "Accessibility Checker", desc: "Calculate real-time usability scores for UI elements, small text, and large text on both light and dark backgrounds." }
    ]
  }
}
