"use client";

import { useEffect, useState } from "react";
import { X, ChevronRight, ChevronDown, Shield } from "lucide-react";
import { useTranslation } from "react-i18next";
import Link from "next/link";
import { cn } from "@/utils";
import { TOOL_CATALOG, getToolBySlug } from "@/config/toolCatalogData";

interface ToolArticleDialogProps {
  open: boolean;
  onClose: () => void;
  toolKey: string;
}

export function ToolArticleBody({
  toolKey,
  inDialog = false,
}: {
  toolKey: string;
  inDialog?: boolean;
}) {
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

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className={cn("pk-instructions w-full mx-auto space-y-10", inDialog ? "max-w-2xl" : "max-w-3xl")}>
      {/* 1. Overview Card */}
      <section className="rounded-[22px] bg-[#f5f5f7] dark:bg-white/[0.05] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] p-6 sm:p-7">
        <h3 className="text-[19px] sm:text-[21px] font-semibold text-primary tracking-[-0.02em] leading-snug mb-2.5">
          {introTitle}
        </h3>
        <p className="text-[14px] text-secondary leading-relaxed">{introDesc}</p>

        {Array.isArray(badges) && badges.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-4">
            {badges.map((badge, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 rounded-full bg-white dark:bg-white/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.04)] text-primary/85 text-[11.5px] font-medium"
              >
                {badge}
              </span>
            ))}
          </div>
        )}

        {principle && principle !== `${baseKey}.principle` && (
          <div className="mt-5 pt-4 border-t border-black/[0.06] dark:border-white/[0.08] flex items-start gap-2 text-[12.5px] text-secondary leading-relaxed">
            <Shield size={14} className="shrink-0 mt-0.5 text-primary/70" />
            <span>{principle}</span>
          </div>
        )}
      </section>

      {/* 2. Steps — Crisp 3-column Apple bento cards on desktop, clean stack on mobile */}
      {Array.isArray(steps) && steps.length > 0 && (
        <section>
          <h3 className="text-[12px] font-semibold uppercase tracking-wider text-secondary/75 mb-3.5 px-1">
            {t(`${baseKey}.howToUse`)}
          </h3>
          <div
            className={cn(
              "grid gap-3",
              inDialog ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-3"
            )}
          >
            {steps.map((step, idx) => (
              <div
                key={idx}
                className="rounded-[18px] bg-[#f5f5f7] dark:bg-white/[0.05] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] p-5 flex flex-col"
              >
                <span className="text-[11px] font-semibold tabular-nums text-secondary/65 mb-2">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h4 className="text-[14.5px] font-semibold text-primary tracking-[-0.01em] leading-snug mb-1.5">
                  {step.title.replace(/^(步骤\s*\d+[\.\、\s]*|Step\s*\d+[\.\:\s]*)/i, "")}
                </h4>
                <p className="text-[13px] text-secondary leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. FAQ — Smooth Apple Accordion inside soft surface container */}
      {Array.isArray(features) && features.length > 0 && (
        <section>
          <h3 className="text-[12px] font-semibold uppercase tracking-wider text-secondary/75 mb-3.5 px-1">
            {t(`${baseKey}.whatIs`)}
          </h3>
          <div className="rounded-[20px] bg-[#f5f5f7] dark:bg-white/[0.05] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] px-5 sm:px-6 divide-y divide-black/[0.06] dark:divide-white/[0.08]">
            {features.map((feature, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 py-4 text-left group"
                  >
                    <span className="text-[14px] font-semibold text-primary leading-snug">
                      {feature.title}
                    </span>
                    <ChevronDown
                      size={15}
                      className={cn(
                        "text-secondary/70 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>
                  <div
                    className={cn(
                      "grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    )}
                  >
                    <div className="overflow-hidden">
                      <p className="text-[13px] text-secondary leading-relaxed pb-4">
                        {feature.desc}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. Related Tools */}
      {relatedTools.length > 0 && (
        <section>
          <h3 className="text-[12px] font-semibold uppercase tracking-wider text-secondary/75 mb-3.5 px-1">
            {lang === "zh" ? "相关工具" : "Related Tools"}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {relatedTools.map((rel) => (
              <Link
                key={rel.slug}
                href={`/${lang}/${rel.slug}`}
                prefetch={false}
                className="emil-tile emil-press group flex flex-col justify-between p-4 rounded-[16px] bg-[#f5f5f7] dark:bg-white/[0.05] shadow-[inset_0_0_0_1px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)] hover:bg-[#ebebf0] dark:hover:bg-white/[0.1] transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[14px] font-semibold text-primary truncate">
                      {t(`tools.${rel.toolKey}`)}
                    </span>
                    <ChevronRight
                      size={14}
                      className="text-secondary/60 shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5"
                    />
                  </div>
                  <p className="text-[12px] text-secondary leading-relaxed line-clamp-2">
                    {t(`desc.${rel.toolKey}`)}
                  </p>
                </div>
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

        <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 border-b border-border-default/60 shrink-0">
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
