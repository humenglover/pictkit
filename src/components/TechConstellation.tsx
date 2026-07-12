import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  Layers,
  Code2,
  Wrench,
  Paintbrush,
  Route,
  Sparkles,
  Database,
  Globe2,
  Cpu,
  Image as ImageIcon,
  LayoutTemplate
} from 'lucide-react';

// --- Tech ecosystem node metadata (text fetched via i18n) ---
const TECH_META: { id: string; level: string; icon: React.ElementType }[] = [
  { id: 'react', level: 'core', icon: Layers },
  { id: 'ts', level: 'primary', icon: Code2 },
  { id: 'vite', level: 'primary', icon: Wrench },
  { id: 'tailwind', level: 'secondary', icon: Paintbrush },
  { id: 'wasm', level: 'primary', icon: Cpu },
  { id: 'fabric', level: 'secondary', icon: ImageIcon },
  { id: 'router', level: 'tertiary', icon: Route },
  { id: 'framer', level: 'tertiary', icon: Sparkles },
  { id: 'zustand', level: 'tertiary', icon: Database },
  { id: 'i18next', level: 'tertiary', icon: Globe2 },
  { id: 'radix', level: 'tertiary', icon: LayoutTemplate },
  { id: 'lucide', level: 'tertiary', icon: Paintbrush },
];

export default function PremiumTechEcosystem() {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // Unified mouse move handler — passes coordinates to CSS variables for spotlight effect
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMousePosition({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div
      className="w-full max-w-6xl mx-auto min-h-[320px] bg-[#030712] rounded-[40px] border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.5)] p-4 md:p-8 relative overflow-hidden font-sans flex flex-col items-center justify-center mt-8 mb-8 group"
    >
      {/* Premium-quality CSS controls */}
      <style>{`
        .yuemu-bento-grid {
          display: grid;
          grid-template-columns: repeat(1, minmax(0, 1fr));
          gap: 16px;
          width: 100%;
          position: relative;
          z-index: 10;
        }
        
        @media (min-width: 768px) {
          .yuemu-bento-grid {
            grid-template-columns: repeat(4, 1fr);
            grid-auto-rows: 110px;
          }
          .yuemu-card-core { grid-column: span 2; grid-row: span 2; }
          .yuemu-card-primary { grid-column: span 1; grid-row: span 2; }
          .yuemu-card-secondary { grid-column: span 2; grid-row: span 1; }
          .yuemu-card-tertiary { grid-column: span 1; grid-row: span 1; }
        }

        /* Core secret: physical-edge highlight inner shadow */
        .yuemu-spotlight-card {
          position: relative;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 24px;
          overflow: hidden;
          box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.1);
          transition: border-color 0.3s ease, background 0.3s ease, transform 0.3s ease;
        }

        /* Core secret: mouse-following glow via pseudo-element */
        .yuemu-spotlight-card::before {
          content: "";
          position: absolute;
          inset: 0;
          opacity: 0;
          transition: opacity 0.3s ease;
          background: radial-gradient(
            600px circle at var(--mouse-x) var(--mouse-y),
            rgba(59, 130, 246, 0.1),
            transparent 40%
          );
          z-index: 0;
          pointer-events: none;
        }
        
        /* Border glow edge */
        .yuemu-spotlight-card::after {
          content: "";
          position: absolute;
          inset: -1px;
          border-radius: inherit;
          padding: 1px;
          background: radial-gradient(
            400px circle at var(--mouse-x) var(--mouse-y),
            rgba(255, 255, 255, 0.3),
            transparent 40%
          );
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0;
          transition: opacity 0.3s ease;
          z-index: -1;
        }

        .yuemu-bento-grid:hover .yuemu-spotlight-card::before,
        .yuemu-bento-grid:hover .yuemu-spotlight-card::after {
          opacity: 1;
        }
      `}</style>

      {/* Premium minimalist background: cosmic deep-blue diffused glow */}
      <div className="absolute top-0 inset-x-0 h-[600px] bg-[radial-gradient(ellipse_at_top,rgba(37,99,235,0.15),transparent_60%)] pointer-events-none" />

      {/* Mouse event listener container */}
      <div
        ref={containerRef}
        className="yuemu-bento-grid w-full"
        onMouseMove={handleMouseMove}
        style={{
          '--mouse-x': `${mousePosition.x}px`,
          '--mouse-y': `${mousePosition.y}px`,
        } as React.CSSProperties}
      >
        {TECH_META.map((node, idx) => {
          const isCore = node.level === 'core';
          const isPrimary = node.level === 'primary';

          return (
            <motion.div
              key={node.id}
              className={`yuemu-spotlight-card yuemu-card-${node.level} flex flex-col p-4 group cursor-default hover:-translate-y-1`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.7, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="relative z-10 flex flex-col h-full justify-between">

                {/* Top: Icon & Category */}
                <div className="flex items-start justify-between">
                  <div className={`
                    p-3 rounded-2xl flex items-center justify-center
                    border transition-colors duration-500
                    ${isCore || isPrimary
                      ? 'bg-blue-500/10 border-blue-500/20 text-blue-400 group-hover:bg-blue-500/20 group-hover:border-blue-400/40'
                      : 'bg-white/5 border-white/10 text-zinc-400 group-hover:bg-white/10 group-hover:text-zinc-200'}
                  `}>
                    <node.icon className="w-5 h-5" strokeWidth={1.5} />
                  </div>

                  <span className="text-[11px] font-mono tracking-wider text-zinc-500 uppercase group-hover:text-zinc-400 transition-colors">
                    {t(`pages.about.techItems.${node.id}.category`)}
                  </span>
                </div>

                {/* Bottom: Title & Description */}
                <div className={`${isCore || isPrimary ? 'mt-auto pt-4' : 'mt-2'}`}>
                  <h3 className={`font-semibold tracking-tight text-white ${isCore ? 'text-2xl' : isPrimary ? 'text-xl' : 'text-base'}`}>
                    {t(`pages.about.techItems.${node.id}.name`)}
                  </h3>
                  <p className={`mt-1.5 ${isCore || isPrimary ? 'text-zinc-400 text-sm leading-relaxed' : 'text-zinc-500 text-xs line-clamp-2'}`}>
                    {t(`pages.about.techItems.${node.id}.desc`)}
                  </p>
                </div>
              </div>

              {/* Special decoration for core card: glow rays */}
              {isCore && (
                <div className="absolute right-0 bottom-0 p-8 opacity-20 pointer-events-none group-hover:opacity-40 transition-opacity duration-700">
                  <div className="w-32 h-32 rounded-full border border-blue-500/30 flex items-center justify-center shadow-[0_0_40px_rgba(59,130,246,0.3)]">
                    <div className="w-16 h-16 rounded-full border border-blue-400/20 flex items-center justify-center">
                      <div className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_15px_#60A5FA]" />
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}