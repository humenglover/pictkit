"use client";

import React, { useEffect, useRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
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
  LayoutTemplate,
} from "lucide-react";

const TECH_IDS = [
  { id: "react", level: 0, icon: Layers },
  { id: "ts", level: 1, icon: Code2 },
  { id: "vite", level: 1, icon: Wrench },
  { id: "wasm", level: 1, icon: Cpu },
  { id: "fabric", level: 1, icon: ImageIcon },
  { id: "router", level: 2, icon: Route },
  { id: "radix", level: 2, icon: LayoutTemplate },
  { id: "framer", level: 2, icon: Sparkles },
  { id: "i18next", level: 2, icon: Globe2 },
  { id: "zustand", level: 2, icon: Database },
  { id: "lucide", level: 2, icon: Paintbrush },
  { id: "tailwind", level: 2, icon: Paintbrush },
];

const EDGES = [
  { source: 0, target: 1 },
  { source: 0, target: 2 },
  { source: 0, target: 3 },
  { source: 0, target: 4 },
  { source: 1, target: 5 },
  { source: 1, target: 11 },
  { source: 2, target: 5 },
  { source: 2, target: 6 },
  { source: 2, target: 7 },
  { source: 3, target: 7 },
  { source: 3, target: 8 },
  { source: 3, target: 9 },
  { source: 4, target: 9 },
  { source: 4, target: 10 },
  { source: 4, target: 11 },
];

export default function TechConstellation({
  techNames,
}: {
  techNames: Record<string, string>;
}) {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartRef.current) return;
    let disposed = false;
    let chart: any = null;
    let handleResize: (() => void) | null = null;

    void (async () => {
      const echarts = await import("echarts");
      if (disposed || !chartRef.current) return;

      chart = echarts.init(chartRef.current, "dark", { renderer: "canvas" });

      const nodes = TECH_IDS.map((tech) => {
        const isCore = tech.level === 0;
        const isPrimary = tech.level === 1;
        const size = isCore ? 64 : isPrimary ? 48 : 36;
        const iconSize = isCore ? 40 : isPrimary ? 32 : 24;
        const color = isCore ? "#3b82f6" : isPrimary ? "#06b6d4" : "#8b5cf6";

        const svgString = renderToStaticMarkup(
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
            <defs>
              <radialGradient id="grad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={color} stopOpacity="0.3" />
                <stop offset="100%" stopColor="#030712" stopOpacity="0.9" />
              </radialGradient>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="0" stdDeviation={isCore ? "6" : "4"} floodColor={color} floodOpacity="0.8" />
              </filter>
            </defs>
            <circle cx="50" cy="50" r="38" fill="url(#grad)" stroke={color} strokeWidth={isCore ? "3" : "1.5"} filter="url(#glow)" />
            <g transform={`translate(${50 - iconSize / 2}, ${50 - iconSize / 2})`}>
              <tech.icon color={isCore ? "#ffffff" : color} size={iconSize} strokeWidth={isCore ? 2 : 1.5} />
            </g>
          </svg>
        );
        const dataUri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;

        return {
          id: tech.id,
          name: techNames[tech.id] || tech.id,
          symbol: `image://${dataUri}`,
          symbolSize: size * (100 / 76),
          label: {
            show: true,
            position: "bottom",
            distance: 4,
            color: "#cbd5e1",
            fontSize: isCore ? 14 : 12,
            fontWeight: isCore ? "bold" : "normal",
            backgroundColor: "rgba(3, 7, 18, 0.7)",
            padding: [4, 8],
            borderRadius: 4,
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.1)",
          },
        };
      });

      const links = EDGES.map((edge) => ({
        source: edge.source,
        target: edge.target,
        lineStyle: {
          width: 2,
          curveness: (edge.source + edge.target) / 30,
          opacity: 0.4,
          color: new echarts.graphic.LinearGradient(0, 0, 1, 1, [
            { offset: 0, color: "rgba(59, 130, 246, 0.8)" },
            { offset: 1, color: "rgba(139, 92, 246, 0.5)" },
          ]),
        },
      }));

      chart.setOption({
        backgroundColor: "transparent",
        tooltip: { show: false },
        animationDurationUpdate: 1500,
        series: [
          {
            type: "graph",
            layout: "force",
            data: nodes,
            links,
            roam: true,
            force: { repulsion: 450, edgeLength: [80, 150], gravity: 0.08 },
            emphasis: { focus: "adjacency", lineStyle: { width: 4, opacity: 1 } },
          },
        ],
      });

      handleResize = () => chart.resize();
      window.addEventListener("resize", handleResize);
    })();

    return () => {
      disposed = true;
      if (handleResize) window.removeEventListener("resize", handleResize);
      if (chart) chart.dispose();
    };
  }, [techNames]);

  return (
    <div className="w-full relative py-8">
      <div
        className="relative w-full h-[460px] rounded-[32px] overflow-hidden border border-white/10 shadow-2xl"
        style={{ background: "radial-gradient(ellipse at bottom, #0d1d31 0%, #030712 100%)" }}
      >
        <div ref={chartRef} className="w-full h-full relative z-10" />
      </div>
    </div>
  );
}
