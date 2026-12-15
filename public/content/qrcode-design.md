# Black and White on a Go Board: The Engineering and Craft of QR Code Design

It is hard to get through an ordinary day without encountering a QR code. They sit on coffee sleeves, museum wall labels, train tickets, and book jackets—tight little squares of dark and light modules waiting for a phone lens.

Because they have become so familiar, designers often fall into one of two traps when placing them on posters or packaging: either dropping a harsh black-and-white block awkwardly onto a refined layout, or over-styling the code with pastel gradients, cramped borders, and oversized logos until thousands of printed brochures turn out to be unscannable. Designing a QR code that looks intentional and scans effortlessly begins by revisiting a Japanese factory office in 1994, where the square was first invented.

## 1994: A Lunch-Break Go Board and the 1:1:3:1:1 Ratio

In the early 1990s, Denso (a Toyota Group supplier whose subsidiary later became Denso Wave) faced a stubborn factory bottleneck. Conventional one-dimensional barcodes held only about twenty alphanumeric characters, forcing workers to affix up to ten separate barcodes to a single box of auto parts and scan them one by one until their wrists ached.

Engineer Masahiro Hara and his small team were tasked with finding a faster alternative. One afternoon during his lunch break, Hara was playing a game of Go. Looking down at the black and white stones arranged across the wooden grid, he realized a code did not have to read in a single horizontal strip—a two-dimensional matrix could store vastly more information in both directions at once.

![Black and white stones arranged on a Go board, echoing the two-dimensional matrix inspiration behind QR codes](/content/images/articles/editorial/1280px-Go_--_2021_--_6732-d949a396.webp)

*Black and white stones on a Go board—the visual spark behind Masahiro Hara's 1994 two-dimensional matrix concept at Denso Wave. Source: Dietmar Rabich, via Wikimedia Commons (CC BY-SA 4.0).*

Capacity, however, was only half the problem. Parts boxes moving down a production line rarely arrive straight, and a scanner had to recognize the code instantaneously from any 360-degree angle without being tricked by nearby lettering, shipping diagrams, or logos. Hara's team surveyed mountains of printed matter—newspapers, magazines, packaging, and flyers—measuring which alternating sequence of black and white widths appeared least frequently in print. They landed on a remarkably rare ratio: **1 : 1 : 3 : 1 : 1** (black, white, black, white, black).

They built that ratio into square "finder patterns" placed at three corners of the grid. From any direction, the moment a scanner sweeps across a 1:1:3:1:1 crossing, it locks onto the three corners and reads the code at high speed. Released in 1994 as the *Quick Response* (QR) code, the invention might have stayed locked inside automotive factories had Denso Wave not made a remarkable decision: although it held the patent, the company chose **not to enforce patent royalties** for anyone implementing the open specification (later standardized as ISO/IEC 18004). That single act of openness turned an industrial parts label into a global visual utility.

![QR code structure diagram highlighting the three 1:1:3:1:1 finder patterns, timing patterns, data area, and quiet zone](/content/images/articles/editorial/QR_Code_Structure_Example_3-8a855db1.svg)

*Anatomy of a QR code, illustrating the three 1:1:3:1:1 corner finder patterns, timing tracks, format information, data/error-correction modules, and outer quiet zone. Source: Bobmath, via Wikimedia Commons (CC BY-SA 3.0).*

## Respecting the Scanner's Eye Before Styling

Once you see the anatomy above, almost every scanning failure makes immediate sense. Cameras do not judge aesthetics; they rely on a handful of non-negotiable optical and mathematical rules.

The first is the **quiet zone**. Every QR code requires a clean, empty margin at least four modules wide on all four sides. Packing decorative frames, background patterns, or captions right up against the outer edge confuses the scanner as it hunts for the 1:1:3:1:1 corner markers. Giving the code generous white space protects scan reliability and makes the surrounding graphic layout look far calmer.

The second is **contrast and polarity**. A QR code does not have to stay pure black on pure white—deep navy on cream, forest green on warm kraft paper, or espresso brown on pale sand often sits much more naturally inside a brand palette. What matters is luminance contrast: dark modules must stay unmistakably darker than their lighter background. Pale gray on white, yellow on white, or red on dark brown routinely fail under dim cafe lighting or glossy laminate glare. A quick sanity check is to convert your artwork to grayscale; if the modules still snap cleanly apart, the contrast is sound.

The third rule lives in the math: **Reed-Solomon error correction**. Every QR code embeds redundant recovery data at one of four levels—**L** (roughly 7% recoverable), **M** (15%), **Q** (25%), and **H** (30%). This redundancy is what allows a small centered brand logo to sit inside a QR code without breaking it: mathematically, the scanner treats the logo as damaged data and reconstructs the missing modules.

Higher error correction, however, is not free. Moving from M to H adds more redundant blocks, packing the grid more densely—which can cause ink bleed to fuse tiny squares together on business cards or small labels. For clean, logo-free codes with short URLs, **M** strikes the best balance. Reserve **Q** or **H** for codes carrying a centered logo or facing rough wear on outdoor signage and packaging, keeping any center emblem under roughly 15%–20% of the code area and strictly clear of the three corner finder patterns.

## Testing Before the Press Run

Before styling anything, shorten the encoded URL whenever possible: fewer characters produce a simpler, roomier grid that remains scannable at smaller print sizes. When creating branded codes with custom colors, quiet zones, and centered icons, you can generate them locally in your browser with PictKit's [QR code generator](/en/qr-generator) and verify the output immediately using the [QR code decoder](/en/qr-decoder). Before committing to a full print run, always test a real printout at its smallest physical size on the actual paper stock or packaging using several different phones.

More than three decades ago, Masahiro Hara saw quiet order and speed inside a Go board's grid. Honor those same three boundaries—quiet zone, contrast, and error correction—and a QR code will sit comfortably inside any design while doing its job the instant a camera lifts.
