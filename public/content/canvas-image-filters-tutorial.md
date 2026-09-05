# Building Image Filters with HTML5 Canvas: A Practical Tutorial

HTML5 Canvas makes it possible to apply filters such as grayscale, brightness, contrast, and blur directly in the browser. This is useful for image editors, preview tools, and client-side workflows where uploading images should be avoided. This tutorial explains the core concepts and shows how to build reliable filters.

## How Canvas Image Filters Work

Canvas gives you access to pixel data through `getImageData()`. Each pixel is represented by red, green, blue, and alpha values. A filter changes those values according to a formula, then writes the result back with `putImageData()`.

## A Basic Grayscale Filter

```js
function grayscale(imageData) {
  const data = imageData.data
  for (let i = 0; i < data.length; i += 4) {
    const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
    data[i] = data[i + 1] = data[i + 2] = gray
  }
  return imageData
}
```

## Common Filters

| Filter | Basic approach |
|---|---|
| Grayscale | Weighted average of RGB channels |
| Brightness | Add or subtract a constant |
| Contrast | Scale values around the midpoint |
| Invert | Replace each channel with 255 minus its value |
| Blur | Average neighboring pixels |

## Performance Tips

- Process the preview at a reduced resolution.
- Move heavy work into Web Workers.
- Avoid calling `getImageData()` more often than needed.
- Cache the original pixel data so filters can be re-applied without accumulating errors.

## Preserving Image Quality

When exporting, render at the target resolution and avoid repeated lossy encoding. For screenshots and graphics with text, PNG or lossless WebP preserves sharp edges.

## Practical Tips

When building filters, keep the preview pipeline separate from the export pipeline. During preview, work on a downsampled copy and update only the visible canvas. During export, apply the same operations to the full-resolution image once. This approach keeps the interface responsive and avoids accumulating quality loss.

It is also useful to expose the filter as a function that takes the original pixel data and returns the result. This makes it easier to test individual filters, compare different settings, and reuse the same logic in a Web Worker. For each new filter, verify the output against a known reference image before integrating it into the editor.

If the filter is part of a larger editor, keep the current settings in a small state object and re-run the filter from the original data whenever a setting changes. This prevents filters from compounding on each other and makes undo behavior predictable.

## FAQ

**Does Canvas processing require uploading images?**
No. With the File API, the image can be read directly in the browser.

**Why does my filter make the image look worse over time?**
If you apply a filter to already-filtered data repeatedly, errors accumulate. Always start from the original pixel data.

**Can I filter very large images?**
Yes, but memory and performance depend on the device. Use downsampled previews and Web Workers.

**What is the best format for export?**
Use PNG or lossless WebP for graphics and screenshots. Use JPEG or WebP for photos when file size matters.

## Further Reading

- [MDN: CanvasRenderingContext2D](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D)
- [MDN: ImageData](https://developer.mozilla.org/en-US/docs/Web/API/ImageData)
- [MDN: Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)
