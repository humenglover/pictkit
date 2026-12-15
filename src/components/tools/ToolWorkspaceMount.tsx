"use client";

import { useEffect, useState } from "react";

export function ToolWorkspaceMount({
  fallbackSeoContent,
  children,
}: {
  fallbackSeoContent: React.ReactNode;
  children: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="relative w-full flex-1 flex flex-col min-h-0 overflow-hidden">
      {!mounted && <div className="sr-only">{fallbackSeoContent}</div>}
      {children}
    </div>
  );
}
