import { SITE_NAME } from '@/constants/site';
export default {
  title: `About ${SITE_NAME}`,
  subtitle: "Image tools that run in your browser. No uploads, no sign-up.",
  intent: {
    title: "Why PictKit",
    desc: "Compressing a photo, converting a format, or checking EXIF shouldn't require heavy desktop apps or uploading files to an unknown server. PictKit puts 23 everyday image tools directly in your browser so your files stay on your device."
  },
  process: {
    title: "How it works",
    desc: "Statically built with Next.js and powered locally by Canvas, WebAssembly, and Web Workers. There is no image-processing backend, and core tools keep working even offline."
  },
  tech: {
    title: "Stack",
    desc: "Core libraries and browser APIs:"
  },
  features: {
    privacy: "Local only",
    privacyDesc: "Every pixel is processed in your browser. Nothing is uploaded.",
    performance: "Non-blocking",
    performanceDesc: "Web Workers and Canvas handle large images without freezing the tab.",
    design: "Direct workflow",
    designDesc: "No sign-up walls or clutter—open a tool, edit, and export."
  },
  techStack: "Built With",
  techItems: {
    react: { name: "React 19", category: "UI", desc: "UI rendering" },
    ts: { name: "TypeScript", category: "Language", desc: "Static types" },
    vite: { name: "Next.js", category: "Framework", desc: "Static export" },
    tailwind: { name: "Tailwind CSS", category: "Styling", desc: "Utility CSS" },
    wasm: { name: "WebAssembly", category: "Engine", desc: "Local image processing" },
    fabric: { name: "Fabric.js", category: "Canvas", desc: "Interactive canvas" },
    router: { name: "App Router", category: "Routing", desc: "Localized static routes" },
    framer: { name: "Framer Motion", category: "Motion", desc: "UI transitions" },
    zustand: { name: "Zustand", category: "State", desc: "Lightweight state" },
    i18next: { name: "i18next", category: "i18n", desc: "Bilingual dictionaries" },
    radix: { name: "Radix UI", category: "Primitives", desc: "Accessible components" },
    lucide: { name: "Lucide", category: "Icons", desc: "Vector icons" },
  },
  contact: {
    title: "Contact",
    desc: "Have a question, bug report, or suggestion? Reach out directly.",
    emailTitle: "Email",
    emailDesc: "For questions, bug reports, and feature requests.",
    email: "shengqiangwang666@gmail.com",
    feedbackTitle: "Maintenance",
    feedbackDesc: "Maintained independently with public commit history on GitHub.",
    legalTitle: "Policies",
    legalDesc: "Read how data is handled and the terms of use.",
  }
}
