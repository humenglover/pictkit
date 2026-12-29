import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PictKit — Online Image Editor & Privacy Toolkit",
    short_name: "PictKit",
    description:
      "19 free, 100% browser-local image tools: compress, resize, annotate, watermark, compare, adjust colors, inspect EXIF, decode QR codes, and more. Works offline.",
    lang: "en",
    dir: "ltr",
    id: "/",
    scope: "/",
    start_url: "/",
    display: "standalone",
    display_override: ["window-controls-overlay", "standalone", "minimal-ui"],
    orientation: "any",
    background_color: "#fafbf5",
    theme_color: "#fafbf5",
    categories: ["photography", "design", "utilities", "productivity"],
    icons: [
      { src: "/favicon.svg?v=peak2", sizes: "any", type: "image/svg+xml" },
      { src: "/icons/pwa-192x192.png?v=peak2", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/pwa-512x512.png?v=peak2", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192x192.png?v=peak2", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512x512.png?v=peak2", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      {
        name: "Compress Image",
        short_name: "Compress",
        description: "Shrink JPG, PNG & WebP locally",
        url: "/en/compress-image",
        icons: [{ src: "/icons/pwa-192x192.png?v=peak2", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Resize Image",
        short_name: "Resize",
        description: "Change dimensions cleanly",
        url: "/en/resize-image",
        icons: [{ src: "/icons/pwa-192x192.png?v=peak2", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "Annotate Image",
        short_name: "Annotate",
        description: "Draw arrows, shapes & callouts",
        url: "/en/annotate-image",
        icons: [{ src: "/icons/pwa-192x192.png?v=peak2", sizes: "192x192", type: "image/png" }],
      },
      {
        name: "EXIF Viewer",
        short_name: "EXIF",
        description: "Inspect camera & GPS metadata",
        url: "/en/exif-viewer",
        icons: [{ src: "/icons/pwa-192x192.png?v=peak2", sizes: "192x192", type: "image/png" }],
      },
    ],
    file_handlers: [
      {
        action: "/",
        accept: {
          "image/png": [".png"],
          "image/jpeg": [".jpg", ".jpeg"],
          "image/webp": [".webp"],
        },
      },
    ],
  };
}
