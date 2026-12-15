"use client";

export function ToolLoadingSkeleton() {
  return (
    <div className="flex-1 flex flex-col items-center justify-start bg-bg-base w-full px-4 pt-12 pb-16">
      <div className="w-full max-w-4xl border-2 border-dashed border-border-default rounded-3xl flex flex-col items-center justify-center py-16 px-8 bg-bg-surface/60 animate-pulse">
        <div className="w-10 h-10 rounded-xl bg-blue/15 mb-4" />
        <div className="h-5 w-44 rounded-lg bg-bg-muted mb-2.5" />
        <div className="h-3.5 w-64 rounded-lg bg-bg-subtle" />
      </div>
    </div>
  );
}
