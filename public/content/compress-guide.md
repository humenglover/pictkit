# Keeping the Light, Shedding the Weight: A Practical Guide to Compressing Images

When a seasoned pressman inspects a magazine proof, he reaches for an 8x loupe. He knows instinctively that the same negative requires a different halftone screen on newsprint than it does on coated art paper: push fine dots onto porous newsprint and the ink simply bleeds together; hold back on coated stock and you waste the paper's tonal range.

Compressing images for screens asks for the same kind of judgment. A straight-from-camera full-frame JPEG easily weighs six or eight megabytes, heavy enough to stall a reader on a commuter train. Yet crush that same file down to fifty kilobytes without care, and quiet skies fracture into bands while fine hair smears into mush. Good compression is knowing where to stop: light enough to load quickly, faithful enough that the viewer sees the photograph rather than the codec.

## What Compression Actually Removes

Lossy formats shrink a four-megabyte photograph to 300 kilobytes not by blindly deleting pixels, but by taking advantage of how human vision works: they hold tightly onto brightness transitions while loosening up on subtle high-frequency texture and fine color boundaries.

That trade-off is anything but linear. Dropping a JPEG or WebP quality slider from 100 down to 82 routinely cuts file weight by more than half while leaving the picture virtually indistinguishable at normal viewing distance. Push much lower, down to 50 or 30, and the math begins to show: the 8×8 pixel grid surfaces across smooth tones, and delicate edges start to fray.

![Gradual decrease in JPEG compression quality from left to right](/content/images/articles/editorial/Felis_silvestris_silvestris_small_gradual_decrea-3b09941a.webp)
*Source: Original photograph by Michael Gäbler, derivative comparison by AzaToth, Wikimedia Commons (CC BY 3.0). Moving from high quality on the left to aggressive compression on the right, fine fur and foliage soften first before breaking into visible blocks.*

Almost every photograph has a sweet spot just before that cliff. Raising quality above it bloats the file for imperceptible gain; pushing below it saves only a handful of kilobytes at the cost of visible damage. The craft lies in finding that bend in the curve.

## Set the Dimensions Before Touching Quality

A common mistake is taking a 6000×4000 (24-megapixel) camera file, leaving its pixel dimensions untouched, and yanking the quality slider down to 40% to make it smaller.

Most article columns run between 700 and 1200 pixels wide. Even accounting for 2x high-density displays, a width of 1600 to 2000 pixels gives the screen everything it can resolve. Keeping 6000 pixels across while forcing quality to 40% asks the browser to decode twenty-five times more pixels than it needs, all of them scarred by heavy quantization. Reverse the sequence: resize the canvas cleanly to its real display width first, then encode at quality 78 to 85. The file ends up smaller than the full-size low-quality version, and every gradient and edge looks visibly cleaner.

A second fork in the road separates photographs from crisp graphics. Standard lossy JPEG relies on 4:2:0 chroma subsampling, keeping every brightness sample while cutting color resolution in half both horizontally and vertically. On landscapes and portraits, that compromise is nearly invisible. On UI screenshots, charts, or sharp colored text, halving chroma resolution immediately leaves faint halos along thin strokes.

![Common YCbCr chroma subsampling grids: 4:4:4, 4:2:2, and 4:2:0](/content/images/articles/editorial/Common_chroma_subsampling_ratios_YCbCr_CORRECTED-7f87601b.svg)
*Source: Mackenziemacaroni, Wikimedia Commons (CC BY-SA 4.0). Under 4:2:0 subsampling, four neighboring pixels share a single chroma sample, which is ideal for continuous-tone photography but harsh on thin colored typography.*

For screenshots, diagrams, and transparent logos, stop wrestling with JPEG quality sliders. Reach instead for lossless PNG, an 8-bit palette-quantized PNG (built on Paul Heckbert's median-cut approach, as in `pngquant`), or lossless WebP. Picking the right container solves more than tuning parameters ever will.

## Judging Each Subject on Its Own Terms

No single quality number fits every job. A hero photograph anchoring the top of a page demands more tonal fidelity than a small card thumbnail in a grid. Use the table below as a starting point, then let the image itself have the final word.

| Use Case | Target Long Edge | Preferred Format | Quality Range | What to Watch |
|---|---|---|---|---|
| Editorial & blog photography | 1400–1920 px | WebP / AVIF (JPEG fallback) | 78–85 | Clean sky gradients, intact shadow texture |
| Product & e-commerce shots | 1200–2000 px | WebP / high-quality JPEG | 82–90 | Fabric weave, specular highlights, true brand color |
| Social media uploads | Match platform cap (1080–2048 px) | JPEG / WebP | 85–92 | Leave headroom for platform re-encoding |
| UI screenshots & text graphics | Native 1x or 2x | PNG (lossless or quantized) | Lossless / 256 colors | Crisp letterforms, zero mosquito noise |
| Grid thumbnails & previews | 400–800 px | WebP / JPEG | 68–75 | Keep individual files around 30–60 KB |

Social platforms deserve special caution. Nearly all of them re-encode your file the moment you hit publish. If you upload an image already squeezed to quality 65, the platform's second pass compounds the artifacts into a gritty mess. Uploading at the platform's preferred width and a healthy quality of 85–90 gives the downstream encoder clean material to work with.

## Proofing the Output Like a Contact Print

Before saving and moving on, look past the percentage-saved badge and inspect the output at 100% zoom. Four checkpoints catch almost every defect: first, scan skies, painted walls, and soft studio backdrops for stair-stepped banding; second, check hair, foliage, and fabric weave to make sure fine texture has not turned waxy; third, look around street signs, book spines, or interface text for rippling halos; fourth, watch for dull or shifted color, which usually means an embedded Display P3 or Adobe RGB profile was stripped without first converting the pixels to sRGB.

When you have a batch of similar photographs to prepare, test your width and quality on one or two demanding frames first, such as a sunset gradient or a detailed portrait, before applying the same recipe across the whole folder. In PictKit's [image compressor](/en/compress-image), you can resize, set a quality level or exact kilobyte target, and sweep a split-screen slider across the before-and-after pixels right inside your browser, with none of your files ever leaving your machine.

## Habits That Quietly Ruin Files

A handful of seemingly harmless shortcuts cause most of the avoidable damage in everyday web publishing.

The most stubborn is re-saving an already compressed JPEG after minor edits. Lossy quantization errors stack with every generation; three or four round-trips leave a once-crisp photograph looking permanently hazy. Even for a quick crop, go back to the untouched master whenever you have it.

The second is exporting camera photographs as PNG on the assumption that "lossless" automatically means better. PNG's prediction filters were never built for natural photographic noise; a routine street photo balloons to seven or eight megabytes in PNG while looking no sharper than a well-tuned WebP a tenth its size.

Finally, pay attention to metadata. Straight-out-of-camera files routinely carry lens data, timestamps, and exact GPS coordinates. Stripping EXIF metadata during web export trims dead weight and protects privacy, while keeping your original archive copy untouched on your own drive preserves the full shooting record.
