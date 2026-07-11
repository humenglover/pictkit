
---

## Why Compress Images?

Images account for over **60%** of average web page weight. An uncompressed photo can be 5-10MB, while a properly compressed one can be under 500KB — with virtually no visible difference.

---

## Lossy vs Lossless Compression

### Lossless

Lossless compression optimizes data storage without any quality loss:

- **PNG**: Uses DEFLATE algorithm. Best for icons, screenshots, text-heavy images.
- **WebP (lossless)**: Up to 26% smaller than PNG.
- **Pros**: Perfect quality preservation.
- **Cons**: Limited compression ratio (20-50% typically).

### Lossy

Lossy compression achieves dramatic size reduction by discarding information less noticeable to human vision:

- **JPEG**: The most widely used format. Quality at 80-90% is virtually indistinguishable from the original.
- **WebP (lossy)**: 25-35% smaller than JPEG at equivalent quality.
- **AVIF**: Next-generation format, even smaller than WebP.
- **Pros**: Up to 90% size reduction.
- **Cons**: Excessive compression creates visible artifacts.

---

## Recommended Settings by Use Case

| Use Case | Format | Quality | Expected Size |
|---|---|---|---|
| Web photos | WebP | 80% | ~200KB |
| Social media | JPEG | 85% | ~500KB |
| E-commerce | JPEG | 90% | ~800KB |
| Icons/Logos | PNG/SVG | Lossless | ~50KB |
| Transparency | PNG/WebP | Lossless | ~100KB |

---

> **Tip**: For web use, aim for 75-85% quality. This provides the best balance between file size and visual quality.
