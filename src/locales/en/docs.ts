export default {
  seo: {
    manual: {
      title: "User Guide - How to Use PictKit Browser Image Tools | PictKit",
      description:
        "Complete guide to PictKit's 19 local browser image tools: supported formats, performance tips for high-resolution photos, keyboard shortcuts, and how client-side processing keeps your files private.",
      keywords: ["PictKit guide", "online image tools manual", "browser photo editor help"],
    },
    privacy: {
      title: "Privacy Policy | PictKit",
      description:
        "PictKit Privacy Policy: all images are processed locally inside your browser and never uploaded to servers. Full disclosure of cookies, Google AdSense opt-out controls, and GDPR/CCPA user rights.",
      keywords: ["PictKit privacy policy", "local image processing privacy", "GDPR", "CCPA", "Google AdSense"],
    },
    terms: {
      title: "Terms of Service | PictKit",
      description:
        "PictKit Terms of Service explaining client-side image processing, user copyright ownership, acceptable use rules, disclaimers, and third-party advertising disclosures.",
      keywords: ["PictKit terms of service", "user agreement", "copyright ownership", "disclaimer"],
    },
    about: {
      title: "About PictKit - Privacy-First Browser Image Toolkit | PictKit",
      description:
        "Learn why we built PictKit as a 100% client-side image toolkit with 19 free tools. Zero server uploads, transparent architecture, and calm, fast tools for photographers, designers, and developers.",
      keywords: ["about PictKit", "client-side image tools", "privacy-first photo editor"],
    },
  },
  manual: {
    title: "Tool manual",
    lastUpdated: "Last Updated: 2026-12-15",
    sections: [
      {
        title: "1. Overview",
        content:
          "Welcome to PictKit (pictkit.com). PictKit is a collection of 19 free, browser-based image processing tools engineered to run entirely on your own device.\n\nEvery file you open is decoded, edited, and exported locally in browser memory. Nothing is uploaded to a remote server, and no copy of your image is ever stored by us.",
      },
      {
        title: "2. All 19 Tools at a Glance",
        content:
          "PictKit organizes its 19 standalone tools into four practical groups:\n\n**Basic Ops (4)**\n- [Compress Image](/en/compress-image) (batch JPG, PNG, WebP compression & exact KB target size)\n- [Resize Image](/en/resize-image) (exact pixels, percentage, max long/short edge with aspect lock)\n- [Crop & Rotate](/en/transform-image) (free or locked ratios, 90° rotation, horizontal/vertical flip)\n- [Rounded Corners & Border](/en/rounded-border) (corner radius, circle avatars, borders, padding & shadows)\n\n**Filter & Adjust (4)**\n- [Blur & Pixelate](/en/blur-image) (Gaussian blur, mosaic censor, tilt-shift, motion & radial blur)\n- [Photo Color Adjustment](/en/color-adjust) (real-time brightness, contrast, exposure, highlights, shadows, saturation & warmth)\n- [Image Color Picker](/en/color-picker) (11×11 pixel magnifier, HEX/RGB/HSL/CMYK & WCAG contrast)\n- [Palette Generator](/en/palette-generator) (extract 3–12 dominant colors, Tailwind/CSS tokens & color-blindness preview)\n\n**Mark & Info (5)**\n- [Image Annotation](/en/annotate-image) (drag-to-draw arrows, rectangles, circles, lines, freehand pen, text & layers)\n- [EXIF Viewer](/en/exif-viewer) (inspect camera model, lens, aperture, shutter, ISO, timestamps & GPS)\n- [Remove Metadata](/en/remove-metadata) (batch strip EXIF & GPS location data without re-compressing)\n- [Add Watermark](/en/watermark) (custom text, logo & diagonal tiled copyright watermarks)\n- [Image Compare](/en/image-compare) (interactive split slider & side-by-side diff view)\n\n**Combine & Convert (6)**\n- [QR Code Decoder](/en/qr-decoder) (scan uploaded or pasted QR screenshots locally with batch history)\n- [QR Code Generator](/en/qr-generator) (live preview for URL, text, Wi-Fi, vCard, email & phone; PNG/SVG export)\n- [Photo Collage Maker](/en/collage-maker) (2–25 photo grid templates plus vertical/horizontal long-image stitching)\n- [Split Image](/en/split-image) (3×3 grid presets, custom rows/columns & draggable split lines)\n- [SVG Editor & Converter](/en/svg-converter) (split code/preview, transform, minify & 1x–4x PNG export)\n- [Favicon Generator](/en/favicon-generator) (square crop, browser tab mockup & full 16px–512px PNG/ICO/manifest ZIP)",
      },
      {
        title: "3. Getting Started",
        content:
          "**Step 1: Pick a Tool**\nOpen any tool from the top navigation menu, homepage index, or quick search (Ctrl/Cmd + K).\n\n**Step 2: Load Images**\nClick to browse, drag and drop files directly onto the canvas, or paste from your clipboard with Ctrl+V.\n\n**Step 3: Adjust & Export**\nTune settings in the desktop left inspector or mobile bottom dock with instant live preview, then export straight to your device.",
      },
      {
        title: "4. Privacy & Local Execution",
        content:
          "Because PictKit runs strictly inside your browser:\n- Images and EXIF metadata are never transmitted to any server\n- We have no technical access to inspect, store, or analyze your files\n- Closing or refreshing the tab clears all in-memory images automatically, so remember to download your final export first",
      },
      {
        title: "5. Formats & Performance Tips",
        content:
          "- Common input formats: JPG / JPEG, PNG, WebP, SVG (varies by tool)\n- Common output formats: JPG, PNG, WebP, SVG, ICO, and batch ZIP archives\n- For smooth performance on large photos, keep individual files under 30–50 MB and batches under 20–50 images\n- Modern versions of Chrome, Edge, Safari, and Firefox provide the fastest Canvas and Web Worker throughput",
      },
      {
        title: "6. Support & Feedback",
        content:
          "Found a bug or have a suggestion? Reach out anytime:\n\nEmail: shengqiangwang666@gmail.com",
      },
    ],
  },
  privacy: {
    title: "Privacy Policy",
    lastUpdated: "Last Updated: 2026-12-15",
    sections: [
      {
        title: "1. Introduction",
        content:
          "Welcome to PictKit (https://pictkit.com, \"we\", \"our\", or \"the Service\").\n\nPictKit is built on a strict local-first architecture: **the images and files you open in our tools are never uploaded to our servers**. All decoding, editing, and exporting happen locally inside your browser.\n\nTo keep PictKit free and sustainably maintained, we may display advertisements through third-party partners (such as Google AdSense) and measure aggregate site traffic. This Privacy Policy explains how cookies, anonymous technical logs, and advertising preferences work.",
      },
      {
        title: "2. Scope & Legal Compliance",
        content:
          "This Privacy Policy applies to all visitors worldwide using pictkit.com and is designed to align with applicable data protection laws and publisher standards, including:\n- European Union General Data Protection Regulation (GDPR) & UK GDPR\n- California Consumer Privacy Act (CCPA) / California Privacy Rights Act (CPRA)\n- Personal Information Protection and Electronic Documents Act (PIPEDA)\n- Google AdSense Publisher Policies and required privacy disclosures",
      },
      {
        title: "3. Zero-Upload Image Handling",
        content:
          "- **No Uploads**: Your photos, screenshots, QR images, and EXIF metadata remain strictly in your device's browser memory.\n- **No Storage**: We do not store, log, inspect, or share any image you process.\n- **Zero Access**: Neither PictKit nor any third party can view the contents of your local files.",
      },
      {
        title: "4. Cookies & Local Browser Storage",
        content:
          "We use lightweight cookies and browser LocalStorage for two purposes:\n- **Essential & Preference Storage**: Remembering your language (English/Chinese), light or dark theme, cookie consent choice, and local-only QR decoder history stored solely on your device.\n- **Advertising & Analytics Cookies**: Third-party vendors, including Google, may use cookies to serve relevant ads based on prior visits to this site or other websites across the Internet.",
      },
      {
        title: "5. Google AdSense & Third-Party Advertising",
        content:
          "PictKit may serve advertisements provided by **Google AdSense** and its certified advertising partners:\n\n- **Third-Party Vendors**: Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to pictkit.com or other websites.\n- **Google Advertising Cookies**: Google's use of advertising cookies (such as the DoubleClick / DART cookie) enables it and its partners to serve ads to users based on their visit to this site and/or other sites on the Internet.\n- **Opting Out of Personalized Ads**:\n  - You can opt out of personalized advertising anytime by visiting [Google Ads Settings](https://adssettings.google.com/).\n  - You may also opt out of third-party vendors' personalized ad cookies via [www.aboutads.info](https://www.aboutads.info) or, in Europe, [Your Online Choices](https://www.youronlinechoices.com/).\n- For details on how Google uses information from partner sites, please review [Google Privacy & Terms](https://policies.google.com/technologies/ads).",
      },
      {
        title: "6. Edge Logs & Analytics",
        content:
          "Static hosting infrastructure (Cloudflare Pages) and aggregate analytics may process non-personally identifiable technical metrics (such as browser type, viewport size, referrer, and response latency) strictly to prevent abuse, diagnose outages, and improve page speed.",
      },
      {
        title: "7. EEA & UK Rights (GDPR)",
        content:
          "If you reside in the European Economic Area (EEA) or the United Kingdom, you have the right to access, rectify, erase, or restrict processing of personal data and to withdraw consent for advertising cookies at any time via our cookie consent banner, your browser settings, or Google Ads Settings.",
      },
      {
        title: "8. California Privacy Rights (CCPA / CPRA)",
        content:
          "- PictKit **does not sell** your personal information or image data.\n- Where third-party advertising cookies may be treated as cross-context behavioral advertising, California residents can opt out at any time through [Google Ads Settings](https://adssettings.google.com/) or by enabling Global Privacy Control (GPC) signals in their browser.",
      },
      {
        title: "9. Children's Privacy",
        content:
          "PictKit is not directed to children under 13 (or the applicable minimum age in your jurisdiction), and we do not knowingly collect personal information from children.",
      },
      {
        title: "10. Updates & Contact",
        content:
          "We may revise this Privacy Policy as our tools or applicable regulations evolve. Any changes will appear on this page with an updated effective date.\n\nIf you have questions about this Privacy Policy or data compliance, please contact us at:\nEmail: shengqiangwang666@gmail.com",
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    lastUpdated: "Last Updated: 2026-12-15",
    sections: [
      {
        title: "1. Acceptance of Terms",
        content:
          "Welcome to PictKit (https://pictkit.com). By accessing or using our website, image tools, or guides, you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree, please discontinue use of the site.",
      },
      {
        title: "2. Service Description",
        content:
          "PictKit provides 19 free, browser-based image processing tools (compress, resize, crop/rotate, rounded border, blur, color adjustment, color picker, palette generator, annotation, EXIF viewer, metadata remover, watermark, image compare, QR decoder/generator, collage, split, SVG editor, and favicon generator) along with educational guides.\n\nBecause all processing executes locally on your device, performance and maximum supported image dimensions depend on your browser and hardware.",
      },
      {
        title: "3. Intellectual Property & User Content",
        content:
          "- **Site Property**: PictKit's interface design, source code, branding, and original editorial guides are protected by applicable intellectual property laws and may not be mirrored or commercially redistributed without permission.\n- **Your Files**: You retain 100% ownership and copyright over every image you process with PictKit. Because your files never leave your device, we make no claim to, nor store any copy of, your content.",
      },
      {
        title: "4. Acceptable Use",
        content:
          "You agree to use PictKit lawfully and not to process material that infringes third-party copyrights or violates applicable laws, nor to disrupt site availability through automated abuse.",
      },
      {
        title: "5. Disclaimers & Third-Party Ads",
        content:
          "- **Provided \"As Is\"**: PictKit is offered free of charge on an \"as is\" and \"as available\" basis without express or implied warranties of uninterrupted operation or fitness for a particular commercial purpose.\n- **Local Backup Responsibility**: Because editing occurs in browser memory, refreshing or closing a tab clears unsaved work. Always keep backups of original files and download exports promptly.\n- **Third-Party Advertising**: PictKit may display advertisements from third-party networks such as Google AdSense. External sites and ad destinations are governed by their own terms and privacy policies.",
      },
      {
        title: "6. Changes & Contact",
        content:
          "We may update these Terms of Service from time to time; updates take effect upon posting on this page.\n\nQuestions regarding these terms may be sent to:\nEmail: shengqiangwang666@gmail.com",
      },
    ],
  },
};
