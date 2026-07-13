import { SITE_NAME } from '@/constants/site';
export default {
  seo: {
    manual: {
      title: "User Guide - Image Tools Tutorial & Documentation",
      description: "Complete user guide for Image Tools. Learn how to compress, convert, resize, and crop images. Master pipeline workflow and all available tools with step-by-step instructions.",
      keywords: ["user guide", "tutorial", "image tools guide", "documentation", "help manual", "how to use", "image processing tutorial"],
    },
    privacy: {
      title: "Privacy Policy - Image Tools",
      description: "Image Tools privacy policy. Learn about our privacy-first architecture: all images processed locally, never uploaded to servers, zero data collection. Full GDPR and CCPA compliance.",
      keywords: ["privacy policy", "data protection", "GDPR compliance", "CCPA", "information security", "privacy statement", "data privacy"],
    },
    terms: {
      title: "Terms of Service - Image Tools",
      description: "Image Tools terms of service. Understand the rules, rights, and obligations when using our free online image processing tools. Legal agreements and disclaimers.",
      keywords: ["terms of service", "terms and conditions", "user agreement", "legal terms", "disclaimer", "copyright", "service agreement"],
    },
    about: {
      title: "About - Image Tools Developer Information",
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
    title: "Privacy",
    lastUpdated: "Last Updated: 2026-07-09",
    sections: [
      {
        title: "1. Introduction",
        content: "Welcome to Image Tools (\"we\", \"our\", or \"the Service\").\n\nYour privacy is extremely important to us. Unlike many online image processing platforms, our Service is designed with a privacy-first architecture.\n\nOur core principle is simple:\n\n> Your images never leave your device.\n\nAll image processing is performed locally within your browser using client-side technologies. We do not collect, upload, store, analyze, or share your personal files or image content.\n\nBy using this Service, you agree to the practices described in this Privacy Policy."
      },
      {
        title: "2. Scope",
        content: "This Privacy Policy applies to all users worldwide who access or use our website, applications, or related services.\n\nIt is designed to comply, where applicable, with:\n- General Data Protection Regulation (GDPR)\n- UK GDPR\n- California Consumer Privacy Act (CCPA)\n- California Privacy Rights Act (CPRA)\n- Personal Information Protection and Electronic Documents Act (PIPEDA)\n- Australian Privacy Act\n- Other applicable international privacy regulations."
      },
      {
        title: "3. Information We Do Not Collect",
        content: "We intentionally designed our Service so that we do not collect or process personal information.\n\nSpecifically, we do not collect:\n- uploaded images\n- processed images\n- image metadata\n- file names\n- EXIF information\n- device identifiers\n- IP addresses for tracking\n- biometric information\n- facial recognition data\n- location information\n- browsing history\n- account information\n- payment information\n- personally identifiable information (PII)\n\nYour files remain entirely under your control."
      },
      {
        title: "4. Local Image Processing",
        content: "All image editing, resizing, compression, format conversion, AI enhancement, and related operations are performed entirely within your web browser.\n\nYour files:\n- are processed locally;\n- are never uploaded to our servers;\n- are never transmitted to third parties;\n- are never stored remotely.\n\nWe have no technical capability to access your images."
      },
      {
        title: "5. Browser Storage",
        content: "To improve your experience, the Service may store limited non-personal preferences on your device using technologies such as LocalStorage, IndexedDB, Cache Storage, and Session Storage.\n\nExamples include:\n- theme preference\n- language selection\n- recently used tool settings\n- processing presets\n\nThese preferences remain on your own device. They are not transmitted to us."
      },
      {
        title: "6. Cookies",
        content: "Our Service does not require tracking cookies to function.\n\nIf cookies are used, they are limited to essential functionality, such as remembering interface preferences. We do not use cookies for advertising, behavioral profiling, cross-site tracking, or personalized marketing."
      },
      {
        title: "7. Third-Party Services",
        content: "We do not integrate advertising SDKs or invasive tracking technologies.\n\nDepending on future features, certain third-party providers (such as payment processors or authentication providers) may process information according to their own privacy policies. When applicable, such services operate independently from this Privacy Policy."
      },
      {
        title: "8. Analytics",
        content: "By default, we do not collect analytics regarding your images, editing behavior, exported files, or image contents.\n\nIf anonymous usage analytics are introduced in the future, they will never include your image data or personally identifiable information."
      },
      {
        title: "9. Children's Privacy",
        content: "Our Service is not directed toward children under the age of 13 (or the applicable minimum age in your jurisdiction).\n\nWe do not knowingly collect personal information from children. Since we do not collect personal information from any users, this risk is significantly reduced."
      },
      {
        title: "10. International Users",
        content: "Our Service is available globally. Regardless of your country or region, our privacy-first architecture remains the same.\n\nYour files are processed locally and are not transferred internationally."
      },
      {
        title: "11. Your Privacy Rights (GDPR)",
        content: "If you reside within the European Economic Area (EEA), you generally have rights regarding personal information, including the Right of Access, Right to Rectification, Right to Erasure, Right to Restrict Processing, Right to Data Portability, and Right to Object.\n\nBecause we do not collect or store personal data, most of these requests do not apply in practice. To remove locally stored preferences, simply clear your browser storage."
      },
      {
        title: "12. California Privacy Rights (CCPA / CPRA)",
        content: "California residents may have rights regarding personal information.\n\nBecause we do not collect or sell personal information: we do not sell personal data, we do not share personal data for cross-context behavioral advertising, and we do not build user profiles.\n\nAccordingly, most CCPA requests are not applicable."
      },
      {
        title: "13. Data Security",
        content: "Because your files never leave your device, many traditional cloud-storage risks are eliminated.\n\nHowever, no software can guarantee absolute security. Users remain responsible for maintaining the security of their own devices and browsers."
      },
      {
        title: "14. Data Retention",
        content: "Since we do not collect your personal data, we do not retain it.\n\nLocally stored preferences remain only on your device until you clear browser data, uninstall the application, or manually remove local storage."
      },
      {
        title: "15. Changes to This Privacy Policy",
        content: "We may update this Privacy Policy from time to time. Any changes will be posted on this page together with an updated \"Last Updated\" date.\n\nWe encourage users to review this page periodically."
      },
      {
        title: "16. Contact Us",
        content: "If you have any questions regarding this Privacy Policy, you may contact us at:\n\nEmail: shengqiangwang666@gmail.com"
      }
    ]
  },
  terms: {
    title: "Terms of Service",
    lastUpdated: "Last Updated: 2026-07-10",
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
        content: "You agree to use this service in compliance with all applicable laws. You may not use this service to process content that:\n- Infringes upon the copyright or intellectual property of others.\n- Contains illegal, pornographic, violent, or hate-promoting material.\n- Violates any other local or international laws and regulations.\n\nAs a local tool, we cannot monitor the content you process, but if we discover any abuse of this service for illegal activities, we reserve the right to terminate your access."
      },
      {
        title: "5. Disclaimer of Warranties",
        content: "**Provided \"As Is\"**: The service is provided on an \"as is\" and \"as available\" basis without any warranties, express or implied. We do not guarantee that the service will be uninterrupted, error-free, or meet all your specific requirements.\n\n**Risk of Data Loss**: Because processing happens in browser memory, any unsaved data will be lost if your browser crashes, reloads unexpectedly, or runs out of memory. You are responsible for backing up your original files and downloading your results promptly. We are not liable for any data loss, corruption, or resulting business interruption."
      },
      {
        title: "6. Third-Party Links and Advertisements",
        content: "This service may contain links to third-party websites or display a minimal amount of non-intrusive advertisements to maintain basic operations. These links and ads are not under our control, and we are not responsible for their content, privacy policies, or practices."
      },
      {
        title: "7. Modifications to Terms",
        content: "We reserve the right to modify or update these Terms of Service at any time. Modified terms will become effective immediately upon posting. Your continued use of the service signifies your acceptance of the revised terms."
      },
      {
        title: "8. Contact Information",
        content: "If you have any questions about these Terms of Service, you can contact us at:\n\nEmail: shengqiangwang666@gmail.com"
      }
    ]
  }
}
