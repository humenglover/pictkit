import { SITE_NAME } from '@/constants/site';
export default {
  title: `About ${SITE_NAME}`,
  subtitle: "Explore, build, and redefine browser-based image processing. Seamless, secure, and blazingly fast.",
  intent: {
    title: "Our Intention",
    desc: "In an era of exploding digital content, processing images often means enduring bloated clients, slow uploads, or ad-filled free sites. We wanted to break this status quo by building a modern toolkit that runs entirely locally in your browser. It shouldn`t just be a tool, but a modern, elegant, and joyful way to work. Complete privacy, never uploading your data to someone else's server."
  },
  process: {
    title: "How It Was Made",
    desc: "Built from the ground up, we abandoned legacy architectures to embrace the latest frontend engineering standards. Every tool component is meticulously crafted, not only pursuing algorithmic optimization but also introducing modern product website-level design aesthetics: glassmorphism, fluid typography, soft shadows, and physics-based animations, striving for a native app-like experience."
  },
  tech: {
    title: "Core Technology",
    desc: "Powered by the most modern Web technologies, solely to provide a silky-smooth and robust experience:"
  },
  features: {
    privacy: "Ultimate Privacy",
    privacyDesc: "Pure frontend processing. No server intervention. Your images belong to you.",
    performance: "Lightning Fast",
    performanceDesc: "Utilizing modern Web APIs and WebAssembly, rivaling native apps.",
    design: "Modern Design",
    designDesc: "Meticulously crafted UI, turning tedious image processing into enjoyment."
  },
  techStack: "Built With",
  techItems: {
    react: { name: "React 18", category: "Frontend Core", desc: "High-performance UI rendering engine" },
    ts: { name: "TypeScript", category: "Language", desc: "Static type system" },
    vite: { name: "Vite", category: "Build Tool", desc: "Lightning-fast build tooling" },
    tailwind: { name: "Tailwind CSS", category: "Styling", desc: "Utility-first CSS framework" },
    wasm: { name: "WebAssembly", category: "Core Engine", desc: "Low-level image algorithm acceleration" },
    fabric: { name: "Fabric.js", category: "Canvas Engine", desc: "HTML5 interactive canvas rendering" },
    router: { name: "React Router", category: "Routing", desc: "Application-level routing" },
    framer: { name: "Framer Motion", category: "Animation", desc: "Declarative physics-based animations" },
    zustand: { name: "Zustand", category: "State", desc: "Minimalist state management" },
    i18next: { name: "i18next", category: "Localization", desc: "Global i18n engine" },
    radix: { name: "Radix UI", category: "Component", desc: "Accessible primitive components" },
    lucide: { name: "Lucide React", category: "Iconography", desc: "Modern vector icon set" },
  },
  contact: {
    title: "Contact & Project Info",
    desc: "PictKit is an independent, privacy-first project. If you have questions, feature requests, or feedback, contact the maintainer directly.",
    emailTitle: "Support Email",
    emailDesc: "For questions, bugs, and feature requests.",
    email: "shengqiangwang666@gmail.com",
    feedbackTitle: "Feedback & Updates",
    feedbackDesc: "We read every message and publish regular content updates in the Resource Center.",
    legalTitle: "Privacy & Terms",
    legalDesc: "Review how your data is handled and the terms for using PictKit.",
  }
}
