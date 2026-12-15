# From Renault Fenders to Web Coordinates: The Lineage and Craft of SVG

In 1959, a mathematician at Citroën named Paul de Casteljau was trying to solve an exasperating industrial problem. Car body designers sculpted graceful fenders out of clay, only to watch those curves subtly warp as draftsmen traced them onto paper with wooden French curves and flexible metal splines before handing them to steel-stamping shops.

De Casteljau worked out a recursive algorithm that could trace any smooth curve cleanly from just a handful of control points—though Citroën treated the discovery as a trade secret and locked it away. Three years later, in 1962, an engineer at rival automaker Renault named Pierre Bézier independently arrived at the same geometry, built it into Renault's UNISURF CAD/CAM system, and published his findings openly. His name stuck to the curves. More than sixty years on, nearly every crisp icon, logotype, and letterform on your screen still owes its outline to the mathematics of a 1960s French car body.

On the web, that geometry lives inside SVG.

## From Copperplate Engraving to Readable XML

Long before pixels existed, copperplate engravers and punchcutters thought in contours rather than grids. A burin line cut cleanly into copper stays razor-sharp no matter how closely you examine it, because the image is defined by the path of the edge itself.

In 1984, Adobe co-founders John Warnock and Chuck Geschke introduced PostScript, bringing cubic Bézier curves into desktop publishing and laser printers so typography and line art could scale freely across output devices. Seventeen years later, on September 4, 2001, the World Wide Web Consortium (W3C) published SVG 1.0 (Scalable Vector Graphics) as an official Recommendation.

Unlike binary raster files such as PNG or JPEG, an SVG is plain, human-readable XML text. Instead of recording the color of every square on a fixed grid, it stores compact geometric instructions—`M 10 80 C 40 10, 65 10, 95 80`—telling the browser where to place the pen, where to pull the control handles, and where to finish the stroke. Every time the screen resizes or switches to a higher-DPI display, the rendering engine recalculates the curve fresh at full native sharpness.

![Animation of De Casteljau's algorithm constructing a cubic Bézier curve](/content/images/articles/editorial/B_zier_3_big-51dd72c4.gif)
*Source: Phil Tregoning, Wikimedia Commons (Public Domain). Four control points generate a smooth cubic Bézier curve through recursive linear interpolation—the exact geometry behind the `C` command in an SVG `<path>`.*

## Coordinates Versus Grids

The difference between a raster image and a vector graphic is the difference between a tile mosaic and an architectural blueprint. A raster file locks its resolution at the moment of export: stretch a 100×100 pixel logo across a 4K display and every square expands into a visible staircase. An SVG stores proportions and equations, rendering with the same crispness whether it sits inside a 16-pixel browser tab or across a ten-meter exhibition wall.

![Side-by-side magnification comparing a bitmap grid against an SVG vector curve](/content/images/articles/editorial/Bitmap_VS_SVG-2b0af412.svg)
*Source: Yug and Cfaerber et al., Wikimedia Commons (CC BY-SA 2.5). Under magnification, the raster image on the left breaks into stepped pixels while the vector path on the right stays smooth.*

Because an SVG is text, it participates directly in the webpage's DOM. You do not need separate dark-mode and light-mode icon exports; setting a path's fill to `currentColor` lets a single line of CSS recolor the icon to match surrounding text. Screen readers can also parse embedded titles and labels directly, giving vector diagrams built-in accessibility that flat bitmaps lack.

| Dimension | SVG (Vector Coordinates) | PNG / JPEG / WebP (Raster Grid) |
|---|---|---|
| Scaling | Re-rendered cleanly at any magnification | Blurs or pixelates once enlarged past native dimensions |
| File weight | Governed by path complexity, not display size | Governed by pixel count and surface texture |
| Styling & DOM | Recolorable with CSS, scriptable, accessible text | Requires re-export or canvas/filter manipulation |
| Ideal subjects | Logos, UI icons, diagrams, charts, geometric art | Photographs, painted scans, rich natural textures |

## Where SVG Stops Working

Knowing when *not* to reach for SVG is just as important as knowing its strengths.

Continuous-tone photography is the clearest boundary. Auto-tracing a portrait or landscape into vectors forces software to generate tens of thousands of tiny `<path>` fragments to imitate subtle light and grain. The resulting SVG can weigh several megabytes—ten times heavier than a clean WebP—and stall the browser's vector rasterizer every time the user scrolls. Photographs, film scans, and richly textured brushwork belong in raster formats.

Two quieter caveats also deserve attention. First, typography and complex filters: if an SVG references a custom font that is not installed on the viewer's machine, the layout shifts unexpectedly; converting logo lettering to outlined paths before delivery prevents nasty surprises, and checking heavy `<filter>` effects across browsers catches subtle rendering differences. Second, security: because SVG is executable XML, an untrusted file can contain `<script>` blocks or event handlers. Never inject unverified user-uploaded SVGs directly into your page DOM—sanitize them thoroughly, or load them through an `<img>` tag, where modern browsers disable script execution by default.

## Pruning Paths Like a Printmaker

Raw SVGs exported straight from design tools usually carry dead weight: editor comments, empty `<g>` wrappers, hidden clip layers, and coordinates written out to six decimal places. Trimming that clutter regularly cuts file size in half while making the markup far easier to maintain.

A few habits keep production SVGs lean: round coordinates to one or two decimal places (imperceptible visually, substantial in byte savings), always preserve a clean `viewBox` alongside explicit width and height attributes to avoid layout shifts, and reuse repeated interface icons through `<symbol>` and `<use>` rather than duplicating identical path strings across a page.

When you need to inspect raw SVG markup, adjust fills or paths, trim redundant code, or export crisp PNG and WebP fallbacks for email clients and social platforms that refuse vector uploads, PictKit's [SVG tool](/en/svg-converter) handles the editing and conversion locally in your browser without sending design files to a remote server.
