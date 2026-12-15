/**
 * Generates public/sitemap.xml with all pages & articles in en + zh-CN.
 * - Includes rounded-border and all 23 tools
 * - annotate-image elevated to priority 0.9
 * - Real lastmod dates (article.date for articles, git log date for pages)
 * - Strictly non-trailing-slash URLs with reciprocal en / zh-CN / x-default (-> /en) hreflang
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://pictkit.com").replace(/\/+$/, "");
const LANGS = [
  { code: "en", hreflang: "en" },
  { code: "zh", hreflang: "zh-CN" },
];
const DEFAULT_LANG = "en";
const FALLBACK_DATE = "2026-12-15";

function getGitLastMod(relPath) {
  try {
    const out = execSync(`git log -1 --format=%cs -- "${relPath}"`, {
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) return out;
  } catch {
    // ignore
  }
  return FALLBACK_DATE;
}

const PAGES = [
  { path: "", priority: "1.0", file: "src/app/[lang]/page.tsx" },
  { path: "annotate-image", priority: "0.95", file: "src/legacy-pages/AnnotateImage.tsx" },
  { path: "qr-decoder", priority: "0.95", file: "src/legacy-pages/QrDecoder.tsx" },
  { path: "exif-viewer", priority: "0.95", file: "src/legacy-pages/ExifViewer.tsx" },
  { path: "color-picker", priority: "0.95", file: "src/legacy-pages/ColorPicker.tsx" },
  { path: "compress-image", priority: "0.9", file: "src/legacy-pages/CompressPage.tsx" },
  { path: "resize-image", priority: "0.9", file: "src/legacy-pages/ResizePage.tsx" },
  { path: "convert-image", priority: "0.9", file: "src/legacy-pages/ConvertImage.tsx" },
  { path: "transform-image", priority: "0.8", file: "src/legacy-pages/TransformPage.tsx" },
  { path: "image-filters", priority: "0.8", file: "src/legacy-pages/ImageFilters.tsx" },
  { path: "watermark", priority: "0.8", file: "src/legacy-pages/WatermarkPage.tsx" },
  { path: "rounded-border", priority: "0.8", file: "src/legacy-pages/RoundedBorderPage.tsx" },
  { path: "remove-metadata", priority: "0.8", file: "src/legacy-pages/RemoveMetadata.tsx" },
  { path: "qr-generator", priority: "0.8", file: "src/legacy-pages/QrGenerator.tsx" },
  { path: "svg-converter", priority: "0.8", file: "src/legacy-pages/SvgConverter.tsx" },
  { path: "favicon-generator", priority: "0.8", file: "src/legacy-pages/FaviconGenerator.tsx" },
  { path: "collage-maker", priority: "0.8", file: "src/legacy-pages/CollageMaker.tsx" },
  { path: "split-image", priority: "0.8", file: "src/legacy-pages/SplitImage.tsx" },
  { path: "blur-image", priority: "0.75", file: "src/legacy-pages/BlurPage.tsx" },
  { path: "color-adjust", priority: "0.75", file: "src/legacy-pages/ColorAdjustPage.tsx" },
  { path: "palette-generator", priority: "0.75", file: "src/legacy-pages/PaletteGenerator.tsx" },
  { path: "image-compare", priority: "0.7", file: "src/legacy-pages/ImageCompare.tsx" },
  { path: "meme-generator", priority: "0.7", file: "src/legacy-pages/MemeGenerator.tsx" },
  { path: "photo-frame", priority: "0.7", file: "src/legacy-pages/PhotoFrame.tsx" },
  { path: "resources", priority: "0.8", file: "src/data/articles.ts" },
  { path: "about", priority: "0.5", file: "src/app/[lang]/about/page.tsx" },
  { path: "manual", priority: "0.5", file: "src/app/[lang]/manual/page.tsx" },
  { path: "privacy", priority: "0.3", file: "src/app/[lang]/privacy/page.tsx" },
  { path: "terms", priority: "0.3", file: "src/app/[lang]/terms/page.tsx" },
];

// Extract article slugs + real dates from src/data/articles.ts
const articlesPath = path.resolve(__dirname, "..", "src", "data", "articles.ts");
const articlesContent = fs.readFileSync(articlesPath, "utf-8");
const articleRegex = /slug:\s*['"]([^'"]+)['"][\s\S]*?date:\s*['"](\d{4}-\d{2}-\d{2})['"]/g;
let match;
while ((match = articleRegex.exec(articlesContent)) !== null) {
  PAGES.push({
    path: `resources/${match[1]}`,
    priority: "0.7",
    lastmod: match[2],
  });
}

function generate() {
  const urls = [];

  for (const page of PAGES) {
    const pagePath = page.path ? `/${page.path}` : "";
    const lastmod = page.lastmod || getGitLastMod(page.file);

    for (const currentLang of LANGS) {
      const locUrl = `${SITE_URL}/${currentLang.code}${pagePath}`;
      const alternates = LANGS.map(
        (lang) =>
          `    <xhtml:link rel="alternate" hreflang="${lang.hreflang}" href="${SITE_URL}/${lang.code}${pagePath}"/>`
      );
      alternates.push(
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}/${DEFAULT_LANG}${pagePath}"/>`
      );

      urls.push(`  <url>
    <loc>${locUrl}</loc>
${alternates.join("\n")}
    <changefreq>weekly</changefreq>
    <priority>${page.priority}</priority>
    <lastmod>${lastmod}</lastmod>
  </url>`);
    }
  }

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;

  const outPath = path.resolve(__dirname, "..", "public", "sitemap.xml");
  fs.writeFileSync(outPath, sitemap, "utf-8");
  console.log(`✓ sitemap.xml -> ${outPath} (${PAGES.length} pages × 2 langs = ${urls.length} URLs)`);
}

generate();
