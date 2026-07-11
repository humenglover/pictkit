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
  
  article: {
    introTitle: "Tool Description",
    introDesc: "Palette Generator is a powerful color design and analysis tool. It can automatically extract dominant colors from an image or smartly generate professional color combinations based on your selected base color, widely used in UI design, branding, and frontend development.",
    badges: ["Smart Extraction", "A11y Check"],
    principle: "This tool uses the HSL color space. Analogous colors are ±30° on the hue wheel, while complementary is 180° apart. WCAG contrast is calculated using the relative luminance formula, requiring a 4.5:1 ratio for normal text.",
    howToUse: "Usage Guide",
    steps: [
      { title: "Extract from Image", desc: "Upload an image, and the tool will automatically cluster and extract its dominant and secondary colors." },
      { title: "Set Base Color", desc: "Manually input a HEX color value in the sidebar as the base reference." },
      { title: "Get Harmonies", desc: "The tool automatically calculates complementary, analogous colors, and generates Tailwind scales." },
      { title: "Accessibility Check", desc: "Verify color readability on different backgrounds using the WCAG Contrast Checker." }
    ],
    whatIs: "Core Features",
    whatIsDesc1: "Color plays a crucial role in design. A reasonable color palette not only enhances visual aesthetics but also guides user attention.",
    whatIsDesc2: "This tool integrates the following key features:",
    features: [
      { title: "Smart Color Extraction", desc: "Quickly extract main color palettes from images using clustering algorithms." },
      { title: "Accurate Color Conversion", desc: "Supports lossless conversion across HEX, RGB, HSL, HSV, OKLCH, and CMYK formats." },
      { title: "Color Blindness Simulator", desc: "Simulate various color vision deficiencies using color matrix filtering." }
    ]
  }
}
