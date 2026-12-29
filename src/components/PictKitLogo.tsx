export function PictKitLogo({ className = '' }: { className?: string }) {
  return (
    <span className={'pk-brand ' + className}>
      <img src="/brand/pictkit.svg" width={400} height={100} alt="PictKit" className="dark:hidden" />
      <img src="/brand/pictkit-dark.svg" width={400} height={100} alt="PictKit" className="hidden dark:block" />
    </span>
  )
}
