import React, { useRef, useState } from 'react';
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

// --- 技术生态节点数据 (完整 12 项) ---
const TECH_DATA = [
  { id: 'core', name: 'React 18', category: 'Frontend Core', desc: '高性能 UI 渲染引擎', level: 'core', icon: Layers },
  { id: 'ts', name: 'TypeScript', category: 'Language', desc: '静态类型系统', level: 'primary', icon: Code2 },
  { id: 'vite', name: 'Vite', category: 'Build Tool', desc: '极速构建引擎', level: 'primary', icon: Wrench },
  { id: 'tailwind', name: 'Tailwind CSS', category: 'Styling', desc: '原子化 CSS 框架', level: 'secondary', icon: Paintbrush },
  { id: 'wasm', name: 'WebAssembly', category: 'Core Engine', desc: '底层图像算法加速', level: 'primary', icon: Cpu },
  { id: 'fabric', name: 'Fabric.js', category: 'Canvas Engine', desc: 'HTML5 互动绘图', level: 'secondary', icon: ImageIcon },
  { id: 'router', name: 'React Router', category: 'Routing', desc: '应用级路由架构', level: 'tertiary', icon: Route },
  { id: 'framer', name: 'Framer Motion', category: 'Animation', desc: '声明式物理动效', level: 'tertiary', icon: Sparkles },
  { id: 'zustand', name: 'Zustand', category: 'State', desc: '极简状态管理', level: 'tertiary', icon: Database },
  { id: 'i18next', name: 'i18next', category: 'Localization', desc: '全局多语言引擎', level: 'tertiary', icon: Globe2 },
  { id: 'radix', name: 'Radix UI', category: 'Component', desc: '无障碍基础组件', level: 'tertiary', icon: LayoutTemplate },
  { id: 'lucide', name: 'Lucide React', category: 'Iconography', desc: '现代矢量图标集', level: 'tertiary', icon: Paintbrush }
];

export default function PremiumTechEcosystem() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  // 统一处理鼠标移动，将坐标传递给 CSS 变量，实现 Spotlight 效果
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
      className="w-full max-w-6xl mx-auto min-h-[600px] bg-[#030712] rounded-[40px] border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.5)] p-6 md:p-12 relative overflow-hidden font-sans flex flex-col items-center justify-center mt-12 mb-12 group"
    >
      {/* 注入顶级质感的 CSS 控制 */}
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
            grid-auto-rows: 160px;
          }
          .yuemu-card-core { grid-column: span 2; grid-row: span 2; }
          .yuemu-card-primary { grid-column: span 1; grid-row: span 2; }
          .yuemu-card-secondary { grid-column: span 2; grid-row: span 1; }
          .yuemu-card-tertiary { grid-column: span 1; grid-row: span 1; }
        }

        /* 核心机密：物理边缘的高光内阴影 */
        .yuemu-spotlight-card {
          position: relative;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 24px;
          overflow: hidden;
          box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.1);
          transition: border-color 0.3s ease, background 0.3s ease, transform 0.3s ease;
        }

        /* 核心机密：使用伪元素实现鼠标跟随光晕 */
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
        
        /* 边框的光晕边缘 */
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

      {/* 高级极简背景：宇宙深蓝弥散光 */}
      <div className="absolute top-0 inset-x-0 h-[600px] bg-[radial-gradient(ellipse_at_top,rgba(37,99,235,0.15),transparent_60%)] pointer-events-none" />

      {/* 鼠标事件监听容器 */}
      <div
        ref={containerRef}
        className="yuemu-bento-grid w-full"
        onMouseMove={handleMouseMove}
        style={{
          '--mouse-x': `${mousePosition.x}px`,
          '--mouse-y': `${mousePosition.y}px`,
        } as React.CSSProperties}
      >
        {TECH_DATA.map((node, idx) => {
          const isCore = node.level === 'core';
          const isPrimary = node.level === 'primary';

          return (
            <motion.div
              key={node.id}
              className={`yuemu-spotlight-card yuemu-card-${node.level} flex flex-col p-6 group cursor-default hover:-translate-y-1`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.7, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="relative z-10 flex flex-col h-full justify-between">

                {/* 顶部：Icon 与 分类 */}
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
                    {node.category}
                  </span>
                </div>

                {/* 底部：标题与描述 */}
                <div className={`${isCore || isPrimary ? 'mt-auto pt-8' : 'mt-4'}`}>
                  <h3 className={`font-semibold tracking-tight text-white ${isCore ? 'text-3xl' : isPrimary ? 'text-2xl' : 'text-lg'}`}>
                    {node.name}
                  </h3>
                  <p className={`mt-2 ${isCore || isPrimary ? 'text-zinc-400 text-sm leading-relaxed' : 'text-zinc-500 text-xs line-clamp-2'}`}>
                    {node.desc}
                  </p>
                </div>
              </div>

              {/* 针对核心大卡的特殊装饰：发光射线 */}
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