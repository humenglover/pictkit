"use client";

import React, { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { renderToStaticMarkup } from "react-dom/server";
import { ALL_TOOLS } from "@/data/tools";
import { Layers, Settings, Sparkles, Tags, Grid3X3 } from "lucide-react";
import { startNavigationProgress } from "@/components/layout/NavigationProgress";
import type { Locale } from "@/lib/i18n";

const GROUPS = [
  { id: "basicOps", zhName: "基础操作", enName: "Basic Ops", icon: Settings, color: "#06b6d4", angleDeg: -135 },
  { id: "filterAdjust", zhName: "滤镜调整", enName: "Filter & Adjust", icon: Sparkles, color: "#8b5cf6", angleDeg: -45 },
  { id: "markInfo", zhName: "标记信息", enName: "Mark & Info", icon: Tags, color: "#ec4899", angleDeg: 45 },
  { id: "combineConvert", zhName: "拼接转换", enName: "Combine & Convert", icon: Grid3X3, color: "#10b981", angleDeg: 135 },
];

const STARS = Array.from({ length: 36 }, (_, i) => ({
  size: ((i * 17) % 22) / 10 + 0.6,
  left: (i * 37 + 13) % 100,
  top: (i * 53 + 7) % 100,
}));

function createDataUri(Icon: React.ElementType, iconSize: number, color: string, isCore = false) {
  const svgString = renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
      <defs>
        <radialGradient id={`grad-${color.replace("#", "")}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={color} stopOpacity="0.32" />
          <stop offset="100%" stopColor="#030712" stopOpacity="0.92" />
        </radialGradient>
      </defs>
      <circle
        cx="50"
        cy="50"
        r="38"
        fill={`url(#grad-${color.replace("#", "")})`}
        stroke={color}
        strokeWidth={isCore ? "3" : "1.8"}
      />
      <g transform={`translate(${50 - iconSize / 2}, ${50 - iconSize / 2})`}>
        <Icon color={isCore ? "#ffffff" : color} size={iconSize} strokeWidth={isCore ? 2 : 1.6} />
      </g>
    </svg>
  );
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
}

export default function ToolsConstellation({
  lang,
  toolNames,
}: {
  lang: Locale;
  toolNames: Record<string, string>;
}) {
  const router = useRouter();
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

      const buildOption = () => {
        const w = chartRef.current?.clientWidth || 1000;
        const isMobile = w < 640;
        const rxInner = isMobile ? 95 : 190;
        const ryInner = isMobile ? 85 : 105;
        const rxOuter = isMobile ? 165 : 430;
        const ryOuter = isMobile ? 185 : 210;

        const nodes: any[] = [];
        const links: any[] = [];

        // Center Core Node
        nodes.push({
          id: "core",
          name: "PictKit",
          x: 0,
          y: 0,
          symbol: `image://${createDataUri(Layers, 30, "#3b82f6", true)}`,
          symbolSize: isMobile ? 44 : 58,
          path: "",
          label: {
            show: true,
            position: "bottom",
            distance: 6,
            color: "#ffffff",
            fontSize: isMobile ? 12 : 14,
            fontWeight: "bold",
            backgroundColor: "rgba(59, 130, 246, 0.25)",
            padding: [4, 10],
            borderRadius: 8,
            borderWidth: 1,
            borderColor: "#3b82f6",
          },
        });

        // Deterministic radial ring layout — ZERO overlapping labels, ZERO collapse on scroll
        GROUPS.forEach((group) => {
          const rad = (group.angleDeg * Math.PI) / 180;
          const gx = Math.cos(rad) * rxInner;
          const gy = Math.sin(rad) * ryInner;

          nodes.push({
            id: group.id,
            name: lang === "zh" ? group.zhName : group.enName,
            x: gx,
            y: gy,
            symbol: `image://${createDataUri(group.icon, 22, group.color, true)}`,
            symbolSize: isMobile ? 34 : 44,
            path: "",
            label: {
              show: true,
              position: "bottom",
              distance: 5,
              color: group.color,
              fontSize: isMobile ? 10 : 12,
              fontWeight: "bold",
              backgroundColor: "rgba(3, 7, 18, 0.85)",
              padding: [3, 8],
              borderRadius: 6,
              borderWidth: 1,
              borderColor: group.color,
            },
          });

          links.push({
            source: "core",
            target: group.id,
            lineStyle: {
              width: 2,
              curveness: 0.12,
              opacity: 0.55,
              color: new echarts.graphic.LinearGradient(0, 0, 1, 1, [
                { offset: 0, color: "rgba(59, 130, 246, 0.8)" },
                { offset: 1, color: group.color },
              ]),
            },
          });

          // Evenly fan this group's tools along its dedicated 76-degree quadrant arc
          const groupTools = ALL_TOOLS.filter((t) => t.group === group.id);
          const arcSpan = 74;
          const startDeg = group.angleDeg - arcSpan / 2;
          const stepDeg = groupTools.length > 1 ? arcSpan / (groupTools.length - 1) : 0;

          groupTools.forEach((tool, idx) => {
            const deg = startDeg + idx * stepDeg;
            const tRad = (deg * Math.PI) / 180;
            // Alternate slight radial stagger so neighbor labels have generous breathing room
            const stagger = idx % 2 === 0 ? 1 : 0.86;
            const tx = Math.cos(tRad) * rxOuter * stagger;
            const ty = Math.sin(tRad) * ryOuter * stagger;

            nodes.push({
              id: tool.toolKey,
              name: toolNames[tool.toolKey] || tool.toolKey,
              x: tx,
              y: ty,
              symbol: `image://${createDataUri(tool.Icon, 16, group.color, false)}`,
              symbolSize: isMobile ? 24 : 30,
              path: tool.path,
              label: {
                show: true,
                position: "bottom",
                distance: 4,
                color: "#e2e8f0",
                fontSize: isMobile ? 9 : 11,
                backgroundColor: "rgba(3, 7, 18, 0.78)",
                padding: [2, 6],
                borderRadius: 4,
                borderWidth: 1,
                borderColor: "rgba(255,255,255,0.08)",
              },
            });

            links.push({
              source: group.id,
              target: tool.toolKey,
              lineStyle: {
                width: 1.2,
                curveness: 0.12,
                opacity: 0.32,
                color: group.color,
              },
            });
          });
        });

        return {
          backgroundColor: "transparent",
          tooltip: {
            show: true,
            formatter: (params: any) => {
              if (!params.data.path) return "";
              const hint = lang === "zh" ? "点击进入" : "Click to enter";
              return `<div style="padding: 4px 8px; font-weight: bold; font-size: 13px;">${params.data.name} <br/> <span style="font-size: 11px; font-weight: normal; color: #94a3b8;">${hint}</span></div>`;
            },
            backgroundColor: "rgba(3, 7, 18, 0.92)",
            borderColor: "#3b82f6",
            textStyle: { color: "#fff" },
          },
          series: [
            {
              type: "graph",
              layout: "none",
              data: nodes,
              links,
              roam: "move",
              scaleLimit: { min: 0.7, max: 1.6 },
              emphasis: {
                focus: "adjacency",
                scale: true,
                lineStyle: { width: 3, opacity: 1 },
              },
            },
          ],
        };
      };

      chart.setOption(buildOption());

      chart.on("click", (params: any) => {
        if (params.data && params.data.path) {
          startNavigationProgress();
          router.push(`/${lang}${params.data.path}`);
        }
      });

      chart.on("mouseover", (params: any) => {
        if (params.data && params.data.path) {
          chart.getZr().setCursorStyle("pointer");
        } else {
          chart.getZr().setCursorStyle("default");
        }
      });

      handleResize = () => {
        if (!chart) return;
        chart.resize();
        chart.setOption(buildOption(), true);
      };
      window.addEventListener("resize", handleResize);
    })();

    return () => {
      disposed = true;
      if (handleResize) window.removeEventListener("resize", handleResize);
      if (chart) chart.dispose();
    };
  }, [lang, toolNames, router]);

  return (
    <div className="w-full relative py-4">
      <div
        className="relative w-full h-[460px] md:h-[540px] rounded-[32px] md:rounded-[40px] overflow-hidden border border-white/10 shadow-2xl"
        style={{ background: "radial-gradient(ellipse at bottom, #0d1d31 0%, #030712 100%)" }}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[90%] bg-blue-500/5 blur-[150px] pointer-events-none rounded-full" />
        {STARS.map((s, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-blue-100 pointer-events-none opacity-40"
            style={{
              width: `${s.size}px`,
              height: `${s.size}px`,
              left: `${s.left}%`,
              top: `${s.top}%`,
            }}
          />
        ))}
        <div ref={chartRef} className="w-full h-full relative z-10" />
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div className="bg-white/10 backdrop-blur-md px-5 py-1.5 rounded-full border border-white/10 text-white/75 text-xs sm:text-sm flex items-center gap-2 shadow-lg whitespace-nowrap">
            <Sparkles size={14} className="text-blue-400" />
            {lang === "zh" ? "点击星球直接进入对应工具" : "Click any planet to open tool"}
          </div>
        </div>
      </div>
    </div>
  );
}
