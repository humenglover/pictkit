import { useEffect } from "react"
import { useParams } from "react-router-dom"
import i18n from "@/locales/i18n"

const VALID_LANGS = new Set(["zh", "en"])

/**
 * Synchronizes the `:lang` URL parameter with i18next.
 * When the URL language changes (e.g., user navigates or types /en/...),
 * this hook updates i18n.language and localStorage accordingly.
 */
export function useLangSync() {
  const { lang } = useParams<{ lang: string }>()

  useEffect(() => {
    if (lang && VALID_LANGS.has(lang)) {
      if (i18n.language !== lang) {
        i18n.changeLanguage(lang)
        localStorage.setItem("lang", lang)
      }
    }
  }, [lang])
}
