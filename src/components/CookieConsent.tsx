import { useState, useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router-dom"
import { X, Cookie, ShieldCheck, BarChart3 } from "lucide-react"
import { cn } from "@/utils"

type ConsentChoice = "all" | "essential" | null

const STORAGE_KEY = "pictkit_cookie_consent_v2"

function getSavedConsent(): ConsentChoice {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    if (v === "all" || v === "essential") return v
  } catch { /* localStorage unavailable */ }
  return null
}

function saveConsent(choice: ConsentChoice) {
  try {
    if (choice) localStorage.setItem(STORAGE_KEY, choice)
    else localStorage.removeItem(STORAGE_KEY)
  } catch { /* ignore */ }
}

export default function CookieConsent() {
  const { t, i18n } = useTranslation()
  const lang = (i18n.language?.startsWith("zh") ? "zh" : "en") as "zh" | "en"
  const [visible, setVisible] = useState(false)
  const [customizeOpen, setCustomizeOpen] = useState(false)
  const [analytics, setAnalytics] = useState(true)

  useEffect(() => {
    // Show banner if user hasn't made a choice yet
    if (!getSavedConsent()) {
      // Delay slightly so the banner doesn't flash before the page renders
      const id = setTimeout(() => setVisible(true), 600)
      return () => clearTimeout(id)
    }
  }, [])

  const handleAcceptAll = () => {
    saveConsent("all")
    setVisible(false)
  }

  const handleEssentialOnly = () => {
    saveConsent("essential")
    setVisible(false)
  }

  const handleSavePreferences = () => {
    saveConsent(analytics ? "all" : "essential")
    setVisible(false)
  }

  if (!visible) return null

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/40 z-[60] animate-in fade-in duration-300" />

      {/* Main banner */}
      <div className={cn(
        "fixed bottom-0 left-0 right-0 z-[70]",
        "bg-white dark:bg-bg-surface border-t border-border-default",
        "shadow-[0_-8px_40px_rgba(0,0,0,0.08)] dark:shadow-[0_-8px_40px_rgba(0,0,0,0.3)]",
        "animate-in slide-in-from-bottom duration-500",
        customizeOpen ? "rounded-t-[24px]" : "rounded-t-[24px]"
      )}>
        <div className="max-w-4xl mx-auto px-5 py-5 sm:py-6">

          {!customizeOpen ? (
            /* ── Simple mode ── */
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              {/* Icon + text */}
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <div className="shrink-0 mt-0.5 w-9 h-9 rounded-full bg-blue/10 flex items-center justify-center">
                  <Cookie size={18} className="text-blue" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-primary mb-1">{t("common.cookieConsent.title")}</h3>
                  <p className="text-xs sm:text-[13px] text-secondary leading-relaxed">
                    {t("common.cookieConsent.desc")}
                    {" "}
                    <Link
                      to={`/${lang}/privacy`}
                      className="text-blue font-semibold hover:underline whitespace-nowrap"
                    >
                      {t("common.cookieConsent.privacyPolicy")} →
                    </Link>
                  </p>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <button
                  onClick={() => setCustomizeOpen(true)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-secondary border border-border-default hover:bg-bg-subtle hover:text-primary transition-all"
                >
                  {t("common.cookieConsent.customize")}
                </button>
                <button
                  onClick={handleEssentialOnly}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-secondary border border-border-default hover:bg-bg-subtle hover:text-primary transition-all"
                >
                  {t("common.cookieConsent.essentialOnly")}
                </button>
                <button
                  onClick={handleAcceptAll}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-blue hover:bg-blue/90 shadow-sm transition-all"
                >
                  {t("common.cookieConsent.acceptAll")}
                </button>
              </div>
            </div>
          ) : (
            /* ── Customize / expanded mode ── */
            <div>
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-extrabold text-primary flex items-center gap-2">
                  <Cookie size={16} className="text-blue" />
                  {t("common.cookieConsent.customize")}
                </h3>
                <button
                  onClick={() => setCustomizeOpen(false)}
                  className="p-1.5 rounded-full hover:bg-bg-subtle text-secondary transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Essential — always on, can't toggle */}
              <div className="flex items-start gap-3 py-3 border-b border-border-default/50">
                <div className="shrink-0 mt-0.5 w-8 h-8 rounded-lg bg-green/10 flex items-center justify-center">
                  <ShieldCheck size={15} className="text-green" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[13px] font-bold text-primary">{t("common.cookieConsent.essentialTitle")}</h4>
                    <span className="text-[11px] font-bold text-green bg-green/10 px-2 py-0.5 rounded-full">{lang === "zh" ? "始终启用" : "Always on"}</span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-secondary leading-relaxed mt-0.5">{t("common.cookieConsent.essentialDesc")}</p>
                </div>
              </div>

              {/* Analytics — toggleable */}
              <div className="flex items-start gap-3 py-3">
                <div className="shrink-0 mt-0.5 w-8 h-8 rounded-lg bg-blue/10 flex items-center justify-center">
                  <BarChart3 size={15} className="text-blue" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[13px] font-bold text-primary">{t("common.cookieConsent.analyticsTitle")}</h4>
                    <button
                      role="switch"
                      aria-checked={analytics}
                      onClick={() => setAnalytics(!analytics)}
                      className={cn(
                        "relative w-9 h-5 rounded-full transition-colors shrink-0",
                        analytics ? "bg-blue" : "bg-bg-muted border border-border-default"
                      )}
                    >
                      <span className={cn(
                        "absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-transform",
                        analytics ? "left-[18px]" : "left-[2px]"
                      )} />
                    </button>
                  </div>
                  <p className="text-[11px] sm:text-xs text-secondary leading-relaxed mt-0.5">{t("common.cookieConsent.analyticsDesc")}</p>
                </div>
              </div>

              {/* Footer buttons */}
              <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-border-default/50">
                <button
                  onClick={handleEssentialOnly}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-secondary border border-border-default hover:bg-bg-subtle transition-all"
                >
                  {t("common.cookieConsent.essentialOnly")}
                </button>
                <button
                  onClick={handleSavePreferences}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-blue hover:bg-blue/90 shadow-sm transition-all"
                >
                  {t("common.cookieConsent.savePreferences")}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </>
  )
}
