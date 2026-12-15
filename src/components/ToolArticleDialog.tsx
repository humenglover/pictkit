"use client";

import { useEffect } from "react";
import { X, ChevronRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import Link from "next/link";
import { TOOL_CATALOG, getToolBySlug } from "@/config/toolCatalogData";

interface ToolArticleDialogProps {
  open: boolean;
  onClose: () => void;
  toolKey: string;
}

export function ToolArticleBody({ toolKey }: { toolKey: string; inDialog?: boolean }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language === "zh" ? "zh" : "en";
  const baseKey = `pages.${toolKey}.article`;
  const currentCatalog = TOOL_CATALOG.find((item) => item.pageLocaleKey === toolKey);
  const relatedTools = (currentCatalog?.relatedSlugs || [])
    .map((s) => getToolBySlug(s))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const badges = t(`${baseKey}.badges`, { returnObjects: true }) as string[];
  const steps = t(`${baseKey}.steps`, { returnObjects: true }) as Array<{
    title: string;
    desc: string;
  }>;
  const features = t(`${baseKey}.features`, { returnObjects: true }) as Array<{
    title: string;
    desc: string;
  }>;

  const introTitle = t(`${baseKey}.introTitle`);
  const introDesc = t(`${baseKey}.introDesc`);
  const principle = t(`${baseKey}.principle`);

  return (
    <div className="w-full max-w-2xl mx-auto space-y-8">
      {/* 1. Overview */}
      <section className="space-y-3">
        <h3 className="text-[17px] font-semibold text-primary tracking-[-0.015em]">
          {introTitle}
        </h3>
        <p className="text-[14px] text-secondary leading-relaxed">{introDesc}</p>

        {Array.isArray(badges) && badges.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {badges.map((badge, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-secondary text-[11.5px] font-medium"
              >
                {badge}
              </span>
            ))}
          </div>
        )}

        {principle && principle !== `${baseKey}.principle` && (
          <p className="p-3.5 rounded-[14px] bg-[#f5f5f7] dark:bg-white/[0.06] text-[13px] text-secondary leading-relaxed">
            {principle}
          </p>
        )}
      </section>

      {/* 2. Steps — Clean vertical list, zero awkward horizontal scrollbar */}
      {Array.isArray(steps) && steps.length > 0 && (
        <section className="pt-6 border-t border-border-default/60">
          <h3 className="text-[12px] font-semibold uppercase tracking-wider text-secondary/75 mb-4">
            {t(`${baseKey}.howToUse`)}
          </h3>
          <ol className="space-y-4">
            {steps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-primary text-[12px] font-semibold tabular-nums flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <h4 className="text-[14px] font-semibold text-primary leading-snug mb-1">
                    {step.title}
                  </h4>
                  <p className="text-[13px] text-secondary leading-relaxed">{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* 3. FAQ — Quiet hairline divided list */}
      {Array.isArray(features) && features.length > 0 && (
        <section className="pt-6 border-t border-border-default/60">
          <h3 className="text-[12px] font-semibold uppercase tracking-wider text-secondary/75 mb-3">
            {t(`${baseKey}.whatIs`)}
          </h3>
          <div className="divide-y divide-border-default/60">
            {features.map((feature, idx) => (
              <div key={idx} className="py-3.5 first:pt-1 last:pb-0">
                <h4 className="text-[14px] font-semibold text-primary mb-1">{feature.title}</h4>
                <p className="text-[13px] text-secondary leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. Related Tools — Matches homepage Apple tile style */}
      {relatedTools.length > 0 && (
        <section className="pt-6 border-t border-border-default/60">
          <h3 className="text-[12px] font-semibold uppercase tracking-wider text-secondary/75 mb-3">
            {lang === "zh" ? "相关工具" : "Related Tools"}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {relatedTools.map((rel) => (
              <Link
                key={rel.slug}
                href={`/${lang}/${rel.slug}`}
                prefetch={false}
                className="emil-tile emil-press group flex items-center justify-between gap-2 px-3.5 py-3 rounded-[14px] bg-[#f5f5f7] dark:bg-white/[0.06] hover:bg-[#ebebf0] dark:hover:bg-white/[0.11] transition-colors"
              >
                <span className="text-[13px] font-medium text-primary truncate">
                  {t(`tools.${rel.toolKey}`)}
                </span>
                <ChevronRight
                  size={14}
                  className="text-secondary/60 shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5"
                />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export function ToolArticleDialog({ open, onClose, toolKey }: ToolArticleDialogProps) {
  const { t } = useTranslation();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center sm:p-6 overflow-hidden">
      <div
        className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative w-full sm:max-w-2xl max-h-[86dvh] sm:max-h-[84vh] bg-bg-base rounded-t-[24px] sm:rounded-[22px] shadow-[0_24px_60px_rgba(0,0,0,0.22)] flex flex-col overflow-hidden">
        <div className="sm:hidden w-9 h-1 rounded-full bg-border-strong/50 mx-auto mt-2.5 shrink-0" />

        <div className="flex items-center justify-between px-5 sm:px-6 h-13 py-3.5 border-b border-border-default/60 shrink-0">
          <span className="text-[15px] font-semibold text-primary tracking-[-0.015em]">
            {t(`pages.${toolKey}.title`)}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="emil-press w-8 h-8 rounded-full bg-[#f5f5f7] dark:bg-white/[0.08] text-secondary hover:text-primary flex items-center justify-center transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6 custom-scrollbar pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <ToolArticleBody toolKey={toolKey} inDialog />
        </div>
      </div>
    </div>
  );
}
