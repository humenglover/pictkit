import { useEffect, useRef } from 'react'

interface AdsterraBannerProps {
  className?: string
}

export function AdsterraBanner({ className = '' }: AdsterraBannerProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return

    // Clean any existing nodes
    wrapper.innerHTML = ''

    // 1. Create the target container expected by Adsterra
    const container = document.createElement('div')
    container.id = 'container-d5d07584af917387be14bcebd65245e9'
    container.className = 'w-full min-h-[100px] flex items-center justify-center'
    wrapper.appendChild(container)

    // 2. Create and append the Adsterra invoke script
    const script = document.createElement('script')
    script.type = 'text/javascript'
    script.async = true
    script.setAttribute('data-cfasync', 'false')
    script.src = 'https://pl31226281.profitableratecpmnetwork.com/d5d07584af917387be14bcebd65245e9/invoke.js'
    wrapper.appendChild(script)

    return () => {
      if (wrapper) {
        wrapper.innerHTML = ''
      }
    }
  }, [])

  return (
    <div className={`w-full my-8 flex flex-col items-center justify-center ${className}`}>
      <div className="w-full max-w-4xl text-right text-[10px] text-secondary/50 uppercase tracking-wider mb-1.5 px-1">
        Advertisement
      </div>
      <div ref={wrapperRef} className="w-full max-w-4xl flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-border-default/40 bg-bg-surface/30 p-2" />
    </div>
  )
}
