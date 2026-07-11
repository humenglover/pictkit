import { Outlet, useLocation, Navigate } from "react-router-dom"
import { useLangSync } from "@/hooks/useLangSync"
import PageSEO from "@/components/PageSEO"
import { getSeoKey } from "@/config/seoRoutes"

/**
 * Root-level wrapper for all language-prefixed routes.
 *
 * Responsibilities:
 * 1. Syncs the `:lang` URL param → i18n language state
 * 2. Determines the SEO key from the current URL
 * 3. Renders `<PageSEO>` with the correct key
 * 4. Renders child routes via `<Outlet />`
 */
export default function WithSEO() {
  const location = useLocation()
  const seoKey = getSeoKey(location.pathname)

  useLangSync()

  return (
    <>
      <PageSEO seoKey={seoKey} />
      <Outlet />
    </>
  )
}

import { getDefaultLanguage } from "@/locales/i18n"

/**
 * Redirects from `/` to `/{saved-lang}/`.
 * Uses the same detection logic as i18n init: localStorage → browser → fallback.
 */
export function NavigateToSavedLang() {
  const lang = getDefaultLanguage()
  return <Navigate to={`/${lang}/`} replace />
}
