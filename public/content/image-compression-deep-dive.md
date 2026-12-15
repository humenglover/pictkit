# The Craft of Compromise: The Physiology and Mathematics Behind Image Compression

In 1974, Nasir Ahmed, an electrical engineer at Kansas State University, together with T. Natarajan and K. R. Rao, published a brief paper in the *IEEE Transactions on Computers* introducing the Discrete Cosine Transform (DCT). Few readers outside signal processing paid much attention at the time. Eighteen years later, that compact equation became the engine of the JPEG standard—and quietly decided how almost every photograph on the modern web is stored and seen.

Thirty-six years earlier still, in 1938, the French engineer Georges Valensi patented a method for transmitting color television over existing monochrome channels. His problem was intensely practical: how do you squeeze color into narrow radio bandwidth without breaking millions of black-and-white sets? Valensi's solution was to split the picture into brightness and color, preserving sharp detail in brightness while allowing color to blur slightly. More than eight decades later, every time a photograph loads on your phone or laptop, the codec underneath is still relying on Valensi's intuition and Ahmed's math.

Image compression is not merely the mechanical act of shrinking a file. It is a craft of selective omission built on the quirks of human vision. Knowing what an encoder actually discards—and why—produces far cleaner results than blindly dragging a quality slider down to 60.

## The Division of Labor on the Retina

To understand why an encoder can throw away huge portions of a photograph without anyone noticing, it helps to look at the eye itself. In 1990, Christine A. Curcio and her colleagues published a landmark anatomical mapping of the human retina in the *Journal of Comparative Neurology*. Across an average human retina, they counted roughly 92 million rod cells and only about 4.6 million cone cells. Rods are exquisitely sensitive to changes in luminance—light and shadow, texture and edge—while cones, responsible for color discrimination, are outnumbered roughly twenty to one and densely packed only in the central fovea.

Human vision is acutely alert to brightness and surprisingly forgiving about fine color boundaries.

When the Joint Photographic Experts Group finalized the JPEG standard (ISO/IEC 10918-1) in 1992, it encoded that biological asymmetry into its very first step. Rather than compressing red, green, and blue channels equally, JPEG converts RGB into the YCbCr color space: `Y` carries luminance, while `Cb` and `Cr` carry blue-difference and red-difference chroma. Next comes chroma subsampling—most commonly 4:2:0—where the `Y` channel keeps every single pixel, while `Cb` and `Cr` are halved both horizontally and vertically, so each 2×2 group of four pixels shares a single color sample.

Before any frequency math even begins, three-quarters of the color data is gone. At normal viewing distance on a photograph, the eye barely registers the loss.

![Grand Teton barns photograph decomposed into Y, Cb, and Cr channels](/content/images/articles/editorial/Barns_grand_tetons_YCbCr_separation-456613a8.webp)
*Source: Mike1024, Wikimedia Commons (Public Domain). When the full image is separated into luminance (Y) and chroma (Cb, Cr), nearly all structural edges and textures reside in the monochrome Y channel, while the color channels remain soft and low-contrast.*

That same division of labor explains why a landscape photograph survives 4:2:0 subsampling gracefully while crimson text on a deep blue button looks smudged. Landscapes are anchored by luminance contrast; crisp colored typography with similar brightness values loses its sharp edges the moment chroma resolution is cut in half.

## An Eight-by-Eight Chessboard of Cosine Waves

After color separation, JPEG divides the canvas into a grid of 8×8 pixel blocks and applies Nasir Ahmed's two-dimensional Discrete Cosine Transform to each square. The operation is analogous to taking a complex orchestral chord and breaking it down into individual pure pitches.

Inside each 8×8 block, the top-left coefficient represents the average brightness of the entire square (the DC component), while coefficients toward the bottom-right represent increasingly rapid, fine-grained oscillations (high frequencies). Any 8×8 patch of a real photograph—a patch of sky, a cheek, a brick joint—can be reconstructed as a weighted sum of the 64 cosine basis patterns shown below.

![The 64 two-dimensional 8x8 Discrete Cosine Transform basis patterns used in JPEG](/content/images/articles/editorial/Dctjpeg-93825737.webp)
*Source: Wikimedia Commons (Public Domain). Smooth low-frequency transitions sit at the top left; rapid high-frequency checkerboards occupy the bottom right.*

The actual "lossy" step happens immediately afterward during **quantization**. The encoder divides each of the 64 frequency coefficients by a value from a quantization table and rounds the result to the nearest integer. Low-frequency coefficients at the top left are divided by small numbers and kept intact; high-frequency coefficients at the bottom right are divided by much larger numbers, turning subtle high-frequency details into zeros. Once a block is mostly zeros, Huffman entropy coding can pack it into a remarkably tiny stream of bits.

