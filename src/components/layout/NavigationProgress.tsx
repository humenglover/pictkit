"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const START_EVENT = "pictkit:nav-start";

export function startNavigationProgress() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(START_EVENT));
  }
}

export function NavigationProgress() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const activeRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  const finish = () => {
    if (!activeRef.current) return;
    activeRef.current = false;
    clearTimers();
    setProgress(1);
    const hideId = window.setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 200);
    timersRef.current.push(hideId);
  };

  const start = () => {
    clearTimers();
    activeRef.current = true;
    setVisible(true);
    setProgress(0.18);

    timersRef.current.push(
      window.setTimeout(() => activeRef.current && setProgress(0.45), 140),
      window.setTimeout(() => activeRef.current && setProgress(0.68), 420),
      window.setTimeout(() => activeRef.current && setProgress(0.84), 950),
      window.setTimeout(() => activeRef.current && setProgress(0.92), 2000),
      window.setTimeout(() => finish(), 8000)
    );
  };

  // Complete immediately when Next.js finishes switching pathname
  useEffect(() => {
    finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    const onCustomStart = () => start();

    const onDocumentClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.("a");
      if (!anchor) return;
      if (anchor.hasAttribute("download")) return;
      const targetAttr = anchor.getAttribute("target");
      if (targetAttr && targetAttr !== "_self") return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
        return;
      }

      try {
        const nextUrl = new URL(anchor.href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;
        const currPath = window.location.pathname.replace(/\/+$/, "");
        const nextPath = nextUrl.pathname.replace(/\/+$/, "");
        if (currPath === nextPath && nextUrl.search === window.location.search) return;
        start();
      } catch {
        // Ignore malformed URLs
      }
    };

    window.addEventListener(START_EVENT, onCustomStart);
    document.addEventListener("click", onDocumentClick, true);
    return () => {
      clearTimers();
      window.removeEventListener(START_EVENT, onCustomStart);
      document.removeEventListener("click", onDocumentClick, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!visible && progress === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[200] h-[2.5px] pointer-events-none"
    >
      <div
        className="h-full w-full bg-[#0071e3] dark:bg-[#2997ff] origin-left shadow-[0_0_8px_rgba(0,113,227,0.45)]"
        style={{
          transform: `scaleX(${progress})`,
          opacity: visible ? 1 : 0,
          transition:
            progress === 1
              ? "transform 160ms cubic-bezier(0.23, 1, 0.32, 1), opacity 180ms ease-out 80ms"
              : "transform 280ms cubic-bezier(0.23, 1, 0.32, 1), opacity 120ms ease-out",
        }}
      />
    </div>
  );
}
