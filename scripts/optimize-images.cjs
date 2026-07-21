/**
 * Image Optimization Script
 * Optimizes article images and SEO images with near-lossless compression.
 *
 * PNG: lossless compression (compressionLevel 9 + effort 10)
 * JPG: mozjpeg re-encode at quality 82
 * GIF: gifsicle lossy optimization at level 20
 *
 * Usage: node scripts/optimize-images.cjs
 */

const sharp = require('sharp');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ARTICLES_DIR = path.resolve(__dirname, '..', 'public', 'content', 'images', 'articles');
const SEO_DIR = path.resolve(__dirname, '..', 'public', 'seo');
const BACKUP_DIR = path.resolve(__dirname, '..', 'public', 'content', 'images', 'articles_backup');

const GIFSICLE_PATH = (() => {
  try {
    return require.resolve('gifsicle/vendor/gifsicle.exe');
  } catch {
    try {
      return require.resolve('gifsicle');
    } catch {
      console.warn('[WARN] gifsicle not found, skipping GIF optimization');
      return null;
    }
  }
})();

function formatSize(bytes) {
  if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  if (bytes >= 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return bytes + ' B';
}

function color(text) {
  return `\x1b[33m${text}\x1b[0m`;
}

function green(text) {
  return `\x1b[32m${text}\x1b[0m`;
}

function red(text) {
  return `\x1b[31m${text}\x1b[0m`;
}

async function optimizePNG(filePath) {
  const originalSize = fs.statSync(filePath).size;
  const image = sharp(filePath);
  const metadata = await image.metadata();

  let pipeline;

  // For PNGs, use max compression (truly lossless)
  pipeline = image.png({
    compressionLevel: 9,
    effort: 10,
    palette: true,
    colors: 256,
    dither: 0,
  });

  const optimized = await pipeline.toBuffer();

  // If optimized is larger (rare but possible), keep original
  if (optimized.length >= originalSize) {
    return { saved: 0, kept: true };
  }

  fs.writeFileSync(filePath, optimized);
  return { saved: originalSize - optimized.length, kept: false };
}

async function optimizeJPG(filePath) {
  const originalSize = fs.statSync(filePath).size;
  const image = sharp(filePath);
  const metadata = await image.metadata();

  const optimized = await image
    .jpeg({
      quality: 82,
      mozjpeg: true,
      trellisQuantisation: true,
      overshootDeringing: true,
      optimizeScans: true,
    })
    .toBuffer();

  if (optimized.length >= originalSize) {
    return { saved: 0, kept: true };
  }

  fs.writeFileSync(filePath, optimized);
  return { saved: originalSize - optimized.length, kept: false };
}

function optimizeGIF(filePath) {
  if (!GIFSICLE_PATH) return { saved: 0, kept: true };

  const originalSize = fs.statSync(filePath).size;
  const tmpPath = filePath + '.tmp.gif';

  try {
    // lossy=20 is conservative, O3 is max optimization, colors 256 keeps quality
    execSync(`"${GIFSICLE_PATH}" --lossy=20 -O3 --colors 256 "${filePath}" -o "${tmpPath}"`, {
      stdio: 'pipe',
      timeout: 30000,
    });

    if (!fs.existsSync(tmpPath)) {
      return { saved: 0, kept: true };
    }

    const newSize = fs.statSync(tmpPath).size;

    // Only replace if smaller
    if (newSize >= originalSize) {
      fs.unlinkSync(tmpPath);
      return { saved: 0, kept: true };
    }

    fs.unlinkSync(filePath);
    fs.renameSync(tmpPath, filePath);
    return { saved: originalSize - newSize, kept: false };
  } catch (err) {
    // Clean up temp file on error
    if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    console.warn(red(`  GIF optimization failed: ${path.basename(filePath)} - ${err.message}`));
    return { saved: 0, kept: true };
  }
}

async function optimizeFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const basename = path.basename(filePath);

  try {
    if (ext === '.png') {
      return await optimizePNG(filePath);
    } else if (ext === '.jpg' || ext === '.jpeg') {
      return await optimizeJPG(filePath);
    } else if (ext === '.gif') {
      return optimizeGIF(filePath);
    }
  } catch (err) {
    console.warn(red(`  Failed to optimize ${basename}: ${err.message}`));
    return { saved: 0, kept: true };
  }
  return { saved: 0, kept: true };
}

