import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { renderToStaticMarkup } from 'react-dom/server';
import { ALL_TOOLS } from '@/data/tools';
import { Layers, Settings, Sparkles, Tags, Grid3X3 } from 'lucide-react';

const GROUPS = [
  { id: 'basicOps', zhName: '基础操作', enName: 'Basic Ops', icon: Settings, color: '#06b6d4' },
  { id: 'filterAdjust', zhName: '滤镜调整', enName: 'Filter & Adjust', icon: Sparkles, color: '#8b5cf6' },
  { id: 'markInfo', zhName: '标记信息', enName: 'Mark & Info', icon: Tags, color: '#ec4899' },
  { id: 'combineConvert', zhName: '拼接转换', enName: 'Combine & Convert', icon: Grid3X3, color: '#10b981' },
];

function createDataUri(Icon: React.ElementType, iconSize: number, color: string, isCore = false) {
  const svgString = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
      <defs>
        <radialGradient id={`grad-${color.replace('#', '')}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor="#030712" stopOpacity="0.9" />
        </radialGradient>
        <filter id={`glow-${color.replace('#', '')}`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="0" stdDeviation={isCore ? "6" : "4"} floodColor={color} floodOpacity="0.8" />
        </filter>
      </defs>
      <circle 
        cx="50" 
        cy="50" 
        r="38" 
        fill={`url(#grad-${color.replace('#', '')})`} 
        stroke={color} 
        strokeWidth={isCore ? "3" : "1.5"} 
        filter={`url(#glow-${color.replace('#', '')})`} 
      />
      <g transform={`translate(${50 - iconSize/2}, ${50 - iconSize/2})`}>
        <Icon color={isCore ? "#ffffff" : color} size={iconSize} strokeWidth={isCore ? 2 : 1.5} />
      </g>
    </svg>
  );
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
}

export default function ToolsConstellation() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartRef.current) return
    let disposed = false
    let chart: any = null
    let handleResize: (() => void) | null = null

    void (async () => {
      const echarts = await import('echarts')
      if (disposed || !chartRef.current) return

      chart = echarts.init(chartRef.current, 'dark', { renderer: 'canvas' });

      const nodes: any[] = [];
      const links: any[] = [];

    // Core Node (PictKit)
    nodes.push({
      id: 'core',
      name: 'PictKit',
      symbol: `image://${createDataUri(Layers, 32, '#3b82f6', true)}`,
      symbolSize: 65,
      path: '', // No navigation for core
      label: {
        show: true,
        position: 'bottom',
        distance: 10,
        color: '#ffffff',
        fontSize: 16,
        fontWeight: 'bold',
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        padding: [6, 12],
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#3b82f6',
      },
      itemStyle: { shadowBlur: 50, shadowColor: '#3b82f6' }
    });

    // Group Nodes
    GROUPS.forEach((group) => {
      nodes.push({
        id: group.id,
        name: i18n.language.startsWith('zh') ? group.zhName : group.enName,
        symbol: `image://${createDataUri(group.icon, 24, group.color, true)}`,
        symbolSize: 50,
        path: '',
        label: {
          show: true,
          position: 'bottom',
          distance: 8,
          color: group.color,
          fontSize: 14,
          fontWeight: 'bold',
          backgroundColor: 'rgba(3, 7, 18, 0.7)',
          padding: [4, 10],
          borderRadius: 6,
          borderWidth: 1,
          borderColor: group.color,
        },
      });

      links.push({
        source: 'core',
        target: group.id,
        lineStyle: {
          width: 2.5,
          curveness: 0.2,
          opacity: 0.5,
          color: new echarts.graphic.LinearGradient(0, 0, 1, 1, [
            { offset: 0, color: 'rgba(59, 130, 246, 0.8)' },
            { offset: 1, color: group.color }
          ]),
        },
      });
    });

    // Tool Nodes
    ALL_TOOLS.forEach((tool) => {
      const group = GROUPS.find((g) => g.id === tool.group) || GROUPS[0];
      
      nodes.push({
        id: tool.toolKey,
        name: t(`tools.${tool.toolKey}`),
        symbol: `image://${createDataUri(tool.Icon, 16, group.color, false)}`,
        symbolSize: 35,
        path: tool.path, // We will use this to navigate on click
        label: {
          show: true,
          position: 'bottom',
          distance: 4,
          color: '#cbd5e1',
          fontSize: 12,
          backgroundColor: 'rgba(3, 7, 18, 0.6)',
          padding: [4, 8],
          borderRadius: 4,
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.05)',
        },
      });

      links.push({
        source: tool.group,
        target: tool.toolKey,
        lineStyle: {
          width: 1.5,
          curveness: 0.15 + Math.random() * 0.1,
          opacity: 0.3,
          color: group.color,
        },
      });
    });

    const option: any = {
      backgroundColor: 'transparent',
      tooltip: {
        show: true,
        formatter: (params: any) => {
          if (!params.data.path) return '';
          const hint = i18n.language.startsWith('zh') ? '点击进入' : 'Click to enter';
          return `<div style="padding: 4px 8px; font-weight: bold; font-size: 13px;">${params.data.name} <br/> <span style="font-size: 11px; font-weight: normal; color: #94a3b8;">${hint}</span></div>`;
        },
        backgroundColor: 'rgba(3, 7, 18, 0.9)',
        borderColor: '#3b82f6',
        textStyle: { color: '#fff' }
      },
      animationDurationUpdate: 2000,
      animationEasingUpdate: 'quinticInOut' as any,
      series: [
        {
          type: 'graph',
          layout: 'force',
          data: nodes,
          links: links,
          roam: true,
          label: { show: true },
          force: {
            repulsion: 800,
            edgeLength: [80, 220],
            gravity: 0.03,
            layoutAnimation: true,
          },
          emphasis: {
            focus: 'adjacency',
            scale: true,
            lineStyle: { width: 4, opacity: 1 },
          },
        },
      ],
    };

      chart.setOption(option);

      // Navigation on Click
      chart.on('click', (params: any) => {
        if (params.data && params.data.path) {
          navigate(`/${i18n.language}${params.data.path}`);
        }
      });

      // Make cursors pointer for interactive nodes
      chart.on('mouseover', (params: any) => {
        if (params.data && params.data.path) {
          chart.getZr().setCursorStyle('pointer');
        } else {
          chart.getZr().setCursorStyle('default');
        }
      });

      handleResize = () => chart.resize();
      window.addEventListener('resize', handleResize);
    })()

    return () => {
      disposed = true
      if (handleResize) window.removeEventListener('resize', handleResize)
      if (chart) chart.dispose()
    };
  }, [t, i18n.language, navigate]);

  return (
    <div className="w-full relative py-8">
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.1; transform: scale(0.8); }
          50% { opacity: 0.8; transform: scale(1.2); }
        }
        .galaxy-bg {
          background: radial-gradient(ellipse at bottom, #0d1d31 0%, #030712 100%);
        }
      `}</style>
      <div className="relative w-full h-[600px] md:h-[500px] galaxy-bg rounded-[40px] overflow-hidden border border-white/10 shadow-2xl">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[90%] bg-blue-500/5 blur-[150px] pointer-events-none rounded-full" />
        {Array.from({ length: 50 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-blue-100 pointer-events-none"
            style={{
              width: Math.random() * 2.5 + 0.5 + 'px',
              height: Math.random() * 2.5 + 0.5 + 'px',
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
              animation: `twinkle ${Math.random() * 4 + 2}s infinite ${Math.random() * 2}s`
            }}
          />
        ))}
        <div ref={chartRef} className="w-full h-full relative z-10" />
        
        {/* Floating Instruction overlay */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div className="bg-white/10 backdrop-blur-md px-6 py-2 rounded-full border border-white/10 text-white/70 text-sm flex items-center gap-2 shadow-lg whitespace-nowrap">
            <Sparkles size={16} className="text-blue-400" />
            {i18n.language.startsWith('zh') ? '拖拽星图探索工具，点击星球直接进入' : 'Drag to explore, click to enter'}
          </div>
        </div>
      </div>
    </div>
  );
}
