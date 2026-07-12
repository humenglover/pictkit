/**
 * Maps URL path segments to SEO locale keys.
 * Centralized so adding a new tool only requires adding its entry here
 * and the corresponding SEO data in locales/{lang}/tools/seo.ts.
 */
export const seoRouteMap: Record<string, string> = {
  "": "home",
  "compress-image": "compressImage",
  "resize-image": "resizeImage",
  "transform-image": "transformImage",
  "convert-image": "convertImage",
  "image-filters": "imageFilters",
  "blur-image": "blurImage",
  "color-adjust": "adjustImage",
  "watermark": "addWatermark",
  "remove-metadata": "removeMetadata",
  "exif-viewer": "exifViewer",
  "color-picker": "colorPicker",
  "palette-generator": "paletteGenerator",
  "image-compare": "imageCompare",
  "meme-generator": "memeGenerator",
  "annotate-image": "annotateImage",
  "qr-generator": "qrGenerator",
  "qr-decoder": "qrDecoder",
  "svg-converter": "svgConverter",
  "favicon-generator": "faviconGenerator",
  "rounded-border": "roundedBorder",
  "rounded-image": "roundedImage",
  "add-border": "addBorder",
  "photo-frame": "photoFrame",
  "collage-maker": "collageMaker",
  "split-image": "splitImage",
  manual: "manual",
  resources: "resources",
  "resources/*": "resources",
  privacy: "privacy",
  terms: "terms",
  about: "about",
}

/**
 * Given a pathname like "/zh/compress-image" or "/en/about",
 * returns the corresponding SEO key (e.g. "compressImage", "about").
 * Falls back to "home" for unknown paths.
 */
export function getSeoKey(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean)
  // After lang prefix ("zh" or "en"), the rest is the page key
  // e.g., "/zh/compress-image" → segments = ["zh", "compress-image"] → pageKey = "compress-image"
  // e.g., "/zh/" → segments = ["zh"] → pageKey = ""
  const pageKey = segments.length >= 2 ? segments.slice(1).join("/") : ""
  return seoRouteMap[pageKey] || "home"
}
