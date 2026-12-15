import { SITE_NAME } from '@/constants/site';
export default {
  seo: {
    manual: {
      title: "User Guide - Free Online Image Tools Tutorial | PictKit",
      description: "Complete user guide for Image Tools. Learn how to compress, convert, resize, and crop images. Master pipeline workflow and all available tools with step-by-step instructions.",
      keywords: ["user guide", "tutorial", "image tools guide", "documentation", "help manual", "how to use", "image processing tutorial"],
    },
    privacy: {
      title: "Privacy Policy | PictKit",
      description: "Image Tools privacy policy. Learn about our privacy-first architecture: all images processed locally, never uploaded to servers, zero data collection. Full GDPR and CCPA compliance.",
      keywords: ["privacy policy", "data protection", "GDPR compliance", "CCPA", "information security", "privacy statement", "data privacy"],
    },
    terms: {
      title: "Terms of Service | PictKit",
      description: "Image Tools terms of service. Understand the rules, rights, and obligations when using our free online image processing tools. Legal agreements and disclaimers.",
      keywords: ["terms of service", "terms and conditions", "user agreement", "legal terms", "disclaimer", "copyright", "service agreement"],
    },
    about: {
      title: "About PictKit - Browser-Based Image Toolkit | PictKit",
      description: "About Image Tools. Learn about the development team, project background, and WebAssembly-powered architecture behind this free online image processing toolkit.",
      keywords: ["about", "image tools", "development team", "WebAssembly", "image processing", "open source tools", "project info"],
    },
  },
  manual: {
    title: "Manual",
    lastUpdated: "Last Updated: 2026-07-09",
    sections: [
      {
        title: "1. Introduction",
        content: "Welcome to our local image processing tool. This tool is a browser-based online image processing platform designed to provide a fast, secure, and efficient image editing experience.\n\nAll image uploading, processing, and exporting are completed entirely within your local browser. Your images are never uploaded to any server, nor is your image content saved, maximizing your data security and privacy.\n\nThis tool is suitable for common image processing tasks such as image compression, format conversion, resizing, cropping, and applying filters. It also supports multi-step pipeline processing, allowing you to complete multiple consecutive operations at once to improve workflow efficiency."
      },
      {
        title: "2. Core Features",
        content: "Our platform mainly provides two categories of tools.\n\n**Image Pipeline (Workflow)**\nPipeline tools allow you to chain multiple image processing steps into a complete workflow.\n\nFor example:\n> Compress Image → Resize → Crop → Apply Filter → Export\n\nEach processing step retains its history, so you can continue adding new tools or go back and modify previous parameters, achieving a continuous and efficient image editing experience.\n\nCurrently supported features: Image Compress, Image Resize, Image Crop, Image Rotate, Format Convert, Image Filters, Add Watermark, and more are continuously updated...\n\n**Utility Tools (Utilities)**\nIn addition to pipeline tools, we also provide several standalone tools for one-off image processing tasks, such as: QR Code Generator, Color Picker, Palette Generator, Image Compare, EXIF Viewer, SVG Converter, etc.\n\nThese tools typically do not need to enter the pipeline and can be used directly."
      },
      {
        title: "3. How to Use",
        content: "Using this tool usually takes only four steps.\n\n**Step 1: Select a Tool**\nAfter entering the homepage, select the image processing tool you need. Different tools offer different processing capabilities; choose freely based on your actual needs.\n\n**Step 2: Import Images**\nWe support multiple import methods:\n- Click the upload button to select images\n- Drag and drop images directly into the upload area\n- Paste images from the clipboard (Ctrl+V)\n- Batch upload multiple images\n\nCommon image formats are supported, such as: JPG / JPEG, PNG, WebP, AVIF, etc.\n\n**Step 3: Adjust Processing Parameters**\nDepending on the selected tool, adjust the parameters in the sidebar settings panel.\nAll modifications will update the preview in real-time, without the need to re-upload the image.\n\n**Step 4: Preview and Export**\nOnce processing is complete, you can view the results in the preview area.\nFeatures supported: Original vs. Processed image comparison, slider preview, downloading a single image, and batch downloading all processed results as a ZIP."
      },
      {
        title: "4. Image Pipeline Instructions",
        content: "The pipeline mode allows you to continuously execute multiple image processing steps.\n\nOriginal Image → Compress Image → Resize → Crop Image → Export Image\n\nEach step saves the current processing result. You can:\n- Add a new processing step\n- Modify the parameters of an existing step\n- Reuse the same tool multiple times\n- Continue editing at any time\n\nThe pipeline does not overwrite the original image; all processing generates new results based on the current step."
      },
      {
        title: "5. Data Security & Privacy",
        content: "This tool operates purely on a browser-side processing model.\n\nThis means:\n- Images are not uploaded to servers\n- Your image content is not saved\n- Your image data is not analyzed\n- Your files are not shared with third parties\n\nAll image processing is completed within your local browser. Once you refresh or close the page, the relevant data will be automatically cleared from memory (unless you manually download and save it)."
      },
      {
        title: "6. Supported File Formats",
        content: "Depending on the tool, the following mainstream image formats are supported:\n- Import: JPEG, PNG, WebP, AVIF, SVG, etc.\n- Export: JPEG, PNG, WebP, ICO, etc.\n\nThe formats supported by different tools may vary slightly; please refer to the specific tool interface."
      },
      {
        title: "7. Performance Recommendations",
        content: "To get the best experience, we recommend:\n- A single image should not exceed 50 MB\n- Batch processing should be limited to 20 images at a time\n- Use the latest version of Chrome, Edge, Firefox, or Safari\n- Processing large images will consume more browser memory and CPU resources\n\nProcessing speed depends entirely on your device's hardware performance, not your network speed. If the browser lags during processing, you can appropriately reduce the number of images processed simultaneously."
      },
      {
        title: "8. FAQ (Frequently Asked Questions)",
        content: "**Why is the processing speed slow?**\nAll image processing is done on your local device, so the processing speed mainly depends on your CPU, browser performance, image resolution, and the number of images. The larger the image, the longer the processing time.\n\n**Why is there little change in file size after compression?**\nSome images have already undergone high compression, leaving limited room for further reduction. Different image content, formats, and quality settings also affect the final result.\n\n**Why do images disappear after closing the page?**\nImages are only stored in your browser's memory and are not saved automatically. Please download your processing results in time before closing the page.\n\n**Do I need to log in to use it?**\nAll local tools are completely free to use without logging in."
      },
      {
        title: "9. Technical Support",
        content: "If you encounter any problems during use, please contact us via email.\n\nWe will continue to optimize the tool features to provide you with a more stable and efficient image processing experience.\n\nContact Email: shengqiangwang666@gmail.com"
      }
    ]
  },
  privacy: {
    title: "Privacy Policy",
    lastUpdated: "Last Updated: 2026-07-23",
    sections: [
      {
        title: "1. Introduction",
        content: "Welcome to Image Tools (\"we\", \"our\", or \"the Service\").\n\nYour privacy is extremely important to us. We adopt a \"client-side privacy-first\" architecture: **your images and files are never uploaded to our servers**, and all image processing operations are performed locally within your browser.\n\nTo keep our service free and support ongoing technical maintenance, we partner with third-party advertising providers (such as Google AdSense). This Privacy Policy explains how information is handled, how cookies are used, and your rights regarding personalized advertising."
      },
      {
        title: "2. Scope & Compliance",
        content: "This Privacy Policy applies to all users worldwide accessing or using our website and services. It is designed to comply with applicable data protection and privacy regulations, including:\n- General Data Protection Regulation (GDPR)\n- UK GDPR\n- California Consumer Privacy Act (CCPA) / California Privacy Rights Act (CPRA)\n- Personal Information Protection and Electronic Documents Act (PIPEDA)\n- Google AdSense Publisher Policies & Required Disclosures."
      },
      {
        title: "3. Image & File Data Security",
        content: "We strictly uphold our local processing commitment:\n- **No Uploads**: Your images, files, and EXIF metadata are processed entirely in local memory and are never uploaded to any remote server.\n- **No Storage**: We do not store, analyze, copy, or share your image content.\n- **No Access**: Neither we nor any third party have technical capability to access or inspect the images you process."
      },
      {
        title: "4. Cookies & Local Storage",
        content: "We may use cookies and browser storage technologies (such as LocalStorage and SessionStorage) on your device:\n- **Essential & Preference Cookies**: Used to save your UI language, theme preference, and recent tool settings for an improved experience.\n- **Advertising & Analytics Cookies**: Third-party vendors (including Google) use cookies to serve ads based on your visits to this website or other sites on the Internet."
      },
      {
        title: "5. Google AdSense & Third-Party Advertising",
        content: "This website displays advertisements provided by **Google AdSense** and its advertising partners. Please review the following disclosures regarding ad cookies and personalized advertising:\n\n- **Third-Party Cookie Serving**: Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this website or other websites on the Internet.\n- **Role of Advertising Cookies**: Google's use of advertising cookies (such as the DoubleClick / DART cookie) enables it and its partners to serve ads to users based on their visit to our site and/or other sites on the Internet.\n- **Opting Out of Personalized Advertising**:\n  - You may opt out of personalized advertising by visiting [Google Ads Settings](https://adssettings.google.com/).\n  - Alternatively, you can opt out of a third-party vendor's use of cookies for personalized advertising by visiting [www.aboutads.info](https://www.aboutads.info) or [Your Online Choices](https://www.youronlinechoices.com/).\n- To learn more about how Google collects and processes data, please visit [Google Privacy & Terms](https://policies.google.com/technologies/ads)."
      },
      {
        title: "6. Third-Party Services & Analytics",
        content: "In addition to ad services, this website may integrate basic web analytics tools (such as Google Analytics) to understand traffic patterns and usage trends. These services may collect non-personally identifiable information (such as IP address, browser type, operating system, pages visited, and duration). This data is used solely to enhance website performance."
      },
      {
        title: "7. Your Rights (GDPR)",
        content: "If you reside within the European Economic Area (EEA) or the UK, you have rights regarding your personal data, including the right to access, rectify, erase, restrict processing, and opt out of personalized advertising.\n\nSince we do not collect or store your images or personally identifiable files, file deletion requests are not applicable to local image processing. For advertising cookies, you can decline cookies via browser settings or withdraw consent via Google Ads Settings."
      },
      {
        title: "8. California Privacy Rights (CCPA / CPRA)",
        content: "California residents have specific rights regarding personal information:\n- We **do not sell** your personal information or image data.\n- Under CCPA/CPRA, third-party advertising cookies may be categorized as cross-context behavioral advertising. California users can opt out of personalized ads by visiting [Google Ads Settings](https://adssettings.google.com/) or enabling Global Privacy Control (GPC) / Do Not Track (DNT) signals in their browser."
      },
      {
        title: "9. Children's Privacy",
        content: "Our Service is not directed toward children under the age of 13 (or the applicable minimum age in your jurisdiction). We do not knowingly collect personal information from children."
      },
      {
        title: "10. Data Security & Retention",
        content: "Because your image processing happens strictly inside your browser, traditional cloud storage security risks are eliminated. Locally saved preferences remain on your device until you clear browser data."
      },
      {
        title: "11. Changes to This Privacy Policy",
        content: "We may update this Privacy Policy from time to time to reflect changes in our service or legal requirements. Updated versions will be posted on this page with a revised \"Last Updated\" date."
      },
      {
        title: "12. Contact Us",
        content: "If you have any questions regarding this Privacy Policy or advertising data practices, please contact us at:\n\nEmail: shengqiangwang666@gmail.com"
      }
    ]
  },
  terms: {
    title: "Terms of Service",
    lastUpdated: "Last Updated: 2026-07-23",
    sections: [
      {
        title: "1. Acceptance of Terms",
        content: "Welcome to Image Tools. By accessing and using this website and its services, you indicate that you have read, understood, and agreed to be bound by these Terms of Service and our Privacy Policy.\n\nIf you do not agree with any part of these terms, please do not use our services."
      },
      {
        title: "2. Description of Service",
        content: "This website provides a suite of browser-based image processing tools, including but not limited to compression, conversion, cropping, and filtering.\n\n**Client-Side Processing**: Our core services rely on your browser's local computing power. This means your images are never uploaded to our servers for processing. Because all operations happen on your device, processing speed and capabilities are limited by your hardware and browser."
      },
      {
        title: "3. Intellectual Property",
        content: "The design, source code, interface, logo, and all other original content of this website are protected by intellectual property laws and may not be copied, modified, or used for commercial purposes without explicit permission.\n\n**User Content**: You retain full ownership of any images and content you process using our services. Since the service runs locally, we do not acquire, claim, or store copyright over any content you process."
      },
      {
        title: "4. User Conduct",
        content: "You agree to use this service in compliance with all applicable laws. You may not use this service to process content that:\n- Infringes upon the copyright or intellectual property of others.\n- Contains illegal, pornographic, violent, or hate-promoting material.\n- Violates any other local or international laws and regulations."
      },
      {
        title: "5. Disclaimer & Third-Party Advertisements",
        content: "**Provided \"As Is\"**: The service is provided on an \"as is\" and \"as available\" basis without any warranties, express or implied. We do not guarantee that the service will be uninterrupted or error-free.\n\n**Risk of Data Loss**: Because processing happens in browser memory, any unsaved data will be lost if your browser crashes or reloads unexpectedly. You are responsible for backing up your original files.\n\n**Third-Party Links and Ads**: This service displays advertisements provided by third-party vendors such as Google AdSense to maintain free operation. Third-party ad content is not directly controlled by us, and interaction with third-party sites is governed by their respective privacy policies and terms."
      },
      {
        title: "6. Modifications to Terms",
        content: "We reserve the right to modify or update these Terms of Service at any time. Modified terms will become effective immediately upon posting. Your continued use of the service signifies your acceptance of the revised terms."
      },
      {
        title: "7. Contact Information",
        content: "If you have any questions about these Terms of Service, you can contact us at:\n\nEmail: shengqiangwang666@gmail.com"
      }
    ]
  }
}
