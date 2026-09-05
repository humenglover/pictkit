# Large Image Performance: Editing High-Resolution Photos in the Browser

High-resolution photos can use hundreds of megabytes of memory after decoding. This makes browser-based editing challenging on low-powered devices. This guide explains why large images are expensive, how to process them smoothly, and what to check before exporting.

## Why Large Images Are Expensive

An uncompressed image uses four bytes per pixel. A 6000x4000 photo becomes roughly 96MB in memory. Additional copies for preview, filters, or undo history increase memory use further.

## Canvas and Browser Limits

Browsers have maximum canvas dimensions and memory limits. Very large canvases can fail or make the browser unstable. The practical solution is to process a preview at a reduced size and render the full-resolution result only when needed.

## Techniques for Smooth Editing

### Downsampled Preview

Edit and display a reduced version during interaction. Apply the final processing at full resolution only for export.

### Web Workers and OffscreenCanvas

Move CPU-intensive work to Web Workers. OffscreenCanvas allows drawing and processing outside the main thread, which keeps the interface responsive.

### Avoid Repeated Full-Size Operations

Do not re-encode the full image on every slider change. Update the preview quickly and run the full pipeline once at export.

### Manage Memory

Release old canvases, avoid keeping many full-size copies, and limit undo history for very large images.

## What to Check Before Export

- Final resolution matches the intended use
- Preview and export settings are consistent
- Filters are applied to the correct resolution
- File format and quality match the platform
- The exported file opens correctly

## A Practical Large-Image Checklist

- Measure the decoded size before processing so you can plan memory usage.
- Keep the interactive preview at a reduced resolution.
- Run heavy processing in Web Workers and use OffscreenCanvas when possible.
- Release unused object URLs and canvases after each step.
- Limit undo history for very large files.
- Export at the final resolution only once, rather than repeatedly re-encoding.

This checklist helps you avoid the most common causes of slow editors and browser crashes when working with high-resolution photos.

Even with these techniques, test the workflow on the weakest device your audience is likely to use. A setting that is smooth on a desktop can still be slow on a mid-range phone, so the preview resolution and worker strategy should be chosen with that device in mind.

## FAQ

**Can every browser edit a 6000x4000 photo?**
Modern browsers can, but performance depends on memory and hardware. Low-powered devices may be slow.

**Why does my editor become slow with large images?**
Decoding, copying, and filtering large pixel buffers is CPU- and memory-intensive. Use downsampled previews and workers.

**Should I reduce the original resolution?**
Only if the final use does not need it. Keep the original file and export at the required size.

**Does PictKit handle large images?**
Yes. PictKit uses previews, workers, and efficient rendering to keep the interface responsive while processing large photos.

## Further Reading

- [MDN: OffscreenCanvas](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas)
- [MDN: Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)
- [Web.dev: Image memory and performance](https://web.dev/learn/images)
