"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { X, Cookie, ShieldCheck, BarChart3 } from "lucide-react";
import { cn } from "@/utils";
import type { Locale } from "@/lib/i18n";

type ConsentChoice = "all" | "essential" | null;
const STORAGE_KEY = "pictkit_cookie_consent_v2";

export interface CookieConsentLabels {
  title: string;
  desc: string;
  privacyPolicy: string;
  customize: string;
  essentialOnly: string;
  acceptAll: string;
  essentialTitle: string;
  essentialDesc: string;
  analyticsTitle: string;
  analyticsDesc: string;
  savePreferences: string;
}

function getSavedConsent(): ConsentChoice {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === "all" || v === "essential") return v;
  } catch {
    // localStorage unavailable
  }
  return null;
}

function saveConsent(choice: ConsentChoice) {
  try {
    if (choice) localStorage.setItem(STORAGE_KEY, choice);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function CookieConsentBar({
  lang,
  labels,
}: {
  lang: Locale;
  labels: CookieConsentLabels;
}) {
  const [visible, setVisible] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [analytics, setAnalytics] = useState(true);

  useEffect(() => {
    if (!getSavedConsent()) {
      const id = setTimeout(() => setVisible(true), 800);
      return () => clearTimeout(id);
    }
  }, []);

  const handleAcceptAll = () => {
    saveConsent("all");
    setVisible(false);
  };

  const handleEssentialOnly = () => {
    saveConsent("essential");
    setVisible(false);
  };

  const handleSavePreferences = () => {
    saveConsent(analytics ? "all" : "essential");
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      aria-label={labels.title}
      className={cn(
        "fixed bottom-3 left-3 right-3 sm:left-4 sm:right-4 z-[60] pointer-events-none flex justify-center"
      )}
    >
      <div
        className={cn(
          "pointer-events-auto w-full max-w-4xl",
          "bg-white/95 dark:bg-bg-surface/95 backdrop-blur-md border border-border-default rounded-2xl",
          "shadow-[0_8px_30px_rgba(0,0,0,0.10)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.35)]",
          "px-4 py-3 sm:px-5 sm:py-3.5"
        )}
      >
        {!customizeOpen ? (
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="flex items-start sm:items-center gap-2.5 flex-1 min-w-0">
              <div className="shrink-0 w-7 h-7 rounded-full bg-blue/10 flex items-center justify-center">
                <Cookie size={15} className="text-blue" />
              </div>
              <p className="text-xs text-secondary leading-snug">
                <span className="font-bold text-primary mr-1.5">{labels.title}:</span>
                {labels.desc}{" "}
                <Link
                  href={`/${lang}/privacy`}
                  prefetch={false}
                  className="text-blue font-semibold hover:underline whitespace-nowrap"
                >
                  {labels.privacyPolicy} →
                </Link>
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
              <button
                type="button"
                onClick={() => setCustomizeOpen(true)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-secondary border border-border-default hover:bg-bg-subtle hover:text-primary transition-colors"
              >
                {labels.customize}
              </button>
              <button
                type="button"
                onClick={handleEssentialOnly}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-secondary border border-border-default hover:bg-bg-subtle hover:text-primary transition-colors"
              >
                {labels.essentialOnly}
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-blue hover:bg-blue/90 transition-colors"
              >
                {labels.acceptAll}
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-extrabold text-primary flex items-center gap-2">
                <Cookie size={16} className="text-blue" />
                {labels.customize}
              </h3>
              <button
                type="button"
                onClick={() => setCustomizeOpen(false)}
                className="p-1.5 rounded-full hover:bg-bg-subtle text-secondary transition-colors"
                aria-label={lang === "zh" ? "关闭" : "Close"}
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex items-start gap-3 py-2.5 border-b border-border-default/50">
              <div className="shrink-0 mt-0.5 w-7 h-7 rounded-lg bg-green/10 flex items-center justify-center">
                <ShieldCheck size={14} className="text-green" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-primary">{labels.essentialTitle}</h4>
                  <span className="text-[11px] font-bold text-green bg-green/10 px-2 py-0.5 rounded-full">
                    {lang === "zh" ? "始终启用" : "Always on"}
                  </span>
                </div>
                <p className="text-[11px] text-secondary leading-relaxed mt-0.5">
                  {labels.essentialDesc}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 py-2.5">
              <div className="shrink-0 mt-0.5 w-7 h-7 rounded-lg bg-blue/10 flex items-center justify-center">
                <BarChart3 size={14} className="text-blue" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-primary">{labels.analyticsTitle}</h4>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={analytics}
                    onClick={() => setAnalytics(!analytics)}
                    className={cn(
                      "relative w-9 h-5 rounded-full transition-colors shrink-0",
                      analytics ? "bg-blue" : "bg-bg-muted border border-border-default"
                    )}
                  >
                    <span
                      className={cn(
                        "absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform",
                        analytics ? "left-[18px]" : "left-[2px]"
                      )}
                    />
                  </button>
                </div>
                <p className="text-[11px] text-secondary leading-relaxed mt-0.5">
                  {labels.analyticsDesc}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 mt-3 pt-2.5 border-t border-border-default/50">
              <button
                type="button"
                onClick={handleEssentialOnly}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-secondary border border-border-default hover:bg-bg-subtle transition-colors"
              >
                {labels.essentialOnly}
              </button>
              <button
                type="button"
                onClick={handleSavePreferences}
                className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-blue hover:bg-blue/90 transition-colors"
              >
                {labels.savePreferences}
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
