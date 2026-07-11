---

## Why Responsive Images Matter

The average web page is over 2MB, with images accounting for more than half. Serving the right image size to each device dramatically improves load times and user experience.

---

## Core Techniques

### The `srcset` Attribute

```html
<img src="photo-800.jpg"
     srcset="photo-400.jpg 400w,
             photo-800.jpg 800w,
             photo-1200.jpg 1200w"
     sizes="(max-width: 600px) 100vw, 50vw"
     alt="Responsive photo">
```

The browser automatically selects the best image based on device width and pixel density.

### The `<picture>` Element

```html
<picture>
  <source srcset="photo.webp" type="image/webp">
  <source srcset="photo.jpg" type="image/jpeg">
  <img src="photo.jpg" alt="Fallback image">
</picture>
```

Serve modern formats to capable browsers with a reliable fallback.

---

## Choosing the Right Format

| Format | Best For | Browser Support |
|---|---|---|
| WebP | General use, photos | 97%+ |
| AVIF | Smallest files, HDR | 93%+ |
| JPEG | Maximum compatibility | 100% |
| PNG | Transparency, graphics | 100% |

---

## Quick Wins

1. **Always provide multiple sizes**: At least 2x for retina displays
2. **Use WebP as primary**: Fall back to JPEG/PNG
3. **Lazy load**: Add `loading="lazy"` to off-screen images
4. **Set explicit dimensions**: Prevent layout shift during loading

> A well-implemented responsive image strategy can cut page weight by 50% or more.