async function main() {
  console.log('='.repeat(65));
  console.log('  Image Optimization Script');
  console.log('  PNG: lossless max compression | JPG: mozjpeg q82 | GIF: lossy=20');
  console.log('='.repeat(65));

  // ── Article Images ──
  console.log(`\n${color('[Article Images]')} ${ARTICLES_DIR}\n`);

  if (!fs.existsSync(ARTICLES_DIR)) {
    console.error(red('Article images directory not found!'));
  } else {
    // Create backup
    if (!fs.existsSync(BACKUP_DIR)) {
      fs.cpSync(ARTICLES_DIR, BACKUP_DIR, { recursive: true });
      console.log(`Backup created: ${BACKUP_DIR}\n`);
    } else {
      console.log(`Backup already exists: ${BACKUP_DIR}\n`);
    }

    const files = fs.readdirSync(ARTICLES_DIR)
      .filter(f => {
        const ext = path.extname(f).toLowerCase();
        return ['.png', '.jpg', '.jpeg', '.gif'].includes(ext);
      })
      .sort((a, b) => fs.statSync(path.join(ARTICLES_DIR, b)).size - fs.statSync(path.join(ARTICLES_DIR, a)).size);

    console.log(`Found ${files.length} image files to optimize\n`);

    let totalSaved = 0;
    let totalProcessed = 0;
    let totalKept = 0;

    for (const file of files) {
      const filePath = path.join(ARTICLES_DIR, file);
      const originalSize = fs.statSync(filePath).size;
      const label = formatSize(originalSize).padStart(9);

      process.stdout.write(`  ${label}  ${file} ... `);

      const result = await optimizeFile(filePath);

      if (result.kept) {
        console.log(red('already optimal'));
        totalKept++;
      } else {
        const pct = originalSize > 0 ? ((result.saved / originalSize) * 100).toFixed(0) : 0;
        console.log(green(`-${formatSize(result.saved)} (${pct}%)`));
        totalSaved += result.saved;
        totalProcessed++;
      }
    }

    console.log(`\n  ${color('Summary:')} ${totalProcessed} optimized, ${totalKept} kept, ${green('saved ' + formatSize(totalSaved))}`);
  }

  // ── SEO Images ──
  console.log(`\n${color('[SEO / OG Images]')} ${SEO_DIR}\n`);

  let seoTotalSaved = 0;
  let seoProcessed = 0;
  let seoKept = 0;

  for (const lang of ['en', 'zh']) {
    const langDir = path.join(SEO_DIR, lang);
    if (!fs.existsSync(langDir)) continue;

    const files = fs.readdirSync(langDir)
      .filter(f => f.endsWith('.png'))
      .sort((a, b) => fs.statSync(path.join(langDir, b)).size - fs.statSync(path.join(langDir, a)).size);

    console.log(`  ${lang}/ (${files.length} files)`);

    for (const file of files) {
      const filePath = path.join(langDir, file);
      const originalSize = fs.statSync(filePath).size;

      process.stdout.write(`    ${formatSize(originalSize).padStart(7)}  ${file} ... `);

      try {
        const optimized = await sharp(filePath)
          .png({
            compressionLevel: 9,
            effort: 10,
            palette: true,
            colors: 256,
            dither: 0,
          })
          .toBuffer();

        const savings = originalSize - optimized.length;

        if (savings <= 0) {
          console.log(red('already optimal'));
          seoKept++;
        } else {
          fs.writeFileSync(filePath, optimized);
          const pct = ((savings / originalSize) * 100).toFixed(0);
          console.log(green(`-${formatSize(savings)} (${pct}%)`));
          seoTotalSaved += savings;
          seoProcessed++;
        }
      } catch (err) {
        console.log(red(`error: ${err.message}`));
        seoKept++;
      }
    }
  }

  console.log(`\n  ${color('SEO Summary:')} ${seoProcessed} optimized, ${seoKept} kept, ${green('saved ' + formatSize(seoTotalSaved))}`);

  // ── Grand Total ──
  const grandTotal = totalSaved + seoTotalSaved;
  console.log(`\n${'='.repeat(65)}`);
  console.log(`  ${color('GRAND TOTAL SAVED:')} ${green(formatSize(grandTotal))}`);
  console.log(`${'='.repeat(65)}\n`);

  if (grandTotal > 0) {
    console.log('Optimization complete! Check results and remove backup when ready:');
    console.log(`  rm -rf "${BACKUP_DIR}"\n`);
  }
}

main().catch(err => {
  console.error(red('Fatal error:'), err);
  process.exit(1);
});
