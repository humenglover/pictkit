"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Search, ChevronDown } from "lucide-react";
import { cn } from "@/utils";
import { openGlobalSearch } from "@/components/layout/GlobalSearch";
import type { Locale } from "@/lib/i18n";

const ParticleBackground = dynamic(
  () => import("@/components/ParticleBackground"),
  { ssr: false }
);

const ToolsConstellation = dynamic(
  () => import("@/components/ToolsConstellation"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full py-8">
        <div
          className="w-full h-[600px] md:h-[500px] rounded-[40px] border border-white/10"
          style={{
            background: "radial-gradient(ellipse at bottom, #0d1d31 0%, #030712 100%)",
          }}
        />
      </div>
    ),
  }
);

const TechConstellation = dynamic(
  () => import("@/components/TechConstellation"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full py-8">
        <div
          className="w-full h-[460px] rounded-[32px] border border-white/10"
          style={{
            background: "radial-gradient(ellipse at bottom, #0d1d31 0%, #030712 100%)",
          }}
        />
      </div>
    ),
  }
);

export function HeroParticles() {
  return <ParticleBackground />;
}

export function HomeConstellationIsland({
  lang,
  toolNames,
}: {
  lang: Locale;
  toolNames: Record<string, string>;
}) {
  return <ToolsConstellation lang={lang} toolNames={toolNames} />;
}

export function AboutConstellationIsland({
  techNames,
}: {
  techNames: Record<string, string>;
}) {
  return <TechConstellation techNames={techNames} />;
}

export function HeroSearchTrigger({ placeholder }: { placeholder: string }) {
  return (
    <div className="relative max-w-xl mx-auto w-full group">
      <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-secondary/70 w-5 h-5 group-hover:text-blue transition-colors z-20" />
      <button
        type="button"
        onClick={openGlobalSearch}
        className={cn(
          "w-full pl-12 pr-5 h-[52px] sm:h-[56px] text-[15px] sm:text-base rounded-2xl text-left",
          "bg-bg-surface/90 backdrop-blur-md border border-border-default/80",
          "shadow-[0_2px_16px_rgb(0,0,0,0.04)] dark:shadow-none",
          "hover:border-blue/40 hover:shadow-[0_4px_24px_rgb(0,0,0,0.06)]",
          "transition-all duration-200 font-medium text-secondary/75 relative z-10 flex items-center justify-between"
        )}
      >
        {placeholder}
        <span className="hidden sm:inline-block text-[11px] font-semibold text-secondary/50 border border-border-default/80 rounded-md px-2 py-0.5">
          ⌘K
        </span>
      </button>
    </div>
  );
}

export function HomeFaqAccordion({
  items,
}: {
  items: Array<{ question: string; answer: string }>;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <div className="bg-bg-base border border-border-default rounded-[32px] px-8 md:px-12 shadow-sm">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.question} className="border-b border-border-default last:border-0">
            <button
              type="button"
              aria-expanded={isOpen}
              className="w-full flex justify-between items-center py-6 text-left group"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
            >
              <span className="text-lg font-bold text-primary group-hover:text-blue transition-colors">
                {item.question}
              </span>
              <ChevronDown
                className={cn(
                  "text-secondary transition-transform duration-300 shrink-0 ml-4",
                  isOpen && "rotate-180"
                )}
              />
            </button>
            <div
              className={cn(
                "overflow-hidden transition-all duration-300",
                isOpen ? "max-h-60 pb-6 opacity-100" : "max-h-0 opacity-0"
              )}
            >
              <p className="text-secondary leading-relaxed">{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
