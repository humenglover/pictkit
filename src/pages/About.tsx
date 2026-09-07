import { SITE_NAME } from '@/constants/site';
import { Link } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Shield, Zap, Palette, Code2, ServerOff, Mail, MessageSquare, FileText } from "lucide-react"
import ParticleBackground from "@/components/ParticleBackground"
import TechConstellation from "@/components/TechConstellation"
import { RevealSection } from "@/pages/Home"
import { cn } from "@/utils"
import { AdsterraBanner } from "@/components/AdsterraBanner"

export default function About() {
  const { t, i18n } = useTranslation()
  const lp = (path: string) => `/${i18n.language}${path}`

  return (
    <div className="min-h-screen bg-bg-base transition-colors duration-300 selection:bg-blue/30">

      {/* ------------------------------
          PHASE 1: HERO — Fullscreen — title & subtitle only
      ------------------------------ */}
      <section className="relative w-full min-h-screen flex flex-col items-center justify-center overflow-hidden py-20">
        <ParticleBackground />
        <div className="relative z-10 text-center space-y-6 px-4 w-full max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-1000 flex flex-col items-center">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-primary leading-[1.15] tracking-tight">
            {t("pages.about.title", "About Image Tools")}
          </h1>

          {/* Adsterra Native Banner (1 row 4 ads) */}
          <AdsterraBanner className="!my-2 w-full" />

          <p className="text-lg md:text-xl text-secondary max-w-xl mx-auto font-medium leading-relaxed">
            {t("pages.about.subtitle", "Explore, build, and redefine browser-based image processing. Seamless, secure, and blazingly fast.")}
          </p>
        </div>

      </section>

      {/* ------------------------------
          PHASE 2: STORY & PROCESS
      ------------------------------ */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 pt-12 pb-16 md:pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          
          {/* Intent Bento Card */}
          <RevealSection delay={0} className="bg-bg-surface/80 backdrop-blur-xl p-8 md:p-12 rounded-[32px] border border-border-default shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none transition-transform hover:-translate-y-1 duration-500 flex flex-col h-full">
            <h2 className="flex items-center gap-4 text-2xl md:text-3xl font-extrabold text-primary mb-6 tracking-tight">
              <div className="w-12 h-12 rounded-xl bg-primary text-bg-surface flex items-center justify-center shrink-0 shadow-sm">
                <ServerOff size={24} strokeWidth={2} />
              </div>
              {t("pages.about.intent.title", "Our Intention")}
            </h2>
            <p className="text-secondary text-[16px] leading-relaxed font-medium">
              {t("pages.about.intent.desc", "In an era of exploding digital content, processing images often means enduring bloated clients, slow uploads, or ad-filled free sites. We wanted to break this status quo by building a modern toolkit that runs entirely locally in your browser.")}
            </p>
          </RevealSection>

          {/* Process Bento Card */}
          <RevealSection delay={150} className="bg-bg-surface/80 backdrop-blur-xl p-8 md:p-12 rounded-[32px] border border-border-default shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none transition-transform hover:-translate-y-1 duration-500 flex flex-col h-full">
            <h2 className="flex items-center gap-4 text-2xl md:text-3xl font-extrabold text-primary mb-6 tracking-tight">
              <div className="w-12 h-12 rounded-xl bg-blue/10 text-blue flex items-center justify-center shrink-0 shadow-sm">
                <Code2 size={24} strokeWidth={2} />
              </div>
              {t("pages.about.process.title", "How It Was Made")}
            </h2>
            <p className="text-secondary text-[16px] leading-relaxed font-medium">
              {t("pages.about.process.desc", "Built from the ground up, we abandoned legacy architectures to embrace the latest frontend engineering standards. Every tool component is meticulously crafted, pursuing both algorithmic optimization and modern product website-level design aesthetics.")}
            </p>
          </RevealSection>

        </div>
      </section>

      {/* ------------------------------
          PHASE 3: CORE FEATURES
      ------------------------------ */}
      <section className="relative max-w-6xl mx-auto px-4 pt-16 pb-12 border-t border-border-default">
        <RevealSection className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-extrabold text-primary tracking-tight">
            {t("pages.about.tech.title", "Core Technology")}
          </h2>
          <p className="mt-3 text-base md:text-lg text-secondary font-medium max-w-2xl mx-auto">
            {t("pages.about.tech.desc", "Powered by modern Web technologies for a silky-smooth experience:")}
          </p>
        </RevealSection>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {[
            {
              key: "privacy",
              icon: Shield,
              color: "text-green-500",
              bg: "bg-green-500/10"
            },
            {
              key: "performance",
              icon: Zap,
              color: "text-yellow-500",
              bg: "bg-yellow-500/10"
            },
            {
              key: "design",
              icon: Palette,
              color: "text-purple-500",
              bg: "bg-purple-500/10"
            }
          ].map((feat, idx) => (
            <RevealSection key={feat.key} delay={idx * 150} className="bg-bg-base group p-6 md:p-8 rounded-[24px] border border-border-default hover:border-border-strong transition-all duration-300 hover:shadow-[0_20px_40px_rgb(0,0,0,0.05)] dark:hover:shadow-none relative overflow-hidden h-full">
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500 -translate-y-2 translate-x-2">
                <feat.icon size={80} className={feat.color} />
              </div>

              <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-5 relative z-10 transition-transform group-hover:scale-110 duration-500", feat.bg, feat.color)}>
                <feat.icon size={22} strokeWidth={2} />
              </div>
              <h3 className="text-lg font-bold text-primary mb-2 tracking-tight relative z-10">
                {t(`pages.about.features.${feat.key}`)}
              </h3>
              <p className="text-secondary text-sm font-medium leading-relaxed relative z-10">
                {t(`pages.about.features.${feat.key}Desc`)}
              </p>
            </RevealSection>
          ))}
        </div>

        {/* Modern Tech Stack Spotlight Bento Grid */}
        <RevealSection delay={300}>
          <TechConstellation />
        </RevealSection>
      </section>

      {/* ------------------------------
          CONTACT & PROJECT INFO
      ------------------------------ */}
      <section className="relative max-w-6xl mx-auto px-4 pt-16 pb-20 border-t border-border-default">
        <RevealSection className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-extrabold text-primary tracking-tight">
            {t("pages.about.contact.title", "Contact & Project Info")}
          </h2>
          <p className="mt-3 text-base md:text-lg text-secondary font-medium max-w-2xl mx-auto leading-relaxed">
            {t("pages.about.contact.desc", "PictKit is an independent, privacy-first project.")}
          </p>
        </RevealSection>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          <RevealSection delay={0} className="bg-bg-surface border border-border-default rounded-[24px] p-6 md:p-8">
            <div className="w-12 h-12 rounded-xl bg-blue/10 text-blue flex items-center justify-center mb-5">
              <Mail size={22} />
            </div>
            <h3 className="text-lg font-bold text-primary mb-2 tracking-tight">
              {t("pages.about.contact.emailTitle", "Support Email")}
            </h3>
            <p className="text-secondary text-sm leading-relaxed mb-4">
              {t("pages.about.contact.emailDesc", "For questions, bugs, and feature requests.")}
            </p>
            <a
              href={`mailto:${t("pages.about.contact.email")}`}
              className="text-blue font-bold text-sm break-all hover:underline"
            >
              {t("pages.about.contact.email")}
            </a>
          </RevealSection>

          <RevealSection delay={120} className="bg-bg-surface border border-border-default rounded-[24px] p-6 md:p-8">
            <div className="w-12 h-12 rounded-xl bg-green-500/10 text-green-600 dark:text-green-400 flex items-center justify-center mb-5">
              <MessageSquare size={22} />
            </div>
            <h3 className="text-lg font-bold text-primary mb-2 tracking-tight">
              {t("pages.about.contact.feedbackTitle", "Feedback & Updates")}
            </h3>
            <p className="text-secondary text-sm leading-relaxed">
              {t("pages.about.contact.feedbackDesc", "We read every message and publish regular content updates.")}
            </p>
          </RevealSection>

          <RevealSection delay={240} className="bg-bg-surface border border-border-default rounded-[24px] p-6 md:p-8">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center mb-5">
              <FileText size={22} />
            </div>
            <h3 className="text-lg font-bold text-primary mb-2 tracking-tight">
              {t("pages.about.contact.legalTitle", "Privacy & Terms")}
            </h3>
            <p className="text-secondary text-sm leading-relaxed mb-4">
              {t("pages.about.contact.legalDesc", "Review how your data is handled.")}
            </p>
            <div className="flex flex-wrap gap-3 text-sm font-bold">
              <Link to={lp("/privacy")} className="text-blue hover:underline">{t("nav.privacy", "Privacy Policy")}</Link>
              <Link to={lp("/terms")} className="text-blue hover:underline">{t("nav.terms", "Terms of Service")}</Link>
              <Link to={lp("/resources")} className="text-blue hover:underline">{t("nav.resources", "Resources")}</Link>
            </div>
          </RevealSection>
        </div>
      </section>

    </div>
  )
}
