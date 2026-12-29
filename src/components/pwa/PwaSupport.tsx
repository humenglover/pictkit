'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { Download } from 'lucide-react'
import toast from 'react-hot-toast'
import type { Locale } from '@/lib/i18n'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>
}

interface PwaContextValue {
  canInstall: boolean
  isStandalone: boolean
  isIosSafari: boolean
  install: (lang: Locale) => Promise<void>
}

const PwaContext = createContext<PwaContextValue>({
  canInstall: false,
  isStandalone: false,
  isIosSafari: false,
  install: async () => {},
})

const COPY: Record<Locale, { label: string; iosHint: string; installed: string }> = {
  en: {
    label: 'Install App (PWA)',
    iosHint: 'Tap Safari Share → "Add to Home Screen" to install PictKit.',
    installed: 'PictKit installed',
  },
  zh: {
    label: '安装到桌面 (PWA)',
    iosHint: '点击 Safari 底部分享按钮 → 选择“添加到主屏幕”即可安装。',
    installed: 'PictKit 已安装',
  },
}

export function PwaProvider({ children }: { children: ReactNode }) {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [isStandalone, setIsStandalone] = useState(false)
  const [isIosSafari, setIsIosSafari] = useState(false)

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    setIsStandalone(standalone)

    const ua = navigator.userAgent || ''
    const ios = /iPad|iPhone|iPod/.test(ua) && !('MSStream' in window)
    const safari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua)
    setIsIosSafari(ios && safari && !standalone)

    if ('serviceWorker' in navigator && window.isSecureContext) {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {})
    }

    const onBeforeInstall = (event: Event) => {
      event.preventDefault()
      setDeferred(event as BeforeInstallPromptEvent)
    }
    const onInstalled = () => {
      setDeferred(null)
      setIsStandalone(true)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const install = async (lang: Locale) => {
    const copy = COPY[lang] || COPY.en
    if (deferred) {
      await deferred.prompt()
      const choice = await deferred.userChoice
      if (choice.outcome === 'accepted') {
        setDeferred(null)
        toast.success(copy.installed)
      }
      return
    }
    if (isIosSafari) toast(copy.iosHint, { duration: 4200 })
  }

  return (
    <PwaContext.Provider
      value={{
        canInstall: !isStandalone && (deferred !== null || isIosSafari),
        isStandalone,
        isIosSafari,
        install,
      }}
    >
      {children}
    </PwaContext.Provider>
  )
}

export function PwaInstallButton({ lang, onDone }: { lang: Locale; onDone?: () => void }) {
  const { canInstall, install } = useContext(PwaContext)
  if (!canInstall) return null
  const copy = COPY[lang] || COPY.en
  return (
    <button
      type="button"
      onClick={() => {
        void install(lang)
        onDone?.()
      }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        width: '100%',
        padding: '11px 12px',
        marginTop: 6,
        borderTop: '1px solid var(--pk-line, var(--border))',
        color: 'var(--pk-accent, #2e7d32)',
        fontWeight: 600,
        fontSize: 14,
        textAlign: 'left',
        cursor: 'pointer',
      }}
    >
      <Download size={16} />
      <span>{copy.label}</span>
    </button>
  )
}
