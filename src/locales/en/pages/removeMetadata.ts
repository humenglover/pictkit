export default {
  title: 'Remove Metadata',
  desc: 'Strip GPS locations, camera models, and other sensitive privacy data from your photos before sharing.',
  uploadHint: 'Drag and drop multiple images here',
  uploadDesc: 'Or click to browse files',
  processAll: 'Remove All Metadata',
  downloadZip: 'Download All (ZIP)',
  download: 'Download',
  originalSize: 'Original Size',
  newSize: 'New Size',
  statusPending: 'Pending',
  statusDone: 'Cleaned',
  noExif: 'No EXIF Data',
  hasExif: 'Has Metadata',
  fileList: 'File List',
  selectFileHint: 'Select a file on the left to view detailed metadata',
  originalData: 'Original Metadata',
  cleared: 'Completely Cleared',
  safeToShare: 'File is now safe to share',
  processing: 'Processing...',
  clearAll: 'Clear List',
  article: {
    introTitle: "Tool Intro",
    introDesc: "An online privacy and security tool that strips all hidden metadata from your images with a single click. It completely removes GPS coordinates, device models, shooting times, and other EXIF data. Because the file is processed locally in your browser, your original photo never leaves your device.",
    badges: ["Privacy Protection", "Batch Processing", "Lossless Quality"],
    principle: "The tool reads image files locally in your browser and uses image processing algorithms to strip away the file header structures containing metadata (like EXIF, XMP, IPTC), rewriting it as a clean image. Since there's no pixel re-encoding involved, your image quality remains 100% intact.",
    howToUse: "How to Use",
    steps: [
      { title: "Batch Upload", desc: "Select multiple photos you want to process, drag and drop, or click to upload them to the workspace." },
      { title: "Security Scan", desc: "The tool instantly scans which images contain sensitive metadata, indicating safety levels with red (contains data) and green (safe) icons in the list." },
      { title: "One-Click Clear", desc: "Click 'Remove All Metadata' and the tool will instantly wipe out all privacy data." },
      { title: "Save Images", desc: "Once processed, you can download the clean images individually, or click 'Download All (ZIP)' to save everything at once." }
    ],
    whatIs: "Why Remove Metadata?",
    whatIsDesc1: "When you take a photo with a smartphone, it automatically records the shooting time, location (precise GPS coordinates), and device model directly into the file. This is known as EXIF metadata.",
    whatIsDesc2: "When sharing original photos on social networks, forums, or with strangers, metadata can reveal more than you intend. Removing it is especially important for photos taken at home or at work, screenshots of documents, and images shared as email attachments.",
    features: [
      { title: "Prevent Privacy Leaks", desc: "Anyone could extract your exact home or work location from an original photo. Removing metadata completely eliminates this risk." },
      { title: "Reduce File Size", desc: "Some DSLR metadata or embedded thumbnails take up noticeable space. Removing them slightly reduces file sizes." },
      { title: "Batch Privacy Scan", desc: "Upload a group of photos and see which files contain metadata before deciding whether to clean the whole batch." },
      { title: "Lossless Cleaning", desc: "Metadata is removed without re-encoding the visible pixels, so the cleaned image keeps its original quality." }
    ]
  }
}
