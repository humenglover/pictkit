export default {
  title: "Image Blur",
  type: "Blur Type",
  strength: "Strength",
  gaussian: "Gaussian Blur",
  mosaic: "Mosaic",
  motion: "Motion Blur",
  radial: "Radial Blur",
  box: "Box Blur",
  surface: "Surface Blur",
  tiltShift: "Tilt-Shift",
  radius: "Radius",
  distance: "Distance",
  angle: "Angle",
  amount: "Amount",
  centerX: "Center X",
  centerY: "Center Y",
  spin: "Spin",
  zoom: "Zoom",
  surfaceThreshold: "Threshold",
  clearStart: "Clear Start",
  clearEnd: "Clear End",
  transition: "Transition",
  linear: "Linear",
  blurred: "Blurred",
  help: "Help",
  empty: {
    title: 'Image Blur',
    desc: 'Drag your images here to apply professional blur effects'
  },
  article: {
    introTitle: 'Tool Overview',
    introDesc: 'Process your images 100% locally. Your photos are never uploaded to any server, ensuring total privacy. Apply Gaussian, Motion, Radial, and 3 other professional blur effects.',
    badges: ['100% Local', '6 Pro Effects', 'Lossless Export', 'Privacy Secure'],
    principle: 'Purely local processing for complete privacy',
    howToUse: 'FAQ',
    steps: [
      { title: 'Will my original image be uploaded or saved?', desc: 'Absolutely not. All blur processing is done directly in your browser memory via pixel-level computation. We never save your original image. It works completely offline.' },
      { title: 'What is Tilt-Shift blur?', desc: 'Tilt-Shift blur simulates a shallow depth of field, making real-life landscapes look like "miniature models" or toy cities. You can adjust the clear area and the transition gradient.' },
      { title: 'Why is it taking long to blur?', desc: 'For very high-resolution images, complex blur algorithms (like Surface Blur) may take a few seconds. The tool uses downsampled preview for smooth sliding, and only renders at full resolution when downloading.' },
      { title: 'Can I process multiple images at once?', desc: 'Yes! You can upload up to 20 images at once. Once you\'ve dialed in your blur parameters on one image, click "Download All" to batch export all images as a ZIP archive.' }
    ],
    whatIs: 'Use Cases',
    whatIsDesc1: 'Add creative effects to photography, like motion blur (speeding cars) or radial blur (vortex effect).',
    whatIsDesc2: 'Use box or Gaussian blur to mask private information such as faces, addresses, and license plates. Surface blur is also useful for quick skin smoothing without losing edge details. For product photos, motion blur can suggest speed, while radial blur draws attention to the center of the frame.',
    features: [
      { title: '6 Professional Blurs', desc: 'Includes Gaussian, Motion, Radial, Box, Surface, and Tilt-Shift blurs for all creative needs.' },
      { title: 'Real-time Preview', desc: 'Slide parameters and see real-time previews. Use the "Compare" button to toggle before/after.' },
      { title: 'Surface Blur (Skin Smoothing)', desc: 'An edge-preserving intelligent blur algorithm, perfect for quick portrait retouching.' },
      { title: 'One-click Batch Export', desc: 'Apply your custom blur settings to the entire queue and download them all packaged automatically.' },
      { title: 'Privacy Blur', desc: 'Blur sensitive areas before sharing screenshots, documents, or photos that contain personal information.' },
      { title: 'Consistent Batch Results', desc: 'Apply the same strength and blur type across a set of images so the final collection looks uniform.' }
    ]
  }
}
