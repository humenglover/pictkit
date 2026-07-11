import { useTranslation } from "react-i18next"
import { Shield, Zap, Palette, Code2, ServerOff } from "lucide-react"
import ParticleBackground from "@/components/ParticleBackground"
import TechConstellation from "@/components/TechConstellation"
import { RevealSection } from "@/pages/Home"
import { cn } from "@/utils"

export default function About() {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen bg-bg-base transition-colors duration-300 selection:bg-blue/30">
      
      {/* ------------------------------
          PHASE 1: HERO SECTION 
      ------------------------------ */}
      <section className="relative w-full min-h-[70vh] flex flex-col items-center justify-center pt-20 pb-16 overflow-hidden">
        <ParticleBackground />

        {/* Ambient Glow */}
        <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none opacity-40 dark:opacity-20 mix-blend-screen">
          <div className="w-[600px] h-[600px] bg-blue/30 rounded-full blur-[120px]" />
        </div>

        <div className="relative z-10 text-center space-y-6 px-4 w-full max-w-4xl mx-auto mt-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-primary leading-[1.1] tracking-tight">
            {t("pages.about.title", "关于 图片工具箱")}
          </h1>
          <p className="text-lg md:text-xl text-secondary max-w-2xl mx-auto font-medium leading-relaxed">
            {t("pages.about.subtitle", "探索、构筑、并重新定义浏览器端的图像处理体验。无缝、安全、极速。")}
          </p>
        </div>
      </section>

      {/* ------------------------------
          PHASE 2: STORY & PROCESS
      ------------------------------ */}
      <section className="relative z-10 max-w-6xl mx-auto px-4 pb-24 -mt-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
          
          {/* Intent Bento Card */}
          <RevealSection delay={0} className="bg-bg-surface/80 backdrop-blur-xl p-8 md:p-12 rounded-[32px] border border-border-default shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none transition-transform hover:-translate-y-1 duration-500 flex flex-col h-full">
            <h2 className="flex items-center gap-4 text-2xl md:text-3xl font-extrabold text-primary mb-6 tracking-tight">
              <div className="w-12 h-12 rounded-xl bg-primary text-bg-surface flex items-center justify-center shrink-0 shadow-sm">
                <ServerOff size={24} strokeWidth={2} />
              </div>
              {t("pages.about.intent.title", "项目初衷")}
            </h2>
            <p className="text-secondary text-[16px] leading-relaxed font-medium">
              {t("pages.about.intent.desc", "在数字内容爆炸的今天，处理图片往往意味着忍受臃肿的客户端、缓慢的上传下载、或是充满广告的免费网站。我们希望打破这一现状，构建一个完全在浏览器本地运行的现代工具箱。")}
            </p>
          </RevealSection>

          {/* Process Bento Card */}
          <RevealSection delay={150} className="bg-bg-surface/80 backdrop-blur-xl p-8 md:p-12 rounded-[32px] border border-border-default shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none transition-transform hover:-translate-y-1 duration-500 flex flex-col h-full">
            <h2 className="flex items-center gap-4 text-2xl md:text-3xl font-extrabold text-primary mb-6 tracking-tight">
              <div className="w-12 h-12 rounded-xl bg-blue/10 text-blue flex items-center justify-center shrink-0 shadow-sm">
                <Code2 size={24} strokeWidth={2} />
              </div>
              {t("pages.about.process.title", "如何打造")}
            </h2>
            <p className="text-secondary text-[16px] leading-relaxed font-medium">
              {t("pages.about.process.desc", "从零开始重构，我们抛弃了陈旧的架构，全面拥抱最新的前端工程化标准。每一个工具组件都被精心雕琢，不仅追求算法上的极致优化，更在 UI/UX 上引入了现代产品官网级别的设计美学。")}
            </p>
          </RevealSection>

        </div>
      </section>

      {/* ------------------------------
          PHASE 3: CORE FEATURES
      ------------------------------ */}
      <section className="relative max-w-6xl mx-auto px-4 py-24 border-t border-border-default">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold text-primary tracking-tight">
            {t("pages.about.tech.title", "核心技术栈")}
          </h2>
          <p className="mt-4 text-xl text-secondary font-medium">
            {t("pages.about.tech.desc", "我们以最现代的 Web 技术作为支撑引擎，只为提供丝滑且强大的体验：")}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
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
            <RevealSection key={feat.key} delay={idx * 150} className="bg-bg-base group p-8 md:p-10 rounded-[32px] border border-border-default hover:border-border-strong transition-all duration-300 hover:shadow-[0_20px_40px_rgb(0,0,0,0.05)] dark:hover:shadow-none relative overflow-hidden h-full">
              <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-500 -translate-y-4 translate-x-4">
                <feat.icon size={120} className={feat.color} />
              </div>
              
              <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center mb-8 relative z-10 transition-transform group-hover:scale-110 duration-500", feat.bg, feat.color)}>
                <feat.icon size={28} strokeWidth={2} />
              </div>
              <h3 className="text-2xl font-bold text-primary mb-3 tracking-tight relative z-10">
                {t(`pages.about.features.${feat.key}`)}
              </h3>
              <p className="text-secondary font-medium leading-relaxed relative z-10">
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

    </div>
  )
}