The quality setting (1–100) simply scales how aggressive that quantization table is. Push it too low, and whole blocks flatten out until the 8×8 grid itself becomes visible across smooth skies. Around high-contrast edges such as dark branches or crisp letterforms, abruptly truncated cosine waves create rippling halos known as mosquito noise.

## From Palettes to Modern Encoders

Not every image belongs inside an 8×8 frequency grid. Woodcuts, UI screenshots, diagrams, and crisp typography rely on exact pixel edges that DCT quantization immediately muddies. For those, engineers turned to lossless streams and palette quantization.

PNG's DEFLATE compression never drops a pixel; it predicts neighboring values and packs repeated byte sequences. Even so, a 24-bit lossless PNG can stay stubbornly heavy. In 1982, Paul Heckbert presented his median-cut color quantization algorithm at SIGGRAPH: group all colors in an image inside a three-dimensional color cube, repeatedly slice the longest axis into smaller boxes until you have an optimal 256-color palette, and apply error-diffusion dithering to keep gradients smooth. Modern tools like `pngquant` descend directly from Heckbert's work, trimming transparent UI graphics by 60–70% with almost no visible banding.

Lossy codecs have evolved along parallel lines. In March 2014, Mozilla released `mozjpeg`, introducing trellis quantization and progressive scan optimization to shrink files by roughly 5–15% while staying completely readable by every 1992-era JPEG decoder. Deeper leaps borrowed from video compression: Google introduced WebP in September 2010 based on VP8 intra-frame coding, and the Alliance for Open Media finalized AVIF in February 2019 using the royalty-free AV1 video codec. Instead of locking every picture into rigid 8×8 tiles, both formats adapt block sizes to the image content and predict pixels from neighboring blocks before encoding the residual, preserving smoother tonal transitions at much lower bitrates.

| Format | Core Mechanism | Alpha Transparency | Strengths and Limits |
|---|---|---|---|
| JPEG / mozjpeg | 8×8 DCT + quantization | No | Universal compatibility; prone to blocking and ringing at low quality |
| PNG (lossless / quantized) | DEFLATE prediction / median-cut palette | Yes (8-bit alpha) | Razor-sharp text and line art; heavy for full-resolution photography |
| WebP | VP8 intra-frame / lossless dictionary | Yes | Versatile lossy and lossless modes; typically 25–35% smaller than JPEG |
| AVIF | AV1 variable-block intra-frame | Yes | Smallest files at equal quality, HDR and wide gamut; slower to encode |

## Why Dimensions Come Before the Quality Slider

The most common mistake in web image prep is taking a 6000×4000 (24-megapixel) camera file, leaving its dimensions untouched, and crushing the quality slider down to 40% to hit a target file size.

The arithmetic exposes the flaw immediately. A 6000×4000 frame holds 24 million pixels. If the article layout displays it at 1200×800, only 960,000 pixels are actually needed—the original carries twenty-five times more pixel data than the page can show. Leaving all those redundant pixels in place while dropping quality to 40% forces the encoder to strip away tonal nuance and micro-contrast across an oversized canvas, leaving banded skies and noisy shadows in a file that is still unnecessarily heavy.

Flip the order instead. Downsample the image cleanly to 1600 or 1920 pixels wide (generous enough for high-DPI displays), then encode it at quality 80–85 in WebP or mozjpeg. The resulting file is often one-tenth the size of the original, while skin tones, foliage, and gentle gradients look unmistakably cleaner than a full-size image mangled at low quality.

To test that trade-off directly without uploading raw files to a remote server, you can set the target width first in PictKit's [image resizer](/en/resize-image) and then inspect the encoded result pixel-for-pixel in the [image compressor](/en/compress-image), both running entirely inside your browser.

## Keeping the Master and Trusting the Eye

A darkroom printer would never make an exhibition print from a third-generation copy negative, and digital files follow the same rule. Every lossy save leaves subtle quantization errors behind; open a compressed JPEG, tweak it, and re-save it three times, and those errors compound like analog tape dubs until the image turns muddy.

The disciplined workflow is straightforward: archive the untouched master (RAW, lossless TIFF, or original camera file) separately, and generate every web, email, or social derivative directly from that master in a single pass. Before publishing, look past the kilobyte counter and inspect the output at 100% magnification—check smooth skies for banding, subtle shadows for color shifts, and sharp edges for halos. The final judge of compression is never a metric; it is the eye looking back at the screen.
