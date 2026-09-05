/**
 * Generates public/sitemap.xml with all tool pages in both languages.
 *
 * Usage:
 *   node scripts/generate-sitemap.js
 *
 * Runs automatically after `npm run build` via the "postbuild" script.
 */

const fs = require("fs")
const path = require("path")

// Load .env file if it exists
try {
  const envFile = fs.readFileSync(path.resolve(__dirname, "..", ".env"), "utf8")
  envFile.split("\n").forEach(line => {
    const m = line.match(/^\s*([^#\s=]+)\s*=\s*(.+)\s*$/)
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim()
  })
} catch (_) { }

const SITE_URL = process.env.VITE_SITE_URL || process.env.SITE_URL || "https://pictkit.com"
const LANGS = [
  { code: "zh", hreflang: "zh-CN" },
  { code: "en", hreflang: "en-US" },
]
const DEFAULT_LANG = "zh"
const TODAY = new Date().toISOString().split("T")[0]

const PAGES = [
  { path: "",                   priority: "1.0" },
  { path: "compress-image",     priority: "0.9" },
  { path: "resize-image",       priority: "0.9" },
  { path: "transform-image",    priority: "0.8" },
  { path: "convert-image",      priority: "0.9" },
  { path: "image-filters",      priority: "0.8" },
  { path: "blur-image",         priority: "0.7" },
  { path: "color-adjust",       priority: "0.7" },
  { path: "watermark",          priority: "0.8" },
  { path: "remove-metadata",    priority: "0.8" },
  { path: "exif-viewer",        priority: "0.7" },
  { path: "color-picker",       priority: "0.7" },
  { path: "palette-generator",  priority: "0.7" },
  { path: "image-compare",      priority: "0.7" },
  { path: "meme-generator",     priority: "0.6" },
  { path: "annotate-image",     priority: "0.6" },
  { path: "qr-generator",       priority: "0.8" },
  { path: "qr-decoder",         priority: "0.8" },
  { path: "svg-converter",      priority: "0.8" },
  { path: "favicon-generator",  priority: "0.8" },
  { path: "photo-frame",        priority: "0.6" },
  { path: "collage-maker",      priority: "0.8" },
  { path: "split-image",        priority: "0.8" },
  { path: "manual",             priority: "0.5" },
  { path: "privacy",            priority: "0.3" },
  { path: "terms",              priority: "0.3" },
  { path: "about",              priority: "0.5" },
  { path: "resources",          priority: "0.8" },
]

// Dynamically extract article slugs from articles.ts
try {
  const articlesPath = path.resolve(__dirname, '..', 'src', 'data', 'articles.ts');
  const articlesContent = fs.readFileSync(articlesPath, 'utf-8');
  
  // Use regex to find all slug: 'some-slug' or slug: "some-slug"
  const slugRegex = /slug:\s*['"]([^'"]+)['"]/g;
  let match;
  while ((match = slugRegex.exec(articlesContent)) !== null) {
    const slug = match[1];
    PAGES.push({ path: `resources/${slug}`, priority: "0.7" });
  }
} catch (error) {
  console.warn("Could not read articles.ts to dynamically add articles to sitemap:", error.message);
}

function generate() {
  const urls = []

  for (const page of PAGES) {
    const pagePath = page.path ? `/${page.path}` : ""
    
    // For each page, we must create a <url> block for EVERY language variant
    for (const currentLang of LANGS) {
      const locUrl = `${SITE_URL}/${currentLang.code}${pagePath}`

      const alternates = []
      for (const lang of LANGS) {
        alternates.push(
          `    <xhtml:link rel="alternate" hreflang="${lang.hreflang}" href="${SITE_URL}/${lang.code}${pagePath}"/>`
        )
      }
      alternates.push(
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}/${DEFAULT_LANG}${pagePath}"/>`
      )

      urls.push(`  <url>
    <loc>${locUrl}</loc>
${alternates.join("\n")}
    <changefreq>weekly</changefreq>
    <priority>${page.priority}</priority>
    <lastmod>${TODAY}</lastmod>
  </url>`)
    }
  }

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join("\n")}
</urlset>
`

  // Write to both public/ (source for next build) and dist/ (immediate deploy)
  const baseDir = path.resolve(__dirname, "..")
  for (const target of ["public", "dist"]) {
    const outPath = path.resolve(baseDir, target, "sitemap.xml")
    fs.writeFileSync(outPath, sitemap, "utf-8")
    console.log(`✓ sitemap.xml → ${outPath}`)
  }

  console.log(`  ${PAGES.length} pages × ${LANGS.length} languages = ${PAGES.length * LANGS.length} URLs`)
}

generate()
