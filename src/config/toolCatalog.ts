import type { Metadata } from "next";
import { getDictionary, type Locale } from "@/lib/i18n";
import { buildPageMetadata } from "@/lib/seo";

export interface ToolCatalogEntry {
  slug: string;
  toolKey: string;
  seoKey: string;
  pageLocaleKey: string;
  ogImage: string;
  priority: number;
  relatedSlugs: string[];
}

export const TOOL_CATALOG: ToolCatalogEntry[] = [
  {
    slug: "annotate-image",
    toolKey: "annotateImage",
    seoKey: "annotateImage",
    pageLocaleKey: "annotateImage",
    ogImage: "annotateImage",
    priority: 0.9,
    relatedSlugs: ["blur-image", "watermark", "transform-image"],
  },
  {
    slug: "exif-viewer",
    toolKey: "exifViewer",
    seoKey: "exifViewer",
    pageLocaleKey: "exif",
    ogImage: "exifViewer",
    priority: 0.85,
    relatedSlugs: ["remove-metadata", "compress-image", "image-compare"],
  },
  {
    slug: "qr-decoder",
    toolKey: "qrDecoder",
    seoKey: "qrDecoder",
    pageLocaleKey: "qrDecoder",
    ogImage: "qrDecoder",
    priority: 0.85,
    relatedSlugs: ["qr-generator", "annotate-image", "convert-image"],
  },
  {
    slug: "color-picker",
    toolKey: "colorPicker",
    seoKey: "colorPicker",
    pageLocaleKey: "colorPicker",
    ogImage: "colorPicker",
    priority: 0.85,
    relatedSlugs: ["palette-generator", "color-adjust", "image-filters"],
  },
  {
    slug: "compress-image",
    toolKey: "compressImage",
    seoKey: "compressImage",
    pageLocaleKey: "compress",
    ogImage: "compressImage",
    priority: 0.9,
    relatedSlugs: ["resize-image", "convert-image", "remove-metadata"],
  },
  {
    slug: "resize-image",
    toolKey: "resizeImage",
    seoKey: "resizeImage",
    pageLocaleKey: "resize",
    ogImage: "resizeImage",
    priority: 0.9,
    relatedSlugs: ["compress-image", "transform-image", "convert-image"],
  },
  {
    slug: "transform-image",
    toolKey: "transformImage",
    seoKey: "transformImage",
    pageLocaleKey: "transform",
    ogImage: "transformImage",
    priority: 0.8,
    relatedSlugs: ["resize-image", "rounded-border", "split-image"],
  },
  {
    slug: "convert-image",
    toolKey: "convertImage",
    seoKey: "convertImage",
    pageLocaleKey: "convert",
    ogImage: "convertImage",
    priority: 0.9,
    relatedSlugs: ["compress-image", "svg-converter", "favicon-generator"],
  },
  {
    slug: "image-filters",
    toolKey: "imageFilters",
    seoKey: "imageFilters",
    pageLocaleKey: "filters",
    ogImage: "imageFilters",
    priority: 0.8,
    relatedSlugs: ["color-adjust", "photo-frame", "blur-image"],
  },
  {
    slug: "blur-image",
    toolKey: "blurImage",
    seoKey: "blurImage",
    pageLocaleKey: "blur",
    ogImage: "blurImage",
    priority: 0.75,
    relatedSlugs: ["annotate-image", "watermark", "remove-metadata"],
  },
  {
    slug: "color-adjust",
    toolKey: "adjustImage",
    seoKey: "adjustImage",
    pageLocaleKey: "colorAdjust",
    ogImage: "adjustImage",
    priority: 0.75,
    relatedSlugs: ["image-filters", "color-picker", "image-compare"],
  },
  {
    slug: "watermark",
    toolKey: "addWatermark",
    seoKey: "addWatermark",
    pageLocaleKey: "watermark",
    ogImage: "addWatermark",
    priority: 0.8,
    relatedSlugs: ["annotate-image", "blur-image", "photo-frame"],
  },
  {
    slug: "rounded-border",
    toolKey: "roundedBorder",
    seoKey: "roundedBorder",
    pageLocaleKey: "roundedBorder",
    ogImage: "roundedImage",
    priority: 0.8,
    relatedSlugs: ["photo-frame", "transform-image", "collage-maker"],
  },
  {
    slug: "remove-metadata",
    toolKey: "removeMetadata",
    seoKey: "removeMetadata",
    pageLocaleKey: "removeMetadata",
    ogImage: "removeMetadata",
    priority: 0.8,
    relatedSlugs: ["exif-viewer", "compress-image", "blur-image"],
  },
  {
    slug: "palette-generator",
    toolKey: "paletteGenerator",
    seoKey: "paletteGenerator",
    pageLocaleKey: "paletteGenerator",
    ogImage: "paletteGenerator",
    priority: 0.75,
    relatedSlugs: ["color-picker", "color-adjust", "image-filters"],
  },
  {
    slug: "image-compare",
    toolKey: "imageCompare",
    seoKey: "imageCompare",
    pageLocaleKey: "imageCompare",
    ogImage: "imageCompare",
    priority: 0.7,
    relatedSlugs: ["compress-image", "image-filters", "exif-viewer"],
  },
  {
    slug: "meme-generator",
    toolKey: "memeGenerator",
    seoKey: "memeGenerator",
    pageLocaleKey: "memeGenerator",
    ogImage: "memeGenerator",
    priority: 0.7,
    relatedSlugs: ["annotate-image", "photo-frame", "collage-maker"],
  },
  {
    slug: "qr-generator",
    toolKey: "qrGenerator",
    seoKey: "qrGenerator",
    pageLocaleKey: "qrGenerator",
    ogImage: "qrGenerator",
    priority: 0.8,
    relatedSlugs: ["qr-decoder", "svg-converter", "favicon-generator"],
  },
  {
    slug: "svg-converter",
    toolKey: "svgConverter",
    seoKey: "svgConverter",
    pageLocaleKey: "svgConverter",
    ogImage: "svgConverter",
    priority: 0.8,
    relatedSlugs: ["convert-image", "favicon-generator", "qr-generator"],
  },
  {
    slug: "favicon-generator",
    toolKey: "faviconGenerator",
    seoKey: "faviconGenerator",
    pageLocaleKey: "faviconGenerator",
    ogImage: "faviconGenerator",
    priority: 0.8,
    relatedSlugs: ["svg-converter", "convert-image", "resize-image"],
  },
  {
    slug: "photo-frame",
    toolKey: "photoFrame",
    seoKey: "photoFrame",
    pageLocaleKey: "photoFrame",
    ogImage: "photoFrame",
    priority: 0.7,
    relatedSlugs: ["rounded-border", "collage-maker", "watermark"],
  },
  {
    slug: "collage-maker",
    toolKey: "collageMaker",
    seoKey: "collageMaker",
    pageLocaleKey: "collage",
    ogImage: "collageMaker",
    priority: 0.8,
    relatedSlugs: ["split-image", "photo-frame", "rounded-border"],
  },
  {
    slug: "split-image",
    toolKey: "splitImage",
    seoKey: "splitImage",
    pageLocaleKey: "split",
    ogImage: "splitImage",
    priority: 0.8,
    relatedSlugs: ["collage-maker", "transform-image", "resize-image"],
  },
];

export function getToolBySlug(slug: string): ToolCatalogEntry | undefined {
  return TOOL_CATALOG.find((t) => t.slug === slug);
}

export function buildToolMetadata(lang: Locale, slug: string): Metadata {
  const entry = getToolBySlug(slug);
  if (!entry) return {};
  const dict = getDictionary(lang);
  const seo = (dict.seo as Record<string, { title: string; description: string; keywords?: string[] }>)[
    entry.seoKey
  ];
  if (!seo) return {};

  const title = seo.title.includes("PictKit") ? seo.title : `${seo.title} | PictKit`;
  return buildPageMetadata({
    lang,
    path: `/${entry.slug}`,
    title,
    description: seo.description,
    keywords: seo.keywords,
    ogImage: `/seo/${lang}/${entry.ogImage}.png`,
  });
}

export function getToolClientSlice(lang: Locale, pageLocaleKey: string) {
  const dict = getDictionary(lang);
  return {
    common: dict.common,
    tools: dict.tools,
    desc: dict.desc,
    pages: {
      [pageLocaleKey]: (dict.pages as Record<string, unknown>)[pageLocaleKey] ?? {},
    },
  };
}
