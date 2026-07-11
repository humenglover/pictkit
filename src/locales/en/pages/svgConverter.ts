export default {
  title: 'SVG Editor',
  upload: 'Upload',
  url: 'URL',
  library: 'Icon Library',
  empty: {
    welcome: 'Welcome to SVG Editor',
    desc: 'Drag & drop SVG file here, or click "Upload/Icon Library", or paste code with Ctrl/Cmd+V',
    startFromExample: 'Start from examples',
    startFromExampleDesc: 'Click on any icon below, or upload your own SVG.',
    keyboardHint: 'Shortcuts: Ctrl + Scroll | Ctrl+± | Ctrl+0 Reset'
  },
  toolbar: {
    undo: 'Undo',
    redo: 'Redo',
    zoomIn: 'Zoom In',
    zoomOut: 'Zoom Out',
    fit: 'Fit to Screen',
    reset: 'Reset Zoom',
    canvasBg: 'Canvas Background',
    preview: 'Preview',
    split: 'Split',
    code: 'Code'
  },
  transform: {
    title: 'Transform',
    rotate: 'Rotate',
    flip: 'Flip',
    flipH: 'Horizontal',
    flipV: 'Vertical',
    scale: 'Scale',
    width: 'Width',
    height: 'Height',
    apply: 'Apply'
  },
  optimize: {
    title: 'Optimize',
    original: 'Original',
    current: 'Current',
    mode: 'Mode',
    modeOptimize: 'Optimize',
    modeMinify: 'Aggressive',
    modeSafe: 'Safe',
    modeAggressive: 'Aggressive',
    btnOptimize: 'Optimize',
    preset: 'Preset',
    savePreset: 'Save Preset',
    copySvg: 'Copy SVG',
    copyOptimized: 'Copy Optimized',
    copyOriginal: 'Restore Original',
    optimizeSuccess: 'Optimized! Saved {{bytes}} bytes ({{percent}}%)',
    alreadyOptimized: 'Already optimized!',
    optimizeFailed: 'Optimization failed',
    restored: 'Restored to original',
    copied: 'Copied'
  },
  export: {
    title: 'Export',
    preset: 'Preset',
    presetName: 'Preset Name',
    savePreset: 'Save Preset',
    exportPng: 'Export PNG',
    multiplier: 'Multiplier',
    background: 'Background',
    bgTransparent: 'Transparent',
    bgWhite: 'White',
    bgBlack: 'Black',
    btnExportPng: 'Export PNG',
    dataUri: 'Data URI',
    copyDataUri: 'Copy Data URI',
    reactComp: 'React Component',
    copyReactComp: 'Copy React Component',
    downloadSvg: 'Download SVG',
    downloading: 'Download started',
    exported: 'PNG exported'
  },
  code: {
    title: 'SVG Code',
    copy: 'Copy',
    synced: 'Synced',
    copied: 'Copied'
  },
  libraryModal: {
    title: 'Icon Library',
    search: 'Search icons...',
    results: '{{count}} results',
    loadMore: 'Load more',
    moreIcons: 'More Icons'
  },
  urlModal: {
    title: 'Load from URL',
    desc: 'Enter a valid remote SVG file URL to load directly.',
    placeholder: 'https://example.com/icon.svg',
    cancel: 'Cancel',
    load: 'Load SVG',
    loadSuccess: 'SVG loaded successfully'
  },
  article: {
    introTitle: 'Tool Instructions'
  },
  mobile: {
    canvas: 'Canvas',
    transform: 'Transform',
    optimize: 'Optimize',
    export: 'Export'
  }
}
