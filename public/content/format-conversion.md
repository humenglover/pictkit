# Forty Years Behind Three Letters: How Image Formats Evolved and When to Convert

On December 28, 1994, a joint announcement sent a jolt through the early web. Unisys, which held the patent on the LZW compression algorithm, and CompuServe declared that software developers reading or writing GIF files would henceforth owe licensing royalties.

For the seven years since CompuServe engineer Steve Wilhite's team had introduced GIF87a in June 1987, a generation of web builders had treated the format like public air. Overnight, programmers realized that those three letters after a filename are never merely a technical label. Every image format is a time capsule of the bandwidth, hardware, legal battles, and visual habits of the era that produced it.

Once you know what each format was invented to solve, choosing when and how to convert becomes straightforward.

## A Patent Storm That Gave Birth to PNG

Within days of the Unisys announcement, in January 1995, developer Thomas Boutell and a loose coalition of engineers on the Usenet newsgroup `comp.graphics` began designing a patent-free replacement. Half-seriously, they nicknamed it "PNG's Not GIF."

On October 1, 1996, the World Wide Web Consortium (W3C) published PNG 1.0 (Portable Network Graphics) as an official Recommendation. Built around the royalty-free DEFLATE lossless algorithm, PNG broke free from GIF's 256-color ceiling to support full 24-bit true color. Just as decisive for designers was its 8-bit alpha channel: where GIF pixels could only be completely opaque or completely invisible (leaving jagged halos on colored backgrounds), PNG allowed 256 gradations of translucency, letting glass reflections and soft drop shadows melt naturally into any page underneath.

![Demonstration of PNG's 8-bit alpha transparency over a checkerboard](/content/images/articles/editorial/PNG_transparency_demonstration_1-8a059907.webp)
*Source: Daniel G., Ed g2s, and CyberShadow (POV-Ray), Wikimedia Commons (CC BY-SA 3.0). Translucent dice cast smooth, semi-transparent shadows across the checkerboard, a gradation impossible under GIF's 1-bit binary transparency.*

Three decades later, whenever an image depends on crisp typography, sharp line art, or partial transparency over shifting backgrounds, PNG remains the baseline reference.

## The Language of Photographs and the Newer Codecs

Before GIF and PNG battled over graphics and transparency, continuous-tone photography had already found its own home. Finalized in 1992 as ISO/IEC 10918-1, JPEG gave up transparency and lossless guarantees to concentrate entirely on natural light and shadow, using chroma subsampling and 8×8 Discrete Cosine Transform blocks. It unified digital cameras, photo labs, and the early web, yet carried the constraints of 1992 forward with it: no alpha channel, and visible blocking or edge ringing once pushed to tight bitrates.

As mobile networks tightened the pressure on page weight, engineers looked to video compression for answers. On September 30, 2010, Google unveiled WebP, derived from VP8 intra-frame video coding. For the first time, a single mainstream web format combined lossy compression, lossless mode, and full alpha transparency, routinely trimming 25–35% off JPEG sizes at comparable visual quality. In February 2019, the Alliance for Open Media (AOMedia) followed with AVIF. Built on the royalty-free AV1 video codec, it pushed compression efficiency further still while adding native 10- and 12-bit color depth and HDR support.

![Visual comparison of WebP, JPEG, and lossless encoding at comparable bitrates](/content/images/articles/editorial/Webp_-_Jpeg_-_Lossless_comparative-67419386.webp)
*Source: Christophe Mehay, Wikimedia Commons (CC BY-SA 3.0). At tight bitrates, modern intra-frame prediction preserves smoother gradients and cleaner edges than legacy 8×8 JPEG blocks.*

## Mapping the Four Everyday Formats

Strip away the historical detours, and daily raster work comes down to four formats. Choosing among them depends on matching the container to the picture's structure and destination, not chasing the newest standard.

| Format | Introduced | Compression | Transparency | Best Fit and Practical Limits |
|---|---|---|---|---|
| JPEG | 1992 | Lossy | No | Universal compatibility; photos, email attachments, legacy print and office tools |
| PNG | 1996 | Lossless | Yes (8-bit alpha) | Sharp text, UI screenshots, exact pixels, and smooth alpha overlays |
| WebP | 2010 | Lossy / lossless | Yes | Everyday web workhorse across modern browsers for both photos and graphics |
| AVIF | 2019 | Lossy / lossless | Yes | Smallest files at equal quality, ideal for hero imagery; slower to encode |

As for GIF, outside a few legacy niches, short animations now belong in MP4/WebM video or animated WebP, while crisp logos and interface icons belong in vector SVG.

## The Rules and Traps of Converting Formats

Format conversion is not alchemy; information only flows reliably in one direction.

Moving from a lossless master to a lossy delivery format is clean and controlled. Taking a 5 MB PNG retouched photograph and exporting it as WebP or JPEG at quality 82 shrinks it to roughly 300 KB with virtually no visible change.

Going the other way, converting an already compressed JPEG into PNG, is a classic false economy. PNG's lossless stream faithfully preserves every JPEG block artifact and halo already baked into the pixels, restoring nothing while multiplying the file size five to ten times. Chaining lossy conversions (JPEG to WebP, then back to JPEG) compounds quantization errors with each hop. Whenever you switch formats, return to the highest-quality original master you have.

Two quieter traps often show up only after export. First is alpha flattening: convert a transparent PNG directly into JPEG, and the encoder has to fill every transparent pixel with a solid matte (usually harsh white or black), turning soft shadows into abrupt outlines. Second is color management: phone photographs captured in Display P3 look washed out on standard screens if a converter strips the embedded ICC profile without translating the pixels into sRGB first.

When you need to convert a folder of assets cleanly among JPEG, PNG, WebP, and AVIF while inspecting transparency and output weight, PictKit's [image format converter](/en/convert-image) runs locally in your browser and exports individual files or a single ZIP without uploading your originals to a server.

## A Calm Strategy for Real-World Publishing

You do not need a complicated matrix to get format choices right on most projects.

Keep vector logos and interface icons as SVG instead of rasterizing them prematurely. Save text-heavy screenshots and technical diagrams as PNG or lossless WebP so thin strokes stay crisp. Use WebP as your steady default for articles and galleries; reach for AVIF inside an HTML `<picture>` element when hero images dominate your page load. And whenever a file is headed into an email client, a slide deck, a print shop, or an unpredictable recipient's inbox, 1992's JPEG remains the most dependable passport you can carry.
