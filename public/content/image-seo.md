# Image SEO: Describing and Delivering Photographs Like a Photo Editor

In March 1936, photographer Dorothea Lange walked into a pea-pickers' camp in Nipomo, California, and made the portrait that became known as *Migrant Mother*. When her negatives entered the Farm Security Administration (FSA) archive at the Library of Congress, every print traveled with a typed catalog card. Lange's original caption was brief and unsentimental: *"Destitute pea-pickers in California. Mother of seven children. Age thirty-two. Nipomo, California."*

![Dorothea Lange's Migrant Mother, March 1936](/content/images/articles/editorial/Lange-MigrantMother02-c51b5c1f.webp)
*Source: Wikimedia Commons / U.S. Library of Congress, Farm Security Administration collection (Public domain). Dorothea Lange, Nipomo, California, March 1936.*

Nearly a century later, that same archival discipline goes by the name "image SEO." To a librarian or wire-service editor, a photograph without a caption, a catalog label, or a clear provenance is effectively lost the moment it joins a million other prints. Search engine crawlers face the exact same problem on the open web. Computer vision has improved dramatically, yet search engines still lean heavily on the words you attach to an image, the name you give its file, and how quickly your page puts those pixels in front of a reader.

## Writing Alt Text with Wire-Service Discipline

Almost everyone publishing on the web knows that `<img>` tags take an `alt` attribute, yet most sites still get it wrong in one of two ways. Either the attribute is left blank or filled with lazy placeholders like `"image 1"`, or it is stuffed with clumsy search phrases like `"free online image compressor best lossless photo compression tool"`. Keyword stuffing ruins the experience for screen-reader users and looks like spam to search engines.

The best guide to writing honest Alt text is the Associated Press (AP) photo caption style. AP cutlines follow a strict first-sentence rule: describe plainly what is actually happening inside the frame (who, what, where) in concrete terms, without adjectives that flatter the photo or editorialize for the reader.

Applied to a webpage, the test is simple: imagine reading the page aloud over the phone to someone who cannot see the screen. Instead of writing `"WebP compression result"`, describe what the viewer actually sees:

`alt="Side-by-side detail comparison of a street photograph saved as a 2.4MB JPEG versus a 118KB WebP"`

Just as important is knowing when to stay silent. Purely decorative dividers, background textures, and ornamental flourishes carry no information; giving them an empty attribute (`alt=""`) tells screen readers to skip past them cleanly. Good Alt text respects the reader's attention.

## File Names: Labeling the Negative Before Filing

No museum archivist labels a glass-plate sleeve `untitled_04821_final_v2.jpg`. Yet most web servers are still full of camera defaults like `IMG_4821.JPG` or `Screenshot_20260312.png`.

Google reads image URLs and filenames as a lightweight contextual clue. It is not the heaviest ranking factor on a page, but it is one of the cheapest habits to get right. Before uploading, rename files using lowercase words separated by hyphens that name the subject plainly, such as `webp-vs-jpeg-compression-comparison.webp` instead of `IMG_4821_FINAL_V2.png`. Avoid spaces, underscores, and random hashes. Clean filenames help crawlers parse what an image depicts, and six months later they make your own asset folder far easier to maintain.

## Formats, Dimensions, and LCP

Image SEO is never only about appearing in Google Images; it directly shapes how the entire page performs in search. One of Google's Core Web Vitals, **Largest Contentful Paint (LCP)**, measures how long it takes the main visible element on screen to finish rendering. On most articles, product listings, and landing pages, that LCP element is the hero image.

If a slot that renders at 800 pixels wide is served a 4000-pixel, 4.5MB uncompressed PNG, mobile visitors on a shaky connection stare at empty space for seconds. Search engines treat slow loading as a poor page experience for good reason.

Three practical steps solve most of the problem. First, serve photographs in modern formats such as **WebP** or **AVIF**, which typically cut file weight by a third or more compared with traditional JPEG at comparable visual quality. Second, resize images to the maximum width the layout actually needs before publishing. Running assets locally through PictKit's [image resizer](/en/resize-image) and [image compressor](/en/compress-image) takes seconds and shrinks multi-megabyte originals down to a few dozen or hundred kilobytes. Third, always include explicit `width` and `height` attributes on your `<img>` tags so the browser reserves the exact aspect ratio before the image arrives, preventing text from jumping downward mid-read (Cumulative Layout Shift, or CLS).

## Lazy Loading vs. the Eager Hero Image

Adding `loading="lazy"` has become reflex for many front-end developers, and that reflex has created one of the most common self-inflicted LCP bugs on the web: lazy-loading the hero image at the top of the page.

Normally, the browser's preload scanner spots the hero `<img>` as soon as it parses the HTML and starts fetching it immediately. Putting `loading="lazy"` on that above-the-fold image tells the browser to hold off until layout finishes and confirms the image is in view, delaying your LCP for no benefit.

The split is straightforward. Keep `loading="lazy"` for body illustrations further down the page so they do not compete for initial bandwidth. For the primary above-the-fold hero image, omit lazy loading and add `fetchpriority="high"` to signal that the browser should fetch it ahead of secondary resources:

```html
<!-- Above-the-fold hero image: fetch immediately with high priority -->
<img
  src="/images/webp-vs-jpeg-compression-comparison.webp"
  alt="Side-by-side detail comparison of a street photograph saved as a 2.4MB JPEG versus a 118KB WebP"
  width="1200"
  height="675"
  fetchpriority="high"
>

<!-- Below-the-fold illustration: defer until near viewport -->
<img
  src="/images/darkroom-workflow-diagram.webp"
  alt="Diagram comparing local browser image processing against cloud upload workflows"
  width="1200"
  height="675"
  loading="lazy"
>
```

## Structured Data and Image Sitemaps

Once the individual image files and markup are clean, two site-level signals help search engines discover and classify them reliably.

First, add **structured data**. On articles and product pages, populate the `image` property inside your JSON-LD `Article` or `Product` markup (and use `ImageObject` when you want to specify dimensions or licensing metadata). Place each image close to the paragraph that discusses it, and add a brief visible caption whenever context helps. Search engines read surrounding text alongside the image itself.

![Image search metadata and page structure example](/content/images/articles/image-seo-2.jpg)
*Descriptive file names, surrounding copy, and structured metadata work together to make images discoverable in search.*

Second, consider an **image sitemap**. If your site hosts galleries, portfolios, or images loaded dynamically via JavaScript that crawlers might miss on a shallow pass, you can extend your existing `sitemap.xml` with Google's image namespace (`xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"`) and list key assets under `<image:image>` and `<image:loc>`.

## Checking What Actually Works

You do not have to guess whether image optimization is paying off. A few weeks after publishing, open the Performance report in Google Search Console and switch the Search Type filter from "Web" to **"Image"** to inspect impressions, clicks, and the queries that surface your visuals. Pair that with a quick Lighthouse or DevTools check to confirm your hero image is the LCP element, loads eagerly, and arrives at a sensible byte size.

Image SEO is not an algorithmic trick. When Dorothea Lange typed the place, year, and subject onto an FSA catalog card, she was making sure a future reader could still find one face inside a vast archive. Naming a file plainly, writing an honest Alt description, and delivering a crisp, lightweight image is the same practical craft carried onto the web.

## Further Reading

- [Google Search Central: Google Images SEO Best Practices](https://developers.google.com/search/docs/appearance/google-images)
- [Google Search Central: Image Sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps)
- [MDN: The img Element and Accessibility](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img)
- [Schema.org: ImageObject](https://schema.org/ImageObject)
