# Responsive Images: From Darkroom Contact Sheets to `<picture>`

In print photography, nobody ever made a single plate do every job. A photographer started by laying strips of 35mm negatives directly onto silver-gelatin paper to make a 1:1 contact sheet for loupe editing. Magazine production desks made halftone plates sized to a single column or a double-page spread. Only a gallery wall or an outdoor lightbox called for a meter-wide enlargement. No sane printer would try to stuff a billboard plate into a pocket paperback.

![A 35mm black-and-white film contact sheet](/content/images/articles/editorial/B_W_35mm_Film_Contact_Sheet._Surrey_UK-ae200e65.webp)
*Source: Wikimedia Commons (CC BY-SA 3.0), photographed by Si Griffiths. A 35mm black-and-white film contact sheet—in print culture, different viewing contexts always called for different physical formats.*

For the first twenty years of the web, however, that is almost exactly what we did. In 2010, designer Ethan Marcotte coined "Responsive Web Design," using fluid grids and CSS media queries so a single webpage could reshape itself gracefully across phones, tablets, and desktop monitors. Typography and layout adapted right away, while HTML's venerable `<img>` tag stayed stubbornly static. It accepted one `src` URL—meaning a visitor on a 375-pixel phone and a visitor on a 27-inch monitor downloaded the exact same file.

## 2011–2014: The Grassroots Battle for Responsive Images

Once smartphones and high-density Retina displays went mainstream, that limitation became painful. Ship a small image, and desktop Retina screens looked soft; ship a 2400-pixel desktop hero to everyone, and mobile readers burned through megabytes of cellular data just to shrink the file down to a pocket screen.

In late 2011, frustrated by the slow pace of formal standards bodies, front-end developers organized on their own. Led by **Mat Marquis** alongside **Jason Grigsby** and hundreds of working developers, the **Responsive Images Community Group (RICG)** formed as an independent W3C Community Group. Borrowing the structure of HTML5's `<video>` element, they proposed a new `<picture>` element, while **Scott Jehl** and collaborators built **Picturefill**, a JavaScript polyfill so teams could prove the pattern on live sites before browsers implemented it natively.

The path to standardization was anything but smooth. By mid-2012, browser engineers and WHATWG editors favored a terser `srcset` attribute directly on `<img>` instead of wrapping images in `<picture>`, sparking a sharp public debate between practitioners and spec authors. The deadlock broke in June 2012 with what became known as **Florian's Compromise**, proposed by CSS Media Queries editor **Florian Rivoal**: rather than picking one syntax, the spec combined both. `srcset` (later paired with `sizes`) would handle **resolution switching**, letting the browser choose the best file; `<picture>` would handle **art direction** (serving different crops for different viewports) and **format fallback** (such as AVIF and WebP). By 2014, major browsers began shipping native support, closing the last big gap in responsive web design.

## Why Sending a 2400px Hero to a 375px Phone Hurts Twice

Plenty of sites still take the shortcut of uploading one 2400-pixel hero image and shrinking it on mobile with `width: 100%; height: auto;`. The layout looks fine, but the hidden cost is steep.

Do the quick math. A 2400×1350 photograph, even with moderate compression, easily weighs 400KB to 800KB. A phone with a 375px CSS viewport at 2x device pixel ratio only needs roughly 750 physical pixels of width to look razor-sharp—an 800px WebP of the same scene often weighs 40KB to 70KB. Shipping the 2400px desktop master sends seven to ten times more bytes over the wire, and then forces the phone to decode more than three million pixels into memory just to scale them down, dragging down Largest Contentful Paint (LCP) and scroll responsiveness.

## Two Tools, Two Clear Jobs

Once you remember the RICG split, responsive image markup becomes straightforward.

### 1. Same Crop, Different Widths: `srcset` and `sizes`

When every viewport shows the same photograph and only the pixel width changes, stay with a single `<img>` tag. List your candidate files with width descriptors (`w`), and tell the browser how wide the image will render at different screen widths using `sizes`:

```html
<img
  src="/images/harbor-1200.webp"
  srcset="
    /images/harbor-600.webp 600w,
    /images/harbor-1200.webp 1200w,
    /images/harbor-2000.webp 2000w
  "
  sizes="(min-width: 1024px) 800px, 100vw"
  width="1200"
  height="800"
  alt="Wooden fishing boats moored at a misty harbor pier at dawn"
>
```

Here `sizes` tells the browser: on viewports 1024px and wider, this image occupies 800px; on narrower screens, it spans 100% of the viewport. The browser multiplies that rendered width by the screen's pixel density and picks the best candidate from `srcset`.

### 2. Different Formats or Different Crops: `<picture>`

When you want to serve modern formats like AVIF or WebP with a JPEG fallback, or swap a wide desktop landscape for a tighter portrait crop on phones, use `<picture>`:

```html
<picture>
  <source
    media="(max-width: 640px)"
    srcset="/images/exhibition-portrait-800.webp"
    type="image/webp"
  >
  <source
    srcset="/images/exhibition-wide-1600.avif"
    type="image/avif"
  >
  <source
    srcset="/images/exhibition-wide-1600.webp"
    type="image/webp"
  >
  <img
    src="/images/exhibition-wide-1600.jpg"
    width="1600"
    height="900"
    alt="Black-and-white silver-gelatin prints hung along a white gallery wall"
  >
</picture>
```

The browser picks the first `<source>` whose media query and MIME type it supports, and falls back safely to the `<img>` if none match.

## A Practical Breakpoint Workflow

Not every tiny UI icon needs a multi-size matrix. Focus your effort on **above-the-fold hero images** and **full-width editorial photographs**, where the byte savings are largest.

For most articles, three widths cover almost every real device: **600px** (narrow cards and standard-density mobile), **1200px** (high-density phones and standard article columns), and **2000px** (wide desktop heroes and Retina displays). If your site does not sit behind an automated image CDN, exporting those three widths locally with PictKit's [image resizer](/en/resize-image) and [image compressor](/en/compress-image) in WebP takes only a minute before publishing.

After wiring up the markup, open your browser's Network tab, emulate both mobile and desktop viewports, and verify that the browser actually fetches the smaller file on small screens—and confirm that `width` and `height` are set so the layout stays rock-steady while images arrive. From contact sheets to `srcset`, the medium changed, but the craft rule stayed the same: give every frame the plate it actually needs.

## Further Reading

- [Web.dev: Responsive Images](https://web.dev/learn/images/responsive-images)
- [MDN: Responsive Images](https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images)
- [MDN: The picture Element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/picture)